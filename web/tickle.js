// 9 Dec: Mathilda's Snowy Tickle Plant (a mimosa in a snowy concrete planter with a brass "Tickle Plant" plaque) beside the
// garden path, between the 4th and 5th lantern from the house. Click it: the leaflets fold up in pairs and the fans drop, as
// a real mimosa does, and you jump back two metres. Model: her GLB, through Blender (scripts/blender/tickle_plant.py:
// the touching hand removed, snow and planter thinned, one clip) → st/garden/Tickle_Plant.json.
import * as THREE from 'three';
import * as Later from './later.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
export const AT = { x: -2.95, z: 22.5, ry: Math.PI / 2, s: 0.46 };   // the plaque faces the path
const P = { g: null, mixer: null, act: null, hit: null, busy: 0 };
// the clip's turns, made bigger: every rotation key is taken further away from the rest pose
function bendMore(clip, k) {
  const q0 = new THREE.Quaternion(), q = new THREE.Quaternion(), d = new THREE.Quaternion(), ax = new THREE.Vector3();
  for (const tr of clip.tracks) { if (!tr.name.endsWith('.quaternion')) continue; const v = tr.values; q0.fromArray(v, 0).normalize(); const inv = q0.clone().invert();
    for (let i = 0; i < v.length; i += 4) { q.fromArray(v, i); d.multiplyQuaternions(inv, q).normalize(); if (d.w < 0) { d.x = -d.x; d.y = -d.y; d.z = -d.z; d.w = -d.w; }
      const ang = 2 * Math.acos(Math.min(1, d.w)), sn = Math.sqrt(Math.max(0, 1 - d.w * d.w)); if (sn < 1e-5) continue;
      ax.set(d.x / sn, d.y / sn, d.z / sn); d.setFromAxisAngle(ax, Math.min(ang * k, 2.6)); q.multiplyQuaternions(q0, d).normalize(); q.toArray(v, i); } }
}
// the brass plaque, bigger and brighter, with the words easy to read
function bigSign(model, g) {
  const plaque = model.getObjectByName('Aged brass plaque and rivets') || model.getObjectByName('Aged_brass_plaque_and_rivets'), words = model.getObjectByName('Engraving · Tickle Plant') || model.getObjectByName('Engraving_·_Tickle_Plant');
  if (!plaque) return; g.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(plaque), c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3()), mid = g.getWorldPosition(new THREE.Vector3());
  const out = new THREE.Vector3(c.x - mid.x, 0, c.z - mid.z).normalize(), w = Math.max(sz.x, sz.z) * 1.9, h = sz.y * 1.9;
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 * h / w); const x = cv.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, cv.height); gr.addColorStop(0, '#f6d77e'); gr.addColorStop(0.5, '#e0b24c'); gr.addColorStop(1, '#c8963a'); x.fillStyle = gr; x.fillRect(0, 0, cv.width, cv.height);
  x.strokeStyle = '#7a5418'; x.lineWidth = 14; x.strokeRect(10, 10, cv.width - 20, cv.height - 20);
  x.fillStyle = '#5a3a0c'; for (const [px, py] of [[34, 34], [cv.width - 34, 34], [34, cv.height - 34], [cv.width - 34, cv.height - 34]]) { x.beginPath(); x.arc(px, py, 12, 0, 7); x.fill(); }
  x.fillStyle = '#2e1c04'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `700 ${Math.round(cv.height * 0.5)}px Georgia, "Times New Roman", serif`; x.fillText('Tickle Plant', cv.width / 2, cv.height / 2 + 4);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.name = 'Tickle_Sign';
  m.position.copy(c).addScaledVector(out, 0.03); m.lookAt(m.position.clone().add(out)); g.parent.add(m);
  plaque.visible = false; if (words) words.visible = false;
}
export function build(scene) {
  const g = P.g = new THREE.Group(); g.name = 'Tickle_Plant'; g.position.set(AT.x, 0, AT.z); g.rotation.y = AT.ry; g.scale.setScalar(AT.s); scene.add(g);
  P.hit = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.9, 2.6, 12), new THREE.MeshBasicMaterial({ visible: false })); P.hit.position.y = 1.3; g.add(P.hit);
  Later.ready().then(() => fetch('st/garden/Tickle_Plant.json')).then(r => r.json()).then(j => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(j.u8.buffer, '', gl => {
    gl.scene.traverse(o => { if (o.isMesh && o.material) { const m = o.material; m.vertexColors = true; m.side = THREE.DoubleSide; if (m.metalness > 0.5) m.metalness = 0.35;   // the brass plaque, without an environment map
      m.emissive = new THREE.Color(0x1c1e22); } });
    g.add(gl.scene); const clip = gl.animations[0];
    if (clip) bendMore(clip, 1.9);   // 9 Dec (later): the fans bend and drop further than in the model
    bigSign(gl.scene, g);
    if (clip) { P.mixer = new THREE.AnimationMixer(gl.scene); P.act = P.mixer.clipAction(clip); P.act.setLoop(THREE.LoopOnce, 1); P.act.clampWhenFinished = false; P.dur = clip.duration; }
  })).catch(() => {});
  return { x: AT.x, z: AT.z, r: 0.5 };
}
// a click: the plant folds up and drops, and returns the place to jump back to
export function click(ray, player) {
  if (!P.hit) return null; const h = ray.intersectObject(P.hit, false)[0]; if (!h || h.distance > 7) return null;
  if (P.act && P.busy <= 0) { P.act.reset(); P.act.play(); P.busy = P.dur || 4; }
  words();   // 11 Dec: and the plant says something
  const dx = player.x - AT.x, dz = player.z - AT.z, L = Math.hypot(dx, dz) || 1;
  return { x: player.x + dx / L * 4, z: player.z + dz / L * 4,   /* 9 Dec: four metres, a real jump */ text: 'Tickle! The leaves fold up and drop · and you jump back' };
}
// 11 Dec: "Tickle me, don't hit me" rises from the plant in glittering gold letters and melts away into the air (Mathilda)
let say = null;
function wordsTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 200; const g = c.getContext('2d');
  g.font = 'italic 700 92px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = 'rgba(255,215,120,.95)'; g.shadowBlur = 26; g.fillStyle = '#fff6da'; g.fillText('Tickle me, don’t hit me', 512, 100);
  g.shadowBlur = 0; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = 'rgba(70,40,5,.85)'; g.strokeText('Tickle me, don’t hit me', 512, 100);   // 11 Dec (later): a dark edge so it reads against the snow and the sky const gr = g.createLinearGradient(0, 50, 0, 150); gr.addColorStop(0, '#fff3c4'); gr.addColorStop(0.5, '#e7b84a'); gr.addColorStop(1, '#fff0b8'); g.fillStyle = gr; g.fillText('Tickle me, don’t hit me', 512, 100);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function sparkTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,240,1)'); r.addColorStop(0.25, 'rgba(255,220,140,.8)'); r.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(32, 4); g.lineTo(32, 60); g.moveTo(4, 32); g.lineTo(60, 32); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function words() {
  const scene = P.g && P.g.parent; if (!scene) return;
  if (say) { scene.remove(say.g); say = null; }
  const g = new THREE.Group(); g.position.set(AT.x, 0.98, AT.z); g.scale.setScalar(0.3); scene.add(g);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: wordsTex(), transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); sp.scale.set(2.9, 0.57, 1); sp.renderOrder = 999;   /* in front of the leaves */ g.add(sp);
  const N = 70, pos = new Float32Array(N * 3), seeds = [];
  for (let i = 0; i < N; i++) { const x = (Math.random() - 0.5) * 2.3, y = (Math.random() - 0.5) * 0.4; pos.set([x, y, (Math.random() - 0.5) * 0.2], i * 3); seeds.push({ x, y, vx: (Math.random() - 0.5) * 0.3, vy: 0.15 + Math.random() * 0.35, ph: Math.random() * 6 }); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: sparkTex(), size: 0.09, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, depthTest: false })); pts.renderOrder = 1000; g.add(pts);
  say = { g, sp, pts, seeds, t: 0 };
}
export function tick(dt) {
  if (P.mixer && P.busy > 0) { P.mixer.update(dt); P.busy -= dt; }
  if (say) { const s = say; s.t += dt; const k = s.t / 5.6;   /* 11 Dec: two seconds longer than at first (Mathilda) */
    const grow = Math.min(1, Math.max(0, (s.t - 0.95) / 0.85)), ge = grow * grow * (3 - 2 * grow);   /* 11 Dec (later): small by the leaves while you are close, growing as you jump back */
    s.g.scale.setScalar(0.3 + 0.7 * ge); s.g.position.y = 0.98 + 0.27 * ge + s.t * 0.2;   // drifting up
    s.sp.material.opacity = k < 0.08 ? k / 0.08 : Math.max(0, 1 - Math.max(0, k - 0.6) / 0.4);
    const p = s.pts.geometry.attributes.position; s.seeds.forEach((d, i) => { p.setXYZ(i, d.x + d.vx * s.t, d.y + d.vy * s.t * (0.4 + k), p.getZ(i)); }); p.needsUpdate = true;
    s.pts.material.opacity = Math.min(1, s.t * 4) * Math.max(0, 1 - k * 0.9) * (0.65 + 0.35 * Math.sin(s.t * 18));   // glittering
    s.pts.material.size = 0.07 + 0.03 * Math.sin(s.t * 11);
    if (k >= 1) { s.g.parent && s.g.parent.remove(s.g); s.sp.material.map.dispose(); s.sp.material.dispose(); s.pts.geometry.dispose(); s.pts.material.dispose(); say = null; } }
}
