import { renderDocumentPdf, pdfFilename } from "@/lib/document-pdf";
import { after } from "next/server";
import { currentUser } from "@/lib/auth";
import { documentByToken, sellerSnapshot, trackDocument } from "@/lib/documents";

export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const token = (await params).token;
  const doc = await documentByToken(token);
  if (!doc) return new Response("Nicht gefunden", { status: 404 });
  // count the customer's visits, not your own while logged in to the admin
  const isAdmin = Boolean(await currentUser().catch(() => null));
  if (!isAdmin) after(async () => {
    try {
      await trackDocument(token, "view");
    } catch (err) {
      console.error("[track] view failed", (err as Error).message);
    }
  });
  const pdf = await renderDocumentPdf(doc, await sellerSnapshot());
  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${pdfFilename(doc)}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
