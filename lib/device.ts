import "server-only";
import { cookies, headers } from "next/headers";
import { createHash } from "node:crypto";

export const DEVICE_COOKIE = "ss_dev";

export async function deviceId() {
  const v = (await cookies()).get(DEVICE_COOKIE)?.value ?? null;
  return v && /^[0-9a-f-]{36}$/i.test(v) ? v : null;
}

export async function ipHash() {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") || h.get("x-real-ip") || "0.0.0.0").split(",")[0].trim();
  return createHash("sha256").update(ip + "|snapsolve").digest("hex").slice(0, 32);
}

export async function kwopK() {
  const v = (await cookies()).get("kwop_k")?.value;
  return v && /^[A-Za-z0-9]{1,12}$/.test(v) ? v : null;
}
