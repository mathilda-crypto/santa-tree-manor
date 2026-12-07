// The two side houses from the inside (5 Dec): you can open the front door (or the balcony doors) and walk in.
// Empty rooms for now, in the manor's style: cream plaster walls with panel mouldings, pale oak floor boards, a white
// ceiling with a cornice, and the windows looking out at the snowy night.
import * as THREE from 'three';
import * as Looks from './looks.js';

function tex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
let rs = 5; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
export function build(garden, wings) {
  const boards = tex(512, 512, (g, w, h) => {
    for (let i = 0; i < 6; i++) { const b = 200 + Math.floor(rnd() * 22); g.fillStyle = `rgb(${b},${b - 18},${b - 40})`; g.fillRect(i * w / 6, 0, w / 6, h);
      for (let k = 0; k < 30; k++) { g.strokeStyle = `rgba(110,80,50,${0.05 + rnd() * 0.08})`; g.beginPath(); const x = i * w / 6 + rnd() * w / 6; g.moveTo(x, 0); g.lineTo(x + (rnd() - 0.5) * 6, h); g.stroke(); }
      g.fillStyle = 'rgba(80,60,40,.45)'; g.fillRect(i * w / 6, 0, 2, h); g.fillRect(i * w / 6, rnd() * h, w / 6, 2); }
  });
  const night = tex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1433'); gr.addColorStop(0.62, '#24396b'); gr.addColorStop(0.63, '#9fb2d6'); gr.addColorStop(1, '#dfe7f6'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + rnd() * 0.6})`; g.fillRect(rnd() * w, rnd() * h * 0.55, 1.5, 1.5); }
    for (let i = 0; i < 7; i++) { const x = rnd() * w, th = 50 + rnd() * 70, by = h * 0.66; g.fillStyle = '#1b3328'; g.beginPath(); g.moveTo(x, by - th); g.lineTo(x + th * 0.3, by); g.lineTo(x - th * 0.3, by); g.fill(); }
  });
  const L = (color, emissive, extra = {}) => new THREE.MeshLambertMaterial({ color, emissive, ...extra });
  const M = { wall: L(0xd9d0bd, 0x7a7262), trim: L(0xe8e2d4, 0x8a8576), floor: L(0xd2c6b0, 0x6e6250, { map: boards }), ceil: L(0xe6e0d2, 0x8e8a7e),
    glass: new THREE.MeshBasicMaterial({ map: night }), frame: L(0xf0ece2, 0x9a978f) };
  for (const W of wings) {
    const { cx, s, w, d, h, PLW, T } = W, g = new THREE.Group(); g.name = 'Cottage'; garden.add(g);
    const Mw = M.wall.clone(), Mf = M.floor.clone();   // this house's own wall and floor, for the wallpapers and floors in the remote
    const x0 = cx - w / 2 + T, x1 = cx + w / 2 - T, z0 = -d + T, z1 = -T, top = h - 0.12;
    const add = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };
    const fl = new THREE.PlaneGeometry(x1 - x0, z1 - z0); fl.rotateX(-Math.PI / 2); { const u = fl.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * (x1 - x0), u.getY(i) * (z1 - z0)); }
    boards.repeat.set(1 / 1.1, 1 / 3.2);
    add(fl, Mf, (x0 + x1) / 2, PLW + 0.005, (z0 + z1) / 2);
    const ce = new THREE.PlaneGeometry(x1 - x0, z1 - z0); ce.rotateX(Math.PI / 2); add(ce, M.ceil, (x0 + x1) / 2, top, (z0 + z1) / 2);
    // the walls' inside faces, with gaps where the doorways are (walls: [axis, at, lo, hi, inward, gaps])
    const xo = cx + s * w / 2 - s * T, xi = cx - s * w / 2 + s * T;
    const walls = [['z', z1, x0, x1, -1, [[cx - 0.75, cx + 0.75, PLW + 3.3]]], ['z', z0, x0, x1, 1, []],
      ['x', xo, z0, z1, -s, [[-d / 2 - 1.24, -d / 2 + 1.24, PLW + 3.2]]], ['x', xi, z0, z1, s, []]];
    for (const [ax, at, lo, hi, inw, gaps] of walls) {
      const piece = (a, b, y0, y1, m = Mw, off = 0.002, dep = 0) => {
        if (b - a < 0.01 || y1 - y0 < 0.01) return;
        const geo = dep ? new THREE.BoxGeometry(ax === 'z' ? b - a : dep, y1 - y0, ax === 'z' ? dep : b - a) : new THREE.PlaneGeometry(b - a, y1 - y0);
        if (!dep) { const u = geo.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, a + u.getX(i) * (b - a), y0 + u.getY(i) * (y1 - y0)); }   // uvs in metres
        const ry = dep ? 0 : ax === 'z' ? (inw > 0 ? 0 : Math.PI) : (inw > 0 ? Math.PI / 2 : -Math.PI / 2);
        const pos = at + inw * (off + dep / 2);
        add(geo, m, ax === 'z' ? (a + b) / 2 : pos, (y0 + y1) / 2, ax === 'z' ? pos : (a + b) / 2, ry);
      };
      let u = lo;
      for (const [a, b, gt] of gaps) { piece(u, a, PLW, top); piece(a, b, gt, top); u = b; }
      piece(u, hi, PLW, top);
      // skirting, dado and cornice, broken at the doorways
      let v = lo; const runs = [];
      for (const [a, b] of gaps) { runs.push([v, a - 0.12]); v = b + 0.12; } runs.push([v, hi]);
      for (const [a, b] of runs) { piece(a, b, PLW, PLW + 0.18, M.trim, 0, 0.03); piece(a, b, PLW + 0.95, PLW + 0.99, M.trim, 0, 0.025); }
      piece(lo, hi, top - 0.2, top, M.trim, 0, 0.09);
      // architraves round the doorways
      for (const [a, b, gt] of gaps) { piece(a - 0.14, a, PLW, gt + 0.14, M.trim, 0, 0.04); piece(b, b + 0.14, PLW, gt + 0.14, M.trim, 0, 0.04); piece(a - 0.14, b + 0.14, gt, gt + 0.14, M.trim, 0, 0.04); }
    }
    // the front windows seen from inside (the walls are solid; these show the night outside)
    for (const dx of [-4.6, -2.4, 2.4, 4.6]) {
      const x = cx + dx, y0 = 1.25, wh = 2.35, ww = 1.25;
      const gl = new THREE.PlaneGeometry(ww, wh); gl.rotateY(Math.PI); add(gl, M.glass, x, y0 + wh / 2, z1 - 0.01);
      for (const k of [-0.5, 0, 0.5]) add(new THREE.BoxGeometry(0.06, wh, 0.05), M.frame, x + k * (ww - 0.06), y0 + wh / 2, z1 - 0.03);
      for (const k of [0, 1 / 3, 2 / 3, 1]) add(new THREE.BoxGeometry(ww, 0.06, 0.05), M.frame, x, y0 + k * wh, z1 - 0.03);
      add(new THREE.BoxGeometry(ww + 0.3, 0.05, 0.25), M.trim, x, y0 - 0.03, z1 - 0.12);
      for (const k of [-1, 1]) add(new THREE.BoxGeometry(0.12, wh + 0.2, 0.04), M.trim, x + k * (ww / 2 + 0.06), y0 + wh / 2, z1 - 0.02);
      add(new THREE.BoxGeometry(ww + 0.36, 0.12, 0.04), M.trim, x, y0 + wh + 0.06, z1 - 0.02);
    }
    // 5 Dec: the deeper west house has windows in its back wall too
    if (s < 0) for (const dx of [-1.6, 2.4, 4.6]) {   // 7 Dec (evening): none behind the climbing wall any more (its sill came through), the next one moved clear of it
      const x = cx + dx, y0 = 1.25, wh = 2.35, ww = 1.25, zb = z0 + 0.06;
      add(new THREE.PlaneGeometry(ww, wh), M.glass, x, y0 + wh / 2, zb);
      for (const k of [-0.5, 0, 0.5]) add(new THREE.BoxGeometry(0.06, wh, 0.05), M.frame, x + k * (ww - 0.06), y0 + wh / 2, zb + 0.02);
      for (const k of [0, 1 / 3, 2 / 3, 1]) add(new THREE.BoxGeometry(ww, 0.06, 0.05), M.frame, x, y0 + k * wh, zb + 0.02);
      add(new THREE.BoxGeometry(ww + 0.3, 0.05, 0.25), M.trim, x, y0 - 0.03, zb + 0.1);
      for (const k of [-1, 1]) add(new THREE.BoxGeometry(0.12, wh + 0.2, 0.04), M.trim, x + k * (ww / 2 + 0.06), y0 + wh / 2, zb + 0.03);
      add(new THREE.BoxGeometry(ww + 0.36, 0.12, 0.04), M.trim, x, y0 + wh + 0.06, zb + 0.03);
    }
    // a ceiling rose
    Looks.register(s < 0 ? 'cottage-west' : 'cottage-east', `The ${s < 0 ? 'west' : 'east'} side house`, { walls: [{ mat: Mw, sx: 1, sy: 1 }], floors: [{ mat: Mf, sx: 1, sy: 1 }] });
    const rose = new THREE.CylinderGeometry(0.4, 0.46, 0.05, 36); add(rose, M.trim, (x0 + x1) / 2, top - 0.025, (z0 + z1) / 2);
  }
}
