// The kitchen and the dining room (5 Dec), after Mathilda's mock-up and her picture: the west ground-floor rooms, to the left
// as you come into the hall. Dining room in front: a long oak table with eight boucle chairs on a jute rug, two woven
// pendants, candles, and a round black wood stove with a fire and a log store. Through the wide opening, the kitchen: greige
// cabinets with glass-fronted uppers lit from inside, marble worktops and splashback, a range under a brass hood, a sink
// under the window, and an olive island with a marble top, three boucle stools and three glass pendants.
import * as THREE from 'three';
import * as KDoors from './kitchendoors.js';
import { obstacles } from './siderooms.js';
import { placer, load as loadSet } from './roomsets.js';
import * as Lights from './lights.js';
import * as Dine from './diningtable.js';   /* 9 Dec: the things on the dining table, the candles and the sideboard */

const S = -1, X = x => S * x;   // the west side: |x| from the hall wall (9.5) to the outer wall (18.5)
let flames = [], fireLight = null, fireGlow = null, stoveOn = true;
export const chairs = [], CHAIRS = 11;   // 7 Dec: the eight dining chairs and three island stools you can move
let greeneryDone; export const greeneryReady = new Promise(r => greeneryDone = r);
const oven = { hit: null, smoke: null, ps: [], t: -1, at: null, src: null };   // 9 Dec: src = where this puff comes from (the oven, a hob zone, the wood stove)
const hob = { hit: null, zones: [] }, sdoor = { piv: null, hit: null, k: 0, want: 0, at: null };   // 9 Dec: the hob's four zones and the wood stove's door
const bowl = { g: null, drag: null, areas: [], y: 0 }; const BOWL_KEY = 'stm-manor-bowl';   // 9 Dec: the bowl of clementines can be moved along the worktops
const tap = { oAt: null, hit: null, water: null, on: false, n: 0, spray: null, ps: [], ooops: null, oT: -1, spout: null, g: null };   // 7 Dec: the eight dining chairs and three island stools you can move
let drawer = null, drawerX0 = 0, drawerK = 0, drawerWant = 0;   // 6 Dec: Drawer 01, the drawer you can open (Blender: rooms/kitchen_dining.blend)
export const DRAWER_STROKE = 0.40;

function tex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
let rs = 9; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
const marbleTex = () => tex(512, 512, (g, w, h) => {
  g.fillStyle = '#ece8e1'; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(120,118,115,${0.15 + rnd() * 0.3})`; g.lineWidth = 0.6 + rnd() * 2.4; g.beginPath(); let x = rnd() * w, y = 0; g.moveTo(x, y); while (y < h) { x += (rnd() - 0.5) * 60; y += 20 + rnd() * 40; g.lineTo(x, y); } g.stroke(); }
});
const boucleTex = () => tex(128, 128, (g, w, h) => { g.fillStyle = '#e8dfd0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { const v = rnd(); g.fillStyle = v > 0.5 ? 'rgba(255,255,250,.5)' : 'rgba(150,135,115,.35)'; g.beginPath(); g.arc(rnd() * w, rnd() * h, 1 + rnd() * 1.6, 0, 7); g.fill(); } }, 3, 3);
const weaveTex = () => tex(128, 128, (g, w, h) => {
  g.fillStyle = '#6e4a22'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { const o = ((x + y) / 8) % 2; g.fillStyle = o ? '#d6a764' : '#c08c48'; g.fillRect(x + 1, y + 1, o ? 6 : 6, o ? 6 : 6); g.fillStyle = 'rgba(255,230,170,.35)'; g.fillRect(x + 2, y + 2, o ? 4 : 2, o ? 2 : 4); }
}, 6, 3);
const juteTex = () => tex(256, 256, (g, w, h) => {
  g.fillStyle = '#b89a72'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 10) { g.fillStyle = (x / 10 + y / 6) % 2 ? 'rgba(90,65,35,.35)' : 'rgba(240,220,180,.25)'; g.beginPath(); g.ellipse(x + 5, y + 3, 5, 2.4, ((x + y) % 3) * 0.5, 0, 7); g.fill(); }
}, 4, 3);
const shelfTex = () => tex(128, 256, (g, w, h) => {   // a lit glass cabinet: warm back, shelves, white dishes
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f6d9a0'); gr.addColorStop(1, '#d6a964'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (const y of [80, 160, 240]) { g.fillStyle = '#b8945e'; g.fillRect(0, y, w, 6); }
  for (const y of [80, 160, 240]) for (let i = 0; i < 4; i++) { g.fillStyle = '#fbf6ec'; if (i % 2) { g.beginPath(); g.ellipse(18 + i * 30, y - 22, 12, 20, 0, 0, 7); g.fill(); } else { g.fillRect(8 + i * 30, y - 34, 22, 34); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(8 + i * 30, y - 34, 4, 34); } }
});

const MOOD_KEY = 'stm-dining-mood2',   /* 9 Dec (later): a new key, so everyone starts cosy */ BULB0 = new THREE.Color(1.6, 1.05, 0.5);
const MOODS = [
  { light: 4.5, col: 0xffc27a, glow: 1, warm: 0, exp: 1, cand: 0, say: 'The dining room is bright · click the lamps again for a softer light' },
  { light: 2.6, col: 0xffb062, glow: 0.8, warm: 0.25, exp: 0.76, cand: 0.45, say: 'Softer now · click again for cosy' },
  { light: 1.3, col: 0xff9a48, glow: 0.6, warm: 0.55, exp: 0.56, cand: 0.9, say: 'Cosy · the candles are lit · click again for a fine dinner' },
  { light: 0.5, col: 0xff8434, glow: 0.4, warm: 0.85, exp: 0.38, cand: 1.5, say: 'A fine candle-lit dinner · click again to turn the lamps off' },
  { light: 0, col: 0xff8434, glow: 0, warm: 1, exp: 0.24, cand: 1.2, say: 'The lamps are off · click them to turn them back on' },
];
let mood = 2; try {   /* 9 Dec (later): the kitchen and dining room start in the cosy light (Mathilda) */
  if (localStorage.getItem(MOOD_KEY) === null) localStorage.setItem(MOOD_KEY, '2'); const v = +localStorage.getItem(MOOD_KEY); if (v >= 0 && v < MOODS.length) mood = v; } catch (e) {}
export const moodExposure = () => MOODS[mood].exp;   // app.js dims the whole dining room with it
export const moodIndex = () => mood;
export function build({ scene, env }) {
  const g = new THREE.Group(); g.name = 'Kitchen_Dining'; scene.add(g);
  const L = (color, emissive, extra = {}) => new THREE.MeshLambertMaterial({ color, emissive, ...extra });
  const St = (o) => new THREE.MeshStandardMaterial({ envMap: env, ...o });
  const tl = (f, r = 1) => { const t = new THREE.TextureLoader().load('st/rooms/kd/' + f); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(r, r); t.anisotropy = 8; return t; };   // 6 Dec: textures made in Blender
  const oakT = tl('oak.webp'), boucleT = tl('boucle.webp'), marbleT = tl('marble.webp');
  const M = {
    oak: L(0xe8dccb, 0x3e3024, { map: oakT, emissiveMap: oakT }), oakDark: L(0x7a5230, 0x2e1a08),
    boucle: L(0xffffff, 0x8c8478, { map: boucleT, emissiveMap: boucleT }),
    greige: L(0x9c9483, 0x5a5446), greigeD: L(0x8a8272, 0x4e483c),
    olive: L(0x585a45, 0x2a2b1f), oliveD: L(0x4c4e3b, 0x222318), marble: St({ map: marbleT, roughness: 0.25, envMapIntensity: 0.6, emissive: 0x4a4844 }),
    brass: St({ color: 0xc9a25a, metalness: 1, roughness: 0.3, envMapIntensity: 1.2, emissive: 0x2a1a05 }),
    steel: St({ color: 0xb0b2b4, metalness: 1, roughness: 0.3, envMapIntensity: 1.1, emissive: 0x1a1a1a }),
    black: St({ color: 0x1c1c1e, metalness: 0.5, roughness: 0.5, envMapIntensity: 0.5 }),
    slate: L(0xb4aea4, 0x4a4640),   // 6 Dec: the stove's hearth is pale stone now
    paint: L(0x9c9483, 0x5a5446), paintD: L(0x8a8272, 0x4e483c), islandDark: L(0x2a2420, 0x100c0a), islandDarkD: L(0x1e1a17, 0x0a0806), oakLight: L(0xb88a55, 0x4e3418), weave: L(0xd8a864, 0x6a4518, { map: weaveTex(), side: THREE.DoubleSide }),
    jute: L(0xc9ab82, 0x5a4428, { map: juteTex() }), linen: L(0xe9e0cf, 0x8a8170), plate: L(0xf3efe6, 0x9a968c), stoneware: L(0xb8ab98, 0x5e5446),
    green: L(0x2c4a30, 0x0e1a10), red: L(0x8c1020, 0x30040a), white: L(0xf4f1ea, 0xa09c94),
    glow: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.05, 0.5) }),
    candle: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.3, 0.5) }),
    glass: new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2, envMap: env, depthWrite: false }),
    shelves: new THREE.MeshBasicMaterial({ map: shelfTex(), color: new THREE.Color(0.95, 0.85, 0.7) }),
    log: L(0x8a6440, 0x3a2410), logEnd: L(0xd8b483, 0x6a5030), wood: L(0xc8a77c, 0x5a4428)
  };
  const box = (m, w, h, d, x, y, z, ry = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };   // y = centre
  const cyl = (m, r0, r1, h, x, y, z, seg = 24, open = false) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg, 1, open), m); o.position.set(x, y, z); g.add(o); return o; };
  const put = placer('Kitchen_Set', g, M);   // the furniture modelled in Blender
  const fit = placer('Kitchen_Fit', g, M);
  const dfit = placer('Dining_Fit', g, M);
  // 6 Dec: light and shadow baked in Blender (Cycles) for the walls, floors and ceilings of both rooms: soft shadows under
  // the furniture, warm pools under the lamps, darker corners. Drawn over the rooms with a "2x multiply", so 0.5 leaves a
  // surface as it is, darker shades it and lighter brightens it. (rooms/kitchen_dining_real.blend → st/rooms/kd/lightmap.webp)
  loadSet('KD_LightShell').then(sc => {
    const lm = new THREE.TextureLoader().load('st/rooms/kd/lightmap.webp'); lm.colorSpace = THREE.NoColorSpace; lm.flipY = false;
    const mat = new THREE.MeshBasicMaterial({ map: lm, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation,
      blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor, toneMapped: false, fog: false });
    sc.traverse(o => { if (o.isMesh) { const m = new THREE.Mesh(o.geometry, mat); o.updateWorldMatrix(true, false); m.applyMatrix4(o.matrixWorld); m.renderOrder = 2; m.name = 'KD_Light'; g.add(m); } });
  });   // 6 Dec: the softer bouclé chairs and the trestle oak table (Blender: rooms/kitchen_dining.blend)   // 6 Dec: the fitted kitchen from Mathilda's blockout (Blender: rooms/kitchen_dining.blend): the cabinet run, glazed uppers, the dark island, Drawer 01, the oak threshold
  fit('Kitchen_Fit', 0, 0, 0).then(o => { if (!o) return; drawer = o.getObjectByName('Drawer_01'); if (drawer) drawerX0 = drawer.position.x; KDoors.build(o, env); });   // 9 Dec: every cupboard opens (kitchendoors.js)
  const ob = (x0, x1, z0, z1) => obstacles.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), level: 0 });

  const dBulbs = [], iBulbs = [];
  // ================================================================ the dining room
  const TX = X(14.3), TZ = 2.0;
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 3.5), M.jute); rug.rotation.x = -Math.PI / 2; rug.position.set(TX, 0.006, TZ); g.add(rug);
  // the oak table: a thick top on two trestle legs with a stretcher
  dfit('Dining_Table', TX, 0, TZ);
  ob(TX - 1.42, TX + 1.42, TZ - 0.52, TZ + 0.52);   // 7 Dec: just the table, the chairs are movable now
  // the boucle chairs: a soft seat, a rounded shell back, slim oak legs
  const chair = (x, z, face) => { const c = { name: 'dining chair ' + (chairs.length + 1), def: { x, z, r: face }, hx: 0.27, hz: 0.27, o: null }; chairs.push(c); dfit('Boucle_Chair', x, 0, z, face).then(o => c.o = o); };   // 7 Dec: each chair can be moved
  for (const dx of [-1.08, -0.36, 0.36, 1.08]) { chair(TX + dx, TZ - 0.88, 0); chair(TX + dx, TZ + 0.88, Math.PI); }   // 6 Dec: turned round, so every chair faces the table
  // on the table: a linen runner, plates and bowls, glass candle holders, a stoneware vase with greenery and red berries
  Dine.materials({ linen: M.linen, plate: M.plate, stoneware: M.stoneware, brass: M.brass, white: M.white, candle: M.candle });   /* 9 Dec: the runner, plates, bowls and candles are built (movable) in diningtable.js */
  put('Greenery_Vase', 0, 0, 0).then(o => { if (o) { o.removeFromParent(); greeneryDone(o); } });   // 7 Dec: the greenery pot, for the flower places (flowers.js)
  // 7 Dec: the flowers on the table are an arrangement you can change (flowers.js)
  // two woven pendants over the table
  const dGlow = M.glow.clone();   /* 9 Dec: their own glow, so the dining moods can warm it */
  for (const dx of [-0.8, 0.8]) {
    put('Woven_Pendant', TX + dx, 0, TZ);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), dGlow); dBulbs.push(bulb); bulb.position.set(TX + dx, 2.28, TZ); g.add(bulb);
  }
  const tableLight = new THREE.PointLight(0xffc27a, 4.5, 7, 1.6); tableLight.position.set(TX, 2.0, TZ); g.add(tableLight);
  // a seven-candle advent candlestick on the middle front window sill
  { const cz = 5.8 - 0.12, cx = X(14), y = 0.8;
    const base = new THREE.Shape(); base.moveTo(-0.32, 0); base.lineTo(0.32, 0); base.lineTo(0, 0.18); base.closePath();
    const bg = new THREE.ExtrudeGeometry(base, { depth: 0.05, bevelEnabled: false }); const bm = new THREE.Mesh(bg, M.brass); bm.position.set(cx, y, cz - 0.025); g.add(bm);
    for (let i = -3; i <= 3; i++) { const hgt = 0.18 - Math.abs(i) * 0.05; cyl(M.white, 0.012, 0.012, 0.14, cx + i * 0.09, y + hgt + 0.07, cz, 8); const f = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), M.candle); f.scale.y = 1.8; f.position.set(cx + i * 0.09, y + hgt + 0.16, cz); g.add(f); } }
  // the wood stove: a round black stove on a slate hearth with a log store, the fire behind glass, a flue to the ceiling
  { const sx = X(17.45), sz = -0.9;
    // the opening faces the room (towards +x on the west side), the log store below it
    const face = new THREE.Group(); face.position.set(sx, 0, sz); face.rotation.y = S < 0 ? Math.PI / 2 : -Math.PI / 2; g.add(face);
    put('Wood_Stove', sx, 0, sz, face.rotation.y);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.06, 0.03, 0.02) })); win.position.set(0, 1.0, 0.405); face.add(win);
    fireGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.18), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.8, 0.15) })); fireGlow.position.set(0, 0.84, 0.41); face.add(fireGlow);
    for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.28, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 0.32 + i * 0.04, 0.03), transparent: true, opacity: 0.9 })); f.position.set(-0.16 + i * 0.08, 0.95, 0.41); face.add(f); flames.push(f); }
    const glassF = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.52), M.glass); glassF.position.set(0.27, 0, 0.012);
    { const piv = new THREE.Group(); piv.position.set(-0.27, 1.0, 0.415); face.add(piv); piv.add(glassF); sdoor.piv = piv;   // 9 Dec: the door opens on its left hinge
      const fm = new THREE.MeshStandardMaterial({ color: 0x2a1a12, metalness: 0.6, roughness: 0.45 });
      for (const [w, h, x, y] of [[0.56, 0.04, 0.27, 0.28], [0.56, 0.04, 0.27, -0.28], [0.04, 0.6, 0.01, 0], [0.04, 0.6, 0.53, 0]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.025), fm); b.position.set(x, y, 0.012); piv.add(b); }
      const hd = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 10), new THREE.MeshStandardMaterial({ color: 0xd8d8d4, metalness: 0.8, roughness: 0.3 })); hd.position.set(0.5, 0, 0.05); piv.add(hd);
      sdoor.hit = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.64, 0.12), new THREE.MeshBasicMaterial({ visible: false })); sdoor.hit.position.set(0.27, 0, 0.04); piv.add(sdoor.hit);
      sdoor.at = new THREE.Vector3(sx - S * 0.5, 1.0, sz); }
    const store = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.42), new THREE.MeshBasicMaterial({ color: 0x141210 })); store.position.set(0, 0.3, 0.402); face.add(store);
    fireLight = new THREE.PointLight(0xff8a3a, 3, 5, 1.8); fireLight.position.set(sx + S * -0.7, 1.0, sz); g.add(fireLight);
    ob(sx - 0.7, sx + 0.7, sz - 0.7, sz + 0.7);
    // 7 Dec: the big pot of greenery by the hearth is a flower place now (flowers.js), and can be changed
  }

  // ================================================================ the kitchen
  const OW = X(18.5), RUN_D = 0.68, CT = 0.90;   // 6 Dec: the blockout's 0.68 m deep run, worktop at 0.90
  // the long run on the outer wall: base cabinets, marble worktop and splashback, glass-fronted uppers lit from inside, the range and hood
  const runZ0 = -10.88, runZ1 = -2.2, rangeZ = -6.7;
  const xb = OW - S * RUN_D / 2;   // centre line of the base cabinets
  // 6 Dec: the base cabinets, worktops, splashback and glazed uppers are the fitted kitchen (Kitchen_Fit, loaded above)
  // the range and its brass hood
  put('Kitchen_Range', OW, 0, rangeZ, -S * Math.PI / 2);
  { const hm = new THREE.MeshBasicMaterial({ visible: false }); hob.hit = new THREE.Group(); g.add(hob.hit);   // 9 Dec: click a heating zone: smoke and Ooops!
    for (const dx of [-0.17, 0.17]) for (const dz of [-0.2, 0.2]) { const zc = new THREE.Vector3(xb + dx, CT + 0.04, rangeZ + dz); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 16), hm); m.position.copy(zc); hob.hit.add(m); hob.zones.push(zc); } }
  oven.hit = box(new THREE.MeshBasicMaterial({ visible: false }), 0.12, 0.62, 0.86, OW - S * (RUN_D + 0.04), 0.45, rangeZ); oven.at = new THREE.Vector3(OW - S * (RUN_D + 0.1), 0.5, rangeZ);   // 7 Dec: the oven door
  ob(OW, OW - S * (RUN_D + 0.06), runZ0, runZ1);
  // 7 Dec: a double sink in the worktop between the corner and the range: a white fireclay rim, two deep basins, a brass bridge tap
  { const sz = -8.95, sx = OW - S * (RUN_D / 2 + 0.02), y = CT;
    const clay = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.35, envMap: env, envMapIntensity: 0.5, emissive: 0x2a2824 });
    const deep = new THREE.MeshStandardMaterial({ color: 0x8f918c, roughness: 0.5, emissive: 0x141414 });
    box(clay, 0.5, 0.025, 0.96, sx, y + 0.012, sz);
    for (const dz of [-0.235, 0.235]) {
      box(deep, 0.38, 0.004, 0.4, sx, y + 0.026, sz + dz);                       // the basin, seen from above
      const drain = new THREE.Mesh(new THREE.CircleGeometry(0.03, 16), M.brass); drain.rotation.x = -Math.PI / 2; drain.position.set(sx, y + 0.029, sz + dz); g.add(drain);
    }
    box(clay, 0.38, 0.006, 0.05, sx, y + 0.027, sz);                               // the bridge between the two basins
    const tx = OW - S * 0.1;                                                       // the tap: a brass bridge with a tall swan neck
    cyl(M.brass, 0.018, 0.022, 0.05, tx, y + 0.05, sz); cyl(M.brass, 0.012, 0.012, 0.3, tx, y + 0.2, sz);
    const neck = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 8, 20, Math.PI), M.brass); neck.position.set(tx - S * 0.11, y + 0.35, sz); neck.rotation.y = Math.PI / 2; neck.rotation.z = 0; g.add(neck);
    neck.rotation.set(0, 0, S < 0 ? 0 : Math.PI); neck.position.set(tx - S * 0.11, y + 0.35, sz);
    cyl(M.brass, 0.012, 0.01, 0.07, tx - S * 0.22, y + 0.315, sz);
    for (const dz of [-0.09, 0.09]) { cyl(M.brass, 0.02, 0.02, 0.04, tx, y + 0.12, sz + dz); box(M.brass, 0.02, 0.012, 0.06, tx, y + 0.145, sz + dz * 1.4); }
    // 7 Dec: click the tap: the water runs, click again and it stops. Every second time it sprays up at you instead: Ooops!
    const spx = tx - S * 0.22, spy = y + 0.28;
    tap.hit = box(new THREE.MeshBasicMaterial({ visible: false }), 0.4, 0.45, 0.35, tx - S * 0.1, y + 0.22, sz);
    tap.water = cyl(new THREE.MeshStandardMaterial({ color: 0xd8ecff, transparent: true, opacity: 0.75, roughness: 0.05, envMap: env, emissive: 0x4a6a8a, depthWrite: false }), 0.011, 0.016, spy - y - 0.02, spx, (spy + y) / 2, sz, 10, true);
    tap.water.visible = false; tap.spout = new THREE.Vector3(spx, spy, sz); tap.base = y + 0.03; tap.g = g;
  }
  // 5 Dec: the run under the back windows (and its sink) is taken away, so the windows are free
  // the olive island with a marble top, three boucle stools on the dining-room side, three glass pendants
  const IX = X(14.005), IZ = -6.3;   // 6 Dec: the dark paneled island is part of Kitchen_Fit
  for (const dx of [-0.9, 0, 0.9]) {
    const sx = IX + dx * 1.005, sz = IZ + 0.97;
    { const c = { name: 'kitchen stool ' + (chairs.length - 7), def: { x: sx, z: sz, r: 0 }, hx: 0.24, hz: 0.24, o: null }; chairs.push(c); put('Counter_Stool', sx, 0, sz).then(o => c.o = o); }
    // pendant
    put('Glass_Pendant', sx, 0, IZ + 0.1);
    const fil = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), M.glow); iBulbs.push(fil); fil.position.set(sx, 2.24, IZ + 0.1); g.add(fil);
  }
  // 7 Dec: the island's flowers are an arrangement you can change (flowers.js)
  for (const dx of [0.6, 0.85]) { cyl(M.glass, 0.04, 0.04, 0.08, IX + dx, CT + 0.09, IZ + 0.15); cyl(M.candle, 0.016, 0.016, 0.025, IX + dx, CT + 0.08, IZ + 0.15); }
  ob(IX - 1.65, IX + 1.65, IZ - 0.67, IZ + 0.62);   // 7 Dec: the island; the stools are movable
  const islandLight = new THREE.PointLight(0xffd59a, 3.5, 7, 1.6); islandLight.position.set(IX, 2.1, IZ + 0.3); g.add(islandLight);
  // a cutting board and a bowl of clementines on the worktop by the range
  box(M.wood, 0.36, 0.025, 0.5, xb - S * 0.02, CT + 0.055, rangeZ + 1.1);
  { const bg = new THREE.Group(), bx = xb - S * 0.02, bz = rangeZ - 1.2; bg.position.set(bx, 0, bz); g.add(bg); bowl.g = bg; bowl.y = CT;   // 9 Dec: the bowl can be dragged along the worktops and the island
    const n0 = g.children.length; cyl(M.stoneware, 0.14, 0.09, 0.08, bx, CT + 0.08, bz, 20);
    for (let i = 0; i < 6; i++) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), L(0xe07a1a, 0x5a2a04)); o.position.set(bx + Math.cos(i) * 0.06, CT + 0.13 + (i > 3 ? 0.04 : 0), bz + Math.sin(i) * 0.06); g.add(o); }
    for (const o of g.children.slice(n0)) bg.attach(o);
    const x0 = Math.min(OW, OW - S * RUN_D) + 0.15, x1 = Math.max(OW, OW - S * RUN_D) - 0.15;
    bowl.areas = [[x0, x1, runZ0 + 0.2, rangeZ - 0.62], [x0, x1, rangeZ + 0.62, runZ1 - 0.2], [IX - 1.5, IX + 1.5, IZ - 0.5, IZ + 0.45]];
    try { const q = JSON.parse(localStorage.getItem(BOWL_KEY) || 'null'); if (q && bowlOk(q.x, q.z)) { bg.position.x = q.x; bg.position.z = q.z; } } catch (e) {} }
  // the light switches (click a lamp, the stove or the candles; or the remote / night for all)
  const candleOn = M.candle.color.clone(), candleOff = new THREE.Color(0.85, 0.82, 0.76);
  // 9 Dec: click the lamps over the table and the dining room goes from bright, to soft, to cosy, to a candle-lit dinner, then dark
  const applyMood = () => { const m = MOODS[mood]; dBulbs.forEach(b => b.visible = m.light > 0); tableLight.intensity = m.light; tableLight.color.setHex(m.col); dGlow.color.copy(BULB0).multiplyScalar(m.glow).lerp(new THREE.Color(1.6, 0.6, 0.2), m.warm); Dine.mood(m.cand); if (islandLight.intensity > 0) islandLight.intensity = islandK(); try { localStorage.setItem(MOOD_KEY, String(mood)); } catch (e) {} };
  const islandK = () => 3.5 * Math.max(0.3, MOODS[mood].light / 4.5);   /* the island lamps follow the mood too */
  Lights.register({ id: 'kDining', name: 'the lamps over the dining table', scene: 'boutique', meshes: Lights.hits(g, [[TX - 0.8, 2.15, TZ, 0.42], [TX + 0.8, 2.15, TZ, 0.42]]),
    set: on => { if (!on) mood = MOODS.length - 1; else if (mood === MOODS.length - 1) mood = 0; applyMood(); },
    cycle: () => { mood = (mood + 1) % MOODS.length; applyMood(); return MOODS[mood].say; }, isOn: () => mood !== MOODS.length - 1 });
  Lights.register({ id: 'kIsland', name: 'the lamps over the island', scene: 'boutique', meshes: Lights.hits(g, [-0.9, 0, 0.9].map(dx => [IX + dx, 2.25, IZ + 0.1, 0.2])), set: on => { iBulbs.forEach(b => b.visible = on); islandLight.intensity = on ? islandK() : 0; } });
  Lights.register({ id: 'kStove', name: 'the fire in the wood stove', scene: 'boutique', meshes: Lights.hits(g, [[X(17.45), 1.0, -0.9, 0.5]]), set: on => { stoveOn = on; flames.forEach(f => f.visible = on); if (fireGlow) fireGlow.visible = on; if (fireLight) fireLight.intensity = on ? 3 : 0; } });
  Lights.register({ id: 'kCandles', name: 'the candles', scene: 'boutique', meshes: (Dine.candleHits.push(...Lights.hits(g, [[X(14), 1.0, 5.68, 0.35], [IX + 0.72, CT + 0.1, IZ + 0.15, 0.2]])), Dine.candleHits),   /* 9 Dec: the table candles' own hit spots move with them (diningtable.js) */ set: on => { M.candle.color.copy(on ? candleOn : candleOff); Dine.candles(on); } });
  return g;
}
// 6 Dec: Drawer 01 opens and closes when you click it (it slides 0.40 m into the room, as tested in Blender)
function dropTex() { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  r.addColorStop(0, 'rgba(235,248,255,1)'); r.addColorStop(0.5, 'rgba(170,210,255,.6)'); r.addColorStop(1, 'rgba(150,200,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function ooopsTex() {   // a round bubbly word
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = 'rgba(210,235,255,.35)'; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 6; g.beginPath(); g.ellipse(256, 128, 236, 108, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(150, 70, 50, 18, -0.4, 0, 7); g.fill();
  g.font = 'italic 900 118px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = '#1d5fa8'; g.strokeText('Ooops!', 256, 134); g.fillStyle = '#ffffff'; g.fillText('Ooops!', 256, 134);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function tapClick(ray) {
  if (!tap.hit) return null; const h = ray.intersectObject(tap.hit, false)[0]; if (!h || h.distance > 3.5) return null;
  if (tap.on) { tap.on = false; tap.water.visible = false; return 'The tap is off'; }
  tap.n++;
  if (tap.n % 2 === 0) {   // a spray up towards you, and down again
    if (!tap.spray) { const N = 260, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
      tap.spray = new THREE.Points(geo, new THREE.PointsMaterial({ map: dropTex(), size: 0.07, transparent: true, depthWrite: false, toneMapped: false })); tap.spray.frustumCulled = false; tap.g.add(tap.spray);
      tap.ps = Array.from({ length: N }, () => ({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, d: 0, live: false })); }
    const o = ray.ray.origin, dx = o.x - tap.spout.x, dz = o.z - tap.spout.z, L = Math.hypot(dx, dz) || 1, D = Math.min(L, 2.2);
    tap.ps.forEach((q, i) => { const k = 0.75 + Math.random() * 0.4, sp = (Math.random() - 0.5) * 0.5, T = 0.75 + Math.random() * 0.2;
      Object.assign(q, { x: tap.spout.x, y: tap.spout.y, z: tap.spout.z, vx: (dx / L * D * k - dz / L * sp) / T, vz: (dz / L * D * k + dx / L * sp) / T, vy: 3.6 + Math.random() * 0.9, d: i / tap.ps.length * 0.45, live: true }); });
    tap.spray.visible = true; tap.oT = 0; tap.oAt = tap.spout.clone().add(new THREE.Vector3(-S * 0.5, 0.25, 0));
    return 'Ooops!';
  }
  tap.on = true; tap.water.visible = true; return 'The water is running · click the tap to turn it off';
}
function smokeTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(70,68,66,.9)'); r.addColorStop(0.55, 'rgba(90,88,86,.45)'); r.addColorStop(1, 'rgba(110,108,105,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function ovenClick(ray) {   // 7 Dec: open the oven and a cloud of black smoke rolls out: Ooops!
  if (!oven.hit) return null; const h = ray.intersectObject(oven.hit, false)[0]; if (!h || h.distance > 4.5) return null;
  if (oven.t >= 0) return 'Ooops!';
  if (!oven.smoke) { const N = 500, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    oven.smoke = new THREE.Points(geo, new THREE.PointsMaterial({ map: smokeTex(), size: 0.9, transparent: true, depthWrite: false, opacity: 0.9 })); oven.smoke.frustumCulled = false; tap.g.add(oven.smoke);
    oven.ps = Array.from({ length: N }, () => ({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, life: 0 })); }
  puff({ at: oven.at, ox: -S, oz: 0, up: 0.5, word: oven.at.clone().add(new THREE.Vector3(-S * 0.7, 1.0, 0)) });
  return 'Ooops!';
}
function puff(src) {   // 9 Dec: the same black cloud and Ooops! from the oven, a hob zone or the wood stove
  if (!oven.smoke) { const N = 500, geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    oven.smoke = new THREE.Points(geo, new THREE.PointsMaterial({ map: smokeTex(), size: 0.9, transparent: true, depthWrite: false, opacity: 0.9 })); oven.smoke.frustumCulled = false; tap.g.add(oven.smoke);
    oven.ps = Array.from({ length: N }, () => ({ x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, life: 0 })); }
  oven.src = src; oven.t = 0; oven.i = 0; oven.smoke.visible = true; oven.smoke.material.opacity = 0.9;
  tap.oT = 0; tap.oAt = src.word.clone();
}
function hobClick(ray) {
  if (!hob.hit) return null; const h = ray.intersectObject(hob.hit, true)[0]; if (!h || h.distance > 4) return null;
  if (oven.t >= 0) return 'Ooops!';
  const zc = h.object.position; puff({ at: zc.clone().add(new THREE.Vector3(0, 0.05, 0)), ox: -S * 0.35, oz: 0, up: 1.1, spread: 0.18, word: zc.clone().add(new THREE.Vector3(-S * 0.6, 0.9, 0)) });
  return 'Ooops!';
}
function stoveClick(ray) {
  if (!sdoor.hit) return null; const h = ray.intersectObject(sdoor.hit, false)[0]; if (!h || h.distance > 4.5) return null;
  if (sdoor.want) { sdoor.want = 0; return 'The stove door closes'; }
  sdoor.want = 1; setTimeout(() => puff({ at: sdoor.at, ox: -S, oz: 0, up: 0.6, word: sdoor.at.clone().add(new THREE.Vector3(-S * 0.6, 0.9, 0)) }), 350);
  return 'Ooops!';
}
function bowlOk(x, z) { return bowl.areas.some(a => x > a[0] && x < a[1] && z > a[2] && z < a[3]); }
const _bp = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), _bh = new THREE.Vector3();
export function bowlGrab(ray) {
  if (!bowl.g) return false; const h = ray.intersectObject(bowl.g, true)[0]; if (!h || h.distance > 4) return false;
  _bp.constant = -(bowl.y + 0.08); if (!ray.ray.intersectPlane(_bp, _bh)) return false;
  bowl.drag = { dx: bowl.g.position.x - _bh.x, dz: bowl.g.position.z - _bh.z, moved: false }; return true;
}
export function bowlMove(ray) {
  if (!bowl.drag || !ray.ray.intersectPlane(_bp, _bh)) return; const x = _bh.x + bowl.drag.dx, z = _bh.z + bowl.drag.dz, p = bowl.g.position;
  if (bowlOk(x, z)) { p.x = x; p.z = z; bowl.drag.moved = true; } else if (bowlOk(x, p.z)) { p.x = x; bowl.drag.moved = true; } else if (bowlOk(p.x, z)) { p.z = z; bowl.drag.moved = true; }
}
export function bowlDrop() { if (!bowl.drag) return null; const m = bowl.drag.moved; bowl.drag = null;
  if (m) { try { localStorage.setItem(BOWL_KEY, JSON.stringify({ x: bowl.g.position.x, z: bowl.g.position.z })); } catch (e) {} return 'The clementines stay here'; } return 'Drag the bowl along the worktop or onto the island'; }
export function handleClick(ray) {
  { const m = tapClick(ray); if (m) return m; }
  { const m = KDoors.click(ray); if (m) return m; }
  { const m = ovenClick(ray); if (m) return m; }
  { const m = hobClick(ray); if (m) return m; }
  { const m = stoveClick(ray); if (m) return m; }
  if (!drawer) return null;
  const h = ray.intersectObject(drawer, true)[0]; if (!h || h.distance > 4) return null;
  drawerWant = drawerWant ? 0 : 1; return drawerWant ? 'The drawer slides open' : 'The drawer slides shut';
}
export const doorTest = (kind, i) => KDoors.testOpen(kind, i), doorState = () => KDoors.state(), doorDebug = () => KDoors.debug();
export function drawerState() { return drawer ? { open: drawerK, want: drawerWant } : null; }
export function tick(t) {
  { const dt = Math.min(0.05, t - (tick.t || t)); KDoors.tick(dt);
    if (tap.on) tap.water.scale.x = tap.water.scale.z = 1 + 0.12 * Math.sin(t * 40);
    if (tap.spray && tap.spray.visible) { const pos = tap.spray.geometry.attributes.position; let live = 0;
      tap.ps.forEach((q, i) => { if (q.live) { if (q.d > 0) { q.d -= dt; pos.setXYZ(i, q.x, -99, q.z); live++; return; } q.vy -= 9.8 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < 0.02) q.live = false; else live++; } pos.setXYZ(i, q.x, q.live ? q.y : -99, q.z); });
      pos.needsUpdate = true; if (!live) tap.spray.visible = false; }
    if (sdoor.piv) { sdoor.k += Math.sign(sdoor.want - sdoor.k) * Math.min(Math.abs(sdoor.want - sdoor.k), dt * 1.6); const e = sdoor.k * sdoor.k * (3 - 2 * sdoor.k); sdoor.piv.rotation.y = -1.75 * e; }
    if (oven.t >= 0) { oven.t += dt; const pos = oven.smoke.geometry.attributes.position;
      const sc = oven.src, sp = sc.spread || 0.5;
      if (oven.t < 2.6) for (let i = 0, n = Math.ceil(dt * 190); i < n; i++) { const q = oven.ps[oven.i = (oven.i + 1) % oven.ps.length];   // billowing out of the door, rolling up
        const out = 0.9 + Math.random() * 0.9; Object.assign(q, { x: sc.at.x + (Math.random() - 0.5) * sp * 0.6, y: sc.at.y + (Math.random() - 0.5) * sp * 0.8, z: sc.at.z + (Math.random() - 0.5) * sp * 1.2, vx: sc.ox * out, vy: sc.up + Math.random() * 0.9, vz: sc.oz * out + (Math.random() - 0.5) * 0.9, life: 2.4 + Math.random() * 1.6 }); }
      oven.ps.forEach((q, i) => { if (q.life > 0) { q.life -= dt; q.x += q.vx * dt; q.y = Math.min(2.9, q.y + q.vy * dt); q.z += q.vz * dt; q.vx *= 0.975; q.vz *= 0.985; } else q.y = -99; pos.setXYZ(i, q.x, q.y, q.z); });
      pos.needsUpdate = true; oven.smoke.material.opacity = 0.9 * Math.min(1, Math.max(0, (6.5 - oven.t) / 2));   // and then it clears
      if (oven.t > 6.5) { oven.t = -1; oven.smoke.visible = false; oven.ps.forEach(q => q.life = 0); } }
    if (tap.oT >= 0) { tap.oT += dt;   // the word bubbles up right after the spray
      if (!tap.ooops) { tap.ooops = new THREE.Sprite(new THREE.SpriteMaterial({ map: ooopsTex(), transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); tap.ooops.renderOrder = 40; tap.g.add(tap.ooops); }
      const k = Math.max(0, tap.oT - 0.5), sc = Math.min(1, k * 3) * (1 + 0.05 * Math.sin(tap.oT * 9));
      tap.ooops.visible = k > 0; tap.ooops.position.set(tap.oAt.x, tap.oAt.y + k * 0.35, tap.oAt.z); tap.ooops.scale.set(0.9 * sc, 0.45 * sc, 1);
      tap.ooops.material.opacity = Math.min(1, 3.5 - k); if (k > 3.5) { tap.oT = -1; tap.ooops.visible = false; } }
  }
  { const dt = Math.min(0.05, t - (tick.t || t)); tick.t = t;
    if (drawer && drawerK !== drawerWant) { drawerK = drawerWant ? Math.min(1, drawerK + dt * 2.2) : Math.max(0, drawerK - dt * 2.2); const e = drawerK * drawerK * (3 - 2 * drawerK); drawer.position.x = drawerX0 + e * DRAWER_STROKE; } }
  if (!stoveOn) return;
  for (let i = 0; i < flames.length; i++) { const f = flames[i]; const k = 0.75 + 0.35 * Math.sin(t * (6 + i) + i * 1.7) + 0.15 * Math.sin(t * 13 + i); f.scale.set(1, k, 1); f.position.y = 0.88 + 0.14 * k * 0.5; }
  if (fireLight) fireLight.intensity = 2.6 + 0.8 * Math.sin(t * 9) * Math.sin(t * 3.7);
  if (fireGlow) fireGlow.material.color.setRGB(2.0 + 0.4 * Math.sin(t * 7), 0.75 + 0.1 * Math.sin(t * 5), 0.15);
}
