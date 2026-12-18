import { NextResponse } from "next/server";
import { getPlans } from "@/lib/kwop";

export async function GET() {
  try {
    const d = await getPlans();
    return NextResponse.json(d);
  } catch {
    return NextResponse.json({ error: "Plans are loading. Try again in a moment." }, { status: 503 });
  }
}
