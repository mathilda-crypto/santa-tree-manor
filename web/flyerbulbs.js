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
export function add(scene, { x, z, y0 = 0, where, level = null, open, obstacles = null, pooled = true, size = 1, cord = 0 }) {   // 7 Dec (night): size (bigger), cord (hangs upside down from a thin brass cord this long)   // 6 Dec (evening): every bulb uses its scene's two shared lights (fewer lights, faster rooms)
  mats();
  const g = new THREE.Group(); g.position.set(x, y0, z); scene.add(g);
  // 6 Dec (evening): the bulb floats on its own now, no stand (Mathilda); only its little brass cap
  const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.02, 0.06, 12), brass); sock.position.y = 1.36;
  const bulb = new THREE.Mesh(new THREE.LatheGeometry(pear, 16), glass); bulb.position.y = 1.465;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); glow.position.y = 1.465; glow.scale.setScalar(0.55);
  const light = pooled ? null : new THREE.PointLight(0xffc63a, 0, 4.2, 2); if (light) light.position.y = 1.47;   // 6 Dec (evening): the many garden bulbs share two lights (pool), so the garden stays fast
  const hit = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 1.46;
  const inner = new THREE.Group(); inner.add(sock, bulb, glow, hit); if (light) inner.add(light);
  if (size !== 1 || cord) {   // scaled (and turned upside down when it hangs) round the bulb's middle, so it stays at the same height
    inner.scale.setScalar(size); if (cord) inner.rotation.x = Math.PI;
    inner.position.y = 1.465 - (cord ? -1 : 1) * 1.465 * size; }
  const fl = new THREE.Group(); fl.add(inner); g.add(fl);
  if (cord) { const top = 1.465 + 0.135 * size; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, cord, 6), brass); c.position.y = top + cord / 2; fl.add(c); }
  if (obstacles) obstacles.push({ x0: x - 0.16, x1: x + 0.16, z0: z - 0.16, z1: z + 0.16, level: level ?? 0 });
  const id = `${where}:${x.toFixed(1)},${z.toFixed(1)}`;
  const b = { g, fl, light, where, level, x, z, open, scene, id, ph: (x * 7.3 + z * 3.1) % 6.28, gone: isRead(id) }; g.visible = !b.gone; hit.userData.flyerBulb = b; bulbs.push(b); hits.push(hit);
  return g;
}
// lights on within 9 m, so only the near bulbs cost anything
// read bulbs go away until tomorrow (or a Reset); remembered on this device
const KEY = 'stm-bulbs-read', today = () => new Date().toISOString().slice(0, 10);
function readMap() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }
function isRead(id) { return readMap()[id] === today(); }
function markRead(id) { const m = readMap(); m[id] = today(); try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) {} }
export function resetRead() { try { localStorage.removeItem(KEY); } catch (e) {} for (const b of bulbs) { b.gone = false; b.fade = 0; b.g.visible = true; b.fl.scale.setScalar(1); } }
const pools = new Map();   // scene → its two shared lights
let bt = 0;
export function tick(active, p, level) {
  bt += 1 / 60;
  for (const b of bulbs) {
    b.x = b.g.position.x; b.z = b.g.position.z;   // 7 Dec: a bulb can move with its piece (the Santa)
    if (!b.g.visible) continue;
    b.fl.position.y = Math.sin(bt * 1.3 + b.ph) * 0.05;   // a gentle float
    if (b.fade) { b.fade = Math.max(0, b.fade - 0.03); b.fl.scale.setScalar(b.fade); if (!b.fade) b.g.visible = false; }
  }
  for (const b of bulbs) { if (!b.light) continue; const on = b.g.visible && active === b.where && p && (b.level == null || b.level === level) && Math.hypot(p.x - b.x, p.z - b.z) < 9; b.light.intensity = on ? 2.4 : 0; }
  const pb = p ? bulbs.filter(b => !b.light && b.g.visible && b.where === active && (b.level == null || b.level === level)).map(b => [Math.hypot(p.x - b.x, p.z - b.z), b]).filter(a => a[0] < 12).sort((a, c) => a[0] - c[0]) : [];
  for (const b of bulbs) if (!b.light && !pools.has(b.scene)) { const ls = []; for (let i = 0; i < 2; i++) { const l = new THREE.PointLight(0xffc63a, 0, 4.2, 2); b.scene.add(l); ls.push(l); } pools.set(b.scene, ls); }
  for (const [sc, ls] of pools) { const mine = pb.filter(e => e[1].scene === sc); ls.forEach((l, i) => { const e = mine[i]; if (e) { l.position.set(e[1].x, e[1].g.position.y + 1.47, e[1].z); l.intensity = 2.4; } else l.intensity = 0; }); }
}
export function handleClick(ray, active) {
  const h = ray.intersectObjects(hits.filter(m => { const b = m.userData.flyerBulb; return b.where === active && b.g.visible && !b.gone; }), false)[0];
  if (!h || h.distance > 12) return null;
  const b = h.object.userData.flyerBulb; b.open(); b.gone = true; b.fade = 1; markRead(b.id);   // read: it fades away until tomorrow
  return 'A fact for you';
}
