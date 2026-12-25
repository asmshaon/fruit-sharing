// Makes every sound from code, so there are no recordings to license.
// Only natural sounds: water, wind, leaves, stone and wood. No musical notes.
// Run: node tools/sounds.mjs   (writes .ogg files into assets/sounds; needs ffmpeg)
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RATE = 22050, root = join(dirname(fileURLToPath(import.meta.url)), '..');
const WAV = mkdtempSync(join(tmpdir(), 'sounds-')), OGG = join(root, 'assets/sounds');

let seed = 7;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const between = (a, b) => a + rnd() * (b - a);
const make = s => new Float32Array(Math.round(s * RATE));

// Band-pass filter whose centre may move. Loops run it twice, so the end meets the start.
function band(input, centre, q, loop = false) {
  const out = new Float32Array(input.length);
  let low = 0, mid = 0;
  for (let pass = loop ? 0 : 1; pass < 2; pass++) {
    for (let i = 0; i < input.length; i++) {
      const f = 2 * Math.sin(Math.PI * Math.min(centre(i / input.length), RATE / 6) / RATE);
      low += f * mid;
      mid += f * (input[i] - low - mid / q);
      out[i] = mid;
    }
  }
  return out;
}
const noise = n => { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = rnd() * 2 - 1; return a; };

// One bubble: a very short ring that rises in pitch, the way air in water sounds
function bubble(out, at, hz, gain, loop) {
  const decay = 0.13 / hz + 0.0072 / Math.sqrt(hz) * 12, n = Math.round(Math.min(decay * 6, 0.12) * RATE);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    phase += 2 * Math.PI * hz * (1 + t * 9) / RATE;
    const j = at + i, k = loop ? j % out.length : j;
    if (k < out.length) out[k] += Math.sin(phase) * Math.exp(-t / decay) * gain * Math.min(1, i / 20);
  }
}
const add = (out, from, gain = 1, at = 0) => { for (let i = 0; i < from.length && at + i < out.length; i++) out[at + i] += from[i] * gain; return out; };
const shape = (a, f) => { for (let i = 0; i < a.length; i++) a[i] *= f(i / RATE, i / a.length); return a; };
// A hard thing touched: a few quick, uneven rings plus a click of noise
function knock(seconds, rings, click, clickHz) {
  const out = make(seconds);
  for (const [hz, decay, gain] of rings) for (let i = 0; i < out.length; i++) out[i] += Math.sin(2 * Math.PI * hz * i / RATE) * Math.exp(-i / RATE / decay) * gain * Math.min(1, i / 12);
  return add(out, shape(band(noise(out.length), () => clickHz, 1.2), t => Math.exp(-t / 0.012)), click);
}
const turn = (p, times, off = 0) => Math.sin(2 * Math.PI * (p * times + off));

const sounds = {
  water() {
    const out = make(12);
    for (let i = 0; i < 1500; i++) bubble(out, Math.floor(rnd() * out.length), 380 * 2 ** between(0, 2.6), 0.05 * rnd() ** 2 + 0.008, true);
    add(out, shape(band(noise(out.length), p => 900 + 160 * turn(p, 3), 0.8, true), (t, p) => 0.8 + 0.2 * turn(p, 2)), 0.05);
    return add(out, band(noise(out.length), () => 260, 0.8, true), 0.045);
  },
  wind() {
    const n = make(14).length, src = noise(n), out = new Float32Array(n);
    const gust = p => 0.42 + 0.26 * turn(p, 1) + 0.18 * turn(p, 2, 0.3) + 0.1 * turn(p, 5, 0.7);
    add(out, shape(band(src, p => 300 + 260 * gust(p), 1.6, true), (t, p) => gust(p)), 0.5);
    add(out, shape(band(noise(n), p => 1500 + 1100 * gust(p), 0.9, true), (t, p) => gust(p) ** 2), 0.08);
    return out;
  },
  tap: () => knock(0.12, [[420, 0.018, 0.5], [890, 0.01, 0.25]], 0.5, 1500),
  stone: () => knock(0.3, [[175, 0.05, 0.7], [402, 0.025, 0.4], [1130, 0.012, 0.25]], 1.1, 2100),
  wrong: () => add(knock(0.42, [[150, 0.045, 0.5], [318, 0.02, 0.2]], 0.3, 700), knock(0.25, [[128, 0.05, 0.45], [270, 0.02, 0.18]], 0.25, 600), 1, Math.round(0.15 * RATE)),
  basket: () => add(knock(0.32, [[118, 0.05, 0.7], [236, 0.025, 0.3]], 0.35, 800), shape(band(noise(Math.round(0.3 * RATE)), () => 2600, 1), t => Math.exp(-t / 0.06)), 0.16),
  leaf: () => shape(band(noise(Math.round(0.26 * RATE)), p => 3300 - 900 * p, 1.1), (t, p) => Math.sin(Math.PI * p) * (0.35 + 0.65 * Math.abs(Math.sin(t * 95)))),
  cart() {
    const out = shape(band(noise(Math.round(2.3 * RATE)), () => 130, 1.4), (t, p) => Math.min(1, p * 8, (1 - p) * 6));
    for (let t = 0.12; t < 2.1; t += between(0.09, 0.17)) add(out, knock(0.1, [[between(150, 230), 0.02, 0.4]], 0.35, 900), between(0.25, 0.6), Math.round(t * RATE));
    return out;
  },
  // Solved: a small splash, falling drops and a breath of wind
  splash() {
    const out = make(1.9);
    add(out, shape(band(noise(out.length), p => 2300 - 1500 * p, 0.8), t => Math.min(1, t * 60) * Math.exp(-t / 0.2)), 0.5);
    for (let i = 0; i < 70; i++) { const t = rnd() ** 2 * 1.5; bubble(out, Math.floor(t * RATE), 500 * 2 ** between(0, 2), 0.2 * (1 - t / 1.7)); }
    return add(out, shape(band(noise(out.length), p => 420 + 500 * Math.sin(Math.PI * p), 1.5), (t, p) => Math.sin(Math.PI * p) ** 2), 0.22);
  }
};
const PEAK = { water: 0.5, wind: 0.5, tap: 0.4, stone: 0.7, wrong: 0.5, basket: 0.65, leaf: 0.4, cart: 0.5, splash: 0.7 };

mkdirSync(OGG, { recursive: true });
for (const [name, build] of Object.entries(sounds)) {
  const a = build(), loop = name === 'water' || name === 'wind';
  if (!loop) shape(a, (t, p) => Math.min(1, (1 - p) * 12));
  const top = a.reduce((m, v) => Math.max(m, Math.abs(v)), 0), gain = PEAK[name] / top;
  const pcm = Buffer.alloc(44 + a.length * 2);
  pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + a.length * 2, 4); pcm.write('WAVEfmt ', 8);
  pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(RATE, 24);
  pcm.writeUInt32LE(RATE * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write('data', 36); pcm.writeUInt32LE(a.length * 2, 40);
  let sq = 0, zero = 0;
  for (let i = 0; i < a.length; i++) { const v = a[i] * gain; sq += v * v; if (i && a[i] * a[i - 1] < 0) zero++; pcm.writeInt16LE(Math.round(v * 32767), 44 + i * 2); }
  writeFileSync(join(WAV, name + '.wav'), pcm);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(WAV, name + '.wav'), '-c:a', 'libvorbis', '-q:a', '3', join(OGG, name + '.ogg')]);
  let step = 0; for (let i = 1; i < a.length; i++) step = Math.max(step, Math.abs(a[i] - a[i - 1]));
  console.log(name.padEnd(7), (a.length / RATE).toFixed(2) + 's', 'loudness', Math.sqrt(sq / a.length).toFixed(3), 'brightness ~' + Math.round(zero / 2 / (a.length / RATE)) + 'Hz', loop ? `join ${(Math.abs(a[0] - a[a.length - 1]) / step).toFixed(2)} of largest normal step` : '');
}
rmSync(WAV, { recursive: true });
