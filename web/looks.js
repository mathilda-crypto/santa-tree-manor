// Walls and floors you can change (5 Dec): every room keeps its own look ("Standard" is the room as built), and the
// wallpapers and floors are the ones from The Santa Tree calendar's room. Chosen in the remote control for the room you
// are standing in, and remembered.
import * as THREE from 'three';

export const WALLS = [
  { key: 'botanical', name: 'Botanical', src: 'st/looks/wallpaper-botanical.webp', m: 0.9 },
  { key: 'avocado', name: 'Avocado', src: 'st/looks/wallpaper-avocado.webp', m: 0.75 },
  { key: 'sage', name: 'Sage meadow', src: 'st/looks/wallpaper-sage.webp', m: 0.8 },
  { key: 'oxblood', name: 'Oxblood flowers', src: 'st/looks/wallpaper-oxblood.webp', m: 0.8 },
  { key: 'wave', name: 'Orange wave', src: 'st/looks/wallpaper-wave.webp', m: 1.2 },
  { key: 'woodland', name: 'Woodland', src: 'st/looks/wallpaper-woodland.webp', m: 0.45 }
];
export const FLOORS = [
  { key: 'oak', name: 'Whitewashed oak', src: 'st/looks/floor-oak.webp', m: 1.4 },
  { key: 'tiles', name: '70s tiles', src: 'st/looks/floor-tile70.webp', m: 0.6 },
  { key: 'olive', name: 'Olive carpet', src: 'st/looks/floor-olive.webp', m: 1.2 },
  { key: 'stripes', name: 'Rainbow stripes', src: 'st/looks/floor-stripes.webp', m: 0.5 },
  { key: 'swirl', name: 'Burnt orange swirl', src: 'st/looks/floor-swirl.webp', m: 1.6 },
  { key: 'pink', name: 'Dusty pink carpet', src: 'st/looks/floor-pink.webp', m: 1.2 }
];
const KEY = 'stm-manor-looks';
const rooms = new Map();          // id -> { label, walls: [entry], floors: [entry] }
let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
const images = new Map();
function image(src) {             // one loaded texture per picture; each surface gets its own clone (its own repeat)
  if (!images.has(src)) { const t = new THREE.TextureLoader().load(src, () => { const a = t.image.height / t.image.width; for (const c of t.userData.clones) { const u = c.userData; c.repeat.set(u.sx / u.m, u.sy / (u.m * a)); c.needsUpdate = true; } }); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.userData.clones = []; images.set(src, t); }
  return images.get(src);
}
// an entry: { mat, sx, sy } — the surface's uv times (sx, sy) is metres; or { mat, meshes } for the baked hall (world uvs are made)
function remember(e) {
  if (e.orig) return; const m = e.mat;
  e.orig = { map: m.map, color: m.color.clone(), emissive: m.emissive ? m.emissive.clone() : null, emissiveMap: m.emissiveMap || null };
  if (e.meshes) e.uvs = e.meshes.map(o => { const g = o.geometry, orig = g.attributes.uv, pos = g.attributes.position; let nor = g.attributes.normal; if (!nor) { const t = g.clone(); t.computeVertexNormals(); nor = t.attributes.normal; }
    o.updateWorldMatrix(true, false); const v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(o.matrixWorld), arr = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); n.fromBufferAttribute(nor, i).applyMatrix3(nm);
      const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
      if (ay >= ax && ay >= az) { arr[i * 2] = v.x; arr[i * 2 + 1] = v.z; } else if (ax >= az) { arr[i * 2] = -v.z * Math.sign(n.x); arr[i * 2 + 1] = v.y; } else { arr[i * 2] = v.x * Math.sign(n.z); arr[i * 2 + 1] = v.y; } }
    return { o, orig, world: new THREE.Float32BufferAttribute(arr, 2) }; });
}
function apply(e, look) {
  remember(e); const m = e.mat;
  if (!look) {
    m.map = e.orig.map; m.color.copy(e.orig.color); if (m.emissive) { m.emissive.copy(e.orig.emissive); m.emissiveMap = e.orig.emissiveMap; }
    if (e.uvs) for (const u of e.uvs) u.o.geometry.setAttribute('uv', u.orig);
    m.needsUpdate = true; return;
  }
  const base = image(look.src), t = base.clone(); base.userData.clones.push(t); t.needsUpdate = true;
  const img = base.image, asp = img && img.width ? img.height / img.width : 1;
  const sx = e.meshes ? 1 : e.sx, sy = e.meshes ? 1 : e.sy;
  t.userData = { sx, sy, m: look.m }; t.repeat.set(sx / look.m, sy / (look.m * asp));
  m.map = t;
  if (e.uvs) for (const u of e.uvs) u.o.geometry.setAttribute('uv', u.world);
  if (m.isMeshBasicMaterial) { /* baked hall: keep its colour (the light switches dim it) */ }
  else { m.color.setScalar(0.62); if (m.emissive) { m.emissive.setScalar(0.5); m.emissiveMap = t; } }
  m.needsUpdate = true;
}
export function register(id, label, { walls = [], floors = [] }) {
  const r = rooms.get(id) || { label, walls: [], floors: [] }; r.label = label; r.walls.push(...walls); r.floors.push(...floors); rooms.set(id, r);
  const s = saved[id] || {};
  if (s.wall) for (const e of walls) apply(e, WALLS.find(w => w.key === s.wall));
  if (s.floor) for (const e of floors) apply(e, FLOORS.find(w => w.key === s.floor));
}
export function room(id) { const r = rooms.get(id); return r ? { id, label: r.label, wall: (saved[id] || {}).wall || '', floor: (saved[id] || {}).floor || '', hasWalls: r.walls.length > 0, hasFloors: r.floors.length > 0 } : null; }
export function set(id, kind, key) {
  const r = rooms.get(id); if (!r) return;
  saved[id] = saved[id] || {}; saved[id][kind] = key || '';
  const look = (kind === 'wall' ? WALLS : FLOORS).find(w => w.key === key) || null;
  for (const e of (kind === 'wall' ? r.walls : r.floors)) apply(e, look);
  try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
}
