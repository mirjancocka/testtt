import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger, SplitText);
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis: Lenis | undefined;

/* ---------- Bedienung, unabhängig von Bewegung ---------- */
const menu = $<HTMLDialogElement>('#menue')!;
$('[data-open]')?.addEventListener('click', () => { menu.showModal(); lenis?.stop(); });
$('[data-close]')?.addEventListener('click', () => menu.close());
menu.addEventListener('close', () => lenis?.start());

const today = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Berlin' })).getDay();
$$('[data-days]').forEach((r) => {
  if (r.dataset.days!.split(',').includes(String(today))) { r.classList.add('today'); r.setAttribute('aria-current', 'date'); }
});

const top = $('[data-top]')!;
let last = 0;
const heroEl = $('[data-hero]');
const onScroll = () => {
  const y = scrollY;
  // Über dem Durchflug bleibt der Kopf durchsichtig und tritt beim Scrollen zurück.
  const flight = heroEl && !still ? heroEl.offsetHeight - 80 : 0;
  top.classList.toggle('solid', y > Math.max(60, flight));
  top.classList.toggle('away', y > (flight ? 140 : 500) && y > last && !top.contains(document.activeElement?.matches(':focus-visible') ? document.activeElement : null));
  last = y;
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* Galerie-Leinwand */
const box = $<HTMLDialogElement>('[data-lightbox]');
if (box) {
  const links = $$<HTMLAnchorElement>('[data-shot]');
  const img = $<HTMLImageElement>('img', box)!, cap = $('p', box)!;
  let i = 0;
  const show = (n: number) => {
    const dir = Math.sign(n - i) || 1;
    i = (n + links.length) % links.length;
    img.src = links[i].href; img.alt = cap.textContent = $('img', links[i])!.getAttribute('alt')!;
    if (!still) gsap.fromTo(img, { opacity: 0, x: dir * 60 }, { opacity: 1, x: 0, duration: 0.5, ease: 'power3.out', overwrite: true });
  };
  // Das Bild wächst aus seiner Kachel und kehrt dorthin zurück.
  const tile = () => {
    const a = $('img', links[i])!.getBoundingClientRect(), b = img.getBoundingClientRect();
    return a.bottom < 0 || a.top > innerHeight || !b.width ? null : { x: a.x + a.width / 2 - b.x - b.width / 2, y: a.y + a.height / 2 - b.y - b.height / 2, scale: a.width / b.width };
  };
  const open = async (n: number) => {
    i = n; img.src = links[n].href; img.alt = cap.textContent = $('img', links[n])!.getAttribute('alt')!;
    gsap.set(img, { clearProps: 'all' });
    box.showModal(); lenis?.stop();
    if (still) return;
    gsap.fromTo(box, { backgroundColor: 'rgba(7,12,36,0)' }, { backgroundColor: 'rgba(7,12,36,.96)', duration: 0.45, clearProps: 'backgroundColor' });
    img.style.opacity = '0';
    await img.decode().catch(() => {});
    gsap.fromTo(img, { ...(tile() ?? { scale: 0.9 }), opacity: 1 }, { x: 0, y: 0, scale: 1, duration: 0.7, ease: 'expo.out', overwrite: true });
  };
  const shut = () => {
    if (still) return box.close();
    const t = tile();
    gsap.to(box, { backgroundColor: 'rgba(7,12,36,0)', duration: 0.35 });
    gsap.to(img, { ...(t ?? { scale: 0.9, opacity: 0 }), duration: 0.4, ease: 'power3.inOut', overwrite: true, onComplete: () => { box.close(); gsap.set([img, box], { clearProps: 'all' }); } });
  };
  box.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });
  links.forEach((a, n) => a.addEventListener('click', (e) => { e.preventDefault(); open(n); }));
  $('[data-prev]', box)!.addEventListener('click', () => show(i - 1));
  $('[data-next]', box)!.addEventListener('click', () => show(i + 1));
  $('[data-x]', box)!.addEventListener('click', shut);
  box.addEventListener('click', (e) => { if (e.target === box) shut(); });
  box.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  box.addEventListener('close', () => lenis?.start());
}

/* Karte: Sprache und aktive Kategorie */
const langs = $$<HTMLButtonElement>('[data-lang]');
langs.forEach((b) => b.addEventListener('click', () => {
  document.body.dataset.menuLang = b.dataset.lang;
  langs.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  ScrollTrigger.refresh();
}));
const tabs = $$<HTMLAnchorElement>('[data-tabs] a');
if (tabs.length) {
  const bar = $('[data-tabs]')!, pill = $('.pill', bar)!;
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    tabs.forEach((a) => {
      const on = a.hash === '#' + e.target.id;
      a.classList.toggle('on', on);
      if (on) { pill.style.opacity = '1'; pill.style.transform = `translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth})`; }
      if (on) bar.scrollTo({ left: a.offsetLeft - bar.clientWidth / 2 + a.clientWidth / 2, behavior: still ? 'auto' : 'smooth' });
    });
  }), { rootMargin: '-25% 0px -70% 0px' });
  tabs.forEach((a) => { const s = document.getElementById(a.hash.slice(1)); if (s) io.observe(s); });
}

/* Bildband: Pfeile */
$$('[data-strip]').forEach((s) => {
  const track = $('.strip-track', s)!;
  $$('[data-dir]', s).forEach((b) => b.addEventListener('click', () => track.scrollBy({ left: Number(b.dataset.dir) * track.clientWidth * 0.7, behavior: still ? 'auto' : 'smooth' })));
  // Mit der Maus greifen und schwingen lassen
  let x0 = 0, v = 0, held = false;
  $$('img', track).forEach((m) => (m.draggable = false));
  track.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; held = true; x0 = e.clientX; v = 0; gsap.killTweensOf(track); track.classList.add('held'); track.setPointerCapture(e.pointerId); });
  track.addEventListener('pointermove', (e) => { if (!held) return; const d = e.clientX - x0; x0 = e.clientX; v = v * 0.6 + d * 0.4; track.scrollLeft -= d; });
  const drop = () => { if (!held) return; held = false; gsap.to(track, { scrollLeft: track.scrollLeft - (still ? 0 : v * 22), duration: 1.1, ease: 'expo.out', onComplete: () => track.classList.remove('held') }); };
  track.addEventListener('pointerup', drop); track.addEventListener('pointercancel', drop);
});

/* ---------- Bewegung ---------- */
if (!still) {
  lenis = new Lenis({ anchors: true, lerp: 0.11 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.fonts.ready.then(start);
}

const clamp = gsap.utils.clamp(0, 1), mix = gsap.utils.interpolate;
const soft = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a));

function start() {
  // Reihenfolge = Reihenfolge auf der Seite, damit die gepinnten Bühnen richtig vermessen werden.
  hero();
  day();
  about();
  cakes();
  words();
  lines();

  $$('[data-drift]').forEach((el) => {
    const d = Number(el.dataset.drift) || 8;
    gsap.fromTo(el, { yPercent: -d }, { yPercent: d, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Bogen öffnet sich zur vollen Fläche
  $$('[data-arch]').forEach((el) => {
    gsap.fromTo(el, { clipPath: 'inset(14% 26% 0% 26% round 50vw 50vw 0 0)' }, { clipPath: 'inset(0% 0% 0% 0% round 0vw 0vw 0 0)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'top 5%', scrub: 0.4 } });
  });

  // Vorhang: Fläche öffnet sich nach oben, das Bild darin kommt zur Ruhe
  $$('[data-lift]').forEach((el) => {
    gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 90%' }, defaults: { duration: 1.3, ease: 'expo.inOut' } })
      .from(el, { clipPath: 'inset(100% 0% 0% 0%)', clearProps: 'clipPath' }, 0)
      .from($('img', el), { scale: 1.45 }, 0);
  });
  const shots = $$('.shots a');
  if (shots.length) {
    gsap.set(shots, { clipPath: 'inset(100% 0% 0% 0%)' });
    ScrollTrigger.batch(shots, { start: 'top 104%', once: true, onEnter: (b) => {
      gsap.to(b, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'expo.out', stagger: 0.09, clearProps: 'clipPath' });
      gsap.from(b.map((a) => $('img', a)), { scale: 1.4, duration: 1.4, ease: 'expo.out', stagger: 0.09, clearProps: 'transform' });
    } });
  }

  // Kuchen rollen herein (Kaffeeseite)
  $$('[data-cakes]').forEach((el) => {
    gsap.from($$('img', el), { x: () => innerWidth * 0.5, rotation: 80, opacity: 0, duration: 1.5, ease: 'expo.out', stagger: 0.14, scrollTrigger: { trigger: el, start: 'top 78%' } });
  });

  // Gerichte: jede Zeile deckt sich selbst auf
  $$('.dish-list li').forEach((li) => {
    const [name, price, text] = ['strong, h3', 'b', 'span, p'].map((q) => $(q, li));
    const tl = gsap.timeline({ defaults: { duration: 0.95, ease: 'expo.out' }, scrollTrigger: { trigger: li, start: 'top 90%' } })
      .from(li, { '--rule': 0, duration: 1.3 }, 0)
      .from(name, { y: 34, clipPath: 'inset(0% 0% 100% 0%)', clearProps: 'all' }, 0.05);
    if (price) tl.from(price, { x: 26, opacity: 0, clearProps: 'all' }, 0.2);
    if (text) tl.from(text, { opacity: 0, y: 12, clearProps: 'all' }, 0.25);
  });
  $$('.feast-copy ul, .steps').forEach((el) => {
    gsap.from(el.children, { y: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 85%' } });
  });

  // Bildband gleitet mit dem Scrollen, die Bilder antworten versetzt
  $$('.strip-track').forEach((t) => {
    gsap.fromTo($$('img', t), { x: (i) => innerWidth * (0.32 + i * 0.05) }, { x: 0, ease: 'none', scrollTrigger: { trigger: t, start: 'top bottom', end: 'center 42%', scrub: 0.5, invalidateOnRefresh: true } });
  });

  // Anflug auf das Haus: die Lichter gehen an, der Marker setzt auf
  $$('[data-descend]').forEach((el) => {
    const cam = $('.place-cam', el)!, pin = $('.place-pin', el)!;
    gsap.fromTo(cam, { scale: 1 }, { scale: 1.14, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom 20%', scrub: 0.5 } });
    gsap.fromTo($('img', cam), { filter: 'brightness(.35) saturate(.6)' }, { filter: 'brightness(1.08) saturate(1.1)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 10%', scrub: true } });
    gsap.timeline({ scrollTrigger: { trigger: pin, start: 'top 62%', toggleActions: 'play none none reverse' } })
      .from($('i', pin), { scaleY: 0, duration: 0.5, ease: 'power3.out' })
      .from($('b', pin), { scale: 0, transformOrigin: '50% 100%', duration: 0.7, ease: 'back.out(1.7)' }, 0.25);
  });

  const word = $('.foot-word');
  if (word) gsap.from(new SplitText(word, { type: 'chars', aria: 'none' }).chars, { yPercent: 105, ease: 'expo.out', duration: 1.4, stagger: 0.05, scrollTrigger: { trigger: word, start: 'top 98%' } });

  document.documentElement.classList.add('ready');
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  // Sprungziel erst jetzt ansteuern: die Bühnen haben die Seite verlängert
  const goal = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (goal) requestAnimationFrame(() => lenis?.scrollTo(goal, { immediate: true, force: true }));
}

/* Durchs Fenster. Drei Ebenen: Gastraum (freigestellt), Blick durchs Glas, Terrasse.
   Beide Fotos zeigen das gleiche Schiff. Während die Kamera durch die rechte Scheibe
   fliegt, liegt Schiff auf Schiff, erst danach löst sich die Terrasse und füllt das Bild. */
function hero() {
  const root = $('[data-hero]');
  if (!root) return;
  const stage = $('.hero-stage', root)!, inside = $('.hero-in', root)!, photo = $('.hero-photo', root)!, view = $('.hero-view', root)!, haze = $('.hero-haze', root)!, front = $('.hero-front', root)!;
  const shade = $('.hero-shade', root)!, copy = $('.hero-copy', root)!, after = $('.hero-after', root)!, out = $<HTMLImageElement>('.hero-out img', root)!;
  const wait = document.documentElement.classList.contains('opening') ? 0.95 : 0.1;
  const h1 = new SplitText($('h1', root)!, { type: 'lines', mask: 'lines', linesClass: 'ln' });
  gsap.timeline({ defaults: { ease: 'expo.out' }, delay: wait })
    .from(h1.lines, { yPercent: 110, rotation: 3, transformOrigin: '0 100%', duration: 1.25, stagger: 0.09 }, 0)
    .from($$('.hero-copy > :not(h1)', root), { y: 30, opacity: 0, duration: 1, stagger: 0.1 }, 0.45);
  setTimeout(() => document.documentElement.classList.remove('opening'), 2600);

  const PANE = [0.72, 0.52], SHIP = [0.517, 0.548, 0.553], WINDOW = [0.2, 0.845], TOP = 11, FIT = 1.05; // Anteile im Fensterfoto
  const OUT = [0.702, 0.55, 0.582], FOCUS = [0.7, 0.62]; // Schiff im Terrassenfoto, object-position
  let m = { W: 0, H: 0, x: 0, y: 0, w: 0, h: 0, iw: 0, ih: 0 }, p = 0;
  const measure = () => {
    const W = stage.clientWidth, H = stage.clientHeight, c = Math.max(W / 1600, H / 1200);
    m = { W, H, x: photo.offsetLeft, y: photo.offsetTop, w: photo.offsetWidth, h: photo.offsetHeight, iw: 1600 * c, ih: 1200 * c };
  };
  gsap.set([inside, out], { transformOrigin: '0 0' });
  view.style.display = 'none';
  const sway = { ship: 0, x: 0, y: 0 };
  const say = new SplitText(after, { type: 'lines', mask: 'lines', linesClass: 'ln' });
  gsap.set(after, { visibility: 'visible' });
  const line = gsap.from(say.lines, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.1, paused: true });

  const fly = () => {
    const s = Math.pow(TOP, Math.pow(span(p, 0, 0.8), 1.2));
    // Kamera: die Scheibe wandert zur Bildmitte und kommt näher
    const px = m.x + m.w * PANE[0], py = m.y + m.h * PANE[1], c = soft(p / 0.6);
    const tx = mix(px, m.W / 2, c) - px * s, ty = mix(py, m.H / 2, c) - py * s;
    const at = (u: number, v: number) => [tx + (m.x + m.w * u) * s, ty + (m.y + m.h * v) * s];
    gsap.set(inside, { x: tx, y: ty, scale: s, visibility: s > TOP - 0.05 ? 'hidden' : 'visible' });
    gsap.set(haze, { opacity: 1 - span(s, 1.2, 2.4) });
    gsap.set(shade, { opacity: 1 - span(s, 1.05, 1.9) });
    gsap.set(copy, { opacity: 1 - span(p, 0.03, 0.2), y: -m.H * 0.22 * span(p, 0, 0.24), visibility: p > 0.21 ? 'hidden' : 'visible' });
    // Terrasse: erst deckungsgleich mit dem Schiff, dann frei
    const free = soft(span(p, 0.3, 0.8)), ox = (m.W - m.iw) * FOCUS[0], oy = (m.H - m.ih) * FOCUS[1];
    const k = Math.min(mix((SHIP[2] * m.w * s * FIT) / (OUT[2] * m.iw), 1, free), 1.25) * (1 + 0.05 * span(p, 0.6, 1));
    const g = at(SHIP[0], SHIP[1]);
    let x = mix(g[0], ox + OUT[0] * m.iw, free) - OUT[0] * m.iw * k, y = mix(g[1], oy + OUT[1] * m.ih, free) - OUT[1] * m.ih * k;
    const l = Math.max(0, at(WINDOW[0], 0)[0]), rr = Math.min(m.W, at(WINDOW[1], 0)[0]), t = Math.max(0, at(0, 0.44)[1]), b = Math.min(m.H, at(0, 0.76)[1]);
    x = Math.min(l, Math.max(rr - m.iw * k, x)); y = Math.min(t, Math.max(b - m.ih * k, y));
    // das Bild selbst ist per object-fit beschnitten; hier auf volle Größe gesetzt
    const calm = 1 - span(p, 0.05, 0.4);
    gsap.set(out, { x: x + (sway.ship + sway.x) * calm, y: y + sway.y * calm, scale: k });
    if (p > 0.74) line.play(); else line.reverse();
  };
  const fit = () => { measure(); Object.assign(out.style, { width: m.iw + 'px', height: m.ih + 'px', maxWidth: 'none', inset: '0 auto auto 0' }); fly(); };
  fit();
  ScrollTrigger.create({ trigger: root, start: 'top top', end: '+=210%', pin: stage, onRefresh: fit });
  const state = { p: 0 };
  gsap.to(state, { p: 1, ease: 'none', onUpdate: () => { p = state.p; fly(); }, scrollTrigger: { trigger: root, start: 'top top', end: '+=210%', scrub: 0.5 } });

  // Tiefe: Raum und Aussicht folgen dem Zeiger verschieden weit; das Schiff zieht langsam weiter
  const idle = () => { if (p < 0.4) fly(); };
  gsap.to(sway, { ship: () => m.w * 0.028, duration: 16, ease: 'sine.inOut', yoyo: true, repeat: -1, onUpdate: idle, scrollTrigger: { trigger: root, start: 'top top', end: '+=80%', toggleActions: 'play pause resume pause' } });
  if (matchMedia('(hover: hover)').matches) {
    const fx = gsap.quickTo(front, 'xPercent', { duration: 1.1, ease: 'power3' }), sx = gsap.quickTo(sway, 'x', { duration: 1.1, ease: 'power3' }), sy = gsap.quickTo(sway, 'y', { duration: 1.3, ease: 'power3' });
    stage.addEventListener('pointermove', (e) => { const a = e.clientX / m.W, q = p > 0.12 ? 0 : 1; fx((0.5 - a) * 0.8 * q); sx(a * 12 * q); sy((e.clientY / m.H - 0.5) * 8 * q); }, { passive: true });
  }
}

/* Über uns: erst der Teller, dann die beiden, die ihn anrichten */
function about() {
  const root = $('[data-about]');
  if (!root) return;
  gsap.fromTo($('.about-photo img', root), { scale: 1.95 }, { scale: 1, transformOrigin: '46% 84%', ease: 'power1.inOut', scrollTrigger: { trigger: root, start: 'top 70%', end: () => (innerWidth > 760 ? 'bottom 108%' : 'top -10%'), scrub: 0.5 } });
  gsap.from($('.about-photo', root), { yPercent: 18, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'top 15%', scrub: 0.4 } });
  const say = $('.about-say', root)!;
  SplitText.create(say, { type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, onSplit: (s) => gsap.from(s.lines, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: say, start: 'top 82%' } }) });
  gsap.from($$('.lead, .actions', root), { y: 34, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: say, start: 'top 72%' } });
}

/* Texte einer Bühne: immer genau einer ist an der Reihe */
function turns(items: HTMLElement[], hide: boolean) {
  let cur = -2;
  const rows: Element[][] = items.map(() => []);
  items.forEach((el, i) => SplitText.create($('h2, h3', el)!, { type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, onSplit: (s) => { rows[i] = s.lines; gsap.set(s.lines, { yPercent: cur === i ? 0 : 110 }); } }));
  const rest = items.map((el) => $$('p, a', el));
  gsap.set(rest.flat(), { opacity: 0 });
  if (hide) gsap.set(items, { visibility: 'hidden' });
  return (n: number, up = n > cur ? 1 : -1) => {
    if (n === cur) return;
    items.forEach((el, i) => {
      if (i !== n && i !== cur) return;
      gsap.killTweensOf([...rows[i], ...rest[i], el]);
      if (i === n) {
        gsap.set(el, { visibility: 'visible' });
        gsap.fromTo(rows[i], { yPercent: 110 * up }, { yPercent: 0, duration: 0.95, ease: 'expo.out', stagger: 0.07, delay: 0.1 });
        gsap.fromTo(rest[i], { opacity: 0, y: 26 * up }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.07, delay: 0.3 });
      } else {
        gsap.to(rows[i], { yPercent: -110 * up, duration: 0.38, ease: 'power3.in', stagger: 0.03 });
        gsap.to(rest[i], { opacity: 0, y: -14 * up, duration: 0.25, ease: 'power2.in' });
        if (hide) gsap.set(el, { visibility: 'hidden', delay: 0.5 });
      }
    });
    cur = n;
  };
}

/* Ein Tag am Strandbad: jede Tageszeit strahlt als Lichtkreis von der Sonne aus,
   über die Fläche und durch das Foto im Bogen zugleich. */
function day() {
  const root = $('[data-day]');
  if (!root || innerHeight < 500) return; // zu flach für die Bühne: Inhalte stehen untereinander
  const stage = $('.day-stage', root)!, sun = $('.day-sun', root)!, light = $('.day-light', root)!;
  const shots = $$('.day-shot', root), imgs = shots.map((s) => $('img', s)!), bgs = $$('.day-bg', root), texts = $$('.day-text', root);
  root.classList.add('live');
  const bg = ['#fbdc6a, #f6c52e', '#f3a24f, #e2693a', '#0d2230, #12302a', '#0a1138, #111c52'], ink = ['#111c52', '#17102e', '#fbf8f1', '#fbf8f1'];
  // Farben von Kern, Rand und Schein: Nachmittag, goldene Stunde, Untergang, Mond
  const core = ['#ffffff', '#fff6d2', '#ffd98a', '#fffdf0'], edge = ['#fff3bd', '#ffc64a', '#f2602a', '#f4e8bd'], halo = ['#ffffff', '#ffe2a0', '#ff8a4a', '#8fa3ee'], shine = [0.85, 0.8, 0.62, 0.34], lit = [0.3, 0.42, 0.34, 0.12];
  bgs.forEach((b, i) => (b.style.background = `linear-gradient(${bg[i]})`));
  texts.forEach((t, i) => (t.style.color = ink[i]));
  const say = turns(texts, true);
  let W = 0, H = 0, w = 0, h = 0, d = 0;
  const state = { u: 0 };
  let begun = false, before = 0;
  // Bahn in Bruchteilen des Fotos: links über der Schulter, über den Scheitel, rechts hinunter hinter das Foto; dort wird sie zum Mond und steigt wieder auf
  const way = [[0, -0.46, -0.53], [1, 0.06, -0.57], [2, 0.47, -0.33], [2.62, 0.16, -0.06], [3.2, 0.47, -0.45], [3.45, 0.49, -0.49]];
  const path = (u: number) => {
    let i = 0;
    while (i < way.length - 2 && u > way[i + 1][0]) i++;
    const P = (k: number) => way[Math.max(0, Math.min(way.length - 1, k))], t = span(u, way[i][0], way[i + 1][0]);
    return [1, 2].map((c) => { const [a, b, e, g] = [P(i - 1), P(i), P(i + 1), P(i + 2)].map((q) => q[c]); return 0.5 * (2 * b + (e - a) * t + (2 * a - 5 * b + 4 * e - g) * t * t + (3 * b - a - 3 * e + g) * t * t * t); });
  };
  const draw = () => {
    const u = state.u, [px, py] = path(u), x = px * w, y = py * h;
    const cx = W / 2 + x, cy = H - h / 2 + y;
    const far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 40;
    let n = 0;
    for (let i = 0; i < 4; i++) {
      const v = i ? span(u, i - 0.42, i + 0.2) : 1, e = v * v * (2 - v), r = i ? d * 0.42 * Math.min(1, v * 8) + e * far : far * 2;
      if (i) {
        const on = v > 0 ? 'visible' : 'hidden';
        gsap.set(bgs[i], { clipPath: `circle(${r}px at ${cx}px ${cy}px)`, visibility: on });
        gsap.set(shots[i], { clipPath: `circle(${r}px at ${cx - (W - w) / 2}px ${cy - (H - h)}px)`, visibility: on });
        if (v > 0.32) n = v > 0.6 ? i : -1; // Lücke, während der Lichtkreis über den Text läuft
      }
      // jedes Foto bleibt in Bewegung, solange es zu sehen ist
      gsap.set(imgs[i], { scale: 1.32 - 0.24 * clamp((u - i + 0.42) / 1.4), yPercent: 3 - 6 * clamp((u - i + 0.42) / 1.4) });
    }
    // Farbe läuft mit der Uhrzeit; zum Mond wird sie erst, wenn das Foto sie verdeckt
    const k = u < 2 ? Math.floor(u) : 2, f = u < 1 ? soft(span(u, 0.56, 1)) : u < 2 ? soft(u - 1) : span(u, 2.5, 2.72);
    const tone = (c: string[]) => mix(c[k], c[k + 1], f), num = (c: number[]) => c[k] + (c[k + 1] - c[k]) * f;
    gsap.set(sun, { x, y, scale: u < 2.62 ? 1 + 0.2 * soft(u / 2) : 0.62, '--moon': u < 2.62 ? 0 : 1, '--core': tone(core), '--edge': tone(edge), '--halo': tone(halo), '--shine': num(shine) });
    gsap.set(light, { '--lx': `${50 + px * 100}%`, '--ly': `${50 + py * 100}%`, '--halo': tone(halo), opacity: num(lit) });
    say(begun ? n : -1, u >= before ? 1 : -1);
    before = u;
  };
  const fit = () => { W = stage.clientWidth; H = stage.clientHeight; w = shots[0].offsetWidth; h = shots[0].offsetHeight; d = sun.offsetWidth; draw(); };
  fit();
  ScrollTrigger.create({ trigger: root, start: 'top top', end: '+=330%', pin: stage, onRefresh: fit });
  gsap.to(state, { u: 3.45, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: root, start: 'top top', end: '+=330%', scrub: 0.5 } });
  ScrollTrigger.create({ trigger: root, start: 'top 8%', onEnter: () => { begun = true; draw(); }, onLeaveBack: () => { begun = false; draw(); } });
  // Der Tag beginnt als Bogen, der sich zur Fläche öffnet
  gsap.fromTo(root, { clipPath: 'inset(0px 34% 0px 34% round 90vw 90vw 0px 0px)' }, { clipPath: 'inset(0px 0% 0px 0% round 0vw 0vw 0px 0px)', ease: 'power1.in', scrollTrigger: { trigger: root, start: 'top 96%', end: 'top 4%', scrub: 0.3 } });
}

/* Drei Kuchen kreisen um die Sonne */
function cakes() {
  const root = $('[data-turn]');
  if (!root || innerHeight < 500) return;
  root.classList.add('live');
  const items = $$('li', root), pics = items.map((l) => $('img', l)!), sun = $('.cakes-sun', root)!;
  const say = turns(items, false);
  const state = { t: 0 }, n = items.length;
  let before = 0;
  const draw = () => {
    // an jedem Kuchen kurz verweilen
    const i0 = Math.min(n - 2, Math.floor(state.t)), t = i0 + soft(span(state.t - i0, 0.2, 0.8));
    const wide = innerWidth > innerHeight, rx = innerWidth * (wide ? 0.4 : 0.78), ry = innerHeight * (wide ? 0.15 : 0.11);
    pics.forEach((im, i) => {
      const a = Math.PI / 2 - ((i - t) * Math.PI * 2) / n, near = (Math.sin(a) + 1) / 2;
      gsap.set(im, { xPercent: -50, yPercent: -50, x: Math.cos(a) * rx, y: (Math.sin(a) - 1) * ry + ry * 0.12, scale: 0.4 + 0.62 * near, rotation: Math.cos(a) * 16, zIndex: Math.sin(a) > 0 ? 4 : 1 });
    });
    const off = Math.abs(t - Math.round(t));
    say(off > 0.3 ? -1 : Math.round(t), t >= before ? 1 : -1);
    before = t;
  };
  gsap.set(sun, { zIndex: 2, xPercent: -50, yPercent: -50 });
  draw();
  ScrollTrigger.create({ trigger: root, start: 'top top', end: '+=230%', pin: true, onRefresh: draw });
  gsap.to(state, { t: n - 1, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: root, start: 'top top', end: '+=230%', scrub: 0.5 } });
  gsap.fromTo(sun, { yPercent: 25, scale: 0.55 }, { yPercent: -50, scale: 1, ease: 'power2.out', scrollTrigger: { trigger: root, start: 'top 90%', end: 'top top', scrub: 0.4 } });
  gsap.from($('ul', root), { top: () => innerHeight * 0.35, ease: 'power2.out', scrollTrigger: { trigger: root, start: 'top 80%', end: 'top top', scrub: 0.6 } });
}

/* Fließtext, der sich beim Lesen füllt */
function words() {
  $$('[data-words]').forEach((el) => {
    const s = new SplitText(el, { type: 'words' });
    gsap.fromTo(s.words, { opacity: 0.2 }, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 52%', scrub: true } });
  });
}

/* Überschriften steigen zeilenweise auf */
function lines() {
  $$('[data-lines]').forEach((el) => {
    SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, onSplit: (s) =>
      gsap.from(s.lines, { yPercent: 110, rotation: 2.5, transformOrigin: '0 100%', duration: 1.2, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: el, start: 'top 88%' } }) });
  });
}
