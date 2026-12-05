// The helicopter's sound (5 Dec, night): made with the browser's own sound, no file. It follows the rotor: the turbine
// whines up as the engine starts, the blades go whop-whop faster and faster, a tail-rotor buzz, and a heavier beat when
// you fly fast or climb. After landing everything slows down with the rotor and fades. Same volume and on/off as the music.
import * as Music from './music.js';
let S = null;
function whopBuffer(ctx) {   // one blade passing: a soft thump of air, 0.1 s long, played in a loop
  const sr = ctx.sampleRate, n = Math.round(sr * 0.1), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, env = Math.exp(-t / 0.018) * Math.min(1, t / 0.002);
    lp += ((Math.random() * 2 - 1) - lp) * 0.18;   // rumbly noise
    d[i] = env * (lp * 1.6 + Math.sin(2 * Math.PI * 62 * t) * 0.9);
  }
  return b;
}
export function startHeli() {
  if (S) return;
  const B = Music.bus(); if (!B) return;
  const { ctx, out } = B, t = ctx.currentTime;
  const master = ctx.createGain(); master.gain.value = 0; master.gain.setTargetAtTime(1.6, t, 0.3); master.connect(out);
  // blades
  const whop = ctx.createBufferSource(); whop.buffer = whopBuffer(ctx); whop.loop = true; whop.playbackRate.value = 0.05;
  const slapF = ctx.createBiquadFilter(); slapF.type = 'lowpass'; slapF.frequency.value = 900;
  const slap = ctx.createGain(); slap.gain.value = 0; whop.connect(slapF); slapF.connect(slap); slap.connect(master);
  // turbine whine (two tones) and its roar
  const w1 = ctx.createOscillator(), w2 = ctx.createOscillator(); w1.type = 'sine'; w2.type = 'triangle'; w1.frequency.value = 300; w2.frequency.value = 450;
  const whine = ctx.createGain(); whine.gain.value = 0; w1.connect(whine); w2.connect(whine); whine.connect(master);
  const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource(); noise.buffer = nb; noise.loop = true;
  const roarF = ctx.createBiquadFilter(); roarF.type = 'lowpass'; roarF.frequency.value = 300; roarF.Q.value = 0.7;
  const roar = ctx.createGain(); roar.gain.value = 0; noise.connect(roarF); roarF.connect(roar); roar.connect(master);
  // tail rotor buzz
  const tail = ctx.createOscillator(); tail.type = 'sawtooth'; tail.frequency.value = 20;
  const tailF = ctx.createBiquadFilter(); tailF.type = 'bandpass'; tailF.frequency.value = 420; tailF.Q.value = 1.5;
  const tailG = ctx.createGain(); tailG.gain.value = 0; tail.connect(tailF); tailF.connect(tailG); tailG.connect(master);
  // the starter's click
  { const c = ctx.createBufferSource(); c.buffer = nb; const cf = ctx.createBiquadFilter(); cf.type = 'highpass'; cf.frequency.value = 1500;
    const cg = ctx.createGain(); cg.gain.setValueAtTime(0.5, t); cg.gain.exponentialRampToValueAtTime(0.001, t + 0.05); c.connect(cf); cf.connect(cg); cg.connect(master); c.start(t); c.stop(t + 0.08); }
  [whop, w1, w2, noise, tail].forEach(o => o.start(t));
  S = { ctx, master, whop, slap, slapF, w1, w2, whine, roar, roarF, tail, tailG, nodes: [whop, w1, w2, noise, tail] };
}
// every frame: rotor 0…1, forward speed (m/s), climb rate (m/s)
export function heli(rotor, speed, climb) {
  if (!S) { if (rotor > 0.01) startHeli(); if (!S) return; }
  const { ctx } = S, now = ctx.currentTime, r = Math.max(0, Math.min(1, rotor)), sp = Math.abs(speed) || 0, load = Math.min(1, Math.max(0, climb || 0) / 6);
  const k = 0.06;
  S.whop.playbackRate.setTargetAtTime(Math.max(0.05, 1.55 * r), now, k);             // ≈ 15 blade beats a second at full speed
  S.slap.gain.setTargetAtTime(r < 0.05 ? 0 : 0.18 + r * 0.42 + Math.min(1, sp / 50) * 0.25 + load * 0.25, now, k);
  S.slapF.frequency.setTargetAtTime(500 + r * 500 + Math.min(1, sp / 50) * 600 + load * 400, now, k);
  S.w1.frequency.setTargetAtTime(300 + r * 3600, now, 0.25); S.w2.frequency.setTargetAtTime(450 + r * 5400, now, 0.25);   // the turbine winds up
  S.whine.gain.setTargetAtTime(r < 0.02 ? 0 : 0.012 + r * 0.02, now, 0.2);
  S.roar.gain.setTargetAtTime(r * 0.22 + Math.min(1, sp / 50) * 0.1, now, 0.2); S.roarF.frequency.setTargetAtTime(250 + r * 450 + sp * 6, now, 0.2);
  S.tail.frequency.setTargetAtTime(8 + r * 85, now, 0.1); S.tailG.gain.setTargetAtTime(r * 0.07, now, 0.1);
}
export function stopHeli(fast) {
  if (!S) return; const s = S; S = null;
  const now = s.ctx.currentTime; s.master.gain.cancelScheduledValues(now); s.master.gain.setTargetAtTime(0, now, fast ? 0.1 : 0.4);
  s.nodes.forEach(o => { try { o.stop(now + 2); } catch (e) {} });
}
