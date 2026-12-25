// Shared parts of the five game screens: drawing helpers, dragging,
// the sun that shows progress, the glowing dot that teaches, and rounds.
'use strict';

const NS = 'http://www.w3.org/2000/svg';
const svg = document.getElementById('game');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const sound = (name, volume) => { if (typeof Sound !== 'undefined') Sound.play(name, volume); };

// ---------- drawing ----------
function el(tag, attrs, parent, inner) {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (inner != null) n.innerHTML = inner;
  if (parent) parent.append(n);
  return n;
}

// Points of a star. The defaults give the eight-pointed star made by two squares.
function star(x, y, R, k = 0.7654, n = 8) {
  const p = [];
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? R * k : R;
    p.push((x + Math.cos(a) * r).toFixed(1) + ',' + (y + Math.sin(a) * r).toFixed(1));
  }
  return p.join(' ');
}

// A ring of petals round a point, used for flowers and tile patterns.
function petals(x, y, n, len, wide, fill) {
  let s = '';
  for (let i = 0; i < n; i++) {
    s += `<path transform="translate(${x} ${y}) rotate(${i * 360 / n})" fill="${fill}" d="M0 0C${wide} ${-len * .35} ${wide * .8} ${-len} 0 ${-len}C${-wide * .8} ${-len} ${-wide} ${-len * .35} 0 0Z"/>`;
  }
  return s;
}

function cypress(x, y, h, body, shade, trunk) {
  const w = h * .19;
  return `<rect x="${x - 2.5}" y="${y - h * .08}" width="5" height="${h * .1}" fill="${trunk}"/>
  <path fill="${body}" d="M${x} ${y - h}C${x + w * .9} ${y - h * .62} ${x + w * 1.5} ${y - h * .1} ${x} ${y - h * .05}C${x - w * 1.5} ${y - h * .1} ${x - w * .9} ${y - h * .62} ${x} ${y - h}Z"/>
  <path fill="${shade}" d="M${x} ${y - h}C${x + w * .9} ${y - h * .62} ${x + w * 1.5} ${y - h * .1} ${x} ${y - h * .05}C${x + w * .55} ${y - h * .3} ${x + w * .3} ${y - h * .65} ${x} ${y - h}Z"/>`;
}

// ---------- a new set of puzzles for each date ----------
const dateOf = day => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + day); return d; };
// Weeks start on Monday. Each one has its own running number.
const weekOf = d => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + 3) / 7);
// Random numbers that depend only on the puzzle, the level and the date. Every phone
// makes the same puzzles on the same date, with no server and no download.
function dayRandom(name, day, level) {
  const d = dateOf(day), text = [name, d.getFullYear(), d.getMonth() + 1, d.getDate(), level].join(' ');
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const next = () => {
    h = h + 0x6D2B79F5 | 0;
    let t = Math.imul(h ^ h >>> 15, 1 | h);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const r = {
    int: (a, b) => a + Math.floor(next() * (b - a + 1)),
    pick: list => list[Math.floor(next() * list.length)],
    shuffle: list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = r.int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  };
  return r;
}

// ---------- motion ----------
const wait = ms => new Promise(r => setTimeout(r, ms));
const mix = (a, b, k) => a + (b - a) * k;
const ease = k => k < .5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2;

function tween(ms, draw) {
  if (calm.matches) { draw(1); return wait(Math.min(ms, 120)); }
  return new Promise(done => {
    const t0 = performance.now();
    const step = t => {
      const k = Math.min(1, Math.max(0, (t - t0) / ms));
      draw(ease(k));
      k < 1 ? requestAnimationFrame(step) : done();
    };
    requestAnimationFrame(step);
  });
}

function place(n, x, y, s = 1, r = 0) {
  n.at = { x, y, s, r };
  n.setAttribute('transform', `translate(${x} ${y}) rotate(${r}) scale(${s})`);
}
function glide(n, to, ms = 260) {
  const a = { ...n.at }, b = { ...a, ...to };
  return tween(ms, k => place(n, mix(a.x, b.x, k), mix(a.y, b.y, k), mix(a.s, b.s, k), mix(a.r, b.r, k)));
}
async function shake(n) {
  const a = { ...n.at };
  await tween(360, k => place(n, a.x + Math.sin(k * Math.PI * 4) * 7 * (1 - k), a.y, a.s, a.r));
  place(n, a.x, a.y, a.s, a.r);
}

// ---------- touch, mouse and keyboard ----------
function toSvg(e) {
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  return { x: p.x, y: p.y };
}
function press(n, label, fn) {
  n.classList.add('press');
  n.setAttribute('role', 'button');
  n.setAttribute('tabindex', '0');
  n.setAttribute('aria-label', label);
  n.addEventListener('click', e => { sound('tap'); fn(e); });
  n.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(e); }
  });
  return n;
}
// Drag with a finger or mouse; a tap or Enter calls tap() instead.
function draggable(n, label, { drop, tap }) {
  n.classList.add('grab');
  n.setAttribute('role', 'button');
  n.setAttribute('tabindex', '0');
  n.setAttribute('aria-label', label);
  n.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && !n.locked) { e.preventDefault(); tap(); }
  });
  n.addEventListener('pointerdown', e => {
    if (n.locked || n.held || e.button) return;
    e.preventDefault();
    n.held = true;
    const id = e.pointerId, p0 = toSvg(e), from = { ...n.at };
    let moved = false;
    const move = ev => {
      if (ev.pointerId !== id) return;
      const p = toSvg(ev);
      if (!moved && Math.hypot(p.x - p0.x, p.y - p0.y) < 7) return;
      if (!moved) {
        moved = true;
        // Bring to front by moving the others back, so the touched node stays in the page.
        while (n.nextSibling) n.parentNode.insertBefore(n.nextSibling, n);
      }
      place(n, from.x + p.x - p0.x, from.y + p.y - p0.y, 1, from.r);
    };
    const up = ev => {
      if (ev.pointerId !== id) return;
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', up);
      n.held = false;
      if (!n.isConnected) return;
      moved ? drop(from) : tap();
    };
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
  });
}
function lock(n) { n.locked = true; n.classList.add('locked'); n.removeAttribute('tabindex'); }

const live = document.getElementById('live');
const say = t => { live.textContent = t; };

// ---------- the game around each puzzle ----------
// order: 0 to 4, the puzzle's place in a day of five puzzles. Three rounds move the sun along one fifth of its arc.
// app: true for a puzzle that is an app of its own. Easy, Medium and Hard then fill the whole arc,
// solved puzzles earn stars, and the day ends at the leader board.
function Game({ app = false, edge, family, order, scene, start, demo, cheer = ['#fff'], solvedAt = [200, 340], onSolved }) {
  svg.setAttribute('viewBox', '0 0 400 760');
  el('defs', {}, svg, `
    <radialGradient id="glow"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <radialGradient id="sunGlow"><stop offset=".3" stop-color="var(--sun)" stop-opacity=".55"/><stop offset="1" stop-color="var(--sun)" stop-opacity="0"/></radialGradient>`);
  el('g', { 'aria-hidden': 'true' }, svg, scene);
  const sky = el('g', {}, svg);
  const play = el('g', {}, svg);
  const fx = el('g', {}, svg);
  const g = { level: 0, round: 0, day: 0, run: 0,
    // Children on this phone. The second list is a new, empty phone, to show the first time the app opens.
    families: [family ? family() : [{ weeks: [], won: new Set() }], []], fresh: 0, who: 0,
    get players() { return this.families[this.fresh]; },
    get won() { return (this.players[this.who] || { won: new Set() }).won; },
     hint: 0, busy: false, play, fx };

  // Sun arc: one small dot per round, one star where each puzzle ends.
  const wide = app ? 110 : 138, path = el('g', {}, sky);
  let total = 0, marks = [];
  const arc = t => ({ x: 200 - wide * Math.cos(Math.PI * t), y: 120 - 74 * Math.sin(Math.PI * t) });
  function drawArc() {
    const n = app ? 9 : 15;
    if (n === total) return;
    total = n; path.replaceChildren();
    marks = Array.from({ length: n + 1 }, (_, i) => {
      const p = arc(i / n);
      return i % 3
        ? el('circle', { cx: p.x, cy: p.y, r: 2.6, fill: 'var(--arc)' }, path)
        : el('polygon', { points: star(p.x, p.y, 6.5), fill: 'var(--arc)' }, path);
    });
  }
  const sun = el('g', { class: 'still sun' }, sky, `<circle r="44" fill="url(#sunGlow)"/><polygon points="${star(0, 0, 21)}" fill="var(--sun)"/><circle r="13.5" fill="var(--sun-core)"/>`);
  const steps = () => (app ? g.level : order) * 3 + g.round;
  function showSun(n) {
    marks.forEach((m, i) => m.setAttribute('opacity', i <= n ? 1 : .42));
    const p = arc(n / total);
    place(sun, p.x, p.y);
  }
  async function moveSun(a, b) {
    await tween(900, k => { const p = arc(mix(a, b, k) / total); place(sun, p.x, p.y); });
    showSun(b);
  }

  const face = 'fill="var(--btn)"', line = 'fill="none" stroke="var(--btn-ink)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
  const round = (x, y, icon) => {
    const n = el('g', {}, sky, `<circle r="29" fill="transparent"/><circle cy="3" r="22" fill="var(--btn-edge)"/><circle r="22" ${face}/>${icon}`);
    place(n, x, y);
    return n;
  };
  press(round(36, 46, `<path ${line} d="M8.5 -6.5A10.5 10.5 0 1 0 10.5 2"/><path ${line} d="M10 -13V-6H3"/>`), 'Start this puzzle again', () => { g.round = 0; g.begin(); });
  press(round(364, 46, `<circle r="4.5" fill="var(--btn-ink)"/><circle r="11" ${line} stroke-dasharray="11 6.3" stroke-width="3.2"/>`), 'Show me how', () => { if (!g.busy) { g.hint++; demo(g); } });
  const podium = `<g fill="var(--btn-ink)"><rect x="-13" y="2" width="8" height="9" rx="1.5"/><rect x="-4" y="-4" width="8" height="15" rx="1.5"/><rect x="5" y="5" width="8" height="6" rx="1.5"/><polygon points="${star(0, -11, 5)}"/></g>`;
  if (app) press(round(364, 104, podium), 'Leader board', () => g.openBoard());
  // Stars: 1 for each Easy puzzle, 2 for Medium, 3 for Hard, and each puzzle counts once a day
  const today = () => dateOf(g.day).toDateString();
  g.isWon = (level, r, p = g) => p.won.has([today(), level, r].join('|'));
  // Stars one child has for one week: sample weeks, plus the puzzles solved here
  g.starsOf = (p, week) => (p.weeks[weekOf(new Date()) - week] || 0) +
    [...p.won].filter(k => weekOf(new Date(k.split('|')[0])) === week).reduce((a, k) => a + +k.split('|')[1] + 1, 0);
  // Carry on at the first puzzle this child has not solved today
  g.resume = () => {
    let n = 0;
    while (n < 9 && g.isWon(Math.floor(n / 3), n % 3)) n++;
    if (n === 9) n = 0;
    g.level = Math.floor(n / 3); g.round = n % 3;
    g.begin();
  };
  const whoIcon = el('g', {});
  if (app) { const n = round(36, 104, ''); n.append(whoIcon); press(n, 'Change child', () => g.openPlayers()); }

  g.begin = () => {
    g.run++; g.hint++; g.busy = false;
    play.replaceChildren(); fx.replaceChildren();
    play.classList.remove('done');
    if (app) {
      if (!g.players.length) g.players.push({ c: 4, m: 0, weeks: [], won: new Set() });
      const p = g.players[g.who];
      whoIcon.innerHTML = badge(p.c, p.m, 21, edge);
    }
    drawArc();
    showSun(steps());
    document.querySelectorAll('[data-level]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.level === g.level));
    const box = document.getElementById('day');
    if (box) box.textContent = ({ '-1': 'Yesterday, ', 0: 'Today, ', 1: 'Tomorrow, ' }[g.day] || '') + dateOf(g.day).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
    start(g);
  };

  g.solved = async () => {
    const run = g.run, n = steps();
    g.hint++; g.busy = true;
    play.classList.add('done');
    say('Solved');
    const earned = app && !g.isWon(g.level, g.round) ? g.level + 1 : 0;
    if (earned) g.won.add([today(), g.level, g.round].join('|'));
    if (onSolved) await onSolved(g);
    if (run !== g.run) return;
    sound('splash');
    burst(fx, solvedAt[0], solvedAt[1], cheer);
    await moveSun(n, n + 1);
    if (run !== g.run) return;
    for (let i = 0; i < earned; i++) {
      const s = el('g', { class: 'still' }, fx, `<polygon points="${star(0, 3, 24)}" fill="#c97a0c"/><polygon points="${star(0, 0, 24)}" fill="#fff"/><polygon points="${star(0, 0, 19)}" fill="#ffb92e"/>`);
      place(s, 200 + (i - (earned - 1) / 2) * 56, 566, .1);
      await glide(s, { s: 1 }, 200);
      if (run !== g.run) return;
    }
    const last = g.round === 2, toBoard = app && last && g.level === 2;
    const next = el('g', {}, fx, `<circle cy="5" r="42" fill="var(--btn-edge)"/><circle r="42" ${face}/>` + (toBoard ? `<g transform="scale(1.9)">${podium}</g>` : last && !app
      ? `<g transform="scale(1.7)"><path ${line} d="M8.5 -6.5A10.5 10.5 0 1 0 10.5 2"/><path ${line} d="M10 -13V-6H3"/></g>`
      : `<path fill="var(--btn-ink)" d="M-19 -7H1V-20L23 0L1 20V7H-19Z"/>`));
    place(next, 200, 640, calm.matches ? 1 : .2);
    glide(next, { s: 1 }, 280);
    press(next, toBoard ? 'See the leader board' : last && !app ? 'Play again' : 'Next round', () => {
      if (toBoard) return g.openBoard();
      if (last && app) g.level++;
      g.round = last ? 0 : g.round + 1;
      g.begin();
    });
  };

  // The glowing dot shows what to do, so the game needs no words and no drawn hand.
  g.show = async stops => {
    const mine = ++g.hint, alive = () => mine === g.hint;
    const n = el('g', { class: 'still' }, fx, '<circle r="34" fill="url(#glow)"/><circle r="9" fill="#fff" stroke="var(--btn-ink)" stroke-width="2.5"/>');
    place(n, stops[0][0], stops[0][1]);
    for (const [x, y, act] of stops) {
      await glide(n, { x, y }, act === 'drag' ? 900 : 520);
      if (!alive()) break;
      if (act === 'tap') { await glide(n, { s: .7 }, 130); await glide(n, { s: 1 }, 160); }
      await wait(200);
      if (!alive()) break;
    }
    n.remove();
  };
  svg.addEventListener('pointerdown', () => { g.hint++; }, true);

  document.querySelectorAll('[data-level]').forEach(b => b.addEventListener('click', () => {
    g.level = +b.dataset.level; g.round = 0; g.begin();
  }));

  document.querySelectorAll('[data-day]').forEach(b => b.addEventListener('click', () => {
    g.day += +b.dataset.day; g.round = 0; g.begin();
  }));

  const boot = d => {
    if (d && Number.isInteger(d.level)) { g.level = d.level; g.round = d.round; g.day = d.day | 0; }
    if (d && d.families) {
      g.families = d.families.map(f => f.map(p => ({ ...p, won: new Set(p.won) })));
      g.fresh = d.fresh; g.who = d.who;
    }
    g.begin();
    if (g.redraw) g.redraw();
    const h = g.hint;
    setTimeout(() => { if (h === g.hint && !g.busy) demo(g, true); }, 1100);
  };
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => ({ level: g.level, round: g.round, day: g.day, fresh: g.fresh, who: g.who, families: g.families.map(f => f.map(p => ({ ...p, won: [...p.won] }))) }));
  if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {});
  window.game = g;
  return g;
}

function burst(parent, x, y, colours) {
  const bits = Array.from({ length: 18 }, (_, i) => {
    const a = i / 18 * Math.PI * 2, far = 110 + (i % 3) * 38;
    const n = el('polygon', { points: star(0, 0, 9 + i % 3 * 3), fill: colours[i % colours.length], class: 'still' }, parent);
    return { n, dx: Math.cos(a) * far, dy: Math.sin(a) * far };
  });
  const draw = k => bits.forEach(b => {
    place(b.n, x + b.dx * k, y + b.dy * k, 1, k * 90);
    b.n.setAttribute('opacity', k < .6 ? 1 : (1 - k) / .4);
  });
  if (calm.matches) { draw(.6); wait(900).then(() => bits.forEach(b => b.n.remove())); return; }
  tween(1000, draw).then(() => bits.forEach(b => b.n.remove()));
}

// The star-and-cross line pattern behind the phone.
{
  const l = document.querySelector('.lattice');
  if (l) l.innerHTML = `<defs><pattern id="khatam" width="150" height="150" patternUnits="userSpaceOnUse"><polygon points="${star(75, 75, 75)}"/><polygon points="${star(75, 75, 40)}"/></pattern></defs><rect width="100%" height="100%" fill="url(#khatam)" stroke="none"/>`;
}
