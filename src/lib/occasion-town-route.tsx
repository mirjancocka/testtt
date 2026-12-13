import { notFound } from "next/navigation";
import { OccasionTownPage } from "@/components/service-pages";
import { pageMetadata } from "./seo";
import { TOWNS, getOccasionService, getTown, shortTown } from "./services";

type P = { params: Promise<{ ort: string }> };

/** Shared route handlers for /<occasion>/<ort>. */
export function occasionTownRoute(slug: string) {
  const o = getOccasionService(slug);
  if (!o) throw new Error(`unknown occasion ${slug}`);
  return {
    generateStaticParams: () => TOWNS.map((t) => ({ ort: t.slug })),
    generateMetadata: async ({ params }: P) => {
      const t = getTown((await params).ort);
      if (!t) return {};
      return pageMetadata({
        title: `${o.name} ${shortTown(t)}`,
        description: `${o.name} in ${t.name}: ${o.pitch} Jetzt unverbindlich anfragen.`.slice(0, 300),
        path: `/${o.slug}/${t.slug}`,
        // see [service]/[ort]: visitor pages, not index pages
        noindex: true,
      });
    },
    Page: async function Page({ params }: P) {
      const t = getTown((await params).ort);
      if (!t) notFound();
      return <OccasionTownPage o={o} t={t} />;
    },
  };
}
