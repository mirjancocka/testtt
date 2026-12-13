/* Line icons for the quote funnel – same stroke style as icons.tsx. */
import { IconBuffet, IconFingerfood, IconLunch, IconMenu, IconTruck } from "./icons";

type P = { className?: string };
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const Svg = ({ className = "h-9 w-9", children }: P & { children: React.ReactNode }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true" {...base}>{children}</svg>
);

export const IconRings = (p: P) => (
  <Svg {...p}><circle cx="12" cy="19" r="7" /><circle cx="20" cy="19" r="7" /><path d="m17 5 3 3 3-3-1.5-2h-3z" /></Svg>
);
export const IconCake = (p: P) => (
  <Svg {...p}><rect x="5" y="16" width="22" height="11" rx="2" /><path d="M5 21c2.5 2 4.5 2 7 0s4.5-2 7 0 4.5 2 8 0M11 16v-4M16 16v-4M21 16v-4" /><path d="M11 9.5c-.8-1 0-2.2 0-3 .8.8 1 2 0 3zM16 9.5c-.8-1 0-2.2 0-3 .8.8 1 2 0 3zM21 9.5c-.8-1 0-2.2 0-3 .8.8 1 2 0 3z" /></Svg>
);
export const IconFamily = (p: P) => (
  <Svg {...p}><circle cx="10" cy="9" r="3" /><circle cx="22" cy="9" r="3" /><circle cx="16" cy="17" r="2.3" /><path d="M4 26v-5a6 6 0 0 1 12 0M16 21a6 6 0 0 1 12 0v5M12.5 27v-2a3.5 3.5 0 0 1 7 0v2" /></Svg>
);
export const IconSun = (p: P) => (
  <Svg {...p}><circle cx="16" cy="16" r="5.5" /><path d="M16 3v3M16 26v3M3 16h3M26 16h3M6.8 6.8l2.1 2.1M23.1 23.1l2.1 2.1M6.8 25.2l2.1-2.1M23.1 8.9l2.1-2.1" /></Svg>
);
export const IconCandle = (p: P) => (
  <Svg {...p}><rect x="11" y="13" width="10" height="15" rx="1.5" /><path d="M16 13v-2M16 11c-2-1.8-1.5-4.6 0-7 1.5 2.4 2 5.2 0 7z" /><path d="M7 28h18" /></Svg>
);
export const IconGlasses = (p: P) => (
  <Svg {...p}><path d="M7 4h7l-.5 6a3 3 0 0 1-6 0zM18 4h7l-.5 6a3 3 0 0 1-6 0zM10.5 13v11M21.5 13v11M7 27h7M18 27h7" /><path d="M7.4 7.5h6.2M18.4 7.5h6.2" /></Svg>
);
export const IconParty = (p: P) => (
  <Svg {...p}><path d="M5 27 11 9l12 12z" /><path d="M8.3 17.5l6.2 6.2M9.8 13l9.2 9.2" /><path d="M19 4v3M24 9h3M22 6l2-2M25 14c1.5 0 2-1 3-1" /></Svg>
);
export const IconPresentation = (p: P) => (
  <Svg {...p}><rect x="4" y="5" width="24" height="15" rx="1.5" /><path d="M16 20v4M11 28l5-4 5 4M9 15l4-4 3 3 6-5" /></Svg>
);
export const IconSparkle = (p: P) => (
  <Svg {...p}><path d="M14 4c.8 5.5 3 8 9 9-6 1-8.2 3.5-9 9-.8-5.5-3-8-9-9 6-1 8.2-3.5 9-9zM25 20c.3 2 1.2 3 3 3.3-1.8.4-2.7 1.3-3 3.3-.3-2-1.2-3-3-3.3 1.8-.4 2.7-1.3 3-3.3z" /></Svg>
);
export const IconGrill = (p: P) => (
  <Svg {...p}><path d="M5 12h22a11 11 0 0 1-22 0z" /><path d="M9 21.5 6.5 28M23 21.5l2.5 6.5M16 23v5" /><path d="M11 8c-1-1.2 0-2.5 0-3.5M16 8c-1-1.2 0-2.5 0-3.5M21 8c-1-1.2 0-2.5 0-3.5" /></Svg>
);
export const IconDessert = (p: P) => (
  <Svg {...p}><path d="M8 14h16l-2 13H10z" /><path d="M8 14a8 8 0 0 1 16 0" /><path d="M16 6V3.5M11 20h10" /></Svg>
);
export const IconQuestion = (p: P) => (
  <Svg {...p}><circle cx="16" cy="16" r="12" /><path d="M12.5 12.5a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.2-1.5 2.3v1" /><path d="M16 23h.01" /></Svg>
);
export const IconHome = (p: P) => (
  <Svg {...p}><path d="M4 15 16 5l12 10M7 13v14h18V13" /><path d="M13 27v-7h6v7" /></Svg>
);
export const IconRestaurant = (p: P) => (
  <Svg {...p}><path d="M3 23c3 2 5 2 8 0s5-2 8 0 5 2 8 0" /><circle cx="16" cy="13" r="5" /><path d="M16 3v2M8 13H6M26 13h-2M9.5 6.5l1.4 1.4M22.5 6.5l-1.4 1.4" /><path d="M3 28c3 2 5 2 8 0s5-2 8 0 5 2 8 0" /></Svg>
);
export const IconTable = (p: P) => (
  <Svg {...p}><path d="M3 13h26M7 13l-2 14M25 13l2 14M9 20h14" /><path d="M10 13c0-3 2.5-5 6-5s6 2 6 5" /></Svg>
);
export const IconWaiter = (p: P) => (
  <Svg {...p}><circle cx="16" cy="7" r="3.5" /><path d="M9 28V17a7 7 0 0 1 14 0v11M13.5 13.5 16 17l2.5-3.5" /><path d="M25 14h5M27.5 14v-1.5" /></Svg>
);
export const IconCoins = ({ count = 1, className = "h-9 w-9" }: P & { count?: number }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true" {...base}>
    {Array.from({ length: count }, (_, i) => {
      const y = 25 - i * 5;
      return (
        <g key={i}>
          <ellipse cx="16" cy={y} rx="9" ry="3" />
          {i === count - 1 && <path d={`M7 ${y}v0`} />}
        </g>
      );
    })}
  </svg>
);

export { IconBuffet, IconFingerfood, IconLunch, IconMenu, IconTruck };
