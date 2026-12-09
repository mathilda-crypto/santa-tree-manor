// Furniture in the Santa Tree hall: the sapphire velvet sofa and the Santa sleigh glass table (both can be dragged
// around the ground floor; double-click turns them), the blue velvet prayer book on the table, two bouquets on the
// balcony and a walnut chest. Sofa and table shapes are ported from Sapphire-Velvet-Sofa-3D.html and
// Santa-Sleigh-Glass-Table-3D.html; the book's pages from Blue-Velvet-Prayer-Book.html.
import * as THREE from 'three';
import { get as FlowerChoice } from './flowers.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
import * as PowerBook from './powerbook.js';
import * as HopeBook from './hopebook.js';   // 7 Dec: the green velvet Hope · Whispers

const KEY = 'stm-manor-furniture';
const toLin = c => Math.pow(c, 2.2);            // the original viewers used colours as screen values

// ------------------------------------------------------------------ shared shape helpers (as in the originals)
function shapeKit() {
  const V = [];
  const add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, k) => a.map(v => v * k), sub = (a, b) => add(a, mul(b, -1));
  const cross = ([x, y, z], [u, v, w]) => [y * w - z * v, z * u - x * w, x * v - y * u];
  const unit = a => mul(a, 1 / Math.hypot(...a));
  function surface(rows, columns, point, material) {
    for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) {
      const a = point(r / rows, c / columns), b = point((r + 1) / rows, c / columns), cc = point((r + 1) / rows, (c + 1) / columns), d = point(r / rows, (c + 1) / columns);
      for (const [p, n, color] of [a, b, cc, a, cc, d]) V.push(...p, ...n, ...color, material);
    }
  }
  function ellipsoid(center, radii, color, o = {}) {
    const axis = o.axis || [0, 1, 0];
    const x = unit(cross(axis, Math.abs(axis[2]) > 0.94 ? [0, 1, 0] : [0, 0, 1])), z = cross(x, axis);
    const orient = ([a, b, c]) => add(add(mul(x, a), mul(axis, b)), mul(z, c));
    surface(o.rows || 10, o.columns || 16, (v, u) => {
      const lat = v * Math.PI, lon = u * 2 * Math.PI;
      const nn = [Math.sin(lat) * Math.cos(lon), Math.cos(lat), Math.sin(lat) * Math.sin(lon)];
      return [add(center, orient(nn.map((n, i) => n * radii[i]))), unit(orient(nn.map((q, i) => q / radii[i]))), color];
    }, o.material || 0);
  }
  return { V, add, mul, sub, cross, unit, surface, ellipsoid };
}

function sofaVertices() {
  const K = shapeKit(), { V, add, mul, sub, cross, unit, surface, ellipsoid } = K;
  const blue = [.076, .233, .445], wood = [.31, .155, .086], brass = [.73, .51, .24], tau = Math.PI * 2;
  const signedPower = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);
  function mesh(rows, cols, point, color, material = 0) {
    surface(rows, cols, (u, v) => {
      const p = point(u, v), du = sub(point(u + .0001, v), point(u - .0001, v)), dv = sub(point(u, v + .0001), point(u, v - .0001)), raw = cross(du, dv);
      return [p, Math.hypot(...raw) > 1e-12 ? unit(raw) : [0, 1, 0], color];
    }, material);
  }
  function upholstery(center, radii, power, color = blue, material = 0) {
    mesh(24, 48, (u, v) => {
      const a = Math.PI * (u - .5), b = tau * v, w = signedPower(Math.cos(a), power);
      return add(center, [radii[0] * w * signedPower(Math.cos(b), power), radii[1] * signedPower(Math.sin(a), power), radii[2] * w * signedPower(Math.sin(b), power)]);
    }, color, material);
  }
  function moulding(path, vr, dr, color, material = 0) {
    mesh(80, 12, (u, v) => {
      const c = path(u), slope = unit(sub(path(u + .0001), path(u - .0001))), a = unit(cross([0, 0, 1], slope)), b = cross(a, slope);
      return add(c, add(mul(a, vr * Math.cos(tau * v)), mul(b, dr * Math.sin(tau * v))));
    }, color, material);
  }
  const studLine = (path, count) => { for (let i = 0; i < count; i++) ellipsoid(path(i / (count - 1)), [.009, .009, .009], brass, { rows: 4, columns: 6, material: 1 }); };
  upholstery([0, -.335, 0], [1.27, .13, .53], .29, wood, .35);
  upholstery([0, -.253, 0], [1.23, .135, .51], .31);
  upholstery([0, -.102, .106], [1.045, .159, .468], .31);
  const rail = u => { const x = (2 * u - 1) * 1.24; return [x, -.385 - .049 * Math.exp(-x * x * 10) + .075 * Math.pow(x / 1.24, 8), .485]; };
  moulding(rail, .065, .044, wood, .4);
  moulding(u => add(rail(u), [0, -.028, .032]), .012, .013, [.38, .22, .13], .45);
  studLine(u => add(rail(u), [0, .09, .021]), 113);
  for (const side of [-1, 1]) for (const end of [-1, 1]) {
    const x = side * 1.133, z = end * .431;
    const profile = [[-.685, .038], [-.673, .044], [-.65, .048], [-.631, .065], [-.602, .072], [-.568, .049], [-.516, .044], [-.469, .057], [-.401, .092], [-.348, .08]];
    for (let i = 0; i < profile.length - 1; i++) {
      const [y0, r0] = profile[i], [y1, r1] = profile[i + 1];
      mesh(2, 24, (u, v) => { const y = y0 + (y1 - y0) * u, r = r0 + (r1 - r0) * u; return [x + side * (y + .348) * .17 + r * Math.cos(tau * v), y, z + r * Math.sin(tau * v)]; }, wood, .45);
    }
    upholstery([x - side * .057, -.683, z], [.039, .009, .039], .8, wood, .4);
  }
  const crest = x => .51 + .23 * Math.exp(-x * x * 8) + .055 * Math.exp(-Math.pow((Math.abs(x) - .93) / .22, 2)) - .13 * Math.pow(Math.abs(x) / 1.23, 10);
  const rows = [.24, .47, .70, .9];
  const buttons = rows.flatMap((f, j) => Array.from({ length: j % 2 ? 7 : 8 }, (_, i) => [-.91 + i * .26 + (j % 2 ? .13 : 0), f]));
  function faceZ(x, f) {
    let z = -.265 - .129 * f + .039 * Math.cos(x * 2.7);
    for (const [bx, bf] of buttons) { const dx = x - bx, dy = f - bf; if (dx * dx + dy * dy < .016) z -= .056 * Math.exp(-(dx * dx / .00095 + dy * dy / .0019)); }
    const fade = Math.sin(Math.PI * f) * Math.max(0, 1 - Math.pow(x / 1.19, 8));
    return z + .028 * fade * Math.pow(Math.abs(Math.cos((x / .26 + f / .46) * Math.PI) * Math.cos((x / .26 - f / .46) * Math.PI)), .5);
  }
  const backPoint = (u, v) => {
    const x = (u * 2 - 1) * 1.204, a = tau * v, f = (1 - Math.cos(a)) * .5, top = crest(x);
    const edge = Math.max(.15, Math.sqrt(Math.max(0, 1 - Math.pow(x / 1.224, 20))));
    const front = faceZ(x, f), rear = -.631 - .075 * f + .055 * Math.pow(x / 1.22, 2);
    return [x, -.222 + (top + .222) * f, (front + rear) / 2 + edge * (front - rear) / 2 * signedPower(Math.sin(a), .24)];
  };
  mesh(180, 120, backPoint, blue);
  for (const side of [-1, 1]) upholstery([side * 1.202, .129, -.486], [.045, .336, .116], .52);
  for (const [x, f] of buttons) {
    const p = backPoint((x / 1.204 + 1) / 2, Math.acos(1 - 2 * f) / tau);
    ellipsoid(add(p, [0, 0, .006]), [.015, .014, .009], [.047, .139, .275], { rows: 6, columns: 10 });
  }
  const crown = u => { const x = (2 * u - 1) * 1.225; return [x, crest(x) + .008, -.53 + .03 * x * x]; };
  moulding(crown, .062, .105, wood, .45);
  moulding(u => add(crown(u), [0, .027, .077]), .017, .024, [.38, .20, .108], .5);
  studLine(u => add(crown(u), [0, -.013, .103]), 116);
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) {
    const d = i * .042;
    moulding(u => [side * (.015 + d + u * .124), .827 - d * .30 + (.105 - d * .21) * Math.sin(Math.PI * (.22 + .78 * u)) - .031 * u, -.514 + .088 * u], .012, .02, [.39, .214, .127], .5);
  }
  ellipsoid([0, .863, -.488], [.041, .062, .034], wood, { material: .5 });
  for (const side of [-1, 1]) {
    upholstery([side * 1.155, -.074, .0], [.151, .285, .503], .31);
    upholstery([side * 1.174, .21, -.024], [.221, .176, .584], .55);
    upholstery([side * 1.197, .205, .474], [.229, .201, .174], .81);
    const scroll = u => { const a = -1.05 + u * tau * .94, r = .171 - .102 * u; return [side * (1.191 + r * Math.cos(a)), .203 + r * Math.sin(a), .48 + .165 * Math.sqrt(1 - (r / .225) ** 2)]; };
    studLine(scroll, 37);
    studLine(u => [side * (1.151 + .105 * u), -.266 + .3 * u, .529 + .044 * u], 19);
    const sideRail = u => [side * 1.25, -.367 + .022 * Math.sin(u * Math.PI), -.488 + u * .971];
    mesh(50, 14, (u, v) => add(sideRail(u), [.044 * Math.cos(tau * v), -.057 * Math.sin(tau * v), 0]), wood, .38);
  }
  return V;
}

function tableVertices() {
  const K = shapeKit(), { V, add, mul, sub, cross, unit, surface, ellipsoid } = K;
  const brass = [.52, .32, .13], gold = [.72, .49, .25], trim = [.85, .64, .36], pale = [.86, .70, .48], dark = [.23, .12, .06];
  const sculpt = (center, radii, color, axis) => ellipsoid(center, radii, color, { axis, material: 1, rows: 18, columns: 26 });
  function tube(points, radius, color, depth = 1, material = 1, steps = 40) {
    const path = t => {
      const index = Math.min(points.length - 2, Math.floor(t * (points.length - 1))), u = t * (points.length - 1) - index;
      const a = points[Math.max(0, index - 1)], b = points[index], c = points[index + 1], d = points[Math.min(points.length - 1, index + 2)];
      return b.map((v, j) => .5 * (2 * v + (-a[j] + c[j]) * u + (2 * a[j] - 5 * v + 4 * c[j] - d[j]) * u * u + (-a[j] + 3 * v - 3 * c[j] + d[j]) * u * u * u));
    };
    surface(steps, 12, (v, u) => {
      const tangent = unit(sub(path(Math.min(1, v + .001)), path(Math.max(0, v - .001))));
      const right = unit(cross(tangent, Math.abs(tangent[2]) > .94 ? [0, 1, 0] : [0, 0, 1])), across = cross(tangent, right);
      const n = add(mul(right, Math.cos(u * 2 * Math.PI)), mul(across, Math.sin(u * 2 * Math.PI)));
      return [add(path(v), mul(n.map((x, i) => i === 2 ? x * depth : x), radius)), n, color];
    }, material);
  }
  for (const z of [-.47, .47]) {
    const runner = [[-1.39, -.10, z], [-1.50, -.22, z], [-1.40, -.43, z], [-.9, -.51, z], [.70, -.51, z], [1.37, -.43, z], [1.57, -.16, z], [1.50, .01, z], [1.35, .04, z], [1.28, -.055, z]];
    tube(runner, .049, brass, 1.35);
    tube(runner.map(([x, y, a]) => [x, y + .035, a + Math.sign(z) * .041]), .016, trim);
    tube([[-1.28, -.44, z], [-1.08, -.16, z], [-.92, .08, z], [-.74, .01, z]], .068, gold);
    tube([[.35, -.48, z], [.81, -.36, z], [1.11, -.16, z], [1.18, -.045, z]], .055, gold);
  }
  sculpt([-.23, -.33, 0], [1.10, .105, .52], gold);
  sculpt([-.78, -.08, 0], [.17, .37, .45], brass, unit([-.45, 1, 0]));
  for (const x of [-1.12, 1.12]) for (const z of [-.38, .38]) { tube([[x, -.45, z], [x, .48, z]], .038, brass, 1, 1, 2); sculpt([x, .461, z], [.082, .027, .082], trim); }
  surface(36, 64, (v, u) => {
    const a = 2 * Math.PI * u, fold = (.010 + .018 * v) * Math.cos(11 * a + v * 2), x = -.54 + .62 * v * v, y = .21 - .53 * v;
    const rx = .14 + .36 * v + fold, rz = .245 + .075 * v + fold;
    return [[x + rx * Math.cos(a), y, rz * Math.sin(a)], unit([Math.cos(a), .30, Math.sin(a)]), gold];
  }, 1);
  tube([[.26, -.304, -.30], [.48, -.308, -.17], [.57, -.31, 0], [.48, -.308, .17], [.26, -.304, .30]], .021, trim);
  for (const z of [-.15, .15]) sculpt([.47, -.327, z], [.17, .045, .086], brass);
  sculpt([-.52, .075, 0], [.24, .23, .275], gold);
  sculpt([-.59, .317, 0], [.165, .164, .16], brass, unit([-.2, 1, 0]));
  sculpt([-.50, .294, 0], [.103, .116, .116], pale);
  tube([[-.515, .228, -.113], [-.493, .32, -.129], [-.511, .423, -.077], [-.53, .447, 0], [-.511, .423, .077], [-.493, .32, .129], [-.515, .228, .113]], .022, trim);
  sculpt([-.392, .29, 0], [.033, .036, .034], trim);
  for (const s of [-1, 1]) {
    sculpt([-.415, .324, s * .052], [.012, .008, .020], dark);
    tube([[-.416, .342, s * .029], [-.424, .350, s * .054], [-.436, .343, s * .079]], .008, pale);
    tube([[-.392, .264, s * .015], [-.387, .252, s * .047], [-.419, .242, s * .091]], .014, pale);
    tube([[-.61, .14, s * .20], [-.46, -.019, s * .30], [-.22, -.045, s * .29]], .072, gold);
    sculpt([-.232, -.044, s * .29], [.053, .066, .075], trim);
    sculpt([-.158, -.074, s * .29], [.066, .045, .051], pale);
  }
  sculpt([-.438, .189, 0], [.082, .119, .099], pale, unit([-.30, 1, 0]));
  for (let i = -5; i <= 5; i++) { const z = i * .016; tube([[-.399, .246, z], [-.375, .195, z + .009], [-.41, .138, z - .009], [-.457, .093 + Math.abs(z) * .64, z * .63]], .010, i % 2 ? trim : pale, .85, 1, 12); }
  for (const [x, z, sign] of [[-.73, .49, 1], [-.4, -.50, -1], [.72, .48, 1]]) {
    const green = [.105, .22, .115], start = [x, -.426, z], end = [x + .31 * sign, -.33, z + .06 * sign];
    tube([start, end], .009, brass, 1, 1, 3);
    for (let i = 1; i < 13; i++) for (const side of [-1, 1]) { const p = add(start, mul(sub(end, start), i / 14)); tube([p, add(p, [.071 * sign, .022 + (i % 3) * .008, side * (.10 - i * .005)])], .005, green, 1, 0, 2); }
  }
  const w = 1.79, d = .81, y = .50;
  const pane = (a, b, c, e, n, color, material) => { for (const p of [a, b, c, a, c, e]) V.push(...p, ...n, ...color, material); };
  const corners = [[-w, -d], [w, -d], [w, d], [-w, d]];
  for (let k = 0; k < 4; k++) { const [x, z] = corners[k], [a, b] = corners[(k + 1) % 4]; pane([x, y, z], [a, y, b], [a, y - .028, b], [x, y - .028, z], unit([b - z, 0, x - a]), [.44, .67, .64], 4); }
  pane([-w, y, -d], [w, y, -d], [w, y, d], [-w, y, d], [0, 1, 0], [.83, .93, .95], 3);
  pane([-w, y - .028, d], [w, y - .028, d], [w, y - .028, -d], [-w, y - .028, -d], [0, -1, 0], [.83, .93, .95], 3);
  return V;
}

// split a vertex list into meshes by material band
function meshesFrom(V, bands) {
  const out = [];
  for (const { test, mat } of bands) {
    const pos = [], nor = [], col = [];
    for (let o = 0; o < V.length; o += 10) {
      if (!test(V[o + 9])) continue;
      pos.push(V[o], V[o + 1], V[o + 2]); nor.push(V[o + 3], V[o + 4], V[o + 5]); col.push(toLin(V[o + 6]), toLin(V[o + 7]), toLin(V[o + 8]));
    }
    if (!pos.length) continue;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeBoundingSphere(); out.push(new THREE.Mesh(g, mat));
  }
  return out;
}

// ------------------------------------------------------------------ small canvas textures
function grainTexture(base, dark, w = 512, h = 128) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = dark; g.globalAlpha = 0.05 + Math.random() * 0.12; g.lineWidth = 0.6 + Math.random() * 2.4;
    const y0 = Math.random() * h; g.beginPath(); g.moveTo(0, y0);
    for (let x = 0; x <= w; x += 16) g.lineTo(x, y0 + Math.sin(x / 47 + i) * 5 + Math.sin(x / 13 + i * 3) * 1.5);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function velvetTexture(base) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 128, 128);
  const im = g.getImageData(0, 0, 128, 128);
  for (let i = 0; i < im.data.length; i += 4) { const n = (Math.random() - 0.5) * 18; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n; }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// ------------------------------------------------------------------ state
let ctx = null;
// 5 Dec: the book on the sofa table: the blue velvet prayer book, or Mathilda's pink velvet "Invisible Power · Whispers"
export const BOOKS = [{ key: 'blue', name: 'The blue velvet prayer book' }, { key: 'green', name: 'Hope · Whispers (green velvet)' }, { key: 'pink', name: 'Invisible Power · Whispers (pink velvet)' }];
const BOOK_KEY = 'stm-manor-book', bookMats = new Map(), bookOrig = new Map();
let bookChoice = 'blue';   // 5 Dec (evening): both books lie on the table now; the blue one keeps its own cover
export const getBook = () => bookChoice;
export function setBook(k) { bookChoice = k; try { localStorage.setItem(BOOK_KEY, k); } catch (e) {} }   /* 7 Dec: all three books lie on the table, each in its own cover (dressBook no longer recolours the blue one) */
// 5 Dec: a button over the open book swaps it for the other one (the blue prayer book ⇄ the pink Invisible Power · Whispers)
const swapB = document.createElement('button'); swapB.type = 'button'; swapB.className = 'book-swap'; swapB.hidden = true; document.body.appendChild(swapB);
{ const st = document.createElement('style'); st.textContent = '.book-swap{position:fixed;left:14px;top:14px;z-index:12;min-height:42px;border-radius:21px;padding:0 18px;font:15px Georgia,serif;background:#fbf0d9;border:1px solid #ac8b59;color:#3a2a20;cursor:pointer;box-shadow:0 6px 18px #0006}.book-swap[hidden]{display:none}'; document.head.appendChild(st); }
const WRAPS = '.ip-wrap,.pb-wrap,.hb-wrap';
function openChoice(k) { if (k === 'pink') PowerBook.show(ctx); else if (k === 'green') HopeBook.show(ctx); else openBook(); }
function showSwap() { swapB.textContent = '📚 Choose another book'; swapB.hidden = false;   /* 7 Dec: three books now, so the button goes back to the choice */
  const w = [...document.querySelectorAll(WRAPS)]; const obs = new MutationObserver(() => { if (w.every(x => x.hidden)) { swapB.hidden = true; obs.disconnect(); } }); w.forEach(x => obs.observe(x, { attributes: true, attributeFilter: ['hidden'] })); }
swapB.onclick = () => { document.querySelectorAll(WRAPS).forEach(x => x.hidden = true); swapB.hidden = true; ctx && ctx.onModal(false); setTimeout(() => chooseBook(bookChoice), 60); };
let pinkTex = null, greenTex = null, bookSpots = [];
// 5 Dec (evening): the names float over the two books as you come near
const _bs = new THREE.Vector3();
export function spots(out, px, pz, level) { if (level !== 0) return; for (const b of bookSpots) { b.o.getWorldPosition(_bs); if (Math.hypot(_bs.x - px, _bs.z - pz) < 3.2) out.push({ key: b.key, text: b.text, x: _bs.x, y: _bs.y + 0.16, z: _bs.z, range: 3.2 }); } }
function pinkCover() {   // the pink velvet cover with the gold star and title, as on the book
  const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 512, 384); gr.addColorStop(0, '#b23c73'); gr.addColorStop(0.52, '#95285d'); gr.addColorStop(1, '#761444'); g.fillStyle = gr; g.fillRect(0, 0, 512, 384);
  const im = g.getImageData(0, 0, 512, 384); for (let i = 0; i < im.data.length; i += 4) { const n = (Math.random() - 0.5) * 22; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n; } g.putImageData(im, 0, 0);
  g.fillStyle = '#f3d396'; g.textAlign = 'center'; g.font = '54px Georgia, serif'; g.fillText('✦', 256, 170); g.font = '34px Georgia, serif'; g.fillText('INVISIBLE POWER', 256, 225);
  g.font = 'italic 26px Georgia, serif'; g.fillText('Whispers', 256, 268);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function greenCover() {   // 7 Dec: the green velvet cover with the gold star, HOPE and Whispers, as in Mathilda's Green Velvet Whispers
  const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 512, 384); gr.addColorStop(0, '#48895b'); gr.addColorStop(0.52, '#2b6943'); gr.addColorStop(1, '#17462e'); g.fillStyle = gr; g.fillRect(0, 0, 512, 384);
  const im = g.getImageData(0, 0, 512, 384); for (let i = 0; i < im.data.length; i += 4) { const n = (Math.random() - 0.5) * 22; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n; } g.putImageData(im, 0, 0);
  g.fillStyle = '#f3d396'; g.textAlign = 'center'; g.font = '54px Georgia, serif'; g.fillText('✦', 256, 170); g.font = '40px Georgia, serif';
  if ('letterSpacing' in g) g.letterSpacing = '7px'; g.fillText('HOPE', 256, 225); if ('letterSpacing' in g) g.letterSpacing = '0px';
  g.font = 'italic 26px Georgia, serif'; g.fillText('Whispers', 256, 268);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function dressBook() {
  if (!bookMats.size) return;
  for (const [n, m] of bookMats) if (!bookOrig.has(n)) bookOrig.set(n, { map: m.map, color: m.color.clone(), sheenColor: m.sheenColor ? m.sheenColor.clone() : null });
  const pink = bookChoice === 'pink';
  if (pink && !pinkTex) pinkTex = { velvet: velvetTexture('#95285d'), cover: pinkCover() };
  for (const [n, m] of bookMats) {
    const o = bookOrig.get(n);
    if (!pink) { m.map = o.map; m.color.copy(o.color); if (o.sheenColor) m.sheenColor.copy(o.sheenColor); }
    else if (n === 'Book_Velvet') { m.map = pinkTex.velvet; m.color.set(0xffffff); if (m.sheenColor) m.sheenColor.setRGB(1, 0.55, 0.8); }
    else if (n === 'Book_Cover') { m.map = pinkTex.cover; m.color.set(0xffffff); }
    else if (n === 'Satin_Ribbon') { m.map = null; m.color.set(0x172745); }
    m.needsUpdate = true;
  }
}
const movable = [];              // { name, group, hx, hz, oz, level, pickables }
export const blockers = [];      // fixed things (bouquets, chest): { x, z, r, level }
let S = {};
try { S = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { S = {}; }
const save = () => { try { const o = {}; movable.forEach(m => o[m.name] = { x: +m.group.position.x.toFixed(3), z: +m.group.position.z.toFixed(3), r: +m.group.rotation.y.toFixed(4) }); localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { } };
export let billboards = []; let bookMesh = null;

export const sofaTable = { g: null };
/* 7 Dec: where the three books lie, in the book group's own space (blue at the far end, green in the middle, pink nearest) */
const BLUE_AT = { x: 0.24, z: 0.04, r: 0 }, GREEN_AT = { x: -0.03, z: -0.05, r: -0.25 }, PINK_AT = { x: -0.3, z: -0.14, r: -0.55 };
export function hallReady(c) {
  ctx = c;
  const env = c.env;
  // ---- sofa
  const velvet = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.78, metalness: 0, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color(0.35, 0.5, 0.95), emissive: 0x05101f, envMap: env, envMapIntensity: 0.3 });
  const woodM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.05, envMap: env, envMapIntensity: 0.5 });
  const brassM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.9, envMap: env, envMapIntensity: 1.1, emissive: 0x241505 });
  // 5 Dec: the sofa, the sleigh table and the prayer book are real models made in Blender (st/hall/furn/*.json:
  // a glTF binary kept as base64, since the host serves .json and not .glb), with velvet, walnut, brass, gold and glass
  const sofa = new THREE.Group();
  // ---- sleigh table, with the prayer book on the glass
  const goldM = new THREE.MeshStandardMaterial({ vertexColors: true, color: new THREE.Color(1.0, 0.82, 0.55), roughness: 0.32, metalness: 0.7, envMap: env, envMapIntensity: 0.9, emissive: 0x2a1806 });
  const greenM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
  const glassTop = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.16, envMap: env, envMapIntensity: 1, depthWrite: false, side: THREE.DoubleSide });
  const glassEdge = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.1, transparent: true, opacity: 0.67, envMap: env });
  const table = new THREE.Group(); sofaTable.g = table;   // 7 Dec: the lotus vase stands on it (lotus.js)
  bookMesh = new THREE.Group(); bookMesh.scale.setScalar(1.3); bookMesh.position.set(0.12, 0.342, 0.05);   /* 5 Dec: on the oak block table */ bookMesh.rotation.y = 0.35; table.add(bookMesh);

  const place = (g, name, def, hx, hz, oz) => {
    const p = S[name] || def; g.position.set(p.x, 0, p.z); g.rotation.y = p.r;
    c.scene.add(g); const m = { name, group: g, hx, hz, oz, level: 0 };
    g.traverse(o => { if (o.isMesh) o.userData.furniture = m; }); movable.push(m); return m;
  };
  // the sofa stands beside the left staircase facing the hall, the table in front of it
  const sofaM = place(sofa, 'sofa', { x: -5.2, z: -3.6, r: Math.PI / 2 }, 0.96, 0.44, 0);
  const tableM = place(table, 'table', { x: -3.85, z: -3.6, r: Math.PI / 2 }, 0.65, 0.4, 0);
  const tune = (root, m) => root.traverse(o => {
    if (!o.isMesh) return;
    o.userData.furniture = m; const mt = o.material;
    mt.envMap = env; mt.envMapIntensity = mt.metalness > 0.5 ? 1.0 : 0.45;
    if (/Glass/.test(mt.name)) {   // the glass top: clear, a little green at the edges, without the cost of real refraction
      o.material = new THREE.MeshPhysicalMaterial({ color: 0xdff2ee, roughness: 0.03, metalness: 0, transparent: true, opacity: 0.22, envMap: env, envMapIntensity: 1.2, depthWrite: false, side: THREE.DoubleSide, name: mt.name });
      o.renderOrder = 2; o.userData.furniture = m;
    }
    if (/Velvet/.test(mt.name) && mt.sheen !== undefined) { mt.sheen = Math.max(mt.sheen, 0.6); mt.sheenRoughness = 0.45; }
  });
  loadModel('Sofa', g => { g.rotation.y = Math.PI; sofa.add(g); tune(g, sofaM); });
  loadModel('Plank_Table', g => { g.rotation.y = Math.PI; table.add(g); tune(g, tableM); g.traverse(o => { if (o.isMesh && /Reclaimed/.test(o.material.name)) { o.material.emissive = new THREE.Color(0x0d0a07); o.material.color.multiplyScalar(0.86);   /* 5 Dec: the wood is the photo itself now */ } }); });   // 5 Dec: the reclaimed-oak block table (Blender, furniture_c.py)
  loadModel('Prayer_Book', g => { bookMesh.add(g); tune(g, tableM); g.traverse(o => { if (o.isMesh) { o.userData.book = 'blue'; bookMats.set(o.material.name, o.material); } });
    // 5 Dec (evening): the pink velvet "Invisible Power · Whispers" lies on top of the blue prayer book, each opens its own
    try {
    const ud = new Map(); g.traverse(o => { ud.set(o.name + '|' + o.id, o.userData); o.userData = {}; }); const pg = g.clone(true), gg = g.clone(true); g.traverse(o => { o.userData = ud.get(o.name + '|' + o.id) || {}; });   // (userData links back to the table: not copyable)
    const fu = [...ud.values()].find(u => u.furniture); if (!pinkTex) pinkTex = { velvet: velvetTexture('#95285d'), cover: pinkCover() };
    pg.traverse(o => { if (!o.isMesh) return; o.userData.book = 'pink'; if (fu) o.userData.furniture = fu.furniture; const m = o.material.clone(), n = m.name; o.material = m;
      if (n === 'Book_Velvet') { m.map = pinkTex.velvet; m.color.set(0xffffff); if (m.sheenColor) m.sheenColor.setRGB(1, 0.55, 0.8); }
      else if (n === 'Book_Cover') { m.map = pinkTex.cover; m.color.set(0xffffff); }
      else if (n === 'Satin_Ribbon') { m.map = null; m.color.set(0x172745); } });
    bookMesh.updateWorldMatrix(true, true); const bb = new THREE.Box3().setFromObject(g), inv = bookMesh.matrixWorld.clone().invert(); bb.applyMatrix4(inv);
    pg.position.set(PINK_AT.x, 0, PINK_AT.z); pg.rotation.y = PINK_AT.r; bookMesh.add(pg); g.position.set(BLUE_AT.x, 0, BLUE_AT.z); g.rotation.y = BLUE_AT.r;   // 5 Dec (evening): side by side, not stacked
    // 7 Dec: the green velvet Hope · Whispers lies in the middle, between the blue and the pink
    if (!greenTex) greenTex = { velvet: velvetTexture('#2b6943'), cover: greenCover() };
    gg.traverse(o => { if (!o.isMesh) return; o.userData = { book: 'green' }; if (fu) o.userData.furniture = fu.furniture; const m = o.material.clone(), n = m.name; o.material = m;
      if (n === 'Book_Velvet') { m.map = greenTex.velvet; m.color.set(0xffffff); if (m.sheenColor) m.sheenColor.setRGB(0.6, 1, 0.7); }
      else if (n === 'Book_Cover') { m.map = greenTex.cover; m.color.set(0xffffff); }
      else if (n === 'Satin_Ribbon') { m.map = null; m.color.set(0x1c4d2e); } });
    gg.position.set(GREEN_AT.x, 0, GREEN_AT.z); gg.rotation.y = GREEN_AT.r; bookMesh.add(gg);
    bookSpots = [{ o: g, key: 'bookBlue', text: 'The blue prayer book · click to open' }, { o: gg, key: 'bookGreen', text: 'Hope · Whispers · click to open' }, { o: pg, key: 'bookPink', text: 'Invisible Power · Whispers · click to open' }];
    } catch (e) { console.warn('pink book', e && e.stack); } });
  // ---- two bouquets at the front of the balcony and the walnut chest against the gallery wall
  new THREE.TextureLoader().load('st/hall/bouquet.webp', t => {
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const h = 1.5, w = h * t.image.width / t.image.height;
    for (const x of [-2.7, 2.7]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.35, side: THREE.DoubleSide, color: new THREE.Color(0.92, 0.9, 0.88) }));
      m.position.set(x, 3.6, -6.05); c.scene.add(m); billboards.push(m); blockers.push({ x, z: -6.05, r: 0.42, level: 1 });
    }
  });
  const chest = new THREE.Group(); chest.position.set(-6.2, 3.6, -12.12); c.scene.add(chest);   // 5 Dec: the Blender walnut chest
  loadModel('Walnut_Chest', g => { chest.add(g); g.traverse(o => { if (o.isMesh) { o.material.envMap = env; o.material.envMapIntensity = o.material.metalness > 0.5 ? 1 : 0.4; } });
    { const r = g.getObjectByName('Walnut_Chest'); if (r) r.position.set(0, 0, 0); }   // it stood 6 m aside in the Blender file
    lid.hinge = g.getObjectByName('Lid_Hinge'); lid.box = g;   // 7 Dec: the lid opens (Blender: furniture/Walnut_Chest_lid.blend)
    const note = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), new THREE.MeshBasicMaterial({ map: chestNoteTex(), toneMapped: false }));
    note.rotation.x = -Math.PI / 2 + 0.75; note.position.set(0, 0.3, -0.1); g.add(note); lid.note = note; });
  blockers.push({ x: -6.2, z: -12.12, r: 0.65, level: 1 });
}

export function loadModel(name, done) {
  fetch('st/hall/furn/' + name + '.json').then(r => r.json()).then(j => {
    const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();   /* j.u8: a packed model, already unpacked (index.html) */
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', g => done(g.scene), e => console.warn('model', name, e));
  }).catch(e => console.warn('model', name, e));
}
// ------------------------------------------------------------------ the blue velvet prayer book (3D)
function buildBook(env) {
  const g = new THREE.Group(), W = 0.2, D = 0.145, H = 0.04;
  const vel = new THREE.MeshPhysicalMaterial({ map: velvetTexture('#1b2a5c'), roughness: 0.85, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color(0.4, 0.55, 1) });
  const gilt = new THREE.MeshStandardMaterial({ color: 0xd8a64e, metalness: 0.9, roughness: 0.3, envMap: env, emissive: 0x2a1a05 });
  const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
  box(W, 0.006, D, vel, 0, 0.003, 0); box(W, 0.006, D, vel, 0, H - 0.003, 0); box(0.008, H, D, vel, -W / 2 + 0.004, H / 2, 0);   // covers and spine
  box(W - 0.012, H - 0.012, D - 0.008, gilt, 0.004, H / 2, 0);                                                           // gilt page edges
  box(W * 0.55, 0.0015, D * 0.55, gilt, 0.01, H + 0.0008, 0);                                                            // gold panel on the cover
  const rib = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.002, 0.09), new THREE.MeshStandardMaterial({ color: 0x8e1b22, roughness: 0.6 }));
  rib.position.set(0.03, 0.001, D / 2 + 0.04); g.add(rib);                                                                // ribbon marker
  g.traverse(o => { if (o.isMesh) o.userData.book = true; });
  return g;
}

// ------------------------------------------------------------------ the walnut chest (lid open, navy velvet inside)
function buildChest(env) {
  const g = new THREE.Group(), L = 1.2, D = 0.46, H = 0.44, base = 0.07, t = 0.03;
  const walnut = new THREE.MeshStandardMaterial({ map: grainTexture('#6e3417', '#2a1006'), roughness: 0.45, envMap: env, envMapIntensity: 0.35 });
  const velvet = new THREE.MeshStandardMaterial({ map: velvetTexture('#14234f'), roughness: 0.95 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xc99a48, metalness: 0.9, roughness: 0.3, envMap: env, emissive: 0x241505 });
  const leather = new THREE.MeshStandardMaterial({ color: 0x7a3a1e, roughness: 0.6 });
  const box = (w, h, d, m, x, y, z, parent = g) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); parent.add(b); return b; };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.08, 0.035, 0.06, walnut, sx * (L / 2 - 0.05), 0.0175, sz * (D / 2 - 0.035));   // feet
  box(L + 0.04, base - 0.035, D + 0.04, walnut, 0, 0.035 + (base - 0.035) / 2, 0);                                            // plinth
  const y0 = base, yc = y0 + H / 2;
  box(L, H, t, walnut, 0, yc, D / 2 - t / 2); box(L, H, t, walnut, 0, yc, -D / 2 + t / 2);                                    // front, back
  box(t, H, D - 2 * t, walnut, -L / 2 + t / 2, yc, 0); box(t, H, D - 2 * t, walnut, L / 2 - t / 2, yc, 0);                    // ends
  box(L - 2 * t, 0.02, D - 2 * t, velvet, 0, y0 + 0.03, 0);                                                                    // velvet floor
  box(L - 2 * t, H - 0.03, 0.004, velvet, 0, yc + 0.015, D / 2 - t - 0.002); box(L - 2 * t, H - 0.03, 0.004, velvet, 0, yc + 0.015, -D / 2 + t + 0.002);
  box(0.004, H - 0.03, D - 2 * t, velvet, -L / 2 + t + 0.002, yc + 0.015, 0); box(0.004, H - 0.03, D - 2 * t, velvet, L / 2 - t - 0.002, yc + 0.015, 0);
  for (const x of [-L * 0.3, L * 0.3]) { box(0.035, H, 0.006, brass, x, yc, D / 2 + 0.003); for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), brass); s.position.set(x, y0 + 0.06 + i * 0.1, D / 2 + 0.007); g.add(s); } }
  for (const sx of [-1, 1]) for (const yy of [y0 + 0.035, y0 + H - 0.035]) box(0.06, 0.06, 0.008, brass, sx * (L / 2 - 0.03), yy, D / 2 + 0.004);   // corner plates
  const esc = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.006, 20), brass); esc.rotation.x = Math.PI / 2; esc.scale.set(1.5, 1, 1); esc.position.set(0, y0 + H - 0.08, D / 2 + 0.004); g.add(esc);
  for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.007, 8, 20, Math.PI), brass); h.rotation.set(0, sx * Math.PI / 2, Math.PI); h.position.set(sx * (L / 2 + 0.012), y0 + H - 0.1, 0); g.add(h); }
  // lid, hinged at the back top edge and open to stand almost upright
  const hinge = new THREE.Group(); hinge.position.set(0, y0 + H, -D / 2); hinge.rotation.x = -1.48; g.add(hinge);
  const LD = D + 0.01, LT = 0.04;
  box(L + 0.01, LT, LD, walnut, 0, LT / 2, LD / 2, hinge);
  box(L - 0.05, 0.004, LD - 0.05, velvet, 0, -0.002, LD / 2, hinge);
  for (const x of [-L * 0.33, L * 0.33]) { box(0.05, 0.006, 0.22, leather, x, -0.006, 0.12, hinge); const s = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), brass); s.position.set(x, -0.01, 0.2); hinge.add(s); }
  for (const sx of [-1, 1]) box(0.06, 0.008, 0.06, brass, sx * (L / 2 - 0.025), LT + 0.003, LD - 0.03, hinge);
  return g;
}

// ------------------------------------------------------------------ dragging
const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitP = new THREE.Vector3();
let dragging = null;
function corners(m, x, z, r) {
  const c = Math.cos(r), s = Math.sin(r), out = [];
  for (const [lx, lz] of [[-m.hx, -m.hz + m.oz], [m.hx, -m.hz + m.oz], [m.hx, m.hz + m.oz], [-m.hx, m.hz + m.oz], [0, m.oz], [-m.hx, m.oz], [m.hx, m.oz], [0, -m.hz + m.oz], [0, m.hz + m.oz]])
    out.push([x + lx * c + lz * s, z - lx * s + lz * c]);
  return out;
}
function inRect(m, px, pz, pad = 0) {
  const x = px - m.group.position.x, z = pz - m.group.position.z, r = m.group.rotation.y, c = Math.cos(r), s = Math.sin(r);
  const lx = x * c - z * s, lz = x * s + z * c - m.oz;
  return Math.abs(lx) < m.hx + pad && Math.abs(lz) < m.hz + pad;
}
function floorFree(x, z) {
  if (Math.abs(x) > 8.7 || z > 5.3 || z < -9.5) return false;                         // walls and cabinets
  if (Math.abs(x) > 6.0 && z < -1.5 && z > -7.1) return false;                       // stairs and the cellar stairwells
  if (Math.hypot(x, z + 2.125) < 0.8) return false;                                  // wish pedestal
  if (Math.hypot(x - 6.12, z - 2.68) < 1.5) return false;                            // the Santa Tree
  if (z > 4.2 && Math.abs(x) < 2.3) return false;                                    // keep the front doors clear
  return true;
}
function fits(m, x, z, r) {
  for (const [cx, cz] of corners(m, x, z, r)) {
    if (!(m.area ? m.area(cx, cz) : floorFree(cx, cz))) return false;   // 7 Dec: the kitchen and dining chairs keep to their own rooms
    for (const o of movable) if (o !== m && inRect(o, cx, cz, 0.05)) return false;
  }
  for (const o of movable) if (o !== m) for (const [cx, cz] of corners(o, o.group.position.x, o.group.position.z, o.group.rotation.y)) {
    const save = [m.group.position.x, m.group.position.z, m.group.rotation.y];
    m.group.position.x = x; m.group.position.z = z; m.group.rotation.y = r;
    const hit = inRect(m, cx, cz, 0.05);
    m.group.position.x = save[0]; m.group.position.z = save[1]; m.group.rotation.y = save[2];
    if (hit) return false;
  }
  return true;
}
function pick(ray) {
  const all = []; movable.forEach(m => m.group.traverse(o => { if (o.isMesh) { if (!o.userData.furniture) o.userData.furniture = m; all.push(o); } }));   /* 9 Dec: parts that arrive later (a lamp loaded after its table) belong to the piece too */
  const h = ray.intersectObjects(all, false)[0];
  return h && h.distance < 12 ? h : null;
}
export function pickDist(ray) { const h = pick(ray); return h ? h.distance : Infinity; }   // 9 Dec (later): flowers in front of a table win
// pointer down: start dragging a piece of furniture (not the book, which is clicked)
export function grab(ray, level) {
  if (!ctx || level !== 0) return false;
  const h = pick(ray); if (!h || h.object.userData.book) return false;
  const m = h.object.userData.furniture; if (!ray.ray.intersectPlane(floor, hitP)) return false;
  dragging = { m, dx: m.group.position.x - hitP.x, dz: m.group.position.z - hitP.z, moved: false };
  ctx.setHint('Drag to move the ' + m.name + ' · double-click to turn it');
  return true;
}
export function move(ray) {
  if (!dragging || !ray.ray.intersectPlane(floor, hitP)) return;
  const m = dragging.m, x = hitP.x + dragging.dx, z = hitP.z + dragging.dz;
  if (fits(m, x, z, m.group.rotation.y)) { m.group.position.x = x; m.group.position.z = z; dragging.moved = true; }
  else if (fits(m, x, m.group.position.z, m.group.rotation.y)) { m.group.position.x = x; dragging.moved = true; }    // slide along whatever is in the way
  else if (fits(m, m.group.position.x, z, m.group.rotation.y)) { m.group.position.z = z; dragging.moved = true; }
}
export function drop() { if (!dragging) return false; const moved = dragging.moved; dragging = null; if (moved) save(); return moved; }
export const isDragging = () => !!dragging;
export function turn(ray, level) {
  if (!ctx || level !== 0) return false;
  const h = pick(ray); if (!h || h.object.userData.book) return false;
  const m = h.object.userData.furniture, r = m.group.rotation.y + Math.PI / 4;
  if (fits(m, m.group.position.x, m.group.position.z, r)) { m.group.rotation.y = r; save(); } else ctx.setHint('There is not enough room to turn it here');
  return true;
}
// 7 Dec: other pieces can join the furniture you can move (the Santa and his teddy)
export function addMovable(g, name, def, hx, hz, oz = 0, area = null) {
  if (!ctx) return false;
  const p = S[name] || def; g.position.x = p.x; g.position.z = p.z; g.rotation.y = p.r;
  const m = { name, group: g, hx, hz, oz, level: 0, area }; g.traverse(o => { if (o.isMesh) o.userData.furniture = m; }); movable.push(m); return true;
}
// 7 Dec: the walnut chest on the balcony: click to lift the lid; inside lies a gold note
const lid = { hinge: null, box: null, note: null, k: 0, target: 0, last: 0 };
function chestNoteTex() {   // the same wine velvet and gold as the note in the lift
  const c = document.createElement('canvas'); c.width = 1024; c.height = 600; const g = c.getContext('2d');
  { const bg = g.createRadialGradient(512, 280, 60, 512, 300, 620); bg.addColorStop(0, '#4a1f2a'); bg.addColorStop(1, '#22090f'); g.fillStyle = bg; g.fillRect(0, 0, 1024, 600); }
  g.strokeStyle = '#d8b25e'; g.lineWidth = 10; g.strokeRect(22, 22, 980, 556); g.lineWidth = 3; g.strokeRect(44, 44, 936, 512);
  const gr = g.createLinearGradient(0, 200, 0, 420); gr.addColorStop(0, '#fff0b0'); gr.addColorStop(0.5, '#f0c25a'); gr.addColorStop(1, '#ffe08a');
  g.fillStyle = gr; g.textAlign = 'center'; g.font = 'italic 92px "Snell Roundhand","Brush Script MT","Segoe Script",cursive';
  g.fillText('It takes a moment', 512, 270); g.fillText('to wonder', 512, 390);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
let chestNoteEl = null;
function showChestNote() {   // the note, up close, as in the lift
  if (!chestNoteEl) { chestNoteEl = document.createElement('div'); chestNoteEl.className = 'chest-note'; chestNoteEl.innerHTML = '<p>It takes a moment<br>to wonder</p>';
    const st = document.createElement('style'); st.textContent = '.chest-note{position:fixed;left:50%;top:44%;transform:translate(-50%,-50%) scale(.96);z-index:7;background:#fbf5e6;border:3px solid #c9a24e;border-radius:6px;padding:28px 46px;box-shadow:0 18px 50px #0007;opacity:0;transition:opacity .8s,transform .8s;pointer-events:none;cursor:pointer}.chest-note.on{opacity:1;transform:translate(-50%,-50%) scale(1);pointer-events:auto}.chest-note p{margin:0;font:italic 46px "Snell Roundhand","Brush Script MT","Segoe Script",cursive;line-height:1.25;text-align:center;background:linear-gradient(180deg,#f3d27a,#a87a22 55%,#e9c46a);-webkit-background-clip:text;background-clip:text;color:transparent}';
    document.head.appendChild(st); document.body.appendChild(chestNoteEl); chestNoteEl.onclick = () => chestNoteEl.classList.remove('on'); }
  chestNoteEl.classList.add('on'); clearTimeout(chestNoteEl._t); chestNoteEl._t = setTimeout(() => chestNoteEl.classList.remove('on'), 6000);
}
function chestClick(ray) {
  if (!lid.hinge) return false; const h = ray.intersectObject(lid.box, true)[0]; if (!h || h.distance > 4.5) return false;
  lid.target = lid.target ? 0 : 1; if (lid.target) setTimeout(showChestNote, 900);
  if (ctx) ctx.setHint(lid.target ? 'Inside the chest: a gold note · click the chest to close it' : 'The chest closes');
  return true;
}
export function handleClick(ray) {
  if (chestClick(ray)) return true;
  if (!ctx) return false;
  const h = pick(ray); if (!h) return false;
  if (h.object.userData.book) { chooseBook(h.object.userData.book); return true; }   // 6 Dec: both books side by side to choose from
  return false;
}
// walking: furniture and the balcony pieces block the way
export function blocks(x, z, level) {
  if (level === 0) for (const m of movable) if (inRect(m, x, z, 0.28)) return true;
  for (const b of blockers) if (b.level === level && Math.hypot(x - b.x, z - b.z) < b.r + 0.28) return true;
  return false;
}
export function tick(camera) {
  if (lid.hinge && lid.k !== lid.target) { const now = performance.now(), dt = Math.min(0.05, (now - (lid.last || now)) / 1000); lid.last = now;
    lid.k += Math.sign(lid.target - lid.k) * Math.min(Math.abs(lid.target - lid.k), dt * 0.9); const e = lid.k * lid.k * (3 - 2 * lid.k); lid.hinge.rotation.x = -1.45 * e; } else lid.last = 0;
  for (const b of billboards) b.visible = false;   // 5 Dec: the bouquets are drawn by flowers.js, one choice per place   // 5 Dec: a chosen arrangement takes the original bouquets' places
  for (const b of billboards) b.rotation.y = Math.atan2(camera.position.x - b.position.x, camera.position.z - b.position.z);
}

// ------------------------------------------------------------------ the prayer book viewer
const PRAYERS = [
  'God, give us light for the next small step.', 'God, help us speak more gently today.', 'God, be near to those who feel alone tonight.',
  'God, give the weary a safe place to rest.', 'God, show us where our hands can help.', 'God, help us notice the good we usually hurry past.',
  'God, give us patience with what takes time.', 'God, help us ask for help when we need it.', 'God, give those who grieve a gentle moment today.',
  'God, help us listen before we answer.', 'God, let our homes make room for a stranger.', 'God, help us put down what we cannot carry tonight.',
  'God, give us the courage to say we were wrong.', 'God, help us begin again with a little more kindness.', 'God, bring comfort to those far from home.',
  'God, help us see when someone needs a friend.', 'God, give those who care for others a moment of rest.', 'God, help us share what we can spare.',
  'God, give us a little hope while we wait.', 'God, help us be patient with ourselves today.', 'God, give us the wisdom to know when to pause.',
  'God, help us make peace where we can.', 'God, keep watch with those facing a difficult night.', 'God, help us say thank you while there is time.',
  'God, let tomorrow find us ready to be kind.'
];
const css = document.createElement('style');
css.textContent = `
.pb-wrap{position:fixed;inset:0;z-index:8;display:grid;place-items:center;background:#0b0e18cc;font-family:Georgia,serif}
.pb-wrap[hidden]{display:none}
.pb-main{width:min(96vw,62rem);text-align:center;position:relative}
.pb-x{position:absolute;top:-6px;right:4px;z-index:5;background:#fbf0d9;border:1px solid #ac8b59;border-radius:99px;width:44px;height:44px;font-size:20px;cursor:pointer;color:#15233d}
.pb-book{position:relative;container-type:inline-size;width:100%;isolation:isolate;perspective:1300px;margin:auto}
.pb-book.closed{width:min(100%,42rem)}
.pb-book img{display:block;width:100%;height:auto;pointer-events:none}
.pb-book [hidden]{display:none}
.pb-wrap .pb-hot{position:absolute;inset:0;z-index:3;cursor:pointer;background:transparent;border:0;border-radius:.5rem;min-height:0;padding:0}.pb-wrap .pb-hot:hover{background:transparent}
.pb-hot:focus-visible{outline:2px solid #f4d68b;outline-offset:3px}
.pb-paper{position:absolute;left:54%;right:9%;top:10%;bottom:20%;display:grid;place-items:center;color:#39271e;transform-origin:left center}
.pb-prayer{margin:0;padding:0 4%;font-family:"Snell Roundhand","Apple Chancery","Segoe Script","Bradley Hand",cursive;font-size:clamp(1rem,3.8cqw,2.65rem);font-weight:500;line-height:1.2;color:#49332a;text-wrap:balance;transform:rotate(-1.25deg)}
.pb-orn{display:block;color:#9e7242;font-size:clamp(.8rem,2cqw,1.35rem);margin-bottom:.55em}
.pb-ai{position:absolute;left:12%;right:50%;bottom:22%;margin:0;text-align:center;font-style:italic;font-size:clamp(.7rem,1.7cqw,1.05rem);color:#6b5038;letter-spacing:.02em}   /* 7 Dec: Written with AI, on the left page */
.pb-folio{position:absolute;bottom:2%;font-size:clamp(.66rem,1.5cqw,.95rem);color:#674d37}
.pb-turning{z-index:2;backface-visibility:hidden;border-radius:0 3% 3% 0;background:radial-gradient(ellipse at 32% 35%,#fff4dd 10%,transparent 69%),linear-gradient(95deg,#aa8356,#ecdbb8 12%,#f2dfbe 88%,#c19761);box-shadow:3px 4px 12px #3a291d55;animation:pbturn .46s ease-in-out both;pointer-events:none}
.pb-turning.reverse{animation-name:pbrev}
.pb-appear{animation:pbapp .38s ease-out both}
@keyframes pbturn{to{transform:rotateY(-104deg);opacity:.2}}
@keyframes pbrev{from{transform:rotateY(-94deg);opacity:.3}to{transform:rotateY(0)}}
@keyframes pbapp{from{opacity:0}}
.pb-nav{display:flex;justify-content:center;flex-wrap:wrap;gap:.65rem;margin-top:.85rem}
.pb-nav button{background:#fbf0d9;color:#15233d;border:1px solid #ac8b59;border-radius:99px;font:inherit;padding:.65rem 1rem;min-height:44px;cursor:pointer}
.pb-nav button:disabled{opacity:.5;cursor:default}
@media(prefers-reduced-motion:reduce){.pb-turning,.pb-appear{animation-duration:1ms}}`;
document.head.appendChild(css);
const wrap = document.createElement('div'); wrap.className = 'pb-wrap'; wrap.hidden = true;
wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', 'Blue velvet prayer book');
wrap.innerHTML = `<div class="pb-main"><button class="pb-x" aria-label="Put the book down">×</button>
  <div class="pb-book closed"><img class="pb-cover" alt="Closed midnight blue velvet prayer book with gold-edged pages">
  <img class="pb-spread" alt="" hidden><div class="pb-paper" hidden><div><span class="pb-orn" aria-hidden="true">✦</span><p class="pb-prayer" aria-live="polite" aria-atomic="true"></p></div><span class="pb-folio" aria-hidden="true"></span></div><p class="pb-ai" hidden>Written with AI</p>
  <button class="pb-hot" type="button" aria-label="Open book"></button></div>
  <nav class="pb-nav" aria-label="Book controls"><button class="pb-prev" disabled>Previous</button><button class="pb-next">Open book</button><button class="pb-close" disabled>Close book</button></nav></div>`;
document.body.appendChild(wrap);
const q = s => wrap.querySelector(s);
const bk = q('.pb-book'), cover = q('.pb-cover'), spread = q('.pb-spread'), paper = q('.pb-paper'), prayer = q('.pb-prayer'), folio = q('.pb-folio');
const hot = q('.pb-hot'), prevB = q('.pb-prev'), nextB = q('.pb-next'), closeB = q('.pb-close');
const rm = matchMedia('(prefers-reduced-motion: reduce)');
let page = 0, moving = false;
function render() {
  const closed = page === 0;
  bk.classList.toggle('closed', closed); cover.hidden = !closed; spread.hidden = closed; paper.hidden = closed; q('.pb-ai').hidden = closed;
  prayer.textContent = closed ? '' : PRAYERS[page - 1]; folio.textContent = closed ? '' : page + ' / ' + PRAYERS.length;
  prevB.disabled = page <= 1; nextB.disabled = page === PRAYERS.length; closeB.disabled = closed;
  nextB.textContent = closed ? 'Open book' : 'Next page'; hot.disabled = page === PRAYERS.length; hot.setAttribute('aria-label', nextB.textContent);
}
function turnPage(dest) {
  if (moving || dest === page || dest < 0 || dest > PRAYERS.length) return;
  let out;
  if (page && dest && !rm.matches) {
    out = paper.cloneNode(true); out.querySelector('[aria-live]').removeAttribute('aria-live'); out.setAttribute('aria-hidden', 'true');
    out.classList.add('pb-turning'); if (dest < page) out.classList.add('reverse'); paper.after(out);
  }
  page = dest; render();
  if (rm.matches) return;
  moving = true; if (!out) (page ? spread : cover).classList.add('pb-appear');
  setTimeout(() => { out && out.remove(); spread.classList.remove('pb-appear'); cover.classList.remove('pb-appear'); moving = false; }, 470);
}
nextB.onclick = () => turnPage(page + 1); hot.onclick = () => turnPage(page + 1);
prevB.onclick = () => { if (page > 1) turnPage(page - 1); };
closeB.onclick = () => { turnPage(0); if (!page) nextB.focus(); };
q('.pb-x').onclick = () => closeViewer();
wrap.addEventListener('click', e => { if (e.target === wrap) closeViewer(); });
document.addEventListener('keydown', e => {
  if (wrap.hidden) return;
  if (e.key === 'ArrowRight') turnPage(page + 1);
  if (e.key === 'ArrowLeft' && page > 1) turnPage(page - 1);
  if (e.key === 'Escape') closeViewer();
});
let lastFocus = null;
// 6 Dec: choosing a book: walk up to the table (or click either book) and both lie open to view, side by side, large:
// the cover, the title, what is inside, and a button to read it. ← → move between them, Enter reads, Esc puts them down.
let chooser = null;
const CCSS = `.book-choose{position:fixed;inset:0;z-index:12;display:flex;align-items:center;justify-content:center;background:rgba(12,10,8,.72);backdrop-filter:blur(3px);padding:16px}
.book-choose[hidden]{display:none}.bc-box{position:relative;width:min(1080px,96vw);max-height:94vh;overflow:auto;background:#fbf3e3;border:1px solid #b8924c;border-radius:16px;padding:20px 22px 18px;box-shadow:0 20px 60px #000b;font-family:Georgia,serif;color:#3a2a20;text-align:center}
.bc-box h2{margin:0 0 4px;font:italic 600 26px Georgia,serif;color:#5a3d1c}.bc-box>p{margin:0 0 14px;color:#7a6440;font-size:15px}
.bc-row{display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px}@media(max-width:760px){.bc-row{grid-template-columns:1fr}}
.bc-card{display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 14px 16px;border-radius:14px;border:2px solid transparent;background:#f4e8d0;cursor:pointer;transition:transform .15s,border-color .15s,box-shadow .15s}
.bc-card:hover,.bc-card:focus-within{transform:translateY(-4px);border-color:#b8924c;box-shadow:0 10px 26px rgba(90,61,28,.25)}
.bc-art{width:100%;aspect-ratio:1160/905;display:flex;align-items:center;justify-content:center;border-radius:8px;overflow:hidden;background:#2b2018}.bc-art img,.bc-art svg{width:100%;height:100%;object-fit:cover;display:block}
.bc-card h3{margin:4px 0 0;font:600 19px Georgia,serif}.bc-card .bc-what{margin:0;font-size:14.5px;line-height:1.4;color:#5a4a36}.bc-card .bc-eg{margin:2px 0 4px;font:italic 14px Georgia,serif;color:#7a5b33}
.bc-card button{min-height:44px;padding:0 22px;border-radius:999px;border:1px solid #9c7a3c;background:#5a3d1c;color:#fbf0d9;font:16px Georgia,serif;cursor:pointer}.bc-card button:hover,.bc-card button:focus-visible{background:#7a5428;outline:2px solid #e3b75b;outline-offset:2px}
.bc-blue button{background:#1f2f5a;border-color:#3d5288}.bc-blue button:hover,.bc-blue button:focus-visible{background:#2d4380}.bc-green button{background:#1f5a3a;border-color:#3f8a5c}.bc-green button:hover,.bc-green button:focus-visible{background:#2b6e49}.bc-pink button{background:#8a2456;border-color:#b23c73}.bc-pink button:hover,.bc-pink button:focus-visible{background:#a52f69}
.bc-x{position:absolute;top:10px;right:12px;width:36px;height:36px;border-radius:50%;border:1.5px solid #b8924c;background:#fbf3df;color:#7a4b12;font:700 22px/1 system-ui,sans-serif;cursor:pointer}`;
export function chooseBook(focus) {
  if (!ctx) return;
  if (!chooser) {
    const st = document.createElement('style'); st.textContent = CCSS; document.head.appendChild(st);
    chooser = document.createElement('div'); chooser.className = 'book-choose'; chooser.hidden = true; chooser.setAttribute('role', 'dialog'); chooser.setAttribute('aria-modal', 'true'); chooser.setAttribute('aria-label', 'Choose a book to read');
    const eg = PowerBook.ENTRIES[0], hg = HopeBook.ENTRIES[1];
    chooser.innerHTML = `<div class="bc-box"><button type="button" class="bc-x" aria-label="Put the books down">×</button><h2>Which book would you like to read?</h2><p>Three velvet books lie on the table.</p><div class="bc-row">
      <div class="bc-card bc-blue" data-k="blue"><div class="bc-art"><img src="st/hall/book_cover.webp" alt="The midnight-blue velvet prayer book with gold-edged pages"></div><h3>The blue velvet prayer book</h3><p class="bc-what">${PRAYERS.length} short prayers, one on each page – quiet, gentle words for the day.</p><p class="bc-eg">“${PRAYERS[0]}”</p><button type="button">📘 Read the prayer book</button></div>
      <div class="bc-card bc-green" data-k="green"><div class="bc-art">${HopeBook.COVER}</div><h3>Hope · Whispers</h3><p class="bc-what">${HopeBook.ENTRIES.length} lines of hope from the poets, one on each page.</p><p class="bc-eg">${hg[1]}: “${hg[0].replace(/\n/g, ' / ')}”</p><button type="button">📗 Read Hope</button></div>
      <div class="bc-card bc-pink" data-k="pink"><div class="bc-art">${PowerBook.COVER}</div><h3>Invisible Power · Whispers</h3><p class="bc-what">${PowerBook.ENTRIES.length} whispers of courage and kindness, one on each page.</p><p class="bc-eg">${eg[0]}: “${eg[1]}”</p><button type="button">📕 Read Invisible Power</button></div></div></div>`;
    document.body.appendChild(chooser);
    const close = () => { chooser.hidden = true; ctx.onModal(false); };
    chooser.querySelector('.bc-x').onclick = close;
    chooser.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.target === chooser) close(); });
    chooser.querySelectorAll('.bc-card').forEach(c => c.onclick = () => { const k = c.dataset.k; chooser.hidden = true; setBook(k); setTimeout(() => { openChoice(k); showSwap(); }, 40); });
    chooser.addEventListener('keydown', e => { e.stopPropagation();
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { const bs = [...chooser.querySelectorAll('.bc-card button')], i = bs.indexOf(document.activeElement); bs[Math.max(0, Math.min(bs.length - 1, (i < 0 ? 0 : i) + (e.key === 'ArrowLeft' ? -1 : 1)))].focus(); e.preventDefault(); } });
  }
  chooser.hidden = false; ctx.onModal(true);
  chooser.querySelector(`.bc-card[data-k="${focus === 'pink' || focus === 'green' ? focus : 'blue'}"] button`).focus();
}
// the prompt by the table
const _bt = new THREE.Vector3();
export function booksAt() { bookMesh.getWorldPosition(_bt); return { x: _bt.x, y: _bt.y + 0.55, z: _bt.z }; }
export function nearBooks(x, z, level) { if (level !== 0 || !bookMesh) return false; bookMesh.getWorldPosition(_bt); return Math.hypot(x - _bt.x, z - _bt.z) < 2.2; }
function openBook() {
  if (!cover.src) { cover.src = 'st/hall/book_cover.webp'; spread.src = 'st/hall/book_spread.webp'; }
  page = 0; render(); lastFocus = document.activeElement; wrap.hidden = false; ctx.onModal(true); nextB.focus();
}
function closeViewer() { wrap.hidden = true; ctx && ctx.onModal(false); lastFocus && lastFocus.focus && lastFocus.focus(); }
