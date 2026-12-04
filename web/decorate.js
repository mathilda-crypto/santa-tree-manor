// The Santa Tree Manor – step 1: decorate the hall tree, hidden quotes, and the wish pedestal.
// Reuses The Santa Tree catalogue (st/deco*.js, st/quotes.js): the same day plan (7 choices, pick 5),
// the same drawn and photo decorations, and the same quote bank in 8 languages.
// Everything is saved only in this browser (localStorage).
import * as THREE from 'three';

const W = window;
const LANGS = ['en', 'sv', 'de', 'fi', 'nb', 'da', 'es', 'pt'];
const LANG = (() => { const l = (navigator.language || 'en').slice(0, 2).toLowerCase(); return LANGS.includes(l) ? (l === 'no' ? 'nb' : l) : 'en'; })();
const KEY = 'stm-manor-2026';
const TREE = { x: 6.12, z: 2.68, r: 1.95, y0: 0.35, y1: 5.05 };      // the hall tree, three.js coords
const PEDESTAL = { x: 0, z: -2.125 };
const PICKS = 5, CHOICES = 7;

// ------------------------------------------------------------------ saved state
const empty = () => ({ v: 1, placed: [], wish: '', wishAt: 0, quotes: [] });
let S = empty();
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(empty(), JSON.parse(raw)); } catch (e) { }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }

// ------------------------------------------------------------------ the calendar day
function today() {
  const d = new Date(), m = d.getMonth(), day = d.getDate();
  if (m === 11) return Math.min(25, day);
  if (m === 0) return 25;
  return 1;                                   // before December: day 1 as a preview
}
let viewDay = today();

// ------------------------------------------------------------------ catalogue
const D = W.DECO, QB = W.QUOTE_BANK || [];
const OK_KINDS = new Set(['hang', 'floor', 'stove']);
function itemOf(k) { try { const it = D.item(k); return OK_KINDS.has(it.kind) ? it : null; } catch (e) { return null; } }
function nameOf(it) {
  const N = W.DECO_NAMES && W.DECO_NAMES[LANG];
  return (it.names && it.names[LANG]) || (N && N[it.key]) || it.name || it.key;
}
function choicesFor(day) {
  const keys = [], seen = new Set();
  const add = k => { if (keys.length < CHOICES && !seen.has(k) && itemOf(k)) { keys.push(k); seen.add(k); } };
  (D.PLAN[day - 1] || []).forEach(add);
  // garlands, effects and the walking Santa are not in the 3D hall yet: fill with ornaments from the same catalogue
  let i = day * 3;
  while (keys.length < CHOICES && i < day * 3 + 60) { add((D.FALLBACK.concat(D.EXTRA))[i % (D.FALLBACK.length + D.EXTRA.length)]); i++; }
  return keys;
}
const placedOn = day => S.placed.filter(p => p.d === day);

// ------------------------------------------------------------------ pictures: SVG / photo -> texture
const texCache = new Map();
function pictureURL(it) {
  const s = it.svg();
  const img = s.match(/^<img[^>]*src="([^"]+)"/);
  if (img) return img[1].startsWith('data:') ? img[1] : 'st/' + img[1];
  const ext = s.match(/href="((?:room|live)\/[^"]+)"/);           // newer photo ornaments: use the photo itself
  if (ext) return 'st/' + ext[1];
  let svg = s;
  const vb = svg.match(/viewBox="([\d.\-\s]+)"/);
  if (vb && !/<svg[^>]*\swidth=/.test(svg)) {
    const [, , w, h] = vb[1].trim().split(/\s+/).map(Number);
    const sc = 320 / Math.max(w, h);
    svg = svg.replace('<svg', `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${Math.round(w * sc)}" height="${Math.round(h * sc)}"`);
  }
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
function loadPicture(it) {
  if (texCache.has(it.key)) return texCache.get(it.key);
  const p = new Promise((res, rej) => {
    const im = new Image(); im.decoding = 'async';
    im.onload = () => {
      const w = im.naturalWidth || 320, h = im.naturalHeight || 320, sc = Math.min(1, 384 / Math.max(w, h));
      const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(w * sc)); c.height = Math.max(2, Math.round(h * sc));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      res({ tex: t, aspect: c.height / c.width, url: im.src });
    };
    im.onerror = () => rej(new Error('picture failed: ' + it.key));
    im.src = pictureURL(it);
  });
  texCache.set(it.key, p); return p;
}

// ------------------------------------------------------------------ setup (called when the hall has loaded)
let ctx = null;            // { scene, camera, ui helpers from app.js }
const sprites = [];        // placed decorations
const quoteCards = [];     // hidden quote cards in the hall
let wishGlow = null;

export function hallReady(c) {
  ctx = c;
  bareTheTree(c.ornamentMeshes);
  S.placed.forEach(p => spawn(p));
  buildQuoteCards();
  buildWishGlow();
  refreshWish();
}

// the baked hall tree came fully decorated: take its baubles off, so the visitor decorates it (fairy lights and star stay)
function bareTheTree(meshes) {
  const v = new THREE.Vector3();
  for (const m of meshes) {
    const g = m.geometry, pos = g.attributes.position; m.updateMatrixWorld(true);
    const idx = g.index ? g.index.array : null; if (!idx) continue;
    const keep = [];
    for (let i = 0; i < idx.length; i += 3) {
      let cx = 0, cy = 0, cz = 0;
      for (let k = 0; k < 3; k++) { v.fromBufferAttribute(pos, idx[i + k]).applyMatrix4(m.matrixWorld); cx += v.x; cy += v.y; cz += v.z; }
      cx /= 3; cy /= 3; cz /= 3;
      const onTree = Math.hypot(cx - TREE.x, cz - TREE.z) < TREE.r && cy > TREE.y0 && cy < TREE.y1;
      if (!onTree) keep.push(idx[i], idx[i + 1], idx[i + 2]);
    }
    g.setIndex(keep);
  }
}

function spawn(p) {
  const it = itemOf(p.k); if (!it) return;
  const mat = new THREE.SpriteMaterial({ transparent: true, alphaTest: 0.08, toneMapped: false, depthWrite: true });
  const sp = new THREE.Sprite(mat);
  const floor = it.kind !== 'hang';
  sp.center.set(0.5, floor ? 0 : 1);
  sp.position.set(p.p[0], p.p[1], p.p[2]);
  sp.userData.placed = p; sp.visible = false;
  ctx.scene.add(sp); sprites.push(sp);
  loadPicture(it).then(({ tex, aspect }) => {
    mat.map = tex; mat.needsUpdate = true;
    const w = floor ? Math.min(1.25, Math.max(0.45, (it.w || 14) * 0.052)) : Math.min(0.62, 0.46 * (it.w || 1));
    sp.scale.set(w, w * aspect, 1); sp.visible = true;
  }).catch(() => { });
  return sp;
}

// ------------------------------------------------------------------ UI
const $ = s => document.querySelector(s);
function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const tray = el('section', 'panel deco-tray'); tray.hidden = true; tray.setAttribute('aria-label', 'Decorate the tree');
document.body.appendChild(tray);
const sheet = el('div', 'deco-sheet'); sheet.hidden = true; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true');
document.body.appendChild(sheet);
let selected = null;      // key of the decoration in hand

export const isModal = () => !sheet.hidden;
export const trayOpen = () => !tray.hidden;

export function openTray() { tray.hidden = false; renderTray(); }
export function closeTray() { tray.hidden = true; selected = null; setHint(''); }
function setHint(t) { ctx && ctx.setHint(t || ctx.defaultHint()); }

function renderTray() {
  const day = viewDay, keys = choicesFor(day), used = new Set(placedOn(day).map(p => p.k));
  const left = PICKS - used.size, open = day <= today();
  tray.innerHTML = '';
  const head = el('div', 'deco-head');
  head.append(
    el('button', 'deco-arrow', '‹'), el('div', 'deco-title', `<b>Day ${day}</b><span>${open ? (left > 0 ? `Choose ${left} more of today's ${keys.length}` : 'All five are on the tree') : 'Opens on ' + day + ' December'}</span>`),
    el('button', 'deco-arrow', '›'), el('button', 'deco-close', '✕'));
  const [prev, , next, close] = head.children;
  prev.setAttribute('aria-label', 'Previous day'); next.setAttribute('aria-label', 'Next day'); close.setAttribute('aria-label', 'Close');
  prev.disabled = day <= 1; next.disabled = day >= today();
  prev.onclick = () => { viewDay = Math.max(1, day - 1); selected = null; renderTray(); };
  next.onclick = () => { viewDay = Math.min(today(), day + 1); selected = null; renderTray(); };
  close.onclick = closeTray;
  tray.append(head);
  const row = el('div', 'deco-cards');
  keys.forEach(k => {
    const it = itemOf(k), isUsed = used.has(k);
    const b = el('button', 'deco-card' + (isUsed ? ' used' : '') + (selected === k ? ' sel' : ''));
    b.title = nameOf(it) + (isUsed ? ' (on the tree – click it there to take it off)' : '');
    b.setAttribute('aria-label', b.title);
    const im = el('img'); im.alt = ''; im.draggable = false; b.append(im);
    loadPicture(it).then(r => im.src = r.url).catch(() => { });
    b.disabled = !open || isUsed || (left <= 0 && !isUsed);
    b.onclick = () => {
      selected = selected === k ? null : k; renderTray();
      setHint(selected ? (it.kind === 'hang' ? `Click on the tree to hang the ${nameOf(it).toLowerCase()}` : `Click on the floor under the tree to place the ${nameOf(it).toLowerCase()}`) : '');
    };
    row.append(b);
  });
  tray.append(row);
  const foot = el('div', 'deco-foot');
  const letter = el('button', 'deco-btn', '✉ Santa\'s letter'); letter.onclick = () => showQuote(day === 25 ? (W.QUOTE_DAY25 ?? 24) : day - 1, 'Letter from Santa · Day ' + day);
  const book = el('button', 'deco-btn', '❦ Quote book'); book.onclick = showBook;
  foot.append(letter, book, el('span', 'deco-note', 'Click a decoration on the tree to take it off.'));
  tray.append(foot);
}

// ------------------------------------------------------------------ clicks in the hall
// returns true if the click was used here
export function handleClick(ray, level) {
  if (!ctx) return false;
  // 1) a decoration in hand: hang it on the tree or stand it on the floor
  if (selected && !tray.hidden) {
    const it = itemOf(selected);
    let point = null;
    if (it.kind === 'hang') {
      const hits = ray.intersectObjects(ctx.treeMeshes, false);
      const h = hits.find(h => Math.hypot(h.point.x - TREE.x, h.point.z - TREE.z) < TREE.r && h.point.y > 0.5 && h.point.y < 5.0);
      if (h) { const out = new THREE.Vector3(h.point.x - TREE.x, 0, h.point.z - TREE.z).normalize(); point = h.point.clone().addScaledVector(out, 0.16); }
    } else {
      const t = -ray.ray.origin.y / ray.ray.direction.y;
      if (t > 0) { const p = ray.ray.origin.clone().addScaledVector(ray.ray.direction, t); const r = Math.hypot(p.x - TREE.x, p.z - TREE.z); if (r < 3.0 && r > 0.55) point = p.setY(0.005); }
    }
    if (!point) { setHint(it.kind === 'hang' ? 'Aim at the branches of the Santa Tree' : 'Aim at the floor around the tree'); return true; }
    const p = { k: selected, d: viewDay, p: [+point.x.toFixed(3), +point.y.toFixed(3), +point.z.toFixed(3)] };
    S.placed.push(p); save(); spawn(p); ctx.sparkle && ctx.sparkle(point);
    selected = null; renderTray(); setHint('');
    return true;
  }
  // 2) take a decoration off (only while the tray is open)
  if (!tray.hidden) {
    const h = ray.intersectObjects(sprites, false)[0];
    if (h && h.distance < 12) {
      const sp = h.object, p = sp.userData.placed;
      S.placed = S.placed.filter(q => q !== p); save();
      ctx.scene.remove(sp); sprites.splice(sprites.indexOf(sp), 1);
      viewDay = p.d <= today() ? p.d : viewDay; renderTray(); return true;
    }
  }
  // 3) a hidden quote card
  const qh = ray.intersectObjects(quoteCards, false)[0];
  if (qh && qh.distance < 14) { const i = qh.object.userData.quote; showQuote(i, 'A note found in the hall'); collect(i); return true; }
  // 4) the wish pedestal
  if (level === 0) {
    const ph = ray.intersectObject(ctx.pedestalHit, false)[0];
    if (ph && ph.distance < 9) { openWish(); return true; }
  }
  return false;
}

export function nearTree(x, z, level) { return level === 0 && Math.hypot(x - TREE.x, z - TREE.z) < 4.2; }
export function nearPedestal(x, z, level) { return level === 0 && Math.hypot(x - PEDESTAL.x, z - PEDESTAL.z) < 3.6; }

// ------------------------------------------------------------------ hidden quote cards
const CARD_SPOTS = [      // x, y, z, facing yaw (0 = faces +z)
  [-2.35, 1.97, -9.66, 0], [7.3, 1.37, -9.66, 0], [-8.86, 1.37, 4.6, Math.PI / 2],
  [8.86, 2.57, 2.95, -Math.PI / 2], [0, 4.62, -5.0, 0], [-4.6, 1.25, 5.74, Math.PI], [6.03, 1.36, -1.84, 0]
];
function cardTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 176; const g = c.getContext('2d');
  g.fillStyle = '#fbf5e8'; g.fillRect(0, 0, 256, 176);
  g.strokeStyle = '#c99a3e'; g.lineWidth = 6; g.strokeRect(8, 8, 240, 160); g.lineWidth = 1.5; g.strokeRect(18, 18, 220, 140);
  g.fillStyle = '#a3142a'; g.font = 'italic 64px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('❦', 128, 80);
  g.fillStyle = '#7a5a1c'; g.font = '18px Georgia, serif'; g.fillText('a note for you', 128, 132);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function buildQuoteCards() {
  const tex = cardTexture(), day = today();
  const pool = QB.length - 25;
  CARD_SPOTS.forEach((s, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.235), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide }));
    m.position.set(s[0], s[1], s[2]); m.rotation.y = s[3];
    m.userData.quote = 25 + ((day * CARD_SPOTS.length + i) % Math.max(1, pool));   // new notes every day, from the extra pool
    ctx.scene.add(m); quoteCards.push(m);
  });
}
function quoteText(i) {
  const q = QB[i]; if (!q) return { t: '', a: '' };
  const A = W.QUOTE_AUTHORS && W.QUOTE_AUTHORS[q.a];
  return { t: (q.t[LANG] || q.t.en || ''), a: (A && A[LANG]) || q.a || '', y: q.y || '' };
}
function collect(i) { if (!S.quotes.includes(i)) { S.quotes.push(i); save(); } }

// ------------------------------------------------------------------ sheets (quote, book, wish)
function openSheet(html, onReady) {
  sheet.innerHTML = `<div class="deco-sheet-card">${html}<button class="deco-x" aria-label="Close">✕</button></div>`;
  sheet.hidden = false; ctx.onModal && ctx.onModal(true);
  sheet.querySelector('.deco-x').onclick = closeSheet;
  sheet.onclick = e => { if (e.target === sheet) closeSheet(); };
  onReady && onReady(sheet);
  const f = sheet.querySelector('textarea, button'); f && f.focus();
}
export function closeSheet() { sheet.hidden = true; ctx && ctx.onModal && ctx.onModal(false); }
document.addEventListener('keydown', e => { if (!sheet.hidden && e.key === 'Escape') closeSheet(); });

function showQuote(i, label) {
  const q = quoteText(i); collect(i);
  openSheet(`<p class="deco-kicker">${esc(label)}</p><blockquote>${esc(q.t).replace(/\n/g, '<br>')}</blockquote><p class="deco-author">${esc(q.a)}${q.y ? ' · ' + esc(q.y) : ''}</p>`);
}
function showBook() {
  const items = S.quotes.slice().sort((a, b) => a - b).map(i => { const q = quoteText(i); return `<li><span>${esc(q.t).replace(/\n/g, ' ')}</span><em>${esc(q.a)}</em></li>`; }).join('');
  openSheet(`<p class="deco-kicker">Your quote book</p><h2>${S.quotes.length} ${S.quotes.length === 1 ? 'note' : 'notes'} found</h2>${items ? `<ol class="deco-book">${items}</ol>` : '<p>Look around the hall – small cream cards with a red ❦ are hidden here and there. Santa\'s letter counts too.</p>'}`);
}

// ------------------------------------------------------------------ the wish pedestal
const isEve = () => { const d = new Date(); return (d.getMonth() === 11 && d.getDate() >= 24) || d.getMonth() === 0; };
function buildWishGlow() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,244,215,1)'); gr.addColorStop(0.3, 'rgba(255,214,140,.8)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  wishGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, color: new THREE.Color(1.8, 1.5, 1.1) }));
  wishGlow.position.set(PEDESTAL.x, 1.45, PEDESTAL.z); wishGlow.scale.set(1.1, 1.1, 1); wishGlow.visible = false;
  ctx.scene.add(wishGlow);
}
function refreshWish() { if (wishGlow) wishGlow.visible = !!S.wish; }
export function tick(t) { if (wishGlow && wishGlow.visible) { const k = 0.85 + 0.15 * Math.sin(t * 1.6); wishGlow.scale.set(1.1 * k, 1.1 * k, 1); wishGlow.material.opacity = 0.75 + 0.25 * k; } }

export function openWish() {
  if (S.wish && isEve()) {
    openSheet(`<p class="deco-kicker">Christmas Eve</p><h2>Your wish comes back to you</h2><blockquote class="deco-wish">${esc(S.wish).replace(/\n/g, '<br>')}</blockquote><p class="deco-small">You sealed it on ${new Date(S.wishAt).toLocaleDateString()}. May it find its way.</p>`);
    return;
  }
  if (S.wish) {
    openSheet(`<p class="deco-kicker">The wish pedestal</p><h2>Your wish is sealed</h2><p>It glows inside the glass until Christmas Eve, when it comes back to you.</p><div class="deco-row"><button class="deco-btn" id="wishRe">Rewrite my wish</button></div><p class="deco-small">Your wish stays only on this device. Nobody else can see it.</p>`,
      s => s.querySelector('#wishRe').onclick = () => writeWish());
    return;
  }
  writeWish();
}
function writeWish() {
  openSheet(`<p class="deco-kicker">The wish pedestal</p><h2>A wish for yourself</h2><p>Write one wish – for you, not for the world. It will be sealed in the glass and glow there through December. On Christmas Eve it comes back to you.</p>
    <label class="deco-label" for="wishText">Your wish</label><textarea id="wishText" maxlength="400" rows="4" placeholder="This Christmas I wish myself…">${esc(S.wish || '')}</textarea>
    <div class="deco-row"><button class="deco-btn primary" id="wishSeal">Seal my wish</button></div><p class="deco-small">Your wish stays only on this device. It is never sent anywhere.</p>`,
    s => {
      const ta = s.querySelector('#wishText');
      ta.addEventListener('keydown', e => e.stopPropagation());
      s.querySelector('#wishSeal').onclick = () => {
        const v = ta.value.trim(); if (!v) { ta.focus(); return; }
        S.wish = v; S.wishAt = Date.now(); save(); refreshWish(); closeSheet();
        ctx.sparkle && ctx.sparkle(new THREE.Vector3(PEDESTAL.x, 1.5, PEDESTAL.z));
        setHint('Your wish is sealed in the glass. It comes back to you on Christmas Eve.');
      };
    });
}
