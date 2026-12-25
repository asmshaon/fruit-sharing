// Water, wind and small natural sounds. Browsers allow sound only after the first tap.
'use strict';
const Sound = {
  on: true, mix: {}, buffers: {}, ctx: null, main: null,
  names: ['water', 'wind', 'tap', 'stone', 'wrong', 'basket', 'leaf', 'cart', 'splash'],
  async start() {
    if (this.ctx || !window.AudioContext) return;
    this.ctx = new AudioContext();
    this.main = this.ctx.createGain();
    this.main.gain.value = this.on ? 1 : 0;
    this.main.connect(this.ctx.destination);
    await Promise.all(this.names.map(async n => {
      try { this.buffers[n] = await this.ctx.decodeAudioData(await (await fetch(`sounds/${n}.wav`)).arrayBuffer()); } catch { /* play on without this one */ }
    }));
    for (const n of ['water', 'wind']) this.play(n, this.mix[n], true);
  },
  play(name, volume = 1, loop = false) {
    const buffer = this.buffers[name];
    if (!buffer || !volume) return;
    const s = this.ctx.createBufferSource(), v = this.ctx.createGain();
    s.buffer = buffer; s.loop = loop;
    const t = this.ctx.currentTime;
    v.gain.setValueAtTime(loop ? 0 : volume, t);
    if (loop) v.gain.linearRampToValueAtTime(volume, t + 2.5);
    s.connect(v).connect(this.main); s.start();
  },
  set(on) {
    this.on = on;
    if (this.ctx) this.main.gain.linearRampToValueAtTime(on ? 1 : 0, this.ctx.currentTime + .25);
  }
};
for (const e of ['pointerup', 'keydown']) addEventListener(e, () => Sound.start(), { once: true });
document.addEventListener('visibilitychange', () => { if (Sound.ctx) document.hidden ? Sound.ctx.suspend() : Sound.ctx.resume(); });
