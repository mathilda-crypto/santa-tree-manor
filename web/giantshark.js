// 11 Dec: a giant shark in the aquarium (Mathilda): six times the size of the others, about 20 m long. It glides slowly round
// the whole hall, down one glass wall, away into the deep at the far end and back up the other wall. Every so often it lifts its
// snout, drops its jaw to show the teeth, and bites – snap.
import * as THREE from 'three';
import * as Music from './music.js';
const SIZE = 20, X = 14.3, Z0 = -2, Z1 = 38, R = X, Y = 3.7;   // a stadium-shaped loop: the straight runs behind the side glass
const SIDE = Z1 - Z0, ARC = Math.PI * R, LOOP = 2 * SIDE + 2 * ARC, SPEED = 1.35;
const G = { g: null, tail: null, jaw: null, snout: null, s: 0, bite: 0, next: 6, phase: 'idle', pt: 0 };
function at(s, out) {   // the point s metres round the loop
  s = ((s % LOOP) + LOOP) % LOOP;
  if (s < SIDE) return out.set(X, 0, Z0 + s);   // up the +x wall towards the far end
  s -= SIDE; if (s < ARC) { const a = s / R; return out.set(X * Math.cos(a), 0, Z1 + R * Math.sin(a)); }   // round behind the far end
  s -= ARC; if (s < SIDE) return out.set(-X, 0, Z1 - s);   // back down the -x wall
  s -= SIDE; { const a = s / R; return out.set(-X * Math.cos(a), 0, Z0 - R * Math.sin(a)); }   // and round behind the stairs
}
const tri = pts => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.computeVertexNormals(); return g; };
export function build(scene) {
  if (G.g) return;
  const g = G.g = new THREE.Group(); g.name = 'Giant_Shark'; scene.add(g);
  const skin = new THREE.MeshStandardMaterial({ color: 0x5c7f96, roughness: 0.5, emissive: 0x0e1c26 }), fin = new THREE.MeshStandardMaterial({ color: 0x46677e, roughness: 0.5, side: THREE.DoubleSide, emissive: 0x0a1620 });
  const belly = new THREE.MeshStandardMaterial({ color: 0xc9e2e8, roughness: 0.55, emissive: 0x1a2a30 }), mouthM = new THREE.MeshStandardMaterial({ color: 0x3a0c10, roughness: 0.8, emissive: 0x140306 });
  const toothM = new THREE.MeshStandardMaterial({ color: 0xfbf7ee, roughness: 0.35, emissive: 0x3a3a36 });
  const b = new THREE.Group(); b.scale.setScalar(SIZE); g.add(b);   // built 1 unit long, nose at +x
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 28, 16), skin); body.scale.set(1, 0.2, 0.2); b.add(body);
  const bel = new THREE.Mesh(new THREE.SphereGeometry(0.5, 28, 16, 0, Math.PI * 2, Math.PI * 0.56, Math.PI * 0.44), belly); bel.scale.set(0.98, 0.196, 0.196); bel.position.x = -0.02; b.add(bel);
  // the head: a snout that lifts and a lower jaw that drops, with rows of teeth and a dark mouth
  const snout = G.snout = new THREE.Group(); snout.position.set(0.3, 0.01, 0); b.add(snout);
  { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), skin); m.scale.set(0.42, 0.21, 0.205); m.position.x = 0.0; snout.add(m);
    for (let i = 0; i < 13; i++) { const a = -1.2 + i * 0.2, t = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.024, 6), toothM); t.rotation.x = Math.PI; t.position.set(0.13 * Math.cos(a) + 0.02, -0.012, 0.085 * Math.sin(a)); snout.add(t); } }
  const jaw = G.jaw = new THREE.Group(); jaw.position.set(0.22, -0.045, 0); b.add(jaw);
  { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), belly); m.scale.set(0.34, 0.1, 0.17); m.position.x = 0.1; jaw.add(m);
    const inside = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), mouthM); inside.rotation.x = -Math.PI / 2; inside.scale.set(0.3, 0.15, 1); inside.position.set(0.1, 0.002, 0); jaw.add(inside);
    for (let i = 0; i < 11; i++) { const a = -1.1 + i * 0.22, t = new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.02, 6), toothM); t.position.set(0.1 + 0.125 * Math.cos(a), 0.012, 0.075 * Math.sin(a)); jaw.add(t); } }
  { const throat = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10), mouthM); throat.scale.set(0.16, 0.06, 0.12); throat.position.set(0.3, -0.035, 0); b.add(throat); }   // seen when the jaw drops
  b.add(new THREE.Mesh(tri([0.1, 0.09, 0, -0.1, 0.27, 0, -0.17, 0.08, 0]), fin));   // the dorsal fin
  for (const s of [-1, 1]) b.add(new THREE.Mesh(tri([0.16, -0.06, s * 0.07, -0.04, -0.2, s * 0.13, 0.03, -0.07, s * 0.06]), fin));   // the pectoral fins, swept down so they stay behind the glass
  const tail = G.tail = new THREE.Group(); tail.position.x = -0.46; b.add(tail);
  tail.add(new THREE.Mesh(tri([0, 0, 0, -0.2, 0.17, 0, -0.14, 0, 0, 0, 0, 0, -0.14, 0, 0, -0.17, -0.12, 0]), fin));
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), new THREE.MeshBasicMaterial({ color: 0x050c14 })); e.position.set(0.36, 0.03, s * 0.062); b.add(e); }   // black eyes
}
const _p = new THREE.Vector3(), _q = new THREE.Vector3();
function chomp(near) {   // a deep, wet snap
  if (!near) return; const s = Music.sfx(1.2); if (!s) return; const { ctx, out } = s, now = ctx.currentTime;
  const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(140, now); o.frequency.exponentialRampToValueAtTime(40, now + 0.25);
  og.gain.setValueAtTime(0.9, now); og.gain.exponentialRampToValueAtTime(0.001, now + 0.35); o.connect(og); og.connect(out); o.start(now); o.stop(now + 0.4);
  const n = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  const ns = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), ng = ctx.createGain(); ns.buffer = n; lp.type = 'lowpass'; lp.frequency.value = 900; ng.gain.value = 0.5; ns.connect(lp); lp.connect(ng); ng.connect(out); ns.start(now);
}
export function update(dt, player) {
  if (!G.g) return; G.s += SPEED * dt; G.pt += dt;
  at(G.s, _p); at(G.s + 0.5, _q);
  G.g.position.set(_p.x, Y + Math.sin(G.s * 0.08) * 0.35, _p.z); G.g.rotation.y = Math.atan2(-(_q.z - _p.z), _q.x - _p.x);
  G.tail.rotation.y = Math.sin(G.pt * 1.6) * 0.28;   // a slow, heavy beat
  // the bite: open slowly (the snout lifts, the jaw drops), hold, then snap shut
  G.next -= dt;
  if (G.phase === 'idle' && G.next <= 0) { G.phase = 'open'; G.bite = 0; }
  if (G.phase === 'open') { G.bite = Math.min(1, G.bite + dt / 1.3); if (G.bite >= 1) { G.phase = 'hold'; G.hold = 0.5; } }
  else if (G.phase === 'hold') { G.hold -= dt; if (G.hold <= 0) G.phase = 'snap'; }
  else if (G.phase === 'snap') { G.bite = Math.max(0, G.bite - dt / 0.14); if (G.bite <= 0) { G.phase = 'idle'; G.next = 7 + Math.random() * 6; chomp(player && Math.hypot(player.x - G.g.position.x, player.z - G.g.position.z) < 26); } }
  const e = G.bite * G.bite * (3 - 2 * G.bite);
  G.jaw.rotation.z = -e * 0.55; G.snout.rotation.z = e * 0.16;
}
