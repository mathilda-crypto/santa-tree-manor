// The eight side rooms (5 Dec), after the "Empty Side Room" mock-up: four on each side of the hall, two on the ground floor
// and two upstairs, a front room and a back room on each floor. Each room is in the hall's own style: sage plaster walls with
// cream boiserie panels, white skirting, a cream cornice with a blue-grey band, pale oak floor boards, tall white windows with
// gold curtains, and the hall's blue-grey doors.
// The window walls face outwards: the front rooms look out over the front garden (the mock-up mirrored), the back rooms over
// the back. Front and back room are joined by an open double doorway with the leaves folded flat back, so you simply walk
// through. Doors from the hall: the wing doors (ground, front), the doors under the stairs (ground, back) and the balcony
// doors (upstairs, back). The upstairs front room is reached through the upstairs back room. The rooms are empty for now.
import * as THREE from 'three';
import * as Curtains from './curtains.js';
import * as Doors from './doors.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as Looks from './looks.js';
import * as Deck from './deckwood.js';

const IN = 9.5, OUT = 18.5, MID = (IN + OUT) / 2, T = 0.2;      // |x| of the inner and outer walls (interior faces), ground floor
// 5 Dec: upstairs the hall has side galleries (gallery.js), so the upstairs rooms start further out
export const IN1 = 10.9;
// upstairs the back rooms start beyond the gallery set into the wall; the front rooms stay at the hall wall (the balcony is in the hall)
const inOf = (level, front) => level ? IN1 : IN,   /* 5 Dec (later): upstairs all four rooms start beyond the straight gallery */ midOf = (level, front) => (inOf(level, front) + OUT) / 2, conMid = level => midOf(level, false);
const isFront = z => z > (PART_F + PART_B) / 2;
const PART_F = -2.0, PART_B = -2.2;                              // the partition between front and back rooms (two faces)
const FRONT = 5.8, BACK = -11.4;                                 // window walls (interior faces)
const FLOORS = [{ level: 0, y0: 0, h: 3.45 }, { level: 1, y0: 3.6, h: 3.7 }];
const CON = { w: 2.48, h: 2.85 };                                // the doorway between front and back room
let doors = [], rooms = [], conLeaves = [];
const curtainSets = [], curtainMeshes = [], loose = [];   // 5 Dec: the bedroom's curtains can be drawn

// ---------------------------------------------------------------- textures
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
const rand = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
function plaster() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#c8ccae'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = rand(); g.fillStyle = v > 0.5 ? `rgba(255,255,240,${0.04 * rand()})` : `rgba(80,90,60,${0.05 * rand()})`; const r = 2 + rand() * 10; g.beginPath(); g.arc(rand() * w, rand() * h, r, 0, 7); g.fill(); }
  });
}
function boards() {
  return canvasTex(512, 512, (g, w, h) => {
    const n = 6, pw = w / n;
    for (let i = 0; i < n; i++) {
      const base = 214 + Math.floor(rand() * 18) - 9;
      g.fillStyle = `rgb(${base},${base - 10},${base - 26})`; g.fillRect(i * pw, 0, pw, h);
      for (let k = 0; k < 40; k++) { g.strokeStyle = `rgba(${120 + rand() * 40},${95 + rand() * 30},${60},${0.06 + rand() * 0.08})`; g.lineWidth = 0.6 + rand() * 1.4; const x = i * pw + rand() * pw; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (rand() - 0.5) * 8, h / 3, x + (rand() - 0.5) * 8, 2 * h / 3, x + (rand() - 0.5) * 6, h); g.stroke(); }
      const cut = rand() * h; g.fillStyle = 'rgba(90,70,50,.35)'; g.fillRect(i * pw, cut, pw, 2);          // board ends
      g.fillStyle = 'rgba(90,70,50,.45)'; g.fillRect(i * pw, 0, 2, h);                                    // seams
    }
  });
}
function curtainTex() {
  return canvasTex(64, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, '#c99a3e'); gr.addColorStop(0.5, '#f0cf7c'); gr.addColorStop(1, '#c99a3e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,240,200,${rand() * 0.06})`; g.fillRect(rand() * w, rand() * h, 1, 4 + rand() * 10); }
  });
}
// the view out of the windows: a snowy night with spruces and a few warm lights
function nightView(k = 0.5625) {   // k: how wide one texture pixel is on the wall compared with how tall (so the spruces keep their shape) · 7 Dec: the soft darkness of the real garden: a dusky violet sky, a rose glow at the horizon, misty grey-blue spruces, blue-grey snow
  return canvasTex(2048, 1024, (g, w, h) => {
    const gy = h * 0.62;
    const sky = g.createLinearGradient(0, 0, 0, gy);
    sky.addColorStop(0, '#4f5480'); sky.addColorStop(0.55, '#5e6090'); sky.addColorStop(0.82, '#76709a'); sky.addColorStop(0.93, '#b08c9a'); sky.addColorStop(1, '#c89a96'); g.fillStyle = sky; g.fillRect(0, 0, w, gy + 2);
    for (let i = 0; i < 160; i++) { const y = rand() * gy * 0.7; g.fillStyle = `rgba(235,235,255,${0.25 + rand() * 0.5})`; g.beginPath(); g.arc(rand() * w, y, rand() < 0.1 ? 2.2 : 1.2, 0, 7); g.fill(); }
    const sn = g.createLinearGradient(0, gy, 0, h); sn.addColorStop(0, '#7a84a4'); sn.addColorStop(1, '#7584a2'); g.fillStyle = sn; g.fillRect(0, gy, w, h - gy);
    // a low-poly spruce: stacked tiers with a slightly lighter left side, on a short trunk
    const spruce = (x, base, th, col, lit) => { const tw = th * 0.78 / k;   // 7 Dec: broad spruces, like those in the garden
      g.fillStyle = col; g.fillRect(x - th * 0.03 / k, base - th * 0.08, th * 0.06 / k, th * 0.1);
      for (let t = 0; t < 6; t++) { const y1 = base - th * 0.06 - th * 0.135 * t, y0 = y1 - th * 0.3, ww = tw * (1 - t * 0.15);
        g.fillStyle = col; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + ww / 2, y1); g.lineTo(x - ww / 2, y1 + th * 0.015); g.fill();
        g.fillStyle = lit; g.beginPath(); g.moveTo(x, y0); g.lineTo(x - ww / 2, y1 + th * 0.015); g.lineTo(x - ww * 0.18, y1 - th * 0.02); g.fill(); } };
    const rows = [[60, 40, 75, '#8a8eab', '#9397b2', 0], [40, 60, 105, '#737a98', '#7c83a0', 6], [22, 95, 150, '#5e667f', '#666e88', 14], [10, 140, 200, '#4f566d', '#585f77', 24]];   // 7 Dec: lower, so the sky and the rose glow show above them
    for (const [n, h0, h1, col, lit, dy] of rows) for (let i = 0; i < Math.round(n * 0.5625 / k); i++) spruce(rand() * w, gy + dy + rand() * 10, h0 + rand() * (h1 - h0), col, lit);
    const fog = g.createLinearGradient(0, gy - 140, 0, gy + 60); fog.addColorStop(0, 'rgba(120,124,160,0)'); fog.addColorStop(0.7, 'rgba(120,128,165,.28)'); fog.addColorStop(1, 'rgba(120,132,165,0)'); g.fillStyle = fog; g.fillRect(0, gy - 140, w, 200);
  });
}

// ---------------------------------------------------------------- materials (Lambert + emissive, to sit with the baked hall)
function mats() {
  const L = (color, emissive, extra = {}) => new THREE.MeshLambertMaterial({ color, emissive, ...extra });
  const wallTex = plaster(), floorTex = boards();
  return {
    wall: L(0xa4aa8c, 0x868c70, { map: wallTex }),
    trim: L(0xc9c2ae, 0xa8a18e),
    white: L(0xd2cec4, 0xaeaaa2),
    band: L(0x7d8f99, 0x56656e),
    ceiling: L(0xcfcab9, 0xaaa594),
    floor: L(0xcdc5b3, 0x9e9583, { map: floorTex }),
    leaf: L(0x4a5656, 0x5b6a6a), panel: L(0x566463, 0x6c7d7b),
    brass: new THREE.MeshStandardMaterial({ color: 0xc9a25a, metalness: 0.8, roughness: 0.35, emissive: 0x3a2a10 }),
    glass: new THREE.MeshBasicMaterial({ color: 0x9fb4d8, transparent: true, opacity: 0.08, depthWrite: false }),
    curtain: L(0xd4ae5e, 0x9c7c34, { map: curtainTex(), side: THREE.DoubleSide }),
    view: new THREE.MeshBasicMaterial({ map: nightView(), fog: false }), viewWide: new THREE.MeshBasicMaterial({ map: nightView(34 / 18 * 0.5625), fog: false }),
    floorTex
  };
}

// ---------------------------------------------------------------- geometry bins
class Bin {
  constructor() { this.parts = new Map(); }
  add(mat, geo) { if (!this.parts.has(mat)) this.parts.set(mat, []); this.parts.get(mat).push(geo); }
  box(mat, x0, x1, y0, y1, z0, z1) {   // an axis-aligned box from its extents
    const g = new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); this.add(mat, g); return g;
  }
  build(parent) {
    for (const [m, list] of this.parts) { const g = mergeGeometries(list.map(x => x.index ? x.toNonIndexed() : x), false); const mesh = new THREE.Mesh(g, m); mesh.matrixAutoUpdate = false; parent.add(mesh); }
  }
}

// A wall in the plane `at` of `axis` ('x': the plane x = at, running along z; 'z': the plane z = at, running along x),
// `inward` = the sign of the direction from the wall into the room. `cuts`: openings {c, w, b, t} along the wall (c centre).
function wallBox(B, M, axis, at, inward, lo, hi, y0, y1, cuts, thick = T) {
  const a = at - inward * thick, bnd = (u0, u1, v0, v1, m = M.wall) => {
    if (u1 - u0 < 0.001 || v1 - v0 < 0.001) return;
    const g = axis === 'x' ? B.box(m, a, at, v0, v1, u0, u1) : B.box(m, u0, u1, v0, v1, a, at);
    // world-scale UVs so the plaster does not stretch
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (axis === 'x' ? pos.getZ(i) : pos.getX(i)) / 2.2, pos.getY(i) / 2.2);
  };
  const sorted = [...cuts].sort((p, q) => p.c - q.c); let u = lo;
  for (const o of sorted) { const o0 = o.c - o.w / 2, o1 = o.c + o.w / 2; bnd(u, o0, y0, y1); bnd(o0, o1, y0, o.b); bnd(o0, o1, o.t, y1); u = o1; }
  bnd(u, hi, y0, y1);
}
// a strip lying on the wall face: u0..u1 along, v0..v1 up, standing `d` off the face
function onFace(B, m, axis, at, inward, u0, u1, v0, v1, d, off = 0) {
  const f0 = at + inward * off, f1 = at + inward * (off + d);
  if (axis === 'x') B.box(m, f0, f1, v0, v1, u0, u1); else B.box(m, u0, u1, v0, v1, f0, f1);
}

function buildRoom(B, M, room) {
  const IN = inOf(room.level, room.front), MID = midOf(room.level, room.front), MIDC = conMid(room.level);
  const { s, y0, h, zWin, zCon, hallDoor } = room, top = y0 + h;
  const xi = s * IN, xo = s * OUT, xl = Math.min(xi, xo), xr = Math.max(xi, xo);
  const zl = Math.min(zWin, zCon), zr = Math.max(zWin, zCon), zin = Math.sign(zCon - zWin);   // zin: from the window wall into the room
  const sill = y0 + (room.sill || 0.78), head = y0 + h - 0.62, ww = 1.5, CN = room.con || CON;
  // the openings on each wall
  const winCuts = room.noWindows ? [] : [-2.7, 0, 2.7].map(k => (room.gardenDoor && k === 0 ? { c: s * MID + k, w: ww, b: y0, t: head, win: true, gdoor: true } : { c: s * MID + k, w: ww, b: sill, t: head, win: true }));   // 7 Dec: the kitchen's middle window is a pair of glass doors
  const sideMid = (zl + zr) / 2, sideCuts = room.noSideWindows ? [] : [-1.95, 1.95].map(k => ({ c: sideMid + k, w: ww, b: y0 + 0.78, t: head, win: true }));
  const conCuts = CN.w > 0.05 ? [{ c: s * MIDC, w: CN.w, b: y0, t: y0 + CN.h, con: true }] : [];   // 5 Dec: a closed partition has no opening
  const inCuts = hallDoor ? [{ c: hallDoor.z, w: hallDoor.w, b: y0, t: y0 + hallDoor.h, hall: true }] : [];
  room.plan = { x0: xl, x1: xr, z0: zl, z1: zr, y0, h, cuts: { window: winCuts.map(c => ({ ...c, wall: 'outer z', at: zWin })), side: sideCuts.map(c => ({ ...c, wall: 'outer x', at: xo })), con: conCuts.map(c => ({ ...c, wall: 'partition', at: zCon })), hall: inCuts.map(c => ({ ...c, wall: 'hall side', at: xi })) } };   // 6 Dec: for the floor plans
  const walls = [
    { axis: 'z', at: zWin, inward: zin, lo: xl, hi: xr, cuts: winCuts },
    { axis: 'z', at: zCon, inward: -zin, lo: xl, hi: xr, cuts: conCuts, thick: 0.1 },
    { axis: 'x', at: xo, inward: -s, lo: zl, hi: zr, cuts: sideCuts },
    { axis: 'x', at: xi, inward: s, lo: zl, hi: zr, cuts: inCuts, thick: 0.2 }
  ];
  for (const w of walls) {
    // walls run a little past the corners so no seam shows
    wallBox(B, M, w.axis, w.at, w.inward, w.lo - T, w.hi + T, y0 - 0.05, top + 0.1, w.cuts, w.thick);
    // skirting and cornice along each bay, the boiserie panels between the openings
    const doorsHere = w.cuts.filter(c => !c.win || c.gdoor);
    let u = w.lo; const bays = [];
    for (const c of [...w.cuts].sort((p, q) => p.c - q.c)) { bays.push([u, c.c - c.w / 2 - 0.12, c]); u = c.c + c.w / 2 + 0.12; }
    bays.push([u, w.hi, null]);
    const skirtRuns = []; let su = w.lo;
    for (const c of doorsHere.sort((p, q) => p.c - q.c)) { skirtRuns.push([su, c.c - c.w / 2 - 0.1]); su = c.c + c.w / 2 + 0.1; }
    skirtRuns.push([su, w.hi]);
    for (const [a, b] of skirtRuns) { onFace(B, M.white, w.axis, w.at, w.inward, a, b, y0, y0 + 0.2, 0.025); onFace(B, M.white, w.axis, w.at, w.inward, a, b, y0 + 0.2, y0 + 0.225, 0.012); }
    onFace(B, M.trim, w.axis, w.at, w.inward, w.lo, w.hi, top - 0.26, top, 0.07);              // cornice
    onFace(B, M.band, w.axis, w.at, w.inward, w.lo, w.hi, top - 0.33, top - 0.26, 0.035);        // blue-grey band (as in the hall)
    onFace(B, M.trim, w.axis, w.at, w.inward, w.lo, w.hi, top - 0.36, top - 0.33, 0.05);
    onFace(B, M.trim, w.axis, w.at, w.inward, w.lo, w.hi, top - 0.05, top, 0.16);
    { let du = w.lo;                                                                              // dado rail, broken at the openings
      for (const c of [...w.cuts].sort((p, q) => p.c - q.c)) { onFace(B, M.trim, w.axis, w.at, w.inward, du, c.c - c.w / 2 - 0.13, y0 + 0.95, y0 + 0.99, 0.03); du = c.c + c.w / 2 + 0.13; }
      onFace(B, M.trim, w.axis, w.at, w.inward, du, w.hi, y0 + 0.95, y0 + 0.99, 0.03); }
    for (const [a0, a1] of bays) {
      const a = a0 + 0.18, b = a1 - 0.18; if (b - a < 0.5) continue;
      for (const [v0, v1] of [[y0 + 0.32, y0 + 0.8], [y0 + 1.2, top - 0.62]]) {
        const fw = 0.045, d = 0.018;
        onFace(B, M.trim, w.axis, w.at, w.inward, a, b, v1 - fw, v1, d); onFace(B, M.trim, w.axis, w.at, w.inward, a, b, v0, v0 + fw, d);
        onFace(B, M.trim, w.axis, w.at, w.inward, a, a + fw, v0, v1, d); onFace(B, M.trim, w.axis, w.at, w.inward, b - fw, b, v0, v1, d);
      }
    }
    // the openings: architraves, reveals, windows
    for (const c of w.cuts) {
      const o0 = c.c - c.w / 2, o1 = c.c + c.w / 2, th = w.thick || T;
      onFace(B, M.white, w.axis, w.at, w.inward, o0 - 0.13, o0, c.b - (c.win ? 0.06 : 0), c.t + 0.13, 0.035);
      onFace(B, M.white, w.axis, w.at, w.inward, o1, o1 + 0.13, c.b - (c.win ? 0.06 : 0), c.t + 0.13, 0.035);
      onFace(B, M.white, w.axis, w.at, w.inward, o0 - 0.18, o1 + 0.18, c.t + 0.13, c.t + 0.2, 0.06);
      // reveals (the depth of the opening)
      const back = -th;
      onFace(B, M.white, w.axis, w.at, w.inward, o0 - 0.01, o0 + 0.01, c.b, c.t, th, back); onFace(B, M.white, w.axis, w.at, w.inward, o1 - 0.01, o1 + 0.01, c.b, c.t, th, back);
      onFace(B, M.white, w.axis, w.at, w.inward, o0, o1, c.t - 0.01, c.t + 0.01, th, back);
      if (c.win) {
        const gd = c.gdoor && w.axis === 'z'; if (gd) gardenDoor(M, w, c, th, room);   // 7 Dec: glass doors instead of the window, the curtains stay
        if (!gd) {onFace(B, M.white, w.axis, w.at, w.inward, o0 - 0.16, o1 + 0.16, c.b - 0.06, c.b, 0.16, -0.05);   // window board
        const gz = -th * 0.55;   // glazing bars, set back in the opening
        for (const k of [0, 0.5, 1]) { const u = o0 + 0.03 + k * (c.w - 0.06); onFace(B, M.white, w.axis, w.at, w.inward, u - 0.035, u + 0.035, c.b, c.t, 0.06, gz); }
        for (const k of [0, 1 / 3, 2 / 3, 1]) { const v = c.b + 0.03 + k * (c.t - c.b - 0.06); onFace(B, M.white, w.axis, w.at, w.inward, o0, o1, v - 0.03, v + 0.03, 0.06, gz); }
        const glass = new THREE.PlaneGeometry(c.w, c.t - c.b);
        if (w.axis === 'x') glass.rotateY(Math.PI / 2);
        glass.translate(w.axis === 'x' ? w.at + w.inward * gz : c.c, (c.b + c.t) / 2, w.axis === 'x' ? c.c : w.at + w.inward * gz);
        B.add(M.glass, glass);
        onFace(B, M.brass, w.axis, w.at, w.inward, c.c + 0.06, c.c + 0.1, (c.b + c.t) / 2 - 0.08, (c.b + c.t) / 2 + 0.08, 0.04, gz + 0.03); }
        // gold curtains, pleated, hanging from a brass pole, and a pleated valance
        const cb = y0 + 0.05, ch = top - 0.42 - cb;   // 9 Dec: down to the floor everywhere now, the kitchen's side windows too (Mathilda); the worktop under them went on 5 Dec
        for (const side of [-1, 1]) {
          const cw = 0.55, cu = side < 0 ? o0 - 0.22 : o1 + 0.22;
          const cg = new THREE.PlaneGeometry(cw, ch, 18, 1), p = cg.attributes.position;
          for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, 0.045 * Math.sin((x / cw + 0.5) * Math.PI * 7) + 0.05); }
          cg.computeVertexNormals();
          if (w.axis === 'x') cg.rotateY(w.inward > 0 ? Math.PI / 2 : -Math.PI / 2); else if (w.inward < 0) cg.rotateY(Math.PI);
          const px = w.axis === 'x' ? w.at + w.inward * 0.12 : cu, pz = w.axis === 'x' ? cu : w.at + w.inward * 0.12;
          if (room.ownCurtains) {   // 5 Dec: curtains you can draw: their own meshes, slid and widened over the window
            const m = new THREE.Mesh(cg, M.curtain); m.position.set(px, cb + ch / 2, pz); m.renderOrder = 2; m.userData.curtain = true;
            curtainSets.push({ mesh: m, axis: w.axis, open: cu, shut: c.c + side * c.w / 4, k: (c.w / 2 + 0.12) / cw, t: 0, target: 0, room: room.name }); curtainMeshes.push(m); loose.push(m);
          } else { cg.translate(px, cb + ch / 2, pz); B.add(M.curtain, cg); }
        }
        if (room.name !== 'kitchen') onFace(B, M.brass, w.axis, w.at, w.inward, o0 - 0.6, o1 + 0.6, top - 0.45, top - 0.42, 0.03, 0.2);   // 7 Dec: no brass pole over the kitchen windows (Mathilda)
        // 6 Dec: no pleated valance over the windows any more (Mathilda)
      }
    }
  }
  // floor and ceiling with a ceiling rose
  const fg = new THREE.PlaneGeometry(xr - xl + 0.4, zr - zl + 0.4); fg.rotateX(-Math.PI / 2); fg.translate((xl + xr) / 2, y0 + 0.002, (zl + zr) / 2);
  const fu = fg.attributes.uv, fp = fg.attributes.position; for (let i = 0; i < fu.count; i++) fu.setXY(i, fp.getX(i) / 1.08, fp.getZ(i) / 3.2);
  B.add(M.floor, fg);
  const cg = new THREE.PlaneGeometry(xr - xl + 0.4, zr - zl + 0.4); cg.rotateX(Math.PI / 2); cg.translate((xl + xr) / 2, top, (zl + zr) / 2); B.add(M.ceiling, cg);
  const rose = new THREE.CylinderGeometry(0.42, 0.5, 0.06, 40); rose.translate((xl + xr) / 2, top - 0.03, (zl + zr) / 2); B.add(M.trim, rose);
  const rose2 = new THREE.TorusGeometry(0.62, 0.03, 8, 48); rose2.rotateX(Math.PI / 2); rose2.translate((xl + xr) / 2, top - 0.01, (zl + zr) / 2); B.add(M.trim, rose2);
  // the doorway to the other room: the two leaves stand folded back flat against the wall (only in the front room)
  if (room.front && CN.leaves !== false) {
    const lw = CON.w / 2 - 0.02, n = -zin, f = zCon + n * 0.005;
    for (const side of [-1, 1]) {
      const u0 = side < 0 ? s * MIDC - CON.w / 2 - 0.16 - lw : s * MIDC + CON.w / 2 + 0.16, u1 = u0 + lw;
      // 5 Dec: the Blender panelled leaf (doors.js), folded flat against the wall, hinged at the doorway
      const L = Doors.leaf('panel', lw, CON.h - 0.03, { leaf: M.leaf, mould: M.panel }, { shade: true });
      if (side < 0) { L.scale.x = -1; L.position.set(u1, y0 + 0.01, f + n * 0.04); } else L.position.set(u0, y0 + 0.01, f + n * 0.04);
      conLeaves.push(L);
    }
  }
  // threshold strip in each doorway
  for (const c of [...inCuts, ...(room.front ? conCuts : [])]) {
    if (c.con) B.box(M.white, c.c - c.w / 2, c.c + c.w / 2, y0, y0 + 0.012, PART_B, PART_F);
    else B.box(M.white, xi - s * 0.25, xi, y0, y0 + 0.012, c.c - c.w / 2, c.c + c.w / 2);
  }
}

// cream panelled walls and warm oak boards for the kitchen and the dining room (as in Mathilda's picture)
function kitchenMats(M) {
  const K = { ...M };
  K.wall = M.wall.clone(); K.wall.color.set(0xcfc5b0); K.wall.emissive.set(0x86806e);   // 6 Dec: less flat self-light; the baked light map brings the light and shade
  K.trim = M.trim.clone(); K.trim.color.set(0xd8d1c1); K.trim.emissive.set(0x9a9384);
  K.band = M.trim;
  K.floor = M.floor.clone(); K.floor.color.set(0xa67a52); K.floor.emissive.set(0x4a3018);
  // 6 Dec: light oak boards made in Blender (rooms/kd_textures, the realism pilot for the kitchen and dining room)
  { const t = new THREE.TextureLoader().load('st/rooms/kd/oak_floor.webp'); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    if (M.floor.map) { t.repeat.copy(M.floor.map.repeat); t.rotation = M.floor.map.rotation; t.center.copy(M.floor.map.center); }
    K.floor.map = t; K.floor.emissiveMap = t; K.floor.color.set(0xd6c8b6); K.floor.emissive.set(0x40342a); }
  return K;
}
// cream marble walls, cream mouldings and pale polished stone tiles for the X-In room (its lighting presets tint them)
function xinMats(M) {
  const marble = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#efe7da'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) { g.strokeStyle = `rgba(${150 + rand() * 40},${130 + rand() * 30},${100 + rand() * 30},${0.12 + rand() * 0.18})`; g.lineWidth = 0.6 + rand() * 1.6;
      g.beginPath(); let x = rand() * w, y = 0; g.moveTo(x, y); while (y < h) { x += (rand() - 0.5) * 60; y += 20 + rand() * 40; g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(200,185,160,.35)'; g.lineWidth = 1.5; g.strokeRect(0, 0, w, h); });
  const tiles = canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 228 + rand() * 10; g.fillStyle = `rgb(${v},${v - 8},${v - 20})`; g.fillRect(i * 128, j * 128, 128, 128);
      const gr = g.createRadialGradient(i * 128 + 64, j * 128 + 64, 5, i * 128 + 64, j * 128 + 64, 90); gr.addColorStop(0, 'rgba(255,250,240,.35)'); gr.addColorStop(1, 'rgba(255,250,240,0)'); g.fillStyle = gr; g.fillRect(i * 128, j * 128, 128, 128); }
    g.strokeStyle = 'rgba(170,150,120,.45)'; g.lineWidth = 1.2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } });
  const L = (c, e, x = {}) => new THREE.MeshLambertMaterial({ color: c, emissive: e, ...x });
  const K = { ...M };
  K.wall = L(0xf2ebdf, 0xb9ae9c, { map: marble }); K.trim = L(0xf6f1e8, 0xc5bdae); K.band = K.trim; K.white = K.trim; K.ceiling = L(0xf4efe6, 0xc2baab);
  tiles.repeat.set(1.08 / 3.6, 3.2 / 3.6); marble.repeat.set(0.75, 0.75);
  K.floor = L(0xece3d3, 0xb0a590, { map: tiles }); K.brass = M.brass;
  return K;
}
// white panelled walls, white trim and pale boards, and sheer white curtains, for the white bedroom
// 5 Dec: the Think, Feel & Dream room: warm cream panelled walls, cream-white trim and a honey oak herringbone floor
function tfdMats(M) {
  const K = { ...M };
  const panels = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f1e6d2'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = rand() > 0.5 ? `rgba(255,250,238,${0.08 * rand()})` : `rgba(150,125,90,${0.04 * rand()})`; g.fillRect(rand() * w, rand() * h, 2 + rand() * 6, 2 + rand() * 6); }
    g.strokeStyle = 'rgba(190,165,125,.45)'; g.lineWidth = 3; g.strokeRect(26, 30, w - 52, h - 60); g.strokeStyle = 'rgba(255,252,244,.8)'; g.lineWidth = 2; g.strokeRect(30, 34, w - 60, h - 68); });
  const herring = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#a5753f'; g.fillRect(0, 0, w, h);
    const L = 128, Wd = 32;
    for (let row = -2; row < 18; row++) for (let col = -2; col < 10; col++) for (const k of [0, 1]) {
      const x = col * 64 + (k ? 32 : 0), y = row * 32 - col * 0 + (k ? 0 : 0), v = 150 + Math.floor(rand() * 40);
      g.save(); g.translate(x + (k ? 0 : 0), y); g.rotate(k ? -Math.PI / 4 : Math.PI / 4);
      g.fillStyle = `rgb(${v + 30},${v - 5},${v - 60})`; g.fillRect(0, 0, L, Wd);
      for (let s2 = 0; s2 < 5; s2++) { g.strokeStyle = `rgba(90,55,25,${0.08 + rand() * 0.1})`; g.lineWidth = 0.8; const yy = rand() * Wd; g.beginPath(); g.moveTo(0, yy); g.lineTo(L, yy + (rand() - 0.5) * 4); g.stroke(); }
      g.strokeStyle = 'rgba(70,40,15,.55)'; g.lineWidth = 1.2; g.strokeRect(0, 0, L, Wd); g.restore(); } });
  panels.repeat.set(1 / 2.2, 1 / 2.2); herring.repeat.set(1.08 / 2.0, 3.2 / 2.0);
  K.wall = M.wall.clone(); K.wall.map = panels; K.wall.color.set(0xfbf1df); K.wall.emissive.set(0xa89878);
  K.trim = M.trim.clone(); K.trim.color.set(0xf7f0e2); K.trim.emissive.set(0xb3a891); K.band = K.trim; K.white = K.trim; K.ceiling = K.trim;
  K.floor = M.floor.clone(); K.floor.map = herring; K.floor.color.set(0xffffff); K.floor.emissive.set(0x4a3015);
  return K;
}
// 5 Dec: the travel room: cream panelled walls like the Think, Feel & Dream room, a polished cream marble floor
function travelMats(M) {
  const K = tfdMats(M);
  const tiles = canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = 226 + rand() * 12; g.fillStyle = `rgb(${v},${v - 6},${v - 18})`; g.fillRect(i * 256, j * 256, 256, 256);
      for (let k = 0; k < 7; k++) { g.strokeStyle = `rgba(${170 + rand() * 30},${150 + rand() * 25},${120},${0.12 + rand() * 0.15})`; g.lineWidth = 0.6 + rand() * 1.4; g.beginPath(); let x = i * 256 + rand() * 256, y = j * 256; g.moveTo(x, y); while (y < j * 256 + 256) { x += (rand() - 0.5) * 40; y += 18 + rand() * 30; g.lineTo(x, y); } g.stroke(); } }
    g.strokeStyle = 'rgba(160,140,110,.5)'; g.lineWidth = 1.5; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 256); g.lineTo(w, i * 256); g.stroke(); } });
  tiles.repeat.set(1.08 / 2.4, 3.2 / 2.4);
  K.floor = M.floor.clone(); K.floor.map = tiles; K.floor.color.set(0xffffff); K.floor.emissive.set(0x6e665a);
  return K;
}
function whiteMats(M) {
  const K = { ...M };
  K.wall = M.wall.clone(); K.wall.map = null; K.wall.color.set(0xeeebe5); K.wall.emissive.set(0x928e87);
  K.trim = M.trim.clone(); K.trim.color.set(0xf4f2ed); K.trim.emissive.set(0xa29e97); K.band = K.wall; K.white = K.trim;
  K.ceiling = K.trim;
  K.floor = M.floor.clone(); K.floor.color.set(0xddd4c4); K.floor.emissive.set(0x7f7869);
  K.curtain = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xaeaca8, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false });
  K.brass = M.brass;
  return K;
}
const LABELS = { travel: 'The travel room', tfd: 'The Think, Feel & Dream room', xin: 'The X-In room', bedroom: 'The white bedroom', dining: 'The dining room', kitchen: 'The kitchen', salon: 'The Christmas salon', library: 'The library' };
function roomLabel(r) { return LABELS[r.name] || `The ${r.s < 0 ? 'west' : 'east'} ${r.front ? 'front' : 'back'} room${r.level ? ' upstairs' : ''}`; }
export function roomIdAt(x, z, level) { const r = roomAt(x, z, level); return r ? r.name : null; }
// a click on a bedroom curtain draws the curtains of that window (or opens them)
export function curtainClick(ray) {
  const h = ray.intersectObjects(curtainMeshes, false)[0]; if (!h || h.distance > 7) return null;
  const set = curtainSets.find(c => c.mesh === h.object), shut = set.target ? 0 : 1;
  for (const c of curtainSets) if (c.room === set.room && c.axis === set.axis && Math.abs(c.shut - set.shut) < 1.6 && Math.abs((c.axis === 'x' ? c.mesh.position.x : c.mesh.position.z) - (set.axis === 'x' ? set.mesh.position.x : set.mesh.position.z)) < 0.01) c.target = shut;
  return shut ? 'The curtains are drawn' : 'The curtains are open';
}

// 7 Dec: a pair of glazed doors in a window opening (the kitchen's middle window), white frames and bars like the windows,
// hinged at the sides and opening outwards. Click either leaf to open or close them.
const gdoors = [], gdoorMeshes = [];
function gardenDoor(M, w, c, th, room) {
  const o0 = c.c - c.w / 2, o1 = c.c + c.w / 2, lw = c.w / 2, H = c.t - c.b, gz = -th * 0.55, out = -w.inward;
  const set = { leaves: [], t: 0, target: 0, x: c.c, z: w.at, level: room.level, w: c.w, h: H, y0: c.b, inward: w.inward };   // 7 Dec (night): w, h, y0, inward for the red glimmer (doorglow.js)
  for (const side of [1, -1]) {
    const piv = new THREE.Group(); piv.position.set(side > 0 ? o0 : o1, c.b, w.at + w.inward * gz); loose.push(piv);
    const L = new THREE.Group(); piv.add(L);
    const bx = (m, x0, x1, y0b, y1b, d) => { const b = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0), y1b - y0b, d), m); b.position.set(side * (x0 + x1) / 2, (y0b + y1b) / 2, 0); L.add(b); gdoorMeshes.push(b); return b; };
    bx(M.white, 0, 0.06, 0, H, 0.06); bx(M.white, lw - 0.03, lw, 0, H, 0.06);              // stiles
    bx(M.white, 0, lw, 0, 0.14, 0.06); bx(M.white, 0, lw, H - 0.06, H, 0.06);             // bottom and top rails
    for (let k = 1; k < 6; k++) { const v = 0.14 + k * (H - 0.2) / 6; bx(M.white, 0.06, lw - 0.03, v - 0.025, v + 0.025, 0.05); }   // glazing bars, as in the windows
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(lw - 0.09, H - 0.2), M.glass); gl.position.set(side * (0.06 + (lw - 0.09) / 2), 0.14 + (H - 0.2) / 2, 0); L.add(gl); gdoorMeshes.push(gl);
    bx(M.brass, lw - 0.1, lw - 0.06, H * 0.45 - 0.08, H * 0.45 + 0.08, 0.1);                // the handle
    set.leaves.push({ piv, a: -side * out * 1.75 });   // the angle that swings this leaf out of the house
    for (const m of L.children) m.userData.gdoor = set;
  }
  gdoors.push(set);
}
export function gardenDoorClick(ray) {
  const h = ray.intersectObjects(gdoorMeshes, false)[0]; if (!h || h.distance > 6) return null;
  const set = h.object.userData.gdoor; set.target = set.target ? 0 : 1; return set.target ? 'The garden doors open' : 'The garden doors close';
}
// 7 Dec: through the open garden doors you can step out onto the deck (app.js takes you into the garden)
export const gardenDoorAt = () => gdoors[0] ? { x: gdoors[0].x, z: gdoors[0].z } : null;
export const gardenDoorSet = () => gdoors[0] || null;   // 7 Dec (night): the whole set, for the red glimmer
export function openGardenDoors() { for (const g of gdoors) { g.target = 1; g.t = 1; for (const l of g.leaves) l.piv.rotation.y = l.a; } }
const throughGarden = (x, z, level) => { const g = gdoors[0]; return !!g && level === g.level && g.t > 0.6 && Math.abs(x - g.x) < 0.95 && z < g.z + 0.6; };
export function pastGardenDoor(x, z, level) { const g = gdoors[0]; return throughGarden(x, z, level) && z < g.z - 0.45; }
export function tick(dt) {
  for (const g of gdoors) { if (g.t === g.target) continue; g.t = g.target > g.t ? Math.min(1, g.t + dt * 0.9) : Math.max(0, g.t - dt * 0.9); const e = g.t * g.t * (3 - 2 * g.t); for (const l of g.leaves) l.piv.rotation.y = l.a * e; }
  for (const c of curtainSets) {
    if (c.t === c.target) continue;
    c.t = c.target > c.t ? Math.min(1, c.t + dt * 1.2) : Math.max(0, c.t - dt * 1.2);
    const e = c.t * c.t * (3 - 2 * c.t), u = c.open + (c.shut - c.open) * e, k = 1 + (c.k - 1) * e;
    if (c.axis === 'x') { c.mesh.position.z = u; c.mesh.scale.z = k; } else { c.mesh.position.x = u; c.mesh.scale.x = k; }
  }
}
export let shared = null, xinM = null;   // xinM: the X-In room's own materials (its lights tint them)   // the rooms' materials, for the side galleries (gallery.js)
export const obstacles = [];   // {x0, x1, z0, z1, level}: furniture you walk round
export function hallReady({ scene, hallDoors }) {
  const M = mats(), B = new Bin(), group = new THREE.Group(); group.name = 'Side_Rooms'; shared = M;
  Curtains.sideReady(M.curtain); Doors.paint(M.leaf, M.panel);
  let bedroomCurtain = null;
  doors = hallDoors.filter(d => d.wing);
  const byName = n => doors.find(d => d.name === n);
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'west' : 'east';
    for (const F of FLOORS) {
      const fr = { s, level: F.level, y0: F.y0, h: F.h, zWin: FRONT, zCon: PART_F, front: true, name: `${side}-front-${F.level}` };
      const bk = { s, level: F.level, y0: F.y0, h: F.h, zWin: BACK, zCon: PART_B, front: false, name: `${side}-back-${F.level}` };
      const dFront = byName(F.level === 0 ? `the ${side} wing` : `the ${side} upstairs room`);   // 5 Dec: upstairs, the new door off the gallery
      const dBack = F.level === 0 ? byName(`the room under the ${side} stairs`) : byName(`the ${side} balcony room`);
      if (dFront) fr.hallDoor = { z: dFront.z, w: dFront.w + 0.02, h: dFront.h + 0.02 };
      if (dBack) bk.hallDoor = { z: dBack.z, w: dBack.w + 0.02, h: dBack.h + 0.02 };
      if (s < 0 && F.level === 0) {   // 5 Dec: the west ground floor is the dining room (front) and the kitchen (back), joined by a wide opening
        const con = { w: 4.2, h: 2.95, leaves: false }; Object.assign(fr, { con, name: 'dining' }); Object.assign(bk, { con, name: 'kitchen', noSideWindows: true, sill: 1.18, gardenDoor: true });
        fr.M = bk.M = kitchenMats(M);
      }
      if (s > 0 && F.level === 0) {   // 5 Dec: the east ground floor is the Christmas salon (front) and the library (back)
        const con = { w: 4.2, h: 2.95, leaves: false }; Object.assign(fr, { con, name: 'salon', noSideWindows: true }); Object.assign(bk, { con, name: 'library' });
        fr.M = bk.M = kitchenMats(M);
      }
      if (s > 0 && F.level === 1) {   // 5 Dec: the east back room upstairs is the X-In room (xinroom.js): cream marble, no windows, its own lights
        Object.assign(bk, { name: 'xin', noWindows: true, noSideWindows: true, noLooks: true }); bk.M = xinMats(M); xinM = bk.M;
      }
      if (s > 0 && F.level === 1) {   // 5 Dec: the east front room upstairs is the Think, Feel & Dream room (tfdroom.js): warm cream panels, herringbone oak
        Object.assign(fr, { name: 'tfd' }); fr.M = tfdMats(M); fr.con = bk.con = { w: CON.w, h: CON.h, leaves: false };   // an open arch to the X-In room (no folded leaves over the shelves)
      }
      if (s < 0 && F.level === 1) {   // 5 Dec: the west front room upstairs is the travel room (travel.js), its own room: no opening to the bedroom
        const shut = { w: 0, h: 0, leaves: false }; Object.assign(fr, { name: 'travel', noWindows: true, con: shut }); bk.con = shut; fr.M = travelMats(M);
      }
      if (s < 0 && F.level === 1) {   // 5 Dec: the west back room upstairs is the white bedroom (bedroom.js): white walls, white sheer curtains
        Object.assign(bk, { name: 'bedroom', ownCurtains: true }); bk.M = whiteMats(M); bedroomCurtain = bk.M.curtain;
      }
      for (const r of [fr, bk]) {   // each room its own wall and floor material, so each can get its own wallpaper and floor (looks.js)
        const base = r.M || M; r.M = { ...base, wall: base.wall.clone(), floor: base.floor.clone() };
        buildRoom(B, r.M, r); rooms.push(r); if (r.name === 'xin') xinM = r.M;
        if (!r.noLooks) Looks.register(r.name, roomLabel(r), { walls: [{ mat: r.M.wall, sx: 2.2, sy: 2.2 }], floors: [{ mat: r.M.floor, sx: 1.08, sy: 3.2 }] });
      }
    }
    // the snowy night outside the windows: one picture behind each outer wall, front and back
    const H = 16, view = (w, x, z, ry) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, H), w > 20 ? M.viewWide : M.view); p.position.set(x, 1.2 - H * 0.38 + H / 2, z); /* horizon at about garden level */ p.rotation.y = ry; group.add(p); };
    view(18, s * MID, FRONT + 6, Math.PI);
    view(18, s * MID, BACK - 6, 0);
    { const d = new THREE.Mesh(new THREE.PlaneGeometry(OUT - IN + 1.2, 2.4), Deck.deckMat((OUT - IN + 1.2) / 2.2, 2.4 / 2.2)); d.rotation.x = -Math.PI / 2; d.position.set(s * MID, -0.04, BACK - T - 1.2); group.add(d);
      const sn = new THREE.Mesh(new THREE.PlaneGeometry(22, 4.2), new THREE.MeshBasicMaterial({ color: 0x7a84a4, fog: false })); sn.rotation.x = -Math.PI / 2; sn.position.set(s * MID, -0.08, BACK - T - 2.4 - 2.1); group.add(sn); }   // 7 Dec: the dark wood deck outside the back windows (no railing: you step straight out), then snow
    view(34, s * (OUT + 6), (FRONT + BACK) / 2, -s * Math.PI / 2);
  }
  if (bedroomCurtain) bedroomCurtain.userData.sheer = true;   // 5 Dec (night): the white bedroom keeps its white sheer curtains; the colour in the remote is for the other rooms
  B.build(group); conLeaves.forEach(L => group.add(L)); loose.forEach(m => group.add(m));
  scene.add(group);
  return group;
}

// ---------------------------------------------------------------- walking
function roomAt(x, z, level) {
  const ax = Math.abs(x);
  if (ax < inOf(level, isFront(z))) return null;
  return rooms.find(r => r.level === level && Math.sign(x) === r.s && (r.front ? z > (PART_F + PART_B) / 2 : z <= (PART_F + PART_B) / 2)) || null;
}
// null: not ours (the hall decides) · true/false: may stand here
let planning = false;   // 5 Dec (night): "Go here" plans through closed doors (they open as you come up to them)
export function planWith(fn) { planning = true; try { return fn(); } finally { planning = false; } }
export function allows(x, z, level, skipObs = false) {
  if (!rooms.length) return null;
  const ax = Math.abs(x), s = Math.sign(x), IN_ = inOf(level, isFront(z)), MID = conMid(level);
  if (ax <= IN_ - 0.7) return null;
  if (ax < IN_ + 0.45) {   // the hall doorways
    for (const d of doors) if (d.level === level && Math.sign(d.x) === s && (planning || d.open >= 0.6) && Math.abs(z - d.z) < d.w / 2 - 0.3) return true;
    return ax <= IN_ - 0.5 ? null : false;
  }
  if (ax > OUT - 0.3) return false;
  if (throughGarden(x, z, level)) return z > gdoors[0].z - 0.9;
  if (!skipObs) for (const o of obstacles) if (o.level === level && x > o.x0 - 0.25 && x < o.x1 + 0.25 && z > o.z0 - 0.25 && z < o.z1 + 0.25) return false;
  if (z < PART_F + 0.3 && z > PART_B - 0.3) { const r = rooms.find(q => q.level === level && q.s === s && q.front); return Math.abs(ax - MID) < ((r && r.con) || CON).w / 2 - 0.3; }   // through the doorway
  const r = roomAt(x, z, level); if (!r) return false;
  const lo = Math.min(r.zWin, r.zCon) + 0.3, hi = Math.max(r.zWin, r.zCon) - 0.3;
  return z > lo && z < hi;
}
// 7 Dec: where a moved chair may stand: on the room's floor, clear of the walls and the fixed furniture
export function roomFloor(x, z) { return allows(x, z, 0, true) === true; }   // 9 Dec (later): the plaid may lie on a sofa too
export function chairFloor(x, z) { return allows(x, z, 0, true) === true && !obstacles.some(o => o.level === 0 && x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1); }
export function planData() { return rooms.map(r => ({ name: r.name, level: r.level, label: roomLabel(r), ...r.plan })); }   // 6 Dec: room outlines and openings for the floor plans
export function matsOf(name) { const r = rooms.find(q => q.name === name); return r ? r.M : null; }   // 5 Dec: a room's own wall and floor (the salon's lights dim them)
export function inside(x, z, level = 0) { return rooms.length > 0 && Math.abs(x) > inOf(level, isFront(z)); }
// doors from the hall open by themselves as you come up to them
export function autoOpen(px, pz, level) {
  for (const d of doors) {   // 5 Dec: once per approach, so a door you close stays closed
    const near = d.level === level && Math.abs(px - d.x) < 1.5 && Math.abs(pz - d.z) < d.w / 2;
    if (!near) { if (Math.hypot(px - d.x, pz - d.z) > 3) d.autoLatch = false; continue; }
    if (!d.autoLatch && !d.target) d.target = 1;
    d.autoLatch = true;
  }
}
export const JUMPS = {
  'The dining room': [-11.2, 0.4, -1.5708, 0],
  'The kitchen': [-11.0, -4.0, -1.9, 0],
  'The Christmas salon': [11.2, 0.4, 1.5708, 0],
  'The library': [11.0, -4.0, 1.9, 0],
  'The white bedroom': [-11.9, -8.8, -2.6, 1],   // 7 Dec (night): facing in towards the Sleep Closet on the left
  'The X-In room': [11.8, -9.0, 1.5708, 1],
  'The Think, Feel & Dream room': [11.7, 0.38, 1.5708, 1],
  'The travel room': [-11.7, 0.38, -1.5708, 1]
};
