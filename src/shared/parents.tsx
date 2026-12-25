/** The only screen with words, behind a sum that young children cannot do yet. */
import { useContext, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type TextStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { badge, LOCK, type Edge } from './art';
import { doneToday, MAX_CHILDREN, PUZZLES, starsIn, type Family } from './progress';
import { weekOf } from './random';
import { sound } from './sound';
import { Art, LookContext, square, useScale } from './stage';

const TITLE = 'ReemKufi_600SemiBold', BODY = 'Figtree_400Regular', BOLD = 'Figtree_700Bold';
const RED = '#a81f2b';

type Props = { family: Family; date: Date; edge: Edge; onSound(on: boolean): void; onErase(who: number): void; onEraseAll(): void; onAdd(): void; onBack(): void };

const newSum = () => [6 + Math.floor(Math.random() * 4), 6 + Math.floor(Math.random() * 4)] as const;

export function Parents(props: Props) {
  const [open, setOpen] = useState(false);
  return open ? <Inside {...props} /> : <Gate onOpen={() => setOpen(true)} onBack={props.onBack} />;
}

function Gate({ onOpen, onBack }: { onOpen(): void; onBack(): void }) {
  const look = useContext(LookContext), insets = useSafeAreaInsets();
  const [sum, setSum] = useState(newSum), [typed, setTyped] = useState(''), [missed, setMissed] = useState(false);
  const press = (key: string) => {
    sound('tap');
    setMissed(false);
    const now = key === 'x' ? typed.slice(0, -1) : typed + key;
    // Both numbers are 6 to 9, so the answer always has two digits
    if (now.length < 2) return setTyped(now);
    if (+now === sum[0] * sum[1]) return onOpen();
    setSum(newSum()); setTyped(''); setMissed(true);
  };
  const text: TextStyle = { color: look.ink, fontFamily: TITLE };
  return (
    <ScrollView style={{ backgroundColor: look.ground }} contentContainerStyle={[styles.gate, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}>
      <View style={styles.gateBack}><Back colour={look.ink} onPress={onBack} /></View>
      <Svg width={52} height={52} viewBox="-12 -14 24 28"><Path fill={look.ink} fillRule="evenodd" d={LOCK} /></Svg>
      <Text style={[text, styles.h1]} accessibilityRole="header">For parents</Text>
      <Text style={[styles.body, { color: look.ink }]} accessibilityLiveRegion="polite">{missed ? 'Not quite. Here is a new one.' : 'Type the answer to go in.'}</Text>
      <View style={styles.sum}>
        <Text style={[text, styles.sumText]} testID="sum">{sum[0]} × {sum[1]} =</Text>
        {[0, 1].map(i => <View key={i} style={[styles.digit, { borderColor: look.ink }]}><Text style={[text, styles.digitText]}>{typed[i] ?? ''}</Text></View>)}
      </View>
      <View style={styles.keys}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'x'].map((key, i) => key ? (
          <Pressable key={key} accessibilityRole="button" accessibilityLabel={key === 'x' ? 'Delete' : key} onPress={() => press(key)}
            style={({ pressed }) => [styles.key, pressed && styles.keyDown]}>
            {key === 'x' ? <Svg width={28} height={28} viewBox="0 0 28 28"><Path fill="none" stroke={look.ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" d="M10 6H24V22H10L3 14ZM13 11L19 17M19 11L13 17" /></Svg>
              : <Text style={[text, styles.keyText]}>{key}</Text>}
          </Pressable>
        ) : <View key={i} style={styles.gap} />)}
      </View>
    </ScrollView>
  );
}

function Back({ colour, onPress }: { colour: string; onPress(): void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={onPress} style={styles.back}>
      <Svg width={26} height={26} viewBox="0 0 26 26"><Path fill="none" stroke={colour} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" d="M22 13H5M12 5L4 13L12 21" /></Svg>
    </Pressable>
  );
}

function Button({ title, label, onPress, kind = 'line', wide }: { title: string; label?: string; onPress(): void; kind?: 'line' | 'full' | 'red'; wide?: boolean }) {
  const { ink, onInk } = useContext(LookContext);
  const fill = kind === 'red' ? RED : kind === 'full' ? ink : 'transparent';
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label ?? title} onPress={() => { sound('tap'); onPress(); }}
      style={({ pressed }) => [styles.button, wide && styles.wide, { backgroundColor: fill, borderColor: kind === 'red' ? RED : ink, opacity: pressed ? 0.7 : 1 }]}>
      <Text style={[styles.bold, { color: kind === 'line' ? ink : kind === 'red' ? '#fff' : onInk }]}>{title}</Text>
    </Pressable>
  );
}

function Inside({ family, date, edge, onSound, onErase, onEraseAll, onAdd, onBack }: Props) {
  const look = useContext(LookContext), insets = useSafeAreaInsets(), k = useScale();
  const [asking, setAsking] = useState<number | 'all' | null>(null), [reading, setReading] = useState(false);
  const ink = { color: look.ink }, week = weekOf(date);
  const h2 = (t: string) => <Text style={[styles.h2, ink]} accessibilityRole="header">{t}</Text>;
  const p = (t: ReactNode) => <Text style={[styles.body, ink]}>{t}</Text>;
  const sure = (question: string, yes: () => void) => (
    <View style={styles.sure} accessibilityLiveRegion="assertive">
      <Text style={[styles.body, ink]}><Text style={styles.bold}>{question}</Text> This cannot be undone.</Text>
      <View style={styles.two}>
        <Button title="Erase" kind="red" wide onPress={() => { setAsking(null); yes(); }} />
        <Button title="Keep" wide onPress={() => setAsking(null)} />
      </View>
    </View>
  );
  return (
    <View style={styles.inside}>
      <View style={[styles.bar, { backgroundColor: look.btnInk, paddingTop: insets.top + 10 }]}>
        <Back colour="#fff" onPress={onBack} />
        <Text style={styles.barTitle} accessibilityRole="header">For parents</Text>
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}>
        <View style={[styles.section, styles.sounds, { backgroundColor: look.ground }]}>
          <View style={styles.grow}>{h2('Sounds')}{p('Water, wind and small natural sounds. There is no music.')}</View>
          <Pressable accessibilityRole="switch" accessibilityLabel="Sounds" accessibilityState={{ checked: family.sound }} onPress={() => onSound(!family.sound)}
            style={[styles.switch, { borderColor: look.ink, backgroundColor: family.sound ? look.ink : '#fff' }]}>
            <View style={[styles.knob, family.sound ? styles.knobOn : { backgroundColor: look.ink, opacity: 0.55 }]} />
          </Pressable>
        </View>
        <View style={styles.section}>
          {h2('Children on this phone')}
          {family.children.map((child, i) => (
            <View key={`${child.c}-${child.m}`} style={styles.child}>
              <View style={styles.childRow}>
                <View style={{ width: 54, height: 54, transform: [{ scale: 54 / (60 * k) }], alignItems: 'center', justifyContent: 'center' }}><Art xml={badge(child.c, child.m, 28, edge)} box={square(30)} /></View>
                <View style={styles.grow}>
                  <Text style={[styles.bold, ink]}>{starsIn(child, week)} stars this week</Text>
                  {p(`${doneToday(child, date).length} of ${PUZZLES} puzzles today`)}
                </View>
                <Button title="Erase" label={`Erase child ${i + 1}`} onPress={() => setAsking(i)} />
              </View>
              {asking === i ? sure('Erase this badge and all its stars?', () => onErase(i)) : null}
            </View>
          ))}
          {!family.children.length ? p('No children yet.') : null}
          {family.children.length < MAX_CHILDREN ? <View style={styles.space}><Button title="Add a child" kind="full" onPress={onAdd} /></View> : p('This phone has four children, which is the most it can hold.')}
        </View>
        <View style={styles.section}>
          {h2('Privacy')}
          {p('Badges and stars stay on this phone. There are no accounts, ads or tracking.')}
          <View style={styles.space}><Button title={reading ? 'Close the privacy policy' : 'Read the privacy policy'} onPress={() => setReading(!reading)} /></View>
          {reading ? [
            'The app keeps each child’s badge, stars and finished puzzles on this phone only. We never receive them.',
            'It does not ask for a name, age, photo, location or contact.',
            'It works without the internet and sends nothing.',
            'Erase a child here, or remove the app, and that data is deleted from the phone.',
          ].map(t => <View key={t} style={styles.bullet}><Text style={[styles.body, ink]}>•</Text><View style={styles.grow}>{p(t)}</View></View>) : null}
        </View>
        <View style={[styles.section, styles.last]}>
          {h2('Start again')}
          {p('Erases every badge and all stars.')}
          {asking === 'all' ? sure('Erase every child?', onEraseAll) : <View style={styles.space}><Button title="Erase everything" onPress={() => setAsking('all')} /></View>}
        </View>
      </ScrollView>
    </View>
  );
}

const RULE = '#d5dadb';
const styles = StyleSheet.create({
  gate: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  gateBack: { alignSelf: 'flex-start', marginLeft: 10 },
  h1: { fontSize: 27 },
  h2: { fontFamily: TITLE, fontSize: 22 },
  body: { fontFamily: BODY, fontSize: 16, lineHeight: 23, marginTop: 4 },
  bold: { fontFamily: BOLD, fontSize: 16 },
  sum: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sumText: { fontSize: 38, marginRight: 4 },
  digit: { width: 46, height: 60, borderWidth: 3, borderRadius: 13, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  digitText: { fontSize: 32 },
  keys: { flexDirection: 'row', flexWrap: 'wrap', width: 228, gap: 10, marginTop: 4 },
  key: { width: 69, height: 60, borderRadius: 18, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', borderBottomWidth: 4, borderBottomColor: '#00000033' },
  keyDown: { transform: [{ translateY: 3 }], borderBottomWidth: 1 },
  keyText: { fontSize: 26 },
  gap: { width: 69, height: 60 },
  back: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  inside: { flex: 1, backgroundColor: '#fff' },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingBottom: 10 },
  barTitle: { fontFamily: TITLE, fontSize: 24, color: '#fff' },
  section: { padding: 18, borderBottomWidth: 1, borderBottomColor: RULE },
  last: { borderBottomWidth: 0 },
  sounds: { flexDirection: 'row', alignItems: 'center', gap: 16, borderBottomWidth: 0 },
  grow: { flex: 1 },
  switch: { width: 68, height: 40, borderRadius: 20, borderWidth: 2, padding: 4 },
  knob: { width: 28, height: 28, borderRadius: 14 },
  knobOn: { backgroundColor: '#fff', transform: [{ translateX: 28 }] },
  child: { paddingVertical: 10, borderTopWidth: 1, borderTopColor: RULE, marginTop: 8 },
  childRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sure: { marginTop: 10 },
  two: { flexDirection: 'row', gap: 10, marginTop: 10 },
  button: { minHeight: 48, paddingHorizontal: 18, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  wide: { flex: 1 },
  space: { marginTop: 12 },
  bullet: { flexDirection: 'row', gap: 10, marginTop: 6 },
});
