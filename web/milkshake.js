// 7 Dec: the retro raspberry blender and the Santa Strawberry Milkshake on the kitchen island (Mathilda's models, worked
// through Blender: rooms/milkshake_7dec/Milkshake_Blender_3D.blend). A floating "Click" over the carton: the milkshake is
// poured into the jar. Then a "Start" button: the blender runs, the milkshake foams over, and the whole kitchen gets
// splashed pink. A "Clean up" button puts everything back.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';

const AT = { x: -13.98, z: -6.28, ry: 0.35 };   // 7 Dec: in the middle of the island, turned towards the stools
const K = { scene: null, env: null, root: null, pour: null, over: null, state: 'load', t: 0, tag: null, mess: [], messGroup: null, y: 0.92 };
const NEAR = 4.2, CAM = new THREE.PerspectiveCamera();
function load(url) {
  return fetch(url).then(r => r.json()).then(j => new Promise((ok, no) => {
    const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', ok, no);
  }));
}
function dress(root, env) {   // glass stays clear without the cost of real refraction; enamel and steel catch the light
  root.traverse(m => { if (!m.isMesh) return; const o = m.material;
    const glass = !!(o.transmission && o.transmission > 0.05);
    const mt = new THREE.MeshStandardMaterial({ color: o.color, map: o.map || null, vertexColors: !!m.geometry.attributes.color,
      roughness: glass ? 0.04 : o.roughness, metalness: o.metalness || 0, envMap: env || null, envMapIntensity: glass ? 1.4 : (o.metalness > 0.5 ? 1.0 : 0.5),
      transparent: glass, opacity: glass ? 0.22 : 1, depthWrite: !glass, side: glass ? THREE.DoubleSide : THREE.FrontSide,
      emissive: glass ? new THREE.Color(0x0c1012) : (o.map ? new THREE.Color(0x222222) : o.color.clone().multiplyScalar(0.28)), emissiveMap: o.map || null, name: o.name });
    m.material = mt; if (glass) m.renderOrder = 3; });
}
function clip(gl, root) { const mixer = new THREE.AnimationMixer(root), a = mixer.clipAction(gl.animations[0]); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; return { mixer, a, dur: gl.animations[0].duration }; }
function rest(c) { c.a.reset(); c.a.play(); c.a.paused = true; c.mixer.setTime(0); }

// a floating word over a spot: gold letters on a cream pill, gently bobbing
function tagTex(word) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 192; const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 30, 0, 162); bg.addColorStop(0, '#5a2232'); bg.addColorStop(1, '#2a0c14');   // wine velvet and gold, as the notes
  g.fillStyle = bg; g.strokeStyle = '#e0b85a'; g.lineWidth = 8; g.beginPath(); g.roundRect(14, 30, 484, 132, 66); g.fill(); g.stroke();
  const gr = g.createLinearGradient(0, 50, 0, 150); gr.addColorStop(0, '#fff0b0'); gr.addColorStop(0.5, '#f0c25a'); gr.addColorStop(1, '#ffe08a');
  g.fillStyle = gr; g.font = 'italic 700 84px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, 256, 100);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const TAGS = {};
function showTag(word, at) {
  if (!TAGS[word]) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex(word), transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
    s.scale.set(0.42, 0.1575, 1); s.renderOrder = 30; s.userData.word = word; TAGS[word] = s; }
  if (K.tag && K.tag !== TAGS[word]) K.tag.removeFromParent();
  K.tag = TAGS[word]; K.tag.userData.at = at.clone(); K.scene.add(K.tag); K.tag.visible = true;
}
function hideTag() { if (K.tag) { K.tag.removeFromParent(); K.tag = null; } }

// the mess: pink splats thrown out from the jar onto whatever they hit in the kitchen
function splatTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const blob = (x, y, r, a) => { g.fillStyle = `rgba(244,${150 + (Math.random() * 30 | 0)},${175 + (Math.random() * 25 | 0)},${a})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  blob(64, 64, 30, 0.95); for (let i = 0; i < 14; i++) { const a = Math.random() * 6.28, d = 26 + Math.random() * 30; blob(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, 3 + Math.random() * 9, 0.9); }
  g.fillStyle = 'rgba(255,240,245,0.55)'; g.beginPath(); g.arc(56, 56, 9, 0, 7); g.fill();   // a little shine
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function makeMess() {
  if (!K.messGroup) { K.messGroup = new THREE.Group(); K.scene.add(K.messGroup); }
  const texs = [splatTex(), splatTex(), splatTex()];
  const from = new THREE.Vector3(AT.x, K.y + 0.32, AT.z), ray = Object.assign(new THREE.Raycaster(), { camera: CAM }), dir = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
  const targets = []; K.scene.traverse(o => { if (o.isMesh && o.visible && o.material && o.material.visible !== false && !o.isSprite && !K.root.getObjectById(o.id) && o.parent !== K.messGroup && o.name !== 'KD_Light' && !(o.material && o.material.blending === THREE.AdditiveBlending)) targets.push(o); });   // 7 Dec: glass too, so the windows get splashed
  for (let i = 0; i < 340; i++) {
    const u = i >= 280 ? -Math.PI / 2 + (Math.random() - 0.5) * 1.4 : Math.random() * Math.PI * 2, v = i >= 280 ? 0.05 + Math.random() * 0.3 : i < 90 ? -0.12 - Math.random() * 0.7 : -0.6 + Math.random() * 2.0;   // the last 40 towards the windows   // many down onto the floor, the rest everywhere
    dir.set(Math.cos(u) * Math.cos(v), Math.sin(v), Math.sin(u) * Math.cos(v)).normalize(); ray.set(from, dir); ray.far = 7;
    let h = ray.intersectObjects(targets, false)[0], P, glass = false;
    if (i >= 280 && dir.z < -0.2) {   // towards the back windows: the panes sit at z -11.5, behind the wall line, so splats only show through the window openings
      const tz = (-11.47 - from.z) / dir.z, q = from.clone().addScaledVector(dir, tz);
      if ((!h || h.distance > tz - 0.6 || h.object.material.opacity < 0.6) && q.y > 0.9 && q.y < 2.7 && q.x > -17.4 && q.x < -10.6) { P = q; n.set(0, 0, 1); glass = true; }
    }
    if (!glass) {
      if (!h || !h.face) continue; P = h.point;
      if (P.x > -9.6 || P.x < -18.6 || P.z < -11.1 || P.z > -1.6) continue;   // only the kitchen
      nm.getNormalMatrix(h.object.matrixWorld); n.copy(h.face.normal).applyMatrix3(nm).normalize(); if (n.dot(dir) > 0) n.negate();
    }
    const dist = from.distanceTo(P), s = glass ? 0.2 + Math.random() * 0.45 : 0.08 + Math.random() * (dist < 1.5 ? 0.22 : 0.42);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshStandardMaterial({ map: texs[i % 3], transparent: true, opacity: 0, depthWrite: false, roughness: 0.25, polygonOffset: true, polygonOffsetFactor: -4, emissive: glass ? 0x6a2a3a : 0x3a1a22 }));
    m.position.copy(P).addScaledVector(n, 0.004); m.lookAt(P.clone().add(n)); m.rotateZ(Math.random() * 6.28); m.renderOrder = 4;
    m.userData.when = 0.25 + dist * 0.18 + Math.random() * 0.5; m.userData.win = glass; K.messGroup.add(m); K.mess.push(m);
  }
}

// the green mist from the can: soft dots that burst out of the nozzle and drift
function mistTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(120,235,120,0.9)'); gr.addColorStop(0.5, 'rgba(60,200,80,0.35)'); gr.addColorStop(1, 'rgba(40,180,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function mist(dt, x, y, z, a) {
  if (!K.mist) { const N = 2400, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    K.mist = new THREE.Points(geo, new THREE.PointsMaterial({ map: mistTex(), size: 0.42, transparent: true, depthWrite: false, opacity: 0.95, toneMapped: false })); K.mist.frustumCulled = false; K.scene.add(K.mist);
    K.mp = Array.from({ length: N }, () => ({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, life: 0 })); K.mi = 0; }
  for (let i = 0, m = Math.ceil(dt * 420); i < m; i++) { const q = K.mp[K.mi = (K.mi + 1) % K.mp.length];   // 7 Dec: and a green haze that fills the whole kitchen
    Object.assign(q, { x: -18.2 + Math.random() * 8.4, y: 0.2 + Math.random() * 2.6, z: -10.9 + Math.random() * 8.6, vx: (Math.random() - 0.5) * 0.8, vy: (Math.random() - 0.5) * 0.4, vz: (Math.random() - 0.5) * 0.8, life: 0.5 + Math.random() * 0.7 }); }
  const n = Math.ceil(dt * 700);
  for (let i = 0; i < n; i++) { const q = K.mp[K.mi = (K.mi + 1) % K.mp.length], s = 1.6 + Math.random() * 2.6, d = a + Math.PI / 2 + (Math.random() - 0.5) * 1.4;
    Object.assign(q, { x, y, z, vx: Math.cos(d) * s, vy: (Math.random() - 0.3) * 0.8, vz: Math.sin(d) * s, life: 0.9 + Math.random() * 0.5 }); }
}
function tickMist(dt) {
  const pos = K.mist.geometry.attributes.position; let live = 0;
  K.mp.forEach((q, i) => { if (q.life > 0) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vx *= 0.96; q.vz *= 0.96; live++; } else q.y = -99; pos.setXYZ(i, q.x, q.y, q.z); });
  pos.needsUpdate = true; K.mist.visible = live > 0;
}
export function build({ scene, env }) {
  K.scene = scene; K.env = env;
  load('st/rooms/Universal_Spray.json').then(gs => { dress(gs.scene, env); K.can = new THREE.Group(); const c = gs.scene; c.scale.setScalar(3.6); K.can.add(c); K.can.visible = false; scene.add(K.can); }).catch(e => console.warn('spray', e));   // 7 Dec: the Universal spray can (Blender: rooms/milkshake_7dec/Universal_Spray_3D.blend)
  Promise.all([load('st/rooms/Milkshake_Pour.json'), load('st/rooms/Milkshake_Overflow.json')]).then(([gp, go]) => {
    K.root = new THREE.Group(); K.root.position.set(AT.x, K.y + 0.002, AT.z); K.root.rotation.y = AT.ry; scene.add(K.root);
    dress(gp.scene, env); dress(go.scene, env); K.root.add(gp.scene, go.scene);
    K.pour = { ...clip(gp, gp.scene), o: gp.scene }; K.over = { ...clip(go, go.scene), o: go.scene };
    reset();
  }).catch(e => console.warn('milkshake', e));
}
function reset() {
  if (K.can) { K.can.visible = false; K.can.scale.setScalar(1); }
  rest(K.pour); rest(K.over); K.pour.o.visible = true; K.over.o.visible = false;
  for (const m of K.mess) { m.geometry.dispose(); m.material.dispose(); m.removeFromParent(); } K.mess = [];
  K.state = 'idle'; K.t = 0;
}
const _v = new THREE.Vector3();
function at(local) { return K.root.localToWorld(_v.copy(local)).clone(); }
export function tick(dt, active, p, level) {
  if (!K.root) return;
  K.t += dt;
  if (!K.yFound && active === 'boutique' && level === 0) {   // the island's top, found from above once the kitchen is built, so the blender stands on it
    const r = new THREE.Raycaster(new THREE.Vector3(AT.x, 3, AT.z), new THREE.Vector3(0, -1, 0));
    r.camera = CAM;   // sprites in the scene need a camera to be tested
    const h = r.intersectObject(K.scene, true).find(h => h.object.isMesh && h.object.visible && !K.root.getObjectById(h.object.id) && !h.object.isSprite && h.point.y > 0.6 && h.point.y < 1.3);
    if (h) { K.y = h.point.y; K.root.position.y = K.y + 0.002; K.yFound = true; }
  }
  const near = active === 'boutique' && level === 0 && p && Math.hypot(p.x - AT.x, p.z - AT.z) < NEAR;
  if (K.state === 'away') { if (K.mist) tickMist(dt); if (K.t > 120) { K.root.visible = true; K.state = 'idle'; K.t = 0; } return; }   // 7 Dec: after the clean-up the blender is gone for two minutes
  if (K.state === 'idle') { if (near) showTag('Click', at(new THREE.Vector3(0.16, 0.42, 0))); else hideTag(); }
  else if (K.state === 'pour') { K.pour.mixer.update(dt); if (K.t >= K.pour.dur) { K.state = 'full'; K.t = 0; K.pour.o.visible = false; K.over.o.visible = true; } }
  else if (K.state === 'full') { if (near) showTag('Start', at(new THREE.Vector3(0, 0.45, 0.06))); else hideTag(); }
  else if (K.state === 'blend') {
    K.over.mixer.update(dt);
    const sh = K.t < K.over.dur ? 0.004 * Math.min(1, K.t) : 0; K.over.o.position.set((Math.random() - 0.5) * sh, 0, (Math.random() - 0.5) * sh);   // it rattles on the worktop
    if (K.t > K.over.dur * 0.45 && !K.mess.length) makeMess();
    for (const m of K.mess) { const k = Math.min(1, Math.max(0, (K.t - K.over.dur * 0.45 - m.userData.when) / 0.25)); m.material.opacity = 0.95 * k; }
    if (K.t > K.over.dur + 1.5) { K.state = 'messy'; K.t = 0; }
  } else if (K.state === 'messy') {   // the Universal can floats up over the island, its words turned to you: click it to fix everything
    if (!K.can) return; K.can.visible = true; if (K.t < 1) hideTag();
    const k = Math.min(1, K.t / 1.2), e = k * k * (3 - 2 * k);   // it glides from the blender to about 1.6 m in front of you
    if (!K.canTo || K.t < 0.05) { const dx = (p ? p.x : AT.x) - AT.x, dz = (p ? p.z : AT.z + 3) - AT.z, L = Math.hypot(dx, dz) || 1, d = Math.max(0.5, L - 1.6); K.canTo = [AT.x + dx / L * d, AT.z + dz / L * d]; }
    const cx = AT.x + (K.canTo[0] - AT.x) * e, cz = AT.z + (K.canTo[1] - AT.z) * e;
    K.can.position.set(cx, K.y + 0.1 + e * 0.12 + Math.sin(K.t * 1.8) * 0.025, cz);
    if (p) K.can.rotation.set(0, Math.atan2(p.x - cx, p.z - cz) + Math.sin(K.t * 1.3) * 0.08, 0); K.can.scale.setScalar(0.4 + 0.6 * e);
    if (k >= 1) showTag('Press', K.can.position.clone().add(new THREE.Vector3(0, 0.9, 0)));
  } else if (K.state === 'clean') {   // one quick swish round the kitchen in a green mist, and the pink is gone
    const T = 2.0, e = Math.min(1, K.t / T), a = -Math.PI / 2 + e * Math.PI * 2.3, R = 3.3 * Math.sin(Math.min(1, e * 1.4) * Math.PI / 2);
    const x = -14.0 + Math.cos(a) * R, z = -6.4 + Math.sin(a) * R * 0.8, y = K.y + 0.5 + Math.sin(e * Math.PI) * 0.9;
    if (!K.from) K.from = K.can.position.clone(); const w = Math.min(1, K.t / 0.25);   // from where it floated, straight into the swish
    K.can.position.set(K.from.x + (x - K.from.x) * w, K.from.y + (y - K.from.y) * w, K.from.z + (z - K.from.z) * w); K.can.rotation.set(0.25, -a, Math.sin(e * 12) * 0.15);
    mist(dt, x, y + 0.45, z, a);
    for (const m of K.mess) if (!m.userData.gone && Math.random() < dt * 3.2 * (0.3 + e * 2)) m.userData.gone = true;
    for (const m of K.mess) if (m.userData.gone) m.material.opacity = Math.max(0, m.material.opacity - dt * 4);
    if (K.t > T) { K.can.scale.multiplyScalar(Math.max(0, 1 - dt * 6)); if (K.t > T + 0.6) { K.can.visible = false; for (const m of K.mess) m.material.opacity = 0; reset(); K.state = 'away'; K.root.visible = false; hideTag(); } }
  }
  if (K.mist) tickMist(dt);
  if (K.tag) { K.tag.position.copy(K.tag.userData.at); K.tag.position.y += Math.sin(K.t * 2.4) * 0.025; }
}
export function handleClick(ray, active, level) {
  if (!K.root || active !== 'boutique' || level !== 0 || K.state === 'away') return null;
  const parts = [K.root]; if (K.tag) parts.push(K.tag); if (K.can && K.can.visible) parts.push(K.can);
  const h = ray.intersectObjects(parts, true)[0]; if (!h || h.distance > 6) return null;
  if (K.state === 'idle') { K.state = 'pour'; K.t = 0; K.pour.a.paused = false; hideTag(); return 'The Santa Strawberry Milkshake pours into the blender'; }
  if (K.state === 'full') { K.state = 'blend'; K.t = 0; K.over.a.paused = false; hideTag(); return 'Whirr! The blender starts…'; }
  if (K.state === 'messy') { if (!K.can) { reset(); return 'All clean again'; } const hc = ray.intersectObject(K.can, true)[0] || (K.tag && ray.intersectObject(K.tag)[0]); if (!hc) return null; K.state = 'clean'; K.t = 0; K.canTo = null; K.from = null; hideTag(); return 'UNIVERSAL · This fixes everything'; }
  return null;
}
export function _state() { return { s: K.state, t: +K.t.toFixed(2), y: K.y, mess: K.mess.length, win: K.mess.filter(m => m.userData.win).length }; }   // for tests
