// The leader board shared by Bridge repair and Fruit sharing.
// Everything it shows is kept on the phone. A child is only a pattern badge, with no name or photo,
// and each week is a calendar page with a pattern of its own.
'use strict';

const PAIRS = [['#ef5a4c', '#c33b30'], ['#14919b', '#0b6c75'], ['#7c56b8', '#5b3a92'], ['#ffb92e', '#d58c0e'], ['#e74f8a', '#ba2f66'], ['#3d86dd', '#2763ad'], ['#5fae3f', '#428129']];

// c: colour, m: pattern, edge: 'star' or 'flower' for a child, 'page' for a week
function badge(c, m, r, edge) {
  const [base, dark] = PAIRS[c];
  if (edge === 'page') {
    const page = (R, f, y = 0) => `<rect x="${-R * .86}" y="${-R * .84 + y}" width="${R * 1.72}" height="${R * 1.78}" rx="${R * .3}" fill="${f}"/>`;
    return page(r * 1.08, '#fff') + page(r, dark, r * .05) + page(r * .96, base) +
      `<path fill="${dark}" d="M${-r * .82} ${-r * .4}V${-r * .52}Q${-r * .82} ${-r * .8} ${-r * .54} ${-r * .8}H${r * .54}Q${r * .82} ${-r * .8} ${r * .82} ${-r * .52}V${-r * .4}Z"/>` +
      [-.42, .42].map(x => `<rect x="${r * x - r * .08}" y="${-r * 1.04}" width="${r * .16}" height="${r * .42}" rx="${r * .08}" fill="#fff" stroke="${dark}" stroke-width="${r * .05}"/>`).join('') +
      `<g transform="translate(0 ${r * .26})">${pattern(m, r * .86, dark)}</g>`;
  }
  const shape = (R, f) => edge === 'star' ? `<polygon points="${star(0, 0, R)}" fill="${f}"/>`
    : `<g fill="${f}"><circle r="${R * .84}"/>${Array.from({ length: 10 }, (_, i) => `<circle cx="${Math.cos(i * Math.PI / 5) * R * .74}" cy="${Math.sin(i * Math.PI / 5) * R * .74}" r="${R * .26}"/>`).join('')}</g>`;
  return shape(r, '#fff') + shape(r * .92, dark) + `<g transform="translate(0 ${-r * .03})">${shape(r * .87, base)}</g>` + pattern(m, r, dark);
}
function pattern(m, r, dark) {
  return [
    petals(0, 0, 8, r * .6, r * .17, '#fff') + `<circle r="${r * .14}" fill="${dark}"/>`,
    `<circle r="${r * .43}" fill="none" stroke="#fff" stroke-width="${r * .16}"/><circle r="${r * .15}" fill="#fff"/>`,
    `<rect x="${-r * .38}" y="${-r * .38}" width="${r * .76}" height="${r * .76}" fill="#fff"/><rect x="${-r * .23}" y="${-r * .23}" width="${r * .46}" height="${r * .46}" fill="${dark}" transform="rotate(45)"/>`,
    `<polygon points="${star(0, 0, r * .62, .42)}" fill="#fff"/>`,
    petals(0, 0, 5, r * .6, r * .3, '#fff') + `<circle r="${r * .16}" fill="${dark}"/>`,
    [0, 90, 180, 270].map(a => `<rect x="${-r * .16}" y="${-r * .16}" width="${r * .32}" height="${r * .32}" fill="#fff" transform="rotate(${a}) translate(0 ${-r * .34}) rotate(45)"/>`).join('')
  ][m];
}

// Sample children. weeks: stars this week so far, then the nine weeks before it.
// won: puzzles solved, as date|level|round. The second and third child have already played today.
function sampleFamily() {
  const today = n => new Set(Array.from({ length: n }, (_, i) => [dateOf(0).toDateString(), Math.floor(i / 3), i % 3].join('|')));
  return [
    { c: 4, m: 0, weeks: [54, 48, 65, 59, 70, 43, 55, 36, 27, 19], won: new Set() },
    { c: 1, m: 4, weeks: [54, 82, 77, 90, 68, 74, 61, 57, 49, 40], won: today(5) },
    { c: 3, m: 2, weeks: [35, 28, 40, 31, 22, 18], won: today(2) }
  ];
}

function Board({ g, scene, podium, row, edge, ink }) {
  const b = document.getElementById('board');
  b.setAttribute('viewBox', '0 0 400 760');
  el('g', { 'aria-hidden': 'true' }, b, scene);
  const list = el('g', {}, b), top = el('g', {}, b);
  let tab = 'weeks', seen = {};

  const line = 'fill="none" stroke="var(--btn-ink)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
  const back = el('g', { transform: 'translate(36 46)' }, top, `<circle r="29" fill="transparent"/><circle cy="3" r="22" fill="var(--btn-edge)"/><circle r="22" fill="var(--btn)"/><path ${line} d="M10 0H-9M-2 -8L-10 0L-2 8"/>`);
  press(back, 'Back to the game', () => g.go('play'));
  const mineIcon = el('g', {});
  const mineButton = el('g', { transform: 'translate(364 46)' }, top, '<circle r="29" fill="transparent"/><circle cy="3" r="22" fill="var(--btn-edge)"/><circle r="22" fill="var(--btn)"/>');
  mineButton.append(mineIcon);
  press(mineButton, 'Change child', () => g.openPlayers());

  // Two boards: children on this phone (house) and the child's own weeks (calendar)
  el('g', {}, top, '<rect x="118" y="27" width="164" height="47" rx="23.5" fill="var(--btn-edge)"/><rect x="118" y="24" width="164" height="47" rx="23.5" fill="var(--btn)"/>');
  const pill = el('rect', { y: 28, width: 76, height: 39, rx: 19.5, fill: 'var(--btn-ink)' }, top);
  const icons = {
    home: c => `<path fill="${c}" d="M0 -14L15 -1H10V12H3.5V3H-3.5V12H-10V-1H-15Z"/>`,
    weeks: c => `<path fill="${c}" fill-rule="evenodd" d="M-9 -11V-14H-5V-11H5V-14H9V-11H10Q14 -11 14 -7V9Q14 13 10 13H-10Q-14 13 -14 9V-7Q-14 -11 -10 -11ZM-10.5 -3V8.5Q-10.5 9.5 -9.5 9.5H9.5Q10.5 9.5 10.5 8.5V-3Z"/><polygon points="${star(0, 3.4, 5.4)}" fill="${c}"/>`
  };
  const tabs = ['home', 'weeks'].map((t, i) => {
    const n = el('g', { transform: `translate(${160 + i * 80} 47.5)` }, top);
    press(n, t === 'home' ? 'Children on this phone' : 'My weeks', () => { tab = t; draw(); });
    return { t, n, x: 122 + i * 80 };
  });
  // Seven small suns: the board starts again when the week is full
  const week = el('g', { role: 'img', 'aria-label': 'Day of the week' }, top);

  const gold = (x, y, r) => `<polygon points="${star(x, y, r)}" fill="#ffb92e" stroke="#c97a0c" stroke-width="1.6"/>`;
  const score = (x, y, n, size, r) => {
    const w = r * 2 + 6 + String(n).length * size * .56;
    return gold(x - w / 2 + r, y - size * .33, r) + `<text x="${x - w / 2 + r * 2 + 6}" y="${y}" font-size="${size}" fill="${ink}">${n}</text>`;
  };

  function draw() {
    tabs.forEach(({ t, n, x }) => {
      n.setAttribute('aria-pressed', t === tab);
      n.innerHTML = '<rect x="-40" y="-24" width="80" height="48" fill="transparent"/>' + icons[t](t === tab ? 'var(--btn)' : 'var(--btn-ink)');
      if (t === tab) pill.setAttribute('x', x);
    });
    const day = (dateOf(g.day).getDay() + 6) % 7;
    week.innerHTML = Array.from({ length: 7 }, (_, i) => {
      const x = 200 + (i - 3) * 23;
      return i === day ? `<polygon points="${star(x, 95, 11)}" fill="var(--sun)"/><circle cx="${x}" cy="95" r="6.5" fill="var(--sun-core)"/>` : `<circle cx="${x}" cy="95" r="4.5" fill="var(--arc)" opacity="${i < day ? 1 : .45}"/>`;
    }).join('');

    const now = weekOf(dateOf(g.day)), self = g.players[g.who];
    mineIcon.innerHTML = badge(self.c, self.m, 21, edge);
    let list0;
    if (tab === 'weeks') {
      list0 = Array.from({ length: 10 }, (_, i) => now - i)
        .map(w => ({ me: w === now, week: w, c: w % 7, m: w % 6, stars: g.starsOf(self, w) }))
        .filter(w => w.me || w.stars);
    } else {
      list0 = g.players.map(p => ({ me: p === self, child: p, c: p.c, m: p.m, stars: g.starsOf(p, now) }));
    }
    const shape = tab === 'weeks' ? 'page' : edge;
    // On a tie this week, or the child playing, is placed first
    const all = list0.sort((a, b) => b.stars - a.stars || (a.me ? -1 : b.me ? 1 : 0));
    const mine = all.findIndex(p => p.me) + 1, spot = [tab, g.fresh, g.who, now].join(), up = (seen[spot] || mine) - mine;
    seen[spot] = mine;
    const monday = w => new Date((w * 7 - 3) * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
    const label = (p, i) => `Place ${i + 1}, ${tab === 'home' ? (p.me ? 'you' : 'another child') : p.me ? 'this week' : 'week of ' + monday(p.week)}, ${p.stars} stars`;

    list.replaceChildren();
    const ring = r => tab === 'weeks' ? `<rect x="${-r - 6}" y="${-r - 7}" width="${r * 2 + 12}" height="${r * 2 + 13}" rx="${r * .5}" fill="#fff"/>` : `<circle r="${r + 7}" fill="#fff"/>`;
    const climbed = up > 0 ? '<path fill="#2f9a4d" stroke="#fff" stroke-width="3" stroke-linejoin="round" d="M0 -13L13 3H5V13H-5V3H-13Z"/>' : '';
    let mineNode;

    // First three on the podium: second, first, third
    [[1, 78, 276, 32], [0, 200, 232, 40], [2, 322, 320, 32]].forEach(([i, x, y, r]) => {
      const p = all[i], n = el('g', { role: 'img', 'aria-label': p ? label(p, i) : `Place ${i + 1}, empty` }, list, podium(x, y, i));
      if (!p) {
        // Nobody here yet: an outline waiting to be filled
        el('g', { fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-dasharray': '8 7', 'stroke-linecap': 'round', transform: `translate(${x} ${y - r - 6})` }, n, tab === 'weeks' ? `<rect x="${-r * .9}" y="${-r * .85}" width="${r * 1.8}" height="${r * 1.8}" rx="9"/>` : `<circle r="${r * .92}"/>`);
        el('g', {}, n, `<rect x="${x - 40}" y="${y + 12}" width="80" height="50" rx="12" fill="#fff6dc" opacity=".85"/><text x="${x}" y="${y + 48}" font-size="32" text-anchor="middle" fill="${ink}" opacity=".6">${i + 1}</text>`);
        return;
      }
      el('g', {}, n, `<rect x="${x - 40}" y="${y + 12}" width="80" height="68" rx="12" fill="#fff6dc"/><text x="${x}" y="${y + 44}" font-size="32" text-anchor="middle" fill="${ink}">${i + 1}</text>${score(x, y + 70, p.stars, 20, 8)}`);
      const s = el('g', {}, n, (p.me ? ring(r) : '') + badge(p.c, p.m, r, shape) + (p.me ? `<g transform="translate(${r * .85} ${-r * .75})">${climbed}</g>` : ''));
      place(s, x, y - r - 5);
      if (p.me) mineNode = s;
    });

    if (tab === 'weeks') {
      const lead = all[0].stars || 1;
      all.slice(3).forEach((p, j) => {
        const n = el('g', { role: 'img', 'aria-label': label(p, j + 3) }, list), h = 40;
        n.innerHTML = `<g transform="translate(200 0)">${row(p.me, h)}</g>
          <text x="42" y="7" font-size="21" text-anchor="middle" fill="${ink}">${j + 4}</text>
          <g transform="translate(82 0)">${badge(p.c, p.m, 17, shape)}</g>
          <rect x="112" y="-5" width="184" height="10" rx="5" fill="${ink}" opacity=".14"/><rect x="112" y="-5" width="${184 * p.stars / lead}" height="10" rx="5" fill="${PAIRS[p.c][0]}"/>
          ${gold(320, 0, 9)}<text x="334" y="7" font-size="21" fill="${ink}">${p.stars}</text>${p.me ? `<g transform="translate(104 -14) scale(.8)">${climbed}</g>` : ''}`;
        place(n, 0, 444 + j * 46);
        if (p.me) mineNode = n;
      });
      // Weeks still to come
      for (let j = Math.max(all.length - 3, 0); j < 7; j++) el('rect', { x: 18, y: 426 + j * 46, width: 364, height: 36, rx: 12, fill: '#fff', 'fill-opacity': .12, stroke: '#fff', 'stroke-opacity': .5, 'stroke-width': 2.5, 'stroke-dasharray': '7 7', 'aria-hidden': 'true' }, list);
    } else {
      // On this phone, each row shows today's puzzles: small is Easy, large is Hard
      all.forEach((p, j) => {
        const done = Array.from({ length: 9 }, (_, i) => g.isWon(Math.floor(i / 3), i % 3, p.child));
        const n = el('g', { role: 'img', 'aria-label': `${p.me ? 'You' : 'Child in place ' + (j + 1)}: ${done.filter(Boolean).length} of 9 puzzles done today` }, list);
        n.innerHTML = `<g transform="translate(200 0)">${row(p.me, 72)}</g><g transform="translate(62 0)">${p.me ? '<circle r="33" fill="#fff"/>' : ''}${badge(p.c, p.m, 26, edge)}</g>` +
          done.map((d, i) => { const l = Math.floor(i / 3), x = [118, 200, 292][l] + i % 3 * [22, 26, 30][l], r = [8, 10.5, 13][l]; return d ? gold(x, 0, r) : `<polygon points="${star(x, 0, r)}" fill="${ink}" opacity=".18"/>`; }).join('');
        place(n, 0, 470 + j * 84);
      });
    }
    if (mineNode && up > 0) { const s = mineNode.at.s; place(mineNode, mineNode.at.x, mineNode.at.y, s * .6); glide(mineNode, { s }, 420); }
    say(tab === 'weeks' ? `This week is in place ${mine}` : `You are in place ${mine}`);
  }

  return { draw };
}
