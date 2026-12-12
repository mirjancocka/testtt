import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getMe } from "@/lib/session";
import { deviceId, ipHash } from "@/lib/device";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { solveImage, type Solution, type Profile } from "@/lib/ai";
import { toView, type SolveRow } from "@/lib/solves";
import { ANON_DAILY_TRIES, LIMITS, NEXT_TIER, periodKey } from "@/lib/quotas";
import { track } from "@/lib/kwop";

export const maxDuration = 60;

const EXAMPLES = ["algebra", "chemistry", "physics"] as const;
const MIME = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
const MAX = 8 * 1024 * 1024;

export async function POST(req: Request) {
  const me = await getMe();
  const dev = await deviceId();
  if (!me && !dev) return NextResponse.json({ error: "Please reload the page and try again." }, { status: 400 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "We couldn't read that photo. Try another one." }, { status: 400 });
  }
  const example = form.get("example");
  const file = form.get("image");
  const db = supabaseAdmin();

  let result: Solution | null = null;
  let imagePath: string;
  const id = randomUUID();

  if (typeof example === "string") {
    if (!EXAMPLES.includes(example as (typeof EXAMPLES)[number]))
      return NextResponse.json({ error: "Unknown example." }, { status: 400 });
    imagePath = `/examples/${example}.jpg`;
    // Examples are solved once for real, then reused (no AI cost, no try used).
    const { data: cached } = await db
      .from("solves")
      .select("result")
      .eq("device_id", `example:${example}`)
      .not("result", "is", null)
      .limit(1)
      .maybeSingle();
    result = (cached?.result as Solution) ?? null;
    if (!result) {
      const buf = await readFile(path.join(process.cwd(), "public", "examples", `${example}.jpg`));
      try {
        result = await solveImage(buf, "image/jpeg");
      } catch (e) {
        console.error("[solve] example", e);
        return NextResponse.json({ error: "Snapsolve is busy for a moment. Try again." }, { status: 503 });
      }
      await db.from("solves").insert({
        device_id: `example:${example}`,
        subject: result.subject,
        topic: result.topic,
        title: result.title,
        image_path: imagePath,
        result,
      });
    }
  } else {
    if (!(file instanceof File)) return NextResponse.json({ error: "Add a photo of your exercise." }, { status: 400 });
    if (file.size > MAX) return NextResponse.json({ error: "That photo is too big. Max 8 MB." }, { status: 413 });
    const mime = file.type || "image/jpeg";
    if (!MIME.includes(mime)) return NextResponse.json({ error: "Use a photo (JPG, PNG, WEBP or HEIC)." }, { status: 415 });

    // Quotas, counted on the server.
    if (me && me.tier !== "free") {
      const limit = LIMITS[me.tier].solve;
      const { data: n } = await db.rpc("bump_usage", { p_user: me.id, p_period: periodKey(), p_kind: "solve", p_limit: limit });
      if (n === -1)
        return NextResponse.json(
          { error: `You used your ${limit} solves this month.`, quota: "solve", next: NEXT_TIER[me.tier] },
          { status: 402 },
        );
    } else {
      const keys = [me ? `u:${me.id}` : `d:${dev}`, `ip:${await ipHash()}`];
      for (const k of keys) {
        const { data: n } = await db.rpc("bump_anon", { p_key: k, p_limit: k.startsWith("ip:") ? ANON_DAILY_TRIES * 4 : ANON_DAILY_TRIES });
        if (n === -1)
          return NextResponse.json(
            { error: "You used your 3 free solves today.", quota: "free", next: "pro" },
            { status: 429 },
          );
      }
    }

    const buf = Buffer.from(await file.arrayBuffer());
    imagePath = `${me?.id ?? "anon"}/${id}.${mime.split("/")[1].replace("jpeg", "jpg")}`;
    const up = await db.storage.from("uploads").upload(imagePath, buf, { contentType: mime, upsert: false });
    if (up.error) console.error("[solve] upload", up.error);

    let profile: Profile | undefined;
    if (me) {
      const { data: p } = await db.from("profiles").select("answers").eq("id", me.id).maybeSingle();
      profile = (p?.answers as Profile) ?? undefined;
    }
    try {
      result = await solveImage(buf, mime, profile);
    } catch (e) {
      console.error("[solve] ai", e);
      return NextResponse.json({ error: "Snapsolve is busy for a moment. Try again." }, { status: 503 });
    }
  }

  const row = {
    id,
    user_id: me?.id ?? null,
    device_id: dev,
    subject: result.subject,
    topic: result.topic,
    title: result.title,
    image_path: imagePath,
    result,
  };
  const ins = await db.from("solves").insert(row).select("*").single();
  if (ins.error) {
    console.error("[solve] insert", ins.error);
    return NextResponse.json({ error: "We couldn't save your solution. Try again." }, { status: 500 });
  }
  if (me) track("feature_used", me.email, "photo_to_steps");
  return NextResponse.json(await toView(ins.data as SolveRow, !!me && me.tier !== "free"));
}
