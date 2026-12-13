/**
 * Typographic logo modelled on the Al Sole restaurant mark: the name in a
 * high-contrast Didone serif over a widely spaced line of small capitals.
 */
export function Wordmark({ name, tagline = "Catering · Events · Wedel", size = "md" }: { name: string; tagline?: string; size?: "md" | "lg" }) {
  const brand = name.replace(/ Catering$/i, "");
  const words = tagline.split("·").map((w) => w.trim());
  return (
    <span translate="no" className="notranslate inline-flex flex-col items-center leading-none">
      <span className={`font-brand font-normal tracking-[0.01em] ${size === "lg" ? "text-[2.6rem]" : "text-[1.9rem]"}`}>{brand}</span>
      <span className={`mt-1 flex items-center gap-[0.55em] font-sans font-medium uppercase tracking-[0.34em] opacity-80 ${size === "lg" ? "text-[0.7rem]" : "text-[0.56rem]"}`}>
        {words.map((w, i) => (
          <span key={w} className="flex items-center gap-[0.55em]">
            {i > 0 && <span aria-hidden="true" className="h-[0.32em] w-[0.32em] rounded-full bg-saffron" />}
            {w}
          </span>
        ))}
      </span>
    </span>
  );
}
