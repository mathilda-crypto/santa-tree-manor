// 7 Dec: Mathilda's yellow lotus in a glass vase, at the end of the hall's sofa table (Blender: flowers/new_7dec/Lotus_Vase_3D.blend).
// Walk up close and it tips off the edge and shatters on the floor; the vase, water and flower fade away while gold handwriting
// rises: "Don't be too hard on yourself". A minute later the lotus stands there again.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
const S = 0.855;          // the model's table is 0.40 m high, the sofa table's top is at 0.342 m
const EDGE = 0.65;        // the table's half length: the model's table edge goes here
const NEAR = 2.3,   /* 7 Dec (night): wider – walking past the sofa table is enough */ BACK_AFTER = 60;
const L = { vw: 0, vt: 0, vx: 0, vz: 0, root: null, mixer: null, act: null, mats: [], state: 'wait', t: 0, msg: null, vase: null, scene: null, armed: true };
const _v = new THREE.Vector3();
function load(url) {
  return fetch(url).then(r => r.json()).then(j => new Promise((ok, no) => {
    const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', ok, no);
  }));
}
function message() {   // the gold handwriting
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d');
  g.font = 'italic 92px "Snell Roundhand","Brush Script MT","Segoe Script",cursive'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = 92; while (g.measureText('Don’t be too hard on yourself').width > 980 && fs > 50) { fs -= 4; g.font = `italic ${fs}px "Snell Roundhand","Brush Script MT","Segoe Script",cursive`; }
  const gr = g.createLinearGradient(0, 60, 0, 200); gr.addColorStop(0, '#fff1b8'); gr.addColorStop(0.5, '#e0b24a'); gr.addColorStop(1, '#ffe39a');
  g.shadowColor = 'rgba(255,200,90,.9)'; g.shadowBlur = 22; g.fillStyle = gr; g.fillText('Don’t be too hard on yourself', 512, 128);
  g.shadowBlur = 0; g.lineWidth = 2; g.strokeStyle = 'rgba(120,80,10,.55)'; g.strokeText('Don’t be too hard on yourself', 512, 128); g.fillText('Don’t be too hard on yourself', 512, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, depthTest: false, toneMapped: false }));
  sp.scale.set(2.5, 0.625, 1); sp.renderOrder = 20; sp.visible = false; return sp;
}
export function build({ table, scene, env }) {
  if (!table) return; L.scene = scene;
  load('st/hall/Lotus_Fall.json').then(gl => {
    const root = gl.scene; root.scale.setScalar(S); root.position.set(-EDGE - 0.02, 0, 0.3);   /* 7 Dec (evening): on the very edge of the front corner */ root.rotation.y = Math.PI; table.add(root);   // 7 Dec: at the end where the pink book lay; it falls off that end
    root.traverse(m => { if (!m.isMesh) return; const old = m.material;
      const glass = !!(old.transmission && old.transmission > 0.05);
      const mt = new THREE.MeshStandardMaterial({ color: old.color, vertexColors: !!m.geometry.attributes.color, roughness: glass ? 0.05 : old.roughness, metalness: old.metalness || 0, envMap: env || null, envMapIntensity: glass ? 1.3 : 0.5,
        transparent: glass, opacity: glass ? (/Water/i.test(old.name) ? 0.45 : 0.28) : 1, depthWrite: !glass, side: /petal|stem/i.test(old.name) ? THREE.DoubleSide : THREE.FrontSide,
        emissive: glass ? new THREE.Color(0x0e1416) : old.color.clone().multiplyScalar(0.3), name: old.name });
      mt.userData.op = mt.opacity; m.material = mt; L.mats.push(mt); });
    L.root = root; L.vase = root.getObjectByName('Intact_vase_and_water') || root;
    L.mixer = new THREE.AnimationMixer(root); const clip = gl.animations[0];
    L.act = L.mixer.clipAction(clip); L.act.setLoop(THREE.LoopOnce, 1); L.act.clampWhenFinished = true; L.dur = clip.duration;
    stand();
    L.msg = message(); scene.add(L.msg);
  }).catch(e => console.warn('lotus', e));
}
function stand() {   // back on the table, whole
  L.act.reset(); L.act.play(); L.act.paused = true; L.mixer.setTime(0);
  for (const m of L.mats) { m.opacity = m.userData.op; m.transparent = m.userData.op < 1; m.depthWrite = m.userData.op >= 1; }
  L.root.visible = true; L.state = 'stand'; L.t = 0;
}
export function tick(dt, active, p, level) {
  if (!L.root) return;
  L.t += dt;
  /* 7 Dec (night): while it falls and the words rise, the view steps back and looks down at it (see view()) */
  const watching = L.state === 'fall' || (L.state === 'fade' && L.t < 4.6);
  if (watching) L.vt += dt; L.vw = watching ? Math.min(1, L.vt / 0.7) : Math.max(0, L.vw - dt / 1.1);
  if (L.state === 'stand') {
    if (active !== 'boutique' || level !== 0) return;
    L.vase.getWorldPosition(_v); const d = Math.hypot(p.x - _v.x, p.z - _v.z);
    if (!L.armed) { if (d > NEAR + 1.5) L.armed = true; return; }
    if (d < NEAR) { L.state = 'fall'; L.t = 0; L.act.paused = false; L.vt = 0; const land = L.root.localToWorld(new THREE.Vector3(0.4, 0.05, 0)); L.vx = (_v.x + land.x) / 2; L.vz = (_v.z + land.z) / 2; }   /* look between the table edge and where it lands */   // too close: it tips off the edge
  } else if (L.state === 'fall') {
    L.mixer.update(dt);
    if (L.t > L.dur - 0.4) { L.state = 'fade'; L.t = 0; L.root.getWorldPosition(_v); _v.y = 0.55;
      const sh = L.root.localToWorld(new THREE.Vector3(0.55, 0.05, 0)); L.msg.position.set(sh.x, 0.6, sh.z); L.msg.userData.y0 = 0.6; L.msg.visible = true;
      for (const m of L.mats) { m.transparent = true; m.depthWrite = false; } }
  } else if (L.state === 'fade') {   // everything fades while the words rise
    const k = Math.min(1, L.t / 1.6); for (const m of L.mats) m.opacity = m.userData.op * (1 - k);
    if (k >= 1) L.root.visible = false;
    const w = Math.min(1, L.t / 5.5); L.msg.position.y = L.msg.userData.y0 + w * 1.5; L.msg.material.opacity = Math.min(1, L.t / 0.8) * (w > 0.75 ? (1 - w) / 0.25 : 1);
    if (w >= 1) { L.msg.visible = false; L.state = 'gone'; L.t = 0; }
  } else if (L.state === 'gone') {
    if (L.t > BACK_AFTER) { stand(); L.armed = false; }   // a minute later: whole again (walk away a little before it can fall again)
  }
}
// where the camera should look while the vase falls: the spot on the floor and a blend 0–1 (null when not watching)
export function view() { if (L.vw <= 0) return null; const k = L.vw; return { w: k * k * (3 - 2 * k), x: L.vx, z: L.vz, ly: L.state === 'fade' && L.msg ? Math.min(L.msg.position.y, 1.3) : 0.35 }; }
export function _state() { return { s: L.state, t: +L.t.toFixed(2), dur: L.dur, msg: L.msg && [L.msg.visible, +L.msg.material.opacity.toFixed(2), L.msg.position.toArray().map(v => +v.toFixed(2))], vis: L.root && L.root.visible, time: L.act && +L.act.time.toFixed(2) }; }   // for tests
export function _test(cmd) { if (cmd === 'fall' && L.state === 'stand') { L.state = 'fall'; L.t = 0; L.act.paused = false; } if (cmd === 'back') stand(); return L.state; }   // for tests
