// 7 Dec: a black grand piano, lid open on its prop, in the library's corner by the hall door, in the same warm,
// mystical orange glow as the Wonderland screen, with slow sparks of light rising round it. Built here in code:
// the case is the classic grand outline (straight spine, curved bentside, round tail), glossy black lacquer.
import * as THREE from 'three';
import * as Music from './music.js';

const S = { sw: null, swTex: null, swCan: null, root: null, light: null, halos: [], motes: null, t: 0, wk: null, bk: null, wNote: [], bNote: [], down: [] };
function outline() {   // the case seen from above: x across the keyboard (bass at -x), z from the keyboard (0) back to the tail (-1.85)
  const s = new THREE.Shape();
  s.moveTo(-0.74, 0); s.lineTo(0.74, 0); s.lineTo(0.74, -0.52);
  s.bezierCurveTo(0.74, -0.95, 0.2, -0.98, 0.05, -1.3);   // the bentside curving in
  s.bezierCurveTo(-0.05, -1.55, -0.1, -1.86, -0.38, -1.86);   // and out to the tail
  s.bezierCurveTo(-0.62, -1.86, -0.74, -1.78, -0.74, -1.6); s.lineTo(-0.74, 0);
  return s;
}
function slab(shape, depth, mat, y) {   // an outline extruded upwards from y
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: depth > 0.03, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 40 });
  g.rotateX(Math.PI / 2); g.translate(0, y + depth, 0);   // rotateX(+90°): the shape's y (negative = towards the tail) becomes z, the extrusion goes down; lifted to span y .. y + depth
  const m = new THREE.Mesh(g, mat); return m;
}
function glowTex() { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), gr = x.createRadialGradient(128, 128, 8, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,150,60,1)'); gr.addColorStop(0.4, 'rgba(255,120,35,0.55)'); gr.addColorStop(1, 'rgba(255,110,30,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export function build(g, x, z, ry, env, walls) {
  const root = S.root = new THREE.Group(); root.position.set(x, 0, z); root.rotation.y = ry; g.add(root);
  const black = new THREE.MeshPhysicalMaterial({ color: 0x050506, roughness: 0.14, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08, envMap: env || null, envMapIntensity: 0.45 });   // 7 Dec: deeper black, less mirror
  const satin = new THREE.MeshStandardMaterial({ color: 0x0b0b0c, roughness: 0.4, envMap: env || null, envMapIntensity: 0.6 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xc8a052, roughness: 0.32, metalness: 0.85, envMap: env || null });
  const wood = new THREE.MeshStandardMaterial({ color: 0xc89a5e, roughness: 0.55 }), felt = new THREE.MeshStandardMaterial({ color: 0x7a1420, roughness: 0.9 });
  const ivory = new THREE.MeshStandardMaterial({ color: 0xf3efe4, roughness: 0.35, envMap: env || null, envMapIntensity: 0.4 }), ebony = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.3 });
  const sh = outline();
  const RIM0 = 0.6, RIM1 = 0.96;
  root.add(slab(sh, RIM1 - RIM0, black, RIM0));
  { const bot = new THREE.Mesh(new THREE.ShapeGeometry(sh, 40).rotateX(Math.PI / 2), satin); bot.material = satin.clone(); bot.material.side = THREE.DoubleSide; bot.position.y = RIM0 + 0.002; root.add(bot); }
  // inside: the spruce soundboard, the gold plate and the strings
  const inner = new THREE.Shape(sh.getPoints(60).map(p => new THREE.Vector2(p.x * 0.93, p.y * 0.95 - 0.02)));
  wood.side = THREE.DoubleSide; const board = new THREE.Mesh(new THREE.ShapeGeometry(inner, 40).rotateX(Math.PI / 2), wood); board.position.y = RIM1 - 0.12; root.add(board);
  const plate = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(sh.getPoints(60).map(p => new THREE.Vector2(p.x * 0.86, p.y * 0.9 - 0.06))), 40).rotateX(Math.PI / 2), gold.clone()); plate.material.side = THREE.DoubleSide; plate.position.y = RIM1 - 0.1; root.add(plate);
  { const pos = []; for (let i = 0; i < 88; i++) { const u = i / 87, xx = -0.62 + u * 1.24, zEnd = -1.7 + u * 1.15 + (u > 0.6 ? (u - 0.6) * 0.5 : 0); pos.push(xx, RIM1 - 0.085, -0.22, xx * 0.94 - 0.03, RIM1 - 0.085, Math.min(-0.3, zEnd)); }   // the strings, fanning to the tail
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); root.add(new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: 0xd8c08a }))); }
  // the lid: hinged along the spine (bass side), raised on its prop
  const lidPivot = new THREE.Group(); lidPivot.position.set(-0.74, RIM1 + 0.005, 0); lidPivot.rotation.z = 0.68; root.add(lidPivot);   // opened about 39 degrees
  const lid = slab(sh, 0.022, black, 0); lid.position.set(0.74, 0, 0); lidPivot.add(lid);
  const prop = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.86, 10), black); prop.position.set(0.425, RIM1 + 0.42, -0.75); prop.rotation.z = 0.29; root.add(prop);
  // the keyboard: 52 ivory and 36 ebony keys, cheek blocks, the key slip and the fallboard
  const KW = 1.24, KY = 0.71, KZ = 0.0;
  const keybed = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.09, 0.32), black); keybed.position.set(0, KY - 0.06, KZ + 0.1); root.add(keybed);
  const wk = new THREE.InstancedMesh(new THREE.BoxGeometry(KW / 52 - 0.0015, 0.022, 0.15), ivory, 52); const m4 = new THREE.Matrix4();
  for (let i = 0; i < 52; i++) { m4.makeTranslation(-KW / 2 + (i + 0.5) * KW / 52, KY, KZ + 0.17); wk.setMatrixAt(i, m4); } root.add(wk); S.wk = wk;
  { let w = 0; for (let k = 1; k <= 88; k++) { const nm = (k + 8) % 12; if ([1, 3, 6, 8, 10].includes(nm)) S.bNote.push(k); else { S.wNote[w++] = k; } } }   // 7 Dec: an 88-key piano from A0: key k sounds 440·2^((k−49)/12); the black keys in order
  const pattern = [1, 1, 0, 1, 1, 1, 0]; const bk = new THREE.InstancedMesh(new THREE.BoxGeometry(KW / 52 * 0.58, 0.024, 0.095), ebony, 36); let n = 0;
  for (let i = 0; i < 51 && n < 36; i++) { if (!pattern[(i + 5) % 7]) continue; m4.makeTranslation(-KW / 2 + (i + 1) * KW / 52, KY + 0.018, KZ + 0.14); bk.setMatrixAt(n++, m4); } bk.count = n; root.add(bk); S.bk = bk; S.KY = KY; S.KW = KW;
  for (const sx of [-1, 1]) { const ch = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.34), black); ch.position.set(sx * (KW / 2 + 0.055), KY + 0.0, KZ + 0.11); root.add(ch); }
  const slip = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.05, 0.025), black); slip.position.set(0, KY - 0.02, KZ + 0.265); root.add(slip);
  const fall = new THREE.Mesh(new THREE.BoxGeometry(KW + 0.02, 0.12, 0.03), black); fall.position.set(0, KY + 0.08, KZ + 0.02); fall.rotation.x = -0.25; root.add(fall);
  const name = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.025), gold); name.position.set(0, KY + 0.085, KZ + 0.04); name.rotation.x = -0.25; root.add(name);
  // the music desk, tilted back, with an open score
  const desk = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.3, 0.02), black); desk.position.set(0, RIM1 + 0.13, -0.12); desk.rotation.x = -0.28; root.add(desk);
  { const c = document.createElement('canvas'); c.width = 512; c.height = 180; const x2 = c.getContext('2d'); x2.fillStyle = '#f6efdc'; x2.fillRect(0, 0, 512, 180); x2.strokeStyle = '#3a3226'; x2.lineWidth = 1;
    for (let st = 0; st < 3; st++) for (let l = 0; l < 5; l++) { x2.beginPath(); x2.moveTo(20, 30 + st * 52 + l * 6); x2.lineTo(492, 30 + st * 52 + l * 6); x2.stroke(); }
    x2.fillStyle = '#2a241c'; for (let i = 0; i < 70; i++) { const st = i % 3, xx = 40 + (i * 37) % 450; x2.beginPath(); x2.ellipse(xx, 30 + st * 52 + ((i * 7) % 5) * 6, 3.5, 2.5, -0.3, 0, 7); x2.fill(); x2.fillRect(xx + 3, 30 + st * 52 + ((i * 7) % 5) * 6 - 18, 1, 18); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const score = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.18), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.25 })); score.position.set(0, RIM1 + 0.145, -0.105); score.rotation.x = -0.28; root.add(score); }
  // 7 Dec: a little gold-framed card on the case, right of the music desk: Silent Night on / off (click it)
  // 7 Dec (evening): bigger and clearer, the title on its own line, the switch under it with OFF and ON beside it, and a soft gold glow behind
  { const c = S.swCan = document.createElement('canvas'); c.width = 512; c.height = 300; S.swTex = new THREE.CanvasTexture(c); S.swTex.colorSpace = THREE.SRGBColorSpace; S.swTex.anisotropy = 8; drawSwitch();
    const card = S.sw = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.258), new THREE.MeshBasicMaterial({ map: S.swTex, toneMapped: false }));
    card.position.set(0.45, RIM1 + 0.14, -0.05); card.rotation.x = -0.26; root.add(card);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.455, 0.272, 0.008), gold); back.position.set(0, 0, -0.005); card.add(back);
    const gc = document.createElement('canvas'); gc.width = gc.height = 128; const gx = gc.getContext('2d'), gr = gx.createRadialGradient(64, 64, 20, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,214,140,1)'); gr.addColorStop(1, 'rgba(255,214,140,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 128, 128);
    S.swGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.44), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    S.swGlow.position.set(0, 0, -0.012); S.swGlow.raycast = () => {}; card.add(S.swGlow);
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.2, 0.008), gold); strut.position.set(0.45, RIM1 + 0.1, -0.1); strut.rotation.x = 0.4; root.add(strut); }
  // three legs with brass castors, the pedal lyre and its three pedals
  for (const [lx, lz] of [[-0.62, 0.08], [0.62, 0.08], [-0.42, -1.6]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, RIM0 - 0.05, 16), black); leg.position.set(lx, (RIM0 - 0.05) / 2 + 0.05, lz); root.add(leg);
    const cas = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.05, 14), gold); cas.position.set(lx, 0.025, lz); root.add(cas); }
  for (const sx of [-1, 1]) { const ly = new THREE.Mesh(new THREE.BoxGeometry(0.03, RIM0 - 0.08, 0.04), satin); ly.position.set(sx * 0.07, (RIM0 - 0.08) / 2 + 0.06, -0.38); ly.rotation.z = sx * 0.06; root.add(ly); }
  const pbox = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 0.12), satin); pbox.position.set(0, 0.08, -0.36); root.add(pbox);
  for (const px of [-0.07, 0, 0.07]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.012, 0.11), gold); p.position.set(px, 0.06, -0.27); root.add(p); }
  // the bench
  const bench = new THREE.Group(); bench.position.set(0, 0, 0.6); root.add(bench);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.07, 0.36), satin); seat.position.y = 0.48; bench.add(seat);
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.04, 0.32), new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.6 })); cushion.position.y = 0.535; bench.add(cushion);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.45, 10), black); l.position.set(sx * 0.33, 0.225, sz * 0.13); bench.add(l); }
  // the warm, mystical glow: light on the two walls of the corner and a pool on the floor, breathing, with rising sparks
  const tex = glowTex();
  for (const w of walls || []) { const h = new THREE.Mesh(new THREE.PlaneGeometry(w.w, w.h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.8 }));
    h.position.set(w.x, w.y, w.z); h.rotation.y = w.ry; h.renderOrder = 3; g.add(h); S.halos.push(h); }
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.5 })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.014, -0.7); pool.renderOrder = 3; root.add(pool); S.halos.push(pool);
  S.light = new THREE.PointLight(0xff9a3c, 5, 7, 1.4); S.light.position.set(0.3, 1.7, -0.6); root.add(S.light);
  const N = 70, pos = new Float32Array(N * 3); S.mv = []; for (let i = 0; i < N; i++) { const a = Math.random() * 6.28, r = 0.3 + Math.random() * 1.0; S.mv.push([Math.cos(a) * r, Math.random() * 2.4, Math.sin(a) * r - 0.8, 0.08 + Math.random() * 0.16, Math.random() * 6]); }
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  S.motes = new THREE.Points(mg, new THREE.PointsMaterial({ map: tex, color: 0xffb060, size: 0.07, transparent: true, depthWrite: false, opacity: 0.85, toneMapped: false, blending: THREE.AdditiveBlending })); S.motes.frustumCulled = false; root.add(S.motes);
  return root;
}
export function tick(dt) {
  keyTick(dt);
  if (S.swGlow) { S.gt = (S.gt || 0) + dt; S.swGlow.material.opacity = 0.32 + 0.28 * (0.5 + 0.5 * Math.sin(S.gt * 2.2)); }   /* 7 Dec: the Silent Night card glows softly so it is easy to spot */
  if (!S.light) return; S.t += dt; const f = 1 + 0.07 * Math.sin(S.t * 1.7) + 0.04 * Math.sin(S.t * 4.6);
  S.light.intensity = 5 * f; for (const h of S.halos) h.material.opacity = (h.geometry.parameters.width > 3 ? 0.5 : 0.8) * f;
  const P = S.motes.geometry.attributes.position;
  for (let i = 0; i < S.mv.length; i++) { const m = S.mv[i]; m[1] += m[3] * dt; if (m[1] > 2.6) m[1] = 0.1; P.setXYZ(i, m[0] + Math.sin(S.t * 0.7 + m[4]) * 0.08, m[1], m[2] + Math.cos(S.t * 0.6 + m[4]) * 0.08); }
  P.needsUpdate = true;
}

// 7 Dec: play it: click a key and it sounds, low notes on the left, high on the right, in the right order; the key dips as it plays
function pianoNote(k) {
  const io = Music.sfx(0.4); if (!io) return; const { ctx, out } = io, t0 = ctx.currentTime, f = 440 * Math.pow(2, (k - 49) / 12);
  const dur = 2.6 - (k / 88) * 1.6, g = ctx.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.5, t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.35); g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(12000, f * 9), t0); lp.frequency.exponentialRampToValueAtTime(Math.min(9000, f * 2.5), t0 + 0.6); g.connect(lp).connect(out);
  [[1, 1, 0], [2, 0.45, 0.6], [3, 0.22, 1.1], [4, 0.12, -0.8], [5, 0.06, 1.7], [6, 0.035, -1.3]].forEach(([h, a, cents]) => {   // the partials, a touch stretched like a real string
    const o = ctx.createOscillator(); o.frequency.value = f * h * Math.pow(2, (cents + h * h * 0.3) / 1200); const og = ctx.createGain(); og.gain.value = a / (h * 0.6 + 0.4);
    o.connect(og).connect(g); o.start(t0); o.stop(t0 + dur + 0.05); });
  const o2 = ctx.createOscillator(); o2.frequency.value = f * 1.0016; const g2 = ctx.createGain(); g2.gain.value = 0.35; o2.connect(g2).connect(g); o2.start(t0); o2.stop(t0 + dur);   // a second string, slightly apart: the shimmer
  const n = ctx.sampleRate * 0.03 | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);   // the felt hammer
  const hs = ctx.createBufferSource(); hs.buffer = b; const hb = ctx.createBiquadFilter(); hb.type = 'bandpass'; hb.frequency.value = Math.min(4000, f * 4); const hg = ctx.createGain(); hg.gain.value = 0.12; hs.connect(hb).connect(hg).connect(out); hs.start(t0);
}
function drawSwitch() {   // the card: "♪ Silent Night" and a switch, green and to the right when it plays
  const c = S.swCan, x = c.getContext('2d'), on = Music.silentOn(), W = 512, H = 300; x.clearRect(0, 0, W, H);
  const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#fffaf0'); bg.addColorStop(1, '#f1e3c2'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#b8893c'; x.lineWidth = 10; x.strokeRect(5, 5, W - 10, H - 10); x.lineWidth = 2.5; x.strokeRect(22, 22, W - 44, H - 44);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#2a1004'; x.font = 'italic 700 64px Georgia, serif'; x.fillText('♪ Silent Night', W / 2, 92);
  const sw = 150, sh = 76, sx = W / 2 - sw / 2, sy = 190;   /* the switch, in the middle under the title */
  x.fillStyle = on ? '#2f8a43' : '#8d8478'; x.beginPath(); x.roundRect(sx, sy - sh / 2, sw, sh, sh / 2); x.fill();
  x.strokeStyle = on ? '#1e5e2c' : '#5f574d'; x.lineWidth = 3; x.stroke();
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(on ? sx + sw - sh / 2 : sx + sh / 2, sy, sh / 2 - 7, 0, 7); x.fill();
  x.font = '800 36px system-ui, sans-serif';
  x.fillStyle = on ? '#b3a99a' : '#3a2f25'; x.fillText('OFF', sx - 62, sy);
  x.fillStyle = on ? '#1f7a35' : '#b3a99a'; x.fillText('ON', sx + sw + 52, sy);
  x.fillStyle = '#4a2e0c'; x.font = 'italic 700 27px Georgia, serif'; x.fillText('click to switch', W / 2, 260);
  x.textAlign = 'left';
  S.swTex.needsUpdate = true;
}
export function silentToggle() { Music.setSilent(!Music.silentOn()); drawSwitch(); return Music.silentOn() ? '♪ Silent Night is on' : 'Silent Night is off · click the card to turn it on again'; }
const m4k = new THREE.Matrix4();
export function handleClick(ray) {
  if (!S.wk) return null;
  { const hs = S.sw && ray.intersectObject(S.sw, true)[0]; if (hs && hs.distance < 5) return silentToggle(); }   // 7 Dec: the Silent Night card
  const hb = ray.intersectObject(S.bk, false)[0], hw = ray.intersectObject(S.wk, false)[0];
  const h = hb && (!hw || hb.distance <= hw.distance + 0.01) ? { m: S.bk, i: hb.instanceId, k: S.bNote[hb.instanceId] } : hw ? { m: S.wk, i: hw.instanceId, k: S.wNote[hw.instanceId] } : null;
  if (!h || (hb || hw).distance > 4) { if (S.root && ray.intersectObject(S.root, true).length) return 'Click the keys to play the piano'; return null; }
  pianoNote(h.k); S.down.push({ m: h.m, i: h.i, t: 0.25 });
  const names = ['A', 'A♯', 'B', 'C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯'], nm = names[(h.k - 1) % 12], oct = Math.floor((h.k + 8) / 12);
  return '♪ ' + nm + oct;
}
export function keyTick(dt) {
  for (let j = S.down.length - 1; j >= 0; j--) { const d = S.down[j]; d.t -= dt; d.m.getMatrixAt(d.i, m4k); const p = new THREE.Vector3().setFromMatrixPosition(m4k), base = d.m === S.wk ? S.KY : S.KY + 0.018;
    p.y = base - (d.t > 0 ? 0.008 : 0); m4k.setPosition(p); d.m.setMatrixAt(d.i, m4k); d.m.instanceMatrix.needsUpdate = true; if (d.t <= 0) S.down.splice(j, 1); }
}
