// The side galleries (5 Dec), after Mathilda's sketch and her two pictures: the balcony goes on along both side walls of
// the hall, so each side gets a double door upstairs right over the wing door below. The upper side walls are moved out
// (from 9.25 to 10.7 m), the gallery runs from the back of the balcony to past the new door, and near the front it curves
// softly into the wall again, well before the front wall. A white fascia and white balusters with an oak rail edge it, like
// the balcony. The baked hall's upper side walls are cut away in the browser (clipTriangles), so the rest of the hall keeps
// its baked light.
import * as THREE from 'three';

// 5 Dec: ZJ -2.6 → -3.4, a wide way from the alcove onto the balcony (still 2 m headroom over the stairs)
export const X0 = 9.25, XG = 10.69, Z0 = -12.43, ZR = -2.2, ZJ = -3.4, XP = 7.85, ZC = 1.9, ZE = 2.95, YF = 3.6, YC = 7.8;
// 5 Dec (later): along the stairs the gallery is set into the wall (headroom over the stairs); in front of the stairs it comes
// out into the hall as a balcony, so the upstairs door sits in the hall wall straight above the wing door below, and near
// the front the balcony curves softly back into the wall
const smooth = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
export const xi = z => z <= ZC ? XP : z >= ZE ? X0 : XP + (X0 - XP) * smooth((z - ZC) / (ZE - ZC));   // the balcony's inner edge
export const xo = () => XG;
// may you stand here on the upper floor (|x| beyond the balcony's own limit)
export function on(x, z) {
  const ax = Math.abs(x);
  if (z >= -12.0 && z <= ZR - 0.25 && ax > 9.0 && ax <= XG - 0.35 && (z < -6.17 || ax > 9.6)) return true;   // set into the wall (5 Dec: no early 'no', so the junction below is reachable)
  if (z >= ZJ + 0.05 && z <= ZR - 0.05 && ax >= XP + 0.35 && ax <= XG - 0.35) return true;            // where the two meet
  if (z >= ZJ + 0.05 && z <= ZE && ax >= xi(z) + 0.35 && ax <= 9.05) return true;                      // out over the hall
  return false;
}

// ---------------------------------------------------------------- cutting the baked hall
// keeps the parts of each triangle outside the box { ax: |x| beyond, y0, z0, z1 } (a side's upper wall)
function clipMesh(mesh, box) {
  let g = mesh.geometry; if (g.index) g = g.toNonIndexed();
  mesh.updateWorldMatrix(true, false);
  const M = mesh.matrixWorld, inv = M.clone().invert(), pos = g.attributes.position, names = Object.keys(g.attributes);
  const attrs = names.map(n => g.attributes[n]), out = names.map(() => []);
  const w = new THREE.Vector3(), tri = [];
  let changed = false;
  const vert = i => { w.fromBufferAttribute(pos, i).applyMatrix4(M); return { p: w.clone(), a: attrs.map(a => { const v = []; for (let k = 0; k < a.itemSize; k++) v.push(a.array[i * a.itemSize + k]); return v; }) }; };
  const lerp = (A, B, t) => ({ p: A.p.clone().lerp(B.p, t), a: A.a.map((v, j) => v.map((x, k) => x + (B.a[j][k] - x) * t)) });
  // Sutherland–Hodgman against one half-space f(v) >= 0
  const clip = (poly, f) => { const res = []; for (let i = 0; i < poly.length; i++) { const A = poly[i], B = poly[(i + 1) % poly.length], fa = f(A.p), fb = f(B.p);
    if (fa >= 0) res.push(A); if ((fa >= 0) !== (fb >= 0)) res.push(lerp(A, B, fa / (fa - fb))); } return res; };
  const emit = poly => { for (let i = 1; i + 1 < poly.length; i++) for (const V of [poly[0], poly[i], poly[i + 1]]) {
    const lp = V.p.clone().applyMatrix4(inv); names.forEach((n, j) => { if (n === 'position') out[j].push(lp.x, lp.y, lp.z); else out[j].push(...V.a[j]); }); } };
  for (let t = 0; t < pos.count; t += 3) {
    const T = [vert(t), vert(t + 1), vert(t + 2)];
    const side = Math.sign(T[0].p.x), all = T.every(V => Math.abs(V.p.x) > box.ax && Math.sign(V.p.x) === side);
    const y1 = box.y1 ?? 1e9, hit = all && T.some(V => V.p.y > box.y0 + 1e-4) && T.some(V => V.p.y < y1 - 1e-4) && T.some(V => V.p.z > box.z0) && T.some(V => V.p.z < box.z1);
    if (!hit) { emit(T); continue; }
    changed = true;
    // the outside of the box is four pieces: z < z0, z > z1, and (z0..z1) below y0 or above y1
    emit(clip(T, p => box.z0 - p.z));
    emit(clip(T, p => p.z - box.z1));
    const mid = clip(clip(T, p => p.z - box.z0), p => box.z1 - p.z);
    emit(clip(mid, p => box.y0 - p.y));
    if (box.y1 !== undefined) emit(clip(mid, p => p.y - box.y1));
  }
  if (!changed) return;
  const ng = new THREE.BufferGeometry();
  names.forEach((n, j) => ng.setAttribute(n, new THREE.Float32BufferAttribute(out[j], attrs[j].itemSize)));
  mesh.geometry = ng;
}

// ---------------------------------------------------------------- building
export const lookWalls = [];
export function build({ scene, hallMeshes, mats }) {
  for (const box of [{ ax: 9.05, y0: YF, z0: Z0 - 0.2, z1: ZR }, { ax: 9.05, y0: YF, y1: YF + 2.78, z0: 0.38 - 1.21, z1: 0.38 + 1.21 }])
    for (const m of hallMeshes) clipMesh(m, box);   // the upper side walls along the stairs, and the opening of the new door
  const g = new THREE.Group(); g.name = 'Side_Galleries'; scene.add(g);
  const L = (color, emissive, extra = {}) => new THREE.MeshLambertMaterial({ color, emissive, ...extra });
  const D2 = m => { const c = m.clone(); c.side = THREE.DoubleSide; return c; };
  const wall = D2(mats.wall); lookWalls.push({ mat: wall, sx: 2.2, sy: 2.2 });
  const trim = D2(mats.trim), white = D2(mats.white), band = D2(mats.band), floor = D2(mats.floor);
  const oak = L(0x8a5a35, 0x3c2412), ceil = L(0xe9e5da, 0xc4c0b5, { side: THREE.DoubleSide });
  const add = (geo, m) => { const o = new THREE.Mesh(geo, m); o.matrixAutoUpdate = false; g.add(o); return o; };
  const flat = (pts, y, m) => {   // a flat polygon (x, z) at height y
    const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, z))), q = new THREE.ShapeGeometry(sh), p = q.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getY(i); p.setXYZ(i, x, y, z); }
    q.computeVertexNormals(); const uv = q.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getZ(i) / 1.08, p.getX(i) / 3.2); return add(q, m);
  };
  const slab = (pts, m) => {   // a 0.3 m slab under a floor outline
    const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, z))), q = new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false, curveSegments: 1 }), p = q.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getY(i), d = p.getZ(i); p.setXYZ(i, x, YF - d, z); }
    q.computeVertexNormals(); return add(q, m);
  };
  const rail = (path, X) => {   // white balusters with an oak handrail and a white base along a path of (x, z) points
    const P = path.map(([x, z]) => new THREE.Vector3(X(x), 0, z));
    let total = 0; const seg = []; for (let i = 1; i < P.length; i++) { const l = P[i].distanceTo(P[i - 1]); seg.push(l); total += l; }
    const n = Math.max(2, Math.floor(total / 0.15)), inst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.022, 0.026, 0.84, 8), white, n), m4 = new THREE.Matrix4();
    for (let k = 0; k < n; k++) { let d = (k + 0.5) * total / n, i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; } const q = P[i].clone().lerp(P[i + 1], d / seg[i]); m4.makeTranslation(q.x, YF + 0.54, q.z); inst.setMatrixAt(k, m4); }
    g.add(inst);
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5), ang = Math.atan2(b.x - a.x, b.z - a.z);
      for (const [h, w, y, m] of [[0.07, 0.11, YF + 0.96, oak], [0.08, 0.09, YF + 0.08, white]]) { const bx = new THREE.BoxGeometry(w, h, l + 0.04); bx.rotateY(ang); bx.translate(mid.x, y, mid.z); add(bx, m); } }
    for (const q of [P[0], P[P.length - 1]]) { const post = new THREE.BoxGeometry(0.12, 1.02, 0.12); post.translate(q.x, YF + 0.51, q.z); add(post, white); }
  };
  const DOOR_B = { z: -9.3, w: 2.38, h: 2.72 }, DOOR_U = { z: 0.38, w: 2.4, h: 2.77 };
  for (const s of [-1, 1]) {
    const X = v => s * v;
    const M = pts => pts.map(([x, z]) => [X(x), z]);
    // set into the wall along the stairs: floor, slab, ceiling
    const rec = [[X0 - 0.02, Z0], [XG + 0.02, Z0], [XG + 0.02, ZR], [X0 - 0.02, ZR]];
    flat(M(rec), YF + 0.003, floor); flat(M(rec), YC - 0.002, ceil);
    // out over the hall in front of the stairs: the balcony, its slab (white edges and underside) and its floor
    const N = 24, curve = []; for (let i = N; i >= 0; i--) { const z = ZC + (ZE - ZC) * i / N; curve.push([xi(z), z]); }
    const out = [[X0 + 0.02, ZJ], [X0 + 0.02, ZE], ...curve, [XP, ZJ]];
    flat(M(out), YF + 0.003, floor); slab(M(out), white);
    const wallStrip = (z0, z1, y0, y1) => { if (z1 - z0 < 0.001 || y1 - y0 < 0.001) return; const q = new THREE.PlaneGeometry(z1 - z0, y1 - y0); q.rotateY(-s * Math.PI / 2); q.translate(X(XG), (y0 + y1) / 2, (z0 + z1) / 2);
      const p = q.attributes.position, uv = q.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getZ(i) / 2.2, p.getY(i) / 2.2); add(q, wall); };
    wallStrip(Z0, DOOR_B.z - DOOR_B.w / 2, YF, YC); wallStrip(DOOR_B.z - DOOR_B.w / 2, DOOR_B.z + DOOR_B.w / 2, YF + DOOR_B.h, YC); wallStrip(DOOR_B.z + DOOR_B.w / 2, ZR, YF, YC);
    for (const [zz, dir] of [[Z0 + 0.001, 1], [ZR - 0.001, -1]]) { const q = new THREE.PlaneGeometry(XG - X0 + 0.04, YC - YF); if (dir < 0) q.rotateY(Math.PI); q.translate(X((X0 + XG) / 2), (YF + YC) / 2, zz); add(q, wall); }
    const along = (z0, z1, y0, y1, d, m) => { if (z1 - z0 < 0.01) return; const b = new THREE.BoxGeometry(d, y1 - y0, z1 - z0); b.translate(X(XG - d / 2), (y0 + y1) / 2, (z0 + z1) / 2); add(b, m); };
    const across = (zz, y0, y1, d, m, dir) => { const b = new THREE.BoxGeometry(XG - X0, y1 - y0, d); b.translate(X((X0 + XG) / 2), (y0 + y1) / 2, zz + dir * d / 2); add(b, m); };
    along(Z0, DOOR_B.z - DOOR_B.w / 2 - 0.13, YF, YF + 0.2, 0.025, white); along(DOOR_B.z + DOOR_B.w / 2 + 0.13, ZR, YF, YF + 0.2, 0.025, white);
    for (const [y0, y1, d, m] of [[YC - 0.26, YC, 0.07, trim], [YC - 0.33, YC - 0.26, 0.035, band], [YC - 0.36, YC - 0.33, 0.05, trim]]) { along(Z0, ZR, y0, y1, d, m); across(Z0, y0, y1, d, m, 1); across(ZR, y0, y1, d, m, -1); }
    across(Z0, YF, YF + 0.2, 0.025, white, 1); across(ZR, YF, YF + 0.2, 0.025, white, -1);
    // the balcony room door in the gallery wall: architraves, head and reveals
    { const d = DOOR_B, z0 = d.z - d.w / 2, z1 = d.z + d.w / 2, top = YF + d.h;
      for (const zz of [z0 - 0.065, z1 + 0.065]) along(zz - 0.065, zz + 0.065, YF, top + 0.13, 0.035, white);
      along(z0 - 0.18, z1 + 0.18, top + 0.13, top + 0.2, 0.06, white); along(z0 - 0.22, z1 + 0.22, top + 0.2, top + 0.24, 0.09, white);
      for (const zz of [z0, z1]) { const r = new THREE.BoxGeometry(0.45, d.h, 0.02); r.translate(X(XG + 0.2), YF + d.h / 2, zz); add(r, white); }
      { const r = new THREE.BoxGeometry(0.45, 0.02, d.w); r.translate(X(XG + 0.2), top, d.z); add(r, white); } }
    // the new door in the hall wall, straight above the wing door: architraves and a head like the doors below, reveals through to the room
    { const d = DOOR_U, z0 = d.z - d.w / 2, z1 = d.z + d.w / 2, top = YF + d.h, at = (x0, y0, z0_, w, h, dd) => { const b = new THREE.BoxGeometry(dd, h, w); b.translate(X(x0), y0, z0_); add(b, white); };
      for (const zz of [z0 - 0.07, z1 + 0.07]) at(X0 - 0.02, YF + (d.h + 0.14) / 2, zz, 0.14, d.h + 0.14, 0.05);
      at(X0 - 0.03, top + 0.17, d.z, d.w + 0.42, 0.08, 0.07); at(X0 - 0.04, top + 0.23, d.z, d.w + 0.52, 0.04, 0.09);
      for (const zz of [z0, z1]) at(X0 + 0.22, YF + d.h / 2, zz, 0.02, d.h, 0.48);
      at(X0 + 0.22, top, d.z, d.w, 0.02, 0.48); at(X0 + 0.22, YF + 0.006, d.z, d.w, 0.012, 0.48); }
    // the edges: along the stairs, then round the balcony and back into the wall
    rail([[X0 + 0.06, -6.17], [X0 + 0.06, ZJ + 0.06]], X);
    const path = [[X0 + 0.06, ZJ + 0.06], [XP + 0.06, ZJ + 0.06], [XP + 0.06, ZC]];
    for (let i = 1; i <= N; i++) { const z = ZC + (ZE - ZC) * i / N, x = xi(z) + 0.06; if (x > X0 - 0.12) break; path.push([x, z]); }
    rail(path, X);
    { const f = new THREE.BoxGeometry(0.08, 0.4, -6.17 - ZJ); f.translate(X(X0 + 0.02), YF - 0.17, (-6.17 + ZJ) / 2); add(f, white); }   // the white edge along the stairs
  }
  return g;
}
