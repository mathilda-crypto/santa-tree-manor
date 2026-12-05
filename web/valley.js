// The valley beyond the forest (5 Dec), seen when you fly the helicopter: after Mathilda's porch picture from The Santa
// Tree 2 — snowy spruce forest falling away from the manor, a river with a lit bridge, a city of warm windows and street
// lights with two tall towers and a TV mast, villages in the woods, and a ring of snow-capped mountains on the horizon.
// Everything is made in code from a few shapes repeated thousands of times, so it is light to download.
import * as THREE from 'three';
let group = null;
const RIVER_X = 430, CITY = { x0: 490, x1: 1350, z0: -650, z1: 650 };
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export function build(scene, { pad, clear }) {
  group = new THREE.Group(); group.name = 'Valley'; group.visible = false; scene.add(group);
  let s = 31; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  // the ground beyond the garden
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.MeshLambertMaterial({ color: 0xc9d3e6, emissive: 0x1c2234 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.06; group.add(ground);
  // the forest: snowy spruces everywhere except the river and the city (and the garden itself)
  const cone = new THREE.ConeGeometry(0.5, 1, 7); cone.translate(0, 0.5, 0);
  const N = 4200, trees = new THREE.InstancedMesh(cone, new THREE.MeshLambertMaterial({ color: 0x1c3328, emissive: 0x0a1410 }), N);
  const snowCap = new THREE.InstancedMesh(cone, new THREE.MeshLambertMaterial({ color: 0xe6ecf8, emissive: 0x303848 }), N);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  let n = 0;
  while (n < N) {
    const a = rnd() * Math.PI * 2, r = 80 + Math.sqrt(rnd()) * 1900, x = Math.sin(a) * r, z = -6 + Math.cos(a) * r;
    if (x > RIVER_X - 40 && x < CITY.x1 + 60 && z > CITY.z0 - 120 && z < CITY.z1 + 120) continue;   // the river bank and the city
    if (Math.abs(x - RIVER_X) < 50) continue;
    if (Math.hypot(x - pad.x, z - pad.z) < 30) continue;
    if (clear && clear(x, z)) continue;   // 5 Dec (evening): the road to the city
    const h = 8 + rnd() * 10;
    M.compose(new THREE.Vector3(x, 0, z), Q.setFromAxisAngle(up, rnd() * 6), new THREE.Vector3(h * 0.42, h, h * 0.42)); trees.setMatrixAt(n, M);
    M.compose(new THREE.Vector3(x, h * 0.45, z), Q, new THREE.Vector3(h * 0.3, h * 0.56, h * 0.3)); snowCap.setMatrixAt(n, M); n++;
  }
  group.add(trees, snowCap);
  // the river, running north to south below the forest, and the bridge into the city
  const river = new THREE.Mesh(new THREE.PlaneGeometry(80, 6000), new THREE.MeshLambertMaterial({ color: 0x0b1733, emissive: 0x060d20 }));
  river.rotation.x = -Math.PI / 2; river.position.set(RIVER_X, 0.02, 0); group.add(river);
  const deckM = new THREE.MeshLambertMaterial({ color: 0x3a3f4c, emissive: 0x141720 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(120, 1.6, 14), deckM); deck.position.set(RIVER_X, 9, 0); group.add(deck);
  for (const dx of [-30, 0, 30]) { const p = new THREE.Mesh(new THREE.BoxGeometry(4, 9, 10), deckM); p.position.set(RIVER_X + dx, 4.5, 0); group.add(p); }
  // the city: blocks of houses and offices with lit windows, two tall towers in the middle
  const win = canvas(128, 256, (g, w, h) => {   // 8 x 16 windows; about half of them lit
    g.fillStyle = '#20232d'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 16; r++) for (let c = 0; c < 8; c++) { const v = rnd(); g.fillStyle = v < 0.5 ? `rgb(${230 + rnd() * 25 | 0},${170 + rnd() * 50 | 0},${90 + rnd() * 50 | 0})` : v < 0.62 ? '#9fb8e0' : '#11141b'; g.fillRect(c * 16 + 4, r * 16 + 4, 8, 9); }
  });
  win.wrapS = win.wrapT = THREE.RepeatWrapping;
  const roof = new THREE.MeshLambertMaterial({ color: 0xdfe6f2, emissive: 0x2a3040 });   // snow on the roofs
  const classes = [[12, 3000], [24, 1100], [45, 320], [80, 60]];   // height, how many
  const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, 0.5, 0);
  for (const [H, count] of classes) {
    const wm = new THREE.MeshBasicMaterial({ map: win.clone(), color: new THREE.Color(1.15, 1.05, 0.95) }); wm.map.needsUpdate = true; wm.map.repeat.set(20 / 32, H / 51);
    const im = new THREE.InstancedMesh(box, [wm, wm, roof, roof, wm, wm], count);
    for (let i = 0; i < count; i++) {
      const centre = H > 40;   // the tall ones stand near the middle
      const cx = (CITY.x0 + CITY.x1) / 2, cz = (CITY.z0 + CITY.z1) / 2;
      let x, z;
      do { x = centre ? cx + (rnd() - 0.5) * 420 : CITY.x0 + rnd() * (CITY.x1 - CITY.x0); z = centre ? cz + (rnd() - 0.5) * 420 : CITY.z0 + rnd() * (CITY.z1 - CITY.z0); }
      while ((x % 60 + 60) % 60 < 14 || (z % 60 + 60) % 60 < 14);   // keep the streets free
      const w = 12 + rnd() * 14, d = 12 + rnd() * 14, h = H * (0.7 + rnd() * 0.6);
      M.compose(new THREE.Vector3(x, 0, z), Q.setFromAxisAngle(up, 0), new THREE.Vector3(w, h, d)); im.setMatrixAt(i, M); mark(x, z, w, d, h);
    }
    group.add(im);
  }
  for (const [x, z, h] of [[905, -30, 150], [955, 25, 132]]) {   // the two landmark towers
    mark(x, z, 26, 26, h);
    const wm = new THREE.MeshBasicMaterial({ map: win.clone(), color: new THREE.Color(1.2, 1.1, 1.0) }); wm.map.needsUpdate = true; wm.map.repeat.set(26 / 32, h / 51);
    const t = new THREE.Mesh(box, [wm, wm, roof, roof, wm, wm]); t.scale.set(26, h, 26); t.position.set(x, 0, z); group.add(t);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.3, 0.2) })); beacon.position.set(x, h + 2, z); group.add(beacon);
  }
  { // the TV mast on the hill to the north
    const hill = new THREE.Mesh(new THREE.ConeGeometry(260, 90, 24), new THREE.MeshLambertMaterial({ color: 0xc9d3e6, emissive: 0x1c2234 })); hill.position.set(700, 45, -1000); group.add(hill);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 4, 220, 8), new THREE.MeshLambertMaterial({ color: 0x8a8f9c, emissive: 0x20232c })); mast.position.set(700, 90 + 110, -1000); group.add(mast);
    for (const y of [150, 230, 310]) { const l = new THREE.Mesh(new THREE.SphereGeometry(2, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.2, 0.1) })); l.position.set(700, y, -1000); group.add(l); }
  }
  // street lights along every street, lights on the bridge, villages in the woods
  const pts = [];
  for (let x = CITY.x0; x <= CITY.x1; x += 60) for (let z = CITY.z0; z <= CITY.z1; z += 22) pts.push(x + 4 + (rnd() - 0.5), 6, z);
  for (let z = CITY.z0; z <= CITY.z1; z += 60) for (let x = CITY.x0; x <= CITY.x1; x += 22) pts.push(x, 6, z + 4);
  const bridgePts = []; for (let x = RIVER_X - 60; x <= RIVER_X + 60; x += 8) for (const z of [-7, 7]) bridgePts.push(x, 12.5, z);   // (5 Dec evening: small, as you drive past them)
  for (let v = 0; v < 26; v++) { const a = rnd() * 6.28, r = 300 + rnd() * 1500, vx = Math.sin(a) * r, vz = Math.cos(a) * r; if (vx > RIVER_X - 60 && vx < CITY.x1 + 80 && Math.abs(vz) < 800) continue;
    for (let k = 0; k < 14; k++) pts.push(vx + (rnd() - 0.5) * 70, 3, vz + (rnd() - 0.5) * 70); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const glow = canvas(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,230,170,1)'); gr.addColorStop(0.3, 'rgba(255,190,100,.8)'); gr.addColorStop(1, 'rgba(255,160,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
  group.add(new THREE.Points(pg, new THREE.PointsMaterial({ map: glow, size: 9, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.6, 1.3, 1.0) })));
  { const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bridgePts, 3)); group.add(new THREE.Points(bg, new THREE.PointsMaterial({ map: glow, size: 2.4, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.6, 1.3, 1.0) }))); }
  // the light of the bridge and the city lying on the river
  const ref = []; for (let i = 0; i < 400; i++) ref.push(RIVER_X + (rnd() - 0.5) * 70, 0.3, (rnd() - 0.5) * 900);
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(ref, 3));
  group.add(new THREE.Points(rg, new THREE.PointsMaterial({ map: glow, size: 6, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.2, 1.0, 0.8) })));
  // the mountains: a ring of ridges with snow above the tree line, highest behind the city
  { const seg = 360, pos = [], col = [], idx = [], snow = new THREE.Color(0xeef2fa), rock = new THREE.Color(0x2b3448);
    for (let i = 0; i <= seg; i++) {
      const a = i / seg * Math.PI * 2, east = Math.max(0, Math.cos(a - Math.PI / 2));   // a = angle from +z; east is x+
      const h = 280 + 380 * east + 160 * Math.sin(a * 7 + 1) * Math.sin(a * 13) + 90 * Math.sin(a * 29);
      const ring = [[2600, 0], [3000, h * 0.55], [3250, h], [3600, h * 0.35], [3900, 0]];
      ring.forEach(([r, y]) => { pos.push(Math.sin(a) * r, y, -6 + Math.cos(a) * r); const c = y > h * 0.5 ? snow : rock.clone().lerp(snow, y / (h * 0.5) * 0.35); col.push(c.r, c.g, c.b); });
    }
    for (let i = 0; i < seg; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k, b = (i + 1) * 5 + k; idx.push(a, b, b + 1, a, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    group.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x161a26, side: THREE.DoubleSide }))); }
  return group;
}
export function setVisible(v) { if (group) group.visible = v; }
// 5 Dec: how high things stand at (x, z), so the helicopter always flies over them: the city's buildings (a 20 m grid of
// the tallest roof in each cell), the hill with the TV mast, and the forest everywhere else
const tops = new Map(), CELL = 20;
function mark(x, z, w, d, h) { for (let a = Math.floor((x - w / 2) / CELL); a <= Math.floor((x + w / 2) / CELL); a++) for (let b = Math.floor((z - d / 2) / CELL); b <= Math.floor((z + d / 2) / CELL); b++) { const k = a + ',' + b; tops.set(k, Math.max(tops.get(k) || 0, h)); } }
export function heightAt(x, z) {
  let h = tops.get(Math.floor(x / CELL) + ',' + Math.floor(z / CELL)) || 0;
  const r = Math.hypot(x - 700, z + 1000); if (r < 260) h = Math.max(h, 90 * (1 - r / 260)); if (r < 12) h = Math.max(h, 312);
  const inCity = x > CITY.x0 - 20 && x < CITY.x1 + 20 && z > CITY.z0 - 20 && z < CITY.z1 + 20, onRiver = Math.abs(x - RIVER_X) < 45;
  if (!inCity && !onRiver) h = Math.max(h, 22);   // the forest
  if (onRiver && Math.abs(z) < 12) h = Math.max(h, 10);   // the bridge
  return h;
}
export const RIVER = RIVER_X;
