import { ConsentBanner } from "@/components/consent";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { MobileCta } from "@/components/mobile-cta";
import { localBusinessJsonLd, websiteJsonLd } from "@/lib/seo";
import { getPublishedPackages } from "@/lib/packages";
import { getSettings } from "@/lib/settings";

const GTM_ID = /^GTM-[A-Z0-9]+$/.test(process.env.NEXT_PUBLIC_GTM_ID ?? "") ? process.env.NEXT_PUBLIC_GTM_ID! : null;

/** Header, footer and the business JSON-LD around every public page. */
export async function SiteChrome({ children }: { children: React.ReactNode }) {
  const [settings, packages] = await Promise.all([getSettings(), getPublishedPackages()]);
  return (
    <>
      <Header businessName={settings.businessName} phone={settings.phone} />
      <main id="inhalt">{children}</main>
      <Footer settings={settings} />
      <MobileCta phone={settings.phone} />
      <JsonLd data={localBusinessJsonLd(settings, packages)} />
      <JsonLd data={websiteJsonLd(settings.businessName)} />
      {GTM_ID && <ConsentBanner gtmId={GTM_ID} />}
    </>
  );
}
