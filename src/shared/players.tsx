/** "Who is playing?", the first screen, and the badge maker. No words and no typing. */
import { useMemo, useState } from 'react';
import { badge, button, COLOUR_NAMES, icons, PAIRS, PATTERN_NAMES, type Edge } from './art';
import { MAX_CHILDREN, type Child, type Family } from './progress';
import { sound } from './sound';
import { glide, Scene, shake, Sprite, square, usePose } from './stage';

export type PlayersConfig = {
  edge: Edge; scene: string;
  /** The building with a place for each child: arches of a bridge, or hanging crates. */
  structure: string;
  spots: readonly (readonly [number, number])[];
  stand(x: number, y: number, place: number, taken: boolean): string;
};

export function Players({ config, family, onPick, onAdd, onParents }: { config: PlayersConfig; family: Family; onPick(who: number): void; onAdd(): void; onParents(): void }) {
  const count = family.children.length;
  const art = useMemo(() => config.scene + config.structure + config.spots.map(([x, y], i) => config.stand(x, y, i, i < count)).join(''), [config, count]);
  return (
    <>
      <Scene xml={art} />
      {family.children.map((p, i) => <Badge key={`${p.c}-${p.m}`} child={p} edge={config.edge} at={config.spots[i]} place={i} current={i === family.who} onPick={() => onPick(i)} />)}
      {count < MAX_CHILDREN ? (
        <Sprite at={config.spots[count]} box={square(50)} label="Add a child" onPress={onAdd}
          xml='<circle r="44" fill="#fff" fill-opacity="0.22" stroke="#fff" stroke-width="4" stroke-dasharray="9 8" stroke-linecap="round"/><path fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" d="M-16 0H16M0 -16V16"/>' />
      ) : null}
      <Sprite at={[364, 46]} box={square(30)} xml={button(22, icons.lock)} label="For parents" onPress={onParents} />
    </>
  );
}

function Badge({ child, edge, at, place, current, onPick }: { child: Child; edge: Edge; at: readonly [number, number]; place: number; current: boolean; onPick(): void }) {
  const pose = usePose(at[0], at[1]);
  return (
    <Sprite pose={pose} box={square(56)} label={`Child ${place + 1}${current ? ', playing now' : ''}`}
      xml={`<circle r="55" fill="${current ? '#fff' : 'transparent'}"/>${badge(child.c, child.m, 47, edge)}`}
      onPress={async () => { await glide(pose, { s: 1.18 }, 170); onPick(); }} />
  );
}

export function Maker({ config, taken, onMake, onBack }: { config: PlayersConfig; taken: readonly Child[]; onMake(c: number, m: number): void; onBack?: () => void }) {
  const used = (c: number, m: number) => taken.some(p => p.c === c && p.m === m);
  const [pick, setPick] = useState(() => {
    let c = 4, m = 0;
    for (let i = 0; used(c, m); i++) { c = (4 + i) % 7; m = i % 6; }
    return { c, m };
  });
  const big = usePose(200, 232);
  const choose = (to: { c: number; m: number }) => { setPick(to); big.s.set(0.9); glide(big, { s: 1 }, 180); };
  return (
    <>
      <Scene xml={config.scene + '<rect x="12" y="368" width="376" height="164" rx="26" fill="var(--btn-edge)"/><rect x="12" y="361" width="376" height="164" rx="26" fill="#fff"/>'} />
      <Sprite pose={big} box={square(94)} xml={`<circle r="92" fill="#fff"/>${badge(pick.c, pick.m, 80, config.edge)}`} />
      {PAIRS.map(([base, dark], i) => (
        <Sprite key={i} at={[200 + (i - 3) * 51, 404]} box={[-25, -30, 50, 60]} label={COLOUR_NAMES[i]} selected={pick.c === i} onPress={() => choose({ ...pick, c: i })}
          xml={`<circle r="20" fill="${dark}"/><circle cy="-1.5" r="18" fill="${base}"/>${pick.c === i ? '<path fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="M-8 0L-2 6L9 -7"/>' : ''}`} />
      ))}
      {PATTERN_NAMES.map((name, i) => (
        <Sprite key={name} at={[200 + (i - 2.5) * 60, 480]} box={[-30, -32, 60, 64]} label={name} selected={pick.m === i} onPress={() => choose({ ...pick, m: i })}
          xml={`${pick.m === i ? '<circle r="30" fill="var(--btn-ink)"/>' : ''}${badge(pick.c, i, 24, config.edge)}`} />
      ))}
      <Sprite at={[200, 612]} box={square(50)} xml={button(42, icons.tick)} label="Use this badge" quiet
        onPress={() => { if (used(pick.c, pick.m)) { sound('wrong'); shake(big); } else { sound('tap'); onMake(pick.c, pick.m); } }} />
      {onBack ? <Sprite at={[36, 46]} box={square(30)} xml={button(22, icons.back)} label="Back" onPress={onBack} /> : null}
    </>
  );
}
