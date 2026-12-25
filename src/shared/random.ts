/** Dates, weeks and the random numbers that give every phone the same puzzles on the same date. */

export type Rng = {
  int(a: number, b: number): number;
  pick<T>(list: readonly T[]): T;
  shuffle<T>(list: readonly T[]): T[];
};

/** Noon on another day, so that summer time never moves the date. */
export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12);
}

const pad = (n: number) => String(n).padStart(2, '0');
/** The date on the child's own phone, as 2026-12-25. */
export const stamp = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** A running number for each calendar day. */
export const dayNumber = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5;
/** Weeks start on Monday. Each has its own running number. */
export const weekOf = (date: Date) => Math.floor((dayNumber(date) + 3) / 7);
/** 0 for Monday to 6 for Sunday. */
export const weekday = (date: Date) => (date.getDay() + 6) % 7;

export function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function dayRandom(name: string, date: Date, level: number): Rng {
  let h = hash([name, date.getFullYear(), date.getMonth() + 1, date.getDate(), level].join(' '));
  const next = () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r: Rng = {
    int: (a, b) => a + Math.floor(next() * (b - a + 1)),
    pick: list => list[Math.floor(next() * list.length)],
    shuffle: list => {
      const a = [...list];
      for (let i = a.length - 1; i > 0; i--) {
        const j = r.int(0, i);
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
  };
  return r;
}
