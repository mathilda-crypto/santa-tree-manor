// The Swedish manor bookcases (from Swedish-Manor-Bookcase-3D.html): sage paint, warm-lit interior, four wooden shelves,
// a glass door and two drawers. Eight of them stand where the old cabinets were; the door and both drawers open with a click.
import * as THREE from 'three';

const S = 1.6 / 248;                 // metres per pixel of the original drawing (width and height)
const SZ = 0.45 / 110;               // depth is a little shallower than the original, to sit close to the wall
const FLOOR = 205.5, BACK = 51;      // the drawing's floor line and back face
const P = (x, y, z) => new THREE.Vector3(x * S, (FLOOR - y) * S, (z + BACK) * SZ);

// where they stand: rear wall under the balcony (facing the hall) and the two side walls by the entrance
export const PLACES = [
  { x: -7.3, z: -10.05, r: 0 }, { x: -2.35, z: -10.05, r: 0 }, { x: 2.35, z: -10.05, r: 0 }, { x: 7.3, z: -10.05, r: 0 },
  { x: -9.25, z: 4.75, r: Math.PI / 2 }, { x: -9.25, z: 3.05, r: Math.PI / 2 }, { x: 9.25, z: 4.75, r: -Math.PI / 2 }, { x: 9.25, z: 3.05, r: -Math.PI / 2 }
];
const SHELVES = [127, 51, -25, -101];          // shelf centre lines in the drawing (bottom to top)
function toWorld(pl, v) { return v.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), pl.r).add(new THREE.Vector3(pl.x, 0, pl.z)); }
// four places on every shelf for the decorations
export function shelfSlots() {
  // ordered so the decorations spread over all eight bookcases (middle shelves first)
  const out = [];
  for (const s of [1, 2, 0, 3]) for (const j of [1, 2, 0, 3]) PLACES.forEach(pl => {
    const v = toWorld(pl, P(-74 + j * 49.3, SHELVES[s] - 3, 2)); out.push({ x: v.x, y: v.y + 0.006, z: v.z });
  });
  return out;
}

const color = c => new THREE.Color().setStyle(c);
let parts = [], pickables = [], ctx = null;

function gradientTex() {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#ffe7b4'); gr.addColorStop(1, '#e0ad74');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function hallReady(c) {
  ctx = c; const env = c.env;
  const M = {
    sage: new THREE.MeshStandardMaterial({ color: color('#929b83'), roughness: 0.55, emissive: color('#2a2f24'), envMap: env, envMapIntensity: 0.3 }),
    dark: new THREE.MeshStandardMaterial({ color: color('#78836d'), roughness: 0.55, emissive: color('#22261d') }),
    cream: new THREE.MeshStandardMaterial({ color: color('#ded4b6'), roughness: 0.5, emissive: color('#3a362b') }),
    wood: new THREE.MeshStandardMaterial({ color: color('#c9ab7f'), roughness: 0.5, emissive: color('#4a3517') }),
    brass: new THREE.MeshStandardMaterial({ color: color('#c99a48'), metalness: 0.9, roughness: 0.3, envMap: env, emissive: color('#2a1a06') }),
    glow: new THREE.MeshBasicMaterial({ map: gradientTex(), color: new THREE.Color(1.05, 1.0, 0.95) }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xe8f2ea, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.12, envMap: env, envMapIntensity: 1.2, depthWrite: false })
  };
  const box = (parent, x, y, z, w, h, d, mat, gx = 0, gy = 0, gz = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w * S, h * S, d * SZ), mat);
    m.position.set((x - gx) * S, -(y - gy) * S, (z - gz) * SZ); parent.add(m); return m;
  };
  PLACES.forEach((pl, i) => {
    const root = new THREE.Group(); root.position.set(pl.x, FLOOR * S, pl.z); root.rotation.y = pl.r;
    root.translateZ(BACK * SZ);                 // the drawing's z = 0 sits BACK in front of the wall
    c.scene.add(root);
    const B = (...a) => box(root, ...a);
    B(0, -13, -45, 223, 352, 12, M.sage);
    for (const x of [-106, 106]) B(x, -12, 0, 15, 350, 100, M.sage);
    B(0, -27, -40, 198, 308, 3, M.glow);                                       // warm, evenly lit back
    for (const x of [-98, 98]) B(x, -27, 0, 1, 308, 96, M.glow);               // lit inner sides
    B(0, -181, 0, 198, 1, 96, M.glow);                                         // lit top inside
    B(0, -187, 0, 228, 12, 105, M.sage); B(0, -197, 0, 240, 8, 113, M.sage); B(0, -203, 0, 248, 5, 118, M.dark);
    for (const y of SHELVES) B(0, y, 0, 198, 6, 97, M.wood);
    B(0, 137, 0, 232, 7, 111, M.wood); B(0, 196, 0, 229, 19, 108, M.sage); B(0, 163, 0, 8, 48, 98, M.dark);
    for (const x of [-106, 106]) B(x, 163, 0, 15, 48, 100, M.sage);
    // the glass door, hinged on the left
    const door = new THREE.Group(); door.position.set(-99 * S, 25 * S, 51 * SZ); root.add(door);
    const D = (...a) => box(door, ...a, -99, -25, 51);
    for (const x of [6, 192]) D(x - 99, -25, 51, 12, 305, 7, M.sage);
    for (const y of [-147, 147]) D(0, y - 25, 51, 174, 11, 7, M.sage);
    for (const x of [13, 185]) D(x - 99, -25, 54, 2, 283, 2, M.cream);
    for (const y of [-140, 140]) D(0, y - 25, 54, 171, 2, 2, M.cream);
    const pane = D(0, -25, 52, 173, 282, 1, M.glass); pane.renderOrder = 3;
    D(93, -19, 56, 4, 15, 3, M.brass); D(95, -19, 60, 10, 3, 5, M.brass);
    // the two drawers
    const drawers = [-51, 51].map(dx => {
      const g = new THREE.Group(); g.position.set(dx * S, -(164 - FLOOR) * S - FLOOR * S, 0); g.position.y = -(164) * S; root.add(g);
      const R = (...a) => box(g, ...a, 0, 0, 0);
      R(0, 13, 4, 92, 4, 79, M.wood); for (const e of [-44, 44]) R(e, 2, 4, 4, 23, 79, M.wood); R(0, 2, -34, 89, 23, 4, M.wood);
      R(0, 0, 47, 94, 39, 9, M.sage);
      for (const y of [-14, 14]) R(0, y, 52, 84, 3, 2, M.cream); for (const s of [-40.5, 40.5]) R(s, 0, 52, 3, 27, 2, M.cream);
      const k = new THREE.Mesh(new THREE.SphereGeometry(4.5 * S, 12, 8), M.brass); k.position.set(0, 0, 57 * SZ); g.add(k);
      return { g, base: g.position.z, open: 0, target: 0 };
    });
    const part = { i, door: { g: door, open: 0, target: 0 }, drawers };
    parts.push(part);
    door.traverse(o => { if (o.isMesh) { o.userData.bc = { part, what: 'door' }; pickables.push(o); } });
    drawers.forEach((d, k) => d.g.traverse(o => { if (o.isMesh) { o.userData.bc = { part, what: 'drawer', k }; pickables.push(o); } }));
  });
}
// a mount point inside a drawer (for a hidden card): returns the drawer group and a local position on its bottom
export function drawerMount(i, k) {
  const p = parts[i]; if (!p) return null;
  return { group: p.drawers[k].g, pos: new THREE.Vector3(0, -9 * S, 6 * SZ) };
}
// click: open or close the door or a drawer (returns true when it did); 'closer' are meshes that win if they are hit first
export function handleClick(ray, closer = []) {
  if (!ctx) return false;
  const h = ray.intersectObjects(pickables.concat(closer), false)[0];
  if (!h || h.distance > 7 || !h.object.userData.bc) return false;
  const { part, what, k } = h.object.userData.bc;
  if (what === 'door') part.door.target = part.door.target ? 0 : 1;
  else part.drawers[k].target = part.drawers[k].target ? 0 : 1;
  return true;
}
export function tick(dt) {
  const k = Math.min(1, dt * 4);
  for (const p of parts) {
    p.door.open += (p.door.target - p.door.open) * k; p.door.g.rotation.y = -1.83 * p.door.open;
    for (const d of p.drawers) { d.open += (d.target - d.open) * k; d.g.position.z = d.base + 0.3 * d.open; }
  }
}
