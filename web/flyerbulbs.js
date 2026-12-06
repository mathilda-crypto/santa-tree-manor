// 6 Dec: a little brass stand with a bare yellow bulb wherever a fact flyer drifts in, so the flyers can be found. The bulb
// gives real yellow light (a point light, on when you are near), and a click on it brings its flyer back.
import * as THREE from 'three';
const bulbs = [], hits = [];
let brass = null, glass = null, glowTex = null;
function mats() {
  if (brass) return;
  brass = new THREE.MeshStandardMaterial({ color: 0xc9a050, metalness: 0.85, roughness: 0.32, emissive: 0x2a1c06 });
  glass = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.75, 0.35) });   // over 1: the bloom makes it glow
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,214,80,0.85)'); r.addColorStop(0.35, 'rgba(255,190,40,0.3)'); r.addColorStop(1, 'rgba(255,170,20,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  glowTex = new THREE.CanvasTexture(c); glowTex.colorSpace = THREE.SRGBColorSpace;
}
const pear = [[0, -0.075], [0.012, -0.074], [0.016, -0.06], [0.026, -0.035], [0.05, 0], [0.06, 0.03], [0.055, 0.06], [0.035, 0.08], [0, 0.088]].map(([r, y]) => new THREE.Vector2(r, y));
// scene: where it stands; where: 'boutique' / 'aquarium' (for the light); level: the hall's floor (or null); open: shows the flyer
export function add(scene, { x, z, y0 = 0, where, level = null, open, obstacles = null, pooled = false }) {
  mats();
  const g = new THREE.Group(); g.position.set(x, y0, z); scene.add(g);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.025, 20), brass); base.position.y = 0.0125;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 1.32, 8), brass); post.position.y = 0.67;
  const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.02, 0.06, 12), brass); sock.position.y = 1.36;
  const bulb = new THREE.Mesh(new THREE.LatheGeometry(pear, 16), glass); bulb.position.y = 1.465;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); glow.position.y = 1.465; glow.scale.setScalar(0.55);
  const light = pooled ? null : new THREE.PointLight(0xffc63a, 0, 4.2, 2); if (light) light.position.y = 1.47;   // 6 Dec (evening): the many garden bulbs share two lights (pool), so the garden stays fast
  const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.7, 8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.85;
  g.add(base, post, sock, bulb, glow, hit); if (light) g.add(light);
  if (obstacles) obstacles.push({ x0: x - 0.16, x1: x + 0.16, z0: z - 0.16, z1: z + 0.16, level: level ?? 0 });
  const b = { g, light, where, level, x, z, open, scene }; hit.userData.flyerBulb = b; bulbs.push(b); hits.push(hit);
  return g;
}
// lights on within 9 m, so only the near bulbs cost anything
const pool = [];
export function tick(active, p, level) {
  for (const b of bulbs) { if (!b.light) continue; const on = active === b.where && p && (b.level == null || b.level === level) && Math.hypot(p.x - b.x, p.z - b.z) < 9; b.light.intensity = on ? 2.4 : 0; }
  const pb = p ? bulbs.filter(b => !b.light && b.where === active).map(b => [Math.hypot(p.x - b.x, p.z - b.z), b]).filter(a => a[0] < 12).sort((a, c) => a[0] - c[0]) : [];
  if (!pool.length && bulbs.some(b => !b.light)) { const sc = bulbs.find(b => !b.light).scene; for (let i = 0; i < 2; i++) { const l = new THREE.PointLight(0xffc63a, 0, 4.2, 2); sc.add(l); pool.push(l); } }
  pool.forEach((l, i) => { const e = pb[i]; if (e) { l.position.set(e[1].x, e[1].g.position.y + 1.47, e[1].z); l.intensity = 2.4; } else l.intensity = 0; });
}
export function handleClick(ray, active) {
  const h = ray.intersectObjects(hits.filter(m => m.userData.flyerBulb.where === active), false)[0];
  if (!h || h.distance > 9) return null;
  h.object.userData.flyerBulb.open(); return 'A fact for you';
}
