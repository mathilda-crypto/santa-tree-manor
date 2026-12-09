// The white bedroom (5 Dec), after Mathilda's picture: the west back room upstairs, looking out to the back of the house.
// A huge round white "jumphouse" bed heaped with duvets and pillows under sheer white drapes from a crown in the ceiling,
// a white and gold crystal chandelier, white walls and white sheer curtains (siderooms.js). Made in Blender
// (st/bedroom/Bedroom_Set.json). As you walk into the room you start to float a little, and on the bed you bounce softly.
import * as THREE from 'three';
import * as Curtains from './bedcurtains.js';   // 9 Dec: the drapes can be drawn aside
import { load } from './roomsets.js';
import * as Lights from './lights.js';

export const BED = { x: -14.7, z: -7.8, y: 3.6, mat: 2.2, rim: 2.68 };   // 7 Dec (late evening): 0.9 m further back (was z -6.9), so there is room to stand in front of the Sleep Closet
const ROOM = { x0: -18.5, x1: -10.9, z0: -11.4, z1: -2.2, level: 1 };
// the opening in the drapes: turned towards the door from the gallery (Blender +x -> three (cos, -sin))
const GAP_RY = 0.56, GAP = { x: Math.cos(GAP_RY), z: -Math.sin(GAP_RY) }, DRAPE_R = 2.8, GAP_COS = Math.cos(0.5);
const inOpening = (x, z) => { const o = Curtains.opening(); let a = Math.atan2(-(z - BED.z), x - BED.x) - GAP_RY; a = Math.atan2(Math.sin(a), Math.cos(a)); return a < o[0] && a > o[1]; };   // 9 Dec: wider when the drapes are drawn aside
// may you step from (x0, z0) to (x1, z1): through the drapes only at the opening
export function canStep(x0, z0, x1, z1, level) {
  if (level !== ROOM.level || x1 > ROOM.x1 + 0.5) return true;
  const a = Math.hypot(x0 - BED.x, z0 - BED.z) < DRAPE_R, b = Math.hypot(x1 - BED.x, z1 - BED.z) < DRAPE_R;
  return a === b || inOpening(x1, z1);
}
// by the opening: climb in; on the bed: climb out
export function action(x, z, level) {
  if (level !== ROOM.level || x > ROOM.x1) return null;
  const d = Math.hypot(x - BED.x, z - BED.z);
  if (d < BED.mat) return 'out';
  if (d > DRAPE_R - 0.3 && d < DRAPE_R + 1.6 && inOpening(x, z)) return 'in';
  return null;
}
export function glideFor(kind) {
  climb = 0;
  return kind === 'in' ? { x: BED.x + GAP.x * 0.5, z: BED.z + GAP.z * 0.5, yaw: Math.atan2(-GAP.x, GAP.z) }
                       : { x: -11.9, z: -8.8, yaw: -2.6 };   /* 8 Dec: just inside the door, facing the Sleep Closet: the way out is right behind you */
}
let climb = -1, t = 0, roomK = 0, bedK = 0, rimK = 0, moving = 0;

function tex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(rx, ry); tx.anisotropy = 8; return tx;
}
let rs = 7; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
const cotton = () => tex(128, 128, (g, w, h) => { g.fillStyle = '#f4f2ee'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.5)' : 'rgba(170,160,150,.10)'; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1); } }, 6, 6);

// 5 Dec: white glimmering light coming out of the bedroom: a soft white glow under and in front of its door in the gallery,
// and little sparkles drifting out into the gallery (more when the door is open)
let glim = null;
function buildGlimmer(scene, door) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d');
  const gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(235,240,255,.6)'); gr.addColorStop(1, 'rgba(220,230,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64);
  q.strokeStyle = 'rgba(255,255,255,.8)'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(32, 4); q.lineTo(32, 60); q.moveTo(4, 32); q.lineTo(60, 32); q.stroke();
  const tex = new THREE.CanvasTexture(c);
  const N = 90, pos = new Float32Array(N * 3), P = [];
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: tex, size: 0.09, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.6, 1.6, 1.75) }));
  pts.frustumCulled = false; scene.add(pts);
  for (let i = 0; i < N; i++) P.push({ life: -Math.random() * 6 });
  const floorTex = (() => { const k = document.createElement('canvas'); k.width = 128; k.height = 256; const g = k.getContext('2d'); const lg = g.createLinearGradient(0, 0, 128, 0); lg.addColorStop(0, 'rgba(255,255,255,.9)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = lg; g.fillRect(0, 0, 128, 256);
    g.globalCompositeOperation = 'destination-in'; const vg = g.createLinearGradient(0, 0, 0, 256); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.2, 'rgba(0,0,0,1)'); vg.addColorStop(0.8, 'rgba(0,0,0,1)'); vg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = vg; g.fillRect(0, 0, 128, 256); return new THREE.CanvasTexture(k); })();
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.8), new THREE.MeshBasicMaterial({ map: floorTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.85, 0.88, 1.0) }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(door.x + 0.7, door.y0 + 0.008, door.z); scene.add(pool);
  const light = new THREE.PointLight(0xeef2ff, 1.2, 4.5, 1.5); light.position.set(door.x + 0.5, door.y0 + 0.6, door.z); scene.add(light);
  glim = { door, P, pos, geo, pool, light };
}
function tickGlimmer(dt) {
  if (!glim) return;
  const { door, P, pos, geo, pool, light } = glim, open = door.open, tw = 0.85 + 0.15 * Math.sin(t * 2.3);
  pool.material.opacity = (0.45 + 0.55 * open) * tw; pool.scale.x = 0.6 + 1.2 * open; pool.position.x = door.x + 0.3 + 0.6 * open;
  light.intensity = (0.7 + 1.6 * open) * tw;
  for (let i = 0; i < P.length; i++) {
    const p = P[i]; p.life -= dt;
    if (p.life <= 0) {   // a new sparkle: from the gap under the door when it is shut, from the whole doorway when it is open
      if (p.life > -0.01 || Math.random() < (open > 0.3 ? 0.9 : 0.25) * dt * 3) {
        p.life = 3 + Math.random() * 3; p.age = 0; p.x = door.x - 0.05; p.z = door.z + (Math.random() - 0.5) * door.w * 0.9;
        p.y = door.y0 + (open > 0.3 ? 0.1 + Math.random() * door.h * 0.9 : 0.02 + Math.random() * 0.08);
        p.vx = 0.18 + Math.random() * 0.25; p.vy = 0.04 + Math.random() * 0.1; p.ph = Math.random() * 6;
      } else { pos[i * 3 + 1] = -100; continue; }
    }
    p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += Math.sin(t * 1.3 + p.ph) * 0.08 * dt;
    const blink = Math.sin(p.age * 6 + p.ph) > -0.3 ? 1 : 0;
    pos[i * 3] = p.x; pos[i * 3 + 1] = blink ? p.y : -100; pos[i * 3 + 2] = p.z;
  }
  geo.attributes.position.needsUpdate = true;
}
export function tick(dt) { tickGlimmer(dt); tickHearts(dt); }
// 5 Dec (evening): Mathilda's glass hearts, "It's my life", sail slowly down through the room and fade before the floor
const HEART_COLS = ['pink', 'blue', 'green', 'yellow', 'violet', 'orange', 'sky', 'teal'];
let hearts = null, heartTex = [], heartT = 0, inRoomNow = false;
function buildHearts(scene) {
  const L = new THREE.TextureLoader();
  heartTex = HEART_COLS.map(c => L.load(`st/bedroom/hearts/${c}.webp`, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; }));
  hearts = { g: new THREE.Group(), list: [] }; hearts.g.name = 'Falling_Hearts'; hearts.g.visible = false; scene.add(hearts.g);
}
const TOP = ROOM_Y0() + 3.45, FADE_AT = ROOM_Y0() + 2.0, GONE_AT = ROOM_Y0() + 0.9;
function ROOM_Y0() { return 3.6; }
function spawnHeart(yTop) {
  const i = Math.floor(Math.random() * HEART_COLS.length), m = new THREE.SpriteMaterial({ map: heartTex[i], transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false });
  const sp = new THREE.Sprite(m), size = 0.44 + Math.random() * 0.14; sp.scale.set(size, size * 0.87, 1);
  // 5 Dec (evening): everywhere: over the bed inside the drapes, in front of the bed (towards the opening) and around the room
  let x, z; const r = Math.random();
  if (r < 0.3) { const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * (DRAPE_R - 0.5); x = BED.x + Math.cos(a) * d; z = BED.z + Math.sin(a) * d; }
  else if (r < 0.6) { const d = DRAPE_R + 0.4 + Math.random() * 1.6, side = (Math.random() - 0.5) * 2.4; x = BED.x + GAP.x * d - GAP.z * side; z = BED.z + GAP.z * d + GAP.x * side; }
  else { x = ROOM.x0 + 0.6 + Math.random() * (ROOM.x1 - ROOM.x0 - 1.2); z = ROOM.z0 + 0.6 + Math.random() * (ROOM.z1 - ROOM.z0 - 1.2); }
  x = Math.max(ROOM.x0 + 0.4, Math.min(ROOM.x1 - 0.4, x)); z = Math.max(ROOM.z0 + 0.4, Math.min(ROOM.z1 - 0.4, z));
  sp.position.set(x, yTop, z); hearts.g.add(sp);
  hearts.list.push({ sp, x, z, v: 0.16 + Math.random() * 0.08, ph: Math.random() * 6, sw: 0.12 + Math.random() * 0.12 });
}
function tickHearts(dt) {
  if (!hearts) return;
  hearts.g.visible = inRoomNow; if (!inRoomNow) return;
  heartT += dt;
  if (hearts.list.length < 24 && heartT > 0.45) { heartT = 0; spawnHeart(TOP); }
  for (let i = hearts.list.length - 1; i >= 0; i--) {
    const h = hearts.list[i], p = h.sp.position; p.y -= h.v * dt; h.ph += dt;
    p.x = h.x + Math.sin(h.ph * 0.9) * h.sw; p.z = h.z + Math.cos(h.ph * 0.7) * h.sw * 0.6;   // a soft sway, like a leaf
    h.sp.material.rotation = Math.sin(h.ph * 1.1) * 0.22;
    const fin = Math.min(1, (TOP - p.y) / 0.5), fout = Math.max(0, Math.min(1, (p.y - GONE_AT) / (FADE_AT - GONE_AT)));
    h.sp.material.opacity = Math.min(fin, fout) * 0.95;
    if (p.y < GONE_AT) { hearts.g.remove(h.sp); h.sp.material.dispose(); hearts.list.splice(i, 1); }
  }
}
export function build({ scene, env, door }) {
  buildHearts(scene);
  if (door) buildGlimmer(scene, door);
  const L = (color, emissive, extra = {}) => new THREE.MeshLambertMaterial({ color, emissive, ...extra });
  const tx = cotton();
  const M = {
    BR_Linen: L(0xece8e1, 0x7d7973, { map: tx }), BR_Quilt: L(0xefebe5, 0x84807a, { map: tx }), BR_Duvet: L(0xf6f4f0, 0x8e8a84, { map: tx, side: THREE.DoubleSide }),
    BR_Pillow: L(0xf3f1ec, 0x8a867f, { map: tx, side: THREE.DoubleSide }), BR_White: L(0xefece6, 0x8a867f),
    BR_Sheer: new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x9c9a96, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false }),
    BR_Gold: new THREE.MeshStandardMaterial({ color: 0xd8b26a, metalness: 0.85, roughness: 0.3, emissive: 0x4a3612, envMap: env || null }),
    BR_Crystal: new THREE.MeshStandardMaterial({ color: 0xeaf4ff, metalness: 0.1, roughness: 0.02, transparent: true, opacity: 0.72, emissive: 0x6f7a88, envMap: env || null }),
    BR_Bulb: new THREE.MeshBasicMaterial({ color: 0xffe2b0 })
  };
  const g = new THREE.Group(); g.name = 'White_Bedroom'; scene.add(g);
  const light = new THREE.PointLight(0xffe4bd, 3.4, 11, 1.6); light.position.set(BED.x, BED.y + 2.6, BED.z); g.add(light);
  const bulbOff = new THREE.Color(0xd9d2c4), bulbOn = new THREE.Color(0xffe2b0);
  load('Bedroom_Set', 'bedroom').then(set => {
    const put = (name, x, z, ry = 0) => { const src = set.getObjectByName(name); if (!src) return null; const o = src.clone(true); o.position.set(x, BED.y, z); o.rotation.y = ry;
      o.traverse(m => { if (m.isMesh) { m.material = M[m.material.name] || m.material; if (m.material === M.BR_Sheer) m.renderOrder = 2; } }); g.add(o); return o; };
    put('Bed', BED.x, BED.z); { const c = put('Canopy', BED.x, BED.z, GAP_RY); if (c) Curtains.setup(c, g); } put('Chandelier', BED.x, BED.z);   // the opening in the drapes faces the door
    put('Pouf', -11.9, -3.1); put('Pouf', -17.6, -3.0);   // 5 Dec: the first pouf was half through the wall, out on the gallery; now inside
  });
  Lights.register({ id: 'bChand', name: 'the chandelier in the white bedroom', scene: 'boutique', meshes: Lights.hits(g, [[BED.x, BED.y + 2.85, BED.z, 0.75]]),
    set: on => { light.intensity = on ? 3.4 : 0.35; M.BR_Bulb.color.copy(on ? bulbOn : bulbOff); } });
  return g;
}

// called every frame: how much higher the eye goes, and how fast you walk. In the room you float gently; on the bed you bounce.
export function lift(x, z, level, dt, isMoving, calm) {
  t += dt;
  const inRoom = level === ROOM.level && x > ROOM.x0 && x < ROOM.x1 && z > ROOM.z0 && z < ROOM.z1;
  if (inRoom && !inRoomNow && hearts && !hearts.list.length) for (let k = 0; k < 12; k++) { spawnHeart(TOP - k * 0.22); }   // the room is already full of them as you come in
  inRoomNow = inRoom;
  const d = Math.hypot(x - BED.x, z - BED.z), onMat = inRoom && d < BED.mat, onRim = inRoom && !onMat && d < BED.rim;
  const k = Math.min(1, dt * 2.5);
  roomK += ((inRoom ? 1 : 0) - roomK) * Math.min(1, dt * 1.2);
  bedK += ((onMat ? 1 : 0) - bedK) * k; rimK += ((onRim ? 1 : 0) - rimK) * k;
  moving += ((isMoving ? 1 : 0) - moving) * Math.min(1, dt * 3);
  const amp = calm ? 0.35 : 1;
  const float = roomK * 0.06 * Math.sin(t * 1.3) * amp;
  // 5 Dec: four times higher, still slow and floating: a soft rise and fall, higher while you walk about
  const floaty = 0.5 - 0.5 * Math.cos(t * (1.7 + 0.5 * moving));
  let bounce = bedK * (0.46 + amp * (0.4 + 0.56 * moving) * floaty);
  const dc = Math.hypot(x - BED.x, z - BED.z); if (dc < 1.1) bounce = Math.min(bounce, 0.46 + 0.25 + 0.6 * (dc / 1.1));   // not up into the chandelier
  if (climb >= 0) { climb += dt; const k = Math.min(1, climb / 1.5); bounce += 0.75 * Math.sin(Math.PI * k); if (k >= 1) climb = -1; }   // a hop over the rim
  return { dy: float + bounce + rimK * 0.8, speed: 1 - 0.28 * roomK };
}
