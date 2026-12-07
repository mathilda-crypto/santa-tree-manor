// 7 Dec (night): a wooden height board on the wall beside the Cheat Wall, like a doctor's stadiometer: a beech board with a cream
// centimetre scale and a sliding wooden headpiece. The headpiece rests on the top of the climbing wall – a brass tag on it reads
// "Summit 330 cm" – and the scale carries on up towards the ceiling, so you see how short the climb is.
import * as THREE from 'three';

const CM_TOP = 400;   // the scale runs from the floor to 4 m

function scaleTex() {
  const H = 4096, W = 420, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#f3ead2'; g.fillRect(0, 0, W, H);
  const y = cm => H - cm / CM_TOP * H;   // about 10 px per cm (4096 px tall, so phones can load it)
  g.fillStyle = '#e4d7b6'; g.fillRect(W / 2 - 26, 0, 52, H);   // the metal channel the headpiece slides in
  g.fillStyle = '#cdbf9c'; g.fillRect(W / 2 - 22, 0, 4, H); g.fillRect(W / 2 + 18, 0, 4, H);
  g.strokeStyle = '#2b2116'; g.fillStyle = '#2b2116'; g.textBaseline = 'middle';
  for (let cm = 0; cm <= CM_TOP; cm++) {
    const yy = y(cm), big = cm % 10 === 0, mid = cm % 5 === 0, len = big ? 56 : mid ? 36 : 18;
    g.lineWidth = big ? 5 : mid ? 3 : 2;
    g.beginPath(); g.moveTo(W / 2 - 28, yy); g.lineTo(W / 2 - 28 - len, yy); g.stroke();   // ticks on both sides of the channel
    g.beginPath(); g.moveTo(W / 2 + 28, yy); g.lineTo(W / 2 + 28 + len, yy); g.stroke();
    if (big && cm > 0 && cm < CM_TOP) { g.font = '700 54px "Avenir Next Condensed","Arial Narrow",Arial,sans-serif'; g.textAlign = 'right'; g.fillText(String(cm), W / 2 - 92, yy); g.textAlign = 'left'; g.fillText(String(cm), W / 2 + 92, yy); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function tagTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 192; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 192); gr.addColorStop(0, '#f1d58e'); gr.addColorStop(0.5, '#c79a44'); gr.addColorStop(1, '#e7c579');
  g.fillStyle = gr; g.beginPath(); g.roundRect(4, 4, 504, 184, 26); g.fill(); g.strokeStyle = '#6e4d14'; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#3a2606'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'italic 700 62px Georgia,serif'; g.fillText('Summit', 256, 66); g.font = '600 58px Georgia,serif'; g.fillText('330 cm', 256, 136);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// x, z: where it stands, against the front of the climbing wall (the room lies towards +z); y0: the floor; top: the top of the climbing wall
export function build({ group, x, z, y0, top, colliders }) {
  const g = new THREE.Group(); g.name = 'Gym_HeightBoard'; group.add(g);
  const beech = new THREE.MeshLambertMaterial({ color: 0xd9ad78, emissive: 0x3a2814 });
  const beechLight = new THREE.MeshLambertMaterial({ color: 0xe8c592, emissive: 0x6a4a28 });
  const H = CM_TOP / 100;
  // the board, and the cream scale on its front
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.27, H, 0.03), beech); board.position.set(x, y0 + H / 2, z + 0.015); g.add(board);
  const scale = new THREE.Mesh(new THREE.PlaneGeometry(0.22, H), new THREE.MeshLambertMaterial({ map: scaleTex(), emissive: 0x4a4434 }));
  scale.position.set(x, y0 + H / 2, z + 0.031); g.add(scale);
  // the headpiece: a flat shelf that reaches out over your head, on a rounded upright that slides in the channel
  const hp = new THREE.Group(); hp.position.set(x, top, z + 0.032); g.add(hp);
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.34), beechLight); shelf.position.set(0, 0.01, 0.17); hp.add(shelf);
  const sh = new THREE.Shape();   // the side profile of the upright: rises at the wall, sweeps down to the shelf
  sh.moveTo(0, 0); sh.lineTo(0.2, 0); sh.quadraticCurveTo(0.1, 0.02, 0.06, 0.09); sh.lineTo(0.035, 0.2); sh.quadraticCurveTo(0.018, 0.23, 0, 0.215); sh.lineTo(0, 0);
  const up = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3, curveSegments: 16 }), beechLight);
  up.rotation.y = -Math.PI / 2; up.position.set(0.035, 0.02, 0); hp.add(up);
  // the brass tag on the front edge of the shelf
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.075), new THREE.MeshBasicMaterial({ map: tagTex(), toneMapped: false, transparent: true }));
  tag.position.set(0, -0.045, 0.345); hp.add(tag);
  if (colliders) colliders.push({ x0: x - 0.12, x1: x + 0.12, z0: z, z1: z + 0.08 });
  return g;
}
