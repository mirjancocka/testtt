/* Snapsolve "From stuck to done": one script, drawn from one clock. Every time is a word
   of the script (T.stuck, T.simpler…), from words.js. Muted on the page, so each spoken
   line is the headline, word by word; a recorded voice later only replaces words.js. */
const { film, times, show, ring, ease, expo, back, lin, mix } = HTMLExplainer;
const WORDS = window.WORDS;
const T = times(WORDS);
const END = T.end + 2.2;

// What each headline says, word by word, and the spoken word each lands on.
// [shown, word] · lead words are grey · `hl` sweeps the highlighter behind it.
const SAY = {
  hook: { lead: [['11:48 PM.', 'n1148']], stmt: [['Problem', 'problem'], ['7.', 'seven'], ['Still', 'still'], ['stuck.', 'stuck', 'hl']], cover: true },
  key: { lead: [['The', 'the'], ['answer', 'answer'], ['key', 'key'], ['says', 'says'], ['x = 3.', 'three']], stmt: [['It', 'it'], ["doesn't", 'doesnt'], ['say', 'say'], ['how.', 'how', 'hl']] },
  benefit: { lead: [['Snapsolve', 'snapsolve'], ['shows', 'shows'], ['you', 'you']], stmt: [['every', 'every', 'hl'], ['step,', 'step', 'hl'], ['in', 'in'], ['plain', 'plain'], ['words.', 'words']] },
  snap: { lead: [['One.', 'one']], stmt: [['Snap', 'snap'], ['the', 'the2'], ['exercise.', 'exercise']] },
  solve: { lead: [['Two.', 'two']], stmt: [['Watch', 'watch'], ['it', 'it2'], ['get', 'get'], ['solved,', 'solved'], ['in', 'in2'], ['about', 'about'], ['10', 'ten', 'hl'], ['seconds.', 'seconds', 'hl']] },
  read: { lead: [['Three.', 'three2']], stmt: [['Read', 'read'], ['every', 'every2'], ['step.', 'step2']] },
  again: { lead: [['Still', 'still2'], ['lost?', 'lost']], stmt: [['Explain', 'explain'], ['it', 'it3'], ['again,', 'again'], ['simpler.', 'simpler', 'hl']] },
  practice: { lead: [['Then', 'then'], ['try', 'try'], ['a', 'a'], ['similar', 'similar'], ['one,', 'one2']], stmt: [['on', 'on'], ['your', 'your'], ['own.', 'own', 'hl']] },
  end: { lead: [['Snap', 'snap2'], ['your', 'your2']], stmt: [['homework', 'homework'], ['tonight.', 'tonight', 'hl']] },
  facts: { stmt: [['Free', 'free'], ['to', 'to'], ['try ·', 'try2'], ['No', 'no'], ['card', 'card']] },
};

/** Builds a headline's words once: spans that know their word. */
function build(el) {
  const s = SAY[el.dataset.say];
  const span = ([w, k, hl], lead) => `<span class="x-w${hl ? ' hl-word' : ''}" data-k="${k}">${w}</span>`;
  const lead = (s.lead || []).map((x) => span(x)).join(' ');
  const stmt = s.stmt.map((x) => span(x)).join(' ');
  el.innerHTML = (lead ? `<span class="x-lead">${lead}</span> ` : '') + stmt;
  el._w = [...el.querySelectorAll('.x-w')].map((n) => ({ n, at: T[n.dataset.k], hl: n.classList.contains('hl-word') }));
  el._cover = !!s.cover;
}
/** A headline from t: each word rises in on its own word; the highlighter sweeps on its word. Leaves together. */
function say(el, t, from, leave = Infinity) {
  if (!el._w) build(el);
  const gone = ease(t, leave, leave + 0.22);
  el.style.visibility = t >= from - 0.01 && t < leave + 0.24 ? 'visible' : 'hidden';
  for (const { n, at, hl } of el._w) {
    const p = el._cover ? 1 : expo(t, at - 0.06, at + 0.42);
    n.style.opacity = (Math.min(1, p * 1.4) * (1 - gone)).toFixed(3);
    n.style.translate = `0 ${((1 - p) * 0.32 - gone * 0.12).toFixed(3)}em`;
    if (hl) n.style.setProperty('--hl', (el._cover ? 100 : ease(t, at + 0.05, at + 0.55) * 100).toFixed(1) + '%');
  }
}
const px = (n) => n.toFixed(2) + 'px';
/** A gentle push-in on a picture across its scene: never above 1.05, never soft. */
const push = (el, t, a, b, to = 1.04) => (el.style.scale = mix(t, a, b, 1, to).toFixed(4));
/** The scan line going up and down its frame. */
const sweep = (el, t, top = 18, bottom = 78, period = 1.6) => {
  const x = (t / period) % 2;
  const k = x < 1 ? x : 2 - x;
  el.style.top = (top + (bottom - top) * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2)).toFixed(2) + '%';
};

const AT = {
  key: T.the - 0.14,
  benefit: T.snapsolve - 0.14,
  snap: T.heres - 0.14,
  solve: T.two - 0.14,
  read: T.three2 - 0.14,
  practice: T.then - 0.14,
  end: T.snap2 - 0.14,
};
window.CHAPTERS = [['Stuck', 0], ['Every step', AT.benefit], ['How', AT.snap], ['Try it', AT.end]];

const hook = {
  id: 'hook', from: 0, tone: 2,
  draw(t, $) {
    say($('.x-head'), t, 0);
    $('#hk-clock').style.visibility = 'visible';
    push($('#hk-photo'), t, 0, AT.key, 1.035);
    show($('#hk-q'), t, T.still);
    show($('#hk-x'), t, T.still + 0.22);
    $('#hk-strike').style.width = (ease(t, T.stuck, T.stuck + 0.35) * 14).toFixed(2) + '%';
  },
};

const key = {
  id: 'key', from: AT.key, tone: 1, dissolve: 0.3,
  draw(t, $) {
    say($('.x-head'), t, AT.key);
    show($('#ky-card'), t, AT.key);
    $('#ky-hl').style.setProperty('--hl', (ease(t, T.three, T.three + 0.6) * 100).toFixed(1) + '%');
    show($('#ky-how'), t, T.how - 0.05);
  },
};

const benefit = {
  id: 'benefit', from: AT.benefit, tone: 1,
  draw(t, $) {
    say($('.x-head'), t, AT.benefit, AT.snap - 0.26);
    show($('#bn-sol'), t, AT.benefit);
    $('#bn-ans').style.setProperty('--hl', (ease(t, T.every, T.every + 0.6) * 100).toFixed(1) + '%');
    const lis = $('#bn-steps').children;
    [T.shows, T.you, T.every, T.step].forEach((at, i) => show(lis[i], t, at));
  },
};

const snap = {
  id: 'snap', from: AT.snap, tone: 2, dissolve: 0.3,
  draw(t, $) {
    show($('#sn-kicker'), t, T.heres - 0.05, T.one - 0.1);
    say($('.x-head'), t, AT.snap, AT.solve - 0.26);
    show($('#sn-phone'), t, AT.snap, Infinity, { dur: 0.6 });
    const shot = T.snap + 0.1;
    sweep($('#sn-line'), t);
    $('#sn-line').style.opacity = t < shot ? 1 : 0;
    $('#sn-shutter').style.scale = t >= shot && t < shot + 0.16 ? 0.86 : 1;
    $('#sn-flash').style.opacity = (t >= shot ? Math.exp(-(t - shot) / 0.12) * 0.85 : 0).toFixed(3);
    // after the photo, the frame settles on the exercise
    $('#sn-view').style.scale = mix(t, shot + 0.15, shot + 1.2, 1, 1.0).toFixed(4);
    $('#sn-view').style.filter = t >= shot ? 'none' : 'none';
  },
};

const solve = {
  id: 'solve', from: AT.solve, tone: 1, dissolve: 0.3,
  draw(t, $) {
    say($('.x-head'), t, AT.solve);
    const a = T.watch, b = T.secondsEnd + 0.25;
    const pct = Math.min(99, Math.floor(99 * ease(t, a, b)));
    const done = t >= b + 0.15;
    $('#sv-pct').textContent = done ? '100%' : pct + '%';
    $('#sv-arc').style.strokeDashoffset = (326.73 * (1 - (done ? 1 : pct / 100))).toFixed(2);
    $('#sv-title').textContent = done ? 'Your solution is ready.' : 'Solving your exercise…';
    const lis = [...$('#sv-steps').children];
    const k = done ? 5 : Math.floor((pct / 100) * 5);
    lis.forEach((li, i) => {
      li.classList.toggle('done', i < k);
      li.classList.toggle('on', i <= k);
    });
    sweep($('#sv-line'), t, 4, 92, 1.3);
    $('#sv-line').style.opacity = done ? 0 : 1;
    [...$('.sv-photo').querySelectorAll('.sv-dot')].forEach((d, i) => (d.style.opacity = ease(t, a + 0.5 + i * 0.4, a + 0.8 + i * 0.4).toFixed(3)));
  },
};

const read = {
  id: 'read', from: AT.read, tone: 1,
  draw(t, $) {
    const swap = T.still2 - 0.3;
    say($('[data-say="read"]'), t, AT.read, swap);
    say($('[data-say="again"]'), t, swap + 0.26, AT.practice - 0.26);
    show($('#rd-sol'), t, AT.read);
    const mark = (el, on) => (el.style.background = on ? 'rgb(253 224 71 / 0.35)' : 'transparent');
    mark($('#rd-s1'), t >= T.read && t < T.every2);
    mark($('#rd-s2'), t >= T.every2 && t < T.step2);
    mark($('#rd-s3'), t >= T.step2 && t < T.lost);
    const press = T.explain + 0.25;
    ring($('#rd-again'), t, T.explain - 0.1, T.simpler + 0.6, 6);
    $('#rd-again').style.scale = t >= press && t < press + 0.16 ? 0.94 : 1;
    const simple = t >= T.simpler - 0.05;
    $('#rd-old').style.display = simple ? 'none' : 'block';
    $('#rd-new').style.setProperty('display', simple ? 'block' : 'none', 'important');
    $('#rd-s2').style.background = t >= T.lost ? `rgb(79 70 229 / ${(0.1 * ease(t, T.simpler - 0.05, T.simpler + 0.3)).toFixed(3)})` : $('#rd-s2').style.background;
  },
};

const practice = {
  id: 'practice', from: AT.practice, tone: 2, dissolve: 0.3,
  draw(t, $) {
    say($('.x-head'), t, AT.practice, AT.end - 0.26);
    show($('#pr-note'), t, AT.practice);
    show($('#pr-l1'), t, T.similar);
    show($('#pr-l2'), t, T.your);
    $('#pr-check').style.scale = Math.max(0, back(t, T.own, T.own + 0.4, 2.2)).toFixed(4);
  },
};

const end = {
  id: 'end', from: AT.end, tone: 1, dissolve: 0.3,
  draw(t, $) {
    show($('#en-logo'), t, AT.end);
    say($('.en-title'), t, AT.end);
    show($('#en-cta'), t, T.tonight + 0.25);
    say($('.en-facts'), t, AT.end);
    // the site's main button: a soft glow that breathes (3.6 s) and the arrow's nudge (2.6 s)
    const breath = 0.5 - 0.5 * Math.cos(((t - AT.end) / 3.6) * Math.PI * 2);
    $('#en-cta').style.boxShadow = `0 0 ${px(18 + 22 * breath)} ${px(4 + 8 * breath)} rgb(79 70 229 / ${(0.18 + 0.2 * breath).toFixed(3)}), 0 30px 60px -30px rgba(17,17,17,.7)`;
    const nudge = ((t - AT.end) % 2.6) / 2.6;
    $('#en-cta i').style.translate = `${px(nudge < 0.2 ? Math.sin((nudge / 0.2) * Math.PI) * 8 : 0)} 0`;
  },
};

film({ words: WORDS, end: END, scenes: [hook, key, benefit, snap, solve, read, practice, end], shape: '16:9' });
