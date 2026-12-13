import { renderDocumentPdf, pdfFilename } from "@/lib/document-pdf";
import { documentByToken, sellerSnapshot } from "@/lib/documents";

export async function GET(_: Request, { params }: { params: Promise<{ token: string }> }) {
  const doc = await documentByToken((await params).token);
  if (!doc) return new Response("Nicht gefunden", { status: 404 });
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
