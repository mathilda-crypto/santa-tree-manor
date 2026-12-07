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
const CW = 1024, CH = 1280, PW = 0.62, PH = PW * CH / CW;
let lines = [];
function layout(c) {   // wrap the advice into lines once
  lines = []; c.font = '600 54px Georgia, "Times New Roman", serif';
  ADVICE.forEach((a, i) => { const words = (i + 1 + '.  ' + a).split(' '); let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > CW - 150 && cur) { lines.push({ t: cur, first: lines.length === 0 || lines[lines.length - 1].end }); cur = '    ' + w; } else cur = t; }
    lines.push({ t: cur, end: true }); });
  S.maxScroll = Math.max(0, 230 + lines.length * 70 + ADVICE.length * 34 + 120 - CH);
}
function draw() {
  const c = S.ctx; c.clearRect(0, 0, CW, CH);
  const r = 46; c.fillStyle = 'rgba(255,252,246,0.82)'; c.beginPath(); c.roundRect(8, 8, CW - 16, CH - 16, r); c.fill();
  c.strokeStyle = 'rgba(190,150,110,0.55)'; c.lineWidth = 4; c.stroke();
  c.save(); c.beginPath(); c.roundRect(8, 8, CW - 16, CH - 16, r); c.clip();
  let y = 150 - S.scroll;
  c.fillStyle = '#7a1e2c'; c.font = '700 74px Georgia, serif'; c.textAlign = 'center'; c.fillText('Worst Advise AI', CW / 2, y); y += 62;
  c.fillStyle = '#8a7060'; c.font = 'italic 40px Georgia, serif'; c.fillText('for a truly memorable Christmas', CW / 2, y); y += 90;
  c.textAlign = 'left'; c.font = '600 54px Georgia, "Times New Roman", serif'; c.fillStyle = '#2a1a14';
  for (const l of lines) { c.fillText(l.t, 75, y); y += 70; if (l.end) y += 34; }
  c.fillStyle = '#a08070'; c.font = 'italic 36px Georgia, serif'; c.textAlign = 'center'; c.fillText('(please do none of this)', CW / 2, y + 20);
  c.restore();
  if (S.maxScroll > 0) { const h = (CH - 120) * CH / (CH + S.maxScroll), top = 60 + (CH - 120 - h) * S.scroll / S.maxScroll;   // the scroll bar and the hints
    c.fillStyle = 'rgba(122,30,44,0.35)'; c.beginPath(); c.roundRect(CW - 40, top, 14, h, 7); c.fill();
    c.fillStyle = 'rgba(122,30,44,0.6)'; c.font = '44px sans-serif'; c.textAlign = 'center';
    if (S.scroll > 2) c.fillText('▲', CW / 2, 62); if (S.scroll < S.maxScroll - 2) c.fillText('▼', CW / 2, CH - 30); }
  S.tex.needsUpdate = true;
}
export function build(g, env) {
  const root = S.root = new THREE.Group(); root.position.set(AT.x, AT.y, AT.z); root.rotation.y = AT.ry; g.add(root);
  const glow = S.glow = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.56), new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.55, 0.62, 1.0) }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = 0.002; root.add(glow);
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
  // the floating advice, beside the laptop on its right
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; S.ctx = cv.getContext('2d'); layout(S.ctx);
  S.tex = new THREE.CanvasTexture(cv); S.tex.colorSpace = THREE.SRGBColorSpace; S.tex.anisotropy = 8;
  const panel = S.panel = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: S.tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  panel.position.set(AT.x - 0.05, AT.y + 0.62, AT.z + 0.62); panel.rotation.y = AT.ry - 0.35; panel.renderOrder = 5; g.add(panel);
  draw();
  addEventListener('pointermove', e => { S.mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); }, { passive: true });
  addEventListener('wheel', e => { if (!overPanel()) return; e.preventDefault(); e.stopImmediatePropagation(); scrollBy(e.deltaY * 0.9); }, { passive: false, capture: true });
  // her poster on the wall left of the fireplace, in the middle of the big moulded panel
  poster(g, env);
}
const ray = new THREE.Raycaster();
function overPanel() { if (!S.camera || !S.panel.visible || S.open < 0.9) return false; ray.setFromCamera(S.mouse, S.camera); return ray.intersectObject(S.panel).length > 0; }
function scrollBy(d) { S.scroll = Math.max(0, Math.min(S.maxScroll, S.scroll + d)); draw(); }
function glowTex() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); return t; }
function poster(g, env) {
  const W = 0.8, H = W * 1229 / 900, x = 18.5 - 0.012, y = 1.74, z = -0.45, grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = -Math.PI / 2; g.add(grp);
  const sh = document.createElement('canvas'); sh.width = 128; sh.height = 160; const c = sh.getContext('2d'); c.filter = 'blur(9px)'; c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(22, 26, 84, 112);   // a soft shadow on the wallpaper
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.32, H * 1.28), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false })); shadow.position.set(0.012, -0.03, -0.004); grp.add(shadow);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.022), new THREE.MeshStandardMaterial({ color: 0x141210, roughness: 0.55 })); frame.position.z = 0.011; grp.add(frame);
  const tex = new THREE.TextureLoader().load('st/rooms/be_kind_poster.webp'); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const art = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshLambertMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.32 })); art.position.z = 0.0225; grp.add(art);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.96, H * 0.97), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.07, roughness: 0.05, metalness: 0.2, envMap: env || null, envMapIntensity: 1.6, depthWrite: false })); glass.position.z = 0.0245; grp.add(glass);
  S.poster = grp;
}
export function handleClick(r) {
  if (!S.ready) return null;
  if (S.open > 0.9 && S.panel.visible) { const h = r.intersectObject(S.panel)[0]; if (h) { scrollBy(h.uv.y > 0.5 ? -260 : 260); return h.uv.y > 0.5 ? 'Scrolling up…' : 'Scrolling down… (scroll wheel works too)'; } }
  if (!r.intersectObject(S.root, true).length) return null;
  S.goal = S.goal > 0.5 ? 0 : 1;
  if (S.goal) { S.scroll = 0; draw(); }
  return S.goal ? 'Worst Advise AI is open - read (or scroll) its advice. Then do the opposite.' : 'Laptop closed. Probably for the best.';
}
export function tick(dt, camera) {
  if (!S.root) return; S.camera = camera;
  S.open += (S.goal - S.open) * Math.min(1, dt * 5); if (Math.abs(S.goal - S.open) < 0.002) S.open = S.goal;
  if (S.hinge) S.hinge.rotation.x = OPEN * S.open;
  const k = S.open, t = performance.now() / 1000;
  S.panel.visible = k > 0.6; S.panel.material.opacity = Math.max(0, (k - 0.6) / 0.4); S.panel.position.y = AT.y + 0.62 + 0.012 * Math.sin(t * 1.3);
  S.light.intensity = 0.35 + 0.75 * k; S.glow.material.opacity = 0.55 + 0.45 * k;
}
export const _state = () => ({ ready: S.ready, open: +S.open.toFixed(2), goal: S.goal, scroll: Math.round(S.scroll), max: S.maxScroll, panel: S.panel && S.panel.visible });
