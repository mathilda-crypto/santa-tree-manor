// The Santa Tree Manor – step 1: decorate the hall tree, hidden quotes, and the wish pedestal.
// Reuses The Santa Tree catalogue (st/deco*.js, st/quotes.js): the same day plan (7 choices, pick 5),
// the same drawn and photo decorations, and the same quote bank in 8 languages.
// Everything is saved only in this browser (localStorage).
import * as THREE from 'three';
import { createDoveGlobe } from './dove.js';
import * as Books from './bookcases.js';
import * as Lights from './lights.js';

const W = window;
const LANGS = ['en', 'sv', 'de', 'fi', 'nb', 'da', 'es', 'pt'];
const LANG = (() => { let l = 'en'; /* 7 Dec (night): English unless chosen with the language button */ try { l = localStorage.getItem('stm-manor-lang') || l; } catch (e) {}   /* 5 Dec: the language button */ return LANGS.includes(l) ? (l === 'no' ? 'nb' : l) : 'en'; })();
const KEY = 'stm-manor-2026';
export const TREE = { x: 6.12, z: 2.68, r: 1.95, y0: 0.35, y1: 5.05 };      // the hall tree, three.js coords
export const PEDESTAL = { x: 0, z: -2.125 };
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
let D = W.DECO, QB = W.QUOTE_BANK || [];   // 7 Dec (night): deco.js and quotes.js now load just after manor.js (index.html); hallReady waits for them
const OK_KINDS = new Set(['hang', 'floor', 'stove']);
// the hall collection: new jewel-like ornaments and figurines (pictures in st/hall/deco/)
const HALL_DECO = [
  ['amber-marbled-bauble', 'Amber Marbled Bauble'],
  ['aubergine-quilted-bauble', 'Aubergine Quilted Bauble'],
  ['blush-fern-bauble', 'Blush Fern Bauble'],
  ['cobalt-moon-phase-bauble', 'Cobalt Moon Phase Bauble'],
  ['emerald-ribbed-onion', 'Emerald Ribbed Onion'],
  ['midnight-celestial-finial', 'Midnight Celestial Finial'],
  ['mint-gold-spiral', 'Mint Gold Spiral'],
  ['oxblood-ginkgo-bauble', 'Oxblood Ginkgo Bauble'],
  ['pearl-fluted-teardrop', 'Pearl Fluted Teardrop'],
  ['smoky-topaz-orb', 'Smoky Topaz Orb'],
  ['brushed-gold-starburst', 'Brushed Gold Starburst'],
  ['burgundy-velvet-bow', 'Burgundy Velvet Bow'],
  ['champagne-satin-bow', 'Champagne Satin Bow'],
  ['crystal-star', 'Crystal Star'],
  ['emerald-velvet-bow', 'Emerald Velvet Bow'],
  ['frosted-gold-pinecone', 'Frosted Gold Pinecone'],
  ['gilded-ginkgo-tree', 'Gilded Ginkgo Tree'],
  ['midnight-tartan-bow', 'Midnight Tartan Bow'],
  ['pearl-mistletoe', 'Pearl Mistletoe'],
  ['rose-gold-crescent', 'Rose Gold Crescent'],
  ['christmas-tiered-cake', 'Christmas Tiered Cake'],
  ['emerald-perfume-bottle', 'Emerald Perfume Bottle'],
  ['gold-filigree-lantern', 'Gold Filigree Lantern'],
  ['golden-pheasant', 'Golden Pheasant'],
  ['iridescent-butterfly', 'Iridescent Butterfly'],
  ['ivory-carousel', 'Ivory Carousel'],
  ['pink-wrapped-gift', 'Pink Wrapped Gift'],
  ['ruby-pomegranate', 'Ruby Pomegranate'],
  ['snowy-fir-globe', 'Snowy Fir Globe'],
  ['teal-hummingbird', 'Teal Hummingbird'],
  ['alpine-chalet', 'Alpine Chalet'],
  ['burgundy-ski-boot', 'Burgundy Ski Boot'],
  ['champagne-snowflake', 'Champagne Snowflake'],
  ['emerald-sled', 'Emerald Sled'],
  ['ivory-fox', 'Ivory Fox'],
  ['ivory-ice-skate', 'Ivory Ice Skate'],
  ['midnight-blue-santa', 'Midnight Blue Santa'],
  ['porcelain-snow-owl', 'Porcelain Snow Owl'],
  ['ruby-velvet-stocking', 'Ruby Velvet Stocking'],
  ['silver-reindeer', 'Silver Reindeer']
];
const HALL_ITEMS = new Map(HALL_DECO.map(([slug, name]) => ['h:' + slug, { key: 'h:' + slug, kind: 'hang', name, svg: () => `<img src="hall/deco/${slug}.webp">` }]));
// 5 Dec: clip-on candles. White ones stand on one shelf of every bookcase and come back when you take them, until the
// Santa Tree has 20. On the silver tray you choose each candle's colour before you clip it on.
const CANDLE_MAX = 20, TRAY_MAX = 7;
export const CANDLE_COLOURS = [['white', 'White', '#f4efe4'], ['red', 'Red', '#b3202c'], ['gold', 'Gold', '#d9b25c'], ['green', 'Green', '#2f6b45'], ['blue', 'Blue', '#3d5d9a'], ['pink', 'Pink', '#e7a5b6']];
const CANDLE = { key: 'candle', kind: 'hang', name: 'Candle' };
const candleTex = new Map();
function candlePicture(col = 'white') {   // a candle in a little brass clip, drawn (the flame is a separate glow)
  if (candleTex.has(col)) return candleTex.get(col);
  const hex = (CANDLE_COLOURS.find(c => c[0] === col) || CANDLE_COLOURS[0])[2];
  const c = document.createElement('canvas'); c.width = 48; c.height = 160; const g = c.getContext('2d');
  const base = new THREE.Color(hex), lt = base.clone().lerp(new THREE.Color(1, 1, 1), 0.35).getStyle(), dk = base.clone().multiplyScalar(0.72).getStyle();
  const gr = g.createLinearGradient(14, 0, 34, 0); gr.addColorStop(0, dk); gr.addColorStop(0.4, lt); gr.addColorStop(1, dk);
  g.fillStyle = gr; g.fillRect(16, 18, 16, 118);
  g.beginPath(); g.ellipse(24, 18, 8, 3, 0, 0, 7); g.fillStyle = lt; g.fill();                       // the top
  g.fillStyle = lt; g.beginPath(); g.moveTo(29, 18); g.quadraticCurveTo(33, 30, 30, 40); g.lineTo(28, 20); g.fill();   // a drip
  g.fillStyle = '#2a1d14'; g.fillRect(23, 8, 2, 11);                                                     // the wick
  const br = g.createLinearGradient(8, 0, 40, 0); br.addColorStop(0, '#8a6424'); br.addColorStop(0.5, '#f0d08a'); br.addColorStop(1, '#8a6424');
  g.fillStyle = br; g.fillRect(10, 134, 28, 10); g.beginPath(); g.moveTo(14, 144); g.lineTo(34, 144); g.lineTo(28, 158); g.lineTo(20, 158); g.fill();   // the clip
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const out = { tex: t, aspect: 160 / 48, url: c.toDataURL() }; candleTex.set(col, out); return out;
}
let flameTex = null;
function flameTexture() {
  if (flameTex) return flameTex;
  const c = document.createElement('canvas'); c.width = 32; c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(16, 40, 1, 16, 40, 22); gr.addColorStop(0, 'rgba(255,250,225,1)'); gr.addColorStop(0.35, 'rgba(255,200,90,.9)'); gr.addColorStop(1, 'rgba(255,140,40,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(16, 4); g.bezierCurveTo(26, 26, 26, 52, 16, 56); g.bezierCurveTo(6, 52, 6, 26, 16, 4); g.fill();
  flameTex = new THREE.CanvasTexture(c); return flameTex;
}
const flames = []; let candlesLit = true;
function itemOf(k) {
  if (k === 'candle') return CANDLE;
  if (HALL_ITEMS.has(k)) return HALL_ITEMS.get(k);
  try { const it = D.item(k); return OK_KINDS.has(it.kind) ? it : null; } catch (e) { return null; }
}
// the plain drawn ornaments are left out of the hall: only photo-quality pieces stand in the cabinets
function isPhoto(it) { try { return !pictureURL(it).startsWith('data:image/svg'); } catch (e) { return false; } }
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
// every decoration in the catalogue, once each (no days: everything is on the shelves from the start)
function allKeys() {
  const seen = new Set(), hang = [], floor = [];
  for (const k of [...D.PLAN.flat(), ...D.FALLBACK, ...D.EXTRA]) {
    if (seen.has(k)) continue; seen.add(k);
    const it = itemOf(k); if (!it || !isPhoto(it)) continue;
    (it.kind === 'hang' ? hang : floor).push(k);
  }
  hang.unshift(...HALL_ITEMS.keys());
  const out = []; let fi = 0;                    // mix: a floor piece after every three ornaments
  hang.forEach((k, i) => { out.push(k); if (i % 3 === 2 && fi < floor.length) out.push(floor[fi++]); });
  while (fi < floor.length) out.push(floor[fi++]);
  return out;
}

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
function loadPicture(it, col) {
  if (it.key === 'candle') return Promise.resolve(candlePicture(col));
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

// ------------------------------------------------------------------ the niche shelves
const SHELF_Y = [1.15, 1.75, 2.35], SLOTS = 4;
const NICHES = [   // axis: 'x' = niche faces +z (rear wall), 'z' = niche on a side wall; c = centre along the wall; f = front face; b = back
  { axis: 'x', c: -2.35, f: -9.63, b: -10.04 }, { axis: 'x', c: 2.35, f: -9.63, b: -10.04 },
  { axis: 'z', c: 4.6, f: -8.83, b: -9.24 }, { axis: 'z', c: 4.6, f: 8.83, b: 9.24 },
  { axis: 'z', c: 2.95, f: -8.83, b: -9.24 }, { axis: 'z', c: 2.95, f: 8.83, b: 9.24 },
  { axis: 'x', c: -7.3, f: -9.63, b: -10.04 }, { axis: 'x', c: 7.3, f: -9.63, b: -10.04 }
];
function inNiche(x, y, z) {
  for (const n of NICHES) {
    const along = n.axis === 'x' ? x : z, depth = n.axis === 'x' ? z : x;
    if (Math.abs(along - n.c) > 0.66) continue;
    const lo = Math.min(n.f, n.b) + 0.02, hi = Math.max(n.f, n.b) - 0.02;
    if (depth < lo || depth > hi) continue;
    for (const sy of SHELF_Y) if (y > sy + 0.004 && y < sy + 0.42) return true;
  }
  return false;
}
const slots = Books.shelfSlots();   // {x,y,z, key}: four places on every shelf of the eight bookcases
// the room was baked with small props on every shelf: take them away (shelves, LED strips and niche walls stay)
function clearShelves(meshes) {
  const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (const m of meshes) {
    const g = m.geometry, pos = g.attributes.position, idx = g.index && g.index.array; if (!idx) continue;
    m.updateMatrixWorld(true);
    const keep = []; let removed = 0;
    for (let i = 0; i < idx.length; i += 3) {
      a.fromBufferAttribute(pos, idx[i]).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(pos, idx[i + 1]).applyMatrix4(m.matrixWorld); c.fromBufferAttribute(pos, idx[i + 2]).applyMatrix4(m.matrixWorld);
      v.copy(a).add(b).add(c).multiplyScalar(1 / 3);
      const big = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) > 0.5;      // shelf boards and walls are big; props are small
      if (!big && inNiche(v.x, v.y, v.z)) { removed++; continue; }
      keep.push(idx[i], idx[i + 1], idx[i + 2]);
    }
    if (removed) g.setIndex(keep);
  }
}

// ------------------------------------------------------------------ setup (called when the hall has loaded)
let ctx = null;            // { scene, camera, ui helpers from app.js }
const sprites = [];        // placed decorations
const quoteCards = [];     // hidden quote cards in the hall
let wishGlow = null, globe = null;

export function hallReady(c) {
  ctx = c;
  Lights.register({ id: 'treeCandles', name: 'the candles on the Santa Tree', scene: 'boutique', meshes: [], set: on => { candlesLit = on; flames.forEach(f => f.visible = on); } });
  const withCatalogue = () => {   // the decorations on the tree, the shelves and the quote cards need deco.js / quotes.js
    D = W.DECO; QB = W.QUOTE_BANK || []; if (!D) return;
    { const ok = new Set([...allKeys(), 'candle']); S.placed = S.placed.filter(p => ok.has(p.k)); }
    S.placed.forEach(p => spawn(p));
    fillShelves();
    buildQuoteCards();
  };
  if (W.DECO && W.QUOTE_BANK) withCatalogue(); else W.addEventListener('stm-deco-ready', withCatalogue, { once: true });
  removeCloche(c.hallMeshes);
  globe = createDoveGlobe({ scene: c.scene, env: c.env, facing: -Math.PI / 2 + 0.55,
    position: new THREE.Vector3(PEDESTAL.x, 1.16 + 1.23 * 0.3, PEDESTAL.z) });   // the globe's gilded base stands on the velvet top
  try { const until = +localStorage.getItem(DOVE_KEY) || 0; if (until > Date.now()) globe.hold(Math.min(until, Date.now() + DOVE_WAIT)); } catch (e) {}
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

const shelfSprites = [];
function fillShelves() {
  const onTree = new Set(S.placed.map(p => p.k));
  allKeys().forEach((k, i) => {
    const sl = slots[i]; if (!sl) return;
    sl.key = k;
    if (onTree.has(k)) return;
    shelfSprite(sl);
  });
  const start = Math.ceil(allKeys().length / 8) * 8;   // the next shelf round: one place in each of the eight bookcases
  candleSlots = slots.slice(start, start + 8); candleSlots.forEach(sl => { sl.key = 'candle'; sl.candle = true; });
  refillCandles();
}
let candleSlots = [];
const candlesUsed = () => S.placed.filter(p => p.k === 'candle').length + trayItems.filter(t => t.k === 'candle').length;
function refillCandles() {
  let left = CANDLE_MAX - candlesUsed();
  for (const sl of candleSlots) {
    if (sl.sprite) { if (left <= 0) { ctx.scene.remove(sl.sprite); shelfSprites.splice(shelfSprites.indexOf(sl.sprite), 1); sl.sprite = null; } else left--; continue; }
    if (left > 0) { shelfSprite(sl); left--; }
  }
}
function shelfSprite(sl) {
  const it = itemOf(sl.key); if (!it) return;
  const mat = new THREE.SpriteMaterial({ transparent: true, alphaTest: 0.08, toneMapped: false });
  const sp = new THREE.Sprite(mat); sp.center.set(0.5, 0); sp.position.set(sl.x, sl.y, sl.z); sp.visible = false;
  sp.userData.slot = sl; sl.sprite = sp; ctx.scene.add(sp); shelfSprites.push(sp);
  loadPicture(it).then(({ tex, aspect }) => {
    mat.map = tex; mat.needsUpdate = true;
    let w = 0.3, h = w * aspect; if (h > 0.4) { h = 0.4; w = h / aspect; }
    if (it.key === 'candle') { h = 0.24; w = h / aspect; }
    sp.scale.set(w, h, 1); sp.visible = true;
  }).catch(() => { });
}
function takeFromShelf(sp) {
  if (trayItems.length >= TRAY_MAX) { setHint(`The tray is full: ${TRAY_MAX} pieces. Hang them on the Santa Tree first.`); return; }
  const sl = sp.userData.slot; ctx.scene.remove(sp); shelfSprites.splice(shelfSprites.indexOf(sp), 1); sl.sprite = null;
  trayItems.push({ k: sl.key, c: 'white' }); sel = trayItems.length - 1; renderSilver();
  setHint(trayItems.length >= TRAY_MAX ? 'The tray is full. Click the Santa Tree to hang the piece that is lit up on the tray.' : `On the tray: ${trayItems.length} of ${TRAY_MAX}. Take more, or click the Santa Tree to hang them.`);
  if (sl.candle) setTimeout(refillCandles, 1200);   // a new white candle comes onto the shelf
}
function putBack(k) { if (k === 'candle') { refillCandles(); return; } const sl = slots.find(s => s.key === k); if (sl && !sl.sprite) shelfSprite(sl); }

// ------------------------------------------------------------------ the silver tray (5 Dec): up to seven pieces at a time
let trayItems = [], sel = 0, carrying = null, trayPos = null;
function placeTray() { if (!trayPos) return; Object.assign(silver.style, { left: trayPos.x + 'px', top: trayPos.y + 'px', bottom: 'auto' }); }
const silver = document.createElement('section'); silver.className = 'deco-silver'; silver.hidden = true; silver.setAttribute('aria-label', 'The silver tray'); document.body.appendChild(silver);
{ const st = document.createElement('style'); st.textContent = `
.deco-silver{position:fixed;left:14px;bottom:86px;z-index:3;width:min(430px,calc(100vw - 28px));pointer-events:none}
.deco-silver[hidden]{display:none}
.deco-ghost{position:fixed;z-index:9;width:70px;height:70px;object-fit:contain;transform:translate(-50%,-50%);pointer-events:none;filter:drop-shadow(0 6px 10px #0007)}
.deco-silver .plate{cursor:grab;position:relative;aspect-ratio:720/275;background:url(st/hall/silver_tray.webp) center/contain no-repeat;filter:drop-shadow(0 8px 14px #0008);pointer-events:auto}
.deco-silver .items{position:absolute;left:15%;right:15%;top:22%;bottom:24%;display:flex;align-items:center;justify-content:center;gap:2%}
.deco-silver .it{flex:0 1 13%;aspect-ratio:1;min-width:0;min-height:0;padding:2px;border:0;border-radius:50%;background:radial-gradient(#fffdf7cc,#e8e4dccc);box-shadow:0 2px 5px #0005;display:grid;place-items:center;cursor:pointer}
.deco-silver .it{overflow:hidden;position:relative}.deco-silver .it img{position:absolute;inset:8%;width:84%;height:84%;object-fit:contain;pointer-events:none}
.deco-silver .it.sel{outline:3px solid #c99a3e;background:radial-gradient(#fff6dd,#f0d9a0)}
.deco-silver .it.empty{background:transparent;box-shadow:inset 0 0 0 1.5px #9b9ea566;cursor:default}
.deco-silver .bar{margin-top:6px;padding:8px 10px;background:var(--panel);border:1px solid var(--edge);border-radius:10px;pointer-events:auto;display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12.5px}
.deco-silver .bar b{font:600 14px Didot,Georgia,serif;flex:1 1 100%}
.deco-silver .sw{width:30px;height:30px;min-height:30px;padding:0;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #a79c8e}
.deco-silver .sw[aria-pressed=true]{box-shadow:0 0 0 3px #695541}
.deco-silver .bar .deco-btn{min-height:36px}
@media(max-width:650px){.deco-silver{left:10px;right:10px;width:auto;bottom:calc(var(--navh,150px) + 150px)}}`; document.head.appendChild(st); }
function renderSilver() {
  carrying = trayItems.length ? trayItems[Math.min(sel, trayItems.length - 1)].k : null;
  silver.hidden = !trayItems.length; if (!trayItems.length) return;
  sel = Math.min(sel, trayItems.length - 1);
  const cur = trayItems[sel], it = itemOf(cur.k);
  silver.innerHTML = `<div class="plate"><div class="items">${Array.from({ length: TRAY_MAX }, (_, i) => i < trayItems.length
      ? `<button type="button" class="it${i === sel ? ' sel' : ''}" data-i="${i}" aria-label="${esc(nameOf(itemOf(trayItems[i].k)))}${i === sel ? ' (next to hang)' : ''}"><img alt=""></button>`
      : '<span class="it empty"></span>').join('')}</div></div>
    <div class="bar"><b>${esc(cur.k === 'candle' ? `${(CANDLE_COLOURS.find(c => c[0] === cur.c) || CANDLE_COLOURS[0])[1]} candle` : nameOf(it))}</b>
      <span>${it.kind === 'hang' ? 'Click the Santa Tree to hang it.' : 'Click the floor round the tree to stand it there.'} ${trayItems.length} of ${TRAY_MAX} on the tray.</span>
      ${cur.k === 'candle' ? CANDLE_COLOURS.map(([k, n, h]) => `<button type="button" class="sw" data-c="${k}" style="background:${h}" aria-label="${n}" aria-pressed="${cur.c === k}" title="${n}"></button>`).join('') : ''}
      <button type="button" class="deco-btn" data-a="one">Put this back</button><button type="button" class="deco-btn" data-a="all">Put all back</button></div>`;
  silver.querySelectorAll('.it[data-i]').forEach((b, i) => { const t = trayItems[i]; loadPicture(itemOf(t.k), t.c).then(r => b.querySelector('img').src = r.url).catch(() => { });
    b.onpointerdown = e => {   // 5 Dec: drag the piece off the tray and drop it on the tree (a plain click picks it as the next one)
      e.preventDefault(); e.stopPropagation(); const sx = e.clientX, sy = e.clientY; let ghost = null;
      const mv = ev => { if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) { ghost = b.querySelector('img').cloneNode(); ghost.className = 'deco-ghost'; document.body.appendChild(ghost); }
        if (ghost) { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; } };
      const up = ev => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up);
        if (!ghost) { sel = i; renderSilver(); return; }
        ghost.remove(); sel = i; carrying = trayItems[i].k;
        const over = document.elementFromPoint(ev.clientX, ev.clientY);
        if (over && over.id === 'c' && ctx.rayXY) { if (!placeWith(ctx.rayXY(ev.clientX, ev.clientY))) renderSilver(); } else renderSilver(); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); }; });
  { const plate = silver.querySelector('.plate'); plate.onpointerdown = e => {   // drag the plate itself about the screen
      if (e.target.closest('.it')) return; e.preventDefault(); e.stopPropagation();
      const r = silver.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top;
      const mv = ev => { trayPos = { x: Math.max(0, Math.min(innerWidth - r.width, ev.clientX - ox)), y: Math.max(0, Math.min(innerHeight - 60, ev.clientY - oy)) }; placeTray(); };
      const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); }; }
  placeTray();
  silver.querySelectorAll('.sw').forEach(b => b.onclick = () => { cur.c = b.dataset.c; renderSilver(); });
  silver.querySelector('[data-a=one]').onclick = () => { const [t] = trayItems.splice(sel, 1); putBack(t.k); renderSilver(); };
  silver.querySelector('[data-a=all]').onclick = () => drop();
  silver.addEventListener('pointerdown', e => e.stopPropagation());
}
function drop() { const was = trayItems; trayItems = []; was.forEach(t => putBack(t.k)); renderSilver(); setHint(''); }
export const isCarrying = () => trayItems.length > 0;
export function showQuoteBook() { showBook(); }

// the tree's outline: how far the branches reach at every height (10 cm bands), so ornaments hang on the outside
let outline = null;
function treeOutline() {
  if (outline) return outline;
  outline = new Float32Array(60); const v = new THREE.Vector3();
  for (const m of ctx.treeMeshes) {
    const pos = m.geometry.attributes.position; m.updateMatrixWorld(true);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      const b = Math.floor(v.y * 10); if (b < 0 || b >= 60) continue;
      const r = Math.hypot(v.x - TREE.x, v.z - TREE.z); if (r < TREE.r && r > outline[b]) outline[b] = r;
    }
  }
  for (let b = 1; b < 59; b++) outline[b] = Math.max(outline[b], (outline[b - 1] + outline[b + 1]) / 2);
  return outline;
}
// a candle stands up from its clip: clip it right at the branch tips at its own height
function onTheTips(x, y, z) {
  const o = treeOutline(), b = Math.max(0, Math.min(59, Math.floor(y * 10)));
  const dx = x - TREE.x, dz = z - TREE.z, d = Math.hypot(dx, dz) || 1, r = Math.min(Math.max(d, o[b] * 0.9), o[b] + 0.02);
  return [TREE.x + dx / d * r, y, TREE.z + dz / d * r];
}
function onTheOutside(x, y, z) {
  const o = treeOutline(), b = Math.max(0, Math.min(59, Math.floor((y - 0.1) * 10)));
  let r = Math.max(o[b], o[Math.min(59, b + 1)], o[Math.min(59, b + 2)]) + 0.1;   // the sprite hangs from its top: clear the branches below it too
  const dx = x - TREE.x, dz = z - TREE.z, d = Math.hypot(dx, dz) || 1;
  r = Math.max(r, d);
  return [TREE.x + dx / d * r, y, TREE.z + dz / d * r];
}
function spawn(p) {
  const it = itemOf(p.k); if (!it) return;
  if (it.kind === 'hang' && ctx.treeMeshes.length) { const q = (p.k === 'candle' ? onTheTips : onTheOutside)(...p.p); p.p = q.map(v => +v.toFixed(3)); }
  const mat = new THREE.SpriteMaterial({ transparent: true, alphaTest: 0.08, toneMapped: false, depthWrite: true });
  const sp = new THREE.Sprite(mat);
  const floor = it.kind !== 'hang';
  sp.center.set(0.5, floor || p.k === 'candle' ? 0 : 1);
  sp.position.set(p.p[0], p.p[1], p.p[2]);
  sp.userData.placed = p; sp.visible = false;
  ctx.scene.add(sp); sprites.push(sp);
  if (p.k === 'candle') {   // a clip-on candle with a flickering flame
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, color: new THREE.Color(2.2, 1.6, 1.0) }));
    f.center.set(0.5, 0.15); f.position.set(p.p[0], p.p[1] + 0.262, p.p[2]); f.scale.set(0.06, 0.12, 1); f.visible = candlesLit; f.userData.ph = Math.random() * 6;
    ctx.scene.add(f); flames.push(f); sp.userData.flame = f;
  }
  loadPicture(it, p.c).then(({ tex, aspect }) => {
    mat.map = tex; mat.needsUpdate = true;
    if (p.k === 'candle') { sp.scale.set(0.27 / aspect, 0.27, 1); sp.visible = true; return; }
    const bow = /bow/.test(p.k), w = floor ? Math.min(1.25, Math.max(0.45, (it.w || 14) * 0.052)) : bow ? Math.min(0.62, 0.46 * (it.w || 1)) : Math.min(0.34, 0.26 * (it.w || 1));   // 5 Dec: smaller on the tree (the bows stay as they were)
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
export const trayOpen = () => false;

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
  if (carrying) return placeWith(ray);
  return pickOrRemove(ray, level);
}
function placeWith(ray) {
  {
    const it = itemOf(carrying);
    let point = null;
    if (it.kind === 'hang') {
      const hits = ray.intersectObjects(ctx.treeMeshes, false);
      const h = hits.find(h => Math.hypot(h.point.x - TREE.x, h.point.z - TREE.z) < TREE.r && h.point.y > 0.5 && h.point.y < 5.0);
      if (h) point = new THREE.Vector3(...(carrying === 'candle' ? onTheTips : onTheOutside)(h.point.x, h.point.y, h.point.z));
    } else {
      const t = -ray.ray.origin.y / ray.ray.direction.y;
      if (t > 0) { const p = ray.ray.origin.clone().addScaledVector(ray.ray.direction, t); const r = Math.hypot(p.x - TREE.x, p.z - TREE.z); if (r < 3.0 && r > 0.55) point = p.setY(0.005); }
    }
    if (!point) {
      // clicking another shelf piece puts it on the tray too
      const sh = ray.intersectObjects(shelfSprites, false)[0];
      if (sh && sh.distance < 9) { takeFromShelf(sh.object); return true; }
      setHint(it.kind === 'hang' ? 'Aim at the branches of the Santa Tree' : 'Aim at the floor around the tree'); return true;
    }
    const t = trayItems[sel], p = { k: carrying, p: [+point.x.toFixed(3), +point.y.toFixed(3), +point.z.toFixed(3)] };
    if (t.k === 'candle') p.c = t.c;
    S.placed.push(p); save(); spawn(p); ctx.sparkle && ctx.sparkle(point);
    trayItems.splice(sel, 1); if (sel >= trayItems.length) sel = 0; renderSilver();
    setHint(trayItems.length ? `${trayItems.length} more on the tray` : '');
    return true;
  }
}
function pickOrRemove(ray, level) {
  // 2) take a decoration from a shelf, or off the tree (it goes back to its shelf)
  const sh = ray.intersectObjects(shelfSprites, false)[0];
  const th = ray.intersectObjects(sprites, false)[0];
  if (sh && sh.distance < 9 && (!th || sh.distance < th.distance)) { takeFromShelf(sh.object); return true; }
  if (th && th.distance < 9) {
    const sp = th.object, p = sp.userData.placed;
    S.placed = S.placed.filter(q => q !== p); save();
    ctx.scene.remove(sp); sprites.splice(sprites.indexOf(sp), 1);
    if (sp.userData.flame) { ctx.scene.remove(sp.userData.flame); flames.splice(flames.indexOf(sp.userData.flame), 1); }
    putBack(p.k); setHint(p.k === 'candle' ? 'The candle is out. A new one waits on the shelf.' : 'Back on its shelf'); return true;
  }
  // 3) a hidden quote card
  const qh = ray.intersectObjects(quoteCards.filter(c => c.visible), false)[0];
  if (qh && qh.distance < 14) { const m = qh.object, i = m.userData.quote; showQuote(i, 'A note found in the hall'); collect(i); takeCard(m); return true; }
  // 4) the wish pedestal
  if (level === 0) {
    const ph = ray.intersectObject(ctx.pedestalHit, false)[0];
    if (ph && ph.distance < 2.6) { openWish(); return true; }
  }
  return false;
}

export function nearTree() { return false; }
let mover = null;
export function grab(ray) {
  if (!ctx || carrying) return false;
  const th = ray.intersectObjects(sprites, false)[0]; if (!th || th.distance > 9) return false;
  mover = { sp: th.object, moved: false }; return true;
}
export function moveTo(ray) {
  if (!mover) return;
  const sp = mover.sp, p = sp.userData.placed, it = itemOf(p.k); let q = null;
  if (it.kind === 'hang') { const h = ray.intersectObjects(ctx.treeMeshes, false).find(h => Math.hypot(h.point.x - TREE.x, h.point.z - TREE.z) < TREE.r && h.point.y > 0.5 && h.point.y < 5.0); if (h) q = (p.k === 'candle' ? onTheTips : onTheOutside)(h.point.x, h.point.y, h.point.z); }
  else { const t = -ray.ray.origin.y / ray.ray.direction.y; if (t > 0) { const v = ray.ray.origin.clone().addScaledVector(ray.ray.direction, t), r = Math.hypot(v.x - TREE.x, v.z - TREE.z); if (r < 3.0 && r > 0.55) q = [v.x, 0.005, v.z]; } }
  if (!q) return;
  p.p = q.map(v => +(+v).toFixed(3)); sp.position.set(...p.p); if (sp.userData.flame) sp.userData.flame.position.set(p.p[0], p.p[1] + 0.262, p.p[2]);
  mover.moved = true; setHint('Move it where you like it on the tree');
}
// true when the press was a drag (then it is not a click)
export function release() { if (!mover) return false; const m = mover; mover = null; if (m.moved) { save(); setHint(''); } return m.moved; }
export const moving = () => !!mover;
export function nearPedestal(x, z, level) { return level === 0 && Math.hypot(x - PEDESTAL.x, z - PEDESTAL.z) < 1.9; }   // 5 Dec: the wish is offered only right by the pedestal

// ------------------------------------------------------------------ hidden quote cards
const CARD_SPOTS = [      // x, y, z, facing yaw (0 = faces +z) – or ['drawer', bookcase, drawer]: hidden in a bookcase drawer
  ['drawer', 1, 0], ['drawer', 3, 1], ['drawer', 4, 1], ['drawer', 7, 0], [0, 4.62, -5.0, 0], [-5.575, 0.955, 5.42, Math.PI], [6.03, 1.36, -1.84, 0]
];
export const quoteMeshes = () => quoteCards.filter(c => c.visible);   // 6 Dec: a taken note is not in the way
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
    if (s[0] === 'drawer') {
      const mt = Books.drawerMount(s[1], s[2]); if (!mt) return;
      m.position.copy(mt.pos); m.rotation.x = -Math.PI / 2; m.scale.setScalar(0.85); mt.group.add(m);
    } else { m.position.set(s[0], s[1], s[2]); m.rotation.y = s[3]; }
    m.userData.quote = 25 + ((day * CARD_SPOTS.length + i) % Math.max(1, pool));   // new notes every day, from the extra pool
    if (!m.parent) ctx.scene.add(m); quoteCards.push(m);
  });
}
// 6 Dec: a note you have read is taken away; five minutes later a new one (one you have not found yet) is in its place
function takeCard(m) {
  m.visible = false; clearTimeout(m.userData.back);
  m.userData.back = setTimeout(() => {
    const pool = QB.length - 25, used = new Set([...S.quotes, ...quoteCards.map(c => c.userData.quote)]);
    let q = m.userData.quote;
    for (let k = 1; k <= pool; k++) { const c = 25 + ((m.userData.quote - 25 + k * 7) % Math.max(1, pool)); if (!used.has(c)) { q = c; break; } }
    m.userData.quote = q; m.visible = true;
  }, 5 * 60 * 1000);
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
// the room was baked with a glass cloche and a gold bauble on the pedestal: take them away, the dove globe stands there now
function removeCloche(meshes) {
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (const m of meshes) {
    const g = m.geometry, pos = g.attributes.position, idx = g.index && g.index.array; if (!idx) continue;
    m.updateMatrixWorld(true);
    const keep = []; let removed = 0;
    for (let i = 0; i < idx.length; i += 3) {
      a.fromBufferAttribute(pos, idx[i]).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(pos, idx[i + 1]).applyMatrix4(m.matrixWorld); c.fromBufferAttribute(pos, idx[i + 2]).applyMatrix4(m.matrixWorld);
      const x = (a.x + b.x + c.x) / 3, y = (a.y + b.y + c.y) / 3, z = (a.z + b.z + c.z) / 3;
      if (y > 1.165 && y < 2.3 && Math.hypot(x - PEDESTAL.x, z - PEDESTAL.z) < 0.45) { removed++; continue; }
      keep.push(idx[i], idx[i + 1], idx[i + 2]);
    }
    if (removed) g.setIndex(keep);
  }
}
export function wishLabel() {
  const left = globe && globe.waitLeft ? globe.waitLeft() : 0;
  if (left > 0) return '';   // while the dove is away: no button
  return 'Make a wish (E)';
}
export function watchPoint() { return globe ? globe.watch() : null; }
const isEve = () => { const d = new Date(); return (d.getMonth() === 11 && d.getDate() >= 24) || d.getMonth() === 0; };
function buildWishGlow() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,244,215,1)'); gr.addColorStop(0.3, 'rgba(255,214,140,.8)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  wishGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, color: new THREE.Color(1.8, 1.5, 1.1) }));
  wishGlow.position.set(PEDESTAL.x, 1.53, PEDESTAL.z); wishGlow.scale.set(0.8, 0.8, 1); wishGlow.visible = false;
  ctx.scene.add(wishGlow);
}
function refreshWish() { if (wishGlow) wishGlow.visible = !!S.wish; }
export function tick(t) {
  for (const f of flames) { const k = 0.85 + 0.12 * Math.sin(t * 9 + f.userData.ph) + 0.06 * Math.sin(t * 23 + f.userData.ph * 2); f.scale.set(0.06 * (0.9 + 0.1 * k), 0.12 * k, 1); }
  if (globe) globe.tick(t);
  if (wishGlow) wishGlow.visible = false;
  if (wishGlow && wishGlow.visible) { const k = 0.85 + 0.15 * Math.sin(t * 1.6); wishGlow.scale.set(0.8 * k, 0.8 * k, 1); wishGlow.material.opacity = 0.6 + 0.25 * k; }
}

// 4 Dec: no writing. The globe only asks you to make a wish, gives you a quiet moment, then the glass cracks and the dove flies away.
let wishing = false;
const DOVE_KEY = 'stm-manor-dove-back', DOVE_WAIT = 60 * 1000;   // 5 Dec: one minute
export function openWish() {
  if (wishing || (globe && globe.playing)) return;
  wishing = true;
  const el = document.createElement('div');
  el.className = 'wish-ask'; el.setAttribute('role', 'status');
  el.innerHTML = '<span>Make a wish</span><small>Think of what you wish for…</small>';
  if (!document.getElementById('wishAskCss')) {
    const st = document.createElement('style'); st.id = 'wishAskCss';
    st.textContent = `.wish-ask{position:fixed;left:50%;top:38%;transform:translate(-50%,-50%);z-index:4;pointer-events:none;text-align:center;color:#fff6e2;
      text-shadow:0 0 18px rgba(255,214,140,.9),0 2px 10px rgba(0,0,0,.6);opacity:0;transition:opacity .5s ease}
      .wish-ask.go{transition:transform .95s cubic-bezier(.55,0,.75,.4),opacity .95s ease-in}
      .wish-ask span{display:block;font:italic 600 clamp(30px,6vw,56px) Georgia,serif;letter-spacing:.02em}.wish-ask small{display:block;margin-top:6px;font:500 16px Georgia,serif;opacity:.85}
      .wish-ask.on{opacity:1}`;
    document.head.appendChild(st);
  }
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('on'));
  setHint('Make a wish…');
  /* 7 Dec (night): the words stay in full for a short moment, then shrink and fly into the glass globe to the dove – so you see
     where your wish goes – and the glass cracks as they arrive */
  setTimeout(() => {
    let dx = 0, dy = 0;
    if (ctx && ctx.camera) { const v = new THREE.Vector3(PEDESTAL.x, 1.55, PEDESTAL.z).project(ctx.camera);
      if (v.z < 1) { dx = (v.x + 1) / 2 * innerWidth - innerWidth / 2; dy = (1 - v.y) / 2 * innerHeight - innerHeight * 0.38; } }
    el.classList.add('go'); el.style.transform = `translate(calc(-50% + ${dx.toFixed(0)}px), calc(-50% + ${dy.toFixed(0)}px)) scale(.06)`; el.style.opacity = '0.15';
  }, 1700);
  setTimeout(() => {
    el.remove();
    setHint('Watch the dove…');
    const done = () => { wishing = false; try { localStorage.removeItem(DOVE_KEY); } catch (e) {} setHint('A new dove has come back to the globe. You may make a new wish.'); };
    try { localStorage.setItem(DOVE_KEY, String(Date.now() + DOVE_WAIT)); } catch (e) {}
    if (globe) globe.release(() => {}, DOVE_WAIT); else done();
    setTimeout(() => setHint('The dove has carried your wish away. A new dove comes back in a minute.'), 9000);
    if (globe) { const w = setInterval(() => { if (!globe.playing) { clearInterval(w); done(); } }, 1000); }
    setTimeout(() => ctx.sparkle && ctx.sparkle(new THREE.Vector3(PEDESTAL.x, 1.55, PEDESTAL.z)), 1450);
    ctx.sparkle && ctx.sparkle(new THREE.Vector3(PEDESTAL.x, 1.55, PEDESTAL.z));   // a little sparkle as the wish reaches the dove
  }, 2650);
}
// for the automatic tests
export const _test = { shelf: () => shelfSprites, take: sp => takeFromShelf(sp), tray: () => trayItems, setSel: i => { sel = i; renderSilver(); }, colour: c => { trayItems[sel].c = c; renderSilver(); } };
