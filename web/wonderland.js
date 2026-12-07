// 7 Dec: Mathilda's 200-page wall of Alice's Adventures in Wonderland (Lewis Carroll, 1865 - public domain), as a screen on a
// floor stand in the library, between the window and the opening to the salon, in a warm orange glow.
// Click it and the page wall opens in front of you (st/wonderland.html): click any page to read it, ✕ or Esc to come back.
import * as THREE from 'three';

const AT = { x: 18.2, z: -2.86, y: 1.42 }, W = 1.3, H = W / 1.47;   // the screen's size keeps the page wall's own shape
const S = { root: null, screen: null, light: null, halo: null, ov: null, t: 0 };
function drawWall(tex, c, pages) {   // the screen's picture: the gilded frame and 200 little pages with their real text
  const g = c.getContext('2d'), CW = c.width, CH = c.height;
  const fr = g.createLinearGradient(0, 0, CW, CH); fr.addColorStop(0, '#8b7954'); fr.addColorStop(0.17, '#31271b'); fr.addColorStop(0.63, '#56462d'); fr.addColorStop(1, '#a38c5f');
  g.fillStyle = fr; g.fillRect(0, 0, CW, CH); g.fillStyle = '#1d2119'; const m = 22; g.fillRect(m, m, CW - 2 * m, CH - 2 * m);
  const cols = 20, rows = 10, gap = 4, pw = (CW - 2 * m - 12 - gap * (cols - 1)) / cols, ph = (CH - 2 * m - 12 - gap * (rows - 1)) / rows;
  const papers = ['#f5e6bf', '#ead9ac', '#f9edce'];
  for (let i = 0; i < 200; i++) {
    const cx = m + 6 + (i % cols) * (pw + gap), cy = m + 6 + Math.floor(i / cols) * (ph + gap), p = pages[i] || { title: '', text: '' };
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
  const root = S.root = new THREE.Group(); root.position.set(AT.x, 0, AT.z); root.rotation.y = -Math.PI / 2; g.add(root);   // facing into the library
  const dark = new THREE.MeshStandardMaterial({ color: 0x1c1712, roughness: 0.45, metalness: 0.55 }), brass = new THREE.MeshStandardMaterial({ color: 0xb08a4a, roughness: 0.35, metalness: 0.85 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, H + 0.06, 0.05), dark); body.position.set(0, AT.y, -0.03); root.add(body);   // a slim black screen
  const trim = new THREE.Mesh(new THREE.BoxGeometry(W + 0.075, 0.012, 0.055), brass); trim.position.set(0, AT.y - H / 2 - 0.036, -0.03); root.add(trim);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, AT.y - H / 2, 16), dark); pole.position.set(0, (AT.y - H / 2) / 2, -0.07); root.add(pole);   // on its floor stand
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.29, 0.03, 32), dark); foot.position.set(0, 0.015, -0.07); root.add(foot);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.008, 8, 48), brass); ring.rotation.x = Math.PI / 2; ring.position.set(0, 0.03, -0.07); root.add(ring);
  const c = document.createElement('canvas'); c.width = 2048; c.height = Math.round(2048 / 1.47);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16;
  const scr = S.screen = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.set(0, AT.y, 0.0); root.add(scr);
  S.halo = new THREE.Mesh(new THREE.PlaneGeometry(W * 3.0, H * 3.4), new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.NormalBlending, opacity: 0.85, toneMapped: false }));   // warm light spilling onto the wall behind
  S.halo.position.set(0, AT.y, -0.075); S.halo.renderOrder = 3; root.add(S.halo);
  S.pool = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.0), new THREE.MeshBasicMaterial({ map: S.halo.material.map, transparent: true, depthWrite: false, opacity: 0.55, toneMapped: false })); S.pool.rotation.x = -Math.PI / 2; S.pool.position.set(0, 0.012, 0.7); S.pool.renderOrder = 3; root.add(S.pool);   // a warm pool of light on the floor in front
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
