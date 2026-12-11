// The snowball pile (7 Dec): Mathilda's Manor Snowball Pile (Blender: rooms/snowballs_7dec/Manor_Snowball_Pile_3D.blend) lies by the
// decorated spruce near the glade. Click a snowball and it flies in a high arc to the wishing well and bursts there in a puff
// of snow. When every one has been thrown, the pile is gone for two minutes and then lies there again.
import * as THREE from 'three';
import * as Music from './music.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
const K = { words: [], root: null, balls: [], flying: [], puffs: [], target: null, left: 0, away: -1, scene: null, at: null };
let puffTex = null;
function puffTexture() { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export function build(scene, x, z, ry, target) {
  K.scene = scene; K.target = target; K.at = new THREE.Vector3(x, 0, z);
  fetch('st/rooms/Snowball_Pile.json').then(r => r.json()).then(j => new Promise((ok, no) => {
    const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', ok, no);
  })).then(gl => {
    const o = gl.scene; o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(1.15); scene.add(o); K.root = o; o.updateMatrixWorld(true);
    o.traverse(m => { if (m.isMesh) { m.material.emissive = new THREE.Color(0.32, 0.34, 0.4); m.material.emissiveMap = m.material.map; } });   // it reads at night
    K.balls = o.children.filter(c => /Snowball/.test(c.name)).map(b => ({ b, pos: b.position.clone(), quat: b.quaternion.clone(), thrown: false }));
    K.left = K.balls.length;
  }).catch(e => console.warn('snowballs', e));
}
export function handleClick(ray) {
  if (!K.root || !K.root.visible) return null;
  const h = ray.intersectObject(K.root, true)[0]; if (!h || h.distance > 8) return null;
  let n = h.object; while (n && n.parent !== K.root) n = n.parent;
  const s = K.balls.find(q => q.b === n); if (!s || s.thrown) return null;
  s.thrown = true; K.left--;
  const from = s.b.getWorldPosition(new THREE.Vector3()), a = Math.random() * 6.28, r = Math.random() * 0.7;
  const to = new THREE.Vector3(K.target.x + Math.cos(a) * r, 0.95, K.target.z + Math.sin(a) * r);   // into the well
  K.scene.attach(s.b);
  K.flying.push({ s, from, to, t: 0, T: 1.2 + from.distanceTo(to) * 0.035, H: 5 + Math.random() * 2, spin: new THREE.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8) });
  return K.left ? 'Splash! Into the Gratitude Well' : 'All the snowballs are in the well · a new pile in two minutes';
}
// 7 Dec: "Thank you" rises out of the well in a neon colour, a new colour, size and direction for every snowball
const NEON = ['#ff2bd6', '#00f0ff', '#39ff14', '#ffe600', '#ff6a00', '#b026ff', '#ff3864', '#00ffa3'];
function wordTex(col) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d');
  g.font = 'italic 700 120px "Brush Script MT","Snell Roundhand","Segoe Script",Georgia,cursive'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const [blur, a] of [[48, 0.9], [24, 1], [10, 1]]) { g.shadowColor = col; g.shadowBlur = blur; g.globalAlpha = a; g.fillStyle = col; g.fillText('Thank you', 512, 128); }   // the glow of a neon tube
  g.shadowBlur = 0; g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.globalAlpha = 0.85; g.fillText('Thank you', 512, 128);   // its white-hot core
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const wordTexs = {};
function thankYou(p) {
  const col = NEON[(Math.random() * NEON.length) | 0], tex = wordTexs[col] || (wordTexs[col] = wordTex(col));
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 }));
  const size = (3.4 + Math.random() * 3.9) * 1.5,   /* 7 Dec: 30% bigger, then 50% more */ a = Math.random() * 6.28, out = 0.3 + Math.random() * 1.1;
  sp.material.rotation = (Math.random() - 0.5) * 1.2; sp.position.set(p.x, 1.2, p.z); sp.renderOrder = 20; K.scene.add(sp);
  K.words.push({ sp, size, v: new THREE.Vector3(Math.cos(a) * out, 1.2 + Math.random() * 1.3, Math.sin(a) * out), spin: (Math.random() - 0.5) * 0.6, t: 0, T: 2.6 + Math.random() * 1.2 });
}
// 7 Dec: a big, deep plonk as the snowball drops into the well's water, with a hollow echo off the stone
function plonk() { const io = Music.sfx(2.2); if (!io) return; const { ctx, out } = io, t0 = ctx.currentTime;
  const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(520, t0); o.frequency.exponentialRampToValueAtTime(95, t0 + 0.22);   // the drop: a falling bubble tone
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(1.0, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.5); o.connect(g).connect(out); o.start(t0); o.stop(t0 + 0.55);
  const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.setValueAtTime(70, t0); o2.frequency.exponentialRampToValueAtTime(42, t0 + 0.3);   // the thump of the water
  const g2 = ctx.createGain(); g2.gain.setValueAtTime(0.9, t0); g2.gain.exponentialRampToValueAtTime(0.001, t0 + 0.4); o2.connect(g2).connect(out); o2.start(t0); o2.stop(t0 + 0.45);
  const n = ctx.sampleRate * 0.25 | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / n * 9);   // the splash
  const s = ctx.createBufferSource(); s.buffer = b; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 0.7; const g3 = ctx.createGain(); g3.gain.value = 0.35; s.connect(bp).connect(g3).connect(out); s.start(t0 + 0.01);
  const dl = ctx.createDelay(1); dl.delayTime.value = 0.16; const fb = ctx.createGain(); fb.gain.value = 0.42; const dg = ctx.createGain(); dg.gain.value = 0.5;   // the echo in the well shaft
  g.connect(dl); dl.connect(fb).connect(dl); dl.connect(dg).connect(out); setTimeout(() => { try { dl.disconnect(); fb.disconnect(); } catch (e) {} }, 3000); }
function puff(p) {
  plonk(); thankYou(p);
  if (!puffTex) puffTex = puffTexture();
  const N = 40, pos = new Float32Array(N * 3), vel = []; for (let i = 0; i < N; i++) { pos.set([p.x, p.y, p.z], i * 3); vel.push(new THREE.Vector3((Math.random() - 0.5) * 2.4, Math.random() * 2.2, (Math.random() - 0.5) * 2.4)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: puffTex, size: 0.22, transparent: true, depthWrite: false, color: 0xeef4ff })); pts.frustumCulled = false; K.scene.add(pts); K.puffs.push({ pts, vel, life: 1 });
}
export function tick(dt) {
  for (let i = K.flying.length - 1; i >= 0; i--) {
    const f = K.flying[i]; f.t += dt; const k = Math.min(1, f.t / f.T);
    f.s.b.position.lerpVectors(f.from, f.to, k); f.s.b.position.y += Math.sin(k * Math.PI) * f.H;
    f.s.b.rotation.x += f.spin.x * dt; f.s.b.rotation.y += f.spin.y * dt; f.s.b.rotation.z += f.spin.z * dt;
    if (k >= 1) { f.s.b.visible = false; puff(f.to); K.flying.splice(i, 1); if (!K.left && !K.flying.length) { K.root.visible = false; K.away = 0; } }
  }
  for (let i = K.puffs.length - 1; i >= 0; i--) {
    const q = K.puffs[i], pa = q.pts.geometry.attributes.position; q.life -= dt * 1.1;
    for (let j = 0; j < q.vel.length; j++) { q.vel[j].y -= 4 * dt; pa.setXYZ(j, pa.getX(j) + q.vel[j].x * dt, Math.max(0.05, pa.getY(j) + q.vel[j].y * dt), pa.getZ(j) + q.vel[j].z * dt); }
    pa.needsUpdate = true; q.pts.material.opacity = Math.max(0, q.life);
    if (q.life <= 0) { K.scene.remove(q.pts); q.pts.geometry.dispose(); q.pts.material.dispose(); K.puffs.splice(i, 1); }
  }
  for (let i = K.words.length - 1; i >= 0; i--) {
    const w = K.words[i]; w.t += dt; const k = w.t / w.T;
    w.sp.position.addScaledVector(w.v, dt); w.v.multiplyScalar(1 - dt * 0.35); w.sp.material.rotation += w.spin * dt;
    const sc = w.size * (0.35 + 0.65 * Math.min(1, w.t * 2.5)); w.sp.scale.set(sc, sc / 4, 1);
    w.sp.material.opacity = Math.min(1, w.t * 4) * Math.min(1, (1 - k) * 2.5);
    if (k >= 1) { K.scene.remove(w.sp); w.sp.material.dispose(); K.words.splice(i, 1); }
  }
  if (K.away >= 0) { K.away += dt; if (K.away > 120) {   // a new pile
    K.away = -1; for (const s of K.balls) { K.root.add(s.b); s.b.position.copy(s.pos); s.b.quaternion.copy(s.quat); s.b.visible = true; s.thrown = false; } K.left = K.balls.length; K.root.visible = true; } }
}
export function hintSpots(out, px, pz) { if (K.root && K.root.visible && Math.hypot(px - K.at.x, pz - K.at.z) < 5) out.push({ key: 'snowballs', text: 'Click a snowball to throw it into the Gratitude Well', x: K.at.x, y: 1.0, z: K.at.z, range: 5 }); }
export const _state = () => ({ left: K.left, flying: K.flying.length, away: K.away });
