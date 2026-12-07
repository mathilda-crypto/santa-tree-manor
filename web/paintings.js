// Paintings on the upper walls of the hall (4 Dec). The eight oval mirrors upstairs are taken out of the hall model, and in their
// places hang Mathilda's paintings from thesantatree.com (st/hall/paint/<name>.webp framed, <name>-bare.webp without frame).
// A panel on the right-hand side chooses a painting for each place (or none), with or without frame. Remembered on this device.
// Click a painting (or its empty place) in the hall to choose it in the panel.
import * as THREE from 'three';

const PAINTINGS = [['none', 'None'], ['birch', 'Birch woods'], ['candle', 'Christmas Eve candle'], ['harbour', 'Christmas at the harbour'], ['lucia', 'Lucia before dawn'],
  ['ornaments', 'Ornament party'], ['ember', 'Christmas star'], ['boathouse', 'Christmas Eve at the boathouse'], ['paperstars', 'Paper stars in the kitchen']];
const ASPECT = { birch: 480 / 364, candle: 364 / 480, harbour: 480 / 298, lucia: 346 / 480, ornaments: 472 / 480, ember: 480 / 297, boathouse: 480 / 364, paperstars: 480 / 364 };
const ASPECT_BARE = { birch: 1.5, candle: 0.7444, harbour: 1.7778, lucia: 0.7069, ornaments: 1, ember: 1.7778, boathouse: 1.5, paperstars: 1.5 };
// where the mirrors hung (Three.js coordinates): centre on the wall, the wall's inward normal, the largest painting that fits there
const SPOTS = [
  { name: 'Balcony wall, far left', p: [-6.2, 5.75, -12.43], n: [0, 0, 1], w: 1.7, h: 1.4, start: 'birch' },
  { name: 'Balcony wall, left', p: [-3.1, 5.75, -12.43], n: [0, 0, 1], w: 1.6, h: 1.5, start: 'lucia' },
  { name: 'Balcony wall, right', p: [3.1, 5.75, -12.43], n: [0, 0, 1], w: 1.6, h: 1.5, start: 'candle' },
  { name: 'Balcony wall, far right', p: [6.2, 5.75, -12.43], n: [0, 0, 1], w: 1.7, h: 1.4, start: 'harbour' },
  { name: 'Left wall, over the bookcases', p: [-9.25, 5.5, 4.1], n: [1, 0, 0], w: 1.8, h: 1.4, start: 'boathouse' },
  { name: 'Left gallery, by the stairs', p: [-10.68, 5.5, -4.4], n: [1, 0, 0], w: 1.8, h: 1.4, start: 'ornaments' },
  { name: 'Right wall, over the bookcases', p: [9.25, 5.5, 4.1], n: [-1, 0, 0], w: 1.8, h: 1.4, start: 'paperstars' },
  { name: 'Right gallery, by the stairs', p: [10.68, 5.5, -4.4], n: [-1, 0, 0], w: 1.8, h: 1.4, start: 'ember' }
];
const KEY = 'stm-manor-paintings';

let state = null, groups = [], hits = [], panel = null, sel = 0, loader = new THREE.TextureLoader(), cache = new Map();
const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.spots) && s.spots.length === SPOTS.length) return s; } catch (e) {} return null; };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

// take the mirrors (glass and their brass frames and bows) out of the hall: drop every triangle that lies in a mirror's place on the wall
function removeMirrors(meshes) {
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const inSpot = (v) => SPOTS.some(s => {
    const [px, py, pz] = s.p, along = s.n[0] ? v.z - pz : v.x - px, off = s.n[0] ? Math.abs(v.x - px) : Math.abs(v.z - pz);
    return off < 0.12 && Math.abs(along) < 0.6 && v.y > py - 0.75 && v.y < py + 0.9;
  });
  for (const m of meshes) {
    const name = (m.userData.matName || '');
    if (!/^(Mirror_Glass|Brushed_Brass)$/.test(name)) continue;
    m.updateWorldMatrix(true, false);
    const g = m.geometry, pos = g.attributes.position, idx = g.index;
    const src = idx ? idx.array : Array.from({ length: pos.count }, (_, i) => i), keep = [];   /* 7 Dec (evening): the repacked hall model has no index, and the mirrors were skipped and stood in front of the paintings */
    for (let i = 0; i < src.length; i += 3) {
      a.fromBufferAttribute(pos, src[i]).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(pos, src[i + 1]).applyMatrix4(m.matrixWorld); c.fromBufferAttribute(pos, src[i + 2]).applyMatrix4(m.matrixWorld);
      const ctr = a.add(b).add(c).multiplyScalar(1 / 3);
      if (!inSpot(ctr)) keep.push(src[i], src[i + 1], src[i + 2]);
    }
    if (keep.length !== src.length) g.setIndex(keep);
  }
}

function texture(file) {
  if (!cache.has(file)) { const t = loader.load('st/hall/paint/' + file + '.webp'); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cache.set(file, t); }
  return cache.get(file);
}
function hang(i) {
  const g = groups[i], s = SPOTS[i], st = state.spots[i];
  while (g.children.length) { const o = g.children.pop(); o.geometry.dispose(); if (o.material.dispose) o.material.dispose(); }
  if (st.k === 'none') return;
  const bare = !st.frame, ar = bare ? ASPECT_BARE[st.k] : ASPECT[st.k];
  let w = s.w, h = w / ar; if (h > s.h) { h = s.h; w = h * ar; }
  if (bare) { w *= 0.86; h *= 0.86; }   // the frameless canvas is a little smaller than one with a frame round it
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texture(st.k + (bare ? '-bare' : '')), color: new THREE.Color(0.9, 0.88, 0.84), transparent: !bare, alphaTest: bare ? 0 : 0.35 }));
  pic.position.z = bare ? 0.035 : 0.02; g.add(pic);
  // a soft shadow on the wall below and right of the painting, and (without frame) the edge of the canvas
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.04, h * 1.04), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }));
  sh.position.set(0.035, -0.05, 0.006); g.add(sh);
  if (bare) { const edge = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), new THREE.MeshBasicMaterial({ color: 0x3a3128 })); edge.position.z = 0.017; g.add(edge); }
}
function hangAll() { SPOTS.forEach((_, i) => hang(i)); }

const CSS = `
#paintBtn{position:fixed;right:14px;top:50%;transform:translateY(-50%);z-index:4;writing-mode:vertical-rl;min-height:0;padding:14px 8px;box-shadow:0 4px 18px #0006}
#paintPanel{position:fixed;right:14px;top:50%;transform:translateY(-50%);z-index:5;width:min(300px,calc(100vw - 28px));max-height:calc(100vh - 150px);overflow:auto;padding:12px 14px 14px;box-shadow:0 8px 30px #0008}
#paintPanel h2{margin:0 0 8px;font:600 17px Georgia,serif;display:flex;justify-content:space-between;align-items:center}
#paintPanel h2 button{min-height:36px;min-width:36px;padding:0;font-size:18px}
#paintPanel label{display:block;font-size:12px;margin:8px 0 4px;color:#5a4f45}
#paintPanel select{width:100%}
#paintPanel .pp-frame{display:flex;gap:6px;margin-top:4px}#paintPanel .pp-frame button{flex:1;min-height:38px}
#paintPanel .pp-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
#paintPanel .pp-grid button{min-height:0;padding:0;aspect-ratio:1;border-radius:8px;overflow:hidden;position:relative;background:#cfc5b8 center/cover no-repeat;border:2px solid transparent}
#paintPanel .pp-grid button[aria-pressed=true]{border-color:#7a5320;box-shadow:0 0 0 2px #e8c88a}
#paintPanel .pp-grid button span{position:absolute;left:0;right:0;bottom:0;background:#000a;color:#fff;font-size:10.5px;line-height:1.2;padding:3px 4px;text-align:left}
#paintPanel .pp-grid button.none{background:linear-gradient(160deg,#b7c0b0,#97a294)}
#paintPanel .pp-all{width:100%;margin-top:10px;min-height:38px}
@media(max-width:650px){#paintBtn{top:auto;bottom:190px;transform:none}#paintPanel{top:70px;transform:none;max-height:calc(100vh - 270px)}}`;

function buildPanel() {
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const btn = document.createElement('button'); btn.id = 'paintBtn'; btn.textContent = 'Paintings'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'paintPanel');
  panel = document.createElement('section'); panel.id = 'paintPanel'; panel.className = 'panel'; panel.hidden = true; panel.setAttribute('aria-label', 'Paintings');
  panel.innerHTML = `<h2>Paintings <button type="button" class="pp-close" aria-label="Close">×</button></h2>
    <label for="ppSpot">Place on the wall</label><select id="ppSpot">${SPOTS.map((s, i) => `<option value="${i}">${s.name}</option>`).join('')}</select>
    <label>Painting</label><div class="pp-grid" role="group" aria-label="Painting">${PAINTINGS.map(([k, n]) => `<button type="button" data-k="${k}" class="${k === 'none' ? 'none' : ''}" ${k === 'none' ? '' : `style="background-image:url(st/hall/paint/${k}-bare.webp)"`}><span>${n}</span></button>`).join('')}</div>
    <label>Frame</label><div class="pp-frame" role="group" aria-label="Frame"><button type="button" data-f="1">With frame</button><button type="button" data-f="0">Without frame</button></div>
    <button type="button" class="pp-all">Use this everywhere</button>`;
  document.body.append(panel);   // 5 Dec: opened from the remote control, no side tab
  const open = (on) => { panel.hidden = !on; };
  panel.querySelector('.pp-close').addEventListener('click', () => open(false));
  panel.querySelector('#ppSpot').addEventListener('change', e => { sel = +e.target.value; mark(); });
  panel.querySelector('.pp-grid').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; state.spots[sel].k = b.dataset.k; save(); hang(sel); mark(); });
  panel.querySelector('.pp-frame').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; state.spots[sel].frame = b.dataset.f === '1'; save(); hang(sel); mark(); });
  panel.querySelector('.pp-all').addEventListener('click', () => { const s = state.spots[sel]; state.spots.forEach(o => { o.k = s.k; o.frame = s.frame; }); save(); hangAll(); mark(); });
  // keys typed in the panel must not walk the visitor around
  panel.addEventListener('keydown', e => e.stopPropagation());
  panel.open = open;
  mark();
}
function mark() {
  if (!panel) return;
  const st = state.spots[sel];
  panel.querySelector('#ppSpot').value = String(sel);
  panel.querySelectorAll('.pp-grid button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === st.k)));
  panel.querySelectorAll('.pp-frame button').forEach(b => { b.setAttribute('aria-pressed', String((b.dataset.f === '1') === st.frame)); b.disabled = st.k === 'none'; });
}

// the wall behind a mirror kept the mirror's shadow in its baked light. Repair the wall's own texture there: the texels inside each
// mirror's place are filled smoothly from the clean wall around them (a few hundred rounds of averaging with their neighbours).
function repairWalls(renderer, hallMeshes) {
  const walls = hallMeshes.filter(m => m.userData.matName === 'Wall_Sage' && m.material.map && m.material.map.image);
  if (!walls.length) return;
  const map = walls[0].material.map, im = map.image, W = im.width, H = im.height, rc = new THREE.Raycaster();
  const uvAt = (sp, a, y) => {   // texture coordinate of the wall at (a metres along the wall, height y)
    const n = new THREE.Vector3(...sp.n), side = new THREE.Vector3(n.z, 0, -n.x);
    const o = new THREE.Vector3(...sp.p).addScaledVector(side, a).setY(y).addScaledVector(n, 0.6);
    rc.set(o, n.clone().negate()); const h = rc.intersectObjects(walls, false)[0];
    return h && h.uv && h.distance < 0.9 ? h.uv.clone() : null;
  };
  for (const sp of SPOTS) {
    const cy = sp.p[1] + 0.08, RA = 0.56, RY = 0.86;
    // an affine map from wall metres to texture, measured at three points and checked at a fourth (all on one piece of the texture)
    const p0 = uvAt(sp, -0.9, cy - 1.1), p1 = uvAt(sp, 0.9, cy - 1.1), p2 = uvAt(sp, -0.9, cy + 1.1), p3 = uvAt(sp, 0.9, cy + 1.1);
    if (!p0 || !p1 || !p2 || !p3) continue;
    const ea = p1.clone().sub(p0).divideScalar(1.8), ey = p2.clone().sub(p0).divideScalar(2.2);
    const pred = p0.clone().addScaledVector(ea, 1.8).addScaledVector(ey, 2.2);
    if (pred.distanceTo(p3) * W > 3) continue;
    const toUV = (a, y) => p0.clone().addScaledVector(ea, a + 0.9).addScaledVector(ey, y - (cy - 1.1));
    // the texel box round the hole (with a margin of clean wall)
    const cs = [[-0.8, cy - 1.05], [0.8, cy - 1.05], [-0.8, cy + 1.05], [0.8, cy + 1.05]].map(([a, y]) => toUV(a, y));
    const x0 = Math.max(0, Math.floor(Math.min(...cs.map(c => c.x)) * W)), x1 = Math.min(W, Math.ceil(Math.max(...cs.map(c => c.x)) * W));
    const y0 = Math.max(0, Math.floor(Math.min(...cs.map(c => c.y)) * H)), y1 = Math.min(H, Math.ceil(Math.max(...cs.map(c => c.y)) * H));
    const bw = x1 - x0, bh = y1 - y0; if (bw < 4 || bh < 4 || bw * bh > 400000) continue;
    const c = document.createElement('canvas'); c.width = bw; c.height = bh; const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, x0, y0, bw, bh, 0, 0, bw, bh);
    const img = g.getImageData(0, 0, bw, bh), d = img.data;
    // which texels are in the hole: map each texel back to wall metres
    const det = ea.x * ey.y - ea.y * ey.x, hole = new Uint8Array(bw * bh);
    for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) {
      const du = (x0 + i + 0.5) / W - p0.x, dv = (y0 + j + 0.5) / H - p0.y;
      const a = (du * ey.y - dv * ey.x) / det - 0.9, y = (ea.x * dv - ea.y * du) / det + (cy - 1.1);
      if ((a / RA) ** 2 + ((y - cy) / RY) ** 2 < 1) hole[j * bw + i] = 1;
    }
    // fill: start from the average of the edge, then relax towards the surrounding wall (multi-pass Laplace)
    const f = new Float32Array(bw * bh * 3); let edge = [0, 0, 0], ne = 0;
    for (let k = 0; k < bw * bh; k++) { for (let q = 0; q < 3; q++) f[k * 3 + q] = d[k * 4 + q];
      if (!hole[k]) { const i = k % bw, j = (k / bw) | 0; if ((i > 0 && hole[k - 1]) || (i < bw - 1 && hole[k + 1]) || (j > 0 && hole[k - bw]) || (j < bh - 1 && hole[k + bw])) { for (let q = 0; q < 3; q++) edge[q] += d[k * 4 + q]; ne++; } } }
    if (!ne) continue;
    for (let k = 0; k < bw * bh; k++) if (hole[k]) for (let q = 0; q < 3; q++) f[k * 3 + q] = edge[q] / ne;
    const iters = Math.min(1500, Math.max(200, Math.max(bw, bh) * 4));
    for (let it = 0; it < iters; it++) for (let j = 1; j < bh - 1; j++) for (let i = 1; i < bw - 1; i++) {
      const k = j * bw + i; if (!hole[k]) continue;
      for (let q = 0; q < 3; q++) f[k * 3 + q] = (f[(k - 1) * 3 + q] + f[(k + 1) * 3 + q] + f[(k - bw) * 3 + q] + f[(k + bw) * 3 + q]) * 0.25;
    }
    for (let k = 0; k < bw * bh; k++) if (hole[k]) for (let q = 0; q < 3; q++) d[k * 4 + q] = f[k * 3 + q];
    const patch = new THREE.DataTexture(new Uint8Array(d.buffer.slice(0)), bw, bh, THREE.RGBAFormat);
    patch.flipY = false; patch.colorSpace = map.colorSpace; patch.needsUpdate = true;
    renderer.initTexture(map);
    renderer.copyTextureToTexture(patch, map, null, new THREE.Vector2(x0, y0));
    patch.dispose();
  }
}

export function hallReady({ scene, hallMeshes, renderer }) {
  removeMirrors(hallMeshes);
  try { repairWalls(renderer, hallMeshes); } catch (e) { console.warn('wall repair', e); }
  state = load() || { spots: SPOTS.map(s => ({ k: s.start, frame: true })) };
  SPOTS.forEach((s, i) => {
    const g = new THREE.Group(); g.position.set(...s.p); g.lookAt(s.p[0] + s.n[0], s.p[1], s.p[2] + s.n[2]); scene.add(g); groups.push(g);
    // an invisible target the size of the place, so a click on the painting (or the empty place) selects it
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), new THREE.MeshBasicMaterial({ visible: false })); hit.position.z = 0.05; hit.userData.spot = i; g.add(hit); hits.push(hit);
    g.userData.hit = hit;
  });
  // the hit planes are kept apart from the paintings so hang() can clear the paintings
  groups.forEach((g, i) => { g.remove(hits[i]); const h = new THREE.Group(); h.position.copy(g.position); h.quaternion.copy(g.quaternion); h.add(hits[i]); scene.add(h); });
  hangAll(); buildPanel();
}
export function handleClick(ray) {
  if (!panel) return false;
  const h = ray.intersectObjects(hits, false)[0];
  if (!h || h.distance > 16) return false;
  sel = h.object.userData.spot; mark(); panel.open(true); return true;
}
export function setVisible(on) { if (panel && !on) panel.hidden = true; }
export function openPanel() { if (panel) { mark(); panel.open(true); } }
