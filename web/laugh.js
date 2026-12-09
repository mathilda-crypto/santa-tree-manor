// 9 Dec: a happy little laugh, made in the browser (no download): two voices, "ha-ha-ha-ha" with a breathy h and an open
// "a" (two vowel formants), the pitch tumbling down a little through the giggle. Through the music's volume (music.js sfx).
import * as Music from './music.js';
export function laugh() {
  const s = Music.sfx(2.6); if (!s) return; const { ctx, out } = s, t0 = ctx.currentTime + 0.05;
  const noiseBuf = (() => { const b = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })();
  const voice = (f0, start, n, gap, gain) => {
    for (let i = 0; i < n; i++) {
      const t = start + i * gap + (Math.random() - 0.5) * 0.02, dur = gap * 0.62, f = f0 * (1 - i * 0.035) * (1 + (Math.random() - 0.5) * 0.04);
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.08, t); o.frequency.exponentialRampToValueAtTime(f * 0.9, t + dur);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.025); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 900; f1.Q.value = 6;
      const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1350; f2.Q.value = 8;
      o.connect(g); g.connect(f1); g.connect(f2); f1.connect(out); f2.connect(out); o.start(t); o.stop(t + dur + 0.02);
      const nz = ctx.createBufferSource(); nz.buffer = noiseBuf; const ng = ctx.createGain(), nf = ctx.createBiquadFilter(); nf.type = 'highpass'; nf.frequency.value = 1500;   // the breathy h
      ng.gain.setValueAtTime(0.0001, t - 0.04); ng.gain.exponentialRampToValueAtTime(gain * 0.35, t - 0.01); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      nz.connect(nf); nf.connect(ng); ng.connect(out); nz.start(t - 0.05); nz.stop(t + 0.06);
    }
  };
  voice(330, t0, 7, 0.16, 0.9); voice(250, t0 + 0.35, 5, 0.19, 0.6);
}
