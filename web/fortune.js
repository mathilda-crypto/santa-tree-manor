// 9 Dec: Christmas fortune cookies on the dining table (Mathilda), one by each plate. Click one: it cracks open, a slip of paper
// slides out, and one of her twenty Christmas fortunes comes up on a paper slip (no repeats until all twenty have been read).
import * as THREE from 'three';
const FORTUNES = [
  'May winter’s quiet magic bring warmth and peace to your home.',
  'A small act of kindness this season will return to you tenfold.',
  'The brightest holiday lights are the ones shared with those you love.',
  'Wishing you a year of crisp beginnings, cozy nights, and unexpected joy.',
  'Like a snowflake, the happiest holiday moments are one of a kind.',
  'Good tidings are on their way—welcome them with a grateful heart.',
  'May your cup overflow with cheer and your table with laughter.',
  'The best gift under your tree is the presence of those who cherish you.',
  'Step into the new year with this season’s warmth lighting your path.',
  'A cherished Christmas memory will soon inspire a brand-new tradition.',
  'Peace is not the absence of winter’s chill, but the warmth within.',
  'A quiet wish you hold is about to find its way to you.',
  'May a snowy night’s stillness bring clarity to your new year’s dreams.',
  'Your generosity today plants seeds of joy that will bloom all year.',
  'Joy lives in simple things: a warm fire, a shared song, a kind word.',
  'An unexpected reunion will make this holiday unforgettable.',
  'Let go of the year’s rush; Christmas magic lives in quiet moments.',
  'Good fortune follows those who carry the spirit of giving all year.',
  'May your worries melt like frost and your new year shine bright.',
  'Here is to a season of gratitude and a year of endless possibilities.',
];
let bag = [];
const next = () => { if (!bag.length) { bag = FORTUNES.map((_, i) => i); for (let i = bag.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [bag[i], bag[j]] = [bag[j], bag[i]]; } } return FORTUNES[bag.pop()]; };
const cookies = [], hits = [], glasses = [];
const TX = -14.3, TZ = 2.0, TOP = 0.81;
function half(mat, dir) {   // one wing of the cookie: a folded, bent half-disc
  const geo = new THREE.SphereGeometry(0.05, 20, 10, 0, Math.PI, 0, Math.PI / 2); geo.scale(0.8, 0.9, 1.5);
  const m = new THREE.Mesh(geo, mat); m.position.x = dir * 0.006; m.rotation.set(0, dir > 0 ? 0 : Math.PI, dir * 0.45); return m;   /* two tilted wings meet in a crease, like a folded cookie */
}
// 9 Dec: a coupe glass at every place (Mathilda's photo): a clear ribbed bowl on an amber stem and foot
function coupe() {
  const g = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.32, roughness: 0.04, metalness: 0, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const amber = new THREE.MeshPhysicalMaterial({ color: 0xe0a02c, transparent: true, opacity: 0.88, roughness: 0.08, clearcoat: 1, emissive: 0x3a2000 });
  const bp = []; for (let i = 0; i <= 12; i++) { const k = i / 12; bp.push(new THREE.Vector2(0.004 + 0.052 * Math.sin(k * Math.PI / 2) ** 0.8, 0.118 + 0.05 * k * k * 0.6 + k * 0.022)); }
  const bowl = new THREE.LatheGeometry(bp, 48), pos = bowl.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), r = Math.hypot(x, z); if (r < 0.01) continue; const a = Math.atan2(z, x), f = 1 + 0.035 * Math.cos(a * 24); pos.setX(i, x * f); pos.setZ(i, z * f); }   // the ribs
  bowl.computeVertexNormals(); const bm = new THREE.Mesh(bowl, glass); bm.renderOrder = 2; g.add(bm);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.0015, 4, 48), glass); rim.rotation.x = Math.PI / 2; rim.position.y = bp[12].y; g.add(rim);
  const sp = [[0.032, 0], [0.033, 0.004], [0.008, 0.012], [0.0045, 0.02], [0.0042, 0.1], [0.007, 0.112], [0.006, 0.12], [0, 0.121]].map(([x, y]) => new THREE.Vector2(x, y));
  g.add(new THREE.Mesh(new THREE.LatheGeometry(sp, 24), amber));
  return g;
}
export function build(scene) {
  if (cookies.length) return;
  const mat = new THREE.MeshStandardMaterial({ color: 0xd9a04a, roughness: 0.55, emissive: 0x2a1500 });
  const paper = new THREE.MeshStandardMaterial({ color: 0xfff6e0, roughness: 0.9, side: THREE.DoubleSide });
  const red = new THREE.MeshStandardMaterial({ color: 0xb3202a, roughness: 0.5 });
  let n = 0;
  for (const dx of [-1.08, -0.36, 0.36, 1.08]) for (const sz of [-1, 1]) {
    const g = new THREE.Group(); g.name = 'Fortune_Cookie_' + (++n); g.position.set(TX + dx + 0.2, TOP + 0.03, TZ + sz * 0.24); g.rotation.y = Math.random() * 6.28; scene.add(g);
    const a = new THREE.Group(), b = new THREE.Group(); a.add(half(mat, 1)); b.add(half(mat, -1)); g.add(a, b);
    const slip = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.022), paper); slip.rotation.x = -Math.PI / 2; slip.position.y = 0.0; slip.scale.x = 0.2; g.add(slip);
    const dot = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.012), red); dot.rotation.x = -Math.PI / 2; dot.position.set(0.06, 0.001, 0); slip.add(dot);   // a little red seal on the slip
    const hit = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.12, 0.17), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.02; g.add(hit); hits.push(hit);
    const c = { g, a, b, slip, open: 0, want: 0, t: 0 }; hit.userData.cookie = c; cookies.push(c);
    const cg = coupe(); cg.name = 'Coupe_Glass_' + n; cg.position.set(TX + dx - 0.2, TOP, TZ + sz * 0.16); scene.add(cg); glasses.push(cg);
  }
}
let card = null, cardT = null, cardClose = null;
function show(text, done) {
  if (!document.getElementById('fcCss')) { const st = document.createElement('style'); st.id = 'fcCss'; st.textContent = `
    .fc{position:fixed;left:50%;top:38%;transform:translate(-50%,-50%) rotate(-1.5deg) scale(.9);z-index:9;max-width:min(86vw,520px);padding:18px 26px 16px;background:#fffaf0;color:#3a2a1a;
      border-radius:4px;box-shadow:0 10px 30px #0008;font:italic 20px/1.45 Georgia,serif;text-align:center;opacity:0;transition:opacity .4s,transform .4s;cursor:pointer}
    .fc.on{opacity:1;transform:translate(-50%,-50%) rotate(-1.5deg) scale(1)}
    .fc small{display:block;margin-top:10px;font:600 11px/1 system-ui,sans-serif;letter-spacing:.14em;color:#b3202a;font-style:normal;text-transform:uppercase}
    .fc:before,.fc:after{content:'';position:absolute;top:50%;width:10px;height:10px;border-radius:50%;background:#b3202a;transform:translateY(-50%)}.fc:before{left:9px}.fc:after{right:9px}`; document.head.appendChild(st); }
  if (cardClose) cardClose(); clearTimeout(cardT);
  card = document.createElement('div'); card.className = 'fc'; card.setAttribute('role', 'status');
  card.innerHTML = `${text}<small>✦ Your Christmas fortune ✦</small>`; document.body.appendChild(card);
  requestAnimationFrame(() => card && card.classList.add('on'));
  const c = card; let closed = false; const close = () => { if (closed) return; closed = true; c.classList.remove('on'); setTimeout(() => c.remove(), 450); if (card === c) { card = null; cardClose = null; } if (done) done(); }; cardClose = close;
  c.addEventListener('click', close); cardT = setTimeout(close, Math.min(11000, 4500 + text.length * 70));
}
export function click(ray) {
  const h = ray.intersectObjects(hits, false)[0]; if (!h || h.distance > 4.5) return h ? 'Walk up to the table to open a fortune cookie' : null;
  const c = h.object.userData.cookie; if (c.gone) return null; c.want = 1; c.t = 0; const f = next(); show(f, () => eat(c)); return 'You crack open a fortune cookie…';
}
// 9 Dec (later): once you have read your fortune the cookie is gone (eaten); five minutes later a fresh one is back in its place
const BACK_MS = 5 * 60 * 1000, GONE_KEY = 'stm-cookies-gone';
let goneAt = {}; try { goneAt = JSON.parse(localStorage.getItem(GONE_KEY) || '{}') || {}; } catch (e) {}
const saveGone = () => { try { localStorage.setItem(GONE_KEY, JSON.stringify(goneAt)); } catch (e) {} };
function eat(c) { c.gone = 1; c.fade = 1; goneAt[c.g.name] = Date.now(); saveGone(); }
export function tick(dt) {
  const now = Date.now();
  for (const c of cookies) {
    if (!c.gone && goneAt[c.g.name] && now - goneAt[c.g.name] < BACK_MS) { c.gone = 1; c.fade = 0; c.g.visible = false; }   // still eaten after a reload
    if (c.gone) {
      if (c.fade > 0) { c.fade = Math.max(0, c.fade - dt * 2.5); c.g.scale.setScalar(Math.max(0.001, c.fade)); if (!c.fade) c.g.visible = false; }   // it shrinks away
      else if (now - (goneAt[c.g.name] || 0) >= BACK_MS) { c.gone = 0; c.want = 0; c.open = 0; c.pop = 0.001; c.g.visible = true; delete goneAt[c.g.name]; saveGone(); }
      continue;
    }
    if (c.pop) { c.pop = Math.min(1, c.pop + dt * 2.5); c.g.scale.setScalar(c.pop + 0.25 * Math.sin(c.pop * Math.PI)); if (c.pop >= 1) { c.pop = 0; c.g.scale.setScalar(1); } }   // a fresh cookie pops in
    if (c.want) { c.t += dt; if (c.t > 9) c.want = 0; }   // it puts itself back together for the next guest
    c.open += (c.want - c.open) * Math.min(1, dt * 5);
    c.a.rotation.z = c.open * 0.9; c.b.rotation.z = -c.open * 0.9; c.a.position.x = -c.open * 0.05; c.b.position.x = c.open * 0.05;
    c.slip.scale.x = 0.2 + c.open * 0.8; c.slip.position.y = c.open * 0.015;
  }
}
export const count = () => cookies.length;
// 9 Dec: for diningtable.js, which lets you move them about the table (or off it, onto the sideboard)
export const items = () => [...cookies.map((c, i) => ({ id: 'cookie' + (i + 1), g: c.g, name: 'fortune cookie' })), ...glasses.map((g, i) => ({ id: 'glass' + (i + 1), g, name: 'glass' }))];
