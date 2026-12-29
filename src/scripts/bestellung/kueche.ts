import { api, ApiError, demo, karte, euro, el, $, $$, uhr, wann, type Auftrag } from './api';
type Antwort = { orders: Auftrag[]; soldOut: string[]; pause: number };
let daten: Antwort = { orders: [], soldOut: [], pause: 0 }, ton: AudioContext | null = null, bild = '', timer = 0, gut = 0;
const zeigeInnen = (an: boolean) => { $('[data-innen]').hidden = !an; $('[data-tor]').hidden = an; };

/* Klingelt alle paar Sekunden, solange eine neue Bestellung wartet */
function tonAn() { ton ??= new AudioContext(); ton.resume(); const b = $('[data-ton]'); b.textContent = 'Ton ist an'; b.setAttribute('aria-pressed', 'true'); }
function klingel() {
  if (!ton || ton.state !== 'running' || !$('[data-ton]').matches('[aria-pressed="true"]')) return;
  [880, 1174, 1568].forEach((f, i) => { const o = ton!.createOscillator(), g = ton!.createGain(), t = ton!.currentTime + i * 0.18; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5); o.connect(g).connect(ton!.destination); o.start(t); o.stop(t + 0.55); });
}
setInterval(() => { if (daten.orders.some((o) => o.status === 'neu')) klingel(); }, 5000);

async function tu(a: string, body: object, b?: HTMLButtonElement) {
  if (b) b.disabled = true;
  try { await api(a, body); } catch (e) { meldung((e as Error).message); }
  if (b) b.disabled = false;
  await hole();
}
const meldung = (t: string) => { $('[data-netz]').textContent = t; $('[data-netz]').classList.toggle('rot', !!t); };

function karteFuer(o: Auftrag) {
  const l = o.type === 'lieferung', min = Math.floor((Date.now() / 1000 - o.created) / 60);
  const k = el('article', { className: o.status }), tun = el('div', { className: 'tun' });
  const knopf = (t: string, body: object, c = '') => { const b = el('button', { type: 'button', textContent: t, className: c }) as HTMLButtonElement; b.onclick = () => tu('set', { id: o.id, ...body }, b); return b; };
  k.append(el('h3', {}, `Nr. ${o.nr} `, el('span', { textContent: l ? 'Lieferung' : 'Abholung' })),
    el('p', { className: 'zeit', textContent: o.time ? wann(o.time) : o.readyAt ? `bis ${uhr(o.readyAt)} Uhr` : `so schnell wie möglich, seit ${min} Min.` }),
    el('ul', {}, ...o.items.map((p) => el('li', {}, el('b', { textContent: `${p.n} ×` }), el('span', { textContent: ' ' + p.name }), p.note ? el('em', { textContent: p.note }) : ''))));
  if (o.note) k.append(el('p', { className: 'hinweis', textContent: o.note }));
  if (o.name) k.append(el('p', {}, `${o.name}, `, el('a', { href: 'tel:' + o.phone.replace(/[^\d+]/g, ''), textContent: o.phone })));
  if (o.street) k.append(el('p', {}, el('a', { href: 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(`${o.street}, ${o.plz} ${o.ort}`), target: '_blank', rel: 'noopener', textContent: `${o.street}, ${o.plz} ${o.ort}` })));
  k.append(el('p', { className: 'geld' }, el('b', { textContent: euro(o.total) }), ` ${o.pay}`));
  if (o.reason) k.append(el('p', { textContent: `Abgelehnt: ${o.reason}` }));
  if (o.status === 'neu') {
    if (o.time) tun.append(knopf('Annehmen', { status: 'angenommen' }, 'ja')); else for (const m of [30, 45, 60, 75]) tun.append(knopf(`${m} Min.`, { status: 'angenommen', minutes: m }, 'ja'));
    const nein = el('button', { type: 'button', textContent: 'Ablehnen', className: 'leise' }); nein.onclick = () => ablehnen(o); tun.append(nein);
  }
  if (o.status === 'angenommen') tun.append(knopf(l ? 'Ist unterwegs' : 'Ist abholbereit', { status: l ? 'unterwegs' : 'bereit' }, 'ja'));
  if (o.status === 'unterwegs' || o.status === 'bereit') tun.append(knopf(l ? 'Geliefert' : 'Abgeholt', { status: 'fertig' }, 'ja'));
  if (o.status !== 'neu' && !demo) { const d = el('button', { type: 'button', textContent: 'Bon drucken', className: 'leise' }); d.onclick = () => { k.classList.add('druck'); print(); k.classList.remove('druck'); }; tun.append(d); }
  k.append(tun); return k;
}
function ablehnen(o: Auftrag) {
  const d = $<HTMLDialogElement>('[data-nein]'); $('[data-nein-tel]').textContent = o.phone; d.returnValue = ''; d.showModal();
  d.onclose = () => { if (d.returnValue === 'nein') tu('set', { id: o.id, status: 'abgelehnt', reason: $<HTMLInputElement>('#reason').value }); };
}
function zeichne() {
  const sp: Record<string, string[]> = { neu: ['neu'], arbeit: ['angenommen'], raus: ['unterwegs', 'bereit'], fertig: ['fertig', 'abgelehnt'] };
  const neu = JSON.stringify(daten) + Math.floor(Date.now() / 60000); // nur neu zeichnen, wenn sich etwas ändert
  if (neu !== bild) {
    bild = neu;
    for (const [k, st] of Object.entries(sp)) {
      const l = daten.orders.filter((o) => st.includes(o.status));
      $(`[data-spalte="${k}"]`).replaceChildren(...(l.length ? l.map(karteFuer) : [el('p', { className: 'leer', textContent: k === 'neu' ? 'Keine neuen Bestellungen.' : 'Nichts offen.' })]));
      $(`[data-n="${k}"]`).textContent = String(l.length);
    }
    const n = daten.orders.filter((o) => o.status === 'neu').length; document.title = (n ? `(${n}) ` : '') + 'Küche – Al Sole Bestellungen';
    $('[data-pause]').textContent = daten.pause ? `Pause beenden (noch ${Math.ceil(daten.pause / 60)} Min.)` : '30 Min. Pause'; $('[data-pause]').classList.toggle('an', !!daten.pause);
    $('[data-karte-auf]').textContent = `Ausverkauft (${daten.soldOut.length})`;
  }
}
async function hole() {
  clearTimeout(timer);
  const vorher = new Set(daten.orders.filter((o) => o.status === 'neu').map((o) => o.id));
  try {
    daten = await api<Antwort>('orders'); gut = Date.now(); meldung(''); zeigeInnen(true); zeichne();
    if (daten.orders.some((o) => o.status === 'neu' && !vorher.has(o.id))) klingel();
  } catch (e) {
    if ((e as ApiError).code === 401) return zeigeInnen(false);
    if ((e as ApiError).code === 503) { zeigeInnen(false); $('[data-tor-fehler]').textContent = (e as Error).message; return; }
    meldung(gut ? `Keine Verbindung seit ${uhr(gut / 1000)} Uhr. Neue Bestellungen kommen nicht an.` : 'Keine Verbindung.');
  }
  timer = window.setTimeout(hole, demo ? 2000 : 6000);
}
$<HTMLFormElement>('[data-tor]').addEventListener('submit', async (e) => {
  e.preventDefault(); tonAn(); const p = $<HTMLInputElement>('#password');
  try { await api('login', { password: p.value }); p.value = ''; $('[data-tor-fehler]').textContent = ''; hole(); } catch (x) { $('[data-tor-fehler]').textContent = (x as Error).message; p.select(); }
});
$('[data-ton]').addEventListener('click', (e) => { const b = e.currentTarget as HTMLElement; if (b.getAttribute('aria-pressed') === 'true') { b.setAttribute('aria-pressed', 'false'); b.textContent = 'Ton ist aus'; } else { tonAn(); klingel(); } });
$('[data-pause]').addEventListener('click', () => tu('pause', { minutes: daten.pause ? 0 : 30 }));
$('[data-raus]').addEventListener('click', async () => { if (demo) return meldung('In der Vorschau gibt es keine Anmeldung.'); await api('logout', {}).catch(() => {}); location.reload(); });
$('[data-karte-auf]').addEventListener('click', () => {
  $('[data-aus-liste]').replaceChildren(...karte.items.map((i) => { const c = el('input', { type: 'checkbox', checked: daten.soldOut.includes(i.id) }) as HTMLInputElement; c.onchange = () => tu('stock', { id: i.id, on: !c.checked }); return el('label', {}, c, i.name); }));
  $<HTMLDialogElement>('[data-aus]').showModal();
});
$('[data-aus-zu]').addEventListener('click', () => $<HTMLDialogElement>('[data-aus]').close());
$$('[data-demo]').forEach((d) => (d.hidden = !demo));
hole();
// Bildschirm wach halten, solange die Küche offen ist
const wach = () => { if (!document.hidden) (navigator as any).wakeLock?.request('screen').catch(() => {}); };
wach(); document.addEventListener('visibilitychange', () => { wach(); if (!document.hidden) hole(); });
