// The Wood of Fear (7 Dec): behind the manor a crooked sign says "The Wood of Fear · if you dare…". Walk past it and you
// are in a dark, dead wood: black twisted trees in a thick fog, a weak light around you, and shadows that lurk between the
// trees, watch you with red eyes, slip away when you come close and sometimes rush at you. A horror sound track loops while you
// are there (drawn live with Web Audio: a low drone, wind, a heartbeat, whispers, distant howls and screams). A small
// "Get out" at the bottom of the screen takes you back to where you came in.
import * as Later from './later.js';   // 7 Dec (night): loads after the first picture
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as Music from './music.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';

// 7 Dec: glass flowers (Mathilda's eight, Blender: flowers/glass_7dec/Glass_Flowers_3D.blend) rise out of the ground now and
// then and glow; click one for a card with a question, in the style of the note in the lift
const QUESTIONS = ['Are you saying yes and then regretting it?', 'If you hear “Who do you think you are?”, will you shrink?', 'Do you let your hands shake and still do what you want?',
  'Are you saying “I don’t mind” and then resenting something?', 'What is playing it safe costing you?', 'Would you like to find out what it’s like to do something you are afraid of doing?',
  'Are you joking around instead of being honest?', 'Are you asking for what you want?', 'Will you tell the truth before resentment tells it for you?', 'Are you trying to prove yourself?',
  'What would you do if you gave it a try?', 'Are you embarrassed by your own ambition?', 'How much of your life is an apology for wanting more?', 'Whose approval are you waiting for?',
  'Which dream did you learn to mock?', 'Are you waiting to feel ready, so you don’t make mistakes?', 'Are you afraid you won’t know how to handle it?', 'If things go badly, can you handle it?',
  'If the fear is still there tomorrow, can you go ahead anyway?', 'Do you people please?', 'Are you saying yes when you really want to say no?'];
const FL = { list: [], t: 3, bag: [], light: null, note: null };
function nextQuestion() { if (!FL.bag.length) FL.bag = QUESTIONS.map((q, i) => i).sort(() => Math.random() - 0.5); return QUESTIONS[FL.bag.pop()]; }
function showNote(text) {   // the card, as the gold note in the lift
  if (!FL.note) { FL.note = document.createElement('div'); FL.note.className = 'fear-note';
    const st = document.createElement('style'); st.textContent = '.fear-note{position:fixed;left:50%;top:66%;transform:translate(-50%,-90%) scale(.96);z-index:31;background:#fbf5e6;border:3px solid #c9a24e;border-radius:6px;padding:14px 34px 14px 22px;width:min(310px,80vw);box-sizing:border-box;box-shadow:0 18px 50px #0009;opacity:0;transition:opacity .8s,transform .8s;pointer-events:none;cursor:pointer}.fear-note.on{opacity:1;transform:translate(-50%,-50%) scale(1);pointer-events:auto}.fear-note p{margin:0;font:500 clamp(15px,2.1vw,19px) Georgia,"Times New Roman",serif;letter-spacing:.01em;line-height:1.3;text-align:center;background:linear-gradient(180deg,#b88a2c,#7a5210 55%,#a87a22);-webkit-background-clip:text;background-clip:text;color:transparent}.fear-note .x{position:absolute;top:2px;right:7px;font:600 17px/1 Georgia,serif;color:#a87a22;cursor:pointer;padding:4px;background:none;border:0}.fear-note .x:hover{color:#6e4a10}';
    document.head.appendChild(st); document.body.appendChild(FL.note); FL.note.addEventListener('pointerdown', e => e.stopPropagation()); FL.note.onclick = e => { e.stopPropagation(); FL.note.classList.remove('on'); }; }
  FL.note.innerHTML = '<p></p><button class="x" type="button" aria-label="Close">✕</button>'; FL.note.firstChild.textContent = text;   /* 7 Dec: smaller, it slides down into place, and an x to close it */ FL.note.classList.add('on');
  clearTimeout(FL.note._t); FL.note._t = setTimeout(() => FL.note.classList.remove('on'), 9000);
}
function glowTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function loadFlowers(sc) {
  Later.ready().then(() => fetch('st/rooms/Glass_Flowers.json')).then(r => r.json()).then(j => new Promise((ok, no) => {
    const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', ok, no);
  })).then(gl => {
    const gt = glowTex(); FL.light = new THREE.PointLight(0xffffff, 0, 6, 1.5); sc.add(FL.light);
    for (const root of gl.scene.children.filter(o => /^Flower_/.test(o.name))) {
      let col = null; const mats = [];
      root.traverse(m => { if (!m.isMesh) return; const o = m.material, c = o.color.clone();   // jewel glass that glows from within (no costly refraction)
        if (!col || /Rose|Cornflower|Orchid|Sunflower|Pansy|Poppy|Forget|Lily/.test(o.name)) col = col || c;
        m.material = new THREE.MeshStandardMaterial({ color: c, roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.95, emissive: c.clone().multiplyScalar(0.9), emissiveIntensity: 0.4, fog: false }); m.renderOrder = 12; mats.push(m.material); });   // shines through the mist
      const holder = new THREE.Group(); holder.visible = false; root.position.set(0, 0, 0); holder.add(root); sc.add(holder);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: gt, color: col || new THREE.Color(1, 0.8, 0.4), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      glow.scale.setScalar(1.6); glow.position.y = 0.15; glow.renderOrder = 11; holder.add(glow);
      holder.traverse(m => { m.userData.flower = holder; });
      FL.list.push({ holder, mats, glow, col: col || new THREE.Color(1, 0.8, 0.4), state: 'off', t: 0, life: 0 });
    }
  }).catch(e => console.warn('glass flowers', e));
}
function tickFlowers(dt, p) {
  if (!FL.list.length) return;
  FL.t -= dt; const fx = Math.sin(p.yaw), fz = -Math.cos(p.yaw);
  if (FL.t <= 0) { FL.t = 1.8 + Math.random() * 2.5; const f = FL.list.filter(q => q.state === 'off')[(Math.random() * 8) | 0];
    if (f && FL.list.filter(q => q.state !== 'off').length < 5) { for (let k = 0; k < 8; k++) { const a = Math.atan2(fz, fx) + (Math.random() - 0.5) * 1.6, r = 2.2 + Math.random() * 3.2, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
      if (Math.hypot(x, z) < R - 1 && !blocked(x, z)) { f.holder.position.set(x, 0, z); f.holder.rotation.set(0, Math.atan2(p.x - x, p.z - z), 0); f.holder.children[0].rotation.set(0.75, Math.random() * 0.6 - 0.3, 0); f.state = 'rise'; f.t = 0; f.life = 9 + Math.random() * 6; f.holder.visible = true; break; } } } }   // its face tipped up towards you
  let best = null;
  for (const f of FL.list) { if (f.state === 'off') continue; f.t += dt;
    const k = f.state === 'rise' ? Math.min(1, f.t / 5.6) : f.state === 'sink' ? Math.max(0, 1 - f.t / 1.2) : 1, e = k * k * (3 - 2 * k), pulse = 0.5 + 0.5 * Math.sin(f.t * 2.4);
    f.holder.position.y = -0.08 + 0.62 * e;   /* 7 Dec: up out of the mist */ f.holder.scale.setScalar(0.1 * (0.2 + 0.8 * e));   /* 7 Dec: a fifth of the size */   // it rises out of the ground to about knee height
    for (const m of f.mats) m.emissiveIntensity = (0.35 + 0.9 * pulse) * e;
    f.glow.material.opacity = (0.7 + 0.3 * pulse) * e; f.glow.scale.setScalar(2.6 + 1.0 * pulse);
    if (f.state === 'rise' && k >= 1) { f.state = 'on'; f.t = 0; }
    else if (f.state === 'on' && f.t > f.life) { f.state = 'sink'; f.t = 0; }
    else if (f.state === 'sink' && k <= 0) { f.state = 'off'; f.holder.visible = false; }
    const d = Math.hypot(f.holder.position.x - p.x, f.holder.position.z - p.z); if (f.state !== 'off' && (!best || d < best.d)) best = { f, d, e, pulse }; }
  if (FL.light) { if (best) { FL.light.position.set(best.f.holder.position.x, 0.6, best.f.holder.position.z); FL.light.color.copy(best.f.col); FL.light.intensity = (1.2 + 1.5 * best.pulse) * best.e; } else FL.light.intensity = 0; }
}
export function handleClick(ray) {
  const vis = FL.list.filter(f => f.state !== 'off').map(f => f.holder); if (!vis.length) return null;
  const h = ray.intersectObjects(vis, true).find(x => !x.object.isSprite); if (!h || h.distance > 14) return null;
  showNote(nextQuestion()); return 'A question from the glass flower';
}

export const SIGN = { x: -9.1, z: -27.0 };   // 7 Dec: in line with the kitchen's garden doors again          // in the garden, behind the kitchen, facing the house
export const R = 36;                                  // how far you can walk in the wood
let rs = 666; const rnd = () => (rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0) / 4294967296;
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ---------------------------------------------------------------- the sign in the garden
export function sign(garden) {
  const g = new THREE.Group(); g.position.set(SIGN.x, 0, SIGN.z); g.rotation.y = 0.08; garden.add(g);
  const wood = new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 0.95, emissive: 0x0e0a07 });
  for (const sx of [-1.65, 1.65]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.3, 0.18), wood); p.position.set(sx, 2.1, 0); p.rotation.z = sx * 0.02; g.add(p); }   // 7 Dec: a gateway: two tall posts you walk in between
  const beam = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.16, 0.2), wood); beam.position.set(0, 4.15, 0); g.add(beam);
  const t = canvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = '#2b2119'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(0,0,0,${0.2 + rnd() * 0.2})`; c.fillRect(0, i * 58 + rnd() * 6, w, 3); }   // planks
    for (let i = 0; i < 900; i++) { c.strokeStyle = `rgba(${rnd() < 0.5 ? '10,6,4' : '70,55,40'},${0.15 + rnd() * 0.25})`; c.lineWidth = 1; c.beginPath(); const x = rnd() * w, y = rnd() * h; c.moveTo(x, y); c.lineTo(x + 20 + rnd() * 60, y + (rnd() - 0.5) * 3); c.stroke(); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold 118px "Chiller","Creepster","Papyrus",Georgia,serif'; c.shadowColor = '#000'; c.shadowBlur = 10;
    c.shadowColor = '#ff2010'; c.shadowBlur = 28; c.fillStyle = '#ff2a1e'; c.fillText('The Wood of Fear', w / 2, 200); c.shadowBlur = 10; c.shadowColor = '#000';   // 7 Dec: lit in the arrow's red
    for (let i = 0; i < 26; i++) { const x = 140 + rnd() * 740, y = 230 + rnd() * 20, L = 20 + rnd() * 70; const gr = c.createLinearGradient(0, y, 0, y + L); gr.addColorStop(0, 'rgba(160,15,12,.9)'); gr.addColorStop(1, 'rgba(160,15,12,0)'); c.fillStyle = gr; c.fillRect(x, y, 3 + rnd() * 4, L); }   // dripping paint
    c.font = 'italic 64px "Chiller","Creepster",Georgia,serif'; c.fillStyle = '#d8d0c0'; c.fillText('if you dare…', w / 2, 380);
  });
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.15, 0.07), [wood, wood, wood, wood, new THREE.MeshBasicMaterial({ map: t, fog: false, toneMapped: false, color: 0xcfc4bc }), wood]);   // 7 Dec: seen through the haze
  board.position.set(0, 3.45, 0.12); board.rotation.z = -0.03; board.scale.set(1.3, 1.1, 1); g.add(board);   // high up, so you walk in under it
  const glow = new THREE.PointLight(0xff2a14, 4, 9, 1.6); glow.position.set(0, 3.0, 1.4); g.add(glow); S.signGlow = glow;   // 7 Dec: a strong red light on it, pulsing with the arrow
  { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 6, 64, 64, 64); gr.addColorStop(0, 'rgba(255,40,20,0.75)'); gr.addColorStop(1, 'rgba(255,20,10,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }));
    halo.position.set(0, 3.45, 0.06); g.add(halo); S.signHalo = halo;
    const neon = new THREE.MeshBasicMaterial({ color: 0xff2a14, fog: false, toneMapped: false }); S.neon = neon;   // a red neon tube round the board
    for (const [w2, h2, x2, y2] of [[3.05, 0.035, 0, 4.1], [3.05, 0.035, 0, 2.8], [0.035, 1.33, -1.51, 3.45], [0.035, 1.33, 1.51, 3.45]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w2, h2, 0.03), neon); b.position.set(x2, y2, 0.18); g.add(b); } }
  // a red neon arrow hanging under the sign, pointing down into the way in
  const sh = new THREE.Shape(); sh.moveTo(-0.11, 0.5); sh.lineTo(0.11, 0.5); sh.lineTo(0.11, 0.05); sh.lineTo(0.3, 0.05); sh.lineTo(0, -0.35); sh.lineTo(-0.3, 0.05); sh.lineTo(-0.11, 0.05); sh.closePath();
  const arrow = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.03, 0.02), side: THREE.DoubleSide, toneMapped: false, fog: false }));
  arrow.position.set(0, 2.35, 0.14); g.add(arrow); S.arrow = arrow;
  for (const sx of [-0.06, 0.06]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.35, 4), new THREE.MeshBasicMaterial({ color: 0x111111 })); w.position.set(sx, 2.98, 0.14); g.add(w); }
  // a few dead black trees behind it: the edge of the wood
  { const gs = []; for (let i = 0; i < 9; i++) { const t = deadTree(4 + rnd() * 3); t.rotateY(rnd() * 6.28); t.translate((i % 2 ? -1 : 1) * (2.6 + rnd() * 3), 0, -1.5 - rnd() * 4); gs.push(t); }
    g.add(new THREE.Mesh(mergeGeometries(gs), new THREE.MeshStandardMaterial({ color: 0x0d0b0a, roughness: 1 }))); }
  return g;
}

// ---------------------------------------------------------------- the wood
const S = { dark: 10, black: null, clouds: [], cloudT: 4, scene: null, trees: [], shades: [], eyes: [], t: 0, lamp: null, mist: null, scare: 8, audio: null, ui: null, onOut: null };
function deadTree(h) {   // a black, bare, crooked tree: a leaning trunk and a few clawing branches
  const gs = [], lean = (rnd() - 0.5) * 0.25;
  const tr = new THREE.CylinderGeometry(0.06, 0.22, h, 6); tr.translate(0, h / 2, 0); tr.rotateZ(lean); gs.push(tr);
  const n = 4 + (rnd() * 4 | 0);
  for (let i = 0; i < n; i++) { const L = 0.8 + rnd() * 1.8, b = new THREE.CylinderGeometry(0.015, 0.06, L, 4); b.translate(0, L / 2, 0); b.rotateZ((rnd() < 0.5 ? -1 : 1) * (0.6 + rnd() * 0.8)); b.rotateY(rnd() * 6.28);
    const y = h * (0.45 + rnd() * 0.5); b.translate(-Math.sin(lean) * y, y * Math.cos(lean), 0); gs.push(b); }
  return mergeGeometries(gs.map(g => g.toNonIndexed()));
}
function cloudTex() {   // a black, billowing cloud with smoky fingers reaching down
  return canvasTex(256, 384, (c, w, h) => {
    c.filter = 'blur(6px)';
    for (let i = 0; i < 40; i++) { const x = 128 + (rnd() - 0.5) * 150, y = 60 + rnd() * 110, r = 30 + rnd() * 45; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    c.filter = 'blur(4px)'; c.lineCap = 'round';
    for (let f = 0; f < 6; f++) { let x = 60 + f * 28 + (rnd() - 0.5) * 16, y = 150; c.lineWidth = 16 - f % 3 * 3; c.strokeStyle = 'rgba(0,0,0,.85)'; c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += (rnd() - 0.5) * 28 + (x < 128 ? -4 : 4); y += 30 + rnd() * 10; c.lineWidth *= 0.82; c.lineTo(x, y); } c.stroke(); }
  });
}
function whoosh() {
  const A = S.audio; if (!A) return; const { ctx, dry, wet } = A, t = ctx.currentTime;
  const n = ctx.createBufferSource(); n.buffer = A.noise; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 2; bp.frequency.setValueAtTime(2200, t); bp.frequency.exponentialRampToValueAtTime(180, t + 0.9);
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5, t + 0.5); g.gain.exponentialRampToValueAtTime(0.001, t + 1.3);
  n.connect(bp); bp.connect(g); g.connect(dry); g.connect(wet); n.start(t, Math.random() * 2); n.stop(t + 1.4);
}
function shadeTex() {   // a tall thin figure, blurred at the edges, long arms, two red eyes
  return canvasTex(128, 256, (c, w, h) => {
    c.filter = 'blur(3px)'; c.fillStyle = 'rgba(0,0,0,.95)';
    c.beginPath(); c.ellipse(64, 40, 16, 22, 0, 0, 7); c.fill();                       // head
    c.beginPath(); c.moveTo(44, 62); c.quadraticCurveTo(64, 50, 84, 62); c.lineTo(92, 160); c.lineTo(80, 250); c.lineTo(48, 250); c.lineTo(36, 160); c.closePath(); c.fill();   // body
    c.lineWidth = 7; c.strokeStyle = 'rgba(0,0,0,.9)'; c.beginPath(); c.moveTo(46, 70); c.quadraticCurveTo(22, 130, 18, 205); c.moveTo(82, 70); c.quadraticCurveTo(106, 130, 112, 200); c.stroke();   // long arms
    c.filter = 'none'; for (const ex of [56, 72]) { const g = c.createRadialGradient(ex, 38, 0, ex, 38, 7); g.addColorStop(0, 'rgba(255,40,20,1)'); g.addColorStop(1, 'rgba(255,0,0,0)'); c.fillStyle = g; c.fillRect(ex - 8, 30, 16, 16); }
  });
}
function eyesTex() { return canvasTex(64, 32, (c) => { for (const ex of [20, 44]) { const g = c.createRadialGradient(ex, 16, 0, ex, 16, 9); g.addColorStop(0, 'rgba(255,230,120,1)'); g.addColorStop(0.4, 'rgba(255,80,20,.8)'); g.addColorStop(1, 'rgba(255,0,0,0)'); c.fillStyle = g; c.fillRect(ex - 10, 6, 20, 20); } }); }
export function build() {
  const sc = new THREE.Scene(); S.scene = sc;
  sc.background = new THREE.Color(0x1b2029); sc.fog = new THREE.FogExp2(0x1b2029, 0.075);   // a cold grey mist, so the black trees and the shadows stand out against it
  sc.add(new THREE.HemisphereLight(0x1e2a3c, 0x050403, 0.55));
  const moon = new THREE.DirectionalLight(0x8090b0, 0.25); moon.position.set(-10, 20, -6); sc.add(moon);
  S.lamp = new THREE.PointLight(0xc8b898, 2.2, 9, 1.6); sc.add(S.lamp);   // the little light you carry
  const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshStandardMaterial({ roughness: 1, map: canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#16140f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { const v = 10 + rnd() * 30 | 0; c.fillStyle = `rgb(${v},${v - 2},${v - 5})`; c.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 5, 1 + rnd() * 3); } }) }));
  ground.material.map.wrapS = ground.material.map.wrapT = THREE.RepeatWrapping; ground.material.map.repeat.set(14, 14); ground.rotation.x = -Math.PI / 2; sc.add(ground);
  const gs = [];
  for (let i = 0; i < 340; i++) { const a = rnd() * 6.28, r = 2.5 + Math.sqrt(rnd()) * 56; const x = Math.cos(a) * r, z = Math.sin(a) * r - 2; if (Math.abs(x) < 1.6 && z > -1 && z < 4) continue;
    const g = deadTree(3.5 + rnd() * 6); g.rotateY(rnd() * 6.28); g.translate(x, 0, z); gs.push(g); S.trees.push({ x, z }); }
  sc.add(new THREE.Mesh(mergeGeometries(gs), new THREE.MeshStandardMaterial({ color: 0x0b0a09, roughness: 1 })));
  // mist creeping over the ground
  const N = 500, mp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = rnd() * 6.28, r = rnd() * 30; mp.set([Math.cos(a) * r, 0.2 + rnd() * 0.9, Math.sin(a) * r], i * 3); }
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  S.mist = new THREE.Points(mg, new THREE.PointsMaterial({ size: 3.2, transparent: true, opacity: 0.22, depthWrite: false, color: 0x8a92a2, map: canvasTex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }) })); sc.add(S.mist);
  // the shadows that lurk, and eyes in the dark
  const st = shadeTex(), et = eyesTex();
  for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, transparent: true, opacity: 0, depthWrite: false, fog: false, color: 0x000000 }));
    s.scale.set(1.15, 2.4, 1); s.center.set(0.5, 0); sc.add(s); S.shades.push({ s, a: rnd() * 6.28, r: 9 + rnd() * 6, k: 0, want: 0, wait: rnd() * 6, life: 0 }); }
  const ct = cloudTex();   // 7 Dec: black clouds that come down fast from above, reach for you and vanish
  for (let i = 0; i < 4; i++) { const parts = []; for (let k = 0; k < 3; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: ct, transparent: true, opacity: 0, depthWrite: false, fog: false, color: 0x000000 })); sp.center.set(0.5, 0.15); sp.visible = false; sc.add(sp); parts.push(sp); }
    S.clouds.push({ parts, t: -1, from: new THREE.Vector3(), to: new THREE.Vector3() }); }
  for (let i = 0; i < 16; i++) { const e = new THREE.Sprite(new THREE.SpriteMaterial({ map: et, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); e.scale.set(0.46, 0.23, 1); sc.add(e); S.eyes.push({ e, t: rnd() * 10, on: 0 }); }
  loadFlowers(sc);
  return sc;
}
export function blocked(x, z) { if (Math.hypot(x, z) > R) return true; for (const t of S.trees) if (Math.abs(t.x - x) < 0.5 && Math.abs(t.z - z) < 0.5 && Math.hypot(t.x - x, t.z - z) < 0.42) return true; return false; }

// ---------------------------------------------------------------- every frame in the wood
export function signTick(t) { if (S.arrow) { const pu = 0.5 + 0.5 * Math.sin(t * 3.4); S.arrow.position.y = 2.35 + Math.sin(t * 3) * 0.06; S.arrow.scale.setScalar(1 + 0.12 * pu); S.arrow.material.color.setRGB(0.7 + 0.5 * pu, 0.04, 0.02);   // 7 Dec: the arrow pulses, the sign glows with it
  if (S.signGlow) S.signGlow.intensity = 2.5 + 3 * pu; if (S.signHalo) S.signHalo.material.opacity = 0.55 + 0.45 * pu; if (S.neon) S.neon.color.setRGB(0.75 + 0.45 * pu, 0.08 + 0.06 * pu, 0.04); } }
export function tick(dt, p, camera) {
  if (!S.scene) return; S.t += dt;
  if (S.ui && !S.ui.hidden) { S.dark -= dt; if (S.dark <= 0) { S.dark = 16 + Math.random() * 18; blackout(); } }   // 7 Dec: now and then the whole screen goes black for a second
  S.lamp.position.set(p.x, 1.6, p.z); S.lamp.intensity = 2.0 + 0.35 * Math.sin(S.t * 9) * Math.sin(S.t * 2.3) + (Math.random() < 0.01 ? -1.2 : 0);   // it flickers
  const fx = Math.sin(p.yaw), fz = -Math.cos(p.yaw);   // the way you are facing
  for (const h of S.shades) {   // a shadow appears between the trees, watches, drifts, and is gone when you come near
    h.wait -= dt;
    if (h.want === 0 && h.wait <= 0) { h.a = Math.atan2(fz, fx) + (Math.random() - 0.5) * 2.6; h.r = 7 + Math.random() * 8; h.want = 1; h.life = 3 + Math.random() * 6; }
    if (h.want === 1) { h.life -= dt; h.a += dt * 0.05 * (h.r > 9 ? 1 : -1); const x = p.x + Math.cos(h.a) * h.r, z = p.z + Math.sin(h.a) * h.r; h.s.position.set(x, 0, z);
      if (h.life <= 0 || Math.hypot(x - p.x, z - p.z) < 4) { h.want = 0; h.wait = 2 + Math.random() * 7; } }
    h.k += ((h.want ? 0.85 : 0) - h.k) * Math.min(1, dt * (h.want ? 0.9 : 5)); h.s.material.opacity = h.k * (0.85 + 0.15 * Math.sin(S.t * 13 + h.a));
  }
  for (const e of S.eyes) {   // eyes that open in the dark, blink, and close
    e.t -= dt; if (e.t <= 0) { if (e.on) { e.on = 0; e.t = 2 + Math.random() * 8; } else { e.on = 1; e.t = 1.5 + Math.random() * 4; const a = Math.random() * 6.28, r = 6 + Math.random() * 12; e.e.position.set(p.x + Math.cos(a) * r, 0.9 + Math.random() * 1.4, p.z + Math.sin(a) * r); } }
    const blink = Math.sin(S.t * 3 + e.t * 5) > 0.97 ? 0 : 1; e.e.material.opacity += ((e.on ? blink : 0) - e.e.material.opacity) * Math.min(1, dt * 6);
  }
  S.cloudT -= dt;
  if (S.cloudT <= 0) { S.cloudT = 4 + Math.random() * 6; const c = S.clouds.find(q => q.t < 0);
    if (c) { const a = Math.atan2(fz, fx) + (Math.random() - 0.5) * 1.1, d0 = 4 + Math.random() * 3, d1 = 1.7 + Math.random() * 0.8;
      c.from.set(p.x + Math.cos(a) * d0, 10 + Math.random() * 3, p.z + Math.sin(a) * d0); c.to.set(p.x + Math.cos(a) * d1, 1.0 + Math.random() * 0.4, p.z + Math.sin(a) * d1); c.t = 0; c.parts.forEach(sp => sp.visible = true); whoosh(); } }
  for (const c of S.clouds) { if (c.t < 0) continue; c.t += dt;
    const T = c.t, down = Math.min(1, T / 0.75), e = down * down * (3 - 2 * down), fade = T < 1.05 ? 1 : Math.max(0, 1 - (T - 1.05) / 0.35);
    c.parts.forEach((sp, k) => { const lag = Math.max(0, e - k * 0.12); sp.position.lerpVectors(c.from, c.to, lag); sp.position.y += k * 0.9 * (1 - e) + k * 0.5;
      const sc = (1.6 + e * 1.8) * (1 - k * 0.15) * (T > 1.05 ? 1 + (T - 1.05) * 1.5 : 1); sp.scale.set(sc * 0.75 + Math.sin(T * 9 + k) * 0.08, sc * (1.1 + 0.25 * Math.sin(T * 6 + k)), 1);
      sp.material.opacity = 0.95 * Math.min(1, T * 5) * fade * (1 - k * 0.2); });
    if (T > 1.45) { c.t = -1; c.parts.forEach(sp => { sp.visible = false; sp.material.opacity = 0; }); } }
  tickFlowers(dt, p);
  S.mist.position.set(p.x * 0.6, 0, p.z * 0.6); S.mist.rotation.y += dt * 0.02;
  S.scare -= dt;   // now and then: one rushes at you, with a scream
  if (S.scare <= 0) { S.scare = 18 + Math.random() * 20; const h = S.shades[0]; h.a = Math.atan2(fz, fx) + (Math.random() - 0.5) * 0.4; h.r = 3.2; h.want = 1; h.life = 0.7; h.k = 1; h.s.position.set(p.x + Math.cos(h.a) * 3.2, 0, p.z + Math.sin(h.a) * 3.2); scream(1.3); }
}

// ---------------------------------------------------------------- the sound track: drawn live, looping while you are in the wood
function noiseBuf(ctx, sec) { const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
function reverb(ctx) { const len = ctx.sampleRate * 3.5, b = ctx.createBuffer(2, len, ctx.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); } const c = ctx.createConvolver(); c.buffer = b; return c; }
function scream(gain = 0.8) {
  const A = S.audio; if (!A) return; const { ctx, wet, dry } = A, t = ctx.currentTime, dur = 1.4 + Math.random() * 1.2, f0 = 480 + Math.random() * 300, pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  const o = ctx.createOscillator(); o.type = 'sawtooth';
  o.frequency.setValueAtTime(f0 * 0.7, t); o.frequency.exponentialRampToValueAtTime(f0 * 2.1, t + 0.18); o.frequency.exponentialRampToValueAtTime(f0 * 1.7, t + dur * 0.6); o.frequency.exponentialRampToValueAtTime(f0 * 0.6, t + dur);
  const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 6 + Math.random() * 3; vg.gain.value = f0 * 0.06; vib.connect(vg); vg.connect(o.frequency);
  const n = ctx.createBufferSource(); n.buffer = A.noise; const ng = ctx.createGain(); ng.gain.value = 0.35; n.connect(ng);
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.08); g.gain.setValueAtTime(gain, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  const mix = ctx.createGain(); o.connect(mix); ng.connect(mix);
  for (const [f, q, k] of [[900, 6, 1], [2300, 8, 0.7], [3400, 10, 0.4]]) { const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; const kg = ctx.createGain(); kg.gain.value = k * 2.2; mix.connect(bp); bp.connect(kg); kg.connect(g); }   // a voice, roughly
  if (pan) { pan.pan.value = Math.random() * 1.6 - 0.8; g.connect(pan); pan.connect(dry); pan.connect(wet); } else { g.connect(dry); g.connect(wet); }
  o.start(t); vib.start(t); n.start(t); o.stop(t + dur + 0.1); vib.stop(t + dur + 0.1); n.stop(t + dur + 0.1);
}
function whisper() {
  const A = S.audio; if (!A) return; const { ctx, wet, dry } = A, t = ctx.currentTime, dur = 1.5 + Math.random() * 2;
  const n = ctx.createBufferSource(); n.buffer = A.noise; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2500 + Math.random() * 2500; bp.Q.value = 3;
  const g = ctx.createGain(); g.gain.value = 0; const tr = ctx.createOscillator(), tg = ctx.createGain(); tr.frequency.value = 5 + Math.random() * 6; tg.gain.value = 0.12; tr.connect(tg); tg.connect(g.gain);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.14, t + 0.3); g.gain.linearRampToValueAtTime(0, t + dur);
  const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null; n.connect(bp); bp.connect(g); if (pan) { pan.pan.value = Math.random() < 0.5 ? -0.9 : 0.9; g.connect(pan); pan.connect(dry); pan.connect(wet); } else g.connect(dry);
  n.start(t, Math.random() * 3); tr.start(t); n.stop(t + dur); tr.stop(t + dur);
}
function howl() {
  const A = S.audio; if (!A) return; const { ctx, wet } = A, t = ctx.currentTime, dur = 3 + Math.random() * 2, f = 300 + Math.random() * 120;
  const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(f * 0.7, t); o.frequency.linearRampToValueAtTime(f * 1.3, t + 0.8); o.frequency.linearRampToValueAtTime(f * 1.15, t + dur * 0.7); o.frequency.linearRampToValueAtTime(f * 0.6, t + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.2, t + 0.6); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(g); g.connect(wet); o.start(t); o.stop(t + dur);
}
function screech() {   // a dissonant, metallic stab
  const A = S.audio; if (!A) return; const { ctx, wet, dry } = A, t = ctx.currentTime;
  for (const f of [1870, 1990, 2260, 3150]) { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 0.94, t + 1.6);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.05); g.gain.exponentialRampToValueAtTime(0.001, t + 1.8); o.connect(g); g.connect(dry); g.connect(wet); o.start(t); o.stop(t + 1.9); }
}
function startSound() {
  if (S.audio) return; const B = Music.bus(); if (!B) return; const { ctx, out } = B; out.gain.value = 0.9;
  const dry = ctx.createGain(), wet = ctx.createGain(), rv = reverb(ctx); dry.gain.value = 0.8; wet.gain.value = 0.6; dry.connect(out); wet.connect(rv); rv.connect(out);
  const A = S.audio = { ctx, out, dry, wet, noise: noiseBuf(ctx, 4), nodes: [], timers: [] };
  // the drone: deep, beating, under a slowly breathing filter
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; lp.Q.value = 6; const dg = ctx.createGain(); dg.gain.value = 0.22; lp.connect(dg); dg.connect(dry); dg.connect(wet);
  for (const f of [41.2, 41.9, 61.7, 87.3]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(); A.nodes.push(o); }
  const lf = ctx.createOscillator(), lfg = ctx.createGain(); lf.frequency.value = 0.07; lfg.gain.value = 160; lf.connect(lfg); lfg.connect(lp.frequency); lf.start(); A.nodes.push(lf);
  // the wind
  const wn = ctx.createBufferSource(); wn.buffer = A.noise; wn.loop = true; const wb = ctx.createBiquadFilter(); wb.type = 'bandpass'; wb.frequency.value = 500; wb.Q.value = 1.4; const wg = ctx.createGain(); wg.gain.value = 0.16;
  const wl = ctx.createOscillator(), wlg = ctx.createGain(); wl.frequency.value = 0.11; wlg.gain.value = 320; wl.connect(wlg); wlg.connect(wb.frequency);
  wn.connect(wb); wb.connect(wg); wg.connect(dry); wn.start(); wl.start(); A.nodes.push(wn, wl);
  // a heartbeat
  const beat = () => { if (!S.audio) return; const t = ctx.currentTime; for (const d of [0, 0.28]) { const o = ctx.createOscillator(); o.frequency.setValueAtTime(62, t + d); o.frequency.exponentialRampToValueAtTime(38, t + d + 0.18); const g = ctx.createGain(); g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(d ? 0.35 : 0.5, t + d + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.25); o.connect(g); g.connect(dry); o.start(t + d); o.stop(t + d + 0.3); } };
  A.timers.push(setInterval(beat, 1050));
  // and the things in the dark
  const events = () => { if (!S.audio) return; const r = Math.random(); if (r < 0.38) scream(0.55 + Math.random() * 0.35); else if (r < 0.62) whisper(); else if (r < 0.82) howl(); else screech();
    A.timers.push(setTimeout(events, 3500 + Math.random() * 6500)); };
  A.timers.push(setTimeout(events, 1800));
}
function stopSound() {
  const A = S.audio; if (!A) return; S.audio = null; A.timers.forEach(t => { clearInterval(t); clearTimeout(t); });
  A.out.gain.setTargetAtTime(0, A.ctx.currentTime, 0.3); setTimeout(() => { A.nodes.forEach(n => { try { n.stop(); } catch (e) {} }); A.out.disconnect(); }, 1500);
}

// ---------------------------------------------------------------- in and out
function blackout() {
  if (!S.black) { S.black = document.createElement('div'); Object.assign(S.black.style, { position: 'fixed', inset: '0', background: '#000', zIndex: '29', opacity: '0', pointerEvents: 'none', transition: 'opacity .12s' }); document.body.appendChild(S.black); }
  S.black.style.transition = 'opacity .12s'; S.black.style.opacity = '1';
  clearTimeout(S.black._t); S.black._t = setTimeout(() => { S.black.style.transition = 'opacity .7s'; S.black.style.opacity = '0'; }, 1000);
}
export function enter(onOut) {
  S.onOut = onOut; S.scare = 9; S.dark = 7 + Math.random() * 6; FL.t = 1.2; startSound();
  if (!S.ui) { S.ui = document.createElement('button'); S.ui.type = 'button'; S.ui.textContent = 'Get out';
    Object.assign(S.ui.style, { position: 'fixed', left: '50%', bottom: '10px', transform: 'translateX(-50%)', zIndex: '30', padding: '6px 18px', font: '600 15px Georgia,serif', letterSpacing: '.08em',
      color: '#f1d6c8', background: 'rgba(60,4,6,.82)', border: '1px solid #b3120e', borderRadius: '18px', cursor: 'pointer', boxShadow: '0 0 18px rgba(179,18,14,.55)' });
    S.ui.addEventListener('pointerdown', e => e.stopPropagation()); S.ui.addEventListener('click', e => { e.stopPropagation(); if (S.onOut) S.onOut(); });
    document.body.appendChild(S.ui); }
  S.ui.hidden = false;
  { const bar = document.querySelector('select') && document.querySelector('select').closest('nav,section,.panel,div'), top = bar ? bar.getBoundingClientRect().top : innerHeight;   // 7 Dec: just above the toolbar, so it never hides behind it or the footer (phones)
    S.ui.style.bottom = Math.max(10, innerHeight - top + 8) + 'px'; }
}
export function leave() { stopSound(); if (S.black) { clearTimeout(S.black._t); S.black.style.opacity = '0'; } if (S.ui) S.ui.hidden = true; if (FL.note) FL.note.classList.remove('on'); }
export const inside = () => !!S.audio || (S.ui && !S.ui.hidden);
export function _state() { return { flowers: FL.list.filter(f => f.state !== 'off').length, loaded: FL.list.length, clouds: S.clouds.filter(c => c.t >= 0).length, shades: S.shades.filter(h => h.k > 0.3).length, eyes: S.eyes.filter(e => e.on).length, sound: !!S.audio }; }
