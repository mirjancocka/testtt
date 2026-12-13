import { requireUser } from "@/lib/auth";
import { renderDocumentPdf, pdfFilename } from "@/lib/document-pdf";
import { getDocument, sellerSnapshot } from "@/lib/documents";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const doc = await getDocument((await params).id);
  if (!doc) return new Response("Nicht gefunden", { status: 404 });
  const pdf = await renderDocumentPdf(doc.row, await sellerSnapshot(), { draft: doc.row.status === "draft" });
  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${pdfFilename(doc.row)}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
