// 7 Dec: on the salon's coffee table, Mathilda's "Worst Advise AI" laptop (her model, st/rooms/Worst_Advice_Laptop.json), softly glowing.
// Click it to open or close the lid. When it is open, a list of truly terrible Christmas advice floats in the air beside it:
// scroll it with the mouse wheel over it, or click its upper / lower half. And on the wall by the fireplace, her "Be Kind" poster in a black frame.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';

const AT = { x: 15.2, y: 0.468, z: 2.18, ry: -Math.PI / 2 };   // on the coffee table, the screen towards the armchairs and the hall
const OPEN = THREE.MathUtils.degToRad(-106), K = 1.1;
const ADVICE = [
  '“Forget” to buy Christmas gifts.',
  'Have awkward conversations at Christmas dinner.',
  'Burn the gingerbread.',
  'Invite your family over and then tell them to help clean up.',
  'Make a Christmas playlist and then play the same song on repeat.',
  'Bring up an old family argument.',
  'Give everyone a framed and signed photo of yourself.',
  'Ask everyone for details what they think of the food.',
];
const S = { root: null, hinge: null, open: 1, goal: 1, panel: null, ctx: null, tex: null, scroll: 0, maxScroll: 0, mouse: new THREE.Vector2(9, 9), camera: null, glow: null, light: null, ready: false, lastWheel: 0 };
const ZK = 1.35, CW = 1536, CH = 1126, PCW = Math.round(CW * ZK), PCH = Math.round(CH * ZK), PW = 0.72 * ZK, PH = PW * CH / CW;   // 7 Dec: 35% wider with 35% bigger text, 20% shorter (you scroll): drawn in the old units, scaled up
const BTN = { minus: [70, 40, 150, 104], plus: [240, 40, 150, 104] };   // the buttons along the top: A- and A+ (7 Dec: closing is on the laptop itself now)
let lines = [], FS = 1;
const font = (k, w = 600, st = '') => `${st}${w} ${Math.round(k * FS)}px Georgia, "Times New Roman", serif`;
const INTRO = 'Sure, that is a great question. I will be happy to help you with that.', OUTRO = 'Hope that helps and best of luck with your Christmas';   // 7 Dec: Mathilda's words, the way a helpful AI would put it
let INTRO_L = [], OUTRO_L = [];
function wrap(c, text, max) { const out = []; let cur = ''; for (const w of text.split(' ')) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > max && cur) { out.push(cur); cur = w; } else cur = t; } out.push(cur); return out; }
function layout(c) {   // wrap the advice at the current text size
  c.font = font(58, 400, 'italic '); INTRO_L = wrap(c, INTRO, CW - 260); c.font = font(58, 400, 'italic '); OUTRO_L = wrap(c, OUTRO, CW - 260);
  lines = []; c.font = font(78);
  ADVICE.forEach((a, i) => { const words = (i + 1 + '.  ' + a).split(' '); let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > CW - 230 && cur) { lines.push({ t: cur }); cur = '     ' + w; } else cur = t; }
    lines.push({ t: cur, end: true }); });
  const LH = 102 * FS, GAP = 46 * FS, H = 200 + (264 + INTRO_L.length * 66) * Math.min(FS, 1.3) + lines.length * LH + ADVICE.length * GAP + 60 + OUTRO_L.length * 70 * FS + 120;
  S.maxScroll = Math.max(0, H - CH); S.scroll = Math.min(S.scroll, S.maxScroll);
}
function pill(c, [x, y, w, h], label, on = true) { c.fillStyle = on ? '#7a1e2c' : 'rgba(122,30,44,0.35)'; c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill();
  c.fillStyle = '#fff8f0'; c.font = '700 54px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, x + w / 2, y + h / 2 + 2); c.textBaseline = 'alphabetic'; }
function draw() {
  const c = S.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, PCW, PCH); c.setTransform(ZK, 0, 0, ZK, 0, 0);
  const r = 60; c.fillStyle = 'rgba(255,252,247,0.96)'; c.beginPath(); c.roundRect(10, 10, CW - 20, CH - 20, r); c.fill();
  c.strokeStyle = 'rgba(160,110,80,0.7)'; c.lineWidth = 6; c.stroke();
  c.save(); c.beginPath(); c.roundRect(10, 180, CW - 20, CH - 200, r); c.clip();
  const LH = 102 * FS, GAP = 46 * FS; let y = 200 + 118 * Math.min(FS, 1.3) - S.scroll;
  c.fillStyle = '#6e1424'; c.font = font(112, 700); c.textAlign = 'center'; c.fillText('Worst Advise AI', CW / 2, y); y += 84 * Math.min(FS, 1.3);
  c.fillStyle = '#3f2c22'; c.font = font(58, 400, 'italic '); for (const t of INTRO_L) { c.fillText(t, CW / 2, y); y += 66 * Math.min(FS, 1.3); } y += 62 * Math.min(FS, 1.3);
  c.textAlign = 'left'; c.font = font(78); c.fillStyle = '#140b07';
  for (const l of lines) { c.fillText(l.t, 110, y); y += LH; if (l.end) y += GAP; }
  c.fillStyle = '#3f2c22'; c.font = font(58, 400, 'italic '); c.textAlign = 'center'; y += 20; for (const t of OUTRO_L) { c.fillText(t, CW / 2, y); y += 70 * FS; }
  c.restore();
  c.strokeStyle = 'rgba(160,110,80,0.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(60, 178); c.lineTo(CW - 60, 178); c.stroke();
  pill(c, BTN.minus, 'A−', FS > 0.81); pill(c, BTN.plus, 'A+', FS < 1.79);
  c.fillStyle = 'rgba(110,20,36,0.75)'; c.font = 'italic 40px Georgia, serif'; c.textAlign = 'right'; c.fillText('scroll for more', CW - 70, 108);
  if (S.maxScroll > 0) { const top0 = 200, span = CH - 260, h = span * CH / (CH + S.maxScroll), top = top0 + (span - h) * S.scroll / S.maxScroll;   // the scroll bar and the arrows
    c.fillStyle = 'rgba(122,30,44,0.4)'; c.beginPath(); c.roundRect(CW - 52, top, 18, h, 9); c.fill();
    c.fillStyle = 'rgba(122,30,44,0.7)'; c.font = '60px sans-serif'; c.textAlign = 'center';
    if (S.scroll < S.maxScroll - 2) c.fillText('▼', CW / 2, CH - 36); }
  S.tex.needsUpdate = true;
}
function setSize(d) { FS = Math.round(Math.max(0.8, Math.min(1.8, FS + d)) * 10) / 10; layout(S.ctx); draw(); }
export function build(g, env) {
  const root = S.root = new THREE.Group(); root.position.set(AT.x, AT.y, AT.z); root.rotation.y = AT.ry; g.add(root);
  const glow = S.glow = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.56), new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.55, 0.62, 1.0) }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = 0.002; root.add(glow);
  S.hit = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.36), new THREE.MeshBasicMaterial({ visible: false })); S.hit.position.set(0, 0.17, -0.02); root.add(S.hit);   // 7 Dec: a bigger, invisible click target around the laptop, open or closed
  S.light = new THREE.PointLight(0x9fb4ff, 0.9, 1.6, 2); S.light.position.set(0, 0.25, 0.12); root.add(S.light);
  fetch('st/rooms/Worst_Advice_Laptop.json').then(r => r.json()).then(j => { const u8 = j.u8 || Uint8Array.from(atob(j.glb), ch => ch.charCodeAt(0));
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', gl => {
      const o = gl.scene; o.scale.setScalar(K); root.add(o);
      o.traverse(m => { if (!m.isMesh) return; const mt = m.material; mt.envMap = env || null; mt.envMapIntensity = 1.1;
        const n = mt.name || '';
        if (n.startsWith('Worst')) { mt.emissiveIntensity = 0.85; mt.envMapIntensity = 0.3; if (mt.emissiveMap) mt.emissiveMap.colorSpace = THREE.SRGBColorSpace; }   // her screen picture glows by itself
        else if (n.includes('silver')) { mt.emissive = new THREE.Color(0x4a5470); mt.emissiveIntensity = 0.45; }
        else if (n.startsWith('Key legends')) { mt.emissive = new THREE.Color(0xcfe0ff); mt.emissiveIntensity = 0.9; } });
      S.hinge = o.getObjectByName('Lid Hinge'); if (S.hinge) S.hinge.rotation.set(OPEN, 0, 0);
      S.ready = true;
    }); }).catch(e => console.warn('laptop', e));
  { const c = document.createElement('canvas'); c.width = 512; c.height = 140; const x = c.getContext('2d');   // 7 Dec: "Close laptop", on the laptop itself
    x.fillStyle = '#7a1e2c'; x.beginPath(); x.roundRect(6, 6, 500, 128, 64); x.fill(); x.strokeStyle = 'rgba(255,240,220,0.8)'; x.lineWidth = 4; x.stroke();
    x.fillStyle = '#fff8f0'; x.font = '700 58px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('✕  Close laptop', 256, 74);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    S.closeBtn = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: true, toneMapped: false })   /* 8 Dec: hidden behind floors and walls – it showed through the ceiling in the room above */); S.closeBtn.scale.set(0.3, 0.082, 1); S.closeBtn.position.set(0, 0.42, -0.02); S.closeBtn.renderOrder = 6; root.add(S.closeBtn); }
  // the floating advice, beside the laptop on its right
  const cv = document.createElement('canvas'); cv.width = PCW; cv.height = PCH; S.ctx = cv.getContext('2d'); layout(S.ctx);
  S.tex = new THREE.CanvasTexture(cv); S.tex.colorSpace = THREE.SRGBColorSpace; S.tex.anisotropy = 16; S.tex.generateMipmaps = true; S.tex.minFilter = THREE.LinearMipmapLinearFilter;
  const panel = S.panel = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: S.tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  panel.position.set(AT.x - 0.05, AT.y + 0.6, AT.z + 0.78); panel.rotation.y = AT.ry - 0.35; panel.renderOrder = 5; g.add(panel);
  draw();
  addEventListener('pointermove', e => { S.mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); }, { passive: true });
  addEventListener('wheel', e => { if (!overPanel()) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.ctrlKey || e.metaKey) setSize(e.deltaY < 0 ? 0.1 : -0.1); else scrollBy(e.deltaY * 1.4); }, { passive: false, capture: true });   // Ctrl / pinch on the trackpad: bigger or smaller text
  // her poster on the wall left of the fireplace, in the middle of the big moulded panel
  poster(g, env);
}
const ray = new THREE.Raycaster();
function overPanel() { if (!S.camera || !S.panel.visible || S.open < 0.9) return false; ray.setFromCamera(S.mouse, S.camera); return ray.intersectObject(S.panel).length > 0; }
function scrollBy(d) { S.scroll = Math.max(0, Math.min(S.maxScroll, S.scroll + d)); draw(); }
function glowTex() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); return t; }
function poster(g, env) {
  const W = 1.04, H = W * 1229 / 900, x = 18.5 - 0.012, y = 1.8, z = -0.45, grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = -Math.PI / 2; g.add(grp);
  const sh = document.createElement('canvas'); sh.width = 128; sh.height = 160; const c = sh.getContext('2d'); c.filter = 'blur(9px)'; c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(22, 26, 84, 112);   // a soft shadow on the wallpaper
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.32, H * 1.28), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false })); shadow.position.set(0.012, -0.03, -0.004); grp.add(shadow);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.022), new THREE.MeshStandardMaterial({ color: 0x141210, roughness: 0.55 })); frame.position.z = 0.011; grp.add(frame);
  const tex = new THREE.TextureLoader().load('st/rooms/be_kind_poster.webp'); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const art = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshLambertMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.32 })); art.position.z = 0.0225; grp.add(art);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.96, H * 0.97), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.07, roughness: 0.05, metalness: 0.2, envMap: env || null, envMapIntensity: 1.6, depthWrite: false })); glass.position.z = 0.0245; grp.add(glass);
  S.poster = grp;
}
// 7 Dec: the advice up close, as a card on the screen: big, sharp and scrollable on any phone
let zEl = null;
function zoom() {
  if (!zEl) { zEl = document.createElement('div'); zEl.className = 'advice-zoom'; zEl.setAttribute('role', 'dialog'); zEl.setAttribute('aria-label', 'Worst Advise AI');
    const st = document.createElement('style'); st.textContent = '.advice-zoom{position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(10,8,14,.55);backdrop-filter:blur(3px)}.advice-zoom[hidden]{display:none}.advice-zoom .card{position:relative;background:#fffaf3;color:#170d08;border:3px solid #b08a5a;border-radius:18px;width:min(560px,92vw);max-height:84vh;overflow:auto;padding:30px 34px 26px;box-sizing:border-box;box-shadow:0 24px 70px #000a;font:400 clamp(17px,2.4vw,21px)/1.5 Georgia,"Times New Roman",serif}.advice-zoom h2{margin:0 40px 6px;text-align:center;color:#6e1424;font:700 clamp(26px,4vw,34px) Georgia,serif}.advice-zoom .az-intro,.advice-zoom .az-outro{text-align:center;font-style:italic;color:#4e382c;margin:0 0 18px}.advice-zoom .az-outro{margin:18px 0 0}.advice-zoom ol{margin:0;padding-left:1.4em}.advice-zoom li{margin:0 0 .55em}.advice-zoom .x{position:absolute;z-index:2;top:10px;right:12px;width:40px;height:40px;border:0;border-radius:50%;background:#7a1e2c;color:#fff8f0;font:600 20px/40px Georgia,serif;cursor:pointer}';
    document.head.appendChild(st);
    zEl.innerHTML = '<div class="card"><button class="x" type="button" aria-label="Close">✕</button><h2></h2><p class="az-intro"></p><ol></ol><p class="az-outro"></p></div>';
    zEl.querySelector('h2').textContent = 'Worst Advise AI'; zEl.querySelector('.az-intro').textContent = INTRO; zEl.querySelector('.az-outro').textContent = OUTRO;
    const ol = zEl.querySelector('ol'); for (const a of ADVICE) { const li = document.createElement('li'); li.textContent = a; ol.appendChild(li); }
    zEl.addEventListener('click', e => { if (e.target === zEl || e.target.classList.contains('x')) zEl.hidden = true; });
    zEl.addEventListener('pointerdown', e => e.stopPropagation()); zEl.addEventListener('wheel', e => e.stopPropagation(), { passive: true });
    addEventListener('keydown', e => { if (e.key === 'Escape' && zEl && !zEl.hidden) { zEl.hidden = true; e.stopImmediatePropagation(); } }, true);
    document.body.appendChild(zEl); }
  zEl.hidden = false; zEl.querySelector('.card').scrollTop = 0;
}
export const zoomOpen = () => !!(zEl && !zEl.hidden);
export function hits(r) { return !!(S.root && S.ready && (r.intersectObject(S.root, true).length || (S.panel.visible && r.intersectObject(S.panel).length))); }   // so a click on the laptop never drags the coffee table
export function handleClick(r) {
  if (!S.ready) return null;
  if (S.closeBtn && S.closeBtn.visible && r.intersectObject(S.closeBtn).length) { S.goal = 0; if (zEl) zEl.hidden = true; return 'Laptop closed. Probably for the best.'; }
  if (S.open > 0.9 && S.panel.visible) { const h = r.intersectObject(S.panel)[0]; if (h) { const px = h.uv.x * CW, py = (1 - h.uv.y) * CH, inB = b => px > b[0] && px < b[0] + b[2] && py > b[1] && py < b[1] + b[3];
    if (inB(BTN.plus)) { setSize(0.2); return 'Bigger text'; } if (inB(BTN.minus)) { setSize(-0.2); return 'Smaller text'; }
    zoom(); return 'Up close: scroll the card, ✕ or Esc to go back to the room'; } }   // 7 Dec: click the advice to read it up close
  if (!r.intersectObject(S.root, true).length) return null;
  S.goal = S.goal > 0.5 ? 0 : 1;
  if (S.goal) { S.scroll = 0; draw(); } else if (zEl) zEl.hidden = true;
  return S.goal ? 'Worst Advise AI is open · click its advice to read it up close · click the laptop to close it' : 'Laptop closed. Probably for the best.';
}
export function tick(dt, camera) {
  if (!S.root) return; S.camera = camera;
  S.open += (S.goal - S.open) * Math.min(1, dt * 5); if (Math.abs(S.goal - S.open) < 0.002) S.open = S.goal;
  if (S.hinge) S.hinge.rotation.x = OPEN * S.open;
  const k = S.open, t = performance.now() / 1000;
  if (S.closeBtn) { S.closeBtn.visible = k > 0.8; S.closeBtn.position.y = 0.42 + 0.01 * Math.sin(t * 2); }
  S.panel.visible = k > 0.6; S.panel.material.opacity = Math.max(0, (k - 0.6) / 0.4); S.panel.position.y = AT.y + 0.6 + 0.008 * Math.sin(t * 1.3);
  S.light.intensity = 0.35 + 0.75 * k; S.glow.material.opacity = 0.55 + 0.45 * k;
}
export const _state = () => ({ ready: S.ready, open: +S.open.toFixed(2), goal: S.goal, scroll: Math.round(S.scroll), max: S.maxScroll, panel: S.panel && S.panel.visible });
