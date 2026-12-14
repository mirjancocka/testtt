import { OccasionPage, type OccasionContent } from "@/components/occasion-page";
import { PHOTOS } from "@/lib/photos";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Weihnachtsfeier-Catering in Wedel & Hamburg",
  description:
    "Catering für die Weihnachtsfeier: Buffet, Menü oder Fingerfood aus Wedel – geliefert ins Büro, in Ihre Location oder als Feier bei uns im Al Sole.",
  path: "/weihnachtsfeier-catering",
  image: PHOTOS.festtafel,
});

const content: OccasionContent = {
  path: "/weihnachtsfeier-catering",
  crumb: "Weihnachtsfeier-Catering",
  priceCategories: ["fingerfood", "buffet", "menue"],
  occasion: "firmenfeier",
  eyebrow: "Catering · Weihnachtsfeier",
  title: "Weihnachtsfeier mit mediterranem Genuss",
  intro:
    "Ein Jahr gemeinsamer Arbeit verdient ein gutes Essen: Wir bringen Buffet, Menü oder Fingerfood zu Ihrer Weihnachtsfeier – ins Büro, in Ihre Location oder Sie feiern direkt bei uns in Wedel.",
  image: PHOTOS.abendgesellschaft,
  includedTitle: "Was wir für Ihre Weihnachtsfeier übernehmen",
  included: [
    "Festliches Buffet, gesetztes Menü oder Fingerfood zum Stehempfang",
    "Vegetarische und vegane Gerichte fest eingeplant",
    "Getränke vom Aperitivo bis zum Kaffee nach Wunsch",
    "Servicepersonal, Geschirr und Gläser auf Anfrage",
    "Rechnung mit ausgewiesener Mehrwertsteuer an Ihre Firma",
    "Auf Wunsch Feier in unseren Räumen im Al Sole",
  ],
  ideas: [
    { title: "Festliches Buffet", text: "Warme und kalte Gerichte für jeden Geschmack – entspannt und gesellig.", image: PHOTOS.buffet },
    { title: "Menü am Tisch", text: "Drei Gänge, serviert von unserem Team – für den festlichen Rahmen.", image: PHOTOS.festtafel },
    { title: "Fingerfood zum Stehempfang", text: "Kleine Happen für die lockere Feier im Büro.", image: PHOTOS.miniBurgerCaprese },
  ],
  planning: [
    { title: "Früh reservieren", text: "November und Dezember sind gefragt. Je früher Sie anfragen, desto sicherer bekommen Sie Ihren Wunschtermin." },
    { title: "Gästezahl schätzen", text: "Eine grobe Zahl genügt für das Angebot. Die genaue Zahl stimmen wir später mit Ihnen ab." },
    { title: "Ort klären", text: "Büro, gemietete Location oder bei uns im Al Sole? Davon hängen Equipment und Service ab." },
    { title: "Ernährungswünsche", text: "Fragen Sie im Team nach Allergien und vegetarischen oder veganen Wünschen." },
  ],
  faqs: [
    { q: "Können wir die Weihnachtsfeier bei Ihnen feiern?", a: "Gern – fragen Sie in der Anfrage „Im Al Sole“ an. Wir prüfen die Verfügbarkeit und melden uns mit einem Vorschlag." },
    { q: "Wie früh sollten wir anfragen?", a: "Für Termine im Dezember am besten schon im Spätsommer oder Herbst. Fragen Sie aber auch kurzfristig an – wir sagen Ihnen ehrlich, was möglich ist." },
    { q: "Gibt es ein Weihnachtsmenü?", a: "Wir stellen Menü oder Buffet passend zu Ihrem Budget und Ihren Wünschen zusammen – gern mit saisonalen Gerichten." },
  ],
  secondary: { href: "/weihnachts-catering", label: "Weihnachtsmenü & -buffet" },
  cta: { title: "Die Weihnachtsfeier wird lecker.", text: "Datum, Gästezahl und Ort – in rund zwei Minuten angefragt, Sie erhalten ein unverbindliches Angebot." },
};

export default function Page() {
  return <OccasionPage c={content} />;
}
