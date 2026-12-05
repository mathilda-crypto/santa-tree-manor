// The stone room behind the right double door under the balcony (4 Dec). A small midnight-blue room lit by a magical blue light:
// Mathilda's painting "A thousand paths to future and one to select" on the back wall, and a glass pedestal bowl
// of Nordic pebbles on a marble column. The visitor is asked to pick a stone; one rises, glowing, and tells them what it brings.
// The blue light also shows under the door while it is closed, and spills out across the hall floor when it is open.
import * as THREE from 'three';
import * as Lights from './lights.js';
let blueOn = true;

const DOOR_X = 4.69, R = { x0: 3.25, x1: 6.13, front: -10.3, back: -13.25, h: 2.9 };
export const PED = new THREE.Vector3(DOOR_X, 0, -12.15);
const STONES = [
  ['Rapakivi granite', 'Patience', 'Big things grow slowly. Let them.'],
  ['Gneiss', 'Courage', 'Folded by a thousand years, and still whole.'],
  ['Porphyry', 'Warmth', 'Share what you carry with someone near you.'],
  ['Red jasper', 'Joy', 'Choose the small happiness that is right in front of you.'],
  ['Quartzite', 'Clarity', 'One step, clearly taken, is enough for today.'],
  ['Serpentine', 'Renewal', 'Begin again, gently. Nothing is lost.'],
  ['Labradorite', 'Wonder', 'Look twice at the ordinary things.'],
  ['Basalt', 'Steadiness', 'Stand where you are. You are allowed to be here.'],
  ['Sandstone', 'Memory', 'Every grain was once a mountain. So were you.'],
  ['Amazonite', 'Hope', 'The path opens as you walk it.'],
  ['Flint', 'Spark', 'Start the thing you keep postponing.'],
  ['Marble', 'Grace', 'Let something be easy today.']
];
const PALETTE = [0x8f8a84, 0xa49a90, 0xc9b4a8, 0xb07a68, 0x8c4a3a, 0x6e7a6a, 0x4f6b4e, 0x5d6478, 0x7d6a55, 0xb8a47e, 0xd9cfc2, 0x9a8f7a, 0x6a6460, 0xc49a7a];
let app = null, door = null, room = null, glowLine = null, spill = null, aura = null, motes = null, light = null, bowlHit = null;
let lifted = null, liftT = -1, card = null, t = 0;

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
}
const radial = (inner, outer) => canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });

export function hallReady(a) {
  app = a; door = a.door;
  room = new THREE.Group(); a.scene.add(room);
  const W = R.x1 - R.x0, D = R.front - R.back, cx = (R.x0 + R.x1) / 2, cz = (R.front + R.back) / 2;
  // midnight-blue walls with a faint pattern of tiny stars, a dark floor, a deep ceiling
  const wallTex = canvasTex(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1b2648'); gr.addColorStop(1, '#141c36'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const x = (i * 97) % w, y = (i * 61 + (i % 3) * 40) % h; g.fillStyle = 'rgba(190,210,255,.35)'; g.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 1.4 : 4.5, an = k * Math.PI / 4; g.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); } g.fill(); }
    g.strokeStyle = 'rgba(150,170,230,.25)'; g.lineWidth = 3; g.strokeRect(24, 24, w - 48, h - 48);
  });
  wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping;
  const wall = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.75, emissive: 0x0b1430 });
  const floor = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = 34 + ((i * 5 + j * 3) % 4) * 5; g.fillStyle = `rgb(${v},${v + 4},${v + 14})`; g.fillRect(i * 32, j * 32, 32, 32); g.strokeStyle = 'rgba(0,0,0,.4)'; g.strokeRect(i * 32, j * 32, 32, 32); } }), roughness: 0.4, metalness: 0.1, emissive: 0x05080f });
  const plane = (w, h, mat, x, y, z, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); room.add(m); return m; };
  const wallR = (w, h) => { const m = wall.clone(); m.map = wallTex.clone(); m.map.needsUpdate = true; m.map.repeat.set(w / 1.4, h / 1.4); return m; };
  plane(W, R.h, wallR(W, R.h), cx, R.h / 2, R.back);                              // back
  plane(D, R.h, wallR(D, R.h), R.x0, R.h / 2, cz, Math.PI / 2);                   // left
  plane(D, R.h, wallR(D, R.h), R.x1, R.h / 2, cz, -Math.PI / 2);                  // right
  plane(W, D, floor, cx, 0.003, cz, 0, -Math.PI / 2);
  plane(W, D, new THREE.MeshStandardMaterial({ color: 0x0e1430, roughness: 0.9 }), cx, R.h, cz, 0, Math.PI / 2);
  // the inside of the front wall round the doorway
  const fw = wallR(1, 1);
  plane(3.51 - R.x0, R.h, fw, (R.x0 + 3.51) / 2, R.h / 2, R.front, Math.PI); plane(R.x1 - 5.87, R.h, fw, (R.x1 + 5.87) / 2, R.h / 2, R.front, Math.PI);
  plane(2.36, R.h - 2.8, fw, DOOR_X, (R.h + 2.8) / 2, R.front, Math.PI);
  // a slim gilded moulding round the room at picture-rail height
  const gold = new THREE.MeshStandardMaterial({ color: 0xc9a25a, metalness: 0.85, roughness: 0.35, emissive: 0x2a1c08, envMap: a.env });
  for (const [w, x, z, ry] of [[W, cx, R.back + 0.012, 0], [D, R.x0 + 0.012, cz, Math.PI / 2], [D, R.x1 - 0.012, cz, -Math.PI / 2]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.025), gold); m.position.set(x, 2.45, z); m.rotation.y = ry; room.add(m); }

  // the painting on the back wall
  const pt = new THREE.TextureLoader().load('st/hall/stones/anemones.webp'); pt.colorSpace = THREE.SRGBColorSpace; pt.anisotropy = 8;
  const ph = 1.55, pw = ph * 1122 / 1402;
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshStandardMaterial({ map: pt, emissiveMap: pt, emissive: new THREE.Color(0.4, 0.41, 0.46), roughness: 0.85 }));
  pic.position.set(DOOR_X, 1.62, R.back + 0.03); room.add(pic);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(pw + 0.06, ph + 0.06), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 })); sh.position.set(DOOR_X + 0.03, 1.58, R.back + 0.015); room.add(sh);

  // the marble column and the glass pedestal bowl of pebbles
  const marble = new THREE.MeshStandardMaterial({ color: 0xe9e6e2, roughness: 0.3, metalness: 0, envMap: a.env, emissive: 0x10141e });
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.82, 24), marble); col.position.set(PED.x, 0.47, PED.z); room.add(col);
  for (const [r, h, y] of [[0.26, 0.06, 0.03], [0.24, 0.05, 0.085], [0.22, 0.05, 0.9]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.01, h, 24), marble); m.position.set(PED.x, y, PED.z); room.add(m); }
  const top = 0.925;
  const prof = [[0, 0], [0.13, 0], [0.135, 0.008], [0.04, 0.02], [0.03, 0.05], [0.055, 0.08], [0.035, 0.11], [0.03, 0.13], [0.09, 0.15], [0.2, 0.2], [0.27, 0.27], [0.3, 0.33], [0.295, 0.335], [0.26, 0.28], [0.19, 0.22], [0.08, 0.17], [0, 0.165]].map(([x, y]) => new THREE.Vector2(x, y));
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xdfeaff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.28, envMap: a.env, envMapIntensity: 1.4, depthWrite: false, side: THREE.DoubleSide });
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), glass); bowl.position.set(PED.x, top, PED.z); bowl.renderOrder = 3; room.add(bowl);
  // pebbles: a heap of small rounded stones in Nordic colours, filling the bowl to just under the rim
  const pebG = new THREE.IcosahedronGeometry(1, 2);
  const N = 260, peb = new THREE.InstancedMesh(pebG, new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.02, envMap: a.env, envMapIntensity: 0.6 }), N);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), c = new THREE.Color(); let s = 7;
  const rnd = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const bowlR = y => y < 0.17 ? 0.08 + (y - 0.15) * 4 : y < 0.2 ? 0.08 + (y - 0.17) / 0.03 * 0.11 : y < 0.27 ? 0.19 + (y - 0.2) / 0.07 * 0.07 : 0.26 + (y - 0.27) / 0.06 * 0.03;
  const spots = [];
  for (let i = 0; i < N; i++) {
    const y = 0.18 + Math.pow(rnd(), 0.6) * 0.15, rr = (bowlR(Math.min(0.33, y)) - 0.025) * Math.sqrt(rnd()), an = rnd() * Math.PI * 2, sz = 0.014 + rnd() * 0.022;
    const p = new THREE.Vector3(PED.x + Math.cos(an) * rr, top + y, PED.z + Math.sin(an) * rr);
    M.compose(p, Q.setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, rnd() * 3)), new THREE.Vector3(sz * (1.1 + rnd() * 0.5), sz * (0.6 + rnd() * 0.3), sz));
    peb.setMatrixAt(i, M); peb.setColorAt(i, c.setHex(PALETTE[(rnd() * PALETTE.length) | 0]).multiplyScalar(0.85 + rnd() * 0.3)); spots.push(p);
  }
  room.add(peb); room.userData.spots = spots;
  bowlHit = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.5, 12), new THREE.MeshBasicMaterial({ visible: false })); bowlHit.position.set(PED.x, top + 0.2, PED.z); room.add(bowlHit);

  // the magical blue light: a light at the bowl, a soft aura, and slow motes drifting up through the room
  light = new THREE.PointLight(0x5c9dff, 7, 7.5, 1.4); light.position.set(PED.x, top + 0.55, PED.z); room.add(light);
  const fill = new THREE.PointLight(0x3a62d8, 2.5, 6, 1.6); fill.position.set(DOOR_X, 2.5, R.front - 0.6); room.add(fill);
  aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(150,200,255,1)', 'rgba(60,110,255,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.7, 0.95, 1.6), toneMapped: false }));
  aura.position.set(PED.x, top + 0.3, PED.z + 0.25); aura.scale.set(0.75, 0.75, 1); room.add(aura);
  const mp = new Float32Array(90 * 3); for (let i = 0; i < 90; i++) mp.set([R.x0 + 0.2 + rnd() * (W - 0.4), rnd() * R.h, R.back + 0.2 + rnd() * (D - 0.4)], i * 3);
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  motes = new THREE.Points(mg, new THREE.PointsMaterial({ map: radial('rgba(200,230,255,1)', 'rgba(100,160,255,0)'), size: 0.07, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.2, 1.6, 2.6), toneMapped: false }));
  room.add(motes);
  Lights.register({ id: 'stoneLight', name: 'the blue light', scene: 'boutique', meshes: [], set: v => { blueOn = v; fill.intensity = v ? 2.5 : 0.4; aura.visible = v; motes.visible = v; if (!v) light.intensity = 0.6; } });

  // the blue light under the door (a thin bright line) and spilling across the hall floor
  glowLine = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.07), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.85, 2.2), transparent: true, depthWrite: false, toneMapped: false }));
  glowLine.position.set(DOOR_X, 0.025, -10.02); a.scene.add(glowLine);
  const spillTex = canvasTex(128, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(110,170,255,1)'); gr.addColorStop(0.3, 'rgba(70,120,255,.7)'); gr.addColorStop(1, 'rgba(40,80,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const sx = g.createLinearGradient(0, 0, w, 0); sx.addColorStop(0, 'rgba(0,0,0,1)'); sx.addColorStop(0.18, 'rgba(0,0,0,0)'); sx.addColorStop(0.82, 'rgba(0,0,0,0)'); sx.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = sx; g.fillRect(0, 0, w, h);
  });
  spill = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.6), new THREE.MeshBasicMaterial({ map: spillTex, transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(0.12, 0.32, 1.35) }));
  spill.rotation.x = -Math.PI / 2; spill.position.set(DOOR_X, 0.016, -10.05 + 0.8); a.scene.add(spill);
  room.visible = false;
}

// where the visitor may stand: null = not my business, true / false = inside the room or its doorway
export function allows(x, z) {
  if (!door) return null;
  if (z > -9.2 || x < R.x0 - 0.2 || x > R.x1 + 0.2) return null;
  const inDoor = x > 3.7 && x < 5.68;
  if (z > -10.0) return door.open >= 0.6 && inDoor ? true : null;             // the hall just in front of the door
  if (door.open < 0.6) return false;
  if (z > R.front) return inDoor;                                             // in the doorway
  if (x < R.x0 + 0.25 || x > R.x1 - 0.25 || z < R.back + 0.3) return false;
  return Math.hypot(x - PED.x, z - PED.z) > 0.55;
}
export function inside(x, z) { return door && x > R.x0 && x < R.x1 && z < R.front + 0.05 && z > R.back; }
export function nearBowl(x, z) { return door && door.open > 0.6 && Math.hypot(x - PED.x, z - PED.z) < 1.7; }
export function handleClick(ray) {
  if (!door || door.open < 0.6 || !bowlHit) return false;
  const h = ray.intersectObject(bowlHit, false)[0];
  if (!h || h.distance > 4) return false;
  pick(); return true;
}
export function picking() { return liftT >= 0 || !!card; }
export function watchPoint() { return liftT >= 0 && lifted ? lifted.position : null; }

export function pick() {
  if (liftT >= 0 || card) return;
  const spots = room.userData.spots, from = spots[(Math.random() * spots.length) | 0].clone();
  const pick = STONES[(Math.random() * STONES.length) | 0];
  const col = new THREE.Color(PALETTE[(Math.random() * PALETTE.length) | 0]);
  lifted = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), new THREE.MeshStandardMaterial({ color: col, roughness: 0.4, emissive: new THREE.Color(0.25, 0.45, 1.0), emissiveIntensity: 0.0 }));
  lifted.scale.set(0.045, 0.03, 0.036); lifted.position.copy(from); lifted.userData = { from, pick };
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial('rgba(170,215,255,1)', 'rgba(60,110,255,0)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.4, 1.8, 2.8), toneMapped: false }));
  halo.scale.set(9, 13, 1); lifted.add(halo);
  room.add(lifted); liftT = 0;
  app.setHint && app.setHint('Pick your stone…');
}
function showCard(p) {
  card = document.createElement('div'); card.className = 'stone-card'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Your stone');
  if (!document.getElementById('stoneCss')) {
    const st = document.createElement('style'); st.id = 'stoneCss';
    st.textContent = `.stone-card{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%) scale(.96);z-index:6;width:min(360px,calc(100vw - 40px));padding:22px 24px 18px;border-radius:14px;
      background:linear-gradient(170deg,rgba(24,36,78,.94),rgba(12,18,44,.96));border:1px solid rgba(140,180,255,.45);box-shadow:0 0 40px rgba(80,140,255,.45),0 12px 40px #000a;color:#e8eeff;text-align:center;opacity:0;transition:opacity .6s,transform .6s}
      .stone-card.on{opacity:1;transform:translate(-50%,-50%) scale(1)}
      .stone-card small{display:block;font:500 12px/1.2 "Avenir Next",system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#9fb8ff}
      .stone-card h2{margin:8px 0 2px;font:italic 600 30px Georgia,serif;color:#fff;text-shadow:0 0 16px rgba(120,170,255,.8)}
      .stone-card .kind{font:500 14px Georgia,serif;color:#b9c8f0}.stone-card p{margin:14px 0 16px;font:17px/1.45 Georgia,serif}
      .stone-card button{background:rgba(120,160,255,.18);color:#fff;border:1px solid rgba(160,190,255,.6);border-radius:8px;min-height:42px;padding:0 18px;cursor:pointer;margin:0 4px}
      .stone-card button:hover{background:rgba(120,160,255,.32)}
      .stone-card .sx{position:absolute;top:8px;right:8px;margin:0;padding:0;min-height:36px;width:36px;border-radius:18px;font-size:20px;line-height:1}`;
    document.head.appendChild(st);
  }
  card.innerHTML = `<button type="button" class="sx" data-a="close" aria-label="Close">×</button><h2>Are you sure?</h2><p>Is this the stone you choose?</p><button type="button" data-a="yes">Yes, this one</button><button type="button" data-a="again">No, another</button>`;
  document.body.appendChild(card); requestAnimationFrame(() => card.classList.add('on'));
  card.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a === 'close') { card.remove(); card = null; liftT = 2.2; app.setHint && app.setHint('Pick your stone when you are ready.'); return; }
    if (b.dataset.a === 'again') {
      card.remove(); card = null; liftT = 2.2;                // the stone sinks back into the bowl, another rises
      app.setHint && app.setHint('Pick your stone…'); setTimeout(pick, 1300); return;
    }
    try { localStorage.setItem('stm-manor-stone', JSON.stringify({ at: Date.now() })); } catch (e) {}
    card.innerHTML = '<small>Your stone</small><p style="font-size:20px;margin:12px 0 6px">Your stone and your path are always yours.</p>';
    liftT = 5;                                                // the stone glows and fades away, taken with you
    app.setHint && app.setHint('Your stone and your path are always yours.');
    setTimeout(() => { if (card) { card.classList.remove('on'); setTimeout(() => { if (card) { card.remove(); card = null; } }, 600); } }, 2200);
  });
  card.querySelector('button').focus();
}
export function tick(dt) {
  if (!room) return;
  t += dt;
  const o = door ? door.open : 0, k = 0.85 + 0.15 * Math.sin(t * 1.3);
  room.visible = o > 0.01;
  glowLine.material.opacity = (0.75 + 0.25 * Math.sin(t * 1.7)) * (1 - o * 0.6);
  spill.material.opacity = Math.min(1, (0.85 + o * 0.15) * k); spill.scale.set(1, 1 + o * 0.9, 1); spill.position.z = -10.05 + 0.8 * (1 + o * 0.9);
  if (!room.visible) return;
  if (blueOn) light.intensity = 6 + Math.sin(t * 1.3) * 1.2; aura.scale.setScalar(0.7 * k + 0.05);
  const p = motes.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { let y = p.getY(i) + dt * (0.08 + (i % 5) * 0.02); if (y > R.h) y = 0.1; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t * 0.7 + i) * dt * 0.03); }
  p.needsUpdate = true;
  if (lifted && liftT >= 0) {
    const from = lifted.userData.from, up = from.clone().add(new THREE.Vector3(0, 0.55, 0.15));
    if (liftT < 2.2) {                                     // rise and glow, then show what it brings
      liftT = Math.min(2.0, liftT + dt); const e = Math.min(1, liftT / 1.6), s = e * e * (3 - 2 * e);
      lifted.position.lerpVectors(from, up, s); lifted.rotation.y += dt * 1.2; lifted.rotation.x += dt * 0.5;
      lifted.material.emissiveIntensity = s * 0.9;
      if (liftT >= 2.0 && !card) { liftT = 2.0; showCard(lifted.userData.pick); }
    } else if (liftT >= 5) {                               // kept: it brightens, drifts towards the visitor and fades
      liftT += dt; const e = Math.min(1, (liftT - 5) / 1.6);
      lifted.position.y += dt * 0.12; lifted.material.emissiveIntensity = 0.9 + e * 1.5; lifted.material.transparent = true; lifted.material.opacity = 1 - e;
      lifted.children[0].material.opacity = 1 - e;
      if (e >= 1) { room.remove(lifted); lifted = null; liftT = -1; }
    } else {                                               // sinking back
      liftT += dt; const e = Math.min(1, (liftT - 2.2) / 1.2), s = e * e * (3 - 2 * e);
      lifted.position.lerpVectors(up, from, s); lifted.material.emissiveIntensity = 0.9 * (1 - s);
      if (e >= 1) { room.remove(lifted); lifted = null; liftT = -1; }
    }
  }
}
