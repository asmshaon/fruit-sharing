/** Water, wind and small natural sounds. There is no music in these apps. Made by tools/sounds.mjs. */
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { AppState } from 'react-native';

const FILES = {
  water: require('../../assets/sounds/water.ogg'), wind: require('../../assets/sounds/wind.ogg'),
  tap: require('../../assets/sounds/tap.ogg'), stone: require('../../assets/sounds/stone.ogg'), wrong: require('../../assets/sounds/wrong.ogg'),
  basket: require('../../assets/sounds/basket.ogg'), leaf: require('../../assets/sounds/leaf.ogg'),
  cart: require('../../assets/sounds/cart.ogg'), splash: require('../../assets/sounds/splash.ogg'),
};
export type SoundName = keyof typeof FILES;
/** How loud water and wind are behind each app. */
export type Mix = { water: number; wind: number };

const players: Partial<Record<SoundName, AudioPlayer>> = {};
let on = true, started = false, active = true, mix: Mix = { water: 0, wind: 0 };

// A sound that fails to load or play must never stop the game
const safely = (fn: () => void) => { try { fn(); } catch { /* stay quiet */ } };
function player(name: SoundName) {
  return (players[name] ??= createAudioPlayer(FILES[name]));
}
function background() {
  for (const name of ['water', 'wind'] as const) safely(() => {
    if (!mix[name]) return;
    const p = player(name);
    p.loop = true;
    p.volume = mix[name];
    if (on && active) p.play(); else p.pause();
  });
}

export function startSound(volumes: Mix, enabled: boolean): () => void {
  mix = volumes; on = enabled; started = true;
  setAudioModeAsync({ playsInSilentMode: false, shouldPlayInBackground: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
  background();
  const watch = AppState.addEventListener('change', state => { active = state === 'active'; background(); });
  return () => { watch.remove(); started = false; for (const p of Object.values(players)) safely(() => p.pause()); };
}
export function setSound(enabled: boolean) {
  on = enabled;
  if (started) background();
}
export function sound(name: SoundName, volume = 1) {
  if (!on || !started) return;
  safely(() => {
    const p = player(name);
    p.volume = volume;
    p.seekTo(0).catch(() => {});
    p.play();
  });
}
