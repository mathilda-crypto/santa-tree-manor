// The doors (5 Dec), modelled in Blender after Mathilda's two pictures (st/doors/Door_Set.json): a panelled double door with a
// tall raised upper panel and a lower one in moulded frames, and a French glazed door, two by five panes (three by five on
// the widest) over a raised bottom panel, with a half-round astragal where the two leaves meet and a dark lever handle with
// a keyhole. leaf() gives a group straight away (the hinge edge at x = 0, the leaf running along +x) and fills it as soon as
// the model has loaded. The colour of the inside doors can be chosen in the remote.
import * as THREE from 'three';
import { load } from './roomsets.js';
const KEY = 'stm-manor-doors';
export const COLOURS = [{ key: 'white', name: 'White', hex: 0xf1eee6 }, { key: 'cream', name: 'Warm cream', hex: 0xe6dcc6 }, { key: 'sage', name: 'Sage green', hex: 0x96a189 }, { key: 'green', name: 'Deep green', hex: 0x3d4c41 }, { key: 'oxblood', name: 'Oxblood', hex: 0x5e2428 }];
let cur = ''; try { cur = localStorage.getItem(KEY) || ''; } catch (e) {}
const painted = [];   // [leaf material, moulding material, their standard colours]
// Inside, the hall's light is baked, so a lit material looks flat on a door seen straight on. The inside doors are drawn
// like the hall: a plain colour with the light painted into the corners — tops of the mouldings lighter, undersides darker.
const shadedMap = new Map();
function look(m) { const c = new THREE.Color().copy(m.emissive).multiplyScalar(1.05).add(m.color.clone().multiplyScalar(0.42)); const mx = Math.max(c.r, c.g, c.b); return mx > 0.72 ? c.multiplyScalar(0.72 / mx) : c; }   // never brighter than the hall's white woodwork
function shaded(m) {
  if (!shadedMap.has(m)) shadedMap.set(m, new THREE.MeshBasicMaterial({ color: look(m).multiplyScalar(1 / 0.86), vertexColors: true }));
  return shadedMap.get(m);
}
function shadeGeometry(geo) {
  if (geo.userData.shaded) return; geo.userData.shaded = true;
  const n = geo.attributes.normal, c = new Float32Array(n.count * 3);
  for (let i = 0; i < n.count; i++) { const k = Math.max(0.5, Math.min(1.16, 0.86 + 0.3 * n.getY(i) + 0.1 * n.getX(i))); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k; }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
}
export const iron = new THREE.MeshStandardMaterial({ color: 0x1a1a1c, metalness: 0.8, roughness: 0.35, emissive: 0x0c0c0c });
export const dark = new THREE.MeshBasicMaterial({ color: 0x050505 });
// the inside doors' paint: register a pair of materials (they keep their standard look until a colour is chosen)
export function paint(leafMat, mouldMat) { painted.push({ leafMat, mouldMat, std: [leafMat.color.clone(), leafMat.emissive.clone(), mouldMat.color.clone(), mouldMat.emissive.clone()] }); applyColour(); }
export function get() { return cur; }
export function set(k) { cur = k; try { localStorage.setItem(KEY, k); } catch (e) {} applyColour(); }
function applyColour() {
  const c = COLOURS.find(x => x.key === cur);
  for (const p of painted) {
    if (!c) { p.leafMat.color.copy(p.std[0]); p.leafMat.emissive.copy(p.std[1]); p.mouldMat.color.copy(p.std[2]); p.mouldMat.emissive.copy(p.std[3]); continue; }
    const col = new THREE.Color(c.hex), lift = col.clone().lerp(new THREE.Color(1, 1, 1), 0.12);
    // the rooms are lit mostly by emissive light, so the colour goes in both, a little brighter on the mouldings
    p.leafMat.color.copy(col).multiplyScalar(0.78); p.leafMat.emissive.copy(col).multiplyScalar(0.9);
    p.mouldMat.color.copy(lift).multiplyScalar(0.8); p.mouldMat.emissive.copy(lift).multiplyScalar(0.95);
  }
  for (const [m, b] of shadedMap) b.color.copy(look(m)).multiplyScalar(1 / 0.86);
}
const name = (kind, w, h) => `Leaf_${kind}_${Math.round(w * 1000)}x${Math.round(h * 1000)}`;
// mats: { leaf, mould, glass } (iron and dark are shared); opt.astragal puts the meeting bead on the far edge; opt.shade: drawn like the baked hall
export function leaf(kind, w, h, mats, opt = {}) {
  const g = new THREE.Group(); g.name = 'Door_' + kind;
  load('Door_Set', 'doors').then(sc => {
    let src = sc.getObjectByName(name(kind, w, h)), sx = 1, sy = 1;
    if (!src) {   // no leaf of exactly this size: stretch the nearest one of the same kind
      let best = null, bd = 1e9; sc.children.forEach(o => { const m = o.name.match(/^Leaf_(\w+)_(\d+)x(\d+)$/); if (m && m[1] === kind) { const d = Math.abs(m[2] / 1000 - w) + Math.abs(m[3] / 1000 - h); if (d < bd) { bd = d; best = [o, m[2] / 1000, m[3] / 1000]; } } });
      if (!best) return; src = best[0]; sx = w / best[1]; sy = h / best[2];
    }
    const o = src.clone(true); o.position.set(0, 0, 0); o.scale.set(sx, sy, 1);
    const sh = m => opt.shade ? shaded(m) : m;
    const M = { leaf: sh(mats.leaf), mould: sh(mats.mould || mats.leaf), glass: mats.glass, iron, dark };
    o.traverse(m => { if (m.isMesh) { const k = (m.material.name || '').replace(/^D_/, ''); if (M[k]) m.material = M[k]; if (opt.shade && (k === 'leaf' || k === 'mould')) shadeGeometry(m.geometry); if (opt.door) m.userData.door = opt.door; } });
    g.add(o);
    if (opt.astragal) { const a = sc.getObjectByName('Astragal').clone(true); a.position.set(w, 0, 0); a.scale.set(1, h, 1); a.traverse(m => { if (m.isMesh) { m.material = M.leaf; if (opt.shade) shadeGeometry(m.geometry); } }); g.add(a); }
    if (opt.onload) opt.onload(o);
  });
  return g;
}
// the glass area of a glazed leaf in metres (to fit a picture of a lit room behind the glass)
export function glassRect(w, h) { const sw = Math.min(0.13, w * 0.12), m0 = h * 0.24; return { u0: sw, u1: w - sw, v0: m0 + 0.16, v1: h - 0.13 }; }
// a copy of a picture material fitted to the glass of a leaf of this size
export function glassPicture(mat, w, h) {
  const r = glassRect(w, h), m = mat.clone(); m.map = mat.map.clone(); m.map.needsUpdate = true;
  m.map.repeat.set(1 / (r.u1 - r.u0), 1 / (r.v1 - r.v0)); m.map.offset.set(-r.u0 / (r.u1 - r.u0), -r.v0 / (r.v1 - r.v0)); return m;
}
