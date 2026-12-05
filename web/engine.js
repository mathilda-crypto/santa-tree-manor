// The Porsche starting (5 Dec, night): made with the browser's own sound, no file. The starter motor turns over a few
// times, the flat-six catches with a rev and a couple of pops from the exhaust, then settles into a deep idle and fades.
import * as Music from './music.js';
export function startSound() {
  const S = Music.sfx(2.6); if (!S) return;
  startDrive(2.0);   // the driving sound takes over from the idle
  const { ctx, out } = S, t0 = ctx.currentTime + 0.03;
  const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), nd = noiseBuf.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const noise = () => { const n = ctx.createBufferSource(); n.buffer = noiseBuf; n.loop = true; return n; };
  const stop = (...nodes) => nodes.forEach(n => { try { n.stop(t0 + 5); } catch (e) {} });

  // 1. the starter: a whirring motor that chugs as the pistons go round (0 – 0.85 s)
  { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(150, t0); o.frequency.linearRampToValueAtTime(215, t0 + 0.8);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = 1.2;
    const chug = ctx.createGain(); chug.gain.value = 0.32;
    const lfo = ctx.createOscillator(); lfo.type = 'triangle'; lfo.frequency.setValueAtTime(7, t0); lfo.frequency.linearRampToValueAtTime(10.5, t0 + 0.8);
    const lfoG = ctx.createGain(); lfoG.gain.value = 0.3; lfo.connect(lfoG); lfoG.connect(chug.gain);
    const env = ctx.createGain(); env.gain.setValueAtTime(0, t0); env.gain.linearRampToValueAtTime(1.1, t0 + 0.06); env.gain.setValueAtTime(1.1, t0 + 0.78); env.gain.linearRampToValueAtTime(0, t0 + 0.95);
    o.connect(bp); bp.connect(chug); chug.connect(env); env.connect(out);
    const th = ctx.createOscillator(); th.type = 'sine'; th.frequency.value = 55; const thG = ctx.createGain(); thG.gain.value = 0;
    const thL = ctx.createGain(); thL.gain.value = 0.35; lfo.connect(thL); thL.connect(thG.gain); th.connect(thG); thG.connect(env);   // a soft thump on each turn
    o.start(t0); lfo.start(t0); th.start(t0); o.stop(t0 + 1); lfo.stop(t0 + 1); th.stop(t0 + 1); }

  // 2. the engine: a deep, slightly rough flat-six, revved once and then idling
  const T = t0 + 0.78, f = ctx.createOscillator(), f2 = ctx.createOscillator(), f3 = ctx.createOscillator();
  f.type = 'sawtooth'; f2.type = 'square'; f3.type = 'sawtooth';
  const rev = [[0, 32], [0.12, 70], [0.42, 128], [0.75, 82], [1.2, 50], [1.6, 44]];
  for (const o of [f, f2, f3]) { o.frequency.setValueAtTime(rev[0][1], T); }
  for (const [dt, hz] of rev.slice(1)) { f.frequency.exponentialRampToValueAtTime(hz, T + dt); f2.frequency.exponentialRampToValueAtTime(hz / 2, T + dt); f3.frequency.exponentialRampToValueAtTime(hz * 1.503, T + dt); }
  // the idle wobbles a little, like a real engine
  const wob = ctx.createOscillator(); wob.frequency.value = 2.3; const wobG = ctx.createGain(); wobG.gain.value = 1.6; wob.connect(wobG); wobG.connect(f.frequency); wobG.connect(f2.frequency);
  const mix = ctx.createGain(); mix.gain.value = 1;
  const g1 = ctx.createGain(); g1.gain.value = 0.55; const g2 = ctx.createGain(); g2.gain.value = 0.5; const g3 = ctx.createGain(); g3.gain.value = 0.12;
  f.connect(g1); f2.connect(g2); f3.connect(g3); [g1, g2, g3].forEach(g => g.connect(mix));
  const shape = ctx.createWaveShaper(); { const c = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; c[i] = Math.tanh(x * 2.6); } shape.curve = c; }
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2.2;
  lp.frequency.setValueAtTime(380, T); lp.frequency.linearRampToValueAtTime(2300, T + 0.42); lp.frequency.linearRampToValueAtTime(900, T + 0.8); lp.frequency.linearRampToValueAtTime(520, T + 1.6);
  const body = ctx.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 95; body.gain.value = 7; body.Q.value = 0.9;   // the deep exhaust note
  const env = ctx.createGain();
  env.gain.setValueAtTime(0, T); env.gain.linearRampToValueAtTime(0.65, T + 0.05); env.gain.linearRampToValueAtTime(0.85, T + 0.42);
  env.gain.linearRampToValueAtTime(0.5, T + 1.0); env.gain.setValueAtTime(0.5, T + 1.3); env.gain.linearRampToValueAtTime(0, T + 2.3);
  mix.connect(shape); shape.connect(lp); lp.connect(body); body.connect(env); env.connect(out);
  // air and mechanics: a little filtered noise that follows the rev
  { const n = noise(), nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.setValueAtTime(600, T); nf.frequency.linearRampToValueAtTime(1800, T + 0.42); nf.frequency.linearRampToValueAtTime(700, T + 1.2); nf.Q.value = 0.8;
    const ng = ctx.createGain(); ng.gain.setValueAtTime(0, T); ng.gain.linearRampToValueAtTime(0.09, T + 0.4); ng.gain.linearRampToValueAtTime(0.03, T + 1.2); ng.gain.linearRampToValueAtTime(0, T + 3.6);
    n.connect(nf); nf.connect(ng); ng.connect(out); n.start(T); stop(n); }
  // two pops from the exhaust as the revs drop
  for (const at of [0.82, 1.02]) { const n = noise(), pf = ctx.createBiquadFilter(); pf.type = 'lowpass'; pf.frequency.value = 900;
    const pg = ctx.createGain(); pg.gain.setValueAtTime(0, T + at); pg.gain.linearRampToValueAtTime(0.55, T + at + 0.006); pg.gain.exponentialRampToValueAtTime(0.001, T + at + 0.09);
    n.connect(pf); pf.connect(pg); pg.connect(out); n.start(T + at); n.stop(T + at + 0.12); }
  for (const o of [f, f2, f3, wob]) { o.start(T); o.stop(T + 3.8); }
}

// ---------------------------------------------------------------- driving (5 Dec, night)
// The engine while you drive: the revs climb through six gears with the speed and drop at each change, the note opens up
// and gets louder on the throttle, and tyre and wind noise grow with the speed. Quiet when you stand still.
let D = null;
const GEARS = [0, 8, 16, 25, 36, 50, 82];   // m/s where each gear ends (82 ≈ 295 km/h)
export function startDrive(delay = 0) {
  if (D) return;
  const S = Music.bus(); if (!S) return;
  const { ctx, out } = S, t = ctx.currentTime + delay;
  const f = ctx.createOscillator(), f2 = ctx.createOscillator(), f3 = ctx.createOscillator(); f.type = 'sawtooth'; f2.type = 'square'; f3.type = 'sawtooth';
  [f, f2, f3].forEach(o => o.frequency.value = 44);
  const wob = ctx.createOscillator(); wob.frequency.value = 2.3; const wobG = ctx.createGain(); wobG.gain.value = 1.2; wob.connect(wobG); wobG.connect(f.frequency);
  const g1 = ctx.createGain(); g1.gain.value = 0.55; const g2 = ctx.createGain(); g2.gain.value = 0.45; const g3 = ctx.createGain(); g3.gain.value = 0.14;
  const mix = ctx.createGain(); f.connect(g1); f2.connect(g2); f3.connect(g3); [g1, g2, g3].forEach(g => g.connect(mix));
  const shape = ctx.createWaveShaper(); { const c = new Float32Array(1024); for (let i = 0; i < 1024; i++) c[i] = Math.tanh((i / 512 - 1) * 2.6); shape.curve = c; }
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2; lp.frequency.value = 520;
  const body = ctx.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 95; body.gain.value = 7; body.Q.value = 0.9;
  const eng = ctx.createGain(); eng.gain.value = 0;
  mix.connect(shape); shape.connect(lp); lp.connect(body); body.connect(eng);
  // tyres on snow and wind
  const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const n = ctx.createBufferSource(); n.buffer = nb; n.loop = true;
  const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 500; nf.Q.value = 0.6;
  const road = ctx.createGain(); road.gain.value = 0; n.connect(nf); nf.connect(road);
  const fade = ctx.createGain(); fade.gain.setValueAtTime(0, t); fade.gain.linearRampToValueAtTime(1, t + 0.6);
  eng.connect(fade); road.connect(fade); fade.connect(out);
  [f, f2, f3, wob, n].forEach(o => o.start(t));
  D = { ctx, out, fade, f, f2, f3, lp, eng, road, nf, nodes: [f, f2, f3, wob, n], gear: 1, shiftT: 0 };
}
export function drive(v, throttle, dt) {   // every frame while driving: speed in m/s, throttle 0…1
  if (!D) return;
  const { ctx } = D, now = ctx.currentTime, sp = Math.abs(v);
  let g = 1; while (g < GEARS.length - 1 && sp > GEARS[g]) g++;
  if (g !== D.gear) { D.shiftT = 0.18; D.gear = g; }   // a short dip in the revs at each change
  D.shiftT = Math.max(0, D.shiftT - dt);
  const lo = GEARS[g - 1], hi = GEARS[g], frac = Math.max(0, Math.min(1, (sp - lo) / (hi - lo)));
  let rpm = sp < 0.5 ? 0 : 0.3 + frac * 0.7; if (v < -0.3) rpm = Math.min(0.6, sp / 10);   // reverse: one low gear
  rpm = Math.max(rpm, throttle * 0.25) * (D.shiftT > 0 ? 0.82 : 1);
  const hz = 44 + rpm * 120;
  D.f.frequency.setTargetAtTime(hz, now, 0.05); D.f2.frequency.setTargetAtTime(hz / 2, now, 0.05); D.f3.frequency.setTargetAtTime(hz * 1.503, now, 0.05);
  D.lp.frequency.setTargetAtTime(480 + rpm * 1300 + throttle * 900, now, 0.08);
  D.eng.gain.setTargetAtTime(0.38 + rpm * 0.22 + throttle * 0.25, now, 0.08);
  D.road.gain.setTargetAtTime(Math.min(0.32, sp / 60 * 0.32), now, 0.2);
  D.nf.frequency.setTargetAtTime(380 + sp * 18, now, 0.2);
}
export function stopDrive() {
  if (!D) return; const d = D; D = null;
  const now = d.ctx.currentTime; d.fade.gain.cancelScheduledValues(now); d.fade.gain.setTargetAtTime(0, now, 0.25);
  d.nodes.forEach(o => { try { o.stop(now + 1.5); } catch (e) {} });
}
