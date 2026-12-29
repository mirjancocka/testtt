import { api, ApiError, demo, euro, store, el, $, $$, uhr, wann, rechnung, type Stand } from './api';
const token = /^#[a-z0-9]{8,40}$/.test(location.hash) ? location.hash.slice(1) : store.get('alsole-letzte', '');
let zuletzt = '';
function zeige(b: Stand) {
  const l = b.type === 'lieferung', um = b.readyAt ? uhr(b.readyAt) + ' Uhr' : b.time ? wann(b.time) : '';
  const t: Record<string, [string, string]> = {
    neu: ['Bestellung ist angekommen', b.time ? `Gewünscht für ${wann(b.time)}. Die Küche bestätigt gleich.` : 'Die Küche bestätigt gleich und nennt Ihnen die Uhrzeit.'],
    angenommen: [l ? `Ihre Pizza kommt ${um ? 'gegen ' + um : 'bald'}` : `Abholen ${um ? 'ab ' + um : 'bald'}`, 'Die Küche hat Ihre Bestellung angenommen.'],
    unterwegs: ['Ihre Pizza ist unterwegs', um ? `Voraussichtliche Ankunft: ${um}.` : 'Gleich klingelt es.'],
    bereit: ['Ihre Pizza ist fertig', 'Sie können sie jetzt am Strandbaddamm 3 abholen.'],
    fertig: ['Guten Appetit', l ? 'Ihre Bestellung wurde geliefert.' : 'Sie haben Ihre Bestellung abgeholt.'],
    abgelehnt: ['Das klappt leider nicht', `${b.reason ?? ''} Es entstehen Ihnen keine Kosten.`],
  };
  $('[data-nr]').textContent = `Bestellung Nr. ${b.nr}`;
  $('[data-titel]').textContent = t[b.status][0]; $('[data-satz]').textContent = t[b.status][1];
  const s = ['neu', 'angenommen', l ? 'unterwegs' : 'bereit', 'fertig'], i = s.indexOf(b.status), weg = $('[data-weg]');
  weg.hidden = i < 0;
  weg.replaceChildren(...['Erhalten', 'In der Küche', l ? 'Unterwegs' : 'Abholbereit', l ? 'Geliefert' : 'Abgeholt'].map((n, k) => { const li = el('li', { textContent: n, className: k <= i ? 'da' : '' }); if (k === i) li.setAttribute('aria-current', 'step'); return li; }));
  $('[data-zettel]').hidden = false;
  $('[data-liste]').replaceChildren(...b.items.map((p) => el('li', {}, el('span', { textContent: `${p.n} × ${p.name}${p.note ? `, ${p.note}` : ''}` }), el('b', { textContent: euro(p.n * p.cents) }))));
  rechnung($('[data-rechnung]'), b.total - b.fee, l ? b.fee : null);
  if (zuletzt && zuletzt !== b.status) document.title = t[b.status][0] + ' – Al Sole';
  zuletzt = b.status;
}
async function hole() {
  if (!token) { $('[data-titel]').textContent = 'Keine Bestellung'; $('[data-satz]').textContent = 'Auf diesem Gerät wurde noch nichts bestellt.'; return; }
  try { zeige(await api<Stand>('track', undefined, '&t=' + token)); }
  catch (e) { if ((e as ApiError).code === 404) { $('[data-titel]').textContent = 'Nicht gefunden'; $('[data-satz]').textContent = (e as Error).message; return; } if (!zuletzt) $('[data-satz]').textContent = (e as Error).message; }
  if (!['fertig', 'abgelehnt'].includes(zuletzt)) setTimeout(hole, demo ? 2000 : 12000);
}
$$('[data-demo]').forEach((d) => (d.hidden = !demo));
hole();
