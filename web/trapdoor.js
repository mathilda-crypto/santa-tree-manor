// 7 Dec (evening): a hatch in the dining room floor, between the jute rug and the opening to the kitchen. Carved in its oak
// lid: "Rather be alone on Christmas?". Click it and the lid swings up, you drop through the dark, and land in the
// aquarium's ball pit (app.js runs the fall and the change of place).
import * as THREE from 'three';

export const AT = { x: -13.2, z: -0.85 };   // the dining room: the table is at x -14.3, z 2.0, the rug reaches z 0.25
const W = 1.0, D = 0.8;                     // the lid's size: along x, along z
let lidPivot = null, lid = null, open = 0, want = 0, onFall = null, falling = false, t = 0;

function lidTex() {
  const c = document.createElement('canvas'); c.width = 640; c.height = 512; const g = c.getContext('2d');
  const planks = ['#8a5a32', '#7d5029', '#916139', '#83552e'];
  for (let i = 0; i < 4; i++) {   // four oak planks with grain
    g.fillStyle = planks[i]; g.fillRect(0, i * 128, 640, 128);
    for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(${40 + (k % 3) * 10},20,8,${0.12 + Math.random() * 0.15})`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); const y = i * 128 + 6 + Math.random() * 116; g.moveTo(0, y); g.bezierCurveTo(200, y + (Math.random() - 0.5) * 14, 420, y + (Math.random() - 0.5) * 14, 640, y + (Math.random() - 0.5) * 10); g.stroke(); }
    g.fillStyle = 'rgba(30,14,4,.55)'; g.fillRect(0, i * 128, 640, 4);
  }
  g.strokeStyle = '#3d2410'; g.lineWidth = 14; g.strokeRect(7, 7, 626, 498);   /* the frame round the edge */
  g.strokeStyle = 'rgba(255,220,160,.25)'; g.lineWidth = 2; g.strokeRect(26, 26, 588, 460);
  /* the carved words: a dark cut with a light lower edge, as if cut into the wood */
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'italic 700 78px Georgia, serif';
  for (const [line, y] of [['Rather be alone', 196], ['on Christmas?', 300]]) {   /* cut into the oak and inlaid with gold, so it can be read from where you stand */
    g.fillStyle = '#1e0f04'; g.fillText(line, 322, y + 4);
    g.fillStyle = '#f0cf86'; g.fillText(line, 320, y);
  }
  g.fillStyle = '#f0cf86'; g.font = '40px Georgia, serif'; g.fillText('✦', 320, 392);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}

export function build({ scene, env, fall }) {
  onFall = fall;
  const g = new THREE.Group(); g.name = 'Dining_Hatch'; g.position.set(AT.x, 0, AT.z); scene.add(g);
  const brass = new THREE.MeshStandardMaterial({ color: 0xc9a050, metalness: 0.85, roughness: 0.3, envMap: env || null, emissive: 0x2a1c06 });
  const dark = new THREE.MeshBasicMaterial({ color: 0x040302 });
  // the hole under the lid: black, a little sunk, with dark walls you see as it opens
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.04, D - 0.04), dark); hole.rotation.x = -Math.PI / 2; hole.position.y = 0.002; g.add(hole);
  const wallM = new THREE.MeshBasicMaterial({ color: 0x120c07, side: THREE.DoubleSide });
  for (const [w, x, z, ry] of [[W - 0.04, 0, -(D - 0.04) / 2, 0], [W - 0.04, 0, (D - 0.04) / 2, 0], [D - 0.04, -(W - 0.04) / 2, 0, Math.PI / 2], [D - 0.04, (W - 0.04) / 2, 0, Math.PI / 2]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.6), wallM); m.position.set(x, -0.3, z); m.rotation.y = ry; g.add(m); }
  // a brass rim round the opening, level with the floor
  for (const [w, d, x, z] of [[W + 0.06, 0.04, 0, -D / 2 - 0.01], [W + 0.06, 0.04, 0, D / 2 + 0.01], [0.04, D + 0.02, -W / 2 - 0.01, 0], [0.04, D + 0.02, W / 2 + 0.01, 0]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, d), brass); m.position.set(x, 0.006, z); g.add(m); }
  // the lid hinges along its far edge (towards the wall, -z) and swings up towards the wall
  lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.012, -D / 2); g.add(lidPivot);
  const tex = lidTex();
  lid = new THREE.Mesh(new THREE.BoxGeometry(W, 0.022, D), [
    new THREE.MeshStandardMaterial({ color: 0x5a3a1e, roughness: 0.7 }), new THREE.MeshStandardMaterial({ color: 0x5a3a1e, roughness: 0.7 }),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62, envMap: env || null, envMapIntensity: 0.2, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.12 }),
    new THREE.MeshStandardMaterial({ color: 0x3a2410, roughness: 0.8 }),
    new THREE.MeshStandardMaterial({ color: 0x5a3a1e, roughness: 0.7 }), new THREE.MeshStandardMaterial({ color: 0x5a3a1e, roughness: 0.7 })]);
  lid.position.set(0, 0, D / 2); lid.userData.hatch = true; lidPivot.add(lid);
  // a brass ring to pull it by, at the near edge, and two strap hinges
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.009, 8, 24), brass); ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.014, D - 0.11); lidPivot.add(ring);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.006, 16), brass); plate.position.set(0, 0.013, D - 0.17); lidPivot.add(plate);
  for (const x of [-0.3, 0.3]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.006, 0.26), brass); h.position.set(x, 0.013, 0.13); lidPivot.add(h); }
  return g;
}

// click the lid: it opens and you fall
export function handleClick(ray) {
  if (!lid || falling) return null;
  const h = ray.intersectObject(lid, false)[0]; if (!h || h.distance > 5.5) return null;
  want = 1; falling = true; t = 0;
  return 'Rather be alone on Christmas? · down you go…';
}
export function tick(dt) {
  if (!lidPivot) return;
  open += (want - open) * Math.min(1, dt * (want ? 5 : 3));
  lidPivot.rotation.x = -open * 1.95;   // up and back towards the wall
  if (falling === true) { t += dt; if (t > 0.6 && onFall) { falling = 'down'; onFall(); } }   /* once */
}
export function close() { want = 0; falling = false; }
export const state = () => ({ open: +open.toFixed(2), falling });
