import { OccasionPage, type OccasionContent } from "@/components/occasion-page";
import { PHOTOS } from "@/lib/photos";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Partyservice Wedel & Hamburg – private Feiern",
  description:
    "Partyservice und Catering für Geburtstag, Taufe, Konfirmation, Jubiläum oder Gartenfest – mediterrane Küche aus Wedel, geliefert in ganz Hamburg und in den Kreis Pinneberg.",
  path: "/private-feiern",
  image: PHOTOS.abendgesellschaft,
});

const content: OccasionContent = {
  path: "/private-feiern",
  crumb: "private Feiern",
  priceCategories: ["fingerfood", "buffet", "menue"],
  occasion: "geburtstag",
  eyebrow: "Partyservice · Geburtstag · Familienfeier",
  title: "Sie feiern. Wir kümmern uns ums Essen.",
  intro:
    "Geburtstag im Garten, Taufe im Gemeindehaus, Jubiläum im Lieblingslokal: Wir liefern mediterranes Essen für Ihre Feier – als Buffet, Fingerfood oder Menü.",
  image: PHOTOS.geburtstag,
  includedTitle: "Damit Ihre Feier entspannt bleibt",
  included: [
    "Buffet, Fingerfood oder Menü – passend zu Gästezahl und Raum",
    "Lieferung zu Ihnen nach Hause, in den Garten oder in den gemieteten Raum",
    "Auf Wunsch Aufbau und Servicepersonal",
    "Vegetarische, vegane und allergiegerechte Speisen nach Absprache",
    "Klare Angebote mit Preisen inklusive Mehrwertsteuer",
  ],
  ideas: [
    { title: "Gartenfest", text: "Antipasti, Salate und Warmes vom Buffet – unkompliziert für einen langen Nachmittag.", image: PHOTOS.calamari },
    { title: "Familienfeier", text: "Taufe, Kommunion, Konfirmation: ein Buffet, das Groß und Klein schmeckt.", image: PHOTOS.garnelen },
    { title: "Runder Geburtstag", text: "Fingerfood zum Anstoßen, später ein warmes Buffet – oder ein gesetztes Menü im kleinen Kreis.", image: PHOTOS.baellchen },
  ],
  gallery: { title: "Gedeckte Tafeln für Ihre Feier", photos: [PHOTOS.abendgesellschaft, PHOTOS.festtafel, PHOTOS.festsaal, PHOTOS.roastbeef, PHOTOS.dessert] },
  planning: [
    { title: "Platz fürs Buffet", text: "Ein bis zwei Tische mit etwas Raum drumherum genügen meist. Wir sagen Ihnen vorab, was wir brauchen." },
    { title: "Geschirr & Besteck", text: "Klären Sie, ob Sie eigenes Geschirr nutzen möchten. Was wir mitbringen können, steht im Angebot." },
    { title: "Warm halten", text: "Warme Speisen brauchen Warmhaltetechnik und oft Strom – wir planen das mit Ihnen." },
    { title: "Reste", text: "Planen Sie realistisch – wir helfen bei der Mengenplanung, damit wenig übrig bleibt." },
  ],
  faqs: [
    { q: "Liefern Sie auch für kleinere Feiern?", a: "Ja, je nach Format bereits für kleinere Gruppen. Die Mindestgästezahl nennen wir Ihnen im Angebot – fragen Sie einfach an." },
    { q: "Kann ich das Essen abholen?", a: "Sprechen Sie uns gern darauf an, ob eine Abholung für Ihre Bestellung möglich ist." },
    { q: "Was ist mit Trauerfeiern?", a: "Auch für Trauerfeiern liefern wir – zurückhaltend, pünktlich und unkompliziert. Wählen Sie in der Anfrage einfach den Anlass „Trauerfeier“." },
  ],
  cta: { title: "Worauf stoßen Sie an?", text: "Sagen Sie uns Anlass, Datum und Gästezahl – wir schicken Ihnen ein unverbindliches Angebot." },
};

export default function Page() {
  return <OccasionPage c={content} />;
}
