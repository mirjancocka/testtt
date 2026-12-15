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
    description: metaDescription(s.name, s.pitch),
    image: s.image,
    path: `/${s.slug}`,
  });
}

export default async function Page({ params }: P) {
  const s = getService((await params).service);
  if (!s) notFound();
  return <ServiceHub s={s} />;
}

/** Keep the search snippet within ~160 characters: add the delivery note only if it fits. */
function metaDescription(name: string, pitch: string): string {
  const base = `${name} aus Wedel: ${pitch}`;
  const full = `${base} Lieferung in Hamburg & Umgebung.`;
  return full.length <= 160 ? full : base;
}
