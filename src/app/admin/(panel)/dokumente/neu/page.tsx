import Link from "next/link";
import { DocumentEditor } from "@/components/admin/document-editor";
import { requireUser } from "@/lib/auth";
import { newDocumentValues } from "@/lib/document-prefill";

export const metadata = { title: "Neues Dokument" };

export default async function NewDocumentPage({ searchParams }: { searchParams: Promise<{ art?: string; anfrage?: string }> }) {
  await requireUser();
  const sp = await searchParams;
  const kind = sp.art === "rechnung" ? "invoice" : "offer";
  const ctx = await newDocumentValues(kind, sp.anfrage);
  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <Link href={ctx.values.enquiryId ? `/admin/anfragen/${ctx.values.enquiryId}` : "/admin/dokumente"} className="text-sm font-semibold text-terracotta">
          ← {ctx.values.enquiryId ? "Zur Anfrage" : "Alle Dokumente"}
        </Link>
        <h1 className="mt-3 text-3xl md:text-4xl">{kind === "offer" ? "Neues Angebot" : "Neue Rechnung"}</h1>
        {ctx.values.enquiryId && <p className="mt-1 text-ink-soft">Kundendaten und Termin sind aus der Anfrage übernommen.</p>}
      </div>
      <DocumentEditor {...ctx} />
    </div>
  );
}
