// "Who is playing", the badge maker and the parent screen, shared by both apps,
// and moving between all the screens.
'use strict';

function Screens({ g, board, edge, scene, structure, spots, stand }) {
  const svgP = document.getElementById('players'), par = document.getElementById('parents');
  const layers = { play: svg, leaders: document.getElementById('board'), players: svgP, parents: par };
  svgP.setAttribute('viewBox', '0 0 400 760');
  el('g', { 'aria-hidden': 'true' }, svgP, scene);
  const stage = el('g', {}, svgP);
  const NONE = { c: 4, m: 0 };
  const line = 'fill="none" stroke="var(--btn-ink)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
  const button = (x, y, r, icon, label, fn) => {
    const n = el('g', {}, stage, `<circle r="${Math.max(r, 29)}" fill="transparent"/><circle cy="${r / 8}" r="${r}" fill="var(--btn-edge)"/><circle r="${r}" fill="var(--btn)"/>${icon}`);
    place(n, x, y);
    return press(n, label, fn);
  };
  const LOCK = 'M-6.5 -2V-6A6.5 6.5 0 0 1 6.5 -6V-2H7.5Q10 -2 10 .5V9.5Q10 12 7.5 12H-7.5Q-10 12 -10 9.5V.5Q-10 -2 -7.5 -2ZM-2.8 -2H2.8V-6A2.8 2.8 0 0 0 -2.8 -6Z';

  // ---------- who is playing ----------
  let making = false;
  function drawPlayers() {
    stage.replaceChildren();
    if (making || !g.players.length) return drawMaker();
    el('g', { 'aria-hidden': 'true' }, stage, structure + spots.map((s, i) => stand(s.x, s.y, i)).join(''));
    spots.forEach(({ x, y }, i) => {
      const p = g.players[i];
      if (p) {
        const n = el('g', {}, stage, `${i === g.who ? '<circle r="55" fill="#fff"/>' : '<circle r="55" fill="transparent"/>'}${badge(p.c, p.m, 47, edge)}`);
        place(n, x, y);
        press(n, `Child ${i + 1}${i === g.who ? ', playing now' : ''}`, async () => {
          g.who = i;
          await glide(n, { s: 1.18 }, 170);
          g.resume(); go('play');
        });
      } else if (i === g.players.length) {
        const n = el('g', {}, stage, '<circle r="44" fill="#fff" fill-opacity=".22" stroke="#fff" stroke-width="4" stroke-dasharray="9 8" stroke-linecap="round"/><path stroke="#fff" stroke-width="9" stroke-linecap="round" d="M-16 0H16M0 -16V16"/>');
        place(n, x, y);
        press(n, 'Add a child', () => { making = true; pick = null; drawPlayers(); });
      }
    });
    button(364, 46, 22, `<path fill="var(--btn-ink)" fill-rule="evenodd" d="${LOCK}"/>`, 'For parents', () => go('parents'));
    say('Who is playing?');
  }

  // ---------- badge maker: a colour and a pattern, no typing ----------
  let pick = null;
  const taken = () => g.players.some(p => p.c === pick.c && p.m === pick.m);
  const COLOURS = ['Red', 'Teal', 'Purple', 'Yellow', 'Pink', 'Blue', 'Green'], PATTERNS = ['Eight petals', 'Ring', 'Square', 'Star', 'Five petals', 'Four diamonds'];
  function drawMaker() {
    if (!pick) {
      pick = { ...NONE };
      for (let i = 0; taken(); i++) pick = { c: (NONE.c + i) % 7, m: i % 6 };
    }
    stage.replaceChildren();
    const big = el('g', { role: 'img', 'aria-label': `${COLOURS[pick.c]} badge, ${PATTERNS[pick.m]}` }, stage, `<circle r="92" fill="#fff"/>${badge(pick.c, pick.m, 80, edge)}`);
    place(big, 200, 232);
    el('g', { 'aria-hidden': 'true' }, stage, '<rect x="12" y="368" width="376" height="164" rx="26" fill="var(--btn-edge)"/><rect x="12" y="361" width="376" height="164" rx="26" fill="#fff"/>');
    const choose = (key, i, x, y, art, label) => {
      const n = el('g', { 'aria-pressed': pick[key] === i }, stage, `<rect x="-26" y="-34" width="52" height="68" fill="transparent"/>${art}`);
      place(n, x, y);
      press(n, label, () => {
        pick[key] = i; drawMaker();
        const p = stage.firstChild; place(p, 200, 232, .9); glide(p, { s: 1 }, 180);
        stage.querySelector(`[aria-label="${label}"]`).focus({ preventScroll: true });
      });
    };
    PAIRS.forEach(([base, dark], i) => choose('c', i, 200 + (i - 3) * 51, 404,
      `<circle r="20" fill="${dark}"/><circle cy="-1.5" r="18" fill="${base}"/>${pick.c === i ? '<path fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="M-8 0L-2 6L9 -7"/>' : ''}`, COLOURS[i]));
    PATTERNS.forEach((name, i) => choose('m', i, 200 + (i - 2.5) * 60, 480,
      `${pick.m === i ? '<circle r="30" fill="var(--btn-ink)"/>' : ''}${badge(pick.c, i, 24, edge)}`, name));
    button(200, 612, 42, '<path fill="none" stroke="var(--btn-ink)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" d="M-18 1L-5 14L19 -13"/>', 'Use this badge', () => {
      if (taken()) { say('Another child has this badge'); shake(big); return; }
      g.players.push({ ...pick, weeks: [], won: new Set() });
      g.who = g.players.length - 1; making = false; pick = null;
      drawPlayers(); g.resume();
    });
    if (g.players.length) button(36, 46, 22, `<path ${line} d="M10 0H-9M-2 -8L-10 0L-2 8"/>`, 'Back', () => { making = false; pick = null; drawPlayers(); });
    say('Make a badge');
  }

  // ---------- parent screen, behind a sum ----------
  const back = '<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M22 13H5M12 5L4 13L12 21"/></svg>';
  let open = false, sum = null, typed = '', asking = null, note = '';
  const sounds = () => typeof Sound === 'undefined' || Sound.on;
  const ask = () => { sum = [6 + Math.floor(Math.random() * 4), 6 + Math.floor(Math.random() * 4)]; typed = ''; };

  function drawGate() {
    if (!sum) ask();
    par.innerHTML = `<div class="gate"><button type="button" class="back" data-act="leave" aria-label="Back">${back}</button>
      <svg class="lock" viewBox="-12 -14 24 28" aria-hidden="true"><path fill-rule="evenodd" d="${LOCK}"/></svg>
      <h2>For parents</h2><p style="margin:0">${note || 'Type the answer to go in.'}</p>
      <div class="sum" role="img" aria-label="${sum[0]} times ${sum[1]}. Typed: ${typed || 'nothing'}"><span>${sum[0]} × ${sum[1]} =</span><i>${typed[0] || ''}</i><i>${typed[1] || ''}</i></div>
      <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-key="${n}">${n}</button>`).join('')}<span></span><button type="button" data-key="0">0</button><button type="button" data-key="x" aria-label="Delete"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M10 6H24V22H10L3 14ZM13 11L19 17M19 11L13 17"/></svg></button></div></div>`;
  }
  const child = (p, i) => {
    const done = Array.from({ length: 9 }, (_, n) => g.isWon(Math.floor(n / 3), n % 3, p)).filter(Boolean).length;
    return `<div class="child"><svg viewBox="-30 -30 60 60" role="img" aria-label="Badge of child ${i + 1}">${badge(p.c, p.m, 27, edge)}</svg>
      <div><b>${g.starsOf(p, weekOf(dateOf(g.day)))} stars this week</b>${done} of 9 puzzles today</div>
      <button type="button" data-act="erase" data-n="${i}" aria-label="Erase child ${i + 1}">Erase</button>${asking === i ? sure('Erase this badge and all its stars?', 'erase-yes', i) : ''}</div>`;
  };
  const sure = (text, act, i = '') => `<div class="sure" role="alert"><b>${text}</b> This cannot be undone.<div class="two"><button type="button" class="red" data-act="${act}" data-n="${i}">Erase</button><button type="button" data-act="keep">Keep</button></div></div>`;
  function drawParents() {
    if (!open) return drawGate();
    const at = par.scrollTop;
    par.innerHTML = `<div class="bar"><button type="button" data-act="leave" aria-label="Back">${back}</button><h2>For parents</h2></div>
      <section class="first"><div class="onoff"><div><h3>Sounds</h3><p>Water, wind and small natural sounds. There is no music.</p></div>
        <button type="button" role="switch" aria-checked="${sounds()}" aria-label="Sounds" data-act="sounds"><span></span></button></div></section>
      <section><h3>Children on this phone</h3>${g.players.map(child).join('') || '<p>No children yet.</p>'}
        ${g.players.length < 4 ? '<button type="button" class="main" data-act="add">Add a child</button>' : '<p>This phone has four children, which is the most it can hold.</p>'}</section>
      <section><h3>Privacy</h3><p>Badges and stars stay on this phone. There are no accounts, ads or tracking.</p>
        <details><summary>Read the privacy policy</summary><ul><li>The app keeps each child's badge, stars and finished puzzles on this phone only. We never receive them.</li><li>It does not ask for a name, age, photo, location or contact.</li><li>It works without the internet and sends nothing.</li><li>Erase a child here, or remove the app, and that data is deleted from the phone.</li></ul></details></section>
      <section style="border:0"><h3>Start again</h3><p>Erases every badge and all stars.</p>${asking === 'all' ? sure('Erase every child?', 'all-yes') : '<button type="button" class="main" style="background:none;color:inherit" data-act="all">Erase everything</button>'}</section>`;
    par.scrollTop = at;
  }
  const act = {
    leave: () => go('players'),
    sounds: () => { Sound.set(!Sound.on); },
    add: () => { making = true; pick = null; go('players'); },
    erase: n => { asking = n; },
    keep: () => { asking = null; },
    all: () => { asking = 'all'; },
    'erase-yes': n => {
      g.players.splice(n, 1); asking = null;
      if (g.who >= n && g.who) g.who--;
      if (g.players.length) g.resume();
    },
    'all-yes': () => { g.players.length = 0; g.who = 0; asking = null; }
  };
  par.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.key) {
      note = ''; sound('tap');
      typed = b.dataset.key === 'x' ? typed.slice(0, -1) : (typed + b.dataset.key).slice(0, 2);
      if (typed.length === 2) {
        if (+typed === sum[0] * sum[1]) { open = true; par.scrollTop = 0; } else { ask(); note = 'Not quite. Here is a new one.'; }
      }
      drawParents();
      const again = par.querySelector(`[data-key="${b.dataset.key}"]`) || par.querySelector('.bar button');
      if (again) again.focus({ preventScroll: true });
      return;
    }
    note = '';
    sound('tap');
    act[b.dataset.act](+b.dataset.n);
    if (view === 'parents') {
      drawParents(); sync();
      const next = par.querySelector('.sure [data-act="keep"]') || par.querySelector(b.dataset.act === 'sounds' ? '[role=switch]' : '.bar button');
      if (next) next.focus({ preventScroll: true });
    }
  });

  // ---------- moving between screens ----------
  let view = 'play';
  function sync() {
    document.querySelectorAll('[data-go]').forEach(n => n.setAttribute('aria-pressed', n.dataset.go === view));
    document.querySelectorAll('[data-fresh]').forEach(n => n.setAttribute('aria-pressed', +n.dataset.fresh === g.fresh));
    document.querySelectorAll('[data-open]').forEach(n => n.setAttribute('aria-pressed', open));
  }
  function show(v) {
    if (view === 'parents' && v !== 'parents') { open = false; sum = null; asking = null; note = ''; }
    if (view === 'players' && v !== 'players') making = false;
    view = v;
    if (v !== 'play') g.hint++;
    if ((v === 'play' || v === 'leaders') && !g.players.length) { g.who = 0; g.resume(); }
    if (v === 'leaders') board.draw();
    if (v === 'players') drawPlayers();
    if (v === 'parents') drawParents();
    for (const k in layers) layers[k].classList.toggle('away', k !== v);
    document.querySelectorAll('[data-view]').forEach(n => { n.hidden = n.dataset.view !== v; });
    sync();
  }
  const fromHash = () => { const h = location.hash.slice(1); show(layers[h] ? h : 'play'); };
  const upOnPhone = () => { if (innerWidth < 640) scrollTo(0, 0); };
  function go(v) {
    show(v);
    if (location.hash !== '#' + v) location.hash = v;
    upOnPhone();
  }
  addEventListener('hashchange', () => { if (location.hash.slice(1) !== view) fromHash(); });
  document.querySelectorAll('[data-go]').forEach(n => n.addEventListener('click', () => go(n.dataset.go)));
  document.querySelectorAll('[data-fresh]').forEach(n => n.addEventListener('click', () => {
    g.fresh = +n.dataset.fresh; g.who = 0; making = false; pick = null;
    if (g.fresh) g.families[1] = []; else if (!g.families[0].length) g.families[0] = sampleFamily();
    if (g.players.length) g.resume();
    show(view); upOnPhone();
  }));
  document.querySelectorAll('[data-open]').forEach(n => n.addEventListener('click', () => {
    open = true; asking = null; note = ''; par.scrollTop = 0;
    show('parents'); upOnPhone();
  }));
  g.go = go;
  g.openBoard = () => go('leaders');
  g.openPlayers = () => go('players');
  g.redraw = fromHash;
  fromHash();
}
