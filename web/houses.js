// The two side houses in the garden (5 Dec), after Mathilda's pictures:
//  * the west house is the gym and the spa: oak floor, a walnut treadmill, bike and water rower, a dumbbell rack on a slatted
//    walnut wall, a climbing wall over green mats, a blue aerial-yoga hammock and a leather punching bag, a yoga mat; behind
//    a brass-framed glass wall a raised marble pool with lit steps, white loungers, a cedar sauna and a towel shelf.
//    Lilac light comes out under its door.
//  * the east house is the stable: a brick floor, white plaster, rough oak beams, three oak stalls with black iron bars,
//    a chestnut mare with her foal and a dapple-grey horse looking out over his door, lanterns, a tartan blanket, hay.
//    Warm brown light shines out of it.
// Furniture made in Blender (scripts/final_a.py → st/final/Houses_Set.json). Inside, the floor is 0.5 m up.
import * as Later from './later.js';
import { laugh } from './laugh.js';   // 9 Dec: the hammock's laugh   // 7 Dec (night): loads after the first picture
import * as THREE from 'three';
import * as Names from './nameplates.js';
import * as GymRuler from './gymruler.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';

let H = null, t = 0;
const HORSES_3D = false;   // option 1 for later: true shows the Blender horses again (or a real 3D model in their place)
const cuts = [];           // the picture horses
const REAL_HORSES = true;  // 5 Dec (evening): the 3D horses from Mathilda's model (Blender: horses3d/horses.blend → st/horses3d/Horses_3D.glb)
const real3d = [];
const TOY_HORSES = false, STILL_CHESTNUT = false;   // 5 Dec (evening): Mathilda: remove all horses, only the moving chestnut
const swing = { k: 0, t0: 0, t: 0 };   // 9 Dec: touch the hammock and it swings
function swingAngle(t) { if (swing.k <= 0.001) return 0; const e = t - swing.t0; swing.k = 0.36 * Math.exp(-e * 0.35); return swing.k * Math.sin(e * 1.98); }
export function hammockClick(ray) {
  if (!spaGym || !spaGym.hammock) return null; const bb = new THREE.Box3().setFromObject(spaGym.hammock); bb.min.y = Math.max(bb.min.y, bb.min.y - 0.1); bb.max.y = bb.min.y + 1.6; bb.expandByScalar(0.12);   // the cloth and the ropes just above it
  const p = ray.ray.intersectBox(bb, new THREE.Vector3()); if (!p || p.distanceTo(ray.ray.origin) > 6) return null;
  swing.t0 = t; swing.k = 0.36; laugh(); return 'Wheee! The hammock swings';
}
let mixer = null, spaGym = null, STAB = null, react = 0;   // 7 Dec: STAB for hay.js; react = Peace losing patience with the snorting hay   // 6 Dec (evening): the hammock and the punch bag sway a little
const HORSE_AT = { u: -1.4, z: 2.15, ry: 0 };   // in the middle stall, looking out over her half door (7 Dec: 0.3 forward, so her neck clears the door)
function setPose(c, p) { const d = c.poses[p], tx = c.tex[p]; if (!d || !tx) return false;
  c.pose = p; c.mat.map = tx; c.mat.needsUpdate = true; c.card.visible = true; c.h = d[0]; c.w = d[0] * tx.image.width / tx.image.height;
  c.pivot.position.x = c.x0 + d[1]; c.pz = c.z0 + d[2]; c.pivot.position.z = c.pz; c.card.rotation.x = d[3]; c.maxYaw = d[4] || 0; return true; }
const rnd = (() => { let s = 9; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(rx, ry); tx.anisotropy = 8; return tx;
}
const oakBoards = () => canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { const v = 120 + rnd() * 40; g.fillStyle = `rgb(${v + 50},${v + 8},${v - 40})`; g.fillRect(0, i * 64, w, 64);
  for (let k = 0; k < 30; k++) { g.strokeStyle = `rgba(80,45,15,${0.06 + rnd() * 0.12})`; g.lineWidth = 0.6 + rnd(); const y = i * 64 + rnd() * 64; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w / 3, y + (rnd() - 0.5) * 6, 2 * w / 3, y + (rnd() - 0.5) * 6, w, y); g.stroke(); }
  g.fillStyle = 'rgba(60,30,10,.5)'; g.fillRect(0, i * 64, w, 2); g.fillRect(rnd() * w, i * 64, 2, 64); } }, 3, 3);
const travertine = (base = 214) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = `rgb(${base},${base - 10},${base - 28})`; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? '255,250,235' : '150,130,100'},${0.05 + rnd() * 0.08})`; g.fillRect(rnd() * w, rnd() * h, 4 + rnd() * 30, 1 + rnd() * 2); }
  g.strokeStyle = 'rgba(150,130,100,.5)'; g.lineWidth = 1.5; g.strokeRect(0, 0, w, h / 2); g.strokeRect(0, h / 2, w, h / 2); }, 3, 3);
const plaster = () => canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e9e2d6'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = rnd() > 0.5 ? `rgba(255,255,250,${0.1 * rnd()})` : `rgba(120,105,85,${0.08 * rnd()})`; g.beginPath(); g.arc(rnd() * w, rnd() * h, 2 + rnd() * 9, 0, 7); g.fill(); } }, 3, 3);
const bricks = () => canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4a2a1e'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 16; r++) for (let c = -1; c < 9; c++) { const v = 0.75 + rnd() * 0.35; g.fillStyle = `rgb(${130 * v | 0},${58 * v | 0},${40 * v | 0})`; g.fillRect(c * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28);
    g.fillStyle = `rgba(0,0,0,${rnd() * 0.15})`; g.fillRect(c * 64 + (r % 2) * 32 + 2, r * 32 + 24, 60, 6); } }, 3, 3);
const ceilBoards = () => canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { const v = 60 + rnd() * 20; g.fillStyle = `rgb(${v + 20},${v},${v - 15})`; g.fillRect(i * 32, 0, 32, h); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(i * 32, 0, 2, h); } }, 3, 1);

// a soft pool of coloured light on the ground in front of a door, a light, and a few motes drifting out
function doorGlow(scene, x, z, y, color) {
  const k = document.createElement('canvas'); k.width = 256; k.height = 128; const q = k.getContext('2d'), gr = q.createRadialGradient(128, 0, 4, 128, 0, 128);
  gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 256, 128);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(x, y + 0.015, z + 1.5); scene.add(pool);
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.05), new THREE.MeshBasicMaterial({ color: color.clone().multiplyScalar(1.6) })); strip.position.set(x, y + 0.27, 0.02); scene.add(strip);   // the line of light under the door
  const light = new THREE.PointLight(color, 2.4, 7, 1.6); light.position.set(x, y + 0.8, z + 1.2); scene.add(light);
  const N = 40, pos = new Float32Array(N * 3), P = [];
  const c = document.createElement('canvas'); c.width = c.height = 32; { const q2 = c.getContext('2d'), g2 = q2.createRadialGradient(16, 16, 0, 16, 16, 16); g2.addColorStop(0, 'rgba(255,255,255,1)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); q2.fillStyle = g2; q2.fillRect(0, 0, 32, 32); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), size: 0.08, color: color.clone().multiplyScalar(1.5), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  pts.frustumCulled = false; scene.add(pts);
  for (let i = 0; i < N; i++) P.push({ life: -Math.random() * 4 });
  return { pool, light, pts, geo, pos, P, x, y, z };
}
function tickGlow(G, dt, open) {
  const tw = 0.85 + 0.15 * Math.sin(t * 2.2 + G.x);
  G.pool.material.opacity = (0.55 + 0.45 * open) * tw; G.light.intensity = (1.8 + 1.8 * open) * tw;
  for (let i = 0; i < G.P.length; i++) { const p = G.P[i]; p.life -= dt;
    if (p.life <= 0) { if (p.life > -0.02 || Math.random() < dt * 2.5) { p.life = 2.5 + Math.random() * 2.5; p.x = G.x + (Math.random() - 0.5) * 1.3; p.y = G.y + 0.28 + Math.random() * (open > 0.4 ? 2.5 : 0.08); p.z = 0.05; p.vz = 0.25 + Math.random() * 0.3; p.vy = 0.05 + Math.random() * 0.1; }
      else { G.pos[i * 3 + 1] = -100; continue; } }
    p.z += p.vz * dt; p.y += p.vy * dt; p.x += Math.sin(t + i) * 0.05 * dt;
    G.pos[i * 3] = p.x; G.pos[i * 3 + 1] = p.y; G.pos[i * 3 + 2] = p.z; }
  G.geo.attributes.position.needsUpdate = true;
}

export const GYM_PLANTS = [], YOGA = { x0: 0, x1: 0, z0: 0, z1: 0 };   // 9 Dec: for gymfun.js (the plants and the yoga mat can be moved)
export const POOL = { x0: 0, x1: 0, z0: 0, z1: 0, y: 0, ready: false, scene: null };   // 7 Dec: the spa pool, for spapool.js
export function build({ scene, wings, colliders, env }) {
  const gym = wings.find(w => w.s < 0), stab = wings.find(w => w.s > 0);
  const Y = gym.PLW, IN = { z0: -gym.d + gym.T, z1: -gym.T }, INs = { z0: -stab.d + stab.T, z1: -stab.T }, HALF = gym.w / 2 - gym.T, CEIL = gym.h - 0.18;   // just under the side house's own ceiling (and its rose)
  STAB = { cx: stab.cx, Y, z0: INs.z0, z1: INs.z1, half: stab.w / 2 - stab.T };
  const L = (c, k = 0.45, extra = {}) => extra.map ? new THREE.MeshLambertMaterial({ color: c, emissive: 0xffffff, emissiveMap: extra.map, emissiveIntensity: k, ...extra }) : new THREE.MeshLambertMaterial({ color: c, emissive: new THREE.Color(c).multiplyScalar(k), ...extra });   // textured: lit by its own picture, so it keeps its colours
  const groups = [];
  const room = (W, floorMat, backMat, endMat, ceilMat) => {   // the inside of one house: floor, back wall, inner end wall, ceiling
    const g = new THREE.Group(); scene.add(g); groups.push(g); const IN = { z0: -W.d + W.T, z1: -W.T };
    const plane = (w, h, m) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    const f = plane(2 * HALF, IN.z1 - IN.z0, floorMat); f.rotation.x = -Math.PI / 2; f.position.set(W.cx, Y + 0.012, (IN.z0 + IN.z1) / 2); g.add(f);
    const b = plane(2 * HALF, CEIL - Y, backMat); b.position.set(W.cx, (Y + CEIL) / 2, IN.z0 + 0.045); g.add(b);
    const ie = plane(IN.z1 - IN.z0, CEIL - Y, endMat); ie.position.set(W.cx - W.s * (HALF - 0.045), (Y + CEIL) / 2, (IN.z0 + IN.z1) / 2); ie.rotation.y = W.s * -Math.PI / 2 + (W.s < 0 ? Math.PI : 0); ie.rotation.y = W.s > 0 ? Math.PI / 2 : -Math.PI / 2; g.add(ie);
    const c = plane(2 * HALF, IN.z1 - IN.z0, ceilMat); c.rotation.x = Math.PI / 2; c.position.set(W.cx, CEIL, (IN.z0 + IN.z1) / 2); g.add(c);
    return g;
  };
  // ---- the gym and the spa (west): u runs along the house, negative towards its outer end
  const oak = L(0xffffff, 0.32, { map: oakBoards() }), trav = L(0xffffff, 0.5, { map: travertine() }), cream = L(0xf1e7d6, 0.55), warmCeil = L(0xf4ece0, 0.62);
  const gG = room(gym, oak, cream, trav, warmCeil);
  {   // 6 Dec (evening): the spa's stone floor now comes with the Spa Gym model; the travertine back wall starts at its glass divider
    const spaBack = new THREE.Mesh(new THREE.PlaneGeometry(HALF - 2.29, CEIL - Y), trav); spaBack.position.set(gym.cx + (2.29 + HALF) / 2, (Y + CEIL) / 2, IN.z0 + 0.05); gG.add(spaBack);
    const cove = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.25, 0.85) });   // warm light along the ceiling edges
    for (const z of [IN.z0 + 0.04, IN.z1 - 0.04]) { const s = new THREE.Mesh(new THREE.BoxGeometry(2 * HALF, 0.03, 0.03), cove); s.position.set(gym.cx, CEIL - 0.06, z); gG.add(s); } }
  // ---- the stable (east)
  const sG = room(stab, L(0xffffff, 0.3, { map: bricks() }), L(0xffffff, 0.42, { map: plaster() }), L(0xffffff, 0.42, { map: plaster() }), L(0xffffff, 0.3, { map: ceilBoards() }));
  const gl = new THREE.PointLight(0xffd6a0, 3.0, 13, 1.4); gl.position.set(gym.cx - 2.4, Y + 3.3, -5.0); gG.add(gl);
  const sp = new THREE.PointLight(0xffe2b8, 2.4, 11, 1.4); sp.position.set(gym.cx + 3.2, Y + 3.0, -5.0); gG.add(sp);
  const st1 = new THREE.PointLight(0xffb060, 3.0, 13, 1.4); st1.position.set(stab.cx - 1.5, Y + 2.9, -2.6); sG.add(st1);
  // the light out of the doors: lilac from the gym, warm brown from the stable
  const glows = [{ G: doorGlow(scene, gym.cx, 0, 0, new THREE.Color(0.78, 0.55, 1.0)), W: gym }, { G: doorGlow(scene, stab.cx, 0, 0, new THREE.Color(0.95, 0.55, 0.22)), W: stab }];
  // 6 Dec (evening): the Spa Gym, made in Blender after Mathilda's blockout. Its own frame: x 0–12 from the outer end wall,
  // z 0–10 from the back wall to the entrance, y up; fitted to this house (11.8 × 9.4 m inside).
  { const SX = 2 * HALF / 12, SZ = (IN.z1 - IN.z0) / 10, X0 = gym.cx - HALF;
    const wx = x => X0 + x * SX, wz = z => IN.z0 + z * SZ;
    const blockG = (x0, x1, z0, z1) => colliders.push({ x0: wx(x0), x1: wx(x1), z0: wz(z0), z1: wz(z1) });
    blockG(0, 3.66, 0, 0.3); blockG(0, 0.7, 0.3, 3.4);                    // climbing wall, slatted wall and dumbbells
    blockG(0.78, 1.82, 6.58, 8.62); blockG(1.58, 2.18, 3.88, 5.17); blockG(2.16, 2.68, 7.18, 9.42);   // treadmill, bike, rower
    blockG(5.04, 6.8, 0.38, 0.9); colliders.push({ x: wx(7.08), z: wz(3.78), r: 0.32 });            // bench, punch bag
    blockG(8.27, 8.39, 0, 4.98); blockG(8.27, 8.39, 6.64, 10); blockG(6.68, 8.35, 4.93, 5.03);     // glass divider, its door (open)
    POOL.x0 = Math.min(wx(9.5), wx(11.8)); POOL.x1 = Math.max(wx(9.5), wx(11.8)); POOL.z0 = Math.min(wz(5.05), wz(8.8)); POOL.z1 = Math.max(wz(5.05), wz(8.8)); POOL.y = Y + 0.5; POOL.room = { x0: Math.min(wx(8.5), wx(11.9)), x1: Math.max(wx(8.5), wx(11.9)), z0: Math.min(wz(0.15), wz(9.85)), z1: Math.max(wz(0.15), wz(9.85)), y0: Y, y1: CEIL - 0.1 }; POOL.scene = scene; POOL.ready = true;   /* 7 Dec: you can walk into the pool */ blockG(9.15, 9.95, 2.1, 4.07); blockG(10.6, 11.4, 2.1, 4.07); blockG(11.56, 12, 2.0, 3.86); blockG(8.62, 11.62, 0, 1.96);   // pool, loungers, towels, sauna
    // 7 Dec (evening): "Cheat Wall" in gold handwriting over the climbing wall, and words printed on the green yoga mat
    { const words = (txt, w, h, font, draw) => { const c = document.createElement('canvas'); c.width = 2048; c.height = Math.round(2048 * h / w); const q = c.getContext('2d'); draw(q, c, txt, font);
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 })); };
      const cheat = words('Cheat Wall', 2.4, 0.42, 'italic 300px "Snell Roundhand","Brush Script MT","Segoe Script",cursive', (q, c, txt, font) => { q.font = font; q.textAlign = 'center'; q.textBaseline = 'middle'; const y = c.height / 2 + 10;
        const gr = q.createLinearGradient(0, y - 120, 0, y + 120); gr.addColorStop(0, '#9a6a14'); gr.addColorStop(0.5, '#523203'); gr.addColorStop(1, '#a27218');
        q.fillStyle = 'rgba(255,250,232,.85)'; q.fillText(txt, 1024, y + 8); q.lineWidth = 12; q.strokeStyle = 'rgba(40,22,0,.9)'; q.strokeText(txt, 1024, y); q.fillStyle = gr; q.fillText(txt, 1024, y); });
      cheat.position.set((wx(0) + wx(3.66)) / 2, Y + 3.82, IN.z0 + 0.08); gG.add(cheat);
      GymRuler.build({ group: gG, x: wx(3.42), z: wz(0.225), y0: Y + 0.012, top: Y + 0.014 + 3.30, colliders });   // 7 Dec (night): a height board on its right edge, from the floor, its headpiece on the top of the wall (3.3 m)
      const mat = words('', 1.36, 0.136, '', (q, c) => { q.fillStyle = 'rgba(232,240,226,.88)'; q.textBaseline = 'middle'; q.font = '600 120px "Avenir Next","Helvetica Neue",Arial,sans-serif';
        const a = 'SLOW INHALE EXHALE', b = 'NAMASTE', sp = 46, gap = 260; const wid = s => [...s].reduce((n, ch) => n + q.measureText(ch).width + sp, -sp);
        const tot = wid(a) + gap + wid(b), k = Math.min(1, 1900 / tot); q.setTransform(k, 0, 0, 1, 1024 * (1 - k), 0); let x = (2048 - tot) / 2; for (const ch of a) { q.fillText(ch, x, c.height / 2 + 6); x += q.measureText(ch).width + sp; } x += gap - sp; for (const ch of b) { q.fillText(ch, x, c.height / 2 + 6); x += q.measureText(ch).width + sp; } });
      mat.rotation.order = 'YXZ'; mat.rotation.set(-Math.PI / 2, Math.PI / 2, 0); mat.position.set((wx(5.045) + wx(5.765)) / 2 + 0.13, Y + 0.03, (wz(5.755) + wz(7.75)) / 2 - 0.2); gG.add(mat); mat.name = 'GY_MatWords'; YOGA.x0 = Math.min(wx(5.045), wx(5.765)) - 0.12; YOGA.x1 = Math.max(wx(5.045), wx(5.765)) + 0.12; YOGA.z0 = Math.min(wz(5.755), wz(7.75)) - 0.12; YOGA.z1 = Math.max(wz(5.755), wz(7.75)) + 0.12; }
    Later.ready().then(() => fetch('st/final/Spa_Gym.json')).then(r => r.json()).then(j => new Promise((ok, no) => {
      const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();
      new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', g => ok(g.scene), no);
    })).then(set => {
      const cache = {};
      set.traverse(m => { if (!m.isMesh) return; const n = (m.material.name || '').replace(/\.\d+$/, '');
        m.material = cache[n] || (cache[n] = n === 'Glass' ? new THREE.MeshStandardMaterial({ color: 0xeef6f4, roughness: 0.04, transparent: true, opacity: 0.14, envMap: env || null, envMapIntensity: 0.4, depthWrite: false })
          : n === 'Water' ? new THREE.MeshStandardMaterial({ color: 0x5fc6cc, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.8, emissive: 0x1d6a70, envMap: env || null })
          : n === 'Brass' ? new THREE.MeshStandardMaterial({ color: 0xd9b067, metalness: 0.85, roughness: 0.28, envMap: env || null, emissive: 0x4a3410 })
          : n === 'Glow' ? new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.9) })
          : (() => { const s = m.material, c = s.color.clone(), mp = s.map;   // textured woods, stone, linen and leather: lit a little by their own picture, so they read in the warm dusk
              if (mp) { mp.anisotropy = 8; return new THREE.MeshLambertMaterial({ map: mp, color: c, emissive: 0xffffff, emissiveMap: mp, emissiveIntensity: /Stone|Linen|Towel|Ply/.test(n) ? 0.42 : 0.3 }); }
              return new THREE.MeshLambertMaterial({ color: c, emissive: c.clone().multiplyScalar(0.3) }); })()); });
      const dh = set.getObjectByName('Divider_Door_Hinge'); if (dh) dh.rotation.y = -Math.PI / 2;   // the glass door stands open into the gym
      set.position.set(X0, Y + 0.014, IN.z0); set.scale.set(SX, 1, SZ); gG.add(set);
      { set.updateMatrixWorld(true); const bb = new THREE.Box3(); set.traverse(m => { if (!m.isMesh || m.material !== cache.Water) return; const b = new THREE.Box3().setFromObject(m); if (b.max.x > POOL.x0 && b.min.x < POOL.x1 && b.max.z > POOL.z0 && b.min.z < POOL.z1) bb.union(b); }); if (!bb.isEmpty()) POOL.y = bb.max.y; POOL.loaded = true; }   // the water's surface (it shares a mesh with the rower's tank)   // 7 Dec: where the water is
      spaGym = { hammock: set.getObjectByName('Hammock'), bag: set.getObjectByName('PunchBag') };
    }).catch(e => console.warn('spa gym', e)); }
  const horses = [];
  fetch('st/final/Houses_Set.json').then(r => r.json()).then(j => new Promise((ok, no) => {
    const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();   /* j.u8: a packed model, already unpacked (index.html) */
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', g => ok(g.scene), no);
  })).then(set => {
    const mats = {};
    const own = m => { const n = (m.name || '').replace(/^FN_/, ''); if (mats[n]) return mats[n]; let out;
      if (n === 'Glass') out = new THREE.MeshStandardMaterial({ color: 0xeef6f4, roughness: 0.04, transparent: true, opacity: 0.12, envMapIntensity: 0.3, envMap: env || null, depthWrite: false });
      else if (n === 'Water') out = new THREE.MeshStandardMaterial({ color: 0x5fc6cc, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.82, emissive: 0x1d6a70, envMap: env || null });
      else if (n === 'Brass' || n === 'Gold' || n === 'Steel') out = new THREE.MeshStandardMaterial({ color: n === 'Steel' ? 0xb8b8b8 : 0xd9b067, metalness: 0.85, roughness: 0.3, envMap: env || null, emissive: n === 'Steel' ? 0x2a2a2a : 0x4a3410 });
      else if (n === 'Glow') out = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.7, 1.1) });
      else if (n === 'Flame') out = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.7, 0.8) });
      else if (n === 'Plaid') out = new THREE.MeshLambertMaterial({ map: m.map, emissive: 0x2a1414 });
      else if (/Chestnut|Foal|Grey/.test(n)) { const c = n === 'Grey' ? new THREE.Color(0x8c8a86) : n === 'GreyDark' ? new THREE.Color(0x4a4846) : m.color; out = new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, emissive: c.clone().multiplyScalar(0.2), envMap: env || null, envMapIntensity: 0.3 }); }
      else out = new THREE.MeshLambertMaterial({ color: m.color, emissive: m.color.clone().multiplyScalar(/Cream|Towel|Cushion|White|Marble/.test(n) ? 0.55 : 0.35) });
      return (mats[n] = out); };
    const put = (name, W, u, z, ry = 0, y = Y, sc = 1) => { const src = set.getObjectByName(name); if (!src) return null; const o = src.clone(true);
      o.position.set(W.cx + u, y, z); o.rotation.y = ry; if (sc !== 1) o.scale.multiplyScalar(sc); o.traverse(m => { if (m.isMesh) m.material = own(m.material); }); (W === gym ? gG : sG).add(o); return o; };
    const block = (W, u0, u1, z0, z1) => colliders.push({ x0: W.cx + Math.min(u0, u1), x1: W.cx + Math.max(u0, u1), z0, z1 });
    // the gym (west: u < 0 is the outer end)
    // 6 Dec (evening): the gym and the spa are Mathilda's new layout (Spa Gym blockout), built and textured in Blender
    // (rooms/spa_gym/build_spa_gym.py → st/final/Spa_Gym.json); loaded below by loadSpaGym. Only the plants stay from before.
    GYM_PLANTS.push(put('GY_Plant', gym, -5.5, -0.75), put('GY_Plant', gym, 0.45, -1.2, 0.5));   // 9 Dec: they can be moved (gymfun.js)
    // the stable (east: u > 0 is the outer end)
    put('ST_Stall', stab, -4.4, INs.z0 + 1.5); put('ST_StallOpen', stab, -1.4, INs.z0 + 1.5); put('ST_Stall', stab, 1.6, INs.z0 + 1.5);
    block(stab, -5.9, 3.15, INs.z0, INs.z0 + 3.05);
    for (let u = -5.2; u <= 5.3; u += 1.3) put('ST_Beam', stab, u, (INs.z0 + INs.z1) / 2, 0, CEIL);
    for (const u of [-2.9, 0.1, 3.1]) put('ST_Lantern', stab, u, INs.z0 + 3.0, Math.PI, Y + 2.75);
    put('ST_Halter', stab, -2.62, INs.z0 + 3.04, 0, Y + 2.1);
    put('ST_Blanket', stab, -0.0, INs.z0 + 3.08, 0, Y + 1.42);
    put('ST_Hay', stab, 4.0, INs.z0 + 0.4); block(stab, 3.5, 5.5, INs.z0, INs.z0 + 0.8);
    put('ST_Basket', stab, 5.3, -0.95); colliders.push({ x: stab.cx + 5.3, z: -0.95, r: 0.35 });
    put('ST_Saddle', stab, 3.2, INs.z0 + 1.6, Math.PI / 2, Y + 1.3);
    { // 9 Dec: a second saddle on an oak saddle stand, to the right as you come in (Mathilda)
      const su = 4.2, sz = -2.0, sx = stab.cx + su, oak = new THREE.MeshStandardMaterial({ color: 0x8a5a32, roughness: 0.8, emissive: 0x1a0e06 });
      const st = new THREE.Group(); st.position.set(sx, Y, sz); st.rotation.y = 0.35; sG.add(st);
      const bar = (w, h, d, x, y, z, rz = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), oak); b.position.set(x, y, z); b.rotation.z = rz; st.add(b); };
      bar(0.07, 0.07, 0.75, 0, 0.86, 0);   // the ridge the saddle sits on
      for (const z of [-0.3, 0.3]) for (const s of [-1, 1]) bar(0.05, 0.92, 0.05, s * 0.2, 0.43, z, s * 0.22);   // splayed legs
      for (const z of [-0.3, 0.3]) bar(0.42, 0.04, 0.04, 0, 0.18, z);   // and the rungs
      { const lea = new THREE.MeshStandardMaterial({ color: 0x6b3a1e, roughness: 0.45, metalness: 0.05, emissive: 0x160904 }), dark = new THREE.MeshStandardMaterial({ color: 0x3a1f10, roughness: 0.5 });
        const pad = new THREE.MeshStandardMaterial({ color: 0x9e1f24, roughness: 0.9, emissive: 0x200406 }), steel = new THREE.MeshStandardMaterial({ color: 0xc9ccd2, metalness: 0.85, roughness: 0.3 });
        const sd = new THREE.Group(); sd.name = 'ST_Saddle_Stand'; sd.position.y = 0.9; st.add(sd);
        const m = (geo, mat, x, y, z, sx = 1, sy = 1, sz2 = 1, rx = 0, rz = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.scale.set(sx, sy, sz2); o.rotation.x = rx; o.rotation.z = rz; sd.add(o); return o; };
        for (const s2 of [-1, 1]) m(new THREE.BoxGeometry(0.02, 0.36, 0.62), pad, s2 * 0.18, -0.13, 0, 1, 1, 1, 0, s2 * 0.42);   // the red saddle pad, over the ridge
        m(new THREE.BoxGeometry(0.34, 0.02, 0.62), pad, 0, 0.02, 0);
        m(new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), lea, 0, 0.03, 0, 0.2, 0.09, 0.29);   // the seat
        m(new THREE.SphereGeometry(1, 16, 10), lea, 0, 0.1, 0.25, 0.09, 0.07, 0.06);    // the pommel
        m(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 20, 1, false, -Math.PI / 2, Math.PI), lea, 0, 0.11, -0.25, 1, 1, 1, Math.PI / 2 - 0.35);   // the cantle
        for (const s2 of [-1, 1]) { m(new THREE.BoxGeometry(0.015, 0.34, 0.34), lea, s2 * 0.215, -0.15, 0.02, 1, 1, 1, 0, s2 * 0.32);   // the flaps
          m(new THREE.BoxGeometry(0.008, 0.42, 0.03), dark, s2 * 0.22, -0.2, 0.06, 1, 1, 1, 0, s2 * 0.15);   // stirrup leathers
          m(new THREE.TorusGeometry(0.06, 0.01, 8, 18, Math.PI * 1.2), steel, s2 * 0.25, -0.44, 0.06, 1, 1, 1, 0, Math.PI * 0.9 + s2 * 0.15);
          m(new THREE.BoxGeometry(0.03, 0.012, 0.11), steel, s2 * 0.25, -0.5, 0.06); } }
      colliders.push({ x: sx, z: sz, r: 0.45 }); }
    // 6 Dec: the horses are now picture cut-outs from Mathilda's pose sheet (st/horses/*.webp), like the kitten: upright cards
    // that turn towards you, breathe, and now and then change pose. The Blender horses stay in the set, hidden, in case we
    // switch to a real 3D model later (HORSES_3D = true shows them again instead of the pictures).
    const mare = put('HR_Mare', stab, -4.75, INs.z0 + 1.35, -0.55), foal = put('HR_Foal', stab, -3.75, INs.z0 + 2.15, Math.PI - 0.45), grey = put('HR_Grey', stab, -1.35, INs.z0 + 1.75, -Math.PI / 2);
    for (const [h, ph, sp] of [[mare, 0, 0.6], [foal, 2, 1.1], [grey, 4, 0.8]]) if (h) { h.visible = HORSES_3D; if (HORSES_3D) horses.push({ neck: h.getObjectByName('Neck'), tail: h.getObjectByName('Tail'), head: h.getObjectByName('Head'), ph, sp, n0: h.getObjectByName('Neck').rotation.z }); }
    if (!HORSES_3D) {
      // the left stall gets a low door with no bars over it, so the foal can be seen (it is shorter than the stall wall)
      const LOW = 0.86;
      for (const left of sG.children.filter(o => o.name === 'ST_Stall')) {   /* 5 Dec (evening): both closed stalls get the low door */ left.updateWorldMatrix(true, true); const inv = left.matrixWorld.clone().invert(), box = new THREE.Box3();
        for (const m of [...left.children]) { box.setFromObject(m).applyMatrix4(inv); const cx = (box.min.x + box.max.x) / 2, front = box.min.z > 1.4;
          if (!front || cx < -0.57 || cx > 0.67) continue;
          if (/^Bar/.test(m.name)) m.visible = false;
          else if (/^Board/.test(m.name)) { const k = (LOW - 0.06 - box.min.y) / (box.max.y - box.min.y); m.scale.y *= k; m.position.y = box.min.y + (m.position.y - box.min.y) * k; }
          else if (/^Cap/.test(m.name)) m.position.y -= 1.38 - LOW;
          else if (/^(Latch|Plate)/.test(m.name)) m.position.y -= 0.48; } }
      const loader = new THREE.TextureLoader(), geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);
      const cut = (who, u, z, face, tint, poses, plan) => {
        const pivot = new THREE.Group(); pivot.position.set(stab.cx + u, Y + 0.05, z); sG.add(pivot);
        const mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.3, color: tint, side: THREE.DoubleSide });
        const card = new THREE.Mesh(geo, mat); card.visible = false; pivot.add(card);
        const c = { who, pivot, card, mat, face, poses, plan, tex: {}, pose: '', next: '', fade: 1, timer: 3 + Math.random() * 6, ph: Math.random() * 6, x0: stab.cx + u, z0: z };
        for (const p in poses) loader.load(`st/horses/${who}-${p}.webp`, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; c.tex[p] = t; if (p === plan[0][0]) setPose(c, p); });
        cuts.push(c); return c; };
      // pose: [height in m, sideways shift, shift towards the aisle, lean towards you, the most it turns (0 = all the way)]; plan: [pose, how often, seconds from–to]
      if (!REAL_HORSES) {
        cut('mare', -4.95, INs.z0 + 1.25, -1, new THREE.Color(1.0, 0.84, 0.68), { stand: [2.15, 0, 0, 0], front: [2.2, 0.3, 0.3, 0], walk: [1.85, 0, 0, 0], graze: [1.72, 0, 0, 0], lie: [1.5, 0, 0.2, 0] },
          [['stand', 5, 9, 18], ['front', 3, 6, 12], ['walk', 2, 4, 8], ['graze', 2, 6, 12], ['lie', 0.6, 10, 18]]);
        cut('foal', -4.2, INs.z0 + 2.45, -1, new THREE.Color(1.0, 0.86, 0.72), { stand: [1.3, 0, 0, 0], front: [1.32, 0, 0, 0], step: [1.2, 0, 0, 0], sniff: [1.25, -0.1, 0, 0], jump: [1.3, 0, -0.3, 0], sleep: [0.55, 0, -0.2, 0] },
          [['stand', 4, 6, 12], ['front', 4, 6, 12], ['step', 2, 3, 6], ['sniff', 2.5, 4, 8], ['jump', 0.8, 1.2, 2], ['sleep', 1, 10, 16]]);
        cut('grey', -1.35, INs.z0 + 2.58, 1, new THREE.Color(1.0, 0.88, 0.74), { front: [2.2, 0, 0, 0.33, 0.55], stand: [2.15, 0, -0.75, 0], back: [2.25, 0.1, -0.9, 0], lie: [1.5, 0, -0.9, 0] },
          [['front', 7, 10, 22], ['stand', 2, 5, 9], ['back', 1.5, 4, 8], ['lie', 0.5, 8, 14]]);
      } else if (TOY_HORSES) fetch('st/horses3d/Horses_3D.json').then(r => r.json()).then(j => { const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();   /* j.u8: a packed model, already unpacked (index.html) */
        new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', g => {
        // [sideways in the stable, towards the aisle, turn (0 = head east, -π/2 = head to the aisle), size]
        const place = { Mare: [-4.75, INs.z0 + 1.05, -0.38, 0.85], Foal: [-4.35, INs.z0 + 2.35, -1.5708, 1], Grey: [-1.4, INs.z0 + 2.05, -1.5708, 0.85] };
        for (const who in place) { const o = g.scene.getObjectByName(who); if (!o) continue; const [u, z, ry, k] = place[who];
          o.position.set(stab.cx + u, Y + 0.02, z); o.rotation.y = ry; o.scale.setScalar(k);
          o.traverse(m => { if (!m.isMesh) return; const vc = !!m.geometry.attributes.color, c = m.material.color.clone();
            const mt = new THREE.MeshLambertMaterial({ color: c, vertexColors: vc, emissive: vc ? new THREE.Color(0.42, 0.4, 0.38) : c.clone().multiplyScalar(0.42) });
            if (vc) mt.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = emissive * vColor.rgb * diffuse;'); };
            m.material = mt; });
          sG.add(o);
          o.updateMatrixWorld(true);
          const piv = (name, top) => { const m = o.getObjectByName(name); if (!m) return null; const inv = o.matrixWorld.clone().invert(), b = new THREE.Box3().setFromObject(m).applyMatrix4(inv), c = b.getCenter(new THREE.Vector3());
            const pv = new THREE.Group(); pv.position.set(top ? b.max.x - 0.08 / k : c.x, top ? b.max.y : b.min.y, c.z); o.add(pv); pv.updateMatrixWorld(true); pv.attach(m); return pv; };   // ears turn at their base, the tail at its root
          real3d.push({ who, o, body: o.getObjectByName(who + '_Body'), tail: piv(who + '_Tail', true), earL: piv(who + '_EarL'), earR: piv(who + '_EarR'),
            ph: Math.random() * 6, sp: who === 'Foal' ? 1.9 : 1.15, ry0: ry, r0: {}, flick: 4 + Math.random() * 6, fl: 0, side: 1 });
          const H3 = real3d[real3d.length - 1]; for (const k of ['body', 'tail', 'earL', 'earR']) if (H3[k]) H3.r0[k] = { r: H3[k].rotation.clone(), s: H3[k].scale.clone() };
        }
      }); }).catch(e => console.warn('horses', e));
      // 5 Dec (evening): Mathilda's realistic chestnut from Meshy (2 M triangles → 51 k, textures 1024 px), in the right-hand stall
      // the moving chestnut (Meshy, rigged; the running legs were wrong, so in Blender only the neck, head and tail move, slowly)
      if (REAL_HORSES) fetch('st/horses3d/Horse_Idle.json').then(r => r.json()).then(j => { const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();   /* j.u8: a packed model, already unpacked (index.html) */
        new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', g => {
          const inner = g.scene, o = new THREE.Group(), k = 0.95; inner.scale.setScalar(k); o.add(inner);
          inner.traverse(m => { if (!m.isMesh) return; m.frustumCulled = false; const s0 = m.material; s0.map && (s0.map.colorSpace = THREE.SRGBColorSpace);
            m.material = new THREE.MeshLambertMaterial({ map: s0.map, normalMap: s0.normalMap || null, emissive: 0xffffff, emissiveMap: s0.map, emissiveIntensity: 0.38 }); });
          inner.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(inner); inner.position.y -= bb.min.y; inner.position.x -= (bb.min.x + bb.max.x) / 2; inner.position.z -= (bb.min.z + bb.max.z) / 2;
          o.position.set(stab.cx + HORSE_AT.u, Y + 0.02, INs.z0 + HORSE_AT.z); o.rotation.y = HORSE_AT.ry; sG.add(o);
          { const sign = Names.horseSign(); sign.name = 'PeaceSign'; sign.position.set(stab.cx + HORSE_AT.u, Y + 2.42, INs.z0 + 3.12); sG.add(sign); }   // 6 Dec: her name, Peace, over the stall
          mixer = new THREE.AnimationMixer(inner); if (g.animations[0]) { const act = mixer.clipAction(g.animations[0]); act.timeScale = 0.7; act.play(); }
          real3d.push({ who: 'Chestnut', o, body: null, tail: null, earL: null, earR: null, ph: 0, sp: 1, ry0: HORSE_AT.ry, r0: {}, flick: 1e9, fl: 0, side: 1, size: bb.getSize(new THREE.Vector3()).toArray().map(v => +v.toFixed(2)) });
        }); }).catch(e => console.warn('moving horse', e));
      if (REAL_HORSES && STILL_CHESTNUT) fetch('st/horses3d/Meshy_Chestnut.json').then(r => r.json()).then(j => { const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();   /* j.u8: a packed model, already unpacked (index.html) */
        new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', g => {
          const k = 1.35, o = new THREE.Group(), inner = g.scene; inner.position.y = 0.748 * k; inner.scale.setScalar(k); o.add(inner);   // the model is centred on 0: stand it on the floor
          inner.traverse(m => { if (!m.isMesh) return; const s0 = m.material; s0.map && (s0.map.colorSpace = THREE.SRGBColorSpace);
            m.material = new THREE.MeshLambertMaterial({ map: s0.map, normalMap: s0.normalMap || null, emissive: 0xffffff, emissiveMap: s0.map, emissiveIntensity: 0.38, side: THREE.FrontSide }); });
          o.position.set(stab.cx + 1.6, Y + 0.02, INs.z0 + 1.6); o.rotation.y = -Math.PI / 2 + 0.15; sG.add(o);   // head towards the aisle
          real3d.push({ who: 'Chestnut', o, body: inner, tail: null, earL: null, earR: null, ph: Math.random() * 6, sp: 1.05, ry0: -Math.PI / 2 + 0.15, r0: { body: { r: inner.rotation.clone(), s: inner.scale.clone() } }, flick: 1e9, fl: 0, side: 1 });
        }); }).catch(e => console.warn('chestnut', e));
    }
  }).catch(e => console.warn('houses', e));
  H = { glows, horses, cuts, groups, lights: [gl, sp, st1], gym, stab };
}
// for testing: what the picture horses are doing; pose(who, p) sets one
export function horseState() { if (REAL_HORSES) return real3d.map(h => ({ who: h.who, pose: '3d', loaded: 1, x: +h.o.position.x.toFixed(2), z: +h.o.position.z.toFixed(2), yaw: +h.o.rotation.y.toFixed(2) })); return cuts.map(c => ({ who: c.who, pose: c.pose, loaded: Object.keys(c.tex).length, x: +c.pivot.position.x.toFixed(2), z: +c.pivot.position.z.toFixed(2), yaw: +c.pivot.rotation.y.toFixed(2), lean: c.card.rotation.x })); }
export const stableInfo = () => STAB;
// 7 Dec: the hay pile snorted at her: Peace throws her head, lifts her front and turns towards it for a moment
export function horseReact(dur = 1.8) { react = dur; reactDur = dur; }
let reactDur = 1.8;
export function horsePose(who, p) { const c = cuts.find(k => k.who === who); if (c && setPose(c, p)) { c.timer = 30; c.fade = 1; c.next = ''; return true; } return false; }
export function tick(dt, px, pz, active) {
  if (!H) return; t += dt;
  if (spaGym) { if (spaGym.hammock) spaGym.hammock.rotation.x = 0.035 * Math.sin(t * 0.8) + swingAngle(t); if (spaGym.bag) { spaGym.bag.rotation.z = 0.02 * Math.sin(t * 1.3); spaGym.bag.rotation.x = 0.012 * Math.sin(t * 0.9 + 1); } }
  const near = active && pz < 9 && (Math.abs(px - H.gym.cx) < 13 || Math.abs(px - H.stab.cx) < 13);
  for (const g of H.groups) g.visible = !!active;
  for (const { G, W } of H.glows) tickGlow(G, dt, W.door.open);
  if (!near) return;
  for (const h of H.horses) {   // the horses breathe, nod now and then and swish their tails
    const s = Math.sin(t * h.sp + h.ph), n = Math.sin(t * 0.35 + h.ph * 1.7);
    if (h.neck) h.neck.rotation.z = h.n0 + 0.05 * s + (n > 0.85 ? (n - 0.85) * 1.6 : 0);
    if (h.head) h.head.rotation.z = 0.06 * Math.sin(t * 0.9 + h.ph);
    if (h.tail) h.tail.rotation.y = 0.25 * Math.sin(t * 1.7 + h.ph) * (Math.sin(t * 0.4 + h.ph) > 0.3 ? 1 : 0.2);
  }
  if (mixer) mixer.update(dt);
  react = Math.max(0, react - dt);
  for (const h of real3d) {   // the 3D horses breathe, swish their tails, flick an ear now and then
    const br = Math.sin(t * h.sp + h.ph);
    if (h.body && h.r0.body) h.body.scale.set(h.r0.body.s.x, h.r0.body.s.y * (1 + 0.004 * br), h.r0.body.s.z * (1 + 0.012 * br));
    if (h.tail && h.r0.tail) h.tail.rotation.x = h.r0.tail.r.x + (0.05 + 0.22 * Math.max(0, Math.sin(t * 0.37 + h.ph))) * Math.sin(t * 2.3 + h.ph);
    h.flick -= dt; if (h.flick <= 0) { h.flick = 2 + Math.random() * 7; h.fl = 1; h.side = Math.random() < 0.5 ? 1 : -1; }
    h.fl = Math.max(0, h.fl - dt * 2.2); const e = Math.sin(h.fl * Math.PI) * 0.45;
    if (h.earL) h.earL.rotation.z = h.r0.earL.r.z - (h.side > 0 ? e : 0); if (h.earR) h.earR.rotation.z = h.r0.earR.r.z - (h.side < 0 ? e : 0);
    if (h.who === 'Chestnut' && !h.body) { const a = reactDur - react, env = react > 0 ? Math.sin(Math.min(1, a / reactDur) * Math.PI) : 0;
      h.o.rotation.x = -0.075 * env * (0.65 + 0.35 * Math.sin(a * 9)); h.o.rotation.z = 0.03 * env * Math.sin(a * 23); h.o.rotation.y = h.ry0 - 0.38 * env; }
    if (h.who === 'Grey') { const want = Math.max(-0.22, Math.min(0.22, Math.atan2(px - h.o.position.x, pz - h.o.position.z) * 0.3)); h.o.rotation.y += (h.ry0 + want - h.o.rotation.y) * Math.min(1, dt * 1.5); }
  }
  for (const c of cuts) {   // the picture horses: turn to you, breathe, and now and then take another pose
    if (!c.pose) continue;
    c.timer -= dt;
    if (c.timer <= 0 && !c.next) { let sum = 0; const opts = c.plan.filter(o => o[0] !== c.pose && c.tex[o[0]]); for (const o of opts) sum += o[1];
      let r = Math.random() * sum, pick = opts[0]; for (const o of opts) { r -= o[1]; if (r <= 0) { pick = o; break; } }
      if (pick) { c.next = pick[0]; c.timer = pick[2] + Math.random() * (pick[3] - pick[2]); } }
    if (c.next) { c.fade -= dt * 5; if (c.fade <= 0) { setPose(c, c.next); c.next = ''; c.fade = 0; } } else if (c.fade < 1) c.fade = Math.min(1, c.fade + dt * 5);
    c.mat.opacity = c.fade;
    const br = Math.sin(t * (c.who === 'foal' ? 1.9 : 1.15) + c.ph), calm = c.pose === 'sleep' || c.pose === 'lie' ? 1.6 : 1;
    c.card.scale.set(c.w * c.face * (1 + 0.012 * calm * br), c.h * (1 + 0.007 * calm * br), 1);
    c.card.position.y = c.pose === 'jump' ? Math.abs(Math.sin(t * 5)) * 0.12 : 0;
    c.card.rotation.z = c.pose === 'sleep' || c.pose === 'lie' ? 0 : 0.008 * Math.sin(t * 0.5 + c.ph * 2);   // a slow shift of weight
    let yaw = Math.atan2(px - c.pivot.position.x, pz - c.pz);
    if (c.maxYaw) { yaw = Math.max(-c.maxYaw, Math.min(c.maxYaw, yaw)); c.pivot.position.z = c.pz - Math.abs(Math.sin(yaw)) * c.w * 0.42; }   // at the door: never swing through it
    c.pivot.rotation.y = yaw;
  }
}
