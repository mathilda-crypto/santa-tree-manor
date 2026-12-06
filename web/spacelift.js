// The lift to space (6 Dec): a new top stop on the lift's panel. The doors close, the cabin rises, and behind a fade the
// open lift cage stands in orbit: Mathilda's planet panorama all round, the eight planets from Blender (st/jet/Planets.json),
// the Earth turning slowly under the glass floor, the Sun off to one side. Drag (or use the arrows) to look around; the
// button takes the lift back down to the hall. It has its own renderer on top of the page, like the Gulfstream's flights.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';

let V = null;
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
export function earthTex() {   // oceans, land and clouds, made in the browser (fine enough for the part you look down on)
  return canvasTex(1024, 512, (g, W0, H0) => {   // 6 Dec: half size (drawn at half scale): much quicker to make, the same look from the cage
    g.scale(0.5, 0.5); const W = W0 * 2, H = H0 * 2;
    const sea = g.createLinearGradient(0, 0, 0, H); sea.addColorStop(0, '#0f3570'); sea.addColorStop(0.5, '#1b66b3'); sea.addColorStop(1, '#0f3570'); g.fillStyle = sea; g.fillRect(0, 0, W, H);
    let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const blob = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); const n = 18; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, rr = r * (0.55 + rnd() * 0.6); g.lineTo(x + Math.cos(a) * rr * 1.5, y + Math.sin(a) * rr); } g.fill(); };
    g.filter = 'blur(1.5px)';
    for (let i = 0; i < 10; i++) {   // continents: clusters of smaller patches, green with sandy and darker parts
      const cx = rnd() * W, cy = H * (0.2 + rnd() * 0.6), size = 40 + rnd() * 110;
      for (let k = 0; k < 14; k++) blob(cx + (rnd() - 0.5) * size * 2.4, cy + (rnd() - 0.5) * size * 1.3, size * (0.25 + rnd() * 0.45), ['#4f8a45', '#6c9b4a', '#b49b63', '#3f7438', '#8fa25a'][k % 5]);
    }
    g.filter = 'blur(0.5px)'; g.globalAlpha = 0.35; for (let i = 0; i < 600; i++) blob(rnd() * W, rnd() * H, 2 + rnd() * 6, rnd() < 0.5 ? '#2f6e2f' : '#c9b27a');   // texture in the land
    g.globalAlpha = 1; g.filter = 'blur(5px)'; g.fillStyle = '#eef4fb'; g.fillRect(0, 0, W, H * 0.05); g.fillRect(0, H * 0.95, W, H * 0.05);   // ice caps
    g.filter = 'blur(2.5px)'; g.globalAlpha = 0.42; g.fillStyle = '#ffffff';
    for (let i = 0; i < 420; i++) { const x = rnd() * W, y = rnd() * H, w = 14 + rnd() * 90; g.beginPath(); g.ellipse(x, y, w, 4 + rnd() * 11, rnd() * 0.5 - 0.25, 0, Math.PI * 2); g.fill(); }   // clouds
    g.globalAlpha = 1; g.filter = 'none';
  });
}
function build() {
  const c = document.createElement('canvas'); c.className = 'space-ov'; document.body.appendChild(c);
  const st = document.createElement('style'); st.textContent = `.space-ov{position:fixed;inset:0;width:100vw;height:100vh;z-index:30;display:none;background:#000;cursor:grab;touch-action:none}.space-ov.on{display:block}.space-ov.dragging{cursor:grabbing}
.space-hud{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:40;display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 16px 9px;border-radius:14px;background:rgba(14,20,40,.86);border:1px solid #b8924c;color:#f3e6c4;font-family:Georgia,serif;box-shadow:0 10px 30px #0008}
.space-hud[hidden]{display:none}.space-hud b{color:#f6dc9a;font:600 17px Georgia,serif;letter-spacing:.02em}.space-hud button{min-height:42px;padding:0 18px;border-radius:999px;border:1px solid #b8924c;background:#4b4430;color:#f8edd2;font:15px Georgia,serif;cursor:pointer}.space-hud button:hover,.space-hud button:focus-visible{background:#5e5539;outline:none}.space-hud small{font-size:12px;color:#cbb88d}`;
  document.head.appendChild(st);
  const hud = document.createElement('section'); hud.className = 'space-hud'; hud.hidden = true; hud.setAttribute('aria-label', 'Space');
  hud.innerHTML = '<b>✦ Space · 400 km above the manor</b><button type="button" class="sp-back">⬇ Back down to the hall</button><small>Drag to look around · ← → ↑ ↓</small>';
  document.body.appendChild(hud); hud.addEventListener('pointerdown', e => e.stopPropagation());
  const r = new THREE.WebGLRenderer({ canvas: c, antialias: true }); r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, 0.05, 4000);
  // the sky: the planet panorama, and stars
  const pt = new THREE.TextureLoader().load('st/jet/space-stars.webp'); pt.colorSpace = THREE.SRGBColorSpace; pt.wrapS = THREE.RepeatWrapping; pt.repeat.x = -1;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), new THREE.MeshBasicMaterial({ map: pt, side: THREE.BackSide, depthWrite: false, toneMapped: false })); sky.rotation.y = -Math.PI / 2; scene.add(sky);
  const sp = []; for (let i = 0; i < 2400; i++) { const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, R = 1400; sp.push(Math.sqrt(1 - u * u) * Math.cos(a) * R, u * R, Math.sqrt(1 - u * u) * Math.sin(a) * R); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.7, depthWrite: false })));
  // light: the Sun off to the side
  scene.add(new THREE.AmbientLight(0x8090b0, 0.8)); const sun = new THREE.DirectionalLight(0xfff4e0, 3); sun.position.set(-420, 520, -620); scene.add(sun);
  const glow = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 4, 128, 128, 128); gr.addColorStop(0, 'rgba(255,250,235,1)'); gr.addColorStop(0.15, 'rgba(255,236,190,.85)'); gr.addColorStop(0.45, 'rgba(255,200,120,.18)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
  const sunS = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, depthWrite: false, toneMapped: false, transparent: true })); sunS.position.copy(sun.position).setLength(1200); sunS.scale.setScalar(260); scene.add(sunS);
  // the Earth below, with a thin blue rim of air
  const earth = new THREE.Mesh(new THREE.SphereGeometry(420, 64, 32), new THREE.MeshStandardMaterial({ map: (() => { const t = earthTex(); t.anisotropy = 8; return t; })(), roughness: 0.85, metalness: 0 })); const tilt = new THREE.Group(); tilt.position.set(0, -455, -60); tilt.rotation.set(1.25, 0, 0.35); tilt.add(earth); scene.add(tilt);   // the equator turned up towards us
  const air = new THREE.Mesh(new THREE.SphereGeometry(425, 64, 32), new THREE.MeshBasicMaterial({ color: 0x8cc4ff, transparent: true, opacity: 0.45, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending })); air.position.set(0, -455, -60); scene.add(air);
  // the planets (Blender), spread round the sky
  fetch('st/jet/Planets.json').then(x => x.json()).then(j => { const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', gl => { const p = gl.scene; p.scale.setScalar(14);
      p.traverse(o => { if (o.isMesh && /ring/i.test(o.name)) { o.material.transparent = true; o.material.side = THREE.DoubleSide; o.material.depthWrite = false; } });
      p.children.forEach(o => { const rr = Math.hypot(o.position.x, o.position.z), an = Math.atan2(o.position.x, -o.position.z) * 2.6; o.position.x = Math.sin(an) * rr; o.position.z = -Math.cos(an) * rr; o.position.y += 6; });
      p.position.y = -70; scene.add(p); V.planets = p; }); }).catch(e => console.warn('planets', e));
  // the open lift cage you stand in: brass frame, glass floor, the closed lift doors behind you
  const brass = new THREE.MeshStandardMaterial({ color: 0xc09a52, metalness: 0.85, roughness: 0.3 }), cage = new THREE.Group(); scene.add(cage);
  const bar = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), brass); m.position.set(x, y, z); cage.add(m); };
  for (const x of [-1.15, 1.15]) for (const z of [-1.25, 1.25]) bar(0.07, 2.8, 0.07, x, -0.2, z);
  for (const y of [-1.6, 1.2]) { bar(2.37, 0.06, 0.06, 0, y, -1.25); bar(2.37, 0.06, 0.06, 0, y, 1.25); bar(0.06, 0.06, 2.57, -1.15, y, 0); bar(0.06, 0.06, 2.57, 1.15, y, 0); }
  const floor = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.03, 2.5), new THREE.MeshStandardMaterial({ color: 0xbfd8ff, transparent: true, opacity: 0.18, metalness: 0.2, roughness: 0.05, depthWrite: false })); floor.position.y = -1.6; cage.add(floor);
  const doors = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.8, 0.05), new THREE.MeshStandardMaterial({ color: 0x4e492d, metalness: 0.3, roughness: 0.6 })); doors.position.set(0, -0.2, 1.27); cage.add(doors);
  const seam = new THREE.Mesh(new THREE.BoxGeometry(0.02, 2.8, 0.06), brass); seam.position.set(0, -0.2, 1.25); cage.add(seam);
  // 6 Dec: weightless: a few Christmas things tumbling slowly in the cage, and dust drifting past
  const floaters = [], mk = (geo, mat, path) => { const m = new THREE.Mesh(geo, mat); m.userData = path; cage.add(m); floaters.push(m); return m; };
  const bauble = new THREE.Group(); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 16), new THREE.MeshStandardMaterial({ color: 0xd0282f, metalness: 0.15, roughness: 0.22, emissive: 0x3a0608 })); const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 12), brass); cap.position.y = 0.12; bauble.add(b, cap); }
  bauble.userData = { c: [-0.5, -0.42, -0.92], a: [0.28, 0.22, 0.2], w: [0.21, 0.17, 0.13], spin: [0.4, 0.7, 0.2] }; cage.add(bauble); floaters.push(bauble);
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.05 : 0.13, a = i / 10 * Math.PI * 2; i ? star.lineTo(Math.sin(a) * r, Math.cos(a) * r) : star.moveTo(Math.sin(a) * r, Math.cos(a) * r); }
  mk(new THREE.ExtrudeGeometry(star, { depth: 0.03, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01 }), new THREE.MeshStandardMaterial({ color: 0xf2c14e, metalness: 0.2, roughness: 0.3, emissive: 0x5a420a }), { c: [0.42, 0.22, -0.85], a: [0.25, 0.25, 0.2], w: [0.15, 0.19, 0.23], spin: [0.3, 0.9, 0.5] });
  { const gift = new THREE.Group(); gift.add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.2), new THREE.MeshStandardMaterial({ color: 0x2f6e4a, roughness: 0.6 })));
    const rib = new THREE.MeshStandardMaterial({ color: 0xf2d27a, metalness: 0.5, roughness: 0.3 }); gift.add(new THREE.Mesh(new THREE.BoxGeometry(0.205, 0.165, 0.04), rib), new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.165, 0.205), rib));
    gift.userData = { c: [0.45, -0.55, 0.3], a: [0.3, 0.2, 0.35], w: [0.12, 0.2, 0.16], spin: [0.5, 0.3, 0.6] }; cage.add(gift); floaters.push(gift); }
  { const cane = new THREE.Group(), cm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }), stripe = new THREE.MeshStandardMaterial({ color: 0xd2262e, roughness: 0.4 });
    cane.add(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 12), cm)); const hook = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.018, 8, 16, Math.PI), cm); hook.position.set(0.05, 0.14, 0); cane.add(hook);
    for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.006, 6, 12), stripe); r.rotation.x = Math.PI / 2 + 0.4; r.position.y = -0.12 + i * 0.06; cane.add(r); }
    cane.userData = { c: [-0.5, -0.45, 0.45], a: [0.25, 0.3, 0.2], w: [0.18, 0.11, 0.21], spin: [0.6, 0.4, 0.8] }; cage.add(cane); floaters.push(cane); }
  const dp = [], dv = []; for (let i = 0; i < 260; i++) { dp.push((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 14); dv.push((Math.random() - 0.5) * 0.12, (Math.random() - 0.5) * 0.08, (Math.random() - 0.5) * 0.12); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3));
  const dot = canvasTex(32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(230,240,255,1)'); r.addColorStop(1, 'rgba(230,240,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ map: dot, color: 0xcfe0ff, size: 0.03, transparent: true, opacity: 0.6, depthWrite: false })); scene.add(dust);
  const warm = new THREE.PointLight(0xffe2b8, 1.6, 4, 1.5); warm.position.set(0, 1.0, 0); cage.add(warm);   // a lamp in the cage roof
  // 6 Dec (evening): gold handwriting out in space, in front of you as you step out of the lift (fades in)
  const wt = canvasTex(2048, 512, (g, W, H) => { g.textAlign = 'center'; g.textBaseline = 'middle';
    const font = fs => `italic ${fs}px "Snell Roundhand","Brush Script MT","Segoe Script",cursive`;
    const lines = ['Fear of regret must be bigger', 'than fear of rejection']; let fs = 170; g.font = font(fs); while (Math.max(...lines.map(l => g.measureText(l).width)) > 1960 && fs > 90) { fs -= 8; g.font = font(fs); }
    const gr = g.createLinearGradient(0, 60, 0, 450); gr.addColorStop(0, '#fff1b8'); gr.addColorStop(0.45, '#e0b24a'); gr.addColorStop(0.55, '#c8902c'); gr.addColorStop(1, '#ffe39a');
    lines.forEach((l, i) => { const y = 150 + i * 210; g.shadowColor = 'rgba(255,200,90,.85)'; g.shadowBlur = 28; g.fillStyle = gr; g.fillText(l, W / 2, y); g.shadowBlur = 0; g.lineWidth = 3; g.strokeStyle = 'rgba(120,80,10,.6)'; g.strokeText(l, W / 2, y); g.fillText(l, W / 2, y); }); });
  const words = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.8), new THREE.MeshBasicMaterial({ map: wt, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); words.position.set(0, 1.45, -8.5); scene.add(words);
  V = { words, floaters, dust, dv, tYaw: 0, tPitch: 0.02, c, r, scene, cam, hud, earth, air, planets: null, on: false, yaw: 0, pitch: 0.02, t: 0, keys: new Set(), raf: 0, last: 0, onBack: null };
  // looking around: drag, or the arrow keys
  let drag = null;
  c.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw: V.tYaw, pitch: V.tPitch }; c.classList.add('dragging'); c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', e => { if (!drag) return; V.tYaw = drag.yaw + (e.clientX - drag.x) * 0.005; V.tPitch = Math.max(-1.35, Math.min(1.2, drag.pitch + (e.clientY - drag.y) * 0.005)); });
  const up = () => { drag = null; c.classList.remove('dragging'); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  addEventListener('keydown', e => { if (!V.on) return; if (/^Arrow/.test(e.key)) { V.keys.add(e.key); e.preventDefault(); e.stopPropagation(); } if (e.key === 'Escape') back(); }, true);
  addEventListener('keyup', e => V.keys.delete(e.key), true);
  hud.querySelector('.sp-back').onclick = back;
  addEventListener('resize', size);
}
function size() { if (!V) return; V.r.setSize(innerWidth, innerHeight, false); V.cam.aspect = innerWidth / innerHeight; V.cam.updateProjectionMatrix(); }
function loop() {
  V.raf = requestAnimationFrame(loop); if (!V.on) { cancelAnimationFrame(V.raf); V.raf = 0; return; }
  const now = performance.now(), dt = Math.min(0.05, V.last ? (now - V.last) / 1000 : 0.016); V.last = now; V.t += dt; if (V.words.material.opacity < 1) V.words.material.opacity = Math.min(1, V.words.material.opacity + dt * 0.5);
  const k = V.keys; if (k.has('ArrowLeft')) V.tYaw -= dt * 1.1; if (k.has('ArrowRight')) V.tYaw += dt * 1.1; if (k.has('ArrowUp')) V.tPitch = Math.min(1.2, V.tPitch + dt * 0.9); if (k.has('ArrowDown')) V.tPitch = Math.max(-1.35, V.tPitch - dt * 0.9);
  // floating: the view glides after where you look, and you drift and sway a little, weightless
  const gk = Math.min(1, dt * 2.2); V.yaw += (V.tYaw - V.yaw) * gk; V.pitch += (V.tPitch - V.pitch) * gk; const ft = V.t;
  V.cam.position.set(0.09 * Math.sin(ft * 0.31), 0.13 * Math.sin(ft * 0.42) + 0.05 * Math.sin(ft * 0.97), 0.08 * Math.sin(ft * 0.27 + 1));
  V.cam.rotation.set(V.pitch + 0.018 * Math.sin(ft * 0.36), -V.yaw + 0.02 * Math.sin(ft * 0.21), 0.03 * Math.sin(ft * 0.25), 'YXZ');
  for (const f of V.floaters) { const u = f.userData; f.position.set(u.c[0] + u.a[0] * Math.sin(ft * u.w[0]), u.c[1] + u.a[1] * Math.sin(ft * u.w[1] + 1), u.c[2] + u.a[2] * Math.sin(ft * u.w[2] + 2)); f.rotation.x += dt * u.spin[0]; f.rotation.y += dt * u.spin[1]; f.rotation.z += dt * u.spin[2]; }
  { const p = V.dust.geometry.attributes.position.array; for (let i = 0; i < p.length; i++) { p[i] += V.dv[i] * dt; const lim = i % 3 === 1 ? 5 : 7; if (p[i] > lim) p[i] -= 2 * lim; else if (p[i] < -lim) p[i] += 2 * lim; } V.dust.geometry.attributes.position.needsUpdate = true; }
  V.earth.rotation.y += dt * 0.012;
  if (V.planets) V.planets.children.forEach((o, i) => { o.rotation.y += dt * (0.05 + i * 0.013); });
  V.r.render(V.scene, V.cam);
}
// app: arriving in space (the lift's top stop)
// 6 Dec: made ready while you are still in the lift (built, textures uploaded, shaders compiled), so arriving is smooth
export function prepare() {
  if (V) return; build(); size();
  try { V.r.compile(V.scene, V.cam); V.r.render(V.scene, V.cam); } catch (e) {}
}
export function open(onBack) {
  if (!V) build(); V.onBack = onBack; V.on = true; V.yaw = V.tYaw = 0; V.pitch = V.tPitch = 0.02; V.words.material.opacity = 0; V.keys.clear(); V.c.classList.add('on'); V.hud.hidden = false; size(); V.last = 0;
  if (!V.raf) loop(); setTimeout(() => V.hud.querySelector('.sp-back').focus(), 50);
}
function back() { if (V && V.on && V.onBack) V.onBack(); }
export function close() { if (!V) return; V.on = false; V.c.classList.remove('on'); V.hud.hidden = true; }
export const on = () => !!(V && V.on);
export function look(yaw, pitch) { if (V) { V.yaw = V.tYaw = yaw; V.pitch = V.tPitch = pitch; } }
export function planetsAt() { if (!V || !V.planets) return null; const v = new THREE.Vector3(); return V.planets.children.map(o => { o.getWorldPosition(v); return [o.name, Math.round(v.x), Math.round(v.y), Math.round(v.z), +(Math.atan2(v.x, -v.z)).toFixed(2)]; }); }
