import { requireUser } from "@/lib/auth";
import { getDocument, sellerSnapshot } from "@/lib/documents";
import { offerBrochureFilename, renderOfferBrochure } from "@/lib/offer-brochure-pdf";

/** Preview of the photo brochure made from this offer, as it would be attached. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const doc = await getDocument((await params).id);
  if (!doc || doc.row.kind !== "offer") return new Response("Nicht gefunden", { status: 404 });
  const pdf = await renderOfferBrochure(doc.row, await sellerSnapshot(), { draft: doc.row.status === "draft" });
  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${offerBrochureFilename(doc.row)}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
