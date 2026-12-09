// 9 Dec: a basketball hoop in the snow between the main house and the gym & spa house (Mathilda): a black steel pole close
// to the main house's west wall, its backboard turned towards the gap, so you can still walk between the houses under it.
// Only the pole is in the way. Built here in code (no download).
import * as THREE from 'three';
export const AT = { x: -15.45, z: 1.0 };   // 9 Dec (later): Mathilda: in front of the houses, in the middle of the gap, the board facing the garden
export function build({ scene, colliders, env }) {
  const G = new THREE.Group(); G.name = 'Basketball_Hoop'; G.position.set(AT.x, 0, AT.z); G.rotation.y = 0; scene.add(G);   // local +z faces the garden
  const steel = new THREE.MeshStandardMaterial({ color: 0x1c1d21, metalness: 0.6, roughness: 0.4, envMap: env || null });
  const white = new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.35, envMap: env || null, emissive: 0x2a2a28 });
  const red = new THREE.MeshBasicMaterial({ color: 0xc8322c });
  const orange = new THREE.MeshStandardMaterial({ color: 0xff6a1a, roughness: 0.4, metalness: 0.3, emissive: 0x3a1204 });
  const snow = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x9aa4b4 });
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); G.add(o); return o; };
  add(new THREE.CylinderGeometry(0.06, 0.07, 3.35, 16), steel, 0, 1.675, 0);
  add(new THREE.BoxGeometry(0.36, 0.03, 0.36), steel, 0, 0.015, 0);
  add(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 16), steel, 0, 3.37, 0);
  const arm = add(new THREE.BoxGeometry(0.06, 0.06, 0.62), steel, 0, 3.12, 0.31); arm.rotation.x = 0;
  const brace = add(new THREE.BoxGeometry(0.04, 0.04, 0.72), steel, 0, 2.86, 0.3); brace.rotation.x = -0.62;
  // the backboard: white, a red square over the rim, snow on top
  const bz = 0.62; add(new THREE.BoxGeometry(1.8, 1.05, 0.04), white, 0, 3.15, bz);
  const sq = (w, h, x, y) => add(new THREE.PlaneGeometry(w, h), red, x, y, bz + 0.021);
  sq(1.8, 0.04, 0, 3.655); sq(1.8, 0.04, 0, 2.645); sq(0.04, 1.05, -0.88, 3.15); sq(0.04, 1.05, 0.88, 3.15);
  sq(0.59, 0.035, 0, 3.27); sq(0.59, 0.035, 0, 2.86); sq(0.035, 0.45, -0.28, 3.065); sq(0.035, 0.45, 0.28, 3.065);
  add(new THREE.BoxGeometry(1.84, 0.05, 0.1), snow, 0, 3.695, bz);
  // 9 Dec (later): "Santa Bulls" big in red across the top of the board
  { const c = document.createElement('canvas'); c.width = 1024; c.height = 192; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 150px "Arial Black", Impact, system-ui, sans-serif'; g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = '#ffffff'; g.strokeText('SANTA BULLS', 512, 100); g.fillStyle = '#c8202a'; g.fillText('SANTA BULLS', 512, 100);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const w = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.32), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); w.position.set(0, 3.46, bz + 0.024); G.add(w); }
  // and Christmas on the pole: a spiral of greenery with little lights, red and gold baubles and a red bow
  { const green = new THREE.MeshLambertMaterial({ color: 0x2f5a34, emissive: 0x0e2412 }), light = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.8) });
    const redB = new THREE.MeshStandardMaterial({ color: 0xc0202c, roughness: 0.3, metalness: 0.4, emissive: 0x3a0408 }), goldB = new THREE.MeshStandardMaterial({ color: 0xd8b04a, roughness: 0.3, metalness: 0.7, emissive: 0x3a2a08 });
    const leaf = new THREE.IcosahedronGeometry(0.05, 0), dot = new THREE.SphereGeometry(0.014, 6, 4), ball = new THREE.SphereGeometry(0.045, 12, 8);
    for (let i = 0; i < 70; i++) { const k = i / 70, y = 0.35 + k * 2.6, a = k * Math.PI * 2 * 4.5, r = 0.085;
      const l = new THREE.Mesh(leaf, green); l.position.set(Math.cos(a) * r, y, Math.sin(a) * r); l.rotation.set(i, i * 2, 0); l.scale.set(1.2, 0.8, 1); G.add(l);
      if (i % 3 === 0) { const d = new THREE.Mesh(dot, light); d.position.set(Math.cos(a + 0.4) * (r + 0.035), y + 0.02, Math.sin(a + 0.4) * (r + 0.035)); G.add(d); }
      if (i % 9 === 4) { const b = new THREE.Mesh(ball, i % 18 === 4 ? redB : goldB); b.position.set(Math.cos(a) * (r + 0.05), y - 0.06, Math.sin(a) * (r + 0.05)); G.add(b); } }
    const bow = new THREE.MeshLambertMaterial({ color: 0xc0202c, emissive: 0x400408 });   // a bow at the top, facing the garden
    for (const s of [-1, 1]) { const loop = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 8, 16), bow); loop.position.set(s * 0.075, 2.95, 0.09); loop.rotation.y = s * 0.4; loop.scale.y = 0.7; G.add(loop);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.012), bow); tail.position.set(s * 0.04, 2.83, 0.09); tail.rotation.z = s * 0.35; G.add(tail); }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), bow); knot.position.set(0, 2.95, 0.1); G.add(knot); }
  // the rim and its net
  add(new THREE.BoxGeometry(0.16, 0.03, 0.12), orange, 0, 3.05, bz + 0.08);
  const rim = add(new THREE.TorusGeometry(0.23, 0.011, 10, 40), orange, 0, 3.05, bz + 0.37); rim.rotation.x = Math.PI / 2;
  const pts = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, b = (i + 0.5) / 12 * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * 0.23, 0, Math.sin(a) * 0.23), new THREE.Vector3(Math.cos(b) * 0.15, -0.4, Math.sin(b) * 0.15));
    pts.push(new THREE.Vector3(Math.cos(a + 0.52) * 0.23, 0, Math.sin(a + 0.52) * 0.23), new THREE.Vector3(Math.cos(b) * 0.15, -0.4, Math.sin(b) * 0.15)); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, n = (i + 1) / 12 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * 0.17, -0.3, Math.sin(a) * 0.17), new THREE.Vector3(Math.cos(n) * 0.17, -0.3, Math.sin(n) * 0.17)); }
  const net = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xf2f2ee })); net.position.set(0, 3.04, bz + 0.37); G.add(net);
  // a ball lying in the snow by the pole
  const bt = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#d8661f'; g.fillRect(0, 0, 128, 64); g.strokeStyle = '#2a160a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 32); g.lineTo(128, 32); g.moveTo(32, 0); g.lineTo(32, 64); g.moveTo(96, 0); g.lineTo(96, 64); g.stroke(); g.beginPath(); g.ellipse(64, 32, 22, 32, 0, 0, 7); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const ball = add(new THREE.SphereGeometry(0.12, 24, 16), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.7, emissive: 0x2a1204 }), 0.35, 0.1, -0.15); ball.rotation.set(0.4, 0.8, 0.2);
  if (colliders) colliders.push({ x: AT.x, z: AT.z, r: 0.14 });   // only the pole; the backboard is high above your head
  return G;
}
