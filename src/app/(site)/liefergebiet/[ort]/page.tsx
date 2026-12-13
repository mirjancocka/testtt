import { notFound } from "next/navigation";
import { TownHub } from "@/components/service-pages";
import { pageMetadata } from "@/lib/seo";
import { TOWNS, getTown, shortTown } from "@/lib/services";

export function generateStaticParams() {
  return TOWNS.map((t) => ({ ort: t.slug }));
}

type P = { params: Promise<{ ort: string }> };

export async function generateMetadata({ params }: P) {
  const t = getTown((await params).ort);
  if (!t) return {};
  return pageMetadata({
    title: `Catering ${shortTown(t)} – Fingerfood, Buffet & Menü`,
    description: `Catering in ${t.name}: Fingerfood, Buffet, Menü, Grill, Business-Lunch und Desserts – frisch aus Wedel geliefert. Jetzt unverbindlich anfragen.`,
    path: `/liefergebiet/${t.slug}`,
  });
}

export default async function Page({ params }: P) {
  const t = getTown((await params).ort);
  if (!t) notFound();
  return <TownHub t={t} />;
}
