// 7 Dec: Mathilda's 200-page wall of Alice's Adventures in Wonderland (Lewis Carroll, 1865 - public domain), as a screen on a
// floor stand in the library, between the window and the opening to the salon, in a warm orange glow.
// Click it and the page wall opens in front of you (st/wonderland.html): click any page to read it, ✕ or Esc to come back.
import * as THREE from 'three';

const KEY = 'stm-manor-wonder';   // 7 Dec: where you last put it
let AT = { x: 16.1, z: -4.75, ry: 0, y: 1.62 };   // 7 Dec: well out of the corner, clear of the wall, the window and its curtains   // out of the corner, turned to the room
try { const q = JSON.parse(localStorage.getItem(KEY) || 'null'); if (q && isFinite(q.x)) AT = { ...AT, x: q.x, z: q.z }; } catch (e) {}
const W = 1.95, H = W / 1.47, FW = W + 0.3, FH = H + 0.62, TB = 0.3, BB = 0.32;   // 50% bigger; the page wall keeps its own shape. 7 Dec: a wider frame round it with a header above and the title below
const BOUNDS = { x0: 11.4, x1: 16.6, z0: -9.6, z1: -4.1 };
AT.x = Math.max(BOUNDS.x0, Math.min(BOUNDS.x1, AT.x)); AT.z = Math.max(BOUNDS.z0, Math.min(BOUNDS.z1, AT.z)); AT.ry = Math.atan2(13.9 - AT.x, -6.6 - AT.z);   // a place saved before is pulled back inside, turned to the room   // 7 Dec: a smaller area, well clear of the walls, windows and the piano
const S = { root: null, screen: null, light: null, halo: null, ov: null, t: 0 };
function drawWall(tex, c, pages) {   // the screen's picture: the gilded frame and 200 little pages with their real text
  const g = c.getContext('2d'), CW = c.width, CH = c.height;
  const fr = g.createLinearGradient(0, 0, CW, CH); fr.addColorStop(0, '#8b7954'); fr.addColorStop(0.17, '#31271b'); fr.addColorStop(0.63, '#56462d'); fr.addColorStop(1, '#a38c5f');
  g.fillStyle = fr; g.fillRect(0, 0, CW, CH); const m0 = 26; g.fillStyle = '#16201a'; g.fillRect(m0, m0, CW - 2 * m0, CH - 2 * m0);   // the gilded outer frame and a deep green mount
  const px = CW / FW, sideM = (FW - W) / 2 * px, topM = TB * px, botM = BB * px;
  const gold = y0 => { const gg = g.createLinearGradient(0, y0 - 60, 0, y0 + 20); gg.addColorStop(0, '#f6dc94'); gg.addColorStop(0.55, '#c9973f'); gg.addColorStop(1, '#f1d38a'); return gg; };
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 8;
  let fs = 92; g.font = `italic 600 ${fs}px Georgia, "Times New Roman", serif`; const H1 = 'Tonight, read 200 pages instead of scrolling.';
  const hw = g.measureText(H1).width; if (hw > CW - 2 * sideM) { fs = Math.floor(fs * (CW - 2 * sideM) / hw); g.font = `italic 600 ${fs}px Georgia, "Times New Roman", serif`; }
  g.fillStyle = gold(topM * 0.62); g.fillText(H1, CW / 2, topM * 0.66);
  g.font = `600 ${Math.round(fs * 0.95)}px Georgia, "Times New Roman", serif`; g.fillStyle = gold(CH - botM * 0.5); g.fillText('Alice’s Adventures in Wonderland', CW / 2, CH - botM * 0.5);
  g.font = `italic ${Math.round(fs * 0.62)}px Georgia, "Times New Roman", serif`; g.fillStyle = '#d9c08a'; g.fillText('Lewis Carroll', CW / 2, CH - botM * 0.18);
  g.shadowBlur = 0;
  g.strokeStyle = '#b9944e'; g.lineWidth = 4; g.strokeRect(sideM - 10, topM - 10, CW - 2 * sideM + 20, CH - topM - botM + 20);   // a thin gold line round the pages
  const m = 0, gx = sideM, gy = topM, gw = CW - 2 * sideM, gh = CH - topM - botM;
  const cols = 20, rows = 10, gap = 4, pw = (gw - gap * (cols - 1)) / cols, ph = (gh - gap * (rows - 1)) / rows;
  const papers = ['#f5e6bf', '#ead9ac', '#f9edce'];
  for (let i = 0; i < 200; i++) {
    const cx = gx + (i % cols) * (pw + gap), cy = gy + Math.floor(i / cols) * (ph + gap), p = pages[i] || { title: '', text: '' };
    g.fillStyle = papers[(i * 7 + (i >> 2)) % 3]; g.fillRect(cx, cy, pw, ph);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(cx + pw, cy + 1, 1.5, ph);
    g.fillStyle = '#3a2c1c'; g.textAlign = 'center'; g.font = `600 ${Math.round(pw * 0.075)}px Georgia, serif`;
    g.fillText(p.title.toUpperCase().slice(0, 22), cx + pw / 2, cy + ph * 0.13);
    g.fillStyle = 'rgba(96,67,29,0.3)'; g.fillRect(cx + pw * 0.1, cy + ph * 0.16, pw * 0.8, 1);
    g.textAlign = 'left'; g.fillStyle = '#4a3e2e'; const fs = Math.max(4, pw * 0.058); g.font = `${fs}px Georgia, serif`;   // the page's own words, tiny, like print seen from a distance
    const words = p.text.split(' '); let line = '', y = cy + ph * 0.22, lh = fs * 1.2;
    for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > pw * 0.8) { g.fillText(line, cx + pw * 0.1, y); y += lh; line = w; if (y > cy + ph * 0.84) break; } else line = t; }
    g.fillStyle = '#3a2c1c'; g.textAlign = 'center'; g.font = `${Math.round(pw * 0.08)}px Georgia, serif`; g.fillText(String(i + 1), cx + pw / 2, cy + ph * 0.95);
  }
  tex.needsUpdate = true;
}
function glowTex() { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), gr = x.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,150,60,1)'); gr.addColorStop(0.4, 'rgba(255,120,35,0.6)'); gr.addColorStop(1, 'rgba(255,110,30,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export function build(g) {
  const root = S.root = new THREE.Group(); root.position.set(AT.x, 0, AT.z); root.rotation.y = AT.ry; g.add(root);
  const dark = new THREE.MeshStandardMaterial({ color: 0x1c1712, roughness: 0.45, metalness: 0.55 }), brass = new THREE.MeshStandardMaterial({ color: 0xb08a4a, roughness: 0.35, metalness: 0.85 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(FW + 0.06, FH + 0.06, 0.05), dark); body.position.set(0, AT.y, -0.03); root.add(body);   // a slim black screen
  const trim = new THREE.Mesh(new THREE.BoxGeometry(FW + 0.075, 0.012, 0.055), brass); trim.position.set(0, AT.y - FH / 2 - 0.036, -0.03); root.add(trim);
  // 7 Dec: an easel stand: a black yoke and three tapered walnut legs with black tips
  const walnut = new THREE.MeshStandardMaterial({ color: 0x6b3a22, roughness: 0.45, metalness: 0.05 });
  const top = new THREE.Vector3(0, AT.y - FH / 2 - 0.02, -0.06);
  const yoke = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.16, 16), dark); yoke.position.copy(top).add(new THREE.Vector3(0, -0.06, 0)); root.add(yoke);
  for (const f of [[-0.52, 0.34], [0.52, 0.34], [0, -0.6]]) {
    const foot = new THREE.Vector3(f[0], 0, f[1]), from = top.clone().add(new THREE.Vector3(0, -0.12, 0)), d = foot.clone().sub(from), L = d.length();
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.016, L, 14), walnut); leg.position.copy(from).addScaledVector(d, 0.5);
    leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); root.add(leg);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.014, 0.05, 10), dark); tip.position.copy(foot).addScaledVector(d.clone().normalize(), -0.025); tip.quaternion.copy(leg.quaternion); root.add(tip);
    const sh2 = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.06, 10), dark); sh2.position.copy(from).addScaledVector(d.clone().normalize(), 0.03); sh2.quaternion.copy(leg.quaternion); root.add(sh2);   // the black sleeve at the top of each leg
  }
  const c = document.createElement('canvas'); c.width = 2048; c.height = Math.round(2048 * FH / FW);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16;
  const scr = S.screen = new THREE.Mesh(new THREE.PlaneGeometry(FW, FH), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.set(0, AT.y, 0.0); root.add(scr);
  S.halo = new THREE.Mesh(new THREE.PlaneGeometry(W * 3.0, H * 3.4), new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.NormalBlending, opacity: 0.85, toneMapped: false }));   // warm light spilling onto the wall behind
  S.halo.position.set(0, AT.y, -0.09); S.halo.renderOrder = 3; root.add(S.halo);
  S.pool = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.0), new THREE.MeshBasicMaterial({ map: S.halo.material.map, transparent: true, depthWrite: false, opacity: 0.55, toneMapped: false })); S.pool.rotation.x = -Math.PI / 2; S.pool.position.set(0, 0.012, 0.6); S.pool.renderOrder = 3; root.add(S.pool);   // a warm pool of light on the floor in front
  S.light = new THREE.PointLight(0xff9a3c, 5.5, 7.5, 1.4); S.light.position.set(0, AT.y, 0.7); root.add(S.light);   // and into the room
  const fl = new THREE.PointLight(0xff8a2a, 0.9, 3.2, 2); fl.position.set(0, 0.35, 0.5); root.add(fl);
  fetch('st/wonderland.html').then(r => r.text()).then(html => {
    const d = new DOMParser().parseFromString(html, 'text/html');
    const pages = [...d.querySelectorAll('.page')].map(b => ({ title: (b.querySelector('.mini-title') || {}).textContent || '', text: (b.querySelector('.mini-text') || {}).textContent || '' }));
    drawWall(tex, c, pages);
  }).catch(e => console.warn('wonderland', e));
}
function open() {
  if (!S.ov) {
    S.ov = document.createElement('div'); S.ov.className = 'wonder-ov'; S.ov.setAttribute('role', 'dialog'); S.ov.setAttribute('aria-label', 'Alice’s Adventures in Wonderland');
    const st = document.createElement('style'); st.textContent = '.wonder-ov{position:fixed;inset:0;z-index:40;background:rgba(8,6,4,.72);display:flex;align-items:center;justify-content:center}.wonder-ov[hidden]{display:none}.wonder-ov iframe{width:min(96vw,1500px);height:min(92vh,1000px);border:2px solid #b08a4a;border-radius:10px;background:#101612;box-shadow:0 0 60px rgba(255,150,60,.45),0 20px 70px #000}.wonder-ov .x{position:fixed;top:max(12px,env(safe-area-inset-top));right:14px;width:44px;height:44px;border-radius:50%;border:1px solid #b08a4a;background:#2a2116;color:#ffe7c2;font:600 20px/42px Georgia,serif;cursor:pointer;z-index:41}';
    document.head.appendChild(st);
    S.ov.innerHTML = '<button class="x" type="button" aria-label="Back to the library">✕</button><iframe title="Alice’s Adventures in Wonderland – the 200-page wall" src="st/wonderland.html"></iframe>';
    S.ov.addEventListener('click', e => { if (e.target === S.ov || e.target.classList.contains('x')) close(); });
    S.ov.addEventListener('pointerdown', e => e.stopPropagation());
    addEventListener('keydown', e => { if (e.key === 'Escape' && S.ov && !S.ov.hidden) { close(); e.stopImmediatePropagation(); } }, true);
    document.body.appendChild(S.ov);
  }
  S.ov.hidden = false;
}
function close() { if (S.ov) S.ov.hidden = true; }
// 7 Dec: press and drag the screen's stand to move it about the library; double-click to turn it
let drag = null; const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
export function grab(ray) {
  if (!S.root || !ray.intersectObject(S.root, true).length) return false;
  if (!ray.ray.intersectPlane(plane, hit)) return false;
  drag = { dx: S.root.position.x - hit.x, dz: S.root.position.z - hit.z, moved: false, x0: hit.x, z0: hit.z }; return true;
}
export function move(ray) {
  if (!drag || !ray.ray.intersectPlane(plane, hit)) return;
  if (!drag.moved && Math.hypot(hit.x - drag.x0, hit.z - drag.z0) < 0.08) return; drag.moved = true;
  S.root.position.x = Math.max(BOUNDS.x0, Math.min(BOUNDS.x1, hit.x + drag.dx)); S.root.position.z = Math.max(BOUNDS.z0, Math.min(BOUNDS.z1, hit.z + drag.dz));
  S.root.rotation.y = Math.atan2(13.9 - S.root.position.x, -6.6 - S.root.position.z);   // it always turns to face the middle of the library
}
export function drop() { const moved = !!(drag && drag.moved); drag = null; if (moved) save(); return moved; }
export const dragging = () => !!drag;
export function turn(ray) { if (!S.root || !ray.intersectObject(S.root, true).length) return false; S.root.rotation.y += Math.PI / 4; save(); return true; }
function save() { try { localStorage.setItem(KEY, JSON.stringify({ x: S.root.position.x, z: S.root.position.z, ry: S.root.rotation.y })); } catch (e) {} }
export function openNow() { open(); return 'Alice’s Adventures in Wonderland · click any page to read it · ✕ or Esc to go back · drag the stand to move it'; }
export function view() {   // a place to stand, 2.6 m in front of the screen, looking at it
  const r = S.root, fx = Math.sin(r.rotation.y), fz = Math.cos(r.rotation.y), x = r.position.x + fx * 2.6, z = r.position.z + fz * 2.6;
  return { x, z, yaw: Math.atan2(r.position.x - x, -(r.position.z - z)), pitch: -0.04 };
}
export const isOpen = () => !!(S.ov && !S.ov.hidden);
export function handleClick(ray) {
  if (!S.root || !ray.intersectObject(S.root, true).length) return null;
  open(); return 'Alice’s Adventures in Wonderland · click any page to read it · ✕ or Esc to go back';
}
export function tick(dt) {
  if (!S.light) return; S.t += dt;
  const f = 1 + 0.06 * Math.sin(S.t * 2.1) + 0.03 * Math.sin(S.t * 5.3);   // the warm light breathes a little, like a fire
  S.light.intensity = 5.5 * f; S.halo.material.opacity = Math.min(1, 0.95 * f); S.pool.material.opacity = 0.5 * f;
}
export const _state = () => S.halo && { chain: (() => { const p = []; let q = S.halo; while (q) { p.push(q.type + ":" + q.visible); q = q.parent; } return p.join(">"); })(), mt: S.halo.material.type, img: S.halo.material.map && S.halo.material.map.image && S.halo.material.map.image.width, halo: S.halo.getWorldPosition(new THREE.Vector3()).toArray().map(v => +v.toFixed(2)), vis: S.halo.visible, op: +S.halo.material.opacity.toFixed(2) };
