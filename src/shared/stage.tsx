/**
 * The drawing surface. Every screen is laid out on a 400 by 760 board that always fits inside the
 * safe part of the phone; scenery is drawn far outside it, so any screen shape is filled.
 */
import { createContext, memo, useContext, useMemo, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { paint, type Look } from './art';
import { sound } from './sound';

/** x, y, width and height on the board. */
export type Box = readonly [number, number, number, number];
export const square = (r: number): Box => [-r, -r, r * 2, r * 2];

type Size = { k: number; view: Box };
const SizeContext = createContext<Size>({ k: 1, view: [0, 0, 400, 760] });
/** The board position of the enclosing view's top left corner. */
const OriginContext = createContext<readonly [number, number]>([0, 0]);
export const LookContext = createContext<Look>(null as unknown as Look);
export const useScale = () => useContext(SizeContext).k;

export function Stage({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [full, setFull] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    setFull(f => (f.w === w && f.h === h ? f : { w, h }));
  };
  const size = useMemo<Size>(() => {
    const { w, h } = full, tall = h - insets.top - insets.bottom, k = Math.min(w / 400, tall / 760) || 1;
    return { k, view: [200 - w / k / 2, 380 - (insets.top + tall / 2) / k, w / k, h / k] };
  }, [full, insets.top, insets.bottom]);
  return (
    <View style={StyleSheet.absoluteFill} onLayout={onLayout}>
      {full.w > 0 && (
        <SizeContext value={size}>
          <OriginContext value={[size.view[0], size.view[1]]}>{children}</OriginContext>
        </SizeContext>
      )}
    </View>
  );
}

/** A drawing that fills its box. */
export const Art = memo(function Art({ xml, box }: { xml: string; box: Box }) {
  const k = useScale(), look = useContext(LookContext);
  const [x, y, w, h] = box;
  const full = useMemo(() => `<svg viewBox="${x} ${y} ${w} ${h}">${paint(xml, look)}</svg>`, [xml, look, x, y, w, h]);
  return <SvgXml xml={full} width={w * k} height={h * k} />;
});

/** A still drawing over the whole screen. It never takes touches. */
export const Scene = memo(function Scene({ xml }: { xml: string }) {
  const { view } = useContext(SizeContext);
  return <View style={[StyleSheet.absoluteFill, styles.still]} aria-hidden><Art xml={xml} box={view} /></View>;
});

// ---------- things that move ----------
export type Pose = { x: SharedValue<number>; y: SharedValue<number>; s: SharedValue<number>; r: SharedValue<number>; o: SharedValue<number>; z: SharedValue<number> };
type Goal = Partial<Record<'x' | 'y' | 's' | 'r' | 'o', number>>;

export function usePose(x: number, y: number, s = 1, r = 0, o = 1): Pose {
  const pose = { x: useSharedValue(x), y: useSharedValue(y), s: useSharedValue(s), r: useSharedValue(r), o: useSharedValue(o), z: useSharedValue(0) };
  // The shared values never change, so neither should the object that holds them
  return useState(pose)[0];
}

let calm = false;
AccessibilityInfo.isReduceMotionEnabled().then(v => { calm = v; }, () => {});
AccessibilityInfo.addEventListener('reduceMotionChanged', v => { calm = v; });
export const wait = (ms: number) => new Promise<void>(done => setTimeout(done, ms));
/** With "remove animations" on, Reanimated jumps to the end, so there is little to wait for. */
export const pause = (ms: number) => wait(calm ? Math.min(ms, 120) : ms);

export function glide(pose: Pose, to: Goal, ms = 260): Promise<void> {
  for (const key of ['x', 'y', 's', 'r', 'o'] as const) {
    const v = to[key];
    if (v !== undefined) pose[key].set(withTiming(v, { duration: ms, easing: Easing.inOut(Easing.quad) }));
  }
  return pause(ms + 20);
}
export async function shake(pose: Pose) {
  const x = pose.x.get();
  for (const d of [6, -5, 4, -3, 0]) await glide(pose, { x: x + d }, 55);
}

type SpriteProps = {
  /** Where it moves, or a fixed place on the board. */
  pose?: Pose;
  at?: readonly [number, number];
  /** What it covers, measured from its own middle. */
  box: Box;
  xml?: string;
  label?: string;
  onPress?: () => void;
  selected?: boolean;
  /** Plays the soft tap. Off where the action has a sound of its own. */
  quiet?: boolean;
  /** Lets touches reach what is inside. */
  open?: boolean;
  children?: ReactNode;
};

/** One thing on the board: a button, a piece, the cart. */
export function Sprite({ pose, at = [0, 0], box, xml, label, onPress, selected, quiet, open, children }: SpriteProps) {
  const k = useScale(), [ox, oy] = useContext(OriginContext);
  const [x, y, w, h] = box;
  const moving = useAnimatedStyle(() => pose ? {
    opacity: pose.o.value,
    zIndex: pose.z.value,
    transform: [{ translateX: pose.x.value * k }, { translateY: pose.y.value * k }, { rotate: `${pose.r.value}deg` }, { scale: pose.s.value }],
  } : { transform: [{ translateX: at[0] * k }, { translateY: at[1] * k }] }, [pose, k, at[0], at[1]]);
  return (
    <Animated.View
      style={[
        styles.sprite,
        { left: (x - ox) * k, top: (y - oy) * k, width: w * k, height: h * k, transformOrigin: [-x * k, -y * k, 0], pointerEvents: onPress || open ? 'box-none' : 'none' },
        moving,
      ]}
    >
      {xml ? <View style={styles.still}><Art xml={xml} box={box} /></View> : null}
      <OriginContext value={[x, y]}>{children}</OriginContext>
      {onPress ? (
        <Pressable
          style={StyleSheet.absoluteFill}
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityState={selected === undefined ? undefined : { selected }}
          onPress={() => { if (!quiet) sound('tap'); onPress(); }}
        />
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sprite: { position: 'absolute' },
  still: { pointerEvents: 'none' },
});
