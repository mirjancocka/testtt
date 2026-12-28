import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { sunset } from './water';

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
const onScroll = () => {
  const y = scrollY;
  top.classList.toggle('solid', y > 60);
  top.classList.toggle('away', y > 500 && y > last && !top.contains(document.activeElement?.matches(':focus-visible') ? document.activeElement : null));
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
    i = (n + links.length) % links.length;
    img.src = links[i].href; img.alt = cap.textContent = $('img', links[i])!.getAttribute('alt')!;
    if (!still) gsap.fromTo(img, { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' });
  };
  links.forEach((a, n) => a.addEventListener('click', (e) => { e.preventDefault(); show(n); box.showModal(); lenis?.stop(); }));
  $('[data-prev]', box)!.addEventListener('click', () => show(i - 1));
  $('[data-next]', box)!.addEventListener('click', () => show(i + 1));
  $('[data-x]', box)!.addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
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
  const bar = $('[data-tabs]')!;
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    tabs.forEach((a) => {
      const on = a.hash === '#' + e.target.id;
      a.classList.toggle('on', on);
      if (on) bar.scrollTo({ left: a.offsetLeft - bar.clientWidth / 2 + a.clientWidth / 2, behavior: still ? 'auto' : 'smooth' });
    });
  }), { rootMargin: '-25% 0px -70% 0px' });
  tabs.forEach((a) => { const s = document.getElementById(a.hash.slice(1)); if (s) io.observe(s); });
}

/* Bildband: Pfeile */
$$('[data-strip]').forEach((s) => {
  const track = $('.strip-track', s)!;
  $$('[data-dir]', s).forEach((b) => b.addEventListener('click', () => track.scrollBy({ left: Number(b.dataset.dir) * track.clientWidth * 0.7, behavior: still ? 'auto' : 'smooth' })));
});

$$('[data-sunset]').forEach((el) => sunset(el, still));

/* ---------- Bewegung ---------- */
if (!still) {
  document.documentElement.classList.add('motion');
  lenis = new Lenis({ anchors: true, lerp: 0.11 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.fonts.ready.then(start);
}

function start() {
  hero();
  day();
  words();
  lines();

  $$('[data-drift]').forEach((el) => {
    const d = Number(el.dataset.drift) || 8;
    gsap.fromTo(el, { yPercent: -d }, { yPercent: d, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Bogen öffnet sich zur vollen Fläche
  $$('[data-arch]').forEach((el) => {
    gsap.fromTo(el, { clipPath: 'inset(8% 24% 0% 24% round 50vw 50vw 0 0)' }, { clipPath: 'inset(0% 0% 0% 0% round 0vw 0vw 0 0)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 88%', end: 'top 12%', scrub: 0.6 } });
  });

  // Kuchen rollen herein
  $$('[data-cakes]').forEach((el) => {
    gsap.from($$('img', el), { xPercent: 60, rotation: 24, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: el, start: 'top 78%' } });
  });
  $$('[data-swing]').forEach((el) => {
    gsap.fromTo(el, { rotation: 7 }, { rotation: -5, transformOrigin: '100% 0%', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 1.2 } });
  });
  $$('.dish-list').forEach((el) => {
    gsap.from($$('li', el), { '--rule': 0, duration: 1.2, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: el, start: 'top 80%' } });
  });
  const word = $('.foot-word');
  if (word) gsap.from(new SplitText(word, { type: 'chars', aria: 'none' }).chars, { yPercent: 105, ease: 'expo.out', duration: 1.4, stagger: 0.05, scrollTrigger: { trigger: word, start: 'top 98%' } });

  ScrollTrigger.refresh();
}

/* Durch das Fenster auf die Terrasse */
function hero() {
  const root = $('[data-hero]');
  if (!root) return;
  const stage = $('.hero-stage', root)!, inside = $('.hero-in', root)!, photo = $('.hero-photo', root)!, copy = $('.hero-copy', root)!, after = $('.hero-after', root)!, out = $('.hero-out', root)!;
  const h1 = new SplitText($('h1', root)!, { type: 'lines', mask: 'lines', linesClass: 'ln' });
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from(h1.lines, { yPercent: 105, duration: 1.3, stagger: 0.1 }, 0.1)
    .from($$('.hero-copy > :not(h1)', root), { y: 24, opacity: 0, duration: 1, stagger: 0.1 }, 0.5)
    .from($('img', photo), { scale: 1.12, transformOrigin: '53% 53%', duration: 2.2 }, 0);

  const origin = () => {
    return `${photo.offsetLeft + photo.offsetWidth * 0.53}px ${photo.offsetTop + photo.offsetHeight * 0.53}px`;
  };
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: root, start: 'top top', end: '+=170%', pin: stage, scrub: 0.7, invalidateOnRefresh: true } })
    .to(copy, { opacity: 0, y: -60, duration: 0.22 }, 0)
    .fromTo(inside, { scale: 1, transformOrigin: origin }, { scale: 4.2, ease: 'power2.in', duration: 0.72 }, 0)
    .to(inside, { opacity: 0, duration: 0.24, ease: 'power1.inOut' }, 0.46)
    .fromTo(out, { scale: 1.35 }, { scale: 1, ease: 'power2.out', duration: 0.62 }, 0.34)
    .set(inside, { visibility: 'hidden' }, 0.72)
    .fromTo(after, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.16 }, 0.66)
    .to({}, { duration: 0.16 });
}

/* Ein Tag am Strandbad: die Sonne wandert über den Bogen */
function day() {
  const root = $('[data-day]');
  if (!root || innerHeight < 500) return; // zu flach für die Bühne: Inhalte stehen untereinander
  const stage = $('.day-stage', root)!, sun = $('.day-sun', root)!, arch = $('.day-arch', root)!;
  const shots = $$('.day-shot', root), texts = $$('.day-text', root);
  root.classList.add('live');
  const bg = ['#f6c52e', '#e57a3c', '#12302a', '#111c52'], ink = ['#111c52', '#17102e', '#fbf8f1', '#fbf8f1'];
  gsap.set(stage, { backgroundColor: bg[0], color: ink[0] });
  gsap.set(shots.slice(1), { clipPath: 'inset(100% 0% 0% 0%)' });
  gsap.set(texts.slice(1), { autoAlpha: 0 });

  const place = { a: 0 };
  const orbit = () => {
    const w = arch.offsetWidth, h = arch.offsetHeight, t = Math.PI * (0.74 - place.a * 0.57);
    gsap.set(sun, { x: Math.cos(t) * w * 0.86, y: h * 0.12 - Math.sin(t) * h * 0.62 });
  };
  orbit();
  const tl = gsap.timeline({ scrollTrigger: { trigger: root, start: 'top top', end: '+=360%', pin: stage, scrub: 0.6, invalidateOnRefresh: true, onRefresh: orbit } });
  tl.to(place, { a: 1, ease: 'none', duration: 3.6, onUpdate: orbit }, 0);
  for (let i = 1; i < 4; i++) {
    const at = i - 0.35;
    tl.to(stage, { backgroundColor: bg[i], duration: 0.3, ease: 'none' }, at)
      .to(stage, { color: ink[i], duration: 0.1, ease: 'none' }, at + 0.1)
      .to(shots[i], { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'power2.inOut' }, at)
      .fromTo($('img', shots[i]), { scale: 1.3 }, { scale: 1, duration: 0.6, ease: 'power2.out' }, at)
      .to(texts[i - 1], { autoAlpha: 0, y: -40, duration: 0.2, ease: 'power2.in' }, at)
      .fromTo(texts[i], { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power3.out' }, at + 0.28);
  }
  tl.to(sun, { backgroundColor: '#fff4c9', scale: 0.62, duration: 0.8, ease: 'none' }, 2.6).to({}, { duration: 0.35 });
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
      gsap.from(s.lines, { yPercent: 105, duration: 1.15, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger: el, start: 'top 88%' } }) });
  });
}
