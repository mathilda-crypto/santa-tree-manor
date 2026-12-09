// 9 Dec: every cupboard in the kitchen opens (Mathilda): the nine glass-fronted wall cupboards, the base cupboards under
// the worktops and the four on the island. The fitted kitchen (Kitchen_Fit) is one merged model, so each door is cut out
// of it here: the faces of its front (frame, panel, glass and knob) are lifted into a door of their own that swings on its
// hinge, and a lit inside is built behind it. In the wall cupboards stand a few things: porcelain plates with a gold rim,
// wine glasses, tumblers, cups on saucers and a little jug – deliberately not too many.
import * as THREE from 'three';

const OPEN = 1.75, doors = [];
let ready = false, dbg = {};
// the doors as measured from the model (world metres): z ranges along the outer wall, knob on the +z side (hinge at -z)
const ZS = [[-10.825, -10.155], [-10.045, -9.375], [-9.265, -8.595], [-8.485, -7.815], [-6.045, -5.375], [-5.265, -4.595], [-4.485, -3.815], [-3.705, -3.035], [-2.925, -2.255]];
const UP = { y0: 1.57, y1: 3.19, x0: -18.165, x1: -18.08 };     // the glazed wall cupboards: front between these x
const BASE = { y0: 0.06, y1: 0.86, x0: -17.86, x1: -17.77 };    // the base cupboards
const ISLAND = { x: -15.61, w: 0.7675, n: 4, z0: -7.0, z1: -6.88, y0: 0.06, y1: 0.87 };

// take the triangles of `mesh` (world space) inside box b out of it; returns them as a world-space geometry (or null)
function cut(mesh, b, keepOut = null) {
  const src = mesh.userData.worldGeo; if (!src) return null;
  const p = src.attributes.position, n = src.attributes.normal, keep = [], take = [], v = [0, 0, 0].map(() => new THREE.Vector3());
  for (let i = 0; i < p.count; i += 3) {
    let inside = true;
    for (let k = 0; k < 3; k++) { v[k].fromBufferAttribute(p, i + k); const q = v[k]; if (q.x < b.x0 || q.x > b.x1 || q.y < b.y0 || q.y > b.y1 || q.z < b.z0 || q.z > b.z1) inside = false; }
    if (inside && keepOut) { const cy = (v[0].y + v[1].y + v[2].y) / 3; if (cy > keepOut.y0 && cy < keepOut.y1) inside = false; }
    (inside ? take : keep).push(i);
  }
  if (!take.length) return null;
  const mk = list => { const g = new THREE.BufferGeometry(), P = new Float32Array(list.length * 9), N = new Float32Array(list.length * 9);
    list.forEach((i, j) => { for (let k = 0; k < 3; k++) { P[j * 9 + k * 3] = p.getX(i + k); P[j * 9 + k * 3 + 1] = p.getY(i + k); P[j * 9 + k * 3 + 2] = p.getZ(i + k);
      if (n) { N[j * 9 + k * 3] = n.getX(i + k); N[j * 9 + k * 3 + 1] = n.getY(i + k); N[j * 9 + k * 3 + 2] = n.getZ(i + k); } } });
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); if (n) g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); else g.computeVertexNormals(); return g; };
  mesh.userData.worldGeo = mk(keep); mesh.geometry = mesh.userData.worldGeo;
  return mk(take);
}
// a mesh's geometry in world space, the mesh itself moved under a container that sits at the world origin
function toWorld(mesh, holder) {
  mesh.updateMatrixWorld(true);
  const s0 = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry, g = new THREE.BufferGeometry();   // as plain floats: the packed model stores positions as small integers, which cannot hold world metres
  for (const key of ['position', 'normal']) { const at = s0.attributes[key]; if (!at) continue; const f = new Float32Array(at.count * 3); for (let i = 0; i < at.count; i++) { f[i * 3] = at.getX(i); f[i * 3 + 1] = at.getY(i); f[i * 3 + 2] = at.getZ(i); } g.setAttribute(key, new THREE.BufferAttribute(f, 3)); }
  g.applyMatrix4(mesh.matrixWorld);
  mesh.userData.worldGeo = g; mesh.geometry = g; holder.add(mesh); mesh.position.set(0, 0, 0); mesh.quaternion.identity(); mesh.scale.set(1, 1, 1);
}
// the things in the wall cupboards
let K = null;
function kit(env) {
  if (K) return K;
  const porcelain = new THREE.MeshPhysicalMaterial({ color: 0xfbfaf6, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, envMap: env || null, envMapIntensity: 0.6, emissive: 0x3a3832 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xe0b45a, metalness: 0.95, roughness: 0.22, envMap: env || null, emissive: 0x3a2808 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xf2f6f4, roughness: 0.04, transparent: true, opacity: 0.42, envMap: env || null, envMapIntensity: 1.6, side: THREE.DoubleSide, depthWrite: false });
  const shelf = new THREE.MeshStandardMaterial({ color: 0xf3ead8, roughness: 0.6, emissive: 0x5a4a30 });
  const V = (pts) => pts.map(([x, y]) => new THREE.Vector2(x, y));
  K = { porcelain, gold, glass, shelf,
    plate: new THREE.CylinderGeometry(0.12, 0.085, 0.014, 40), rim: new THREE.TorusGeometry(0.117, 0.0025, 6, 48),
    wine: new THREE.LatheGeometry(V([[0, 0], [0.033, 0], [0.034, 0.003], [0.004, 0.008], [0.0035, 0.075], [0.012, 0.085], [0.034, 0.12], [0.038, 0.16], [0.035, 0.19], [0.034, 0.19]]), 32),
    tumbler: new THREE.LatheGeometry(V([[0, 0], [0.034, 0], [0.036, 0.004], [0.038, 0.1], [0.037, 0.1]]), 32),
    cup: new THREE.LatheGeometry(V([[0, 0.004], [0.03, 0.004], [0.04, 0.03], [0.045, 0.07], [0.043, 0.07]]), 32), handle: new THREE.TorusGeometry(0.02, 0.005, 8, 20, Math.PI * 1.3),
    saucer: new THREE.CylinderGeometry(0.07, 0.05, 0.01, 36),
    jug: new THREE.LatheGeometry(V([[0, 0], [0.05, 0], [0.062, 0.05], [0.055, 0.12], [0.045, 0.16], [0.05, 0.19], [0.048, 0.19]]), 36),
    bowl: new THREE.LatheGeometry(V([[0, 0], [0.04, 0], [0.075, 0.035], [0.085, 0.05], [0.083, 0.05]]), 36),
    board: new THREE.BoxGeometry(0.32, 0.016, 1, 1, 1, 1) };
  return K;
}
const SETS = [   // what stands on the three shelves of each wall cupboard (bottom, middle, top); a few things each
  [['plates', 4], ['wine', 3], []], [['cups', 2], ['plateUp', 3], ['bowls', 2]], [['wine', 4], [], ['jug', 1]], [['plateUp', 3], ['tumbler', 4], []],
  [['bowls', 3], ['cups', 2], ['plates', 3]], [['tumbler', 3], ['plateUp', 2], []], [['plates', 5], [], ['wine', 3]], [['jug', 1], ['wine', 3], ['cups', 2]], [[], ['plateUp', 3], ['tumbler', 3]]];
function fill(group, z0, z1, k, set) {
  const zc = (z0 + z1) / 2, w = z1 - z0, xb = -18.46, xf = -18.15, depth = xf - xb, xc = (xb + xf) / 2;
  const shelves = [UP.y0 + 0.07, 2.13, 2.62];
  shelves.forEach((y, si) => {
    if (si > 0) { const b = new THREE.Mesh(k.board, k.shelf); b.scale.z = w - 0.02; b.position.set(xc, y - 0.008, zc); group.add(b); }
    const [what, n] = set[si] || []; if (!what) return;
    const add = (geo, mat, x, yy, z, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, yy, z); m.rotation.set(rx, 0, rz); group.add(m); return m; };
    const zs = i => zc + (i - (n - 1) / 2) * (w - 0.14) / Math.max(1, n - 1) * (n > 1 ? 1 : 0);
    if (what === 'plates') for (let i = 0; i < n; i++) { add(k.plate, k.porcelain, xc, y + 0.007 + i * 0.015, zc); add(k.rim, k.gold, xc, y + 0.0145 + i * 0.015, zc, Math.PI / 2); }
    if (what === 'plateUp') for (let i = 0; i < n; i++) { const z = zs(i); add(k.plate, k.porcelain, xb + 0.03, y + 0.12, z, 0, Math.PI / 2 - 0.16); add(k.rim, k.gold, xb + 0.037, y + 0.12, z, 0, 0).rotation.set(0, Math.PI / 2, 0.16); }   // standing on edge against the back
    if (what === 'wine') for (let i = 0; i < n; i++) add(k.wine, k.glass, xc + (i % 2 ? 0.05 : -0.04), y, zs(i));
    if (what === 'tumbler') for (let i = 0; i < n; i++) add(k.tumbler, k.glass, xc + (i % 2 ? 0.05 : -0.04), y, zs(i));
    if (what === 'cups') for (let i = 0; i < n; i++) { const z = zs(i); add(k.saucer, k.porcelain, xc, y + 0.005, z); add(k.cup, k.porcelain, xc, y + 0.006, z); const hd = add(k.handle, k.porcelain, xc + 0.045, y + 0.045, z); hd.rotation.set(0, 0, -Math.PI * 0.65); }
    if (what === 'bowls') for (let i = 0; i < n; i++) add(k.bowl, k.porcelain, xc, y + i * 0.022, zc);
    if (what === 'jug') add(k.jug, k.porcelain, xc, y, zc);
  });
}
function inside(group, b, mat) {   // the lit inside of a base cupboard: walls and one shelf
  const w = b.z1 - b.z0, h = b.y1 - b.y0, d = 0.62;
  const box = new THREE.Mesh(new THREE.BoxGeometry(d, h - 0.02, w - 0.02), mat); box.position.set(b.xf - d / 2 - 0.004, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2); group.add(box);
  return box;
}
export function build(fit, env) {
  const carcass = fit.getObjectByName('Cab01_carcass'), knob = fit.getObjectByName('Cab01_knob'), glassM = fit.getObjectByName('Cab01_uglass');
  const rail = fit.getObjectByName('Cab01_rail'), core = fit.getObjectByName('Island_core'), frame = fit.getObjectByName('IslandD_frame'), glow = fit.getObjectByName('Cab01_uglow');
  if (!carcass || !knob) return;
  const parent = carcass.parent; parent.updateMatrixWorld(true);
  const holder = new THREE.Group(); holder.name = 'Kitchen_Doors'; holder.matrixAutoUpdate = false; holder.matrix.copy(parent.matrixWorld).invert(); parent.add(holder);   // at the world origin
  for (const m of [carcass, knob, glassM, rail, core, frame]) if (m) toWorld(m, holder);
  if (glow) glow.material = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.86, 0.62) });   // a plain warm glow at the back: the painted dishes gave way to real ones
  const k = kit(env), cabM = carcass.material, inM = new THREE.MeshStandardMaterial({ color: 0xefe6d6, roughness: 0.8, side: THREE.BackSide, emissive: 0x4a4234 });
  const door = (parts, hinge, axisFlip, opts) => {   // parts: [geometry, material]; hinge: world point of the hinge line
    const piv = new THREE.Group(); piv.position.copy(hinge); holder.add(piv);
    for (const [geo, mat] of parts) { if (!geo) continue; geo.translate(-hinge.x, -hinge.y, -hinge.z); const m = new THREE.Mesh(geo, mat); m.userData.kdoor = doors.length; piv.add(m); }
    doors.push({ piv, k: 0, want: 0, flip: axisFlip, ...opts });
  };
  // the glazed wall cupboards
  ZS.forEach(([z0, z1], i) => {
    const b = { x0: UP.x0, x1: UP.x1, y0: UP.y0, y1: UP.y1, z0: z0 - 0.056, z1: z1 + 0.056 };
    const parts = [[cut(carcass, b), cabM], [rail && cut(rail, b), rail && rail.material], [glassM && cut(glassM, b), glassM && glassM.material], [cut(knob, b), knob.material]];
    door(parts, new THREE.Vector3(-18.1, 0, z0 - 0.055), 1, { kind: 'glass' });
    fill(holder, z0, z1, k, SETS[i % SETS.length]);
  });
  // the base cupboards (the one under Drawer 01 stops below it)
  ZS.forEach(([z0, z1]) => {
    const under = z0 < -8.4 && z1 > -7.9, b = { x0: BASE.x0, x1: BASE.x1, y0: BASE.y0, y1: under ? 0.6 : BASE.y1, z0: z0 - 0.056, z1: z1 + 0.056 };
    const parts = [[cut(carcass, b), cabM], [cut(knob, b), knob.material]]; if (!parts[0][0]) return;
    inside(holder, { xf: -17.83, y0: b.y0 + 0.02, y1: b.y1 - 0.02, z0: z0 - 0.03, z1: z1 + 0.03 }, inM);
    door(parts, new THREE.Vector3(-17.8, 0, z0 - 0.055), 1, { kind: 'base' });
  });
  // the island, its cupboards facing the kitchen run (-z)
  for (let i = 0; i < ISLAND.n; i++) {
    const x0 = ISLAND.x + i * ISLAND.w, x1 = x0 + ISLAND.w, b = { x0: x0 + 0.004, x1: x1 - 0.004, y0: ISLAND.y0, y1: ISLAND.y1, z0: ISLAND.z0, z1: ISLAND.z1 };
    const parts = [[core && cut(core, b), core && core.material], [frame && cut(frame, b), frame && frame.material], [cut(knob, b), knob.material]];
    if (!parts[0][0] && !parts[1][0]) continue;
    const ib = new THREE.Mesh(new THREE.BoxGeometry(ISLAND.w - 0.03, ISLAND.y1 - ISLAND.y0 - 0.06, 0.55), inM); ib.position.set((x0 + x1) / 2, (ISLAND.y0 + ISLAND.y1) / 2, -6.95 + 0.28); holder.add(ib);
    door(parts, new THREE.Vector3(x0 + 0.004, 0, -6.94), 1, { kind: 'island' });
  }
  ready = true;
}
export function click(ray) {
  if (!ready) return null;
  const all = []; doors.forEach(d => d.piv.traverse(o => { if (o.isMesh) all.push(o); }));
  const h = ray.intersectObjects(all, false)[0]; if (!h || h.distance > 4.5) return null;
  const d = doors[h.object.userData.kdoor]; d.want = d.want ? 0 : 1;
  return d.want ? (d.kind === 'glass' ? 'The cupboard opens · porcelain and glasses' : 'The cupboard opens') : 'The cupboard closes';
}
export function tick(dt) {
  for (const d of doors) { if (d.k === d.want) continue; d.k = d.want ? Math.min(1, d.k + dt * 1.8) : Math.max(0, d.k - dt * 2.2); const e = d.k * d.k * (3 - 2 * d.k); d.piv.rotation.y = d.flip * OPEN * e; }
}
export const state = () => ({ ready, doors: doors.length, open: doors.filter(d => d.want).length });
export function testOpen(kind, i = 0) { const list = doors.filter(d => d.kind === kind); if (list[i]) list[i].want = 1; return list.length; }
export const debug = () => [dbg].concat(doors.map(d => ({ kind: d.kind, n: d.piv.children.map(m => m.geometry.attributes.position.count), rot: +d.piv.rotation.y.toFixed(2) })));
