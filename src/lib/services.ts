/*
 * Culinary services, towns and the pages built from them.
 * Town descriptions only use public geography – no invented venues, distances or references.
 */
import type { Faq } from "./content";
import { PHOTOS, type Photo } from "./photos";

export type Service = {
  slug: string;
  /** value for /anfrage?art=… (configurator catering type) */
  format?: string;
  name: string;
  navLabel: string;
  eyebrow: string;
  title: string;
  intro: string;
  /** one sentence used on the town pages, after "{name} in {town}:" */
  pitch: string;
  image: Photo;
  included: string[];
  ideas: { title: string; text: string; image?: Photo }[];
  goodFor: { label: string; href: string }[];
  faqs: Faq[];
};

export const SERVICES: Service[] = [
  {
    slug: "fingerfood-catering",
    format: "fingerfood",
    name: "Fingerfood-Catering",
    navLabel: "Fingerfood",
    eyebrow: "Kulinarik · Fingerfood",
    title: "Fingerfood-Catering: kleine Happen, großer Auftritt",
    intro:
      "Mini-Burger, Blätterteig-Pastetchen, Spieße und Tatar im Glas – mediterranes Fingerfood aus unserer Küche in Wedel, das sich im Stehen genießen lässt und auf jedem Tisch gut aussieht.",
    pitch: "kleine mediterrane Happen, die sich im Stehen essen lassen – ideal für Empfang, Apéro und gesellige Runden.",
    image: PHOTOS.miniBurgerBunt,
    included: [
      "Herzhafte und süße Kreationen, warm und kalt kombinierbar",
      "Ein- bis zwei-Bissen-Portionen – keine Teller, kein Besteck nötig",
      "Vegetarische und vegane Varianten auf Wunsch",
      "Fertig angerichtet auf Platten oder Etageren geliefert",
      "Allergene gekennzeichnet",
      "Auf Wunsch mit Aufbau oder Servicepersonal",
    ],
    ideas: [
      { title: "Mini-Burger", text: "Bunte Buns, saftige Füllungen – der Klassiker für jeden Empfang.", image: PHOTOS.miniBurgerBunt },
      { title: "Pastetchen & Törtchen", text: "Blätterteig mit Kräutercreme oder Roastbeef-Törtchen mit Parmesan.", image: PHOTOS.blaetterteig },
      { title: "Im Glas", text: "Lachstatar mit Avocado oder Dessert mit Physalis – elegant portioniert.", image: PHOTOS.lachstatar },
    ],
    goodFor: [
      { label: "Hochzeitsempfang", href: "/hochzeitscatering" },
      { label: "Firmenempfang & Networking", href: "/firmencatering" },
      { label: "Geburtstag", href: "/geburtstag-catering" },
      { label: "Sommerfest", href: "/sommerfest-catering" },
    ],
    faqs: [
      { q: "Wie viele Stück Fingerfood rechnet man pro Person?", a: "Als Begleitung zum Empfang reichen oft 4–6 Stück pro Person. Soll Fingerfood die Hauptmahlzeit sein, planen Sie eher 12–15 Stück ein. Wir beraten Sie gern zur passenden Menge." },
      { q: "Kann Fingerfood auch warm serviert werden?", a: "Ja. Warme Happen liefern wir in Warmhalteboxen oder bereiten sie mit Servicepersonal vor Ort zu. Sagen Sie uns in der Anfrage, was Sie sich vorstellen." },
      { q: "Gibt es vegetarisches und veganes Fingerfood?", a: "Ja, wir mischen gern vegetarische und vegane Kreationen unter oder stellen eine eigene Auswahl zusammen." },
    ],
  },
  {
    slug: "buffet-catering",
    format: "buffet",
    name: "Buffet-Catering",
    navLabel: "Buffet",
    eyebrow: "Kulinarik · Buffet",
    title: "Buffet-Catering: Vielfalt, bei der jeder fündig wird",
    intro:
      "Garnelen vom Grill, Vitello tonnato, Antipasti, warme Hauptgerichte und Desserts – ein mediterranes Buffet bringt Abwechslung auf den Tisch und lässt Ihre Gäste selbst wählen.",
    pitch: "ein mediterranes Buffet mit kalten und warmen Speisen, an dem sich Ihre Gäste selbst bedienen.",
    image: PHOTOS.buffet,
    included: [
      "Kalte Vorspeisen, warme Hauptgerichte, Beilagen und Desserts",
      "Warmhaltetechnik für die warmen Speisen",
      "Ansprechend dekorierte Buffet-Präsentation",
      "Vegetarische und vegane Gerichte fest eingeplant",
      "Allergene an jedem Gericht ausgewiesen",
      "Lieferung, Aufbau und auf Wunsch Buffetbetreuung",
    ],
    ideas: [
      { title: "Mediterranes Buffet", text: "Garnelen, Calamari und Antipasti – der Süden auf einer Tafel.", image: PHOTOS.calamari },
      { title: "Klassiker", text: "Vitello tonnato, Roastbeef und frische Salate für jeden Geschmack.", image: PHOTOS.vitello },
      { title: "Herbstlich dekoriert", text: "Saisonale Präsentation mit Liebe zum Detail.", image: PHOTOS.fingerfoodBuffet },
    ],
    goodFor: [
      { label: "Hochzeit", href: "/hochzeitscatering" },
      { label: "Weihnachtsfeier", href: "/weihnachtsfeier-catering" },
      { label: "Sommerfest", href: "/sommerfest-catering" },
      { label: "Familienfeier", href: "/private-feiern" },
    ],
    faqs: [
      { q: "Ab wie vielen Gästen lohnt sich ein Buffet?", a: "Ein Buffet funktioniert ab etwa 20 Gästen sehr gut – je mehr Gäste, desto größer die Auswahl, die sich wirtschaftlich anbieten lässt." },
      { q: "Bleiben warme Speisen auch warm?", a: "Ja, warme Gerichte liefern wir in Chafing Dishes oder Warmhaltebehältern. Mit Buffetbetreuung kümmert sich unser Team zusätzlich um Nachschub." },
      { q: "Holen Sie das Equipment wieder ab?", a: "Ja, Warmhaltetechnik, Platten und Leihgeschirr holen wir nach Absprache am Ende der Feier oder am nächsten Tag ab." },
    ],
  },
  {
    slug: "menue-catering",
    format: "menue",
    name: "Menü-Catering",
    navLabel: "Menü & Festessen",
    eyebrow: "Kulinarik · Menü",
    title: "Menü-Catering: festlich am Tisch serviert",
    intro:
      "Für Hochzeit, Jubiläum oder ein besonderes Geschäftsessen: ein mehrgängiges Menü, am Tisch serviert von unserem Team – ruhig, festlich und ganz auf Ihre Gäste ausgerichtet.",
    pitch: "ein mehrgängiges Menü, das unser Team am Tisch serviert – für besonders festliche Anlässe.",
    image: PHOTOS.roastbeef,
    included: [
      "Drei bis fünf Gänge, individuell abgestimmt",
      "Servicepersonal für den Tischservice",
      "Vegetarische, vegane oder allergiefreie Alternativen pro Gang",
      "Abstimmung des Ablaufs mit Reden, Programm und Location",
      "Auf Wunsch Geschirr, Gläser und Tischwäsche",
      "Menükarten nach Absprache",
    ],
    ideas: [
      { title: "Vorspeise", text: "Lachstatar mit Avocado oder Vitello tonnato als eleganter Auftakt.", image: PHOTOS.lachstatar },
      { title: "Festtafel", text: "Eingedeckt, dekoriert und am Tisch serviert.", image: PHOTOS.festtafel },
      { title: "Dessert", text: "Süßes im Glas als krönender Abschluss.", image: PHOTOS.dessert },
    ],
    goodFor: [
      { label: "Hochzeit", href: "/hochzeitscatering" },
      { label: "Jubiläum & runder Geburtstag", href: "/geburtstag-catering" },
      { label: "Weihnachtsfeier", href: "/weihnachtsfeier-catering" },
      { label: "Feiern im Al Sole", href: "/eventlocation-wedel" },
    ],
    faqs: [
      { q: "Wie viele Servicekräfte brauche ich für ein Menü?", a: "Das hängt von Gästezahl, Gängen und Ablauf ab. Als grobe Richtung rechnet man für ein gesetztes Menü mit einer Servicekraft pro 10–15 Gäste. Im Angebot nennen wir Ihnen die konkrete Planung." },
      { q: "Können wir das Menü vorher probieren?", a: "Sprechen Sie uns darauf an – wir finden gemeinsam eine Lösung, damit Sie sicher wählen können." },
      { q: "Brauchen wir eine Küche vor Ort?", a: "Nicht unbedingt. Wir klären vorab, was an der Location vorhanden ist, und bringen die nötige Technik mit." },
    ],
  },
  {
    slug: "grill-catering",
    format: "grill",
    name: "Grill- & BBQ-Catering",
    navLabel: "Grill & BBQ",
    eyebrow: "Kulinarik · Grill & BBQ",
    title: "Grill-Catering: Sommer, Glut und gute Gesellschaft",
    intro:
      "Gegrillte Garnelen, Spieße, Gemüse und frische Salate – mediterranes Grill-Catering für Gartenfeste, Sommerfeiern und Firmenevents unter freiem Himmel.",
    pitch: "Mediterranes vom Grill mit Salaten und Beilagen – ideal für draußen.",
    image: PHOTOS.garnelen,
    included: [
      "Fleisch, Fisch, Garnelen und Gemüse vom Grill",
      "Frische Salate, Brot, Dips und Beilagen",
      "Vegetarische und vegane Grillalternativen",
      "Auf Wunsch mit Grillmeister und Servicepersonal vor Ort",
      "Geschirr, Besteck und Buffettische nach Bedarf",
      "Abstimmung von Strom, Wasser und Aufbaufläche vorab",
    ],
    ideas: [
      { title: "Garnelen vom Grill", text: "Mediterran mariniert und frisch serviert.", image: PHOTOS.garnelen },
      { title: "Spieße & Bällchen", text: "Handlich, herzhaft und perfekt für Stehtische.", image: PHOTOS.baellchen },
      { title: "Meeresfrüchte", text: "Calamari und Sardellen – der Geschmack vom Mittelmeer.", image: PHOTOS.calamari },
    ],
    goodFor: [
      { label: "Sommerfest", href: "/sommerfest-catering" },
      { label: "Gartenfest", href: "/private-feiern" },
      { label: "Firmen-Event", href: "/firmencatering" },
      { label: "Geburtstag", href: "/geburtstag-catering" },
    ],
    faqs: [
      { q: "Was brauchen wir vor Ort für ein Grill-Catering?", a: "Eine ebene Fläche im Freien, idealerweise Strom und Wasser in der Nähe. Wir klären die Gegebenheiten vorab mit Ihnen." },
      { q: "Was passiert bei Regen?", a: "Planen Sie am besten einen überdachten Bereich oder ein Zelt ein. Wir besprechen mit Ihnen eine Ausweichlösung." },
      { q: "Wird vor Ort gegrillt?", a: "Auf Wunsch ja – mit Grillmeister und Servicepersonal. Alternativ liefern wir Gegrilltes warm gehalten an." },
    ],
  },
  {
    slug: "business-lunch",
    format: "office",
    name: "Business-Lunch & Büro-Catering",
    navLabel: "Business-Lunch",
    eyebrow: "Kulinarik · Business-Lunch",
    title: "Business-Lunch: gutes Essen für Meetings und Teams",
    intro:
      "Für Meetings, Schulungen und Workshops liefern wir ein mediterranes Mittagessen verzehrfertig ins Büro – pünktlich, sauber verpackt und mit Rechnung für Ihre Buchhaltung.",
    pitch: "ein verzehrfertiges Mittagessen für Meetings, Schulungen und Teams, pünktlich ins Büro geliefert.",
    image: PHOTOS.vitello,
    included: [
      "Lunch-Buffet, Lunchboxen oder Fingerfood – je nach Anlass",
      "Pünktliche Lieferung zur vereinbarten Uhrzeit",
      "Vegetarische und vegane Optionen",
      "Allergenkennzeichnung",
      "Rechnung mit ausgewiesener Mehrwertsteuer",
      "Wiederkehrende Lieferungen nach Absprache",
    ],
    ideas: [
      { title: "Pranzo im Büro", text: "Pasta, Salat, Focaccia und etwas Süßes.", image: PHOTOS.vitello },
      { title: "Meeting-Snacks", text: "Herzhafte Happen, die zwischen zwei Terminen passen.", image: PHOTOS.miniBurgerCaprese },
      { title: "Lunch-Buffet", text: "Für Schulungstage und größere Teams.", image: PHOTOS.buffet },
    ],
    goodFor: [
      { label: "Firmencatering", href: "/firmencatering" },
      { label: "Seminar im Al Sole", href: "/seminare-wedel" },
      { label: "Weihnachtsfeier", href: "/weihnachtsfeier-catering" },
      { label: "Sommerfest", href: "/sommerfest-catering" },
    ],
    faqs: [
      { q: "Wie kurzfristig können wir einen Business-Lunch bestellen?", a: "Für Lunch genügen oft wenige Tage Vorlauf. Fragen Sie auch kurzfristig an – wir sagen Ihnen ehrlich, ob es klappt." },
      { q: "Bekommen wir eine Rechnung auf die Firma?", a: "Ja, Sie erhalten eine ordnungsgemäße Rechnung mit ausgewiesener Mehrwertsteuer an Ihre Firmenadresse." },
      { q: "Bieten Sie regelmäßige Lieferungen an?", a: "Sprechen Sie uns auf wiederkehrende Termine an – wir stimmen Rhythmus und Auswahl mit Ihnen ab." },
    ],
  },
  {
    slug: "weihnachts-catering",
    name: "Weihnachts-Catering",
    navLabel: "Weihnachten",
    eyebrow: "Kulinarik · Weihnachten",
    title: "Weihnachts-Catering: festlich essen, entspannt feiern",
    intro:
      "Weihnachtsmenü, Weihnachtsbuffet oder festliches Fingerfood – für die Weihnachtsfeier im Büro, das Fest mit der Familie oder den Jahresabschluss mit Kunden. Mediterran gekocht, mit saisonalen Zutaten.",
    pitch: "ein festliches Weihnachtsmenü, Weihnachtsbuffet oder Fingerfood für Weihnachtsfeier und Familienfest.",
    image: PHOTOS.abendgesellschaft,
    included: [
      "Weihnachtsmenü mit drei oder mehr Gängen, am Tisch serviert",
      "Weihnachtsbuffet mit warmen und kalten Speisen",
      "Festliches Fingerfood für den Stehempfang",
      "Saisonale Zutaten und winterliche Desserts",
      "Vegetarische und vegane Alternativen",
      "Auf Wunsch Servicepersonal, Geschirr und Dekoration",
    ],
    ideas: [
      { title: "Weihnachtsmenü", text: "Mehrere Gänge an der festlich gedeckten Tafel – serviert von unserem Team.", image: PHOTOS.festtafel },
      { title: "Weihnachtsbuffet", text: "Vielfalt für alle: Antipasti, warme Hauptgerichte und Süßes.", image: PHOTOS.buffet },
      { title: "Winterliche Desserts", text: "Süßes im Glas als festlicher Abschluss.", image: PHOTOS.dessert },
    ],
    goodFor: [
      { label: "Weihnachtsfeier im Unternehmen", href: "/weihnachtsfeier-catering" },
      { label: "Familienfeier", href: "/private-feiern" },
      { label: "Feiern im Al Sole", href: "/eventlocation-wedel" },
      { label: "Firmencatering", href: "/firmencatering" },
    ],
    faqs: [
      { q: "Wann sollte ich Weihnachts-Catering anfragen?", a: "So früh wie möglich – Termine im Dezember sind schnell vergeben. Viele Firmen planen ihre Weihnachtsfeier schon im Spätsommer oder Herbst." },
      { q: "Liefern Sie auch an den Feiertagen?", a: "Termine rund um Heiligabend und die Feiertage sprechen wir individuell ab. Fragen Sie mit Ihrem Wunschdatum an, dann sagen wir Ihnen, was möglich ist." },
      { q: "Weihnachtsmenü oder Weihnachtsbuffet – was passt besser?", a: "Ein Menü wirkt festlicher und ruhiger, ein Buffet ist geselliger und bietet mehr Auswahl. Bei größeren Gruppen empfehlen wir oft das Buffet – wir beraten Sie gern." },
    ],
  },
  {
    slug: "dessert-catering",
    name: "Dessert-Catering",
    navLabel: "Desserts",
    eyebrow: "Kulinarik · Desserts",
    title: "Dessert-Catering: der süße Schlusspunkt",
    intro:
      "Desserts im Glas, kleine Törtchen und Süßes zum Kaffee – als Abschluss für Menü oder Buffet oder als eigenes Dessertbuffet für Ihre Feier.",
    pitch: "Desserts im Glas, kleine Törtchen und Süßes zum Kaffee – als Abschluss oder eigenes Dessertbuffet.",
    image: PHOTOS.dessert,
    included: [
      "Desserts im Glas und kleine süße Happen",
      "Als Ergänzung zu Fingerfood, Buffet oder Menü",
      "Eigenes Dessertbuffet für Hochzeit und Feier",
      "Auf Wunsch mit Kaffee und Tee",
      "Allergene gekennzeichnet",
      "Fertig angerichtet geliefert",
    ],
    ideas: [
      { title: "Im Glas", text: "Cremig, fruchtig und schön portioniert – etwa mit Physalis.", image: PHOTOS.dessert },
      { title: "Zum Empfang", text: "Süße Happen, die zum Sekt passen.", image: PHOTOS.blaetterteig },
      { title: "Zur Festtafel", text: "Als krönender Abschluss nach dem Menü.", image: PHOTOS.festtafel },
    ],
    goodFor: [
      { label: "Hochzeit", href: "/hochzeitscatering" },
      { label: "Geburtstag", href: "/geburtstag-catering" },
      { label: "Trauerfeier & Kaffeetafel", href: "/trauerfeier-catering" },
    ],
    faqs: [
      { q: "Kann ich nur Desserts bestellen?", a: "Ja, als eigenes Dessertbuffet ist das möglich. Fragen Sie mit Gästezahl und Datum an." },
      { q: "Wie viele Desserts pro Person?", a: "Nach einem Menü genügt meist eine Portion, als Dessertbuffet rechnet man mit zwei bis drei kleinen Desserts pro Person." },
    ],
  },
];

export type Town = {
  slug: string;
  name: string;
  /** "in Wedel", "in den Holmer Sandbergen" … – always "in {name}" here */
  postalCodes: string[];
  /** two or three sentences of public geography */
  about: string;
  /** typical settings to mention */
  settings: string;
  nearby: string[];
};

export const TOWNS: Town[] = [
  {
    slug: "wedel",
    name: "Wedel",
    postalCodes: ["22880"],
    about: "Wedel ist unser Zuhause: Unsere Küche liegt direkt am Elbufer, nur wenige Minuten vom Willkomm-Höft entfernt. Kürzer kann der Weg zu Ihrer Feier kaum sein.",
    settings: "Ob im Garten, im Vereinsheim, im Büro oder direkt bei uns im Al Sole",
    nearby: ["holm", "rissen", "schenefeld", "uetersen"],
  },
  {
    slug: "holm",
    name: "Holm",
    postalCodes: ["25488"],
    about: "Holm liegt gleich nördlich von Wedel, zwischen Feldern und den Holmer Sandbergen. Für Feiern auf dem Land sind wir schnell vor Ort.",
    settings: "Ob auf dem Hof, im Garten oder im Festzelt",
    nearby: ["wedel", "uetersen", "pinneberg", "schenefeld"],
  },
  {
    slug: "uetersen",
    name: "Uetersen",
    postalCodes: ["25436"],
    about: "Die Rosenstadt Uetersen liegt an der Pinnau im Norden unseres Liefergebiets – ländlich geprägt und gut von Wedel aus erreichbar.",
    settings: "Ob zu Hause, im Gemeindehaus oder in Ihrer Firma",
    nearby: ["holm", "pinneberg", "wedel", "rellingen"],
  },
  {
    slug: "pinneberg",
    name: "Pinneberg",
    postalCodes: ["25421"],
    about: "Die Kreisstadt Pinneberg ist mit vielen Unternehmen, Vereinen und Familien ein wichtiger Teil unseres Liefergebiets im Kreis Pinneberg.",
    settings: "Ob im Büro, im Vereinsheim oder bei Ihnen zu Hause",
    nearby: ["rellingen", "halstenbek", "uetersen", "holm"],
  },
  {
    slug: "rellingen",
    name: "Rellingen",
    postalCodes: ["25462"],
    about: "Rellingen liegt zwischen Pinneberg und Hamburg-Eidelstedt – mit Gewerbegebieten, ruhigen Wohnstraßen und viel Grün.",
    settings: "Ob im Firmengebäude, im Garten oder im Gemeindesaal",
    nearby: ["pinneberg", "halstenbek", "schenefeld"],
  },
  {
    slug: "halstenbek",
    name: "Halstenbek",
    postalCodes: ["25469"],
    about: "Halstenbek grenzt direkt an Hamburg und ist bekannt für seine Baumschulen. Von Wedel aus sind wir über Schenefeld schnell bei Ihnen.",
    settings: "Ob im eigenen Garten, im Vereinsheim oder im Büro",
    nearby: ["schenefeld", "rellingen", "pinneberg"],
  },
  {
    slug: "schenefeld",
    name: "Schenefeld",
    postalCodes: ["22869"],
    about: "Schenefeld liegt zwischen Wedel und dem Hamburger Westen – mit Unternehmen, Schulen und vielen Familien in unmittelbarer Nachbarschaft.",
    settings: "Ob im Büro, im Garten oder in Ihrer Location",
    nearby: ["halstenbek", "osdorf", "wedel", "rissen"],
  },
  {
    slug: "rissen",
    name: "Hamburg-Rissen",
    postalCodes: ["22559"],
    about: "Rissen ist Hamburgs westlichster Stadtteil und unser direkter Nachbar – zwischen Elbhang und dem Wald Klövensteen.",
    settings: "Ob in der Villa am Elbhang, im Garten oder im Clubhaus",
    nearby: ["wedel", "blankenese", "schenefeld", "osdorf"],
  },
  {
    slug: "blankenese",
    name: "Hamburg-Blankenese",
    postalCodes: ["22587"],
    about: "Blankenese mit Treppenviertel und Elbstrand ist einer der schönsten Orte für Feiern an der Elbe – und von Wedel aus nur einen Katzensprung entfernt.",
    settings: "Ob im Haus am Elbhang, im Garten oder in einer Location an der Elbe",
    nearby: ["rissen", "nienstedten", "osdorf", "wedel"],
  },
  {
    slug: "osdorf",
    name: "Hamburg-Osdorf",
    postalCodes: ["22549"],
    about: "Osdorf verbindet Wohnviertel, Gewerbe und Grünflächen im Hamburger Westen – ein Stadtteil, in dem wir für Firmen und Familien gleichermaßen liefern.",
    settings: "Ob im Büro, im Garten oder im Gemeinschaftsraum",
    nearby: ["blankenese", "schenefeld", "nienstedten", "othmarschen"],
  },
  {
    slug: "nienstedten",
    name: "Hamburg-Nienstedten",
    postalCodes: ["22609"],
    about: "Nienstedten liegt an der Elbchaussee zwischen Blankenese und Othmarschen – mit großen Gärten, Elbblick und vielen privaten Feiern.",
    settings: "Ob im Garten mit Elbblick, im Haus oder im Club",
    nearby: ["blankenese", "othmarschen", "osdorf"],
  },
  {
    slug: "othmarschen",
    name: "Hamburg-Othmarschen",
    postalCodes: ["22605"],
    about: "Othmarschen und die Elbvororte rund um den Jenischpark verbinden ruhige Wohnlage mit vielen Büros in Elbnähe.",
    settings: "Ob im Büro, in der Stadtvilla oder im Garten",
    nearby: ["nienstedten", "altona", "osdorf"],
  },
  {
    slug: "altona",
    name: "Hamburg-Altona",
    postalCodes: ["22763", "22765", "22767", "22761"],
    about: "Altona und Ottensen sind lebendig, kreativ und voller Agenturen, Studios und Lofts – der östliche Rand unseres Liefergebiets.",
    settings: "Ob im Loft, in der Agentur oder im Hinterhof",
    nearby: ["othmarschen", "nienstedten", "osdorf"],
  },
];

export function getService(slug: string) {
  return SERVICES.find((s) => s.slug === slug);
}
export function getTown(slug: string) {
  return TOWNS.find((t) => t.slug === slug);
}
/** the town name without "Hamburg-" for compact labels */
export function shortTown(t: Town) {
  return t.name.replace(/^Hamburg-/, "");
}
export function servicePath(s: Service, t?: Town) {
  return t ? `/${s.slug}/${t.slug}` : `/${s.slug}`;
}

/** Occasion pages under "Catering" in the navigation. */
export const OCCASION_NAV = [
  { href: "/hochzeitscatering", label: "Hochzeitscatering" },
  { href: "/firmencatering", label: "Firmencatering" },
  { href: "/private-feiern", label: "Private Feiern" },
  { href: "/geburtstag-catering", label: "Geburtstag & Jubiläum" },
  { href: "/weihnachtsfeier-catering", label: "Weihnachtsfeier" },
  { href: "/sommerfest-catering", label: "Sommerfest" },
  { href: "/trauerfeier-catering", label: "Trauerfeier" },
] as const;
