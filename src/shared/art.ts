/**
 * Drawing helpers that return SVG text. No animals, people or faces anywhere in these apps:
 * only plants, water, objects and geometric patterns.
 */

/** Points of a star. The defaults give the eight-pointed star made by two squares. */
export function star(x: number, y: number, R: number, k = 0.7654, n = 8): string {
  const p: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n, r = i % 2 ? R * k : R;
    p.push((x + Math.cos(a) * r).toFixed(1) + ',' + (y + Math.sin(a) * r).toFixed(1));
  }
  return p.join(' ');
}

/** A ring of petals round a point, used for flowers and patterns. */
export function petals(x: number, y: number, n: number, len: number, wide: number, fill: string): string {
  let s = '';
  for (let i = 0; i < n; i++) {
    s += `<path transform="translate(${x} ${y}) rotate(${(i * 360) / n})" fill="${fill}" d="M0 0C${wide} ${-len * 0.35} ${wide * 0.8} ${-len} 0 ${-len}C${-wide * 0.8} ${-len} ${-wide} ${-len * 0.35} 0 0Z"/>`;
  }
  return s;
}

export function cypress(x: number, y: number, h: number, body: string, shade: string, trunk: string): string {
  const w = h * 0.19;
  return `<rect x="${x - 2.5}" y="${y - h * 0.08}" width="5" height="${h * 0.1}" fill="${trunk}"/>
  <path fill="${body}" d="M${x} ${y - h}C${x + w * 0.9} ${y - h * 0.62} ${x + w * 1.5} ${y - h * 0.1} ${x} ${y - h * 0.05}C${x - w * 1.5} ${y - h * 0.1} ${x - w * 0.9} ${y - h * 0.62} ${x} ${y - h}Z"/>
  <path fill="${shade}" d="M${x} ${y - h}C${x + w * 0.9} ${y - h * 0.62} ${x + w * 1.5} ${y - h * 0.1} ${x} ${y - h * 0.05}C${x + w * 0.55} ${y - h * 0.3} ${x + w * 0.3} ${y - h * 0.65} ${x} ${y - h}Z"/>`;
}

/** Badge colours, each with its darker shade. */
export const PAIRS = [
  ['#ef5a4c', '#c33b30'], ['#14919b', '#0b6c75'], ['#7c56b8', '#5b3a92'], ['#ffb92e', '#d58c0e'],
  ['#e74f8a', '#ba2f66'], ['#3d86dd', '#2763ad'], ['#5fae3f', '#428129'],
] as const;
export const COLOUR_NAMES = ['Red', 'Teal', 'Purple', 'Yellow', 'Pink', 'Blue', 'Green'];
export const PATTERN_NAMES = ['Eight petals', 'Ring', 'Square', 'Star', 'Five petals', 'Four diamonds'];

/** The outline of a badge: a star or flower for a child, a calendar page for a week. */
export type Edge = 'star' | 'flower' | 'page';

function pattern(m: number, r: number, dark: string): string {
  switch (m) {
    case 0: return petals(0, 0, 8, r * 0.6, r * 0.17, '#fff') + `<circle r="${r * 0.14}" fill="${dark}"/>`;
    case 1: return `<circle r="${r * 0.43}" fill="none" stroke="#fff" stroke-width="${r * 0.16}"/><circle r="${r * 0.15}" fill="#fff"/>`;
    case 2: return `<rect x="${-r * 0.38}" y="${-r * 0.38}" width="${r * 0.76}" height="${r * 0.76}" fill="#fff"/><rect x="${-r * 0.23}" y="${-r * 0.23}" width="${r * 0.46}" height="${r * 0.46}" fill="${dark}" transform="rotate(45)"/>`;
    case 3: return `<polygon points="${star(0, 0, r * 0.62, 0.42)}" fill="#fff"/>`;
    case 4: return petals(0, 0, 5, r * 0.6, r * 0.3, '#fff') + `<circle r="${r * 0.16}" fill="${dark}"/>`;
    default: return [0, 90, 180, 270].map(a => `<rect x="${-r * 0.16}" y="${-r * 0.16}" width="${r * 0.32}" height="${r * 0.32}" fill="#fff" transform="rotate(${a}) translate(0 ${-r * 0.34}) rotate(45)"/>`).join('');
  }
}

export function badge(c: number, m: number, r: number, edge: Edge): string {
  const [base, dark] = PAIRS[c];
  if (edge === 'page') {
    const page = (R: number, f: string, y = 0) => `<rect x="${-R * 0.86}" y="${-R * 0.84 + y}" width="${R * 1.72}" height="${R * 1.78}" rx="${R * 0.3}" fill="${f}"/>`;
    return page(r * 1.08, '#fff') + page(r, dark, r * 0.05) + page(r * 0.96, base) +
      `<path fill="${dark}" d="M${-r * 0.82} ${-r * 0.4}V${-r * 0.52}Q${-r * 0.82} ${-r * 0.8} ${-r * 0.54} ${-r * 0.8}H${r * 0.54}Q${r * 0.82} ${-r * 0.8} ${r * 0.82} ${-r * 0.52}V${-r * 0.4}Z"/>` +
      [-0.42, 0.42].map(x => `<rect x="${r * x - r * 0.08}" y="${-r * 1.04}" width="${r * 0.16}" height="${r * 0.42}" rx="${r * 0.08}" fill="#fff" stroke="${dark}" stroke-width="${r * 0.05}"/>`).join('') +
      `<g transform="translate(0 ${r * 0.26})">${pattern(m, r * 0.86, dark)}</g>`;
  }
  const shape = (R: number, f: string) => edge === 'star' ? `<polygon points="${star(0, 0, R)}" fill="${f}"/>`
    : `<g fill="${f}"><circle r="${R * 0.84}"/>${Array.from({ length: 10 }, (_, i) => `<circle cx="${Math.cos((i * Math.PI) / 5) * R * 0.74}" cy="${Math.sin((i * Math.PI) / 5) * R * 0.74}" r="${R * 0.26}"/>`).join('')}</g>`;
  return shape(r, '#fff') + shape(r * 0.92, dark) + `<g transform="translate(0 ${-r * 0.03})">${shape(r * 0.87, base)}</g>` + pattern(m, r, dark);
}

/** Small icons for the round buttons, drawn round 0,0. "ink" is the button's dark colour. */
const line = 'fill="none" stroke="var(--btn-ink)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
export const LOCK = 'M-6.5 -2V-6A6.5 6.5 0 0 1 6.5 -6V-2H7.5Q10 -2 10 0.5V9.5Q10 12 7.5 12H-7.5Q-10 12 -10 9.5V0.5Q-10 -2 -7.5 -2ZM-2.8 -2H2.8V-6A2.8 2.8 0 0 0 -2.8 -6Z';
export const icons = {
  again: `<path ${line} d="M8.5 -6.5A10.5 10.5 0 1 0 10.5 2"/><path ${line} d="M10 -13V-6H3"/>`,
  help: `<circle r="4.5" fill="var(--btn-ink)"/><circle r="11" fill="none" stroke="var(--btn-ink)" stroke-linecap="round" stroke-dasharray="11 6.3" stroke-width="3.2"/>`,
  podium: `<g fill="var(--btn-ink)"><rect x="-13" y="2" width="8" height="9" rx="1.5"/><rect x="-4" y="-4" width="8" height="15" rx="1.5"/><rect x="5" y="5" width="8" height="6" rx="1.5"/><polygon points="${star(0, -11, 5)}"/></g>`,
  back: `<path ${line} d="M10 0H-9M-2 -8L-10 0L-2 8"/>`,
  lock: `<path fill="var(--btn-ink)" fill-rule="evenodd" d="${LOCK}"/>`,
  next: '<path fill="var(--btn-ink)" d="M-19 -7H1V-20L23 0L1 20V7H-19Z"/>',
  tick: '<path fill="none" stroke="var(--btn-ink)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" d="M-18 1L-5 14L19 -13"/>',
};
/** A round button face of radius r with an icon on it. */
export const button = (r: number, icon: string) => `<circle cy="${r / 8}" r="${r}" fill="var(--btn-edge)"/><circle r="${r}" fill="var(--btn)"/>${icon}`;

export const sunArt = `<circle r="44" fill="url(#sunGlow)"/><polygon points="${star(0, 0, 21)}" fill="var(--sun)"/><circle r="13.5" fill="var(--sun-core)"/>`;
export const goldStar = (x: number, y: number, r: number) => `<polygon points="${star(x, y, r)}" fill="#ffb92e" stroke="#c97a0c" stroke-width="1.6"/>`;

export type Look = {
  /** Dark text colour, page colour behind the parent screen's first part, and the light text for dark buttons. */
  ink: string; ground: string; onInk: string;
  sun: string; sunCore: string; arc: string; btn: string; btnEdge: string; btnInk: string;
  /** Extra gradients and clip paths that the app's own scenery uses. */
  defs: string;
};
/** Puts an app's colours and gradients into a drawing. */
export function paint(xml: string, look: Look): string {
  const colours: Record<string, string> = { sun: look.sun, 'sun-core': look.sunCore, arc: look.arc, btn: look.btn, 'btn-edge': look.btnEdge, 'btn-ink': look.btnInk };
  const defs = xml.includes('url(#') ? `<defs>
    <radialGradient id="glow"><stop offset="0" stop-color="#fff"/><stop offset="0.3" stop-color="#fff" stop-opacity="0.85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <radialGradient id="sunGlow"><stop offset="0.3" stop-color="${look.sun}" stop-opacity="0.55"/><stop offset="1" stop-color="${look.sun}" stop-opacity="0"/></radialGradient>${look.defs}</defs>` : '';
  return defs + xml.replace(/var\(--([a-z-]+)\)/g, (_, name: string) => colours[name]);
}
