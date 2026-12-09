// 7 Dec (night): a hatch in the dining room ceiling, above the floor hatch (trapdoor.js). Carved in its oak lid, facing down:
// "Rather have an extra guest for Christmas?". Click it and the lid swings down, a folded note flutters out and falls, and
// the note opens on screen in the same gold handwriting card as the note in the lift.
import * as THREE from 'three';

export const AT = { x: -12.3, z: -0.6 };   // near the floor hatch (x -13.2, z -0.85), clear of the pendant lamp over the table
const CEIL = 3.45, W = 1.0, D = 0.8;
let cord = null, rimGlow = null, pivot = null, lid = null, hit = null, open = 0, want = 0, paper = null, fallT = -1, noteEl = null, shutT = 0, t = 0;

function lidTex() {
  const c = document.createElement('canvas'); c.width = 640; c.height = 512; const g = c.getContext('2d');
  const planks = ['#8a5a32', '#7d5029', '#916139', '#83552e'];
  for (let i = 0; i < 4; i++) {
    g.fillStyle = planks[i]; g.fillRect(0, i * 128, 640, 128);
    for (let k = 0; k < 26; k++) { g.strokeStyle = `rgba(${40 + (k % 3) * 10},20,8,${0.12 + Math.random() * 0.15})`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); const y = i * 128 + 6 + Math.random() * 116; g.moveTo(0, y); g.bezierCurveTo(200, y + 6, 420, y - 6, 640, y + 3); g.stroke(); }
    g.fillStyle = 'rgba(30,14,4,.55)'; g.fillRect(0, i * 128, 640, 4);
  }
  g.strokeStyle = '#3d2410'; g.lineWidth = 14; g.strokeRect(7, 7, 626, 498);
  g.strokeStyle = 'rgba(255,220,160,.25)'; g.lineWidth = 2; g.strokeRect(26, 26, 588, 460);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'italic 700 62px Georgia, serif';
  for (const [line, y] of [['Rather have', 150], ['an extra guest', 236], ['for Christmas?', 322]]) {   /* cut into the oak and inlaid with gold */
    g.fillStyle = '#1e0f04'; g.fillText(line, 322, y + 4);
    g.fillStyle = '#f0cf86'; g.fillText(line, 320, y);
  }
  g.fillStyle = '#f0cf86'; g.font = '40px Georgia, serif'; g.fillText('✦', 320, 412);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}

function paperTex() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 96; const g = c.getContext('2d');
  g.fillStyle = '#fbf5e6'; g.fillRect(0, 0, 128, 96); g.strokeStyle = '#c9a24e'; g.lineWidth = 6; g.strokeRect(3, 3, 122, 90);
  g.strokeStyle = 'rgba(120,90,40,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(64, 8); g.lineTo(64, 88); g.stroke();   // the fold
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}

export function build({ scene, env }) {
  const g = new THREE.Group(); g.name = 'Dining_CeilingHatch'; g.position.set(AT.x, CEIL, AT.z); scene.add(g);
  const brass = new THREE.MeshStandardMaterial({ color: 0xc9a050, metalness: 0.85, roughness: 0.3, envMap: env || null, emissive: 0x2a1c06 });
  // the dark space above the lid, seen when it opens
  /* the ceiling itself is solid, so the dark opening is drawn just under it (the closed lid covers it) */
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.04, D - 0.04), new THREE.MeshBasicMaterial({ color: 0x050302, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); hole.rotation.x = Math.PI / 2; hole.position.y = -0.004; g.add(hole);
  const wallM = new THREE.MeshBasicMaterial({ color: 0x120c07, side: THREE.DoubleSide });
  for (const [w, x, z, ry] of [[W - 0.04, 0, -(D - 0.04) / 2, 0], [W - 0.04, 0, (D - 0.04) / 2, 0], [D - 0.04, -(W - 0.04) / 2, 0, Math.PI / 2], [D - 0.04, (W - 0.04) / 2, 0, Math.PI / 2]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.26), wallM); m.position.set(x, 0.12, z); m.rotation.y = ry; g.add(m); }
  // a brass rim round the opening, flush with the ceiling
  for (const [w, d, x, z] of [[W + 0.08, 0.05, 0, -(D + 0.03) / 2], [W + 0.08, 0.05, 0, (D + 0.03) / 2], [0.05, D, -(W + 0.03) / 2, 0], [0.05, D, (W + 0.03) / 2, 0]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.025, d), brass); m.position.set(x, -0.012, z); g.add(m); }
  // the lid, hinged along the edge towards the window, the carved side facing down into the room
  pivot = new THREE.Group(); pivot.position.set(0, -0.01, -D / 2); g.add(pivot);
  const mat = new THREE.MeshStandardMaterial({ map: lidTex(), roughness: 0.62, emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0 });
  mat.emissive = new THREE.Color(0x6a4c2c);
  lid = new THREE.Mesh(new THREE.BoxGeometry(W - 0.03, 0.035, D - 0.03), [0, 0, 0, mat, 0, 0].map(m => m || new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.7 })));
  lid.position.set(0, -0.018, D / 2); lid.material[3] = mat; pivot.add(lid);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 24), brass); ring.rotation.x = Math.PI / 2; ring.position.set(0, -0.045, D - 0.12); pivot.add(ring);   // a brass pull ring
  // 9 Dec: easier to spot from across the room: a red cord with a gold-capped tassel hangs from the ring and sways a little,
  // and a warm glow lines the brass rim
  cord = new THREE.Group(); cord.position.set(0, -0.05, D - 0.12); pivot.add(cord);
  const velvet = new THREE.MeshStandardMaterial({ color: 0xb3121e, roughness: 0.55, emissive: 0x3a0306 });
  { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.55, 8), velvet); c.position.y = -0.275; cord.add(c);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), brass); cap.position.y = -0.56; cord.add(cap);
    const tas = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 16, 1, true), velvet); tas.position.y = -0.65; cord.add(tas);
    const end = new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), velvet); end.rotation.x = Math.PI / 2; end.position.y = -0.73; cord.add(end); }
  { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
    x.strokeStyle = 'rgba(255,205,120,.9)'; x.shadowColor = 'rgba(255,190,90,1)'; x.shadowBlur = 26; x.lineWidth = 10; x.strokeRect(34, 46, 188, 164); x.strokeRect(34, 46, 188, 164);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    rimGlow = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.36, D * 1.56), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, opacity: 0.8 }));
    rimGlow.rotation.x = Math.PI / 2; rimGlow.position.y = -0.03; g.add(rimGlow); }
  // a soft light over the lid so the words can be read from below
  const spot = new THREE.PointLight(0xffe0b0, 1.4, 3.6, 1.5); spot.position.set(0, -0.9, 0); g.add(spot);
  // the note that falls out
  paper = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.15), new THREE.MeshStandardMaterial({ map: paperTex(), side: THREE.DoubleSide, roughness: 0.8, emissive: 0x403a2a }));
  paper.visible = false; scene.add(paper);
  hit = new THREE.Mesh(new THREE.BoxGeometry(W + 0.2, 0.3, D + 0.2), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = -0.1; g.add(hit);
}

function showNote() {
  if (!noteEl) {
    noteEl = document.createElement('div'); noteEl.className = 'ceil-note'; noteEl.setAttribute('role', 'status');
    noteEl.innerHTML = '<p>No guests here.<br>Call the Complaints Department.<br>We respond with AI.<br>We are AI.</p>';
    const st = document.createElement('style');
    st.textContent = '.ceil-note{position:fixed;left:50%;top:44%;transform:translate(-50%,-50%) scale(.96);z-index:7;background:#fbf5e6;border:3px solid #c9a24e;border-radius:6px;padding:26px 40px;box-shadow:0 18px 50px #0007;opacity:0;transition:opacity .8s,transform .8s;pointer-events:auto;cursor:pointer;max-width:min(560px,90vw)}.ceil-note.on{opacity:1;transform:translate(-50%,-50%) scale(1)}.ceil-note p{margin:0;font:normal 500 clamp(22px,4.4vw,34px) "Cormorant Garamond","Didot","Bodoni 72",Georgia,"Times New Roman",serif;letter-spacing:.02em;line-height:1.4;text-align:center;background:linear-gradient(180deg,#f3d27a,#a87a22 55%,#e9c46a);-webkit-background-clip:text;background-clip:text;color:transparent}';
    document.head.appendChild(st); document.body.appendChild(noteEl); noteEl.onclick = () => noteEl.classList.remove('on');
  }
  noteEl.classList.add('on'); clearTimeout(noteEl._t); noteEl._t = setTimeout(() => noteEl.classList.remove('on'), 9000);
}

export function handleClick(ray) {
  if (!hit) return null;
  const h = ray.intersectObject(hit, false)[0]; if (!h || h.distance > 7) return null;
  if (want) { want = 0; return 'The hatch in the ceiling closes'; }
  want = 1; fallT = 0; shutT = 0;
  paper.position.set(AT.x, CEIL - 0.1, AT.z + 0.1); paper.rotation.set(Math.PI / 2, 0, 0); paper.visible = true;
  return 'The ceiling hatch opens – something falls out…';
}

export function tick(dt) {
  if (!pivot) return;
  t += dt;
  open += (want - open) * Math.min(1, dt * 4);
  pivot.rotation.x = -open * 1.75;   // swings down into the room
  if (cord) { cord.rotation.x = Math.sin(t * 1.3) * 0.06 + open * 1.75; cord.rotation.z = Math.sin(t * 0.9 + 1) * 0.05; }   /* the cord keeps hanging down, swaying */
  if (rimGlow) rimGlow.material.opacity = (0.6 + 0.25 * Math.sin(t * 2)) * (1 - open);
  if (fallT >= 0) {   // the note flutters down to just above the table height, then opens on screen
    fallT += dt; const k = Math.min(1, fallT / 2.2);
    paper.position.y = CEIL - 0.1 - k * 2.0;
    paper.position.x = AT.x + Math.sin(fallT * 3.2) * 0.25 * (1 - k * 0.5);
    paper.rotation.x = Math.PI / 2 + Math.sin(fallT * 4.1) * 0.7; paper.rotation.z = fallT * 1.3;
    if (k >= 1) { fallT = -1; paper.visible = false; showNote(); }
  }
  if (want && fallT < 0) { shutT += dt; if (shutT > 14) want = 0; }   // it closes by itself after a while
}
export function close() { want = 0; fallT = -1; if (paper) paper.visible = false; }
export const state = () => ({ open: +open.toFixed(2), falling: fallT >= 0, note: !!(noteEl && noteEl.classList.contains('on')) });
