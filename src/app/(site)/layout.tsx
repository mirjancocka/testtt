import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";
import { MobileCta } from "@/components/mobile-cta";
import { localBusinessJsonLd } from "@/lib/seo";
import { getSettings } from "@/lib/settings";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <Header businessName={settings.businessName} phone={settings.phone} />
      <main id="inhalt">{children}</main>
      <Footer settings={settings} />
      <MobileCta phone={settings.phone} />
      <JsonLd data={localBusinessJsonLd(settings)} />
    </>
  );
}
