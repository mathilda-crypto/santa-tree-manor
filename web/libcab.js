// The library bookcase's cupboards (7 Dec): click one of the six doors under the shelves and it swings open and Mathilda's
// old mobile phones spill out onto the floor, and "Easier than reading?" floats up in that cupboard's own colour.
// Click again and it closes. The doors are drawn over the Blender bookcase (Salon_Set: Bookcase), which stays as it is.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';

const N = 6, W = 0.65, X0 = -1.95, Y0 = 0.2, Y1 = 0.78, ZF = 0.472;   // in the bookcase's own frame: six doors, 0.65 wide, its front at z 0.47
const COLORS = ['#ff4fa3', '#36c5f0', '#ffd23f', '#6fdc8c', '#b07cff', '#ff7a3d'];
const cabs = [], hits = [], arrows = [];
const rnd = Math.random;
function arrowTex() {   // 7 Dec: a hot-pink arrow pointing left, with its words inside
  const c = document.createElement('canvas'); c.width = 1200; c.height = 400; const g = c.getContext('2d');
  g.shadowColor = 'rgba(255,60,150,0.9)'; g.shadowBlur = 30;
  const gr = g.createLinearGradient(0, 0, 1200, 0); gr.addColorStop(0, '#ff2e8a'); gr.addColorStop(1, '#ff7ab8'); g.fillStyle = gr;
  g.beginPath(); g.moveTo(40, 200); g.lineTo(250, 40); g.lineTo(250, 120); g.lineTo(1160, 120); g.lineTo(1160, 280); g.lineTo(250, 280); g.lineTo(250, 360); g.closePath(); g.fill();
  g.shadowBlur = 0; g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,0.85)'; g.stroke();
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; let f = 84; g.font = `800 ${f}px Georgia, serif`;
  const T = 'Read a 200 page book now'; const w = g.measureText(T).width; if (w > 860) { f = Math.floor(f * 860 / w); g.font = `800 ${f}px Georgia, serif`; }
  g.fillText(T, 705, 204);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function wordTex(col) {   // 7 Dec: wide enough that the first letter is never cut off
  const c = document.createElement('canvas'); c.width = 1400; c.height = 400; const g = c.getContext('2d'), T = 'Easier than reading?';
  let fs = 104; g.font = `900 italic ${fs}px Georgia, serif`; const w = g.measureText(T).width; if (w > 1240) { fs = Math.floor(fs * 1240 / w); g.font = `900 italic ${fs}px Georgia, serif`; }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 16; g.lineJoin = 'round'; g.strokeStyle = 'rgba(20,10,30,.85)'; g.strokeText(T, 700, 122);
  const gr = g.createLinearGradient(0, 50, 0, 190); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, col); gr.addColorStop(1, col);
  g.fillStyle = gr; g.fillText(T, 700, 122);
  const T2 = 'or rather have a dopamine-scrolling rush';   // 7 Dec: the second line, hot pink into red-orange
  let f2 = 76; g.font = `800 italic ${f2}px Georgia, serif`; const w2 = g.measureText(T2).width; if (w2 > 1280) { f2 = Math.floor(f2 * 1280 / w2); g.font = `800 italic ${f2}px Georgia, serif`; }
  g.lineWidth = 12; g.strokeText(T2, 700, 292); const g2 = g.createLinearGradient(700 - w2 / 2, 0, 700 + w2 / 2, 0); g2.addColorStop(0, '#ff5fa8'); g2.addColorStop(0.5, '#ff2e4d'); g2.addColorStop(1, '#ff7a1f'); g.fillStyle = g2; g.fillText(T2, 700, 292);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// 7 Dec: Mathilda's phones (Blender: rooms/phones_7dec/Phone_Cabinet_Spill_3D.blend): 28 old phones spilling out of a cupboard, as she
// animated them; fitted to these smaller cupboards: 0.65 of the size, the spill kept within the door's width and dropped to the floor
const PS = 0.65;
let phoneSet = null, phoneClip = null;
function loadPhones() {
  fetch('st/rooms/Phone_Spill.json').then(r => r.json()).then(j => new Promise((ok, no) => {
    const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', ok, no);
  })).then(gl => {
    phoneSet = gl.scene; phoneSet.traverse(m => { if (!m.isMesh || !m.material || m.material.userData.lit) return; const mt = m.material; mt.userData.lit = true;   // real plastic, glass and metal: the materials as made, with the room's reflections
      if (ENV) { mt.envMap = ENV; mt.envMapIntensity = 1.1; }
      const screen = /Display|LCD/.test(mt.name); if (mt.emissive) mt.emissive.copy(mt.color).multiplyScalar(screen ? 0.55 : 0.07); if (screen) mt.roughness = Math.min(mt.roughness, 0.15); });
    const clip = gl.animations[0]; if (!clip) return;
    const FRONT = 0.53, drop = Y0 / PS, LIM = (W / 2 - 0.075) / PS;
    for (const tr of clip.tracks) if (tr.name.endsWith('.position')) { const v = tr.values;
      for (let i = 0; i < v.length; i += 3) { const out = Math.min(1, Math.max(0, (v[i + 2] - FRONT) / 0.6)); v[i] *= 0.35 + 0.45 * out; v[i + 1] -= drop * out;
        if (v[i + 2] * PS < W + 0.06 && v[i + 1] * PS + Y0 > 0.12) v[i] = Math.max(-LIM, Math.min(LIM, v[i])); } }   // 7 Dec: while level with the open doors, stay between them
    phoneClip = clip;
  }).catch(e => console.warn('phones', e));
}
let ENV = null, spot = null, root = null;
export function build(o, M, env) {
  ENV = env || null; root = o;
  spot = new THREE.PointLight(0xffe2b8, 0, 4.5, 1.4); o.add(spot);   // a warm light on the spilled phones
  loadPhones();
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hole = new THREE.MeshBasicMaterial({ color: 0x170d07 });
  for (let i = 0; i < N; i++) {
    const x0 = X0 + i * W + 0.012, x1 = x0 + W - 0.024, left = i % 2 === 0, hx = left ? x0 : x1, w = x1 - x0, h = Y1 - Y0;
    const hit = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), hitMat); hit.position.set((x0 + x1) / 2, (Y0 + Y1) / 2, ZF + 0.02); hit.userData.cab = i; o.add(hit); hits.push(hit);
    const inner = new THREE.Mesh(new THREE.PlaneGeometry(w, h), hole); inner.position.set((x0 + x1) / 2, (Y0 + Y1) / 2, ZF + 0.04);   // 7 Dec: in front of the bookcase's own brass knobs, so they are hidden while it is open inner.visible = false; o.add(inner);   // the dark inside
    const piv = new THREE.Group(); piv.position.set(hx, Y0, ZF + 0.006); piv.visible = false; o.add(piv);   // the door, hinged at its outer edge
    const sx = left ? 1 : -1, leaf = new THREE.Group(); piv.add(leaf);
    const bx = (m, ww, hh, d, cx, cy, cz) => { const b = new THREE.Mesh(new THREE.BoxGeometry(ww, hh, d), m); b.position.set(cx, cy, cz); leaf.add(b); };
    bx(M.walnutD, w, h, 0.022, sx * w / 2, h / 2, 0.011);                               // the frame
    bx(M.walnut, w - 0.1, h - 0.1, 0.012, sx * w / 2, h / 2, 0.028);                    // the panel
    for (const kz of [0.04, -0.012]) { const kn = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), M.brass); kn.position.set(sx * (w - 0.06), h * 0.72, kz); leaf.add(kn); }   // 7 Dec: a knob on both faces, so you see it when the door stands open
    const slot = new THREE.Group(); slot.position.set((x0 + x1) / 2, Y0, ZF + 0.008); slot.scale.setScalar(PS); o.add(slot);   // where the phones go
    const word = new THREE.Sprite(new THREE.SpriteMaterial({ map: wordTex(COLORS[i]), transparent: true, depthTest: false, depthWrite: false, toneMapped: false, opacity: 0 }));
    word.renderOrder = 40; word.scale.set(1.35, 0.386, 1); word.position.set((x0 + x1) / 2, Y1 + 0.35, ZF + 0.5); word.visible = false; o.add(word);
    const arrow = new THREE.Sprite(new THREE.SpriteMaterial({ map: arrowTex(), transparent: true, depthTest: false, depthWrite: false, toneMapped: false, opacity: 0 }));   // 7 Dec: a pink arrow: read a 200 page book now
    arrow.renderOrder = 41; arrow.scale.set(0.9, 0.3, 1); arrow.position.set((x0 + x1) / 2 - 1.1, Y1 + 0.42, ZF + 0.5); arrow.visible = false; arrow.userData.arrow = true; o.add(arrow); arrows.push(arrow);
    cabs.push({ piv, inner, slot, word, arrow, sx, open: 0, target: 0, t: 0, phones: null, mixer: null });
  }
}
// 7 Dec: where to stand to see the phones spill: a step back and to the side, looking down at the floor in front of the cupboard
let lastView = null;
export const takeView = () => { const v = lastView; lastView = null; return v; };
function viewFor(c) {
  const cx = c.slot.position.x, eye = root.localToWorld(new THREE.Vector3(cx + 1.1, 0, ZF + 2.5)), at = root.localToWorld(new THREE.Vector3(cx, 0, ZF + 0.55));
  return { x: eye.x, z: eye.z, yaw: Math.atan2(at.x - eye.x, -(at.z - eye.z)), pitch: -0.42 };
}
export function handleClick(ray) {
  { const a = ray.intersectObjects(arrows.filter(q => q.visible && q.material.opacity > 0.3), false)[0]; if (a) { lastView = 'wonder'; return 'Alice’s Adventures in Wonderland, 200 pages · click the screen to read'; } }   // 7 Dec: the arrow turns you to the Alice screen
  const h = ray.intersectObjects(hits, false)[0]; if (!h || h.distance > 6) return null;
  const c = cabs[h.object.userData.cab]; c.target = c.target ? 0 : 1; c.t = 0;
  if (c.target) { c.piv.visible = c.inner.visible = c.word.visible = c.arrow.visible = true; spot.position.set(c.slot.position.x, 1.1, ZF + 0.9); spot.intensity = 3.2;
    if (phoneSet && !c.phones) { c.phones = phoneSet.clone(true); c.slot.add(c.phones); if (phoneClip) { c.mixer = new THREE.AnimationMixer(c.phones); const a = c.mixer.clipAction(phoneClip); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.play(); } }
    lastView = viewFor(c); return 'Easier than reading?'; }
  return 'The cupboard closes';
}
const m4 = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), pv = new THREE.Vector3();
export function tick(dt) {
  for (const c of cabs) {
    if (!c.piv.visible) continue; c.t += dt;
    c.open += ((c.target ? 1 : 0) - c.open) * Math.min(1, dt * 5);
    c.piv.rotation.y = -c.sx * 1.6 * c.open;   // 7 Dec: square to the bookcase, so no phone flies through it
    if (c.target) {   // the phones that spill out drop to the floor; the words rise and shimmer
      if (c.mixer) c.mixer.update(dt);
      const w = Math.min(1, Math.max(0, (c.t - 0.5) * 2)); c.word.material.opacity = w; c.word.position.y = Y1 + 0.38 + w * 0.15 + Math.sin(c.t * 2.2) * 0.02;
      const s = 1 + 0.04 * Math.sin(c.t * 4); c.word.scale.set(1.35 * s, 0.386 * s, 1);
      const wa = Math.min(1, Math.max(0, (c.t - 0.8) * 2)); c.arrow.material.opacity = wa; c.arrow.position.y = c.word.position.y + 0.05; c.arrow.position.x = c.word.position.x - 1.1 - Math.abs(Math.sin(c.t * 3)) * 0.06;   // the arrow nudges left
    } else {
      c.word.material.opacity = Math.max(0, c.word.material.opacity - dt * 4); c.arrow.material.opacity = Math.max(0, c.arrow.material.opacity - dt * 4);
      if (c.open < 0.02) { if (!cabs.some(q => q.target)) spot.intensity = 0; c.piv.visible = c.inner.visible = c.word.visible = c.arrow.visible = false; c.open = 0; if (c.phones) { c.slot.remove(c.phones); c.phones = null; c.mixer = null; } }
    }
  }
}
export const _state = () => cabs.map(c => +c.open.toFixed(2));
export function _open(i) { const c = cabs[i], R = new THREE.Raycaster(), p = c.slot.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.3, 0)); R.set(p.clone().add(new THREE.Vector3(0, 0, 0)), new THREE.Vector3(0, -1, 0)); c.target = 1; c.t = 0; c.piv.visible = c.inner.visible = c.word.visible = c.arrow.visible = true; spot.position.set(c.slot.position.x, 1.1, ZF + 0.9); spot.intensity = 3.2;
  if (phoneSet && !c.phones) { c.phones = phoneSet.clone(true); c.slot.add(c.phones); if (phoneClip) { c.mixer = new THREE.AnimationMixer(c.phones); const a = c.mixer.clipAction(phoneClip); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.play(); } } return viewFor(c); }   // for testing
export const _arrow = i => { const a = cabs[i].arrow, w = cabs[i].word; return { t: +cabs[i].t.toFixed(2), wop: +w.material.opacity.toFixed(2), same: a.material === w.material, vis: a.visible, op: +a.material.opacity.toFixed(2), pos: a.getWorldPosition(new THREE.Vector3()).toArray().map(v => +v.toFixed(2)), word: w.getWorldPosition(new THREE.Vector3()).toArray().map(v => +v.toFixed(2)), wv: w.visible }; };
