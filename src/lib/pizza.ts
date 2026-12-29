/* Zeichnet jede Pizza von oben aus ihren echten Zutaten. Gleiche Pizza, gleiches Bild. */
type P = [number, number];
const rng = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
const n = (v: number) => +v.toFixed(1);

/** geschlossene weiche Form um 0/0 */
function blob(r: () => number, rad: number, wob: number, k = 10, sx = 1) {
  const p: P[] = Array.from({ length: k }, (_, i) => { const a = (i / k) * Math.PI * 2, d = rad * (1 - wob / 2 + r() * wob); return [Math.cos(a) * d * sx, Math.sin(a) * d]; });
  const m = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${m(p[k - 1], p[0]).map(n)}`;
  p.forEach((q, i) => { d += `Q${q.map(n)} ${m(q, p[(i + 1) % k]).map(n)}`; });
  return d + 'Z';
}

type Draw = (r: () => number) => string;
const T: Record<string, { size: number; draw: Draw }> = {
  basilikum: { size: 26, draw: () => `<path d="M0-25C17-17 19 9 0 25C-19 9-17-17 0-25Z" fill="#3f7a34"/><path d="M0-25C17-17 19 9 0 25Z" fill="#578f3f"/><path d="M0-20V28M0-8l8-6M0 2l10-6M0-4l-8-6M0 7l-9-6" stroke="#2c5b28" stroke-width="1.4" fill="none"/>` },
  rucola: { size: 28, draw: () => `<path d="M0 30C-2 14-1 8-3 2C-14 5-15-3-5-6C-13-12-8-17-3-14C-6-24 0-30 4-24C8-18 5-14 5-13C13-15 14-8 6-5C15-1 11 6 4 3C3 12 3 18 3 30Z" fill="#4c8a3a"/><path d="M1 30C2 10 1-6 1-22" stroke="#a9c777" stroke-width="1.8" fill="none"/>` },
  salame: { size: 34, draw: (r) => `<circle r="32" fill="#8f2a22"/><circle r="29.5" fill="#b8423a"/>${Array.from({ length: 15 }, () => { const a = r() * 6.3, d = Math.sqrt(r()) * 25; return `<circle cx="${n(Math.cos(a) * d)}" cy="${n(Math.sin(a) * d)}" r="${n(1.2 + r() * 2.3)}" fill="#eebfae"/>`; }).join('')}<path d="M-20-16A26 26 0 0 1 6-25" stroke="#f3cfc0" stroke-width="2.5" stroke-linecap="round" fill="none" opacity=".5"/>` },
  scharf: { size: 30, draw: (r) => `<circle r="28" fill="#8c1f14"/><circle r="25" fill="#c5361d"/><circle r="17" fill="#d9502a" opacity=".55"/>${Array.from({ length: 9 }, () => { const a = r() * 6.3, d = Math.sqrt(r()) * 20; return `<circle cx="${n(Math.cos(a) * d)}" cy="${n(Math.sin(a) * d)}" r="${n(1.2 + r() * 1.8)}" fill="#f4b99a"/>`; }).join('')}` },
  chili: { size: 20, draw: () => `<circle r="9" fill="#c32214"/><circle r="5.5" fill="#f1d7a3"/><circle cx="1.5" cy="-1" r="1.4" fill="#fff6dc"/><circle cx="-2" cy="1.6" r="1.4" fill="#fff6dc"/>` },
  kochschinken: { size: 36, draw: (r) => `<path d="${blob(r, 33, 0.4, 9, 1.1)}" fill="#d98680"/><path d="${blob(r, 27, 0.4, 9, 1.05)}" fill="#efaaa1"/><path d="M-22 6C-8-8 6 12 22-4" stroke="#f9d0c8" stroke-width="4" stroke-linecap="round" fill="none"/>` },
  crudo: { size: 40, draw: (r) => `<path d="${blob(r, 34, 0.5, 9, 1.35)}" fill="#a5372f"/><path d="M-36-6C-18-20 4 4 34-14" stroke="#f1c9b5" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M-32 12C-10-2 8 18 32 4" stroke="#c9594d" stroke-width="8" stroke-linecap="round" fill="none"/>` },
  bresaola: { size: 38, draw: (r) => `<path d="${blob(r, 35, 0.3, 10)}" fill="#6d1c24"/><path d="${blob(r, 30, 0.3, 10)}" fill="#8f2a33"/><path d="M-18-10C-6-2 4-14 20-8M-14 12C-4 6 6 16 18 10" stroke="#c98079" stroke-width="2" fill="none"/>` },
  champignon: { size: 28, draw: () => `<path d="M-25 2C-27-26 27-26 25 2C22 9 12 6 8 5C6 12 8 20 7 25H-7C-8 20-6 12-8 5C-12 6-22 9-25 2Z" fill="#b99b76"/><path d="M-21 0C-21-20 21-20 21 0C16 4 10 1 5 1C3 10 4 18 4 22H-4C-4 18-3 10-5 1C-10 1-16 4-21 0Z" fill="#f0e2c8"/><path d="M-15-2C-8-6 8-6 15-2" stroke="#8a6c4c" stroke-width="2.4" fill="none"/>` },
  artischocke: { size: 32, draw: () => `<path d="M0-30C18-22 24 4 12 27H-12C-24 4-18-22 0-30Z" fill="#8a9550"/><path d="M0-22C11-14 15 6 7 27H-7C-15 6-11-14 0-22Z" fill="#c3c47e"/><path d="M0-12C5-4 7 12 3 27H-3C-7 12-5-4 0-12Z" fill="#ece3af"/>` },
  olive: { size: 18, draw: () => `<path fill-rule="evenodd" d="M0-14A13 14 0 1 0 .1-14ZM0-6A5.5 6 0 1 1-.1-6Z" fill="#2d2633"/><path d="M-8-6A10 10 0 0 1 0-11" stroke="#8b8096" stroke-width="2" stroke-linecap="round" fill="none"/>` },
  thunfisch: { size: 27, draw: (r) => `<path d="${blob(r, 23, 0.55, 8, 1.15)}" fill="#b07f63"/><path d="${blob(r, 17, 0.5, 8, 1.1)}" fill="#d9b196"/><path d="M-13 3L12-6M-9 9L13 2" stroke="#a87258" stroke-width="1.8"/>` },
  zwiebel: { size: 28, draw: () => `<g fill="none" stroke-linecap="round"><path d="M-25 8A26 24 0 0 1 24 4" stroke="#8c2c63" stroke-width="5"/><path d="M-24 9A25 23 0 0 1 23 5" stroke="#e7bcd3" stroke-width="2"/><path d="M-15 14A15 15 0 0 1 14 11" stroke="#a84a7c" stroke-width="4"/></g>` },
  tomate: { size: 25, draw: () => `<circle r="22" fill="#b3241a"/><circle r="18.5" fill="#dd4a30"/><path d="M0-3L-9-13A15 15 0 0 1 9-13ZM3 1L14-6A15 15 0 0 1 9 12ZM-3 1L-14-6A15 15 0 0 0-9 12Z" fill="#f28a5d"/><g fill="#fbe3a4"><circle cx="-3" cy="-11" r="1.6"/><circle cx="3" cy="-10" r="1.6"/><circle cx="10" cy="2" r="1.6"/><circle cx="-10" cy="2" r="1.6"/><circle cx="8" cy="7" r="1.6"/><circle cx="-8" cy="7" r="1.6"/></g>` },
  bueffel: { size: 42, draw: (r) => `<path d="${blob(r, 40, 0.28, 9)}" fill="#efe3c6"/><path d="${blob(r, 34, 0.28, 9)}" fill="#fffaf0"/><path d="M-16-14A22 22 0 0 1 8-20" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>` },
  pesto: { size: 26, draw: (r) => `<path d="${blob(r, 22, 0.75, 9, 1.3)}" fill="#5d8a2c"/><path d="${blob(r, 13, 0.7, 8, 1.3)}" fill="#7ba63d"/><ellipse cx="6" cy="-3" rx="5" ry="2.6" fill="#f3dfae" transform="rotate(30)"/>` },
  parmesan: { size: 25, draw: () => `<path d="M-22-6L16-13L23 3L-12 13Z" fill="#e3bf6c"/><path d="M-20-5L15-11L20 1L-12 9Z" fill="#fae5a8"/>` },
  gorgonzola: { size: 28, draw: (r) => `<path d="${blob(r, 25, 0.4, 8)}" fill="#f2e9cf"/><g fill="#6f8c93"><circle cx="-7" cy="-5" r="4"/><circle cx="7" cy="3" r="3.4"/><circle cx="-3" cy="9" r="2.4"/><circle cx="8" cy="-9" r="2"/></g>` },
  ziege: { size: 29, draw: () => `<circle r="26" fill="#e8d6ab"/><circle r="22" fill="#fffdf6"/><path d="M-13-8A15 15 0 0 1 3-15" stroke="#f0e6cb" stroke-width="3" fill="none"/>` },
};

type Rezept = { basis: 'tomate' | 'weiss' | 'trueffel'; belag: [string, number][] };
export const rezepte: Record<string, Rezept> = {
  margherita: { basis: 'tomate', belag: [['basilikum', 6]] },
  'bufala-e-pesto': { basis: 'tomate', belag: [['bueffel', 6], ['pesto', 6], ['tomate', 6], ['rucola', 9]] },
  'salame-milano': { basis: 'tomate', belag: [['salame', 11]] },
  'prosciutto-e-funghi': { basis: 'tomate', belag: [['kochschinken', 8], ['champignon', 10]] },
  diavola: { basis: 'tomate', belag: [['scharf', 11], ['chili', 11]] },
  'al-sole': { basis: 'trueffel', belag: [['bresaola', 7], ['champignon', 8], ['parmesan', 8]] },
  capricciosa: { basis: 'tomate', belag: [['kochschinken', 5], ['salame', 5], ['artischocke', 5], ['champignon', 6], ['olive', 7]] },
  'tonno-e-cipolla': { basis: 'tomate', belag: [['thunfisch', 12], ['zwiebel', 10]] },
  'crudo-e-rucola': { basis: 'weiss', belag: [['crudo', 7], ['rucola', 13], ['parmesan', 8]] },
  'quattro-formaggi': { basis: 'weiss', belag: [['gorgonzola', 9], ['ziege', 6], ['parmesan', 7]] },
};

export function pizza(id: string) {
  const z = rezepte[id]; if (!z) throw new Error('Kein Rezept für ' + id);
  const r = rng(id), R = 158, pts: [number, number, number][] = [];
  const spot = (s: number) => {
    let best: P = [0, 0], bd = -1e9;
    for (let i = 0; i < 60; i++) {
      const a = r() * 6.2832, d = Math.sqrt(r()) * (R - s * 0.75), x = Math.cos(a) * d, y = Math.sin(a) * d;
      const q = Math.min(60, ...pts.map((p) => Math.hypot(p[0] - x, p[1] - y) - (p[2] + s) * 0.86));
      if (q > bd) { bd = q; best = [x, y]; }
    }
    pts.push([...best, s]); return best;
  };
  const farbe = { tomate: ['#a92d17', '#cc4424'], weiss: ['#dcb878', '#f0d9a3'], trueffel: ['#b9966a', '#dcc298'] }[z.basis];
  let o = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-206 -206 412 412"><defs><radialGradient id="k"><stop offset=".78" stop-color="#f0c98a"/><stop offset=".88" stop-color="#e2a65a"/><stop offset=".96" stop-color="#c77f38"/><stop offset="1" stop-color="#9b5a24"/></radialGradient><radialGradient id="s"><stop offset=".6" stop-color="${farbe[1]}"/><stop offset="1" stop-color="${farbe[0]}"/></radialGradient></defs>`;
  o += `<path d="${blob(r, 196, 0.05, 22)}" fill="url(#k)"/>`;
  for (let i = 0; i < 34; i++) { const a = r() * 6.2832, d = 172 + r() * 19; o += `<ellipse cx="${n(Math.cos(a) * d)}" cy="${n(Math.sin(a) * d)}" rx="${n(2 + r() * 8)}" ry="${n(1.5 + r() * 4)}" transform="rotate(${n((a * 180) / Math.PI + 90)} ${n(Math.cos(a) * d)} ${n(Math.sin(a) * d)})" fill="#6b3513" opacity="${n(0.25 + r() * 0.45)}"/>`; }
  for (let i = 0; i < 12; i++) { const a = r() * 6.2832, d = 176 + r() * 8; o += `<ellipse cx="${n(Math.cos(a) * d)}" cy="${n(Math.sin(a) * d)}" rx="${n(9 + r() * 12)}" ry="5" transform="rotate(${n((a * 180) / Math.PI + 90)} ${n(Math.cos(a) * d)} ${n(Math.sin(a) * d)})" fill="#ffe3ae" opacity=".5"/>`; }
  o += `<path d="${blob(r, 168, 0.07, 20)}" fill="url(#s)"/>`;
  // Fior di Latte: verlaufene Inseln mit gebackenen Stellen
  const kaese = z.basis === 'tomate' ? 15 : 22, kp: [number, number, number][] = [];
  for (let i = 0; i < kaese; i++) {
    let b: P = [0, 0], bd = -1; const s = 22 + r() * 20;
    for (let j = 0; j < 20; j++) { const a = r() * 6.2832, d = Math.sqrt(r()) * (152 - s * 0.7), x = Math.cos(a) * d, y = Math.sin(a) * d, q = Math.min(999, ...kp.map((p) => Math.hypot(p[0] - x, p[1] - y))); if (q > bd) { bd = q; b = [x, y]; } }
    kp.push([...b, s]);
    o += `<g transform="translate(${b.map(n)}) rotate(${n(r() * 360)})"><path d="${blob(r, s + 4, 0.45, 9, 1.15)}" fill="#e9b765" opacity=".75"/><path d="${blob(r, s, 0.45, 9, 1.15)}" fill="#fcefc9"/><path d="${blob(r, s * 0.32, 0.6, 7)}" fill="#dca04e" opacity=".55" transform="translate(${n(s * 0.25)} ${n(s * 0.1)})"/></g>`;
  }
  z.belag.forEach(([name, k]) => {
    const t = T[name], sh = ({ basilikum: 0.5, rucola: 0, chili: 0.45, zwiebel: 0, champignon: 0.55, artischocke: 0.6, parmesan: 0.62, pesto: 0 } as Record<string, number>)[name] ?? 0.86;
    for (let i = 0; i < k; i++) { const [x, y] = spot(t.size); const g = t.draw(r), rot = n(r() * 360); o += `<g transform="translate(${n(x)} ${n(y)})">${sh ? `<ellipse cx="2" cy="4" rx="${n(t.size * sh)}" ry="${n(t.size * sh * 0.94)}" fill="#4a1406" opacity=".2"/>` : ''}<g transform="rotate(${rot})">${g}</g></g>`; }
  });
  return o + '</svg>';
}
