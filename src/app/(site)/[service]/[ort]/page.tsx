import { notFound } from "next/navigation";
import { ServiceTownPage } from "@/components/service-pages";
import { pageMetadata } from "@/lib/seo";
import { SERVICES, TOWNS, getService, getTown, shortTown } from "@/lib/services";

export function generateStaticParams() {
  return SERVICES.flatMap((s) => TOWNS.map((t) => ({ service: s.slug, ort: t.slug })));
}

type P = { params: Promise<{ service: string; ort: string }> };

export async function generateMetadata({ params }: P) {
  const { service, ort } = await params;
  const s = getService(service);
  const t = getTown(ort);
  if (!s || !t) return {};
  return pageMetadata({
    title: `${s.name} ${shortTown(t)}`,
    description: `${s.name} in ${t.name}: ${s.pitch} Frisch aus unserer Küche in Wedel geliefert – jetzt unverbindlich anfragen.`,
    image: s.image,
    path: `/${s.slug}/${t.slug}`,
    // Combination pages stay for visitors but are kept out of the index: their text
    // overlaps too much with the service and town hubs (doorway-page risk).
    noindex: true,
  });
}

export default async function Page({ params }: P) {
  const { service, ort } = await params;
  const s = getService(service);
  const t = getTown(ort);
  if (!s || !t) notFound();
  return <ServiceTownPage s={s} t={t} />;
}
