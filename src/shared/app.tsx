/** One whole app: the four screens, what is saved on the phone, and moving between them. */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, Platform, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type { Look } from './art';
import { Board, type BoardConfig } from './board';
import { Parents } from './parents';
import { following, Play, type PlayConfig } from './play';
import { Maker, Players, type PlayersConfig } from './players';
import { MAX_CHILDREN, newChild, newFamily, readFamily, resumeAt, type Child, type Family } from './progress';
import { stamp } from './random';
import { setSound, startSound, type Mix } from './sound';
import { LookContext, Scene, Stage } from './stage';

export type AppConfig = {
  /** Where this app saves its data. Never change it after release. */
  saveKey: string;
  look: Look; mix: Mix; scene: string;
  play: PlayConfig; board: BoardConfig; players: PlayersConfig;
};
type View4 = 'players' | 'maker' | 'play' | 'board' | 'parents';

export function GameApp({ config, onReady }: { config: AppConfig; onReady?: () => void }) {
  const [family, setFamily] = useState<Family | null>(null);
  const ready = useRef(onReady);
  useEffect(() => {
    AsyncStorage.getItem(config.saveKey).then(readFamily, newFamily).then(f => { setFamily(f); ready.current?.(); });
  }, [config]);
  return (
    <GestureHandlerRootView style={styles.fill}>
      <SafeAreaProvider>
        <LookContext value={config.look}>
          <View style={[styles.fill, { backgroundColor: config.look.ground }]}>
            {family ? <Stage><Screens config={config} start={family} /></Stage> : null}
          </View>
        </LookContext>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function Screens({ config, start }: { config: AppConfig; start: Family }) {
  const [family, setFamily] = useState(start);
  const [view, setView] = useState<View4>(start.children.length ? 'players' : 'maker');
  const [date, setDate] = useState(() => new Date());
  const [at, setAt] = useState({ level: 0, round: 0, run: 0 });
  const child: Child | undefined = family.children[family.who];

  const change = useCallback((next: Family) => {
    setFamily(next);
    // If the phone's storage is full the child can still play; only the saving is lost
    AsyncStorage.setItem(config.saveKey, JSON.stringify(next)).catch(() => {});
  }, [config]);

  useEffect(() => startSound(config.mix, start.sound), [config, start]);
  // A new day may have begun while the app was in the background
  useEffect(() => {
    const watch = AppState.addEventListener('change', state => {
      if (state === 'active') setDate(d => { const now = new Date(); return stamp(now) === stamp(d) ? d : now; });
    });
    return () => watch.remove();
  }, []);

  const today = () => { const now = new Date(); if (stamp(now) !== stamp(date)) setDate(now); return stamp(now) === stamp(date) ? date : now; };
  const open = (who: Child) => { const place = resumeAt(who, today()); setAt(a => ({ ...place, run: a.run + 1 })); setView('play'); };
  const back = (): boolean => {
    if (view === 'board') setView('play');
    else if (view === 'play' || view === 'parents' || (view === 'maker' && family.children.length)) setView(family.children.length ? 'players' : 'maker');
    else return false;
    return true;
  };
  const backNow = useRef(back);
  useEffect(() => { backNow.current = back; });
  // The phone's own Back button. On the first screen it leaves the app, as usual
  useEffect(() => { if (Platform.OS !== 'android') return; const b = BackHandler.addEventListener('hardwareBackPress', () => backNow.current()); return () => b.remove(); }, []);

  const erase = (gone: number) => {
    const children = family.children.filter((_, i) => i !== gone);
    change({ ...family, children, who: Math.max(0, family.who - (gone < family.who || family.who >= children.length ? 1 : 0)) });
  };

  if (view === 'parents') {
    return (
      <Parents family={family} date={date} edge={config.play.edge} onBack={back} onErase={erase}
        onSound={on => { setSound(on); change({ ...family, sound: on }); }}
        onEraseAll={() => change({ ...family, children: [], who: 0 })}
        onAdd={() => setView('maker')} />
    );
  }
  if (view === 'maker' || !child) {
    return (
      <Maker config={config.players} taken={family.children} onBack={family.children.length ? () => setView('players') : undefined}
        onMake={(c, m) => { if (family.children.length < MAX_CHILDREN) change({ ...family, children: [...family.children, newChild(c, m)], who: family.children.length }); setView('players'); }} />
    );
  }
  if (view === 'players') {
    return (
      <Players config={config.players} family={family} onAdd={() => setView('maker')} onParents={() => setView('parents')}
        onPick={who => { change({ ...family, who }); open(family.children[who]); }} />
    );
  }
  if (view === 'board') return <Board config={config.board} family={family} date={date} onBack={() => open(child)} onPlayers={() => setView('players')} />;
  return (
    <>
      <Scene xml={config.scene} />
      <Play key={at.run} config={config.play} child={child} date={date} level={at.level} round={at.round}
        onWon={won => change({ ...family, children: family.children.map((p, i) => (i === family.who ? won : p)) })}
        onNext={() => {
          const now = today();
          setAt(a => ({ ...(stamp(now) === stamp(date) ? following(a.level, a.round) : { level: 0, round: 0 }), run: a.run + 1 }));
        }}
        onRestart={() => setAt(a => ({ ...a, run: a.run + 1 }))}
        onBoard={() => setView('board')} onPlayers={() => setView('players')} />
    </>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
