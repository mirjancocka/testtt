export function SunMark({ className = "h-9 w-9" }: { className?: string }) {
  const rays = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <g transform="translate(24 24)">
        {rays.map((deg) => (
          <rect key={deg} x="-1.6" y="-22" width="3.2" height="7" rx="1.6" fill="currentColor" transform={`rotate(${deg})`} />
        ))}
        <circle r="10.5" fill="currentColor" />
      </g>
    </svg>
  );
}

export function Wordmark({ name }: { name: string }) {
  const [first, ...rest] = name.replace(/ Catering$/i, "").split(" ");
  return (
    <span className="flex items-center gap-2.5">
      <SunMark className="h-8 w-8 text-saffron" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.35rem] font-semibold tracking-tight">
          {first} <span className="italic font-normal">{rest.join(" ")}</span>
        </span>
        <span className="mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.28em] text-ink-soft">Catering · Wedel</span>
      </span>
    </span>
  );
}
