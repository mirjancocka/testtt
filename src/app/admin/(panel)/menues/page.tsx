import Link from "next/link";
import { ConfirmButton } from "@/components/admin/action-form";
import { togglePackageAction } from "@/lib/admin-actions";
import { requireUser } from "@/lib/auth";
import { euro } from "@/lib/format";
import { CATEGORY_LABELS, getAllPackages } from "@/lib/packages";

export const metadata = { title: "Menüs" };

export default async function PackagesAdmin({ searchParams }: { searchParams: Promise<{ gespeichert?: string; geloescht?: string }> }) {
  await requireUser();
  const [packages, sp] = await Promise.all([getAllPackages(), searchParams]);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl">Menüs</h1>
          <p className="mt-1 max-w-2xl text-ink-soft">Nur veröffentlichte Menüs erscheinen auf der Website. Entwürfe sind nur hier sichtbar.</p>
        </div>
        <Link href="/admin/menues/neu" className="btn btn-primary !min-h-11 !py-2.5">Neues Menü</Link>
      </div>
      {sp.gespeichert && <p role="status" className="rounded-lg bg-olive/10 px-4 py-3 text-olive-dark">Menü gespeichert. Die Website ist aktualisiert.</p>}
      {sp.geloescht && <p role="status" className="rounded-lg bg-olive/10 px-4 py-3 text-olive-dark">Menü gelöscht.</p>}
      {packages.length === 0 ? (
        <p className="rounded-xl border border-dashed border-sand bg-white p-8 text-center text-ink-soft">Noch keine Menüs angelegt.</p>
      ) : (
        <ul className="divide-y divide-sand rounded-xl bg-white ring-1 ring-sand">
          {packages.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-4 p-4 md:p-5">
              <div>
                <Link href={`/admin/menues/${p.id}`} className="text-lg font-semibold hover:text-terracotta">{p.name}</Link>
                <p className="text-sm text-ink-soft">
                  {CATEGORY_LABELS[p.category]} · {p.price_per_person_cents !== null ? `ab ${euro(p.price_per_person_cents)} p. P.` : "ohne Preis"} · {p.items.length} Speisen
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.published ? "bg-olive text-cream" : "bg-linen text-ink-soft"}`}>
                  {p.published ? "Veröffentlicht" : "Entwurf"}
                </span>
                <form action={togglePackageAction}>
                  <input type="hidden" name="id" value={p.id} />
                  <ConfirmButton
                    message={p.published ? `„${p.name}“ von der Website nehmen?` : `„${p.name}“ auf der Website veröffentlichen? Bitte vorher Speisen und Preis prüfen.`}
                    className="text-sm font-semibold text-terracotta underline underline-offset-4"
                  >
                    {p.published ? "Zurückziehen" : "Veröffentlichen"}
                  </ConfirmButton>
                </form>
                <Link href={`/admin/menues/${p.id}`} className="text-sm font-semibold underline underline-offset-4">Bearbeiten</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
