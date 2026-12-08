// The X-In room (5 Dec), after Mathilda's picture: upstairs on the right, a room for skin refreshment and for watching
// films. Cream marble, four white leather treatment loungers on gold-edged plinths facing a huge screen with a winter fjord,
// a marble vanity with two backlit mirrors, a crystal chandelier, cream pilasters, an olive tree and white hydrangeas, and
// warm light glowing from the coves (furniture made in Blender: st/xin/XIn_Set.json). The walls are not for changing here;
// instead the room has five lights: clean white, cosy yellow, dark blue TV, dark cosy TV and cinema.
import { showFlyer } from './jet.js';   // 6 Dec: the fact flyer
import * as THREE from 'three';
import { obstacles, xinM, roomIdAt } from './siderooms.js';
import * as Lights from './lights.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
import * as Screens from './screens.js';
import { lang } from './i18n.js';
import * as Tap from './xintap.js';   // 7 Dec (evening): clouds of life from the vanity's taps
import { load as loadSet } from './roomsets.js';
import { tuneOlive, OLIVE_K } from './flowers.js';

const R = { x0: 10.9, x1: 18.5, z0: -11.4, z1: -2.2, y0: 3.6, h: 3.7 };
const SCREEN = { z: -6.8, w: 6.0, h: 2.4, y: 3.6 + 1.62 };
export const PRESETS = [
  { key: 'white', name: 'Clean white', sub: 'Wellness Care', k: 1.18, tint: [1.0, 1.0, 1.02], light: [0xf6f8ff, 3.8], cove: [2.6, 2.55, 2.45], chand: 1, screenLight: 0.4, down: [0xf4f6ff, 1.6] },
  { key: 'cosy', name: 'Cosy yellow', sub: 'SPA', k: 0.78, tint: [1.06, 0.92, 0.7], light: [0xffc27e, 2.6], cove: [2.4, 1.6, 0.75], chand: 1, screenLight: 0.4, down: [0xffc070, 1.2] },
  { key: 'cosytv', name: 'Dark cosy', sub: 'Sitcom Lounge', k: 0.3, tint: [1.05, 0.76, 0.5], light: [0xff9a4c, 1.1], cove: [1.5, 0.75, 0.3], chand: 0, screenLight: 1.3, down: [0xff8a1e, 2.6] },
  { key: 'bluetv', name: 'Dark blue TV', sub: 'Game Lounge', k: 0.26, tint: [0.55, 0.66, 1.2], light: [0x3f5fd0, 1.3], cove: [0.35, 0.55, 1.9], chand: 0, screenLight: 1.4, down: [0x2f5bff, 2.6] },
  { key: 'cinema', name: 'Cinema', k: 0.07, tint: [0.7, 0.7, 0.85], light: [0x202030, 0.15], cove: [0, 0, 0], chand: 0, screenLight: 1.8, down: [0x000000, 0] }
];
const KEY = 'stm-manor-xin';
let cur = 'cosy'; try { cur = localStorage.getItem(KEY) || 'cosy'; } catch (e) {}
const tinted = [];   // { mat, e: base emissive, c: base colour }
let shown = 'white', lamps = [], coveMats = [], chandMats = [], crystalMats = [], downs = [], switchMeshes = [], screenMesh = null, view = 0, loungers = [], lpanel = null, picked = null, screenMat = null, screenLight = null, ui = null, t = 0, built = false, isOn = true;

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
  if (screenMat && shown !== cur) { shown = cur; showView(view, cur); }
  props();   // 7 Dec: game controllers in the Game Lounge, popcorn in the Cinema
  const dc = new THREE.Color(p.down[0]); downs.forEach(d => { d.light.color.copy(dc); d.light.intensity = on ? p.down[1] : 0; d.glow.color.copy(dc).multiplyScalar(on && p.down[1] ? 2.2 : 0.15); });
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
  screenMesh = add(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h), screenMat, sx - 0.03, SCREEN.y, SCREEN.z, -Math.PI / 2);
  try { view = +(localStorage.getItem(KEY + '-view') || 0) % Screens.VIEWS.length; } catch (e) {} if (view) showView(view);
  // three lights in the ceiling over the screen side: soft white, amber, blue or orange with the room's light
  for (const z of [-9.6, -6.8, -4.0]) {
    const glowM = new THREE.MeshBasicMaterial({ color: 0xffffff }); add(new THREE.CircleGeometry(0.13, 24), glowM, 16.6, R.y0 + R.h - 0.005, z).rotation.x = Math.PI / 2;
    add(new THREE.TorusGeometry(0.15, 0.02, 6, 24), new THREE.MeshLambertMaterial({ color: 0xd4ad62, emissive: 0x3a2a10 }), 16.6, R.y0 + R.h - 0.01, z).rotation.x = Math.PI / 2;
    const l = new THREE.PointLight(0xffffff, 1, 5, 1.6); l.position.set(16.6, R.y0 + R.h - 0.6, z); g.add(l); downs.push({ light: l, glow: glowM });
  }
  // a light switch by the door
  const plate = add(new THREE.BoxGeometry(0.03, 0.14, 0.09), new THREE.MeshLambertMaterial({ color: 0xf4efe6, emissive: 0xb9b2a4 }), R.x0 + 0.02, R.y0 + 1.25, -10.75);
  const knob = add(new THREE.BoxGeometry(0.04, 0.05, 0.03), new THREE.MeshLambertMaterial({ color: 0xd4ad62, emissive: 0x4a3612 }), R.x0 + 0.04, R.y0 + 1.25, -10.75);
  switchMeshes.push(plate, knob);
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
  aiMirror(g, 14.6, R.y0 + 1.95, R.z0 + 0.05);   // 8 Dec: the button on the second mirror
  const sconce = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.9, 1.4) }); chandMats.push(sconce);
  for (const x of [12.2, 13.8, 15.4]) { switchMeshes.push(add(new THREE.CylinderGeometry(0.05, 0.05, 0.36, 14), sconce, x, R.y0 + 2.05, R.z0 + 0.1)); add(new THREE.BoxGeometry(0.06, 0.06, 0.06), gold, x, R.y0 + 1.84, R.z0 + 0.07); }
  // lights: a main light and a soft fill
  const main = new THREE.PointLight(0xffffff, 2, 12, 1.3); main.position.set(14.7, R.y0 + 2.7, -6.8); g.add(main);
  const fill = new THREE.PointLight(0xffffff, 1, 9, 1.5); fill.position.set(12.0, R.y0 + 2.2, -9.5); g.add(fill);
  lamps = [main, fill];
  // the Blender furniture
  fetch('st/xin/XIn_Set.json').then(r => r.json()).then(j => new Promise((ok, no) => {
    const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();   /* j.u8: a packed model, already unpacked (index.html) */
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
    let saved = []; try { saved = JSON.parse(localStorage.getItem(KEY + '-loungers') || '[]'); } catch (e) {}
    [[12.6, -8.0], [12.6, -5.6], [15.95, -9.0], [15.95, -4.6]] /* 8 Dec: the two rows stand further apart, so you can walk between the chairs */.forEach(([x, z], i) => {
      const o = put('Lounger', x, z), st = saved[i] || { ry: 0, pose: 0 };
      // the back and the head rest turn about the hinge at the head end of the seat
      const pivot = new THREE.Group(); pivot.position.set(-0.4, 0.66, 0); o.add(pivot); o.updateMatrixWorld(true);
      for (const n of ['Back', 'Head']) { const c = o.getObjectByName(n); if (c) pivot.attach(c); }
      const ob = { level: 1 }; obstacles.push(ob);
      const L = { o, x, z, ry: st.ry, pose: st.pose, cur: st.pose, pivot, ob }; loungers.push(L); placeLounger(L); dress(L);
    });
    put('Chandelier', 14.7, -6.8, 0, R.y0 + R.h).traverse(m => { if (m.isMesh) switchMeshes.push(m); });
    { const v = put('Vanity', 13.8, R.z0 + 0.32); if (v) Tap.setup(v, g); }   // 7 Dec (evening): the taps
    obstacles.push({ x0: 12.15, x1: 15.45, z0: R.z0, z1: R.z0 + 0.68, level: 1 });
    for (const z of [SCREEN.z - SCREEN.w / 2 - 0.45, SCREEN.z + SCREEN.w / 2 + 0.45]) put('Pilaster', R.x1, z, Math.PI / 2);
    for (const x of [11.75, 15.85]) put('Pilaster', x, R.z0, Math.PI);
    loadSet('Olive_Set', 'flowers').then(sc => { const o = sc.getObjectByName('Flowers_olive').clone(true); tuneOlive(o); o.position.set(17.75, R.y0, -2.8); o.scale.setScalar(1.25 * OLIVE_K); g.add(o); });   // the olive tree in its gold urn
    obstacles.push({ x0: 17.3, x1: 18.5, z0: -3.3, z1: -2.2, level: 1 });
    put('Side_Table', 11.65, -3.0); obstacles.push({ x0: 11.15, x1: 12.15, z0: -3.5, z1: -2.5, level: 1 });
    apply();
  }).catch(e => console.warn('X-In set', e));
  // the room's lights switch with the house's light switches too (the chandelier)
  Lights.register({ id: 'xinLights', name: 'the lights in the X-In room', scene: 'boutique', meshes: switchMeshes.concat(Lights.hits(g, [[14.7, R.y0 + R.h - 0.7, -6.8, 0.9]])), set: on => { isOn = on; apply(); } });
  built = true; apply();
  return g;
}

// the screen drifts slowly, like a film; the little panel shows while you are in the room
// 6 Dec: GLOBOCAN 2024 (IARC with the American Cancer Society, July 2026): 20.6 million new cancer cases in 2024.
// WHO fact sheet "Childhood cancer" (2026): about 400,000 children and adolescents (0–19) develop cancer each year; in
// high-income countries more than 80% of children with cancer are cured.
const CANCER = {   // (6 Dec, Mathilda's wording) rising: 19.3 million new cases in 2020 (GLOBOCAN 2020), 20.6 million in 2024, 34 million a year expected by 2050
  en: ['More than 20 million', 'people are diagnosed with cancer every year, and the number is rising.', 'About 400,000 of them are children and teenagers. In high-income countries, over 80% of children with cancer are now cured.'],
  sv: ['Över 20 miljoner', 'människor får ett cancerbesked varje år, och antalet ökar.', 'Omkring 400 000 av dem är barn och tonåringar. I höginkomstländer botas i dag över 80 % av barnen med cancer.'],
  de: ['Mehr als 20 Millionen', 'Menschen erhalten jedes Jahr eine Krebsdiagnose, und die Zahl steigt.', 'Rund 400.000 davon sind Kinder und Jugendliche. In Ländern mit hohem Einkommen werden heute über 80 % der krebskranken Kinder geheilt.'],
  fi: ['Yli 20 miljoonaa', 'ihmistä saa syöpädiagnoosin joka vuosi, ja määrä kasvaa.', 'Heistä noin 400 000 on lapsia ja nuoria. Korkean tulotason maissa yli 80 % syöpää sairastavista lapsista paranee nykyään.'],
  nb: ['Over 20 millioner', 'mennesker får en kreftdiagnose hvert år, og tallet øker.', 'Rundt 400 000 av dem er barn og tenåringer. I høyinntektsland blir over 80 % av barn med kreft friske i dag.'],
  da: ['Over 20 millioner', 'mennesker får en kræftdiagnose hvert år, og tallet stiger.', 'Omkring 400.000 af dem er børn og teenagere. I højindkomstlande bliver over 80 % af børn med kræft i dag helbredt.'],
  es: ['Más de 20 millones', 'de personas reciben un diagnóstico de cáncer cada año, y la cifra aumenta.', 'Unos 400.000 son niños y adolescentes. En los países de ingresos altos, hoy se cura a más del 80 % de los niños con cáncer.'],
  pt: ['Mais de 20 milhões', 'de pessoas recebem um diagnóstico de cancro todos os anos, e o número está a aumentar.', 'Cerca de 400 mil são crianças e adolescentes. Nos países de rendimento elevado, hoje mais de 80% das crianças com cancro são curadas.']
};
export function showFact() { showFlyer(CANCER, 'cancer', 'heart'); }   // 6 Dec: from the bulb by the door
let wasIn = false, factAt = -1e9, factDue = 0;
export function tick(dt, x, z, level, active) {
  if (!built) return;
  t += dt;
  if (screenMat) { const m = screenMat.map; m.offset.set(0.02 + 0.018 * Math.sin(t * 0.05), 0.02 + 0.01 * Math.sin(t * 0.037)); }
  const inside = active && level === 1 && roomIdAt(x, z, 1) === 'xin';
  Tap.tick(dt, inside);
  if (inside && !wasIn && t - factAt > 90) { factAt = t; factDue = t + 1.6; }   // 6 Dec: a flyer drifts in soon after you walk in
  if (factDue && t > factDue) factDue = 0;   // 6 Dec (night): the flyer opens from the bulb by the door only
  wasIn = inside;
  tickLoungers(dt); miniControl(x, z, inside);
  if (inside && !ui) showUi(); else if (!inside && ui) { ui.remove(); ui = null; if (lpanel) { lpanel.remove(); lpanel = null; } }
}
function showUi() {
  if (!document.getElementById('xinCss')) { const st = document.createElement('style'); st.id = 'xinCss'; st.textContent = `.xin-ui{position:fixed;left:12px;top:96px;z-index:3;background:#fbf6ecee;border:1px solid #d9c49c;border-radius:14px;padding:10px 12px;box-shadow:0 8px 24px #0003;font-family:Georgia,serif;max-width:min(220px,60vw)}
.xin-ui button small{font-size:12px;color:#7a6448;font-style:italic}.xin-ui b{display:block;font:italic 600 15px Georgia,serif;color:#5a4630;margin-bottom:6px}.xin-ui .xb{display:flex;flex-direction:column;gap:5px}
.xin-ui button{min-height:36px;border-radius:999px;border:1px solid #cdb68c;background:#fffaf0;color:#3f3226;font:14px Georgia,serif;cursor:pointer;text-align:left;padding:0 12px}
.xin-ui button[aria-pressed=true]{background:#e8cf94;border-color:#b8924c}
body.touchui .xin-ui{top:auto;bottom:calc(var(--navh,150px) + 12px)}`; document.head.appendChild(st); }
  ui = document.createElement('section'); ui.className = 'xin-ui'; ui.setAttribute('aria-label', 'X-In room lights');
  ui.innerHTML = `<b>X-In · light</b><div class="xb">${PRESETS.map(p => `<button type="button" data-k="${p.key}">${p.name}${p.sub ? `<small> – ${p.sub}</small>` : ''}</button>`).join('')}</div>`;
  ui.addEventListener('pointerdown', e => e.stopPropagation());
  ui.querySelectorAll('button').forEach(b => b.onclick = () => set(b.dataset.k));
  document.body.appendChild(ui); paintUi();
}
function paintUi() { if (ui) ui.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === cur))); }

// ---- the screen: click it for the next view
function showView(i, look) {
  const pic = (look && Screens.lookPicture(look)) || Screens.picture(i);   /* 8 Dec: each light has its own picture; Clean white keeps the views */
  if (typeof pic === 'string') { const t = new THREE.TextureLoader().load(pic); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(0.96, 0.96); t.offset.set(0.02, 0.02); screenMat.map = t; }
  else { const t = new THREE.CanvasTexture(pic); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(0.96, 0.96); t.offset.set(0.02, 0.02); screenMat.map = t; }
  screenMat.needsUpdate = true;
}
// ---- 5 Dec (later): a small control on the lounger you stand by: ↺ ↻ turn it, ▲ ▼ sit it up / lay it down (no words)
let cam = null, mini = null, miniL = null;
export function setCamera(c) { cam = c; }
const ORDER = [2, 0, 1];   // lying flat → reclining → sitting up
function miniControl(px, pz, show) {
  if (!mini) {
    mini = document.createElement('div'); mini.className = 'xin-mini'; mini.hidden = true;
    mini.innerHTML = '<button type="button" data-a="l" aria-label="Turn left">↺</button><button type="button" data-a="u" aria-label="Sit up">▲</button><button type="button" data-a="d" aria-label="Lay down">▼</button><button type="button" data-a="r" aria-label="Turn right">↻</button>';
    const st = document.createElement('style'); st.textContent = '.xin-mini{position:fixed;z-index:4;display:flex;gap:4px;transform:translate(-50%,-100%);padding:4px;border-radius:999px;background:rgba(251,246,236,.82);box-shadow:0 3px 10px #0004}.xin-mini[hidden]{display:none}.xin-mini button{width:34px;height:34px;min-height:34px;padding:0;border-radius:50%;border:1px solid #cdb68c;background:#fffaf0;color:#5a4630;font-size:16px;cursor:pointer}';
    document.head.appendChild(st); document.body.appendChild(mini); mini.addEventListener('pointerdown', e => e.stopPropagation());
    mini.querySelectorAll('button').forEach(b => b.onclick = e => { e.stopPropagation(); const L = miniL; if (!L) return; const a = b.dataset.a;
      if (a === 'l' || a === 'r') L.ry += (a === 'l' ? 1 : -1) * Math.PI / 8;
      else { const k = ORDER.indexOf(L.pose); L.pose = ORDER[Math.max(0, Math.min(2, k + (a === 'u' ? 1 : -1)))]; }
      placeLounger(L); saveLoungers(); });
  }
  let best = null, bd = 3.0; if (show) for (const L of loungers) { const d = Math.hypot(L.x - px, L.z - pz); if (d < bd) { bd = d; best = L; } }
  miniL = best; mini.hidden = true; return;   // 7 Dec: the controls are on the lounger's side now (see dress)
  if (!best || !cam) { mini.hidden = true; return; }
  _mp.set(best.x, R.y0 + 1.0, best.z).project(cam);
  if (_mp.z > 1 || Math.abs(_mp.x) > 1.1 || Math.abs(_mp.y) > 1.1) { mini.hidden = true; return; }
  mini.hidden = false; mini.style.left = ((_mp.x + 1) / 2 * innerWidth) + 'px'; mini.style.top = ((1 - _mp.y) / 2 * innerHeight) + 'px';
}
const _mp = new THREE.Vector3();
// ---- the loungers: turn them, sit them up, recline, lie flat
const POSES = [0, -0.55, 0.5];   // recline (as made), sitting up, lying flat: the back's turn about its hinge
function placeLounger(L) {
  if (L.ryCur === undefined) L.ryCur = L.ry; L.o.position.set(L.x, R.y0, L.z);
  const c = Math.abs(Math.cos(L.ry)), sn = Math.abs(Math.sin(L.ry)), hx = c * 1.08 + sn * 0.42, hz = sn * 1.08 + c * 0.42;
  Object.assign(L.ob, { x0: L.x - hx, x1: L.x + hx, z0: L.z - hz, z1: L.z + hz });
}
const saveLoungers = () => { try { localStorage.setItem(KEY + '-loungers', JSON.stringify(loungers.map(L => ({ ry: L.ry, pose: L.pose })))); } catch (e) {} };
// 6 Dec: the hints that float by the screen and the nearest lounger while you are in the room
const _sp = new THREE.Vector3();
export function spots(out, px, pz) {
  if (!built || !ui) return;
  if (screenMesh) { screenMesh.getWorldPosition(_sp); out.push({ key: 'xin-screen', text: 'Click the screen for the next view', x: _sp.x, y: _sp.y + SCREEN.h / 2 - 0.15, z: _sp.z, range: 9.5 }); }
}
// ---- 8 Dec: on the second mirror, a button "AI · What do you know about me?" (Mathilda's words); pressed, the answer
// appears in the mirror. Press the button or the words again to put them away.
const AI_BTN = { en: 'AI · What do you know about me?', sv: 'AI · Vad vet du om mig?', de: 'KI · Was weißt du über mich?', fi: 'Tekoäly · Mitä tiedät minusta?', nb: 'KI · Hva vet du om meg?', da: 'AI · Hvad ved du om mig?', es: 'IA · ¿Qué sabes de mí?', pt: 'IA · O que sabes sobre mim?' };
const AI_SAYS = {
  en: ['I am programmed to lean toward flattering:', 'You are smart, resourceful, original, inquisitive and balance logic with imagination. You like a lot of things…'],
  sv: ['Jag är programmerad att luta åt smicker:', 'Du är smart, påhittig, originell, nyfiken och balanserar logik med fantasi. Du gillar många saker…'],
  de: ['Ich bin darauf programmiert, eher zu schmeicheln:', 'Du bist klug, einfallsreich, originell, wissbegierig und bringst Logik und Fantasie ins Gleichgewicht. Du magst viele Dinge…'],
  fi: ['Minut on ohjelmoitu kallistumaan imartelun puolelle:', 'Olet fiksu, kekseliäs, omaperäinen, utelias ja tasapainotat logiikan ja mielikuvituksen. Pidät monista asioista…'],
  nb: ['Jeg er programmert til å heller mot smiger:', 'Du er smart, oppfinnsom, original, nysgjerrig og balanserer logikk med fantasi. Du liker mange ting…'],
  da: ['Jeg er programmeret til at hælde mod smiger:', 'Du er klog, opfindsom, original, nysgerrig og balancerer logik med fantasi. Du kan lide mange ting…'],
  es: ['Estoy programado para inclinarme hacia el halago:', 'Eres inteligente, original, tienes recursos y curiosidad, y equilibras la lógica con la imaginación. Te gustan muchas cosas…'],
  pt: ['Estou programado para tender para a lisonja:', 'És inteligente, original, tens recursos e curiosidade, e equilibras a lógica com a imaginação. Gostas de muitas coisas…']
};
const AI = { btn: null, words: null, on: 0, goal: 0, lang: '' };
function wrap(g, text, maxW) { const out = []; let ln = ''; for (const w of text.split(' ')) { const t = ln ? ln + ' ' + w : w; if (g.measureText(t).width > maxW && ln) { out.push(ln); ln = w; } else ln = t; } out.push(ln); return out; }
function aiTextures() {
  const L = AI_SAYS[lang] ? lang : 'en';
  { const c = document.createElement('canvas'); c.width = 640; c.height = 112; const g = c.getContext('2d');
    g.fillStyle = 'rgba(28,22,14,.82)'; g.beginPath(); g.roundRect(4, 4, 632, 104, 52); g.fill(); g.strokeStyle = '#d9b067'; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#f6e3b0'; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 44; do { g.font = `600 ${fs}px Georgia, serif`; fs -= 2; } while (g.measureText(AI_BTN[L]).width > 570 && fs > 22); g.fillText(AI_BTN[L], 320, 58);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (AI.btn.material.map) AI.btn.material.map.dispose(); AI.btn.material.map = t; AI.btn.material.needsUpdate = true; }
  { const c = document.createElement('canvas'); c.width = 640; c.height = 940; const g = c.getContext('2d'), [lead, body] = AI_SAYS[L];
    const gr = g.createLinearGradient(0, 0, 0, 940); gr.addColorStop(0, 'rgba(20,16,10,0)'); gr.addColorStop(0.1, 'rgba(26,20,13,.97)'); gr.addColorStop(0.9, 'rgba(26,20,13,.97)'); gr.addColorStop(1, 'rgba(20,16,10,0)'); g.fillStyle = gr; g.fillRect(0, 0, 640, 940);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(255,214,140,.75)'; g.shadowBlur = 14;
    g.font = 'italic 600 40px Georgia, serif'; const l1 = wrap(g, lead, 540); g.fillStyle = '#f2c56a'; l1.forEach((t, i) => g.fillText(t, 320, 200 + i * 52));
    g.font = '500 44px Georgia, serif'; const l2 = wrap(g, body, 540); g.fillStyle = '#fffaf0'; const y0 = 230 + l1.length * 52 + 40; l2.forEach((t, i) => g.fillText(t, 320, y0 + i * 60));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (AI.words.material.map) AI.words.material.map.dispose(); AI.words.material.map = t; AI.words.material.needsUpdate = true; }
  AI.lang = L;
}
function aiMirror(g, x, y, z) {
  AI.btn = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.11), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false })); AI.btn.position.set(x, y + 0.6, z + 0.012); AI.btn.renderOrder = 11; AI.btn.material.depthTest = false; g.add(AI.btn);   /* at the top of the mirror, clear of the light panel on phones */
  AI.words = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 1.41), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); AI.words.position.set(x, y - 0.04, z + 0.008); AI.words.visible = false; AI.words.renderOrder = 10; AI.words.material.depthTest = false; g.add(AI.words);   /* drawn over the reflected lights */
  aiTextures();
}
function aiClick(ray) {
  if (!AI.btn) return null; const h = ray.intersectObjects(AI.goal ? [AI.btn, AI.words] : [AI.btn], false)[0]; if (!h || h.distance > 7) return null;
  if (AI.lang !== (AI_SAYS[lang] ? lang : 'en')) aiTextures();
  AI.goal = AI.goal ? 0 : 1; if (AI.goal) AI.words.visible = true;
  return AI.goal ? (AI_SAYS[lang] || AI_SAYS.en)[0].replace(/:$/, '…') : '';
}
function aiTick(dt) { if (!AI.words || AI.on === AI.goal) return; AI.on = AI.goal > AI.on ? Math.min(1, AI.on + dt * 1.6) : Math.max(0, AI.on - dt * 2.5); AI.words.material.opacity = AI.on; if (!AI.on) AI.words.visible = false;
  AI.btn.material.color.setScalar(AI.goal ? 1.25 : 1); }
export const aiState = () => ({ on: AI.goal, shown: AI.on });
export function handleClick(ray) {
  if (!built || !ui) return null;   // only while you are in the room
  { const m = aiClick(ray); if (m !== null) return m || ' '; }
  { const m = Tap.handleClick(ray); if (m) return m; }   // 7 Dec (evening): the taps
  { const h = ray.intersectObjects(padButtons, false)[0]; if (h && h.distance < 6) return press(h.object.userData.L, h.object.userData.a); }   // 7 Dec: the control pad on the lounger's side
  if (screenMesh && ray.intersectObject(screenMesh, false)[0]) {
    view = (view + 1) % Screens.VIEWS.length; showView(view); shown = cur; try { localStorage.setItem(KEY + '-view', view); } catch (e) {}
    return 'On the screen: ' + Screens.VIEWS[view].name + ' (' + (view + 1) + ' of ' + Screens.VIEWS.length + ') · click for the next';
  }
  let best = null; for (const L of loungers) { const h = ray.intersectObject(L.o, true)[0]; if (h && h.distance < 8 && (!best || h.distance < best.d)) best = { L, d: h.distance }; }
  return null;   // 5 Dec (later): the loungers have their own little arrows instead (mini control)
}
function openPanel(L) {
  picked = L;
  if (!lpanel) {
    lpanel = document.createElement('section'); lpanel.className = 'xin-ui xin-lp'; lpanel.setAttribute('aria-label', 'The lounger');
    lpanel.innerHTML = `<b>The lounger</b><div class="xb"><button type="button" data-a="l">↺ Turn left</button><button type="button" data-a="r">↻ Turn right</button><button type="button" data-a="1">Sit up</button><button type="button" data-a="0">Recline</button><button type="button" data-a="2">Lie flat</button><button type="button" data-a="x">Done</button></div>`;
    lpanel.style.cssText = 'left:auto;right:12px';
    lpanel.addEventListener('pointerdown', e => e.stopPropagation());
    lpanel.querySelectorAll('button').forEach(b => b.onclick = () => {
      const a = b.dataset.a, P = picked; if (!P) return;
      if (a === 'x') { lpanel.remove(); lpanel = null; return; }
      if (a === 'l' || a === 'r') { P.ry += (a === 'l' ? 1 : -1) * Math.PI / 4; placeLounger(P); } else P.pose = +a;
      saveLoungers();
    });
    document.body.appendChild(lpanel);
  }
}
export function tickLoungers(dt) {
  aiTick(dt);
  for (const L of loungers) { const want = POSES[L.pose] || 0; L.cur += (want - L.cur) * Math.min(1, dt * 3); L.pivot.rotation.z = L.cur;
    if (L.ryCur === undefined) L.ryCur = L.ry; L.ryCur += (L.ry - L.ryCur) * Math.min(1, dt * 5); L.o.rotation.y = L.ryCur; }
}

// ---- 7 Dec: each lounger carries its own control pad on its side (↺ ▲ ▼ ↻ in cream and gold), a white game controller for
// the Game Lounge and a red-and-white striped box of popcorn for the Cinema
const padButtons = [];
const ICON = { l: '↺', u: '▲', d: '▼', r: '↻' };
const iconTex = new Map();
function btnTex(a) {
  if (iconTex.has(a)) return iconTex.get(a);
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = '#c9a86a'; g.stroke();
  g.fillStyle = '#5a4630'; g.font = '700 70px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ICON[a], 64, a === 'u' || a === 'd' ? 66 : 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; iconTex.set(a, t); return t;
}
function press(L, a) {
  if (!L) return null;
  if (a === 'l' || a === 'r') L.ry += (a === 'l' ? 1 : -1) * Math.PI / 8;
  else { const k = ORDER.indexOf(L.pose); L.pose = ORDER[Math.max(0, Math.min(2, k + (a === 'u' ? 1 : -1)))]; }
  placeLounger(L); saveLoungers();
  return { l: 'The lounger turns', r: 'The lounger turns', u: 'Sitting up', d: 'Laying back' }[a];
}
let popMats = null, padMat = null, ctlMat = null;
function popcornBox() {
  if (!popMats) { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d');
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#d4202a'; g.fillRect(i * 16, 0, 16, 64); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
    popMats = { box: new THREE.MeshLambertMaterial({ map: t, emissive: 0x3a2a2a, side: THREE.DoubleSide }), corn: new THREE.MeshLambertMaterial({ color: 0xfff1c8, emissive: 0x6a5a30 }) }; }
  const G = new THREE.Group();
  const box = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.05, 0.16, 4, 1, true), popMats.box); box.rotation.y = Math.PI / 4; box.position.y = 0.08; G.add(box);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.005, 0.07), popMats.box); base.position.y = 0.002; G.add(base);
  for (let i = 0; i < 26; i++) { const k = new THREE.Mesh(new THREE.IcosahedronGeometry(0.018 + Math.random() * 0.008, 0), popMats.corn); const a = Math.random() * 6.28, r = Math.random() * 0.045;
    k.position.set(Math.cos(a) * r, 0.16 + Math.random() * 0.04 - r * 0.4, Math.sin(a) * r); k.rotation.set(Math.random() * 3, Math.random() * 3, 0); G.add(k); }   // a heap of popcorn on top
  return G;
}
function controller() {
  if (!ctlMat) ctlMat = { body: new THREE.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 0.35, emissive: 0x3a3a3a }), dark: new THREE.MeshStandardMaterial({ color: 0x1c1c22, roughness: 0.4 }), blue: new THREE.MeshStandardMaterial({ color: 0x6aa8ff, emissive: 0x2a5ac0 }) };
  const G = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.03, 0.07), ctlMat.body); G.add(body);
  for (const sx of [-1, 1]) { const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.07, 12), ctlMat.body); grip.rotation.x = Math.PI / 2; grip.rotation.z = sx * 0.35; grip.position.set(sx * 0.06, -0.004, 0.035); G.add(grip);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.014, 10), ctlMat.dark); stick.position.set(sx * 0.03, 0.021, 0.012); G.add(stick); }
  for (const [bx, bz] of [[0.052, -0.012], [0.064, 0], [0.052, 0.012], [0.04, 0]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.006, 8), ctlMat.dark); b.position.set(bx, 0.017, bz - 0.005); G.add(b); }
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.006, 0.007), ctlMat.dark); pad.position.set(-0.052, 0.017, -0.005); G.add(pad); const pad2 = pad.clone(); pad2.rotation.y = Math.PI / 2; G.add(pad2);
  const light = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.003, 0.006), ctlMat.blue); light.position.set(0, 0.016, -0.03); G.add(light);
  return G;
}
/* 8 Dec: a folded light beige towel for the Spa, and a phone (no brand) for the Sitcom Lounge whose screen says Multitasking */
let towelMat = null, phoneMat = null;
function towel() {
  if (!towelMat) { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#eadcc0'; g.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 64; i += 4) { g.fillStyle = 'rgba(160,135,95,0.16)'; g.fillRect(0, i, 64, 1); g.fillRect(i, 0, 1, 64); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3);
    towelMat = { cloth: new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, emissive: 0x4a4130 }), band: new THREE.MeshStandardMaterial({ color: 0xd9c49a, roughness: 0.9, emissive: 0x40361f }) }; }
  const G = new THREE.Group();
  for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.4 - i * 0.012, 0.032, 0.27 - i * 0.01), towelMat.cloth); f.position.set(0, 0.016 + i * 0.033, 0); G.add(f);
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.27 - i * 0.01, 10), towelMat.cloth); roll.rotation.x = Math.PI / 2; roll.position.set(0.2 - i * 0.006, 0.016 + i * 0.033, 0); G.add(roll); }
  for (const z of [-0.085, 0.085]) { const band = new THREE.Mesh(new THREE.BoxGeometry(0.378, 0.002, 0.022), towelMat.band); band.position.set(0, 0.099, z); G.add(band); }
  return G;
}
function phone() {
  if (!phoneMat) { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');   /* held sideways, so the word can be big */
    const gr = g.createLinearGradient(0, 0, 1024, 512); gr.addColorStop(0, '#1b2a5a'); gr.addColorStop(0.55, '#5a2a6a'); gr.addColorStop(1, '#c2552e'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 150px Helvetica, Arial, sans-serif'; g.fillText('Multitasking', 512, 170);
    [['Mail', '12'], ['Chat', '5'], ['News', '9'], ['Shop', '3']].forEach(([name, n], i) => { const x = 46 + i * 238, y = 300; g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.roundRect(x, y, 218, 160, 26); g.fill();
      g.fillStyle = '#fff'; g.font = '700 52px Helvetica, Arial, sans-serif'; g.fillText(name, x + 100, y + 86); g.fillStyle = '#e8413a'; g.beginPath(); g.arc(x + 186, y + 30, 28, 0, 6.3); g.fill(); g.fillStyle = '#fff'; g.font = '700 32px Helvetica, Arial, sans-serif'; g.fillText(n, x + 186, y + 32); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    phoneMat = { body: new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.3, metalness: 0.6 }), screen: new THREE.MeshBasicMaterial({ map: t, toneMapped: false }) }; }
  const G = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.009, 0.078), phoneMat.body); G.add(body);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.152, 0.071), phoneMat.screen); scr.rotation.x = -Math.PI / 2; scr.position.y = 0.0048; G.add(scr);
  return G;
}
/* 8 Dec: three plain face creams (no brand) for Wellness Care: a standing tube, an open jar and a small pump bottle */
let creamMat = null;
function creams() {
  if (!creamMat) { const lab = (txt, sub) => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#3f3b34'; g.textAlign = 'center';
      g.font = '600 30px Georgia, serif'; g.fillText(txt, 128, 58); g.font = '500 15px Helvetica, Arial, sans-serif'; g.fillText(sub, 128, 86); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
    const M = (o) => new THREE.MeshStandardMaterial({ roughness: 0.4, emissive: 0x24231f, ...o });
    creamMat = { white: M({ color: 0xe3ebf2 }), ivory: M({ color: 0xece0c6 }), pearl: M({ color: 0xa9a59c, metalness: 0.5, roughness: 0.3 }), cream: M({ color: 0xfffdf6, roughness: 0.6 }), glass: new THREE.MeshPhysicalMaterial({ color: 0xf6f3ea, roughness: 0.1, transparent: true, opacity: 0.75, emissive: 0x1c1b18 }),
      l1: M({ map: lab('Face Cream', 'DAY · 50 ML') }), l2: M({ map: lab('Rich Cream', 'NIGHT · 50 ML') }), l3: M({ map: lab('Serum', 'CALMING · 30 ML') }) }; }
  const G = new THREE.Group(), add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); G.add(o); return o; };
  // the tube, standing on its cap
  add(new THREE.CylinderGeometry(0.03, 0.03, 0.035, 20), creamMat.pearl, 0, 0.0175, -0.13);
  const tube = add(new THREE.CylinderGeometry(0.036, 0.03, 0.15, 20, 1, false), creamMat.white, 0, 0.11, -0.13); tube.scale.z = 0.62; const seal = add(new THREE.BoxGeometry(0.076, 0.012, 0.006), creamMat.white, 0, 0.189, -0.13);
  const tl = add(new THREE.PlaneGeometry(0.06, 0.03), creamMat.l1, 0.0235, 0.115, -0.13); tl.rotation.y = Math.PI / 2; tl.rotation.z = 0; tl.scale.set(1, 2, 1);
  // the jar, its lid beside it and the cream showing
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.055, 28), creamMat.glass, 0, 0.0275, 0); add(new THREE.CylinderGeometry(0.044, 0.044, 0.05, 28), creamMat.cream, 0, 0.032, 0);
  const sw = add(new THREE.SphereGeometry(0.03, 16, 10), creamMat.cream, 0.006, 0.054, 0.004); sw.scale.set(1, 0.4, 0.8);
  const jl = add(new THREE.PlaneGeometry(0.07, 0.035), creamMat.l2, 0.0505, 0.028, 0); jl.rotation.y = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.053, 0.053, 0.022, 28), creamMat.ivory, -0.02, 0.011, 0.105);
  // the pump bottle
  add(new THREE.CylinderGeometry(0.03, 0.03, 0.11, 24), creamMat.ivory, 0, 0.055, 0.14); add(new THREE.CylinderGeometry(0.017, 0.026, 0.02, 20), creamMat.pearl, 0, 0.12, 0.14);
  add(new THREE.CylinderGeometry(0.007, 0.007, 0.03, 10), creamMat.pearl, 0, 0.145, 0.14); add(new THREE.BoxGeometry(0.045, 0.012, 0.022), creamMat.pearl, 0.012, 0.163, 0.14);
  const pl = add(new THREE.PlaneGeometry(0.045, 0.045), creamMat.l3, 0.0305, 0.055, 0.14); pl.rotation.y = Math.PI / 2;
  return G;
}
function dress(L) {
  // the control pad, set into the lounger's right side
  if (!padMat) padMat = new THREE.MeshStandardMaterial({ color: 0xf3ead8, roughness: 0.4, emissive: 0x3a3428 });
  const pad = new THREE.Group(); pad.position.set(-0.3, 0.918, 0.425); pad.rotation.x = -Math.PI / 2; L.o.add(pad);   // 7 Dec (evening): flat on top of the right armrest, seen from every side
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.012), padMat); pad.add(plate);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.108, 0.006), new THREE.MeshStandardMaterial({ color: 0xc9a86a, metalness: 0.8, roughness: 0.3 })); rim.position.z = -0.004; pad.add(rim);
  ['l', 'u', 'd', 'r'].forEach((a, i) => { const b = new THREE.Mesh(new THREE.CircleGeometry(0.036, 24), new THREE.MeshBasicMaterial({ map: btnTex(a), toneMapped: false }));
    b.position.set(-0.12 + i * 0.08, 0, 0.0075); b.userData = { L, a }; pad.add(b); padButtons.push(b); });
  L.ctl = controller(); L.ctl.scale.setScalar(1.6); L.ctl.position.set(0.18, 0.71, 0.05); L.ctl.rotation.y = Math.PI / 2 - 0.2; L.o.add(L.ctl);
  L.pop = popcornBox(); L.pop.position.set(0.25, 0.68, -0.14); L.o.add(L.pop);
  L.creams = creams(); L.creams.scale.setScalar(1.5); L.creams.position.set(0.2, 0.685, 0); L.o.add(L.creams);
  L.towel = towel(); L.towel.position.set(0.2, 0.685, 0); L.towel.rotation.y = 0.12; L.o.add(L.towel);
  L.phone = phone(); L.phone.scale.setScalar(2); L.phone.position.set(0.2, 0.725, 0.0); L.phone.rotation.set(0.4, Math.PI / 2, 0, 'YXZ'); L.o.add(L.phone);
  props();
}
function props() { for (const L of loungers) { if (L.ctl) L.ctl.visible = cur === 'bluetv';   /* 7 Dec (evening): the Game Lounge is Dark blue TV now, Dark cosy the Sitcom Lounge */ if (L.pop) L.pop.visible = cur === 'cinema'; if (L.creams) L.creams.visible = cur === 'white'; if (L.towel) L.towel.visible = cur === 'cosy'; if (L.phone) L.phone.visible = cur === 'cosytv'; } }
export const TapCtl = Tap;   // 7 Dec (evening): for tests (window.__manor.Xin.TapCtl)
