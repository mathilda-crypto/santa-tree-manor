// The white bedroom (5 Dec), after Mathilda's picture: the west back room upstairs, looking out to the back of the house.
// A huge round white "jumphouse" bed heaped with duvets and pillows under sheer white drapes from a crown in the ceiling,
// a white and gold crystal chandelier, white walls and white sheer curtains (siderooms.js). Made in Blender
// (st/bedroom/Bedroom_Set.json). As you walk into the room you start to float a little, and on the bed you bounce softly.
import * as THREE from 'three';
import { load } from './roomsets.js';
import * as Lights from './lights.js';

export const BED = { x: -14.7, z: -6.9, y: 3.6, mat: 2.2, rim: 2.68 };
const ROOM = { x0: -18.5, x1: -10.9, z0: -11.4, z1: -2.2, level: 1 };
// the opening in the drapes: turned towards the door from the gallery (Blender +x -> three (cos, -sin))
const GAP_RY = 0.56, GAP = { x: Math.cos(GAP_RY), z: -Math.sin(GAP_RY) }, DRAPE_R = 2.8, GAP_COS = Math.cos(0.5);
const inOpening = (x, z) => { const dx = x - BED.x, dz = z - BED.z, d = Math.hypot(dx, dz) || 1; return (dx * GAP.x + dz * GAP.z) / d > GAP_COS; };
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
  return kind === 'in' ? { x: BED.x + GAP.x * 0.5, z: BED.z + GAP.z * 0.5, yaw: Math.atan2(-GAP.x, GAP.z) }
                       : { x: BED.x + GAP.x * 3.5, z: BED.z + GAP.z * 3.5, yaw: Math.atan2(GAP.x, -GAP.z) };
}
let t = 0, roomK = 0, bedK = 0, rimK = 0, moving = 0;

function tex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(rx, ry); tx.anisotropy = 8; return tx;
}
let rs = 7; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
const cotton = () => tex(128, 128, (g, w, h) => { g.fillStyle = '#f4f2ee'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.5)' : 'rgba(170,160,150,.10)'; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1); } }, 6, 6);

export function build({ scene, env }) {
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
    const put = (name, x, z, ry = 0) => { const src = set.getObjectByName(name); if (!src) return; const o = src.clone(true); o.position.set(x, BED.y, z); o.rotation.y = ry;
      o.traverse(m => { if (m.isMesh) { m.material = M[m.material.name] || m.material; if (m.material === M.BR_Sheer) m.renderOrder = 2; } }); g.add(o); };
    put('Bed', BED.x, BED.z); put('Canopy', BED.x, BED.z, GAP_RY); put('Chandelier', BED.x, BED.z);   // the opening in the drapes faces the door
    put('Pouf', -10.7, -3.1); put('Pouf', -17.6, -3.0);
  });
  Lights.register({ id: 'bChand', name: 'the chandelier in the white bedroom', scene: 'boutique', meshes: Lights.hits(g, [[BED.x, BED.y + 2.85, BED.z, 0.75]]),
    set: on => { light.intensity = on ? 3.4 : 0.35; M.BR_Bulb.color.copy(on ? bulbOn : bulbOff); } });
  return g;
}

// called every frame: how much higher the eye goes, and how fast you walk. In the room you float gently; on the bed you bounce.
export function lift(x, z, level, dt, isMoving, calm) {
  t += dt;
  const inRoom = level === ROOM.level && x > ROOM.x0 && x < ROOM.x1 && z > ROOM.z0 && z < ROOM.z1;
  const d = Math.hypot(x - BED.x, z - BED.z), onMat = inRoom && d < BED.mat, onRim = inRoom && !onMat && d < BED.rim;
  const k = Math.min(1, dt * 2.5);
  roomK += ((inRoom ? 1 : 0) - roomK) * Math.min(1, dt * 1.2);
  bedK += ((onMat ? 1 : 0) - bedK) * k; rimK += ((onRim ? 1 : 0) - rimK) * k;
  moving += ((isMoving ? 1 : 0) - moving) * Math.min(1, dt * 3);
  const amp = calm ? 0.35 : 1;
  const float = roomK * 0.06 * Math.sin(t * 1.3) * amp;
  const bounce = bedK * (0.46 + amp * (0.1 + 0.14 * moving) * Math.abs(Math.sin(t * (2.6 + 1.2 * moving))));
  return { dy: float + bounce + rimK * 0.8, speed: 1 - 0.28 * roomK };
}
