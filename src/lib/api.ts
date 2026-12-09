import "server-only";
import { NextResponse } from "next/server";
import type { z } from "zod";

/** Rejects cross-site form posts: the Origin must match the host serving the request. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Honeypot filled or form submitted implausibly fast: treat as a bot. */
export function looksAutomated(data: { website?: string; startedAt?: number }): boolean {
  if (data.website) return true;
  if (data.startedAt && Date.now() - data.startedAt < 2500) return true;
  return false;
}
