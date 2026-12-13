/*
 * Menu texts are entered one line per dish. A few simple conventions give them structure:
 *   - a line ending in ":" is a section title          ("Warmes Buffet:")
 *   - a line that is just "oder" separates alternatives ("Lachs" / "oder" / "Steak")
 * Older entries in capitals ("2. GANG · VORSPEISE") or with <b>…</b> also count as titles.
 */
export type MenuEntry = { kind: "dish"; text: string } | { kind: "or" };
export type MenuSection = { title: string | null; entries: MenuEntry[] };

const OR = /^(oder|or)$/i;

function titleOf(line: string): string | null {
  const t = line.trim();
  const tagged = t.match(/^(?:<b>|\*\*|##\s*)(.+?)(?:<\/b>|\*\*)?:?$/i);
  if (tagged) return tagged[1].replace(/<\/?b>|\*\*/gi, "").replace(/:$/, "").trim();
  if (t.endsWith(":")) return t.slice(0, -1).trim();
  const letters = t.replace(/[^A-Za-zÄÖÜäöüß]/g, "");
  if (letters.length >= 4 && letters === letters.toUpperCase()) return t;
  return null;
}

/** Tidies spacing such as "( mit Kartoffeln )" and stray HTML. */
export function cleanDish(s: string): string {
  return s
    .replace(/<\/?[a-z][^>]*>/gi, "")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function parseMenu(items: string[]): MenuSection[] {
  const sections: MenuSection[] = [];
  let current: MenuSection = { title: null, entries: [] };
  for (const raw of items) {
    const line = raw.trim();
    if (!line) continue;
    if (OR.test(line)) {
      if (current.entries.length) current.entries.push({ kind: "or" });
      continue;
    }
    const title = titleOf(line);
    if (title) {
      if (current.title !== null || current.entries.length) sections.push(current);
      current = { title, entries: [] };
      continue;
    }
    current.entries.push({ kind: "dish", text: cleanDish(line) });
  }
  if (current.title !== null || current.entries.length) sections.push(current);
  // drop a trailing "oder"
  for (const s of sections) while (s.entries.at(-1)?.kind === "or") s.entries.pop();
  return sections;
}

/** One-line text version, e.g. for an offer position. */
export function menuAsText(items: string[]): string {
  return parseMenu(items)
    .map((s) => {
      const dishes = s.entries.map((e) => (e.kind === "or" ? "oder" : e.text)).join(", ").replace(/, oder, /g, " oder ");
      return s.title ? `${s.title}: ${dishes}` : dishes;
    })
    .join("; ");
}
