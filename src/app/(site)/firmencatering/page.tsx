import { OccasionPage, type OccasionContent } from "@/components/occasion-page";
import { PHOTOS } from "@/lib/photos";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Firmencatering & Office-Lunch in Wedel & Hamburg",
  description:
    "Firmencatering aus Wedel: Lunch für Meetings, Fingerfood für Empfänge, Buffet für Sommerfest und Weihnachtsfeier – geliefert in Wedel, ganz Hamburg und den Kreis Pinneberg.",
  path: "/firmencatering",
  image: PHOTOS.fingerfoodBuffet,
});

const content: OccasionContent = {
  path: "/firmencatering",
  crumb: "Firmencatering",
  occasion: "firmenfeier",
  eyebrow: "Firmencatering · Office-Lunch · Events",
  title: "Gutes Essen für Teams, Kunden und Gäste",
  intro:
    "Ob Workshop-Lunch für zwölf oder Sommerfest für hundert: Wir liefern mediterrane Küche verzehrfertig ins Büro oder an Ihre Eventlocation – pünktlich, sauber verpackt und mit Rechnung für Ihre Buchhaltung.",
  image: PHOTOS.fingerfoodBuffet,
  includedTitle: "Was Sie von uns bekommen",
  included: [
    "Lunch für Meetings, Schulungen und Workshops – verzehrfertig geliefert",
    "Fingerfood für Empfänge, Messen, Eröffnungen und After-Work",
    "Buffets für Sommerfest, Weihnachtsfeier und Jubiläum",
    "Vegetarische und vegane Optionen, damit niemand leer ausgeht",
    "Klare Kennzeichnung der Allergene",
    "Rechnung mit ausgewiesener Mehrwertsteuer",
  ],
  ideas: [
    { title: "Pranzo im Büro", text: "Pasta, Salat, Focaccia und etwas Süßes – ein warmes Mittagessen, das das Team zusammenbringt.", image: PHOTOS.vitello },
    { title: "Empfang & Networking", text: "Fingerfood, das sich mit einer Hand essen lässt, während die andere das Glas hält.", image: PHOTOS.miniBurgerCaprese },
    { title: "Sommerfest & Weihnachtsfeier", text: "Buffet oder Menü, auf Wunsch mit Servicepersonal – damit sich alle aufs Feiern konzentrieren.", image: PHOTOS.buffet },
  ],
  planning: [
    { title: "Uhrzeit & Zugang", text: "Nennen Sie uns Lieferzeit, Etage und Ansprechpartner am Empfang – dann klappt die Übergabe reibungslos." },
    { title: "Wiederkehrende Termine", text: "Regelmäßige Meetings oder Schulungen? Sprechen Sie uns auf wiederkehrende Lieferungen an." },
    { title: "Ernährungsvielfalt", text: "Planen Sie vegetarische und vegane Portionen ein – wir helfen bei der Aufteilung." },
    { title: "Rechnungsdaten", text: "Geben Sie Firma und gegebenenfalls Kostenstelle oder Bestellnummer in der Anfrage an." },
  ],
  faqs: [
    { q: "Bekommen wir eine Rechnung?", a: "Ja, Sie erhalten eine ordnungsgemäße Rechnung mit ausgewiesener Mehrwertsteuer an Ihre Firmenadresse." },
    { q: "Wie kurzfristig können wir bestellen?", a: "Für Lunch und Fingerfood genügen oft wenige Tage Vorlauf. Fragen Sie auch kurzfristig an – wir sagen Ihnen ehrlich, ob es klappt." },
    { q: "Holen Sie Behälter wieder ab?", a: "Je nach Verpackung holen wir Mehrwegbehälter und Equipment nach Absprache wieder ab. Das steht im Angebot." },
  ],
  cta: { title: "Das nächste Meeting wird lecker.", text: "Gästezahl, Datum und Adresse – Sie erhalten ein unverbindliches Angebot mit Rechnungsstellung an Ihre Firma." },
};

export default function Page() {
  return <OccasionPage c={content} />;
}
