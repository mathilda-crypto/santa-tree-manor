// The X-In room's screen (5 Dec): ten views to click through. The winter fjord from Mathilda's picture, then nine painted
// here in the browser: most of them warm, exotic holidays and summer, and one ski slope.
const W = 1600, H = 640;
let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
const mk = draw => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); s = 3; draw(g); return c; };
const lin = (g, y0, y1, stops) => { const gr = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
const sun = (g, x, y, rad, core, halo) => { const gr = g.createRadialGradient(x, y, 0, x, y, rad * 6); gr.addColorStop(0, halo); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = core; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); };
function palm(g, x, y, h, lean, col = '#1d1712') {
  g.strokeStyle = col; g.lineWidth = h * 0.045; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y);
  const tx = x + lean * h, ty = y - h; g.quadraticCurveTo(x + lean * h * 0.2, y - h * 0.6, tx, ty); g.stroke();
  g.fillStyle = col;
  for (let i = 0; i < 9; i++) { const a = -Math.PI + i * Math.PI / 8 + (r() - 0.5) * 0.2, L = h * (0.45 + r() * 0.2);
    g.beginPath(); g.moveTo(tx, ty); const ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.5 + L * 0.35;
    g.quadraticCurveTo(tx + Math.cos(a) * L * 0.5, ty + Math.sin(a) * L * 0.6 - L * 0.15, ex, ey);
    g.quadraticCurveTo(tx + Math.cos(a) * L * 0.5, ty + Math.sin(a) * L * 0.4 - L * 0.05, tx, ty + 4); g.fill(); }
}
function waves(g, y0, y1, light, n = 260) { for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * Math.pow(r(), 0.7), w = 6 + (y - y0) / (y1 - y0) * 60; g.fillStyle = light; g.globalAlpha = 0.15 + r() * 0.35; g.fillRect(r() * W, y, w, 1 + (y - y0) / (y1 - y0) * 2); } g.globalAlpha = 1; }
function mountains(g, base, peak, col, n, snow) {
  g.fillStyle = col; g.beginPath(); g.moveTo(0, base); let x = 0; const pts = [];
  while (x < W + 100) { const px = x + 60 + r() * 160, py = base - peak * (0.4 + r() * 0.6); pts.push([px, py]); g.lineTo(px, py); x = px + 40 + r() * 120; g.lineTo(x, base - peak * 0.15 * r()); }
  g.lineTo(W, base); g.closePath(); g.fill();
  if (snow) { g.fillStyle = snow; for (const [px, py] of pts) { g.beginPath(); g.moveTo(px, py); g.lineTo(px - 38, py + 50); g.lineTo(px - 10, py + 38); g.lineTo(px + 8, py + 56); g.lineTo(px + 36, py + 44); g.closePath(); g.fill(); } }
}
export const VIEWS = [
  { name: 'Winter fjord', src: 'st/xin/fjord.webp' },
  { name: 'Sunset beach', draw: () => mk(g => {
    g.fillStyle = lin(g, 0, H * 0.62, [[0, '#2b2257'], [0.45, '#c2506a'], [0.8, '#f59a4a'], [1, '#ffd27a']]); g.fillRect(0, 0, W, H);
    sun(g, 980, H * 0.56, 46, '#fff1c2', 'rgba(255,190,110,.55)');
    g.fillStyle = lin(g, H * 0.62, H, [[0, '#f0a35b'], [0.3, '#7d4c6e'], [1, '#2a2450']]); g.fillRect(0, H * 0.62, W, H);
    g.fillStyle = 'rgba(255,220,150,.6)'; for (let i = 0; i < 60; i++) { const y = H * 0.63 + i * 3.6; g.fillRect(980 - 40 - i * 1.6 + (r() - 0.5) * 30, y, 80 + i * 3.2 * r(), 2); }
    waves(g, H * 0.64, H * 0.84, '#ffd9a0');
    g.fillStyle = '#1a1310'; g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * 0.84); g.quadraticCurveTo(500, H * 0.8, 900, H * 0.9); g.lineTo(W, H * 0.95); g.lineTo(W, H); g.fill();
    palm(g, 160, H * 0.9, 380, 0.35); palm(g, 330, H * 0.93, 300, 0.5); palm(g, 1430, H * 0.98, 340, -0.4);
  }) },
  { name: 'Overwater lagoon', draw: () => mk(g => {
    g.fillStyle = lin(g, 0, H * 0.5, [[0, '#3f8fd8'], [1, '#bfe6ff']]); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,.85)'; const x = r() * W, y = 40 + r() * 140; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + k * 34, y + (k % 2) * 8, 46, 20, 0, 0, 7); g.fill(); } }
    g.fillStyle = '#4a6e3c'; g.beginPath(); g.moveTo(1050, H * 0.5); g.quadraticCurveTo(1250, H * 0.18, 1450, H * 0.5); g.fill();
    g.fillStyle = lin(g, H * 0.5, H, [[0, '#2fb7c8'], [0.4, '#5fe0d6'], [1, '#bff5e6']]); g.fillRect(0, H * 0.5, W, H);
    waves(g, H * 0.52, H, '#ffffff', 340);
    for (let i = 0; i < 6; i++) { const x = 160 + i * 190, y = H * 0.52 + i * 26, w = 120 + i * 14, h = 60 + i * 8;
      g.fillStyle = '#5b3d24'; for (let k = 0; k < 4; k++) g.fillRect(x + k * w / 3.3, y, 5, h * 0.9);
      g.fillStyle = '#8b6a43'; g.fillRect(x - 6, y - 6, w + 12, 10); g.fillStyle = '#c6a46c'; g.fillRect(x, y - h * 0.7, w, h * 0.66);
      g.fillStyle = '#a87e45'; g.beginPath(); g.moveTo(x - 16, y - h * 0.66); g.lineTo(x + w / 2, y - h * 1.25); g.lineTo(x + w + 16, y - h * 0.66); g.fill(); }
    g.fillStyle = '#8b6a43'; g.fillRect(140, H * 0.52 - 2, 1060, 6);
    palm(g, 1350, H * 0.56, 240, -0.3, '#24331d');
  }) },
  { name: 'Coral reef', draw: () => mk(g => {
    g.fillStyle = lin(g, 0, H, [[0, '#56c8e8'], [0.5, '#1f7fb8'], [1, '#0c3a6a']]); g.fillRect(0, 0, W, H);
    g.globalAlpha = 0.18; for (let i = 0; i < 10; i++) { g.fillStyle = '#ffffff'; g.beginPath(); const x = r() * W; g.moveTo(x, 0); g.lineTo(x + 60, 0); g.lineTo(x + 260 + r() * 200, H); g.lineTo(x + 140, H); g.fill(); } g.globalAlpha = 1;
    const cols = ['#ff7f6e', '#ffb14a', '#e85d9a', '#9b6bd8', '#ffd86b', '#ff5e5e'];
    for (let i = 0; i < 46; i++) { const x = r() * W, y = H * (0.72 + r() * 0.3), c = cols[i % cols.length], h = 40 + r() * 110; g.strokeStyle = c; g.lineWidth = 6 + r() * 10; g.lineCap = 'round';
      for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - 0.5) * 60, y - h * 0.5, x + (r() - 0.5) * 90, y - h); g.stroke(); } }
    g.fillStyle = '#e9d8a8'; g.beginPath(); g.moveTo(0, H); g.quadraticCurveTo(W / 2, H * 0.86, W, H); g.fill();
    for (let i = 0; i < 26; i++) { const x = r() * W, y = H * (0.2 + r() * 0.5), sz = 12 + r() * 16, c = i % 3 ? '#ffb030' : '#4ad0ff';
      g.fillStyle = c; g.beginPath(); g.ellipse(x, y, sz, sz * 0.5, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - sz, y); g.lineTo(x - sz * 1.7, y - sz * 0.5); g.lineTo(x - sz * 1.7, y + sz * 0.5); g.fill();
      if (i % 3) { g.fillStyle = '#fff'; g.fillRect(x - sz * 0.3, y - sz * 0.5, 4, sz); } }
  }) },
  { name: 'White village by the sea', draw: () => mk(g => {
    g.fillStyle = lin(g, 0, H * 0.45, [[0, '#2f77c9'], [1, '#a9d4f5']]); g.fillRect(0, 0, W, H);
    g.fillStyle = lin(g, H * 0.45, H, [[0, '#1b5fa8'], [1, '#0d3a75']]); g.fillRect(0, H * 0.45, W, H); waves(g, H * 0.46, H, '#b8dcff', 220);
    g.fillStyle = '#8a6a52'; g.beginPath(); g.moveTo(0, H * 0.35); g.quadraticCurveTo(500, H * 0.28, 820, H * 0.55); g.lineTo(820, H); g.lineTo(0, H); g.fill();
    for (let i = 0; i < 70; i++) { const x = r() * 760, y = H * 0.3 + r() * H * 0.55 + x * 0.12, w = 34 + r() * 40, h = 24 + r() * 28;
      g.fillStyle = r() > 0.15 ? '#f7f5f0' : '#f1e3c8'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + w * 0.7, y, w * 0.3, h);
      g.fillStyle = '#1f4fa0'; g.fillRect(x + w * 0.35, y + h * 0.5, 7, 10);
      if (i % 9 === 0) { g.fillStyle = '#2257b8'; g.beginPath(); g.arc(x + w / 2, y, w * 0.32, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; g.fillRect(x + w / 2 - 1, y - w * 0.5, 2, 10); } }
    g.fillStyle = '#e94f8a'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(r() * 700, H * 0.45 + r() * H * 0.5, 4 + r() * 5, 0, 7); g.fill(); }
  }) },
  { name: 'Desert oasis', draw: () => mk(g => {
    g.fillStyle = lin(g, 0, H * 0.55, [[0, '#f2a65a'], [0.6, '#ffd59a'], [1, '#fff0d0']]); g.fillRect(0, 0, W, H);
    sun(g, 1180, H * 0.4, 40, '#fff6dc', 'rgba(255,210,140,.45)');
    for (const [y, c] of [[0.55, '#e7a35c'], [0.66, '#d98b45'], [0.78, '#c97836'], [0.9, '#b3652a']]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, H * y); for (let x = 0; x <= W; x += 40) g.lineTo(x, H * y - Math.sin(x / 230 + y * 9) * 34 - 18 * Math.sin(x / 90)); g.lineTo(W, H); g.lineTo(0, H); g.fill(); }
    g.fillStyle = '#3fb0b8'; g.beginPath(); g.ellipse(520, H * 0.8, 210, 34, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(400, H * 0.8, 160, 3);
    for (const [x, h, l] of [[360, 230, 0.3], [430, 280, 0.15], [640, 250, -0.25], [700, 200, -0.4]]) palm(g, x, H * 0.82, h, l, '#2d3a1d');
    g.fillStyle = '#6b4a2b'; for (let i = 0; i < 3; i++) { const x = 1000 + i * 60; g.beginPath(); g.ellipse(x, H * 0.58, 22, 12, 0, 0, 7); g.fill(); g.fillRect(x - 3, H * 0.58, 6, 30); g.fillRect(x + 14, H * 0.58 - 26, 5, 26); }
  }) },
  { name: 'Rainforest waterfall', draw: () => mk(g => {
    g.fillStyle = lin(g, 0, H, [[0, '#cfe9d8'], [1, '#8bbf9a']]); g.fillRect(0, 0, W, H);
    for (const [c, b] of [['#4f8a5f', 0.35], ['#2f6b43', 0.5], ['#1f5232', 0.68]]) { g.fillStyle = c; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(r() * W, H * b + r() * 80, 40 + r() * 70, 0, 7); g.fill(); } }
    g.fillStyle = '#5c6b63'; g.fillRect(650, H * 0.1, 300, H * 0.65);
    g.fillStyle = lin(g, H * 0.1, H * 0.75, [[0, '#ffffff'], [1, '#d9f3ff']]); g.fillRect(700, H * 0.1, 200, H * 0.65);
    g.strokeStyle = 'rgba(180,220,240,.6)'; g.lineWidth = 2; for (let i = 0; i < 50; i++) { const x = 700 + r() * 200; g.beginPath(); g.moveTo(x, H * 0.1); g.lineTo(x + (r() - 0.5) * 6, H * 0.75); g.stroke(); }
    g.fillStyle = lin(g, H * 0.72, H, [[0, '#3fa6a6'], [1, '#1d5f6b']]); g.fillRect(0, H * 0.74, W, H);
    g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(800 + (r() - 0.5) * 340, H * 0.76 + r() * 30, 40 + r() * 50, 12, 0, 0, 7); g.fill(); }
    g.fillStyle = '#173d26'; for (let i = 0; i < 18; i++) { const x = i < 9 ? r() * 520 : 1080 + r() * 520; g.beginPath(); g.moveTo(x, H); g.quadraticCurveTo(x + 40, H * 0.6, x + 140 * (r() - 0.3), H * 0.45); g.lineTo(x + 20, H); g.fill(); }
    for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? '#ff4f7b' : '#ffcf3f'; g.beginPath(); g.arc(r() * W, H * (0.55 + r() * 0.4), 6, 0, 7); g.fill(); }
  }) },
  { name: 'Swedish summer lake', draw: () => mk(g => {
    g.fillStyle = lin(g, 0, H * 0.5, [[0, '#5aa7e6'], [1, '#d7ecff']]); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(255,255,255,.9)'; const x = r() * W, y = 50 + r() * 100; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * 40, y - (k % 2) * 14, 52, 26, 0, 0, 7); g.fill(); } }
    g.fillStyle = '#3f7a45'; g.beginPath(); g.moveTo(0, H * 0.5); for (let x = 0; x <= W; x += 20) g.lineTo(x, H * 0.47 - 30 * Math.sin(x / 260) - 12 * r()); g.lineTo(W, H * 0.55); g.lineTo(0, H * 0.55); g.fill();
    for (let i = 0; i < 70; i++) { const x = r() * W, h = 40 + r() * 50; g.fillStyle = '#25502c'; g.beginPath(); g.moveTo(x, H * 0.5 - h); g.lineTo(x + 14, H * 0.52); g.lineTo(x - 14, H * 0.52); g.fill(); }
    g.fillStyle = lin(g, H * 0.52, H * 0.82, [[0, '#4d8fc9'], [1, '#2c5f93']]); g.fillRect(0, H * 0.52, W, H * 0.3); waves(g, H * 0.53, H * 0.82, '#e3f2ff', 180);
    g.fillStyle = '#a3262a'; g.fillRect(1120, H * 0.43, 90, 50); g.fillStyle = '#5a1a1a'; g.beginPath(); g.moveTo(1110, H * 0.43); g.lineTo(1165, H * 0.36); g.lineTo(1220, H * 0.43); g.fill(); g.fillStyle = '#fff'; g.fillRect(1140, H * 0.46, 14, 14); g.fillRect(1176, H * 0.46, 14, 14);
    g.fillStyle = '#6ba34a'; g.fillRect(0, H * 0.8, W, H * 0.2);
    for (let i = 0; i < 260; i++) { g.fillStyle = ['#ffffff', '#ffe14d', '#b46ae0', '#ff7d9a'][i % 4]; g.beginPath(); g.arc(r() * W, H * (0.82 + r() * 0.18), 3 + r() * 4, 0, 7); g.fill(); }
    g.fillStyle = '#8a6a43'; g.fillRect(300, H * 0.74, 380, 10); for (let k = 0; k < 6; k++) g.fillRect(310 + k * 70, H * 0.74, 6, 40);
  }) },
  { name: 'Ski slope', draw: () => mk(g => {
    g.fillStyle = lin(g, 0, H * 0.5, [[0, '#2f78d0'], [1, '#bfe0ff']]); g.fillRect(0, 0, W, H);
    sun(g, 1300, 110, 34, '#fffbe6', 'rgba(255,255,230,.5)');
    mountains(g, H * 0.62, H * 0.5, '#8ea7c4', 7, '#ffffff');
    g.fillStyle = lin(g, H * 0.4, H, [[0, '#f4f8ff'], [1, '#d9e6f5']]); g.beginPath(); g.moveTo(0, H * 0.55); g.quadraticCurveTo(700, H * 0.38, W, H * 0.62); g.lineTo(W, H); g.lineTo(0, H); g.fill();
    g.strokeStyle = 'rgba(150,175,205,.6)'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { g.beginPath(); let x = 500 + i * 40, y = H * 0.48; g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (k % 2 ? 60 : -50) + (r() - 0.5) * 20; y += 34; g.lineTo(x, y); } g.stroke(); }
    for (let i = 0; i < 30; i++) { const x = r() * 520, h = 60 + r() * 70, y = H * (0.6 + r() * 0.35); g.fillStyle = '#244a35'; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h * 0.3, y); g.lineTo(x - h * 0.3, y); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h * 0.14, y - h * 0.55); g.lineTo(x - h * 0.14, y - h * 0.55); g.fill(); }
    g.strokeStyle = '#3b3b45'; g.lineWidth = 2; g.beginPath(); g.moveTo(560, H * 0.95); g.lineTo(1450, H * 0.3); g.stroke();
    for (let i = 1; i < 8; i++) { const x = 560 + i * 127, y = H * 0.95 - i * 0.65 / 7 * H * 0.65 * 1.0; g.fillStyle = '#c0392b'; g.fillRect(x - 8, y + 4, 16, 12); g.fillStyle = '#3b3b45'; g.fillRect(x - 1, y, 2, 6); }
    for (let i = 0; i < 9; i++) { const x = 650 + r() * 700, y = H * (0.55 + r() * 0.35); g.fillStyle = ['#e74c3c', '#2e86de', '#f1c40f', '#8e44ad'][i % 4]; g.fillRect(x, y, 8, 14); g.fillStyle = '#222'; g.fillRect(x - 6, y + 14, 22, 2); }
  }) },
  { name: 'Island at dusk', draw: () => mk(g => {
    g.fillStyle = lin(g, 0, H * 0.6, [[0, '#1c2a5c'], [0.5, '#7a4b8a'], [0.85, '#ff8c6b'], [1, '#ffc58a']]); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 80; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.3 + r() * 0.6) + ')'; g.fillRect(r() * W, r() * H * 0.3, 2, 2); }
    sun(g, 520, H * 0.58, 30, '#ffe3b0', 'rgba(255,170,120,.4)');
    g.fillStyle = '#20263f'; g.beginPath(); g.moveTo(800, H * 0.6); g.lineTo(980, H * 0.14); g.quadraticCurveTo(1010, H * 0.08, 1040, H * 0.2); g.lineTo(1300, H * 0.6); g.fill();
    g.fillStyle = lin(g, H * 0.6, H, [[0, '#e88a6e'], [0.4, '#5a4a7a'], [1, '#1a2448']]); g.fillRect(0, H * 0.6, W, H); waves(g, H * 0.61, H, '#ffc8a0', 260);
    g.fillStyle = '#141826'; g.fillRect(760, H * 0.59, 600, 8);
    for (const [x, h, l] of [[880, 160, 0.2], [940, 120, -0.3], [1220, 150, -0.2]]) palm(g, x, H * 0.6, h, l, '#141826');
    g.fillStyle = '#ffe08a'; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(860 + i * 52, H * 0.585, 3, 0, 7); g.fill(); }
  }) }
];
const cache = new Map();
// the picture for view i: a canvas (painted) or an image url
export function picture(i) { const v = VIEWS[i]; if (v.src) return v.src; if (!cache.has(i)) cache.set(i, v.draw()); return cache.get(i); }
