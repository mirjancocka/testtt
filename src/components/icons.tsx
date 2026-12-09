type P = { className?: string };
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export const IconFingerfood = ({ className = "h-8 w-8" }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true" {...base}>
    <path d="M6 26 26 6" />
    <circle cx="12" cy="20" r="3.2" />
    <rect x="15" y="12.5" width="5" height="5" rx="1.2" transform="rotate(45 17.5 15)" />
    <path d="M24 8.5c-1-1.5-.3-3.4 1.6-3.8" />
  </svg>
);
export const IconBuffet = ({ className = "h-8 w-8" }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true" {...base}>
    <path d="M4 23h24M6 23a10 10 0 0 1 20 0" />
    <path d="M16 13v-2.5M14.5 10.5h3" />
    <path d="M7 27h18" />
  </svg>
);
export const IconMenu = ({ className = "h-8 w-8" }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true" {...base}>
    <circle cx="16" cy="16" r="8" />
    <circle cx="16" cy="16" r="4.5" />
    <path d="M4 6v7a2 2 0 0 0 2 2v11M4 6v5M6 6v5M8 6v7a2 2 0 0 1-2 2" />
    <path d="M27 26V6c-2 1.5-3 4-3 8h3" />
  </svg>
);
export const IconLunch = ({ className = "h-8 w-8" }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true" {...base}>
    <rect x="4" y="11" width="24" height="15" rx="2.5" />
    <path d="M4 16h24M16 16v10M11 11V8a5 5 0 0 1 10 0v3" />
  </svg>
);
export const IconTruck = ({ className = "h-6 w-6" }: P) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true" {...base}>
    <path d="M3 8h16v14H3zM19 13h6l4 5v4h-10" />
    <circle cx="9" cy="23.5" r="2.5" />
    <circle cx="23" cy="23.5" r="2.5" />
  </svg>
);
export const IconCheck = ({ className = "h-5 w-5" }: P) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...base} strokeWidth={2.2}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);
export const IconArrow = ({ className = "h-5 w-5" }: P) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...base} strokeWidth={2}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
