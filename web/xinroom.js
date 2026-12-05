// The X-In room (5 Dec), after Mathilda's picture: upstairs on the right, a room for skin refreshment and for watching
// films. Cream marble, four white leather treatment loungers on gold-edged plinths facing a huge screen with a winter fjord,
// a marble vanity with two backlit mirrors, a crystal chandelier, cream pilasters, an olive tree and white hydrangeas, and
// warm light glowing from the coves (furniture made in Blender: st/xin/XIn_Set.json). The walls are not for changing here;
// instead the room has five lights: clean white, cosy yellow, dark blue TV, dark cosy TV and cinema.
import * as THREE from 'three';
import { obstacles, xinM, roomIdAt } from './siderooms.js';
import * as Lights from './lights.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';

const R = { x0: 10.9, x1: 18.5, z0: -11.4, z1: -2.2, y0: 3.6, h: 3.7 };
const SCREEN = { z: -6.8, w: 6.0, h: 2.4, y: 3.6 + 1.62 };
export const PRESETS = [
  { key: 'white', name: 'Clean white', k: 1.0, tint: [1.0, 1.0, 1.03], light: [0xf3f6ff, 2.8], cove: [1.9, 1.85, 1.75], chand: 1, screenLight: 0.4 },
  { key: 'cosy', name: 'Cosy yellow', k: 0.78, tint: [1.06, 0.92, 0.7], light: [0xffc27e, 2.6], cove: [2.4, 1.6, 0.75], chand: 1, screenLight: 0.4 },
  { key: 'bluetv', name: 'Dark blue TV', k: 0.26, tint: [0.55, 0.66, 1.2], light: [0x3f5fd0, 1.3], cove: [0.35, 0.55, 1.9], chand: 0, screenLight: 1.4 },
  { key: 'cosytv', name: 'Dark cosy TV', k: 0.3, tint: [1.05, 0.76, 0.5], light: [0xff9a4c, 1.1], cove: [1.5, 0.75, 0.3], chand: 0, screenLight: 1.3 },
  { key: 'cinema', name: 'Cinema', k: 0.07, tint: [0.7, 0.7, 0.85], light: [0x202030, 0.15], cove: [0, 0, 0], chand: 0, screenLight: 1.8 }
];
const KEY = 'stm-manor-xin';
let cur = 'cosy'; try { cur = localStorage.getItem(KEY) || 'cosy'; } catch (e) {}
const tinted = [];   // { mat, e: base emissive, c: base colour }
let lamps = [], coveMats = [], chandMats = [], crystalMats = [], screenMat = null, screenLight = null, ui = null, t = 0, built = false, isOn = true;

const keep = m => { if (m && m.emissive && !tinted.find(x => x.mat === m)) tinted.push({ mat: m, e: m.emissive.clone(), c: m.color.clone() }); return m; };
export const get = () => cur;
export function set(k) { cur = k; try { localStorage.setItem(KEY, k); } catch (e) {} apply(); paintUi(); }
function apply() {
  const p = PRESETS.find(x => x.key === cur) || PRESETS[1], on = isOn, k = on ? p.k : Math.min(p.k, 0.12), tint = new THREE.Color(...p.tint);
  const ck = 0.05 + 0.95 * Math.min(1, k);   // the surfaces themselves darken too (the hall's daylight reaches in)
  for (const x of tinted) { x.mat.emissive.copy(x.e).multiply(tint).multiplyScalar(k); x.mat.color.copy(x.c).multiply(tint).multiplyScalar(ck); if (x.mat.envMapIntensity !== undefined) x.mat.envMapIntensity = 0.15 + 0.85 * ck; }
  crystalMats.forEach(m => m.color.setRGB(0.95 * ck + 0.05, 0.97 * ck + 0.03, ck));
  lamps.forEach((l, i) => { l.color.set(p.light[0]); l.intensity = on ? p.light[1] * (i ? 0.6 : 1) : 0; });
  coveMats.forEach(m => m.color.setRGB(...(on ? p.cove : [0, 0, 0]).map(v => v * 1)));
  chandMats.forEach(m => m.color.setRGB(...(on && p.chand ? [2.2, 1.9, 1.4] : [0.7, 0.68, 0.64])));
  crystalMats.forEach(m => m.emissiveIntensity = on && p.chand ? 0.35 : 0.03);
  if (screenLight) screenLight.intensity = p.screenLight;
}

export function build({ scene, env }) {
  const g = new THREE.Group(); g.name = 'XIn_Room'; scene.add(g);
  if (xinM) ['wall', 'trim', 'ceiling', 'floor'].forEach(n => keep(xinM[n]));
  const L = (c, e, x = {}) => keep(new THREE.MeshLambertMaterial({ color: c, emissive: e, ...x }));
  const add = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
  // the screen on the outer wall, in a slim black frame, with warm light glowing round it
  const tex = new THREE.TextureLoader().load('st/xin/fjord.webp'); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.repeat.set(0.96, 0.96); tex.offset.set(0.02, 0.02);
  screenMat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.05, 1.05, 1.08) });
  const sx = R.x1 - 0.06;
  const coveTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const q = c.getContext('2d'); const gr = q.createRadialGradient(32, 32, 10, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const glow = () => { const m = new THREE.MeshBasicMaterial({ map: coveTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffffff }); coveMats.push(m); return m; };
  add(new THREE.PlaneGeometry(SCREEN.w + 0.9, SCREEN.h + 0.9), glow(), sx + 0.03, SCREEN.y, SCREEN.z, -Math.PI / 2);
  add(new THREE.BoxGeometry(0.05, SCREEN.h + 0.08, SCREEN.w + 0.08), new THREE.MeshLambertMaterial({ color: 0x111114 }), sx, SCREEN.y, SCREEN.z);
  add(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h), screenMat, sx - 0.03, SCREEN.y, SCREEN.z, -Math.PI / 2);
  screenLight = new THREE.PointLight(0x8a96d8, 1.0, 9, 1.4); screenLight.position.set(sx - 1.6, SCREEN.y, SCREEN.z); g.add(screenLight);
  // cove light all round the ceiling, just under the cornice
  const coveY = R.y0 + R.h - 0.42;
  for (const [w, x, z, ry] of [[R.x1 - R.x0, (R.x0 + R.x1) / 2, R.z0 + 0.03, 0], [R.x1 - R.x0, (R.x0 + R.x1) / 2, R.z1 - 0.03, Math.PI], [R.z1 - R.z0, R.x0 + 0.03, (R.z0 + R.z1) / 2, Math.PI / 2], [R.z1 - R.z0, R.x1 - 0.03, (R.z0 + R.z1) / 2, -Math.PI / 2]])
    add(new THREE.PlaneGeometry(w, 0.5), glow(), x, coveY, z, ry);
  // two backlit mirrors over the vanity, with glass sconces between and beside them
  const mirrorTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 192; const q = c.getContext('2d'); const gr = q.createLinearGradient(0, 0, 128, 192); gr.addColorStop(0, '#d9d3c8'); gr.addColorStop(0.5, '#f3eee5'); gr.addColorStop(1, '#bdb6aa'); q.fillStyle = gr; q.fillRect(0, 0, 128, 192);
    q.fillStyle = 'rgba(255,255,255,.35)'; q.beginPath(); q.moveTo(20, 0); q.lineTo(60, 0); q.lineTo(10, 192); q.lineTo(-30, 192); q.fill(); const t2 = new THREE.CanvasTexture(c); t2.colorSpace = THREE.SRGBColorSpace; return t2; })();
  const mirror = new THREE.MeshStandardMaterial({ map: mirrorTex, metalness: 0.6, roughness: 0.08, envMap: env || null, emissive: 0x3a3630 }); keep(mirror);
  const gold = L(0xd4ad62, 0x5a4218);
  for (const x of [13.0, 14.6]) {
    add(new THREE.PlaneGeometry(1.25, 1.75), glow(), x, R.y0 + 1.95, R.z0 + 0.02);
    add(new THREE.BoxGeometry(1.08, 1.55, 0.03), gold, x, R.y0 + 1.95, R.z0 + 0.03);
    add(new THREE.PlaneGeometry(1.0, 1.47), mirror, x, R.y0 + 1.95, R.z0 + 0.05);
  }
  const sconce = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.9, 1.4) }); chandMats.push(sconce);
  for (const x of [12.2, 13.8, 15.4]) { add(new THREE.CylinderGeometry(0.05, 0.05, 0.36, 14), sconce, x, R.y0 + 2.05, R.z0 + 0.1); add(new THREE.BoxGeometry(0.06, 0.06, 0.06), gold, x, R.y0 + 1.84, R.z0 + 0.07); }
  // lights: a main light and a soft fill
  const main = new THREE.PointLight(0xffffff, 2, 12, 1.3); main.position.set(14.7, R.y0 + 2.7, -6.8); g.add(main);
  const fill = new THREE.PointLight(0xffffff, 1, 9, 1.5); fill.position.set(12.0, R.y0 + 2.2, -9.5); g.add(fill);
  lamps = [main, fill];
  // the Blender furniture
  fetch('st/xin/XIn_Set.json').then(r => r.json()).then(j => new Promise((ok, no) => {
    const bin = atob(j.glb), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', gl => ok(gl.scene), no);
  })).then(set => {
    const mats = {};
    const own = (m) => {   // Lambert copies that the lighting can tint; crystal and gold keep a little shine
      const n = m.name || ''; if (mats[n]) return mats[n];
      let out;
      if (/Crystal/.test(n)) { out = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, metalness: 0.1, roughness: 0.02, transparent: true, opacity: 0.7, envMap: env || null, emissive: 0xffe6b8, emissiveIntensity: 0.3 }); crystalMats.push(out); }
      else if (/Glass/.test(n)) out = new THREE.MeshStandardMaterial({ color: 0xe8f0f0, roughness: 0.05, transparent: true, opacity: 0.35, envMap: env || null });
      else if (/Flame/.test(n)) out = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.7, 0.8) });
      else if (/Gold/.test(n)) out = keep(new THREE.MeshStandardMaterial({ color: 0xd8b26a, metalness: 0.85, roughness: 0.28, envMap: env || null, emissive: 0x4a3612 }));
      else { const c = m.color.clone(); out = L(c, c.clone().multiplyScalar(n === 'XI_Leaf' || n === 'XI_Bark' ? 0.35 : 0.62)); }
      return (mats[n] = out);
    };
    const put = (name, x, z, ry = 0, y = R.y0) => { const src = set.getObjectByName(name); if (!src) return null; const o = src.clone(true); o.position.set(x, y, z); o.rotation.y = ry; o.traverse(m => { if (m.isMesh) m.material = own(m.material); }); g.add(o); return o; };
    // four loungers facing the screen
    for (const [x, z] of [[12.9, -7.9], [12.9, -5.7], [15.6, -9.0], [15.6, -4.6]]) { put('Lounger', x, z); obstacles.push({ x0: x - 1.08, x1: x + 1.08, z0: z - 0.42, z1: z + 0.42, level: 1 }); }
    put('Vanity', 13.8, R.z0 + 0.32); obstacles.push({ x0: 12.15, x1: 15.45, z0: R.z0, z1: R.z0 + 0.68, level: 1 });
    put('Chandelier', 14.7, -6.8, 0, R.y0 + R.h);
    for (const z of [SCREEN.z - SCREEN.w / 2 - 0.45, SCREEN.z + SCREEN.w / 2 + 0.45]) put('Pilaster', R.x1, z, Math.PI / 2);
    for (const x of [11.75, 15.85]) put('Pilaster', x, R.z0, Math.PI);
    put('Olive_Tree', 17.8, -2.85); obstacles.push({ x0: 17.45, x1: 18.5, z0: -3.2, z1: -2.2, level: 1 });
    put('Side_Table', 11.65, -3.0); obstacles.push({ x0: 11.15, x1: 12.15, z0: -3.5, z1: -2.5, level: 1 });
    apply();
  }).catch(e => console.warn('X-In set', e));
  // the room's lights switch with the house's light switches too (the chandelier)
  Lights.register({ id: 'xinLights', name: 'the lights in the X-In room', scene: 'boutique', meshes: Lights.hits(g, [[14.7, R.y0 + R.h - 0.6, -6.8, 0.7]]), set: on => { isOn = on; apply(); } });
  built = true; apply();
  return g;
}

// the screen drifts slowly, like a film; the little panel shows while you are in the room
export function tick(dt, x, z, level, active) {
  if (!built) return;
  t += dt;
  if (screenMat) { const m = screenMat.map; m.offset.set(0.02 + 0.018 * Math.sin(t * 0.05), 0.02 + 0.01 * Math.sin(t * 0.037)); }
  const inside = active && level === 1 && roomIdAt(x, z, 1) === 'xin';
  if (inside && !ui) showUi(); else if (!inside && ui) { ui.remove(); ui = null; }
}
function showUi() {
  if (!document.getElementById('xinCss')) { const st = document.createElement('style'); st.id = 'xinCss'; st.textContent = `.xin-ui{position:fixed;left:12px;top:96px;z-index:3;background:#fbf6ecee;border:1px solid #d9c49c;border-radius:14px;padding:10px 12px;box-shadow:0 8px 24px #0003;font-family:Georgia,serif;max-width:min(220px,60vw)}
.xin-ui b{display:block;font:italic 600 15px Georgia,serif;color:#5a4630;margin-bottom:6px}.xin-ui .xb{display:flex;flex-direction:column;gap:5px}
.xin-ui button{min-height:36px;border-radius:999px;border:1px solid #cdb68c;background:#fffaf0;color:#3f3226;font:14px Georgia,serif;cursor:pointer;text-align:left;padding:0 12px}
.xin-ui button[aria-pressed=true]{background:#e8cf94;border-color:#b8924c}
body.touchui .xin-ui{top:auto;bottom:calc(var(--navh,150px) + 12px)}`; document.head.appendChild(st); }
  ui = document.createElement('section'); ui.className = 'xin-ui'; ui.setAttribute('aria-label', 'X-In room lights');
  ui.innerHTML = `<b>X-In · light</b><div class="xb">${PRESETS.map(p => `<button type="button" data-k="${p.key}">${p.name}</button>`).join('')}</div>`;
  ui.addEventListener('pointerdown', e => e.stopPropagation());
  ui.querySelectorAll('button').forEach(b => b.onclick = () => set(b.dataset.k));
  document.body.appendChild(ui); paintUi();
}
function paintUi() { if (ui) ui.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === cur))); }
