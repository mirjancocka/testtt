import { notFound } from "next/navigation";
import { ServiceHub } from "@/components/service-pages";
import { pageMetadata } from "@/lib/seo";
import { SERVICES, getService } from "@/lib/services";

export function generateStaticParams() {
  return SERVICES.map((s) => ({ service: s.slug }));
}

type P = { params: Promise<{ service: string }> };

export async function generateMetadata({ params }: P) {
  const s = getService((await params).service);
  if (!s) return {};
  return pageMetadata({
    title: `${s.name} Wedel & Hamburg`,
    description: `${s.name} von Al Sole aus Wedel: ${s.pitch} Geliefert nach Blankenese, Rissen, Schenefeld, Pinneberg und Umgebung.`,
    image: s.image,
    path: `/${s.slug}`,
  });
}

export default async function Page({ params }: P) {
  const s = getService((await params).service);
  if (!s) notFound();
  return <ServiceHub s={s} />;
}
