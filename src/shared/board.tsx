/** The leader board: the child's best weeks, and the children who share this phone. Nothing leaves the phone. */
import { useContext, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { badge, button, goldStar, icons, PAIRS, star, type Edge } from './art';
import { Pop } from './play';
import { doneToday, homeRows, PUZZLES, weekRows, type Family } from './progress';
import { weekday } from './random';
import { LookContext, Scene, Sprite, square } from './stage';

export type BoardConfig = {
  edge: Edge; scene: string;
  /** What each of the first three stands on. */
  podium(x: number, y: number, place: number): string;
  row(me: boolean, height: number): string;
};
/** Second, first and third place: where they stand and how big they are. */
const STANDS = [[1, 78, 276, 32], [0, 200, 232, 40], [2, 322, 320, 32]] as const;
const FONT = 'font-family="ReemKufi_600SemiBold"';

export function Board({ config, family, date, onBack, onPlayers }: { config: BoardConfig; family: Family; date: Date; onBack(): void; onPlayers(): void }) {
  const [tab, setTab] = useState<'weeks' | 'home'>('weeks');
  const { ink } = useContext(LookContext);
  const child = family.children[family.who];
  const rows = useMemo(() => (tab === 'weeks' ? weekRows(child, date) : homeRows(family, date)), [tab, child, family, date]);
  const mine = rows.findIndex(r => r.me), shape: Edge = tab === 'weeks' ? 'page' : config.edge;

  const art = useMemo(() => {
    const text = (x: number, y: number, size: number, value: string | number, extra = '') => `<text ${FONT} x="${x}" y="${y}" font-size="${size}" fill="${ink}" ${extra}>${value}</text>`;
    const today = weekday(date);
    let s = config.scene +
      Array.from({ length: 7 }, (_, i) => {
        const x = 200 + (i - 3) * 23;
        return i === today ? `<polygon points="${star(x, 95, 11)}" fill="var(--sun)"/><circle cx="${x}" cy="95" r="6.5" fill="var(--sun-core)"/>` : `<circle cx="${x}" cy="95" r="4.5" fill="var(--arc)" opacity="${i < today ? 1 : 0.45}"/>`;
      }).join('') +
      '<rect x="118" y="27" width="164" height="47" rx="23.5" fill="var(--btn-edge)"/><rect x="118" y="24" width="164" height="47" rx="23.5" fill="var(--btn)"/>' +
      `<rect x="${tab === 'home' ? 122 : 202}" y="28" width="76" height="39" rx="19.5" fill="var(--btn-ink)"/>`;
    const icon = (on: boolean) => (on ? 'var(--btn)' : 'var(--btn-ink)');
    s += `<g transform="translate(160 47.5)"><path fill="${icon(tab === 'home')}" d="M0 -14L15 -1H10V12H3.5V3H-3.5V12H-10V-1H-15Z"/></g>
      <g transform="translate(240 47.5)"><path fill="${icon(tab === 'weeks')}" fill-rule="evenodd" d="M-9 -11V-14H-5V-11H5V-14H9V-11H10Q14 -11 14 -7V9Q14 13 10 13H-10Q-14 13 -14 9V-7Q-14 -11 -10 -11ZM-10.5 -3V8.5Q-10.5 9.5 -9.5 9.5H9.5Q10.5 9.5 10.5 8.5V-3Z"/><polygon points="${star(0, 3.4, 5.4)}" fill="${icon(tab === 'weeks')}"/></g>`;

    for (const [i, x, y, r] of STANDS) {
      const p = rows[i];
      s += config.podium(x, y, i);
      if (!p) {
        s += `<g fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="8 7" stroke-linecap="round" transform="translate(${x} ${y - r - 6})">${tab === 'weeks' ? `<rect x="${-r * 0.9}" y="${-r * 0.85}" width="${r * 1.8}" height="${r * 1.8}" rx="9"/>` : `<circle r="${r * 0.92}"/>`}</g>
          <rect x="${x - 40}" y="${y + 12}" width="80" height="50" rx="12" fill="#fff6dc" opacity="0.85"/>${text(x, y + 48, 32, i + 1, 'text-anchor="middle" opacity="0.6"')}`;
        continue;
      }
      const w = 22 + String(p.stars).length * 11.2;
      s += `<rect x="${x - 40}" y="${y + 12}" width="80" height="68" rx="12" fill="#fff6dc"/>${text(x, y + 44, 32, i + 1, 'text-anchor="middle"')}${goldStar(x - w / 2 + 8, y + 63.4, 8)}${text(x - w / 2 + 22, y + 70, 20, p.stars)}`;
      if (!p.me) s += `<g transform="translate(${x} ${y - r - 5})">${badge(p.c, p.m, r, shape)}</g>`;
    }
    if (tab === 'weeks') {
      const lead = rows[0].stars || 1;
      for (let j = 0; j < 7; j++) {
        const p = rows[j + 3], y = 444 + j * 46;
        if (!p) { s += `<rect x="18" y="${y - 18}" width="364" height="36" rx="12" fill="#fff" fill-opacity="0.12" stroke="#fff" stroke-opacity="0.5" stroke-width="2.5" stroke-dasharray="7 7"/>`; continue; }
        s += `<g transform="translate(0 ${y})"><g transform="translate(200 0)">${config.row(p.me, 40)}</g>${text(42, 7, 21, j + 4, 'text-anchor="middle"')}
          <g transform="translate(82 0)">${badge(p.c, p.m, 17, shape)}</g><rect x="112" y="-5" width="184" height="10" rx="5" fill="${ink}" opacity="0.14"/>
          <rect x="112" y="-5" width="${(184 * p.stars) / lead}" height="10" rx="5" fill="${PAIRS[p.c][0]}"/>${goldStar(320, 0, 9)}${text(334, 7, 21, p.stars)}</g>`;
      }
    } else {
      // Each row shows today's puzzles: small is Easy, large is Hard
      rows.forEach((p, j) => {
        const done = p.child ? doneToday(p.child, date) : [];
        s += `<g transform="translate(0 ${470 + j * 84})"><g transform="translate(200 0)">${config.row(p.me, 72)}</g><g transform="translate(62 0)">${p.me ? '<circle r="33" fill="#fff"/>' : ''}${badge(p.c, p.m, 26, config.edge)}</g>` +
          Array.from({ length: PUZZLES }, (_, i) => {
            const l = Math.floor(i / 3), x = [118, 200, 292][l] + (i % 3) * [22, 26, 30][l], r = [8, 10.5, 13][l];
            return done.includes(i) ? goldStar(x, 0, r) : `<polygon points="${star(x, 0, r)}" fill="${ink}" opacity="0.18"/>`;
          }).join('') + '</g>';
      });
    }
    return s;
  }, [config, rows, tab, date, ink, shape]);

  const stand = STANDS.find(([i]) => i === mine), me = rows[mine];
  const said = `${tab === 'weeks' ? 'This week is' : 'You are'} in place ${mine + 1} with ${me.stars} stars. ${doneToday(child, date).length} of ${PUZZLES} puzzles done today.`;
  return (
    <>
      <Scene xml={art} />
      <View style={styles.said} accessible accessibilityLabel={said} accessibilityLiveRegion="polite" testID="place" />
      {stand ? (
        <Pop key={tab} at={[stand[1], stand[2] - stand[3] - 5]} box={square(stand[3] + 12)}
          xml={(tab === 'weeks' ? `<rect x="${-stand[3] - 6}" y="${-stand[3] - 7}" width="${stand[3] * 2 + 12}" height="${stand[3] * 2 + 13}" rx="${stand[3] / 2}" fill="#fff"/>` : `<circle r="${stand[3] + 7}" fill="#fff"/>`) + badge(me.c, me.m, stand[3], shape)} />
      ) : null}
      <Sprite at={[36, 46]} box={square(30)} xml={button(22, icons.back)} label="Back to the game" onPress={onBack} />
      <Sprite at={[364, 46]} box={square(30)} xml={button(22, badge(child.c, child.m, 21, config.edge))} label="Change child" onPress={onPlayers} />
      <Sprite at={[160, 47.5]} box={[-40, -24, 80, 48]} label="Children on this phone" selected={tab === 'home'} onPress={() => setTab('home')} />
      <Sprite at={[240, 47.5]} box={[-40, -24, 80, 48]} label="My weeks" selected={tab === 'weeks'} onPress={() => setTab('weeks')} />
    </>
  );
}
const styles = StyleSheet.create({ said: { position: 'absolute', left: 0, right: 0, top: '30%', height: 60, pointerEvents: 'none' } });
