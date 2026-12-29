/* Nur für die Vorschau ohne Server: spielt api.php im Browser nach. Auf alsole.de wird diese Datei nie geladen. */
import { karte, store, ApiError, type Auftrag, type Lage } from './api';
type Db = { orders: (Auftrag & { token: string })[]; soldOut: string[]; pause: number };
const K = 'alsole-demo';
const sec = () => Math.floor(Date.now() / 1000);
const berlin = (ms: number) => new Date(ms).toLocaleString('sv-SE', { timeZone: 'Europe/Berlin' }).slice(0, 16);
const muster = (): Db => {
  const p = (id: string, n: number, note = '') => { const i = karte.items.find((x) => x.id === id)!; return { id, name: i.name, n, cents: i.cents, note }; };
  const o = (nr: number, status: string, type: 'lieferung' | 'abholung', name: string, street: string, items: ReturnType<typeof p>[], vor: number, rest: number | null): Auftrag & { token: string } => {
    const fee = type === 'lieferung' ? karte.zones[0].fee : 0;
    return { token: 'beispiel' + nr, id: nr, nr, status, type, time: null, readyAt: rest === null ? null : sec() + rest * 60, reason: null, items, fee, total: fee + items.reduce((s, i) => s + i.n * i.cents, 0), pay: nr % 2 ? 'Bar' : 'Karte', created: sec() - vor * 60, name, phone: '04103 000000', street, plz: street ? '22880' : '', ort: street ? 'Wedel' : '', note: '' };
  };
  return { soldOut: [], pause: 0, orders: [
    o(1, 'unterwegs', 'lieferung', 'Beispiel Hansen', 'Musterweg 4', [p('margherita', 2), p('hausgemachtes-tiramisu', 1)], 38, 6),
    o(2, 'angenommen', 'abholung', 'Beispiel Petersen', '', [p('diavola', 1), p('capricciosa', 1)], 14, 16),
    o(3, 'neu', 'lieferung', 'Beispiel Jansen', 'Musterstraße 12', [p('tonno-e-cipolla', 1, 'ohne Zwiebeln'), p('quattro-formaggi', 1)], 1, null),
  ] };
};
let mem: Db | null = null;
const load = (): Db => { const d = store.get<Db | null>(K, mem); if (d) return d; const m = muster(); save(m); return m; };
const save = (d: Db) => { mem = d; store.set(K, d); };

const days = () => {
  const now = berlin(Date.now() + karte.lead * 6e4), out: Lage['days'] = [];
  for (let d = 0; d < karte.days; d++) {
    const date = berlin(Date.now() + d * 864e5).slice(0, 10), h = karte.hours[new Date(date + 'T12:00:00Z').getUTCDay()];
    if (!h) continue;
    const m = (s: string) => +s.slice(0, 2) * 60 + +s.slice(3), times: string[] = [];
    for (let t = m(h[0]) + karte.lead; t <= m(h[1]); t += karte.step) { const u = `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; if (`${date} ${u}` >= now) times.push(u); }
    if (times.length) out.push({ date, times });
  }
  return out;
};

export async function demoApi(a: string, body?: any, q = ''): Promise<unknown> {
  await new Promise((r) => setTimeout(r, 180));
  const d = load();
  if (a === 'status') return { active: true, open: d.pause < sec(), reason: d.pause < sec() ? '' : 'pause', soldOut: d.soldOut, days: days() };
  if (a === 'order') {
    for (const [f, m] of [['name', 'Bitte geben Sie Ihren Namen an.'], ['phone', 'Bitte geben Sie eine Telefonnummer an.'], ...(body.type === 'lieferung' ? [['street', 'Bitte geben Sie Straße und Hausnummer an.']] : [])]) if (body[f].trim().length < 2) throw new ApiError(m, 400, f);
    const z = karte.zones.find((x) => x.plz === body.plz)!, fee = body.type === 'lieferung' ? z.fee : 0;
    const items = body.items.map((i: any) => { const x = karte.items.find((y) => y.id === i.id)!; return { id: x.id, name: x.name, n: i.n, cents: x.cents, note: i.note }; });
    const nr = Math.max(0, ...d.orders.map((o) => o.nr)) + 1, token = crypto.getRandomValues(new Uint32Array(4)).reduce((s, n) => s + n.toString(16).padStart(8, '0'), '');
    d.orders.push({ token, id: nr, nr, status: 'neu', type: body.type, time: body.time || null, readyAt: null, reason: null, items, fee, total: fee + items.reduce((s: number, i: any) => s + i.n * i.cents, 0), pay: karte.pay.find((p) => p.id === body.pay)!.label, created: sec(), name: body.name, phone: body.phone, street: fee ? body.street : '', plz: fee ? z.plz : '', ort: fee ? z.ort : '', note: body.note });
    save(d); return { token };
  }
  if (a === 'track') { const o = d.orders.find((x) => q.endsWith(x.token)); if (!o) throw new ApiError('Diese Bestellung haben wir nicht gefunden.', 404); return o; }
  if (a === 'orders') return { orders: d.orders, soldOut: d.soldOut, pause: Math.max(0, d.pause - sec()) };
  if (a === 'pause') d.pause = body.minutes ? sec() + body.minutes * 60 : 0;
  if (a === 'stock') d.soldOut = body.on ? d.soldOut.filter((x) => x !== body.id) : [...d.soldOut, body.id];
  if (a === 'set') { const o = d.orders.find((x) => x.id === body.id)!; o.status = body.status; if (body.reason) o.reason = body.reason; if (body.status === 'angenommen') o.readyAt = o.time ? null : sec() + body.minutes * 60; }
  save(d); return { ok: true };
}
