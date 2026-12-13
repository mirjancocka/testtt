import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, AInput, ATextarea, ConfirmButton, FieldError, SubmitButton } from "@/components/admin/action-form";
import { deletePackageAction, savePackageAction } from "@/lib/admin-actions";
import { requireUser } from "@/lib/auth";
import { CATEGORY_LABELS, DIETARY_LABELS, getPackage, type Package } from "@/lib/packages";

export const metadata = { title: "Menü bearbeiten" };

export default async function PackageEdit({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  let pkg: Package | null = null;
  if (id !== "neu") {
    if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
    pkg = await getPackage(id);
    if (!pkg) notFound();
  }
  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/admin/menues" className="text-sm font-semibold text-terracotta">← Alle Menüs</Link>
      <h1 className="text-3xl md:text-4xl">{pkg ? pkg.name : "Neues Menü"}</h1>
      <ActionForm action={savePackageAction} className="grid gap-5 rounded-xl bg-white p-6 ring-1 ring-sand">
        {pkg && <input type="hidden" name="id" value={pkg.id} />}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="field-label">Name</label>
            <AInput id="name" name="name" defaultValue={pkg?.name} required />
            <FieldError name="name" />
          </div>
          <div>
            <label htmlFor="slug" className="field-label">Kurzbezeichnung (für Links)</label>
            <AInput id="slug" name="slug" defaultValue={pkg?.slug} placeholder="z. B. buffet-sommer" required />
            <FieldError name="slug" />
          </div>
          <div>
            <label htmlFor="category" className="field-label">Kategorie</label>
            <select id="category" name="category" defaultValue={pkg?.category ?? "buffet"} className="input">
              {Object.entries(CATEGORY_LABELS).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="sortOrder" className="field-label">Reihenfolge</label>
            <AInput id="sortOrder" name="sortOrder" type="number" min={0} defaultValue={pkg?.sort_order ?? 100} />
            <FieldError name="sortOrder" />
          </div>
        </div>
        <div>
          <label htmlFor="summary" className="field-label">Kurzbeschreibung</label>
          <ATextarea id="summary" name="summary" rows={2} defaultValue={pkg?.summary} />
          <FieldError name="summary" />
        </div>
        <div>
          <label htmlFor="items" className="field-label">Speisen (eine pro Zeile)</label>
          <ATextarea id="items" name="items" rows={14} defaultValue={pkg?.items.join("\n")} aria-describedby="items-hint" />
          <p id="items-hint" className="field-hint">
            Eine Speise pro Zeile. <strong>Überschrift:</strong> Zeile mit Doppelpunkt am Ende, z. B. „Warmes Buffet:“ oder „1. Gang · Vorspeise:“.
            <strong> Auswahl:</strong> eine Zeile nur mit „oder“ zwischen zwei Gerichten.
          </p>
          <FieldError name="items" />
        </div>
        <fieldset>
          <legend className="field-label">Ernährungshinweise</legend>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {Object.entries(DIETARY_LABELS).map(([v, l]) => (
              <label key={v} className="flex items-center gap-2">
                <input type="checkbox" name="dietary" value={v} defaultChecked={pkg?.dietary.includes(v)} className="h-4 w-4 accent-[#b8492a]" />
                {l}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="price" className="field-label">Preis ab (€ pro Person, inkl. MwSt.)</label>
            <AInput id="price" name="price" inputMode="decimal" defaultValue={pkg?.price_per_person_cents != null ? (pkg.price_per_person_cents / 100).toFixed(2).replace(".", ",") : ""} placeholder="leer = Preis auf Anfrage" />
            <FieldError name="pricePerPersonCents" />
          </div>
          <div>
            <label htmlFor="minGuests" className="field-label">Ab Personen</label>
            <AInput id="minGuests" name="minGuests" type="number" min={1} defaultValue={pkg?.min_guests ?? ""} />
            <FieldError name="minGuests" />
          </div>
        </div>
        <label className="flex items-center gap-3 rounded-lg bg-linen/60 p-3">
          <input type="checkbox" name="published" defaultChecked={pkg?.published} className="h-5 w-5 accent-[#b8492a]" />
          <span><strong>Auf der Website veröffentlichen</strong> <span className="text-ink-soft">– Speisen und Preise bitte vorher prüfen.</span></span>
        </label>
        <div><SubmitButton>Speichern</SubmitButton></div>
      </ActionForm>
      {pkg && (
        <form action={deletePackageAction}>
          <input type="hidden" name="id" value={pkg.id} />
          <ConfirmButton message={`Menü „${pkg.name}“ endgültig löschen?`} className="text-sm font-semibold text-[#a3261a] underline">Menü löschen</ConfirmButton>
        </form>
      )}
    </div>
  );
}
