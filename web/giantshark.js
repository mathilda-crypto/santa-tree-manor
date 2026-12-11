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
  const gillM = new THREE.MeshStandardMaterial({ color: 0x2a3d4a, roughness: 0.7 });
  const toothM = new THREE.MeshStandardMaterial({ color: 0xfbf7ee, roughness: 0.35, emissive: 0x3a3a36 });
  const b = new THREE.Group(); b.scale.setScalar(SIZE); g.add(b);   // built 1 unit long, nose at +x
  // 11 Dec (later): a proper shark's head (Mathilda's reference photos): a long, pointed snout reaching out over an underslung,
  // crescent mouth that sits back under the head, gill slits behind it, the eye above the corner of the mouth, dark back, white belly
  const skinV = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, emissive: 0x0c1820 });
  const TOP = new THREE.Color(0x5a7c93), BELLY = new THREE.Color(0xd8e8ee);
  const lathe = (prof, seg) => { const geo = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), seg); geo.rotateZ(-Math.PI / 2);   // its axis along x
    const P = geo.attributes.position, C = new Float32Array(P.count * 3), c = new THREE.Color();
    for (let i = 0; i < P.count; i++) { const y = P.getY(i), z = P.getZ(i), k = y / (Math.hypot(y, z) || 1); c.copy(BELLY).lerp(TOP, THREE.MathUtils.smoothstep(k, -0.35, 0.25)); C.set([c.r, c.g, c.b], i * 3); }
    geo.setAttribute('color', new THREE.BufferAttribute(C, 3)); geo.computeVertexNormals(); return geo; };
  const body = new THREE.Mesh(lathe([[0, -0.5], [0.018, -0.48], [0.045, -0.4], [0.08, -0.26], [0.105, -0.1], [0.112, 0.02], [0.108, 0.14], [0.1, 0.21], [0.088, 0.27], [0.07, 0.31], [0, 0.33]], 32), skinV);
  body.scale.set(1, 0.92, 1); b.add(body);
  const snout = G.snout = new THREE.Group(); snout.position.set(0.27, 0.02, 0); b.add(snout);   // hinged at the top of the head, so it lifts
  { const m = new THREE.Mesh(lathe([[0.1, -0.06], [0.099, 0.0], [0.09, 0.05], [0.074, 0.1], [0.052, 0.155], [0.027, 0.2], [0, 0.225]], 32), skinV); m.position.set(0, -0.02, 0); m.scale.set(1, 0.88, 1); snout.add(m);
    for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + i * Math.PI / 16, t = new THREE.Mesh(new THREE.ConeGeometry(0.0055, 0.02, 6), toothM); t.rotation.x = Math.PI; t.position.set(0.012 + 0.045 * Math.cos(a), -0.085, 0.064 * Math.sin(a)); snout.add(t); } }   // the upper teeth, under the snout
  { const cav = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 10), mouthM); cav.scale.set(0.13, 0.05, 0.13); cav.position.set(0.28, -0.07, 0); b.add(cav); }   // the dark mouth, seen when the jaw drops
  const jaw = G.jaw = new THREE.Group(); jaw.position.set(0.215, -0.07, 0); b.add(jaw);   // the lower jaw, a crescent hinged at the corners of the mouth
  { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), belly); m.scale.set(0.15, 0.06, 0.14); m.position.x = 0.065; jaw.add(m);
    for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + i * Math.PI / 14, t = new THREE.Mesh(new THREE.ConeGeometry(0.005, 0.017, 6), toothM); t.position.set(0.065 + 0.062 * Math.cos(a), 0.006, 0.062 * Math.sin(a)); jaw.add(t); } }
  for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) {   // five gill slits on each side
    const x = 0.175 - i * 0.021, r = 0.104 + i * 0.0015; const gs = new THREE.Mesh(new THREE.BoxGeometry(0.0035, 0.075 - i * 0.004, 0.012), gillM); gs.position.set(x, -0.012, sd * r); gs.rotation.set(sd * 0.25, 0, -0.2); b.add(gs); }
  b.add(new THREE.Mesh(tri([0.08, 0.1, 0, -0.07, 0.27, 0, -0.12, 0.09, 0]), fin));   // the tall first dorsal fin
  b.add(new THREE.Mesh(tri([-0.3, 0.06, 0, -0.35, 0.11, 0, -0.37, 0.05, 0]), fin));   // the small second dorsal
  for (const s of [-1, 1]) b.add(new THREE.Mesh(tri([0.15, -0.07, s * 0.07, -0.05, -0.22, s * 0.15, 0.06, -0.08, s * 0.07]), fin));   // the long pectoral fins, swept down and back
  for (const s of [-1, 1]) b.add(new THREE.Mesh(tri([-0.22, -0.08, s * 0.03, -0.29, -0.13, s * 0.05, -0.28, -0.07, s * 0.03]), fin));   // pelvic fins
  const tail = G.tail = new THREE.Group(); tail.position.x = -0.47; b.add(tail);
  tail.add(new THREE.Mesh(tri([0.02, 0, 0, -0.17, 0.2, 0, -0.1, 0.02, 0, 0.02, 0, 0, -0.1, 0.02, 0, -0.12, -0.12, 0]), fin));   // a crescent tail, the top lobe longer
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 8), new THREE.MeshBasicMaterial({ color: 0x03070c })); e.position.set(0.07, -0.006, s * 0.074); snout.add(e); }   // round black eyes, above the corners of the mouth
}
const _p = new THREE.Vector3(), _q = new THREE.Vector3();
function chomp(near) {   // a deep, wet snap
  if (!near) return; const s = Music.sfx(1.2); if (!s) return; const { ctx, out } = s, now = ctx.currentTime;
  const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(140, now); o.frequency.exponentialRampToValueAtTime(40, now + 0.25);
  og.gain.setValueAtTime(0.9, now); og.gain.exponentialRampToValueAtTime(0.001, now + 0.35); o.connect(og); og.connect(out); o.start(now); o.stop(now + 0.4);
  const n = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
  const ns = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), ng = ctx.createGain(); ns.buffer = n; lp.type = 'lowpass'; lp.frequency.value = 900; ng.gain.value = 0.5; ns.connect(lp); lp.connect(ng); ng.connect(out); ns.start(now);
}
export function pose(open, x, z) { if (!G.g) return; G.forced = open; if (x !== undefined) { G.fx = x; G.fz = z; } }   // for tests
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
  if (G.forced !== undefined) { G.bite = G.forced; if (G.fx !== undefined) G.g.position.set(G.fx, Y, G.fz); }
  const e = G.bite * G.bite * (3 - 2 * G.bite);
  G.jaw.rotation.z = -e * 0.55; G.snout.rotation.z = e * 0.14;
}
