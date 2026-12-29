export type Item = { id: string; cat: string; name: string; de: string; allergens: string; cents: number };
export type Karte = { items: Item[]; zones: { plz: string; ort: string; fee: number; min: number }[]; hours: ([string, string] | null)[]; lead: number; step: number; perSlot: number; days: number; pay: { id: string; label: string }[]; phone: string; phoneHref: string };
export type Posten = { id: string; name: string; n: number; cents: number; note: string };
export type Stand = { nr: number; status: string; type: 'lieferung' | 'abholung'; time: string | null; readyAt: number | null; reason: string | null; items: Posten[]; total: number; fee: number; pay: string; created: number };
export type Auftrag = Stand & { id: number; name: string; phone: string; street: string; plz: string; ort: string; note: string };
export type Lage = { active: boolean; open: boolean; reason: string; soldOut: string[]; days: { date: string; times: string[] }[] };

export class ApiError extends Error { constructor(msg: string, public code: number, public field = '') { super(msg); } }
export const karte: Karte = JSON.parse(document.getElementById('karte')!.textContent!);
export const euro = (c: number) => (c / 100).toFixed(2).replace('.', ',') + ' €';
export const demo = !!document.querySelector('meta[name="alsole-demo"]');
export const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
export const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
export const el = (tag: string, props: Record<string, unknown> = {}, ...kids: (Node | string)[]) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
export const uhr = (ts: number) => new Date(ts * 1000).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Berlin' });
/** „2026-12-29 18:15“ → „Di., 29.12., 18:15 Uhr“; heute nur die Uhrzeit */
export const tagName = (d: string) => {
  const berlin = (t: number) => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' });
  if (d === berlin(Date.now())) return 'Heute';
  if (d === berlin(Date.now() + 864e5)) return 'Morgen';
  return new Date(d + 'T12:00:00Z').toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
};
export const wann = (w: string) => { const [d, t] = w.split(' '); return `${tagName(d)}, ${t} Uhr`; };
export const store = {
  get<T>(k: string, or: T): T { try { return JSON.parse(localStorage.getItem(k) ?? 'null') ?? or; } catch { return or; } },
  set(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ohne Speicher geht es auch */ } },
};

export async function api<T = Record<string, unknown>>(a: string, body?: object, q = ''): Promise<T> {
  if (demo) return (await import('./demo')).demoApi(a, body, q) as Promise<T>;
  const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
  let r: Response;
  try { r = await fetch(`/bestellung/api.php?a=${a}${q}`, body ? { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Alsole': '1' }, body: JSON.stringify(body), signal: c.signal } : { signal: c.signal }); }
  catch { throw new ApiError('Keine Verbindung. Bitte versuchen Sie es noch einmal.', 0); }
  finally { clearTimeout(t); }
  const d = await r.json().catch(() => null);
  if (!d) throw new ApiError(`Bestellen geht gerade nicht online. Bitte rufen Sie an: ${karte.phone}`, r.status);
  if (!r.ok) throw new ApiError(d.error, r.status, d.field);
  return d;
}

export function rechnung(dl: HTMLElement, sum: number, fee: number | null) {
  dl.replaceChildren(el('div', {}, el('dt', { textContent: 'Speisen' }), el('dd', { textContent: euro(sum) })));
  if (fee !== null) dl.append(el('div', {}, el('dt', { textContent: 'Lieferung' }), el('dd', { textContent: euro(fee) })));
  dl.append(el('div', { className: 'gesamt' }, el('dt', { textContent: 'Gesamt' }), el('dd', { textContent: euro(sum + (fee ?? 0)) })));
}
