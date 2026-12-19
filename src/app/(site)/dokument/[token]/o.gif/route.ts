import { after } from "next/server";
import { currentUser } from "@/lib/auth";
import { trackDocument } from "@/lib/documents";

// 1×1 transparent GIF
const GIF = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");

/** Tracking image in document e-mails: records when the customer opens the mail. */
export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (/^[A-Za-z0-9_-]{16,}$/.test(token)) {
    // your own look at the mail while logged in to the admin does not count
    const isAdmin = Boolean(await currentUser().catch(() => null));
    if (!isAdmin) after(async () => {
      try {
        await trackDocument(token, "open");
      } catch (err) {
        console.error("[track] open failed", (err as Error).message);
      }
    });
  }
  return new Response(GIF, {
    headers: {
      "Content-Type": "image/gif",
      "Cache-Control": "no-store, no-cache, must-revalidate, private",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
