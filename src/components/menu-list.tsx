import { parseMenu } from "@/lib/menu-format";

/** Dishes of a menu with section titles ("Warmes Buffet") and "oder" between alternatives. */
export function MenuList({ items, dark = false }: { items: string[]; dark?: boolean }) {
  const sections = parseMenu(items);
  if (!sections.length) return null;
  return (
    <div className={`mt-5 space-y-5 border-t border-dashed pt-5 ${dark ? "border-cream/20" : "border-sand"}`}>
      {sections.map((s, i) => (
        <section key={i} aria-label={s.title ?? undefined}>
          {s.title && <h4 className={`mb-2 font-sans text-xs font-semibold uppercase tracking-[0.16em] ${dark ? "text-[#f6cf8f]" : "text-terracotta"}`}>{s.title}</h4>}
          <ul className="space-y-1.5">
            {s.entries.map((e, j) =>
              e.kind === "or" ? (
                <li key={j} className={`flex items-center gap-3 pl-4 text-sm italic ${dark ? "text-cream/60" : "text-ink-soft"}`}>
                  <span aria-hidden="true" className={`h-px w-5 ${dark ? "bg-cream/25" : "bg-sand"}`} />
                  oder
                  <span aria-hidden="true" className={`h-px flex-1 ${dark ? "bg-cream/25" : "bg-sand"}`} />
                </li>
              ) : (
                <li key={j} className="flex gap-2.5 leading-snug">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-saffron" />
                  <span>{e.text}</span>
                </li>
              ),
            )}
          </ul>
        </section>
      ))}
    </div>
  );
}
