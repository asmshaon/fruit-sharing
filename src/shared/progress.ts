/** What each child has done. Plain data and plain functions: everything stays on the phone. */
import { stamp, weekOf } from './random';

/** Three puzzles at each of three levels, every day. */
export const LEVELS = 3;
export const ROUNDS = 3;
export const PUZZLES = LEVELS * ROUNDS;
export const MAX_CHILDREN = 4;
/** How many weeks "My weeks" shows, and so how many are kept. */
export const WEEKS = 10;

/** A child is only a badge: a colour and a pattern. No name, age or photo. */
export type Child = {
  c: number;
  m: number;
  /** Stars earned in each week, by week number. */
  stars: Record<string, number>;
  /** The last date played, and which of that day's nine puzzles are done. */
  day: string;
  done: number[];
  /** Puzzles ever solved at each level: help is shown until the first one. */
  solved: number[];
};
export type Family = { children: Child[]; who: number; sound: boolean };

export const newFamily = (): Family => ({ children: [], who: 0, sound: true });
export const newChild = (c: number, m: number): Child => ({ c, m, stars: {}, day: '', done: [], solved: [0, 0, 0] });

export const doneToday = (child: Child, date: Date) => (child.day === stamp(date) ? child.done : []);
export const starsIn = (child: Child, week: number) => child.stars[week] ?? 0;

/** Easy gives 1 star, Medium 2 and Hard 3. Each puzzle counts once a day. */
export function record(child: Child, date: Date, level: number, round: number): { child: Child; earned: number } {
  const index = level * ROUNDS + round, done = doneToday(child, date);
  if (done.includes(index)) return { child, earned: 0 };
  const week = weekOf(date), earned = level + 1;
  const stars: Record<string, number> = { [week]: starsIn(child, week) + earned };
  for (const w in child.stars) if (+w !== week && +w > week - WEEKS) stars[w] = child.stars[w];
  return {
    earned,
    child: { ...child, stars, day: stamp(date), done: [...done, index].sort((a, b) => a - b), solved: child.solved.map((n, l) => (l === level ? n + 1 : n)) },
  };
}

/** The first puzzle not done today, or the first of the day once all nine are done. */
export function resumeAt(child: Child, date: Date): { level: number; round: number } {
  const done = doneToday(child, date);
  let n = 0;
  while (n < PUZZLES && done.includes(n)) n++;
  if (n === PUZZLES) n = 0;
  return { level: Math.floor(n / ROUNDS), round: n % ROUNDS };
}

export type Row = { me: boolean; c: number; m: number; stars: number; child?: Child };
/** On a tie, this week or the child playing goes first. */
const rank = (rows: Row[]) => rows.sort((a, b) => b.stars - a.stars || Number(b.me) - Number(a.me));

/** This week against the nine before it. Each week has its own colour and pattern. */
export function weekRows(child: Child, date: Date): Row[] {
  const now = weekOf(date);
  return rank(Array.from({ length: WEEKS }, (_, i) => now - i)
    .map(w => ({ me: w === now, c: w % 7, m: w % 6, stars: starsIn(child, w) }))
    .filter(w => w.me || w.stars > 0));
}
/** The children who share the phone, by this week's stars. */
export function homeRows(family: Family, date: Date): Row[] {
  const now = weekOf(date);
  return rank(family.children.map((child, i) => ({ me: i === family.who, c: child.c, m: child.m, stars: starsIn(child, now), child })));
}

const isNumber = (v: unknown, max = 1e6): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max;
const asObject = (v: unknown) => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {});

/** Reads what was saved. Anything damaged is left out, so a bad save can never stop the app from opening. */
export function readFamily(text: string | null): Family {
  let saved: Record<string, unknown> = {};
  try { saved = asObject(JSON.parse(text ?? '{}')); } catch { /* start empty */ }
  const children: Child[] = [];
  for (const raw of Array.isArray(saved.children) ? saved.children : []) {
    const v = asObject(raw);
    if (!isNumber(v.c, 6) || !isNumber(v.m, 5) || children.length === MAX_CHILDREN || children.some(o => o.c === v.c && o.m === v.m)) continue;
    const list = (a: unknown) => (Array.isArray(a) ? a.filter(n => isNumber(n)) : []);
    const solved = list(v.solved);
    children.push({
      c: v.c, m: v.m,
      stars: Object.fromEntries(Object.entries(asObject(v.stars)).filter(([w, n]) => /^\d+$/.test(w) && isNumber(n))) as Record<string, number>,
      day: typeof v.day === 'string' ? v.day : '',
      done: [...new Set(list(v.done).filter(n => n < PUZZLES))],
      solved: [0, 1, 2].map(l => solved[l] ?? 0),
    });
  }
  return { children, who: isNumber(saved.who, Math.max(children.length - 1, 0)) ? saved.who : 0, sound: saved.sound !== false };
}
