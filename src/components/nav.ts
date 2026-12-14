import { OCCASION_NAV, SERVICES } from "@/lib/services";

export type NavLink = { href: string; label: string };
export type NavItem = NavLink & { children?: NavLink[] };

export const MAIN_NAV: NavItem[] = [
  {
    href: "/menues",
    label: "Kulinarik",
    children: [...SERVICES.map((s) => ({ href: `/${s.slug}`, label: s.navLabel })), { href: "/menues", label: "Alle Menüs & Pakete" }, { href: "/catering-kosten", label: "Preise & Kosten" }],
  },
  { href: "/firmencatering", label: "Catering", children: [...OCCASION_NAV] },
  {
    href: "/eventlocation-wedel",
    label: "Eventlocation",
    children: [
      { href: "/eventlocation-wedel", label: "Feiern im Al Sole" },
      { href: "/seminare-wedel", label: "Seminare & Workshops" },
    ],
  },
  {
    href: "/liefergebiet",
    label: "Liefergebiet",
    children: [
      { href: "/liefergebiet", label: "Alle Orte & PLZ-Check" },
      { href: "/catering-hamburg", label: "Catering Hamburg" },
    ],
  },
  { href: "/ueber-uns", label: "Über uns" },
];
