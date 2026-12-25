import { describe, expect, it } from 'vitest';
import { doneToday, homeRows, newChild, newFamily, readFamily, record, resumeAt, starsIn, weekRows, WEEKS, type Child } from '../src/shared/progress';
import { addDays, weekOf, weekday } from '../src/shared/random';

const FRIDAY = new Date(2026, 11, 25, 9), week = weekOf(FRIDAY);
const play = (child: Child, date: Date, count: number) => {
  for (let i = 0; i < count; i++) child = record(child, date, Math.floor(i / 3), i % 3).child;
  return child;
};

describe('stars', () => {
  it('gives 1, 2 or 3 stars by level, and 18 for a whole day', () => {
    const child = newChild(1, 1);
    expect([0, 1, 2].map(level => record(child, FRIDAY, level, 0).earned)).toEqual([1, 2, 3]);
    const full = play(child, FRIDAY, 9);
    expect(starsIn(full, week)).toBe(18);
    expect(full.solved).toEqual([3, 3, 3]);
  });
  it('counts each puzzle once a day, and again the next day', () => {
    const once = record(newChild(1, 1), FRIDAY, 0, 0), twice = record(once.child, FRIDAY, 0, 0);
    expect(twice.earned).toBe(0);
    expect(twice.child).toBe(once.child);
    const next = record(once.child, addDays(FRIDAY, 1), 0, 0);
    expect(next.earned).toBe(1);
    expect(starsIn(next.child, week)).toBe(2);
    expect(next.child.done).toEqual([0]);
  });
  it('starts a new week on Monday and keeps the last ten', () => {
    const monday = addDays(FRIDAY, 3);
    expect(weekday(monday)).toBe(0);
    expect(weekOf(monday)).toBe(week + 1);
    expect(weekOf(addDays(FRIDAY, 2))).toBe(week);
    let child = newChild(1, 1);
    for (let w = 0; w < 15; w++) child = record(child, addDays(FRIDAY, w * 7), 0, 0).child;
    expect(Object.keys(child.stars)).toHaveLength(WEEKS);
    expect(weekRows(child, addDays(FRIDAY, 14 * 7))).toHaveLength(WEEKS);
  });
});

describe('carrying on', () => {
  it('opens the first puzzle not done today', () => {
    expect(resumeAt(newChild(0, 0), FRIDAY)).toEqual({ level: 0, round: 0 });
    expect(resumeAt(play(newChild(0, 0), FRIDAY, 5), FRIDAY)).toEqual({ level: 1, round: 2 });
    expect(resumeAt(play(newChild(0, 0), FRIDAY, 9), FRIDAY)).toEqual({ level: 0, round: 0 });
    expect(resumeAt(play(newChild(0, 0), FRIDAY, 5), addDays(FRIDAY, 1))).toEqual({ level: 0, round: 0 });
  });
});

describe('boards', () => {
  it('puts this week first on a tie and always shows it', () => {
    const child = { ...newChild(0, 0), stars: { [week]: 5, [week - 1]: 5, [week - 2]: 9 } };
    expect(weekRows(child, FRIDAY).map(r => [r.stars, r.me])).toEqual([[9, false], [5, true], [5, false]]);
    expect(weekRows(newChild(0, 0), FRIDAY)).toMatchObject([{ me: true, stars: 0 }]);
  });
  it('ranks the children who share the phone', () => {
    const family = { ...newFamily(), children: [play(newChild(0, 0), FRIDAY, 1), play(newChild(1, 1), FRIDAY, 4)], who: 0 };
    expect(homeRows(family, FRIDAY).map(r => [r.c, r.me])).toEqual([[1, false], [0, true]]);
  });
});

describe('saving', () => {
  it('reads back exactly what was saved', () => {
    const family = { children: [play(newChild(4, 0), FRIDAY, 4), newChild(1, 2)], who: 1, sound: false };
    expect(readFamily(JSON.stringify(family))).toEqual(family);
    expect(doneToday(family.children[0], FRIDAY)).toEqual([0, 1, 2, 3]);
  });
  it('opens with whatever is still good when a save is damaged', () => {
    expect(readFamily(null)).toEqual(newFamily());
    expect(readFamily('{"children":[')).toEqual(newFamily());
    expect(readFamily('[]')).toEqual(newFamily());
    const odd = readFamily(JSON.stringify({ who: 9, children: [{ c: 99, m: 0 }, { c: 2, m: 3, stars: { a: 1, 2956: 'x', 2957: 4 }, done: [1, 1, 44, 'z'], solved: 'no' }, { c: 2, m: 3 }, null] }));
    expect(odd).toEqual({ who: 0, sound: true, children: [{ c: 2, m: 3, stars: { 2957: 4 }, day: '', done: [1], solved: [0, 0, 0] }] });
  });
});
