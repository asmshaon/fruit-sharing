/** The game around each puzzle: the sun's path through the day, the buttons, the stars and the glowing dot that teaches. */
import { useContext, useEffect, useMemo, useRef, useState, type ComponentType, type Ref } from 'react';
import { StyleSheet, View } from 'react-native';
import { useDerivedValue, useSharedValue, withTiming, Easing } from 'react-native-reanimated';
import { badge, button, icons, star, sunArt, type Edge } from './art';
import { doneToday, PUZZLES, record, ROUNDS, type Child } from './progress';
import { sound } from './sound';
import { glide, LookContext, pause, Scene, Sprite, square, usePose, wait, type Pose } from './stage';

/** The glowing dot goes through these places, tapping or dragging. */
export type Stop = readonly [x: number, y: number, act?: 'tap' | 'drag'];
export type PuzzleHandle = {
  /** Shows the next good move, or nothing if there is none to show. */
  hint(): Stop[];
  /** What happens when the puzzle is solved, before the stars. */
  finish(): Promise<void>;
};
export type PuzzleProps = {
  date: Date; level: number; round: number;
  /** Solved: nothing can be moved any more. */
  done: boolean;
  onSolved(): void;
  ref: Ref<PuzzleHandle>;
};
export type PlayConfig = { edge: Edge; Puzzle: ComponentType<PuzzleProps>; cheer: readonly string[]; solvedAt: readonly [number, number] };

const arc = (t: number) => {
  'worklet';
  return { x: 200 - 110 * Math.cos(Math.PI * t), y: 120 - 74 * Math.sin(Math.PI * t) };
};
const FACE = square(30);

type Props = {
  config: PlayConfig; child: Child; date: Date; level: number; round: number;
  onWon(child: Child): void; onNext(): void; onRestart(): void; onBoard(): void; onPlayers(): void;
};

/** One puzzle. Give it a new key for each puzzle, so everything starts fresh. */
export function Play({ config, child, date, level, round, onWon, onNext, onRestart, onBoard, onPlayers }: Props) {
  const step = level * ROUNDS + round, last = step === PUZZLES - 1;
  const puzzle = useRef<PuzzleHandle>(null), alive = useRef(true), hintRun = useRef(0);
  const [phase, setPhase] = useState<'play' | 'done' | 'stars' | 'next'>('play');
  const [earned, setEarned] = useState(0);
  const [reached, setReached] = useState(step);
  const [dot, setDot] = useState<{ id: number; stops: Stop[] } | null>(null);
  const [helpFirst] = useState(() => child.solved[level] === 0);

  const t = useSharedValue(step / PUZZLES), one = useSharedValue(1), none = useSharedValue(0);
  const sunX = useDerivedValue(() => arc(t.value).x), sunY = useDerivedValue(() => arc(t.value).y);
  const [sun] = useState<Pose>({ x: sunX, y: sunY, s: one, r: none, o: one, z: none });

  const path = useMemo(() => Array.from({ length: PUZZLES + 1 }, (_, i) => {
    const p = arc(i / PUZZLES), dim = i <= reached ? 1 : 0.42;
    return i % ROUNDS ? `<circle cx="${p.x}" cy="${p.y}" r="2.6" fill="var(--arc)" opacity="${dim}"/>`
      : `<polygon points="${star(p.x, p.y, 6.5)}" fill="var(--arc)" opacity="${dim}"/>`;
  }).join(''), [reached]);

  const help = () => {
    const stops = puzzle.current?.hint() ?? [];
    if (stops.length) setDot({ id: ++hintRun.current, stops });
  };
  const stopHelp = () => { hintRun.current++; setDot(null); };
  const helpNow = useRef(help);
  useEffect(() => { helpNow.current = help; });
  useEffect(() => {
    alive.current = true;
    // The first time at each level, show how it works without being asked
    const timer = helpFirst ? setTimeout(() => { if (!hintRun.current) helpNow.current(); }, 1100) : undefined;
    return () => { alive.current = false; clearTimeout(timer); };
  }, [helpFirst]);

  const solved = async () => {
    stopHelp();
    setPhase('done');
    const result = record(child, date, level, round);
    onWon(result.child);
    await puzzle.current?.finish();
    if (!alive.current) return;
    sound('splash');
    setEarned(result.earned);
    setPhase('stars');
    t.set(withTiming((step + 1) / PUZZLES, { duration: 900, easing: Easing.inOut(Easing.quad) }));
    await pause(920);
    if (!alive.current) return;
    setReached(step + 1);
    await pause(result.earned * 220);
    if (alive.current) setPhase('next');
  };

  return (
    <View style={[StyleSheet.absoluteFill, styles.through]} onTouchStart={stopHelp} onPointerDown={stopHelp}>
      <Scene xml={path} />
      <Sprite pose={sun} box={square(46)} xml={sunArt} />
      <Sprite at={[36, 46]} box={FACE} xml={button(22, icons.again)} label="Start this puzzle again" onPress={onRestart} />
      <Sprite at={[364, 46]} box={FACE} xml={button(22, icons.help)} label="Show me how" onPress={() => { if (phase === 'play') setTimeout(help, 0); }} />
      <Sprite at={[36, 104]} box={FACE} xml={button(22, badge(child.c, child.m, 21, config.edge))} label="Change child" onPress={onPlayers} />
      <Sprite at={[364, 104]} box={FACE} xml={button(22, icons.podium)} label="Leader board" onPress={onBoard} />
      <config.Puzzle ref={puzzle} date={date} level={level} round={round} done={phase !== 'play'} onSolved={solved} />
      {phase === 'stars' || phase === 'next' ? <Burst at={config.solvedAt} colours={config.cheer} /> : null}
      {phase === 'stars' || phase === 'next' ? Array.from({ length: earned }, (_, i) => (
        <Pop key={i} at={[200 + (i - (earned - 1) / 2) * 56, 566]} delay={920 + i * 220} box={square(28)}
          xml={`<polygon points="${star(0, 3, 24)}" fill="#c97a0c"/><polygon points="${star(0, 0, 24)}" fill="#fff"/><polygon points="${star(0, 0, 19)}" fill="#ffb92e"/>`} />
      )) : null}
      {phase === 'next' ? (
        <Pop at={[200, 640]} box={square(50)} label={last ? 'See the leader board' : 'Next puzzle'} onPress={last ? onBoard : onNext}
          xml={button(42, last ? `<g transform="scale(1.9)">${icons.podium}</g>` : icons.next)} />
      ) : null}
      {dot ? <Dot key={dot.id} stops={dot.stops} onEnd={() => setDot(d => (d?.id === dot.id ? null : d))} /> : null}
    </View>
  );
}

/** Which puzzle comes after this one. */
export const following = (level: number, round: number) => (round === ROUNDS - 1 ? { level: level + 1, round: 0 } : { level, round: round + 1 });
export const allDone = (child: Child, date: Date) => doneToday(child, date).length === PUZZLES;

/** Grows into place when it appears. */
export function Pop({ at, delay = 0, ...rest }: { at: readonly [number, number]; delay?: number } & Omit<Parameters<typeof Sprite>[0], 'pose' | 'at'>) {
  const pose = usePose(at[0], at[1], 0.1, 0, delay ? 0 : 1);
  useEffect(() => {
    let on = true;
    pause(delay).then(() => { if (on) glide(pose, { s: 1, o: 1 }, 220); });
    return () => { on = false; };
  }, [pose, delay]);
  return <Sprite pose={pose} {...rest} />;
}

/** The glowing dot shows what to do, so the game needs no words and no drawn hand. */
function Dot({ stops, onEnd }: { stops: Stop[]; onEnd(): void }) {
  const look = useContext(LookContext);
  const pose = usePose(stops[0][0], stops[0][1]);
  const end = useRef(onEnd);
  useEffect(() => { end.current = onEnd; });
  useEffect(() => {
    let on = true;
    (async () => {
      for (const [x, y, act] of stops) {
        const ms = act === 'drag' ? 900 : 520;
        glide(pose, { x, y }, ms);
        await wait(ms);
        if (!on) return;
        if (act === 'tap') { glide(pose, { s: 0.7 }, 130); await wait(140); glide(pose, { s: 1 }, 160); await wait(160); }
        await wait(200);
        if (!on) return;
      }
      end.current();
    })();
    return () => { on = false; };
  }, [pose, stops]);
  return <Sprite pose={pose} box={square(36)} xml={`<circle r="34" fill="url(#glow)"/><circle r="9" fill="#fff" stroke="${look.btnInk}" stroke-width="2.5"/>`} />;
}

const BITS = Array.from({ length: 18 }, (_, i) => i);
function Burst({ at, colours }: { at: readonly [number, number]; colours: readonly string[] }) {
  return BITS.map(i => <Bit key={i} i={i} at={at} colour={colours[i % colours.length]} />);
}
function Bit({ i, at, colour }: { i: number; at: readonly [number, number]; colour: string }) {
  const pose = usePose(at[0], at[1]);
  useEffect(() => {
    const a = (i / BITS.length) * Math.PI * 2, far = 110 + (i % 3) * 38;
    glide(pose, { x: at[0] + Math.cos(a) * far, y: at[1] + Math.sin(a) * far, r: 90 }, 1000);
    const fade = setTimeout(() => glide(pose, { o: 0 }, 400), 600);
    return () => clearTimeout(fade);
  }, [pose, i, at]);
  const r = 9 + (i % 3) * 3;
  return <Sprite pose={pose} box={square(r + 1)} xml={`<polygon points="${star(0, 0, r)}" fill="${colour}"/>`} />;
}

const styles = StyleSheet.create({ through: { pointerEvents: 'box-none' } });
