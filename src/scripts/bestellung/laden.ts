import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { api, ApiError, karte, euro, demo, store, el, $, $$, tagName, rechnung, type Lage } from './api';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
type Korb = { id: string; n: number; note: string }[];
const item = Object.fromEntries(karte.items.map((i) => [i.id, i]));
let korb: Korb = store.get<Korb>('alsole-karton', []).filter((p) => item[p.id] && p.n > 0);
let lage: Lage | null = null;
let key = crypto.getRandomValues(new Uint32Array(4)).join('-');

const form = $<HTMLFormElement>('[data-form]'), dialog = $<HTMLDialogElement>('[data-dialog]'), panel = $('[data-karton]'), bar = $('[data-leiste]');
const feld = (n: string) => form.elements.namedItem(n) as HTMLInputElement;
const art = () => ($<HTMLInputElement>('input[name="type"]:checked', panel).value as 'lieferung' | 'abholung');
const zone = () => karte.zones.find((z) => z.plz === feld('plz').value)!;
const summe = () => korb.reduce((s, p) => s + p.n * item[p.id].cents, 0);
const weg = (id: string) => lage?.soldOut.includes(id) ?? false;

/* ---------- Karton ---------- */
function setze(id: string, n: number) {
  const p = korb.find((x) => x.id === id);
  if (p) p.n = Math.min(20, n); else if (n > 0) korb.push({ id, n, note: '' });
  korb = korb.filter((x) => x.n > 0);
  zeichne();
}
function zeile(p: Korb[number]) {
  const i = item[p.id], li = el('li', { className: weg(p.id) ? 'weg' : '' });
  const knopf = (t: string, label: string, d: number) => el('button', { type: 'button', textContent: t, ariaLabel: `${label}: ${i.name}`, onclick: () => { setze(p.id, p.n + d); (panel.querySelector<HTMLElement>(`[data-z="${p.id}"] button${d > 0 ? ':last-of-type' : ''}`) ?? panel).focus({ preventScroll: true }); } });
  li.dataset.z = p.id;
  if (i.cat === 'pizza') li.append(el('img', { src: $<HTMLImageElement>(`[data-item="${p.id}"] img`).src, alt: '' }));
  const note = el('input', { value: p.note, maxLength: 120, placeholder: 'Extrawunsch', ariaLabel: `Wunsch zu ${i.name}`, oninput: (e: Event) => { p.note = (e.target as HTMLInputElement).value; store.set('alsole-karton', korb); } });
  li.append(el('div', {}, el('strong', { textContent: i.name }), weg(p.id) ? el('p', { className: 'fehlt', textContent: 'Gerade ausverkauft, bitte entfernen.' }) : i.cat === 'pizza' ? note : ''),
    el('b', { textContent: euro(p.n * i.cents) }), el('div', { className: 'menge' }, knopf('−', 'Weniger', -1), el('span', { textContent: String(p.n) }), knopf('+', 'Mehr', 1)));
  return li;
}
function zeichne() {
  store.set('alsole-karton', korb);
  const n = korb.reduce((s, p) => s + p.n, 0), sum = summe(), lief = art() === 'lieferung', z = zone();
  $('[data-posten]').replaceChildren(...korb.map(zeile));
  $('[data-leer]').hidden = n > 0; $('[data-summe]').hidden = !n;
  bar.hidden = !n; $('[data-leiste-n]').textContent = String(n); $('[data-leiste-sum]').textContent = euro(sum);
  for (const d of ['[data-rechnung]', '[data-kasse-rechnung]']) rechnung($(d), sum, lief ? z.fee : null);
  $('[data-kasse-posten]').replaceChildren(...korb.map((p) => el('li', {}, el('span', { textContent: `${p.n} × ${item[p.id].name}` }), el('b', { textContent: euro(p.n * item[p.id].cents) }))));
  const fehl = lief ? z.min - sum : 0, aus = korb.some((p) => weg(p.id)), zu = lage && (!lage.active || (!lage.open && !lage.days.length));
  $('[data-fehlt]').textContent = zu ? `Online-Bestellungen sind gerade nicht möglich. Rufen Sie uns an: ${karte.phone}` : fehl > 0 ? `Noch ${euro(fehl)} bis zum Mindestbestellwert von ${euro(z.min)}.` : '';
  $<HTMLButtonElement>('[data-kasse]').disabled = fehl > 0 || aus || !!zu || !lage;
  $('[data-adresse]').hidden = !lief; $('[data-abholort]').hidden = lief;
  $('[data-zahltitel]').textContent = lief ? 'Zahlung bei Lieferung' : 'Zahlung bei Abholung';
}

$$('[data-add]').forEach((b) => b.addEventListener('click', () => {
  const id = b.dataset.add!; setze(id, (korb.find((p) => p.id === id)?.n ?? 0) + 1);
  const txt = b.firstChild!; b.dataset.alt ??= txt.textContent!; txt.textContent = 'Liegt im Karton';
  clearTimeout(+(b.dataset.t ?? 0)); b.dataset.t = String(setTimeout(() => (txt.textContent = b.dataset.alt!), 1400));
  const img = $<HTMLImageElement>(`[data-item="${id}"] img`), ziel = (bar.offsetParent ? bar : panel).getBoundingClientRect();
  if (still || !img) return;
  // Die Pizza rutscht vom Blech in den Karton
  const a = img.getBoundingClientRect(), f = img.cloneNode() as HTMLImageElement;
  Object.assign(f.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px', zIndex: '60', pointerEvents: 'none', margin: '0' });
  f.alt = ''; document.body.append(f);
  const dx = ziel.left + Math.min(60, ziel.width / 2) - a.left - a.width / 2, dy = Math.min(innerHeight - 40, Math.max(60, ziel.top + 90)) - a.top - a.height / 2;
  gsap.timeline({ onComplete: () => f.remove() }).to(f, { x: dx, duration: 0.7, ease: 'power2.in' }, 0).to(f, { y: dy, duration: 0.7, ease: 'back.in(1.4)' }, 0).to(f, { scale: 0.3, rotation: 200, duration: 0.7, ease: 'power1.in' }, 0).to(f, { opacity: 0, duration: 0.12 }, 0.62);
  gsap.fromTo(img, { rotation: 0 }, { rotation: 40, duration: 1.1, ease: 'expo.out', clearProps: 'transform' });
}));
$$('input[name="type"]', panel).forEach((r) => r.addEventListener('change', zeichne));
feld('plz').addEventListener('change', zeichne);
bar.addEventListener('click', () => { panel.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); panel.focus({ preventScroll: true }); });
new IntersectionObserver(([e]) => bar.classList.toggle('ruht', e.isIntersecting), { rootMargin: '0px 0px -25% 0px' }).observe(panel);

/* ---------- Lage: offen, Wunschzeiten, ausverkauft ---------- */
const tag = feld('day') as unknown as HTMLSelectElement, zeit = feld('time') as unknown as HTMLSelectElement;
function fuelleZeit() {
  const alt = zeit.value, d = lage!.days.find((x) => x.date === tag.value), sofort = lage!.open && tag.selectedIndex === 0;
  zeit.replaceChildren(...(sofort ? [new Option('So schnell wie möglich', '')] : []), ...(d?.times ?? []).map((t) => new Option(`${t} Uhr`, t)));
  if ([...zeit.options].some((o) => o.value === alt)) zeit.value = alt;
}
tag.addEventListener('change', fuelleZeit);
async function pruefe() {
  try { lage = await api<Lage>('status'); } catch { lage = { active: false, open: false, reason: 'netz', soldOut: [], days: [] }; }
  const l = lage, heute = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' }), alt = tag.value;
  const tage = l.days.map((d) => d.date); if (l.open && tage[0] !== heute) { l.days.unshift({ date: heute, times: [] }); tage.unshift(heute); }
  tag.replaceChildren(...tage.map((d) => new Option(tagName(d), d))); if (tage.includes(alt)) tag.value = alt;
  fuelleZeit();
  const erst = l.days[0];
  $('[data-lage]').textContent = l.open ? 'Die Küche nimmt gerade Bestellungen an.' : !l.active ? `Bestellen Sie telefonisch: ${karte.phone}` : l.reason === 'pause' ? 'Die Küche macht kurz Pause. Vorbestellen geht weiter.' : erst ? `Jetzt vorbestellen, frühestens ${tagName(erst.date)}, ${erst.times[0]} Uhr.` : '';
  $('[data-lage]').classList.toggle('offen', l.open);
  $$('[data-item]').forEach((li) => { const w = weg(li.dataset.item!); li.classList.toggle('weg', w); $<HTMLButtonElement>('[data-add]', li).disabled = w; });
  zeichne();
}
setInterval(() => { if (!document.hidden) pruefe(); }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) pruefe(); });

/* ---------- Kasse ---------- */
const merk = store.get<Record<string, string>>('alsole-gast', {});
for (const [k, v] of Object.entries(merk)) if (feld(k)) feld(k).value = v;
const fehler = (t: string, f = '') => {
  $('[data-fehler]').textContent = t;
  $$('[aria-invalid]', form).forEach((e) => e.removeAttribute('aria-invalid'));
  const i = f && feld(f); if (i && i.focus) { i.setAttribute('aria-invalid', 'true'); i.focus(); }
};
$('[data-kasse]').addEventListener('click', () => { fehler(''); dialog.showModal(); document.documentElement.classList.add('fest'); });
$('[data-zu]').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => document.documentElement.classList.remove('fest'));
dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const b = $<HTMLButtonElement>('[data-senden]', form), v = (n: string) => feld(n).value.trim(), t = art();
  if (t === 'lieferung' && !/\d/.test(v('street'))) return fehler('Bitte geben Sie Straße und Hausnummer an.', 'street');
  if (v('name').length < 2) return fehler('Bitte geben Sie Ihren Namen an.', 'name');
  if (v('phone').replace(/\D/g, '').length < 6) return fehler('Bitte geben Sie eine Telefonnummer an.', 'phone');
  if (v('email') && !feld('email').validity.valid) return fehler('Bitte prüfen Sie die E-Mail-Adresse.', 'email');
  fehler(''); b.disabled = true; b.textContent = 'Wird gesendet';
  try {
    const { token } = await api<{ token: string }>('order', { key, type: t, items: korb.map(({ id, n, note }) => ({ id, n, note: item[id].cat === 'pizza' ? note : '' })), street: v('street'), plz: v('plz'), name: v('name'), phone: v('phone'), email: v('email'), note: v('note'), website: v('website'), time: zeit.value ? `${tag.value} ${zeit.value}` : '', pay: $<HTMLInputElement>('input[name="pay"]:checked', form).value });
    store.set('alsole-karton', []); store.set('alsole-letzte', token);
    store.set('alsole-gast', { street: v('street'), name: v('name'), phone: v('phone'), email: v('email') });
    location.href = $<HTMLAnchorElement>('[data-stand]').href + '#' + token;
  } catch (x) {
    const f = x as ApiError; b.disabled = false; b.textContent = 'Zahlungspflichtig bestellen';
    if (f.code === 409) await pruefe();
    fehler(f.message, f.field);
  }
});
addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
$$('[data-demo]').forEach((d) => (d.hidden = !demo));
zeichne(); pruefe();

/* ---------- Bewegung: die Pizza kommt aus dem Ofen ---------- */
if (!still) {
  gsap.registerPlugin(ScrollTrigger);
  const o = $('[data-ofen]'), p = $('.ofen-pizza', o);
  gsap.timeline({ delay: 0.15 }).from(p, { yPercent: -62, scale: 0.42, rotation: -150, duration: 1.7, ease: 'expo.out' }).from('.ofen-bogen', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.1, ease: 'expo.out' }, 0)
    .add(() => { gsap.to(p, { rotation: 130, yPercent: 24, ease: 'none', scrollTrigger: { trigger: o, start: 'top top', end: 'bottom top', scrub: 0.6 } }); });
  $$('.pizzen li').forEach((li) => gsap.from($('img', li), { rotation: -110, scale: 0.55, opacity: 0, duration: 1.3, ease: 'expo.out', clearProps: 'all', scrollTrigger: { trigger: li, start: 'top 88%' } }));
}
