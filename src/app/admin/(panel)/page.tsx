import Link from "next/link";
import { EnquiryTable } from "@/components/admin/enquiry-table";
import { dashboardStats } from "@/lib/admin-queries";
import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";

export const metadata = { title: "Übersicht" };

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ fehler?: string }> }) {
  const user = await requireUser();
  const [{ counts, upcoming, latest }, settings, sp] = await Promise.all([dashboardStats(), getSettings(), searchParams]);
  const missing = [
    !settings.legalName && "Firmenname/Inhaber",
    !settings.street && "Adresse",
    !settings.phone && "Telefon",
    !settings.email && "E-Mail",
    !settings.notificationEmail && !settings.email && "Benachrichtigungs-E-Mail",
  ].filter(Boolean) as string[];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl md:text-4xl">Guten Tag, {user.name.split(" ")[0]}</h1>
        <p className="mt-1 text-ink-soft">Hier sehen Sie, was gerade ansteht.</p>
      </div>
      {sp.fehler === "berechtigung" && <p role="alert" className="rounded-lg bg-[#a3261a]/8 px-4 py-3 text-[#7d1c12]">Für diesen Bereich fehlt Ihnen die Berechtigung.</p>}
      {missing.length > 0 && user.role === "owner" && (
        <div className="rounded-xl border border-saffron/60 bg-saffron/10 p-5">
          <p className="font-semibold">Vor dem Start bitte ergänzen: {missing.join(", ")}</p>
          <p className="mt-1 text-sm text-ink-soft">Diese Angaben erscheinen im Impressum, in der Fußzeile und im Google-Eintrag der Website.</p>
          <Link href="/admin/einstellungen" className="mt-3 inline-block font-semibold text-terracotta underline underline-offset-4">Zu den Einstellungen</Link>
        </div>
      )}
      <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Neue Anfragen" value={counts.new} href="/admin/anfragen?status=new" accent />
        <Stat label="In Bearbeitung" value={counts.open} href="/admin/anfragen?status=quoted" />
        <Stat label="Gebuchte Termine" value={counts.booked_upcoming} href="/admin/anfragen?status=booked" />
        <Stat label="Anfragen (30 Tage)" value={counts.last30} href="/admin/anfragen" />
      </dl>
      <section>
        <h2 className="text-2xl">Termine in den nächsten 45 Tagen</h2>
        <div className="mt-4"><EnquiryTable rows={upcoming} empty="Keine anstehenden Termine." /></div>
      </section>
      <section>
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl">Neueste Anfragen</h2>
          <Link href="/admin/anfragen" className="text-sm font-semibold text-terracotta">Alle ansehen →</Link>
        </div>
        <div className="mt-4"><EnquiryTable rows={latest} empty="Noch keine Anfragen. Sobald jemand das Formular auf der Website absendet, erscheint die Anfrage hier." /></div>
      </section>
    </div>
  );
}

function Stat({ label, value, href, accent }: { label: string; value: number; href: string; accent?: boolean }) {
  return (
    <Link href={href} className={`rounded-xl p-5 ring-1 transition-colors ${accent && value > 0 ? "bg-terracotta text-white ring-terracotta" : "bg-white ring-sand hover:ring-ink-soft"}`}>
      <dt className={`text-sm ${accent && value > 0 ? "text-white/85" : "text-ink-soft"}`}>{label}</dt>
      <dd className="mt-1 font-display text-4xl">{value}</dd>
    </Link>
  );
}
