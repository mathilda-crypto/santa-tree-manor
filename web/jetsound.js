// The Gulfstream's sound (5 Dec, night; made before the jet itself arrives): made with the browser's own sound, no file.
// Two turbofans: a high whine that climbs as they spool up, the fan's hiss, the deep roar of the exhaust at take-off
// thrust, wind rushing past at speed, and a long wind-down after landing. Same volume and on/off as the music.
//   startJet()                    – the engines start (call jet() every frame afterwards)
//   jet(thrust, speed, onGround)  – thrust 0…1 (0 = engines off, 0.25 = idle, 1 = take-off), speed in m/s
//   stopJet(fast)                 – fade out (fast: at once, e.g. when leaving the scene)
import * as Music from './music.js';
let S = null, spool = 0;
export function startJet() {
  if (S) return;
  const B = Music.bus(); if (!B) return;
  const { ctx, out } = B, t = ctx.currentTime;
  const master = ctx.createGain(); master.gain.value = 0; master.gain.setTargetAtTime(1.9, t, 0.4); master.connect(out);
  const nb = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = nb.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const noise = () => { const n = ctx.createBufferSource(); n.buffer = nb; n.loop = true; return n; };
  // the fan whine: a cluster of high tones (the blades), slightly detuned so it shimmers
  const whine = ctx.createGain(); whine.gain.value = 0; whine.connect(master);
  const tones = [1, 1.007, 1.5, 2.01].map((k, i) => { const o = ctx.createOscillator(); o.type = i === 2 ? 'triangle' : 'sine'; o.frequency.value = 200 * k; const g = ctx.createGain(); g.gain.value = [0.5, 0.4, 0.25, 0.12][i]; o.connect(g); g.connect(whine); return { o, k }; });
  // the hiss of the fan (band noise that rises with the spool)
  const hissN = noise(), hissF = ctx.createBiquadFilter(); hissF.type = 'bandpass'; hissF.Q.value = 0.7; hissF.frequency.value = 800;
  const hiss = ctx.createGain(); hiss.gain.value = 0; hissN.connect(hissF); hissF.connect(hiss); hiss.connect(master);
  // the roar of the exhaust (low, heavy noise) and a deep rumble under it
  const roarN = noise(), roarF = ctx.createBiquadFilter(); roarF.type = 'lowpass'; roarF.Q.value = 0.5; roarF.frequency.value = 200;
  const roarS = ctx.createBiquadFilter(); roarS.type = 'lowshelf'; roarS.frequency.value = 150; roarS.gain.value = 8;
  const roar = ctx.createGain(); roar.gain.value = 0; roarN.connect(roarF); roarF.connect(roarS); roarS.connect(roar); roar.connect(master);
  const rum = ctx.createOscillator(); rum.type = 'sawtooth'; rum.frequency.value = 30; const rumF = ctx.createBiquadFilter(); rumF.type = 'lowpass'; rumF.frequency.value = 90;
  const rumG = ctx.createGain(); rumG.gain.value = 0; rum.connect(rumF); rumF.connect(rumG); rumG.connect(master);
  // the roar crackles and breathes a little at full thrust
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.7; const lfoG = ctx.createGain(); lfoG.gain.value = 0; lfo.connect(lfoG); lfoG.connect(roar.gain);
  // wind rushing past the cabin at speed
  const windN = noise(), windF = ctx.createBiquadFilter(); windF.type = 'highpass'; windF.frequency.value = 600;
  const wind = ctx.createGain(); wind.gain.value = 0; windN.connect(windF); windF.connect(wind); wind.connect(master);
  const nodes = [...tones.map(x => x.o), hissN, roarN, rum, lfo, windN]; nodes.forEach(o => o.start(t));
  S = { ctx, master, whine, tones, hiss, hissF, roar, roarF, rumG, rum, lfoG, wind, windF, nodes };
  spool = 0;
}
export function jet(thrust, speed = 0, onGround = true, dt = 1 / 60) {
  if (!S) { if (thrust > 0.01) startJet(); if (!S) return; }
  // the engines follow the thrust slowly, the way real turbines do (spooling up takes a few seconds)
  const want = Math.max(0, Math.min(1, thrust));
  spool += (want - spool) * Math.min(1, dt * (want > spool ? 0.55 : 0.35));
  const { ctx } = S, now = ctx.currentTime, n = spool, sp = Math.abs(speed), k = 0.08;
  const base = 180 + n * 3600;   // the blades: from a low hum to a bright whine
  S.tones.forEach(({ o, k: m }) => o.frequency.setTargetAtTime(base * m, now, k));
  S.whine.gain.setTargetAtTime(n < 0.01 ? 0 : 0.04 + 0.08 * Math.min(1, n * 2.2) - 0.03 * Math.max(0, n - 0.6), now, k);
  S.hiss.gain.setTargetAtTime(Math.min(0.12, n * 0.5) + n * 0.12, now, k); S.hissF.frequency.setTargetAtTime(500 + n * 2600, now, k);
  const take = Math.max(0, (n - 0.45) / 0.55);   // the roar only comes with real thrust
  S.roar.gain.setTargetAtTime(0.02 + take * take * 0.75, now, k); S.roarF.frequency.setTargetAtTime(160 + take * 900, now, k);
  S.lfoG.gain.setTargetAtTime(take * 0.08, now, k);
  S.rumG.gain.setTargetAtTime(take * 0.25, now, k); S.rum.frequency.setTargetAtTime(26 + n * 18, now, k);
  // in the air the roar is behind you: softer and wind takes over
  S.wind.gain.setTargetAtTime(Math.min(0.28, sp / 120 * 0.28) * (onGround ? 0.5 : 1), now, 0.3); S.windF.frequency.setTargetAtTime(500 + sp * 6, now, 0.3);
  if (!onGround) S.roar.gain.setTargetAtTime((0.02 + take * take * 0.75) * 0.55, now, k);
  if (want === 0 && spool < 0.005) stopJet();
}
export function stopJet(fast) {
  if (!S) return; const s = S; S = null;
  const now = s.ctx.currentTime; s.master.gain.cancelScheduledValues(now); s.master.gain.setTargetAtTime(0, now, fast ? 0.1 : 0.5);
  s.nodes.forEach(o => { try { o.stop(now + 3); } catch (e) {} });
}
export function spooled() { return spool; }   // how far the engines have spun up (0…1)
