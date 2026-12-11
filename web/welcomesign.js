// 11 Dec: a hanging welcome sign across the path from Santa's mailbox (Mathilda): red enamel like the mailbox, white lettering:
// "Welcome to Santa's house" and, under it, "Stockholm, Sweden". It hangs on two chains from the arm of a red post and sways a little.
import * as THREE from 'three';
export const AT = { x: -2.6, z: 30 };   // 11 Dec: where the left lantern at z 30 stood   // mirrors the mailbox (2.3, 27.5) on the left of the path, between two lanterns
let board = null, t = 0;
function face() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#a51c19'); gr.addColorStop(1, '#8c1512');   // the mailbox's enamel red g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);   // red enamel
  g.strokeStyle = '#fff6ea'; g.lineWidth = 14; g.strokeRect(30, 30, 964, 452); g.lineWidth = 4; g.strokeRect(52, 52, 920, 408);   // a white double border
  g.fillStyle = '#fff6ea'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(70,0,0,.55)'; g.shadowOffsetX = 4; g.shadowOffsetY = 5;
  const line = (txt, y, font, max) => { let fs = +font.match(/(\d+)px/)[1]; do { g.font = font.replace(/\d+px/, fs + 'px'); fs -= 4; } while (g.measureText(txt).width > max && fs > 30); g.fillText(txt, 512, y); };
  line('Welcome to', 140, 'bold 120px "Snell Roundhand","Brush Script MT","Segoe Script",cursive', 820);
  line('Santa’s house', 262, 'bold 150px "Snell Roundhand","Brush Script MT","Segoe Script",cursive', 860);
  g.shadowOffsetX = 2; g.shadowOffsetY = 3;
  g.fillRect(330, 352, 364, 3);   // a thin rule
  line('STOCKHOLM, SWEDEN', 408, '600 54px Georgia,"Times New Roman",serif', 760);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
export function build(scene, collide) {
  const g = new THREE.Group(); g.name = 'Welcome_Sign'; g.position.set(AT.x, 0, AT.z); g.rotation.y = 0.32;   /* 11 Dec: a little further out, so its sign stays clear of the Snowcrawler on the path */ scene.add(g);   // faces you as you come up from the gate, turned a little to the path
  const red = new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.28, metalness: 0.1, emissive: 0x050505 }), trim = new THREE.MeshStandardMaterial({ color: 0x0b0b0b, roughness: 0.28, metalness: 0.1, emissive: 0x050505 });   // 11 Dec (later): black enamel, like the mailbox now   // 11 Dec: the mailbox's own enamel and trim
  const white = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.5, emissive: 0x222222 }), snow = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, emissive: 0x3a4252 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xe5c57c, metalness: 0.9, roughness: 0.3 });
  const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  add(new THREE.BoxGeometry(0.52, 0.06, 0.52), red, 0, 0.03, 0); add(new THREE.BoxGeometry(0.44, 0.03, 0.44), trim, 0, 0.075, 0);   // the red enamel foot, like the mailbox's
  add(new THREE.BoxGeometry(0.5, 0.025, 0.5), snow, 0, 0.072, 0);   // with snow on it
  add(new THREE.CylinderGeometry(0.065, 0.075, 0.12, 16), trim, 0, 0.14, 0);   // a collar where the post meets the foot
  add(new THREE.CylinderGeometry(0.04, 0.045, 2.75, 16), red, 0, 1.4, 0);   // the post
  add(new THREE.SphereGeometry(0.06, 14, 10), brass, 0, 2.8, 0);   // a brass knob on top
  add(new THREE.BoxGeometry(1.15, 0.05, 0.05), red, 0.56, 2.55, 0);   // the arm, out over the path side
  { const br = add(new THREE.BoxGeometry(0.42, 0.035, 0.035), trim, 0.17, 2.4, 0); br.rotation.z = Math.PI / 4.2; }   // a diagonal brace
  add(new THREE.BoxGeometry(1.15, 0.03, 0.07), snow, 0.56, 2.59, 0);   // snow on the arm
  const sw = new THREE.Group(); sw.position.set(0.62, 2.525, 0); g.add(sw); board = sw;   // the hanging part swings from the arm
  const W = 1.0, H = 0.5, mat = new THREE.MeshPhysicalMaterial({ map: face(), roughness: 0.28, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.2, emissive: 0xffffff, emissiveIntensity: 0.12, emissiveMap: null });
  mat.emissiveMap = mat.map;
  const b = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.03), [trim, trim, trim, trim, mat, mat]); b.position.y = -0.28 - H / 2; b.castShadow = true; sw.add(b);   // the same words on both sides
  const cap = new THREE.Mesh(new THREE.BoxGeometry(W + 0.02, 0.035, 0.06), snow); cap.position.y = -0.28 + 0.012; sw.add(cap);   // a little snow on its top edge
  for (const sx of [-1, 1]) { for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.005, 6, 12), brass); l.position.set(sx * 0.4, -0.025 - i * 0.045, 0); l.rotation.y = i % 2 ? Math.PI / 2 : 0; sw.add(l); } }   // two little chains
  if (collide) collide(AT.x, AT.z, 0.25);
  return g;
}
export function update(dt) {
  if (!board) return; t += dt;
  board.rotation.x = Math.sin(t * 0.9) * 0.05 + Math.sin(t * 2.3) * 0.015; board.rotation.z = Math.sin(t * 0.7 + 1) * 0.02;   // a gentle sway in the winter air
}
