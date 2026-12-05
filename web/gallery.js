// The side galleries (5 Dec), after Mathilda's sketch and her two pictures: the balcony goes on along both side walls of
// the hall, so each side gets a double door upstairs right over the wing door below. The upper side walls are moved out
// (from 9.25 to 10.7 m), the gallery runs from the back of the balcony to past the new door, and near the front it curves
// softly into the wall again, well before the front wall. A white fascia and white balusters with an oak rail edge it, like
// the balcony. The baked hall's upper side walls are cut away in the browser (clipTriangles), so the rest of the hall keeps
// its baked light.
import * as THREE from 'three';

export const X0 = 9.25, XG = 10.69, Z0 = -12.43, ZC = 1.8, ZE = 2.95, YF = 3.6, YC = 7.8;
const smooth = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
// |x| of the gallery's outer wall at z: straight, then an S-curve back into the hall wall
export const xo = z => z <= ZC ? XG : z >= ZE ? X0 : XG - (XG - X0) * smooth((z - ZC) / (ZE - ZC));
// may you stand here on the upper floor (|x| beyond the balcony's own limit)
export function on(x, z) {
  const ax = Math.abs(x);
  if (ax <= 9.0 || z < -12.0 || ax > xo(z) - 0.35) return false;
  return z < -6.17 || ax > 9.6;            // along the stairs the balustrade stands at 9.25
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
    const hit = all && T.some(V => V.p.y > box.y0 + 1e-4) && T.some(V => V.p.z > box.z0) && T.some(V => V.p.z < box.z1);
    if (!hit) { emit(T); continue; }
    changed = true;
    // the outside of the box is four pieces: z < z0, z > z1, and (z0..z1, y < y0)
    emit(clip(T, p => box.z0 - p.z));
    emit(clip(T, p => p.z - box.z1));
    emit(clip(clip(clip(T, p => p.z - box.z0), p => box.z1 - p.z), p => box.y0 - p.y));
  }
  if (!changed) return;
  const ng = new THREE.BufferGeometry();
  names.forEach((n, j) => ng.setAttribute(n, new THREE.Float32BufferAttribute(out[j], attrs[j].itemSize)));
  mesh.geometry = ng;
}

// ---------------------------------------------------------------- building
export const lookWalls = [];
export function build({ scene, hallMeshes, mats }) {
  const box = { ax: 9.05, y0: YF, z0: Z0 - 0.2, z1: ZE + 0.02 };
  for (const m of hallMeshes) clipMesh(m, box);
  const g = new THREE.Group(); g.name = 'Side_Galleries'; scene.add(g);
  const L = (color, emissive, extra = {}) => new THREE.MeshLambertMaterial({ color, emissive, ...extra });
  const D2 = m => { const c = m.clone(); c.side = THREE.DoubleSide; return c; };
  const wall = D2(mats.wall); lookWalls.push({ mat: wall, sx: 2.2, sy: 2.2 });
  const trim = D2(mats.trim), white = D2(mats.white), band = D2(mats.band);
  const floor = D2(mats.floor);
  const oak = L(0x8a5a35, 0x3c2412), ceil = L(0xe9e5da, 0xc4c0b5, { side: THREE.DoubleSide });
  const add = (geo, m) => { const o = new THREE.Mesh(geo, m); o.matrixAutoUpdate = false; g.add(o); return o; };
  const DOORS = [{ z: -9.3, w: 2.38, h: 2.72 }, { z: 0.38, w: 2.4, h: 2.77 }];
  for (const s of [-1, 1]) {
    const X = v => s * v;   // mirror
    // the floor: a slab between the hall wall and the gallery wall (its outline follows the curve)
    const N = 40, pts = [];
    for (let i = 0; i <= N; i++) { const z = ZC + (ZE - ZC) * i / N; pts.push([xo(z), z]); }
    const outline = [[X0 - 0.02, Z0], [XG + 0.02, Z0], ...pts.map(([x, z]) => [x + 0.02, z]), [X0 - 0.02, ZE]];
    const shape = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, z)));
    const sg = new THREE.ShapeGeometry(shape); sg.rotateX(Math.PI / 2);   // (x, z) -> lying flat, facing up
    { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) { p.setY(i, YF + 0.003); p.setX(i, s * p.getX(i)); } }
    sg.computeVertexNormals();
    { const p = sg.attributes.position, uv = sg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getZ(i) / 1.08, p.getX(i) / 3.2); }
    add(sg, floor);
    // the ceiling over the gallery
    { const cg = sg.clone(); const p = cg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, YC - 0.002); cg.computeVertexNormals(); add(cg, ceil); }
    // the gallery wall, cut round the two doors, then the curve back into the hall wall; and the back end
    const wallStrip = (z0, z1, y0, y1) => { if (z1 - z0 < 0.001 || y1 - y0 < 0.001) return; const q = new THREE.PlaneGeometry(z1 - z0, y1 - y0); q.rotateY(-s * Math.PI / 2); q.translate(X(XG), (y0 + y1) / 2, (z0 + z1) / 2);
      const p = q.attributes.position, uv = q.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getZ(i) / 2.2, p.getY(i) / 2.2); add(q, wall); };
    let z = Z0;
    for (const d of DOORS) { wallStrip(z, d.z - d.w / 2, YF, YC); wallStrip(d.z - d.w / 2, d.z + d.w / 2, YF + d.h, YC); z = d.z + d.w / 2; }
    wallStrip(z, ZC, YF, YC);
    { const M2 = 24, P = [], UV = [], I = [];
      let acc = ZC;
      for (let i = 0; i <= M2; i++) { const zz = ZC + (ZE - ZC) * i / M2, x = xo(zz); if (i) acc += Math.hypot(x - xo(ZC + (ZE - ZC) * (i - 1) / M2), (ZE - ZC) / M2);
        for (const y of [YF, YC]) { P.push(X(x), y, zz); UV.push(acc / 2.2, y / 2.2); } }
      for (let i = 0; i < M2; i++) { const a = i * 2; if (s > 0) I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); cg.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); cg.setIndex(I); cg.computeVertexNormals();
      add(cg, wall);
      // cornice, blue band and skirting follow the curve too
      for (const [y0, y1, d, m] of [[YC - 0.26, YC, 0.07, trim], [YC - 0.33, YC - 0.26, 0.035, band], [YC - 0.36, YC - 0.33, 0.05, trim], [YF, YF + 0.2, 0.025, white]]) {
        const P2 = [], I2 = [];
        for (let i = 0; i <= M2; i++) { const zz = ZC + (ZE - ZC) * i / M2, x = xo(zz), dx = xo(zz + 0.01) - xo(zz - 0.01), nl = Math.hypot(dx, 0.02), nx = -0.02 / nl, nz = dx / nl;
          for (const y of [y0, y1]) P2.push(X(x + nx * d), y, zz + nz * d); }
        for (let i = 0; i < M2; i++) { const a = i * 2; if (s > 0) I2.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else I2.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
        const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(P2, 3)); bg.setIndex(I2); bg.computeVertexNormals(); add(bg, m);
      }
    }
    { const q = new THREE.PlaneGeometry(XG - X0 + 0.04, YC - YF); q.translate(X((X0 + XG) / 2), (YF + YC) / 2, Z0 + 0.001); add(q, wall); }
    // skirting, cornice and the blue band along the straight wall
    const along = (z0, z1, y0, y1, d, m) => { if (z1 - z0 < 0.01) return; const b = new THREE.BoxGeometry(d, y1 - y0, z1 - z0); b.translate(X(XG - d / 2), (y0 + y1) / 2, (z0 + z1) / 2); add(b, m); };
    z = Z0; for (const d of DOORS) { along(z, d.z - d.w / 2 - 0.13, YF, YF + 0.2, 0.025, white); z = d.z + d.w / 2 + 0.13; } along(z, ZC, YF, YF + 0.2, 0.025, white);
    for (const [y0, y1, d, m] of [[YC - 0.26, YC, 0.07, trim], [YC - 0.33, YC - 0.26, 0.035, band], [YC - 0.36, YC - 0.33, 0.05, trim]]) { along(Z0, ZC, y0, y1, d, m); }
    { const b = new THREE.BoxGeometry(XG - X0, 0.26, 0.07); b.translate(X((X0 + XG) / 2), YC - 0.13, Z0 + 0.035); add(b, trim); }
    // the doors: architraves and a cornice head on the gallery side, reveals through to the room
    for (const d of DOORS) {
      const z0 = d.z - d.w / 2, z1 = d.z + d.w / 2, top = YF + d.h;
      for (const zz of [z0 - 0.065, z1 + 0.065]) along(zz - 0.065, zz + 0.065, YF, top + 0.13, 0.035, white);
      along(z0 - 0.18, z1 + 0.18, top + 0.13, top + 0.2, 0.06, white); along(z0 - 0.22, z1 + 0.22, top + 0.2, top + 0.24, 0.09, white);
      for (const zz of [z0, z1]) { const r = new THREE.BoxGeometry(0.45, d.h, 0.02); r.translate(X(XG + 0.2), YF + d.h / 2, zz); add(r, white); }
      { const r = new THREE.BoxGeometry(0.45, 0.02, d.w); r.translate(X(XG + 0.2), top, d.z); add(r, white); }
      { const r = new THREE.BoxGeometry(0.45, 0.012, d.w); r.translate(X(XG + 0.2), YF + 0.006, d.z); add(r, white); }
    }
    // the edge: a white fascia on the hall side and white balusters with an oak rail, from the top of the stairs to the curve
    const zA = -6.17, zB = ZC + (ZE - ZC) * 0.62;
    { const f = new THREE.BoxGeometry(0.08, 0.4, zB - zA + 0.02); f.translate(X(X0 + 0.02), YF - 0.17, (zA + zB) / 2); add(f, white);
      const lip = new THREE.BoxGeometry(0.12, 0.05, zB - zA + 0.02); lip.translate(X(X0 + 0.02), YF + 0.02, (zA + zB) / 2); add(lip, trim);
      const base = new THREE.BoxGeometry(0.09, 0.08, zB - zA); base.translate(X(X0 + 0.06), YF + 0.08, (zA + zB) / 2); add(base, white);
      const rail = new THREE.BoxGeometry(0.11, 0.07, zB - zA + 0.04); rail.translate(X(X0 + 0.06), YF + 0.96, (zA + zB) / 2); add(rail, oak); }
    { const n = Math.floor((zB - zA - 0.14) / 0.15), geo = new THREE.CylinderGeometry(0.022, 0.026, 0.84, 8);
      const inst = new THREE.InstancedMesh(geo, white, n), m4 = new THREE.Matrix4();
      for (let i = 0; i < n; i++) { m4.makeTranslation(X(X0 + 0.06), YF + 0.54, zA + 0.15 + i * 0.15); inst.setMatrixAt(i, m4); }
      g.add(inst); }
    for (const zz of [zA, zB]) { const post = new THREE.BoxGeometry(0.12, 1.02, 0.12); post.translate(X(X0 + 0.06), YF + 0.51, zz); add(post, white); }
  }
  return g;
}
