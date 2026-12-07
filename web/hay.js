// 7 Dec: the snorting hay pile in the front-left corner of the stable, from Mathilda's Stable-Hay-Snort animation.
// Blender: rooms/hay_7dec/Stable_Hay_Pile_3D.blend (her 6000 straws as ribbons around a mound wearing her hay photo) → st/rooms/Hay_Pile.json.
// Click it (or wait in the stable): the pile jolts, loose straws fly, it snorts (her sound, ported) - and Peace, frustrated, snorts back,
// throws her head, stamps twice and grumbles, with a short grumpy tune to end it.
import * as Later from './later.js';   // 7 Dec (night): loads after the first picture
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
import * as Music from './music.js';
import * as Houses from './houses.js';
// the loose straws from her animation: x,y,z, start,end, vx,vy,vz, gravity, angle,spin, length, radius(mm), r,g,b (her times: the jolt starts at 0.76 s)
const LOOSE = [[0.12,1.155,-0.329,0.877,1.896,-0.634,1.472,3.279,3.602,0.741,3.664,0.148,2.296,203,149,74],[0.092,1.013,-0.397,0.926,1.98,0.408,1.632,3.349,3.783,2.379,-3.106,0.165,3.298,203,149,74],[0.111,1.128,-0.354,0.913,1.942,-0.829,0.977,3.403,4.183,3.311,2.068,0.212,3.156,220,169,91],[0.552,1.051,-0.353,0.849,1.949,0.179,0.908,3.376,4.777,4.601,-5.965,0.189,2.423,234,188,112],[0.653,1.028,-0.357,0.832,1.976,0.08,0.843,3.793,4.474,2.791,2.845,0.098,3.538,203,149,74],[0.558,1.021,-0.372,0.953,1.963,0.653,1.552,3.63,4.872,3.469,-3.171,0.182,2.388,234,188,112],[0.464,1.017,-0.425,0.914,2.067,-0.274,1.1,3.77,4.018,1.883,-0.554,0.215,2.515,220,169,91],[0.459,1.065,-0.388,0.936,2.104,-0.194,0.998,3.357,3.892,3.721,2.159,0.089,3.911,234,188,112],[0.634,0.996,-0.355,0.837,2.047,0.597,0.872,3.579,4.626,2.825,-3.974,0.128,2.504,203,149,74],[0.398,1.134,-0.386,0.85,2.002,-0.313,1.503,1.32,3.832,5.387,-6.524,0.1,2.184,203,149,74],[0.099,0.932,-0.429,0.88,2.025,-0.01,0.943,2.345,4.06,0.424,3.445,0.173,3.293,203,149,74],[0.447,1.009,-0.413,0.914,1.969,-0.022,1.301,1.835,4.779,2.605,1.907,0.105,2.917,245,209,146],[0.564,1.0,-0.32,0.891,1.922,-0.836,0.922,2.53,3.971,1.143,-5.11,0.132,2.124,203,149,74],[0.606,1.031,-0.389,0.869,1.903,0.337,1.092,1.892,4.076,3.607,-3.072,0.209,3.331,245,209,146],[0.136,1.222,-0.311,0.911,2.119,-0.579,1.115,2.013,3.691,1.66,-3.178,0.086,3.191,245,209,146],[0.428,1.096,-0.337,0.838,2.047,0.339,0.985,2.676,4.199,0.749,-6.281,0.095,2.87,220,169,91],[0.645,1.001,-0.33,0.834,1.933,0.249,1.445,2.459,4.69,1.577,0.869,0.158,2.865,245,209,146],[0.674,1.001,-0.296,0.83,1.935,-0.589,1.275,1.336,4.221,0.267,4.929,0.26,2.022,203,149,74],[0.657,1.0,-0.306,0.835,2.012,0.144,1.386,2.167,4.594,1.859,2.988,0.123,3.877,234,188,112],[0.467,1.074,-0.3,0.947,1.955,-0.869,1.593,2.575,4.732,0.63,0.236,0.136,3.97,203,149,74],[0.123,1.004,-0.406,0.877,1.91,0.567,1.599,2.292,3.806,0.817,3.233,0.204,2.063,245,209,146],[0.404,1.101,-0.325,0.879,1.886,0.474,1.36,1.974,4.738,2.034,-4.682,0.176,3.899,245,209,146],[0.594,0.909,-0.428,0.833,1.956,0.19,1.41,2.078,4.872,2.371,5.292,0.164,3.421,234,188,112],[0.632,0.989,-0.369,0.855,1.94,0.698,1.35,1.885,4.156,4.146,-4.564,0.12,2.712,234,188,112],[0.556,1.012,-0.32,0.867,1.954,-0.138,0.957,1.545,3.81,5.143,-6.38,0.229,3.16,220,169,91],[0.435,1.01,-0.406,0.892,1.937,-0.736,1.417,1.808,4.413,1.695,-2.89,0.186,3.181,234,188,112],[0.178,1.011,-0.421,0.935,2.095,0.722,1.367,2.448,3.756,5.766,-6.016,0.095,2.59,234,188,112],[0.51,1.069,-0.371,0.924,1.98,-0.906,1.519,2.254,4.321,3.66,6.926,0.241,2.58,220,169,91],[0.657,1.047,-0.303,0.865,2.008,-0.572,1.35,1.95,3.842,0.465,0.97,0.175,3.635,245,209,146],[0.661,0.887,-0.429,0.903,2.13,-0.695,1.712,1.502,4.377,1.806,4.531,0.136,2.702,203,149,74],[0.603,1.051,-0.305,0.932,2.155,-0.154,1.535,1.592,3.619,4.365,-3.974,0.097,3.681,220,169,91],[0.371,1.124,-0.349,0.849,2.032,-0.015,0.862,1.16,4.851,4.025,2.65,0.145,3.181,220,169,91],[0.577,1.02,-0.408,0.892,1.96,-0.871,1.119,1.801,4.158,2.687,2.966,0.245,2.219,245,209,146],[0.683,0.997,-0.295,0.889,1.938,0.33,1.262,2.236,4.872,0.206,3.689,0.092,3.639,245,209,146],[0.318,1.182,-0.309,0.85,1.87,0.391,1.611,1.873,4.323,4.189,-3.952,0.19,3.604,220,169,91],[0.507,1.044,-0.374,0.957,1.983,0.207,1.078,1.933,3.77,5.061,3.622,0.085,3.799,245,209,146],[0.338,1.136,-0.369,0.956,2.12,0.5,1.519,2.406,4.285,3.172,-4.127,0.238,3.247,203,149,74],[0.192,1.093,-0.406,0.825,1.849,0.335,1.152,1.502,3.873,4.6,-0.893,0.188,2.446,220,169,91],[0.322,1.229,-0.31,0.903,2.108,0.531,1.264,1.682,4.491,6.176,1.036,0.246,2.555,203,149,74],[0.64,0.964,-0.36,0.937,2.109,-0.909,1.289,1.743,4.379,5.275,-4.502,0.247,3.253,234,188,112],[0.578,0.959,-0.369,0.947,1.997,0.536,1.036,1.161,3.709,2.138,-3.952,0.23,2.258,220,169,91],[0.183,1.087,-0.373,0.854,2.036,0.217,1.406,2.629,4.64,5.628,2.346,0.106,2.853,234,188,112],[0.515,1.032,-0.411,0.902,1.973,-0.252,1.345,2.403,4.229,4.587,1.512,0.212,3.296,203,149,74],[0.117,1.181,-0.329,0.824,2.032,0.404,1.09,2.181,4.864,4.51,2.42,0.122,2.083,234,188,112],[0.293,1.075,-0.384,0.905,2.123,0.532,1.069,2.329,3.96,2.43,-2.668,0.204,3.552,220,169,91],[0.194,1.266,-0.311,0.917,1.971,0.43,0.879,2.026,3.937,4.449,5.468,0.182,2.137,203,149,74],[0.388,1.019,-0.408,0.935,2.111,0.095,1.292,2.018,4.485,2.144,2.275,0.211,2.81,203,149,74],[0.185,1.063,-0.415,0.9,2.052,0.635,1.071,1.202,4.107,3.348,3.927,0.208,2.36,234,188,112],[0.647,0.955,-0.418,0.937,2.064,-0.761,1.686,1.981,4.278,4.295,-5.36,0.106,3.406,245,209,146],[0.653,0.874,-0.428,0.926,1.933,0.568,1.487,1.152,4.708,2.144,-5.867,0.174,2.869,220,169,91],[0.657,0.971,-0.37,0.933,2.158,-0.428,1.488,2.528,4.547,3.146,2.783,0.18,3.74,220,169,91],[0.142,1.024,-0.418,0.932,1.996,-0.822,1.502,2.517,4.765,4.581,1.73,0.217,2.376,245,209,146],[0.656,0.934,-0.408,0.888,1.97,-0.354,0.895,2.568,3.774,0.433,-4.456,0.151,2.054,220,169,91],[0.683,1.032,-0.31,0.909,2.018,-0.61,1.243,2.325,4.665,0.988,-1.105,0.245,2.91,203,149,74],[0.278,1.176,-0.356,0.943,2.128,-0.835,1.641,1.126,4.288,3.269,-5.101,0.142,3.912,203,149,74]];
const T0 = 0.70, K = 0.5, U = -4.75, ZOFF = 1.35, RY = 1.25;   // her clock minus T0 = our clock; size; where in the stable (u from its centre, metres in from the front wall)
const S = { root: null, straws: null, core: null, flies: null, dust: null, t: -1, next: 14, x: 0, z: 0, y: 0, ready: false, count: 0, horseDone: false, cues: [] };
const tmpM = new THREE.Matrix4(), tq = new THREE.Quaternion(), te = new THREE.Euler(), tv = new THREE.Vector3(), ts = new THREE.Vector3();
export function build(scene, colliders) {
  const st = Houses.stableInfo(); if (!st) return;
  S.x = st.cx + U; S.z = st.z1 - ZOFF; S.y = st.Y; S.st = st;
  const root = S.root = new THREE.Group(); root.position.set(S.x, S.y + 0.005, S.z); root.rotation.y = RY; root.scale.setScalar(K); scene.add(root);
  if (colliders) colliders.push({ x: S.x, z: S.z, r: 0.78 });
  Later.ready().then(() => fetch('st/rooms/Hay_Pile.json')).then(r => r.json()).then(j => { const u8 = j.u8 || Uint8Array.from(atob(j.glb), c => c.charCodeAt(0));
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', g => {
      const o = g.scene; root.add(o);
      o.traverse(m => { if (!m.isMesh) return; m.castShadow = false; m.receiveShadow = false;
        const s0 = m.material;
        if (m.name.includes('Straw')) { S.straws = m; m.material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x2a1a08 }); }
        else { S.core = m; if (s0.map) s0.map.colorSpace = THREE.SRGBColorSpace; m.material = new THREE.MeshLambertMaterial({ map: s0.map, emissive: 0xffffff, emissiveMap: s0.map, emissiveIntensity: 0.22 }); } });
      for (const m of [S.straws, S.core]) if (m) { m.userData.y0 = m.position.y; m.userData.s0 = m.scale.x; }   // gltf-transform stores a scale on the nodes: keep it
      S.ready = true;
    }); }).catch(e => console.warn('hay', e));
  // the flying straws: thin double-sided ribbons, one instance each
  const geo = new THREE.PlaneGeometry(1, 1); const fm = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: 0x2a1a08 });
  const flies = S.flies = new THREE.InstancedMesh(geo, fm, LOOSE.length); flies.frustumCulled = false; flies.count = 0;
  LOOSE.forEach((p, i) => flies.setColorAt(i, new THREE.Color(p[13] / 255, p[14] / 255, p[15] / 255).convertSRGBToLinear()));
  root.add(flies);
  // a puff of hay dust in the lantern light
  const N = 140, pos = new Float32Array(N * 3), dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dm = new THREE.PointsMaterial({ color: 0xd8b878, size: 0.035, transparent: true, opacity: 0, depthWrite: false });
  S.dust = new THREE.Points(dg, dm); S.dust.frustumCulled = false; S.dustV = Array.from({ length: N }, () => [(Math.random() - 0.5) * 1.4, 0.3 + Math.random() * 1.1, 0.8 + Math.random() * 2.2]); root.add(S.dust);
}
function inStable(px, pz) { const st = S.st; return st && Math.abs(px - st.cx) < st.half + 0.2 && pz > st.z0 - 0.2 && pz < st.z1 + 0.6; }
export function snort() { if (!S.ready || S.t >= 0) return false; S.t = 0; S.count++; S.horseDone = false; S.cues = [0.04, 1.2, 1.95, 2.2, 2.45, 3.05]; return true; }
export function handleClick(ray) {
  if (!S.ready || !S.core) return null;
  if (!ray.intersectObject(S.root, true).length) return null;
  if (!snort()) return 'Shh - the hay is still settling…';
  return S.count % 3 === 1 ? 'The hay snorts… and Peace is NOT amused.' : S.count % 3 === 2 ? 'Again?! Peace stamps her hoof.' : 'Snort! Snort. (Peace has had enough of this hay.)';
}
export function hintSpots(out, px, pz) { if (S.ready && Math.hypot(px - S.x, pz - S.z) < 3.2) out.push({ key: 'hay', text: 'Click the hay', x: S.x, y: S.y + 0.85, z: S.z, range: 3.2 }); }
export function tick(dt, px, pz, active) {
  if (!S.root) return;
  if (!active) { S.root.visible = false; return; } S.root.visible = true;
  if (!S.ready) return;
  if (S.t < 0) { if (inStable(px, pz)) { S.next -= dt; if (S.next <= 0) { S.next = 24 + Math.random() * 16; snort(); } } else S.next = Math.min(S.next, 6 + Math.random() * 4); }
  if (S.t < 0) return;
  S.t += dt; const t = S.t, h = t + T0;   // h: her clock
  while (S.cues.length && t >= S.cues[0]) cue(S.cues.shift(), inStable(px, pz) || Math.hypot(px - S.x, pz - S.z) < 9);
  // the jolt (her formula), on the straws and the mound
  const shock = h > 0.76 && h < 1.38 ? Math.sin((h - 0.76) * 29) * Math.exp(-(h - 0.76) * 7) : 0;
  jolt(S.straws, shock * 0.06, 0.02, 0.035); jolt(S.core, shock * 0.02, 0.012, 0.04);
  // the loose straws fly (her paths)
  let n = 0;
  for (let i = 0; i < LOOSE.length; i++) { const p = LOOSE[i]; if (h <= p[3] || h >= p[4]) continue; const age = h - p[3];
    const x = p[0] + p[5] * age + 0.075 * Math.sin(age * 7 + i) * age, y = Math.max(0.015, p[1] + p[6] * age - p[8] * age * age / 2), z = p[2] + p[7] * age;
    const op = Math.min(1, age * 42, (p[4] - h) * 6);
    te.set(Math.sin(2 * i + age * 7) * 0.4, 0.3 * i, p[9] + age * p[10]); tq.setFromEuler(te);
    tmpM.compose(tv.set(x, y, z), tq, ts.set(p[11] * 2.4 * op, Math.max(0.01, p[12] * 0.006), 1)); S.flies.setMatrixAt(n, tmpM);
    S.flies.setColorAt(n, new THREE.Color(p[13] / 255, p[14] / 255, p[15] / 255).convertSRGBToLinear()); n++; }
  S.flies.count = n; S.flies.instanceMatrix.needsUpdate = true; if (S.flies.instanceColor) S.flies.instanceColor.needsUpdate = true;
  // the dust
  const da = h - 0.78, P = S.dust.geometry.attributes.position;
  if (da > 0 && da < 3) { S.dust.material.opacity = 0.55 * Math.min(1, da * 8) * Math.max(0, 1 - da / 3);
    for (let i = 0; i < S.dustV.length; i++) { const v = S.dustV[i], k = 1 - Math.exp(-da * 1.6); P.setXYZ(i, v[0] * k * 0.8, 0.4 + v[1] * k * 0.6 - da * da * 0.05, 0.6 + v[2] * k * 0.55); }
    P.needsUpdate = true; } else S.dust.material.opacity = 0;
  if (t > 4.2) { S.t = -1; S.flies.count = 0; S.dust.material.opacity = 0; jolt(S.straws, 0, 0, 0); jolt(S.core, 0, 0, 0); }
}
function jolt(m, dy, sx, sy) { if (!m) return; const s0 = m.userData.s0, k = dy / 0.06; m.position.y = m.userData.y0 + dy; m.scale.set(s0 * (1 + k * sx), s0 * (1 - k * sy), s0 * (1 + k * sx)); }
function cue(c, hear) {
  if (c === 1.2) Houses.horseReact(1.9);
  if (!hear) return;
  if (c === 0.04) hayHuff(); else if (c === 1.2) horseSnort(); else if (c === 1.95 || c === 2.2) stomp(c === 2.2 ? 0.8 : 1); else if (c === 2.45) grumble(); else if (c === 3.05) tune();
}
// ---- sounds (Web Audio, all made here) ----
function buf(ctx, dur, fill) { const sr = ctx.sampleRate, n = Math.floor(sr * dur), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0); fill(d, sr, n); return b; }
function play(b, ctx, out, at, chain) { const s = ctx.createBufferSource(); s.buffer = b; let node = s; for (const f of chain || []) { node.connect(f); node = f; } node.connect(out); s.start(at); return s; }
// her hay snort, as in her file
function hayHuff() { const io = Music.sfx(1.2); if (!io) return; const { ctx, out } = io;
  const b = buf(ctx, 0.65, (d, sr) => { let warm = 0, smooth = 0;
    for (let i = 0; i < d.length; i++) { const t = i / sr, noise = Math.random() * 2 - 1; warm = 0.91 * warm + 0.09 * noise; smooth = 0.76 * smooth + 0.24 * noise;
      const fl = 0.48 + 0.52 * Math.sin(2 * Math.PI * (26 * t - 8 * t * t)) ** 2, puff = (t / 0.064) ** 2 * Math.exp(2 - 2 * t / 0.064), tail = Math.max(0, 1 - t / 0.55) ** 2 * Math.min(1, t / 0.037);
      const nasal = Math.sin(2 * Math.PI * (112 * t - 32 * t * t)) * 0.025 * fl; d[i] = 0.83 * puff * fl * (warm * 0.66 + nasal) + 0.30 * tail * smooth; } });
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1050; const g = ctx.createGain(); g.gain.value = 0.45 * 2.2;
  play(b, ctx, out, ctx.currentTime, [lp, g]); }
// Peace's snort: a hard blow through the nose with the nostrils fluttering (about 25-35 flaps a second)
function horseSnort() { const io = Music.sfx(2.5); if (!io) return; const { ctx, out } = io;
  const b = buf(ctx, 1.05, (d, sr) => { let w = 0, w2 = 0, ph = 0;
    for (let i = 0; i < d.length; i++) { const t = i / sr, n = Math.random() * 2 - 1; w = 0.82 * w + 0.18 * n; w2 = 0.5 * w2 + 0.5 * n;
      const fr = 34 - 14 * t; ph += fr / sr; const flap = 0.35 + 0.65 * Math.pow(Math.abs(Math.sin(Math.PI * ph)), 3);
      const env = Math.min(1, t / 0.03) * Math.exp(-t * 2.6) * (t < 0.9 ? 1 : (1.05 - t) / 0.15);
      const pre = t < 0.12 ? 0.25 * Math.sin(Math.PI * t / 0.12) : 0;
      d[i] = (env * flap * (w * 0.9 + w2 * 0.25) + pre * w) * 1.4; } });
  const bp = ctx.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.value = 1700; bp.Q.value = 0.9;
  const pk = ctx.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 420; pk.gain.value = 7; pk.Q.value = 1.2;
  const g = ctx.createGain(); g.gain.value = 1.15; play(b, ctx, out, ctx.currentTime, [bp, pk, g]); }
// a hoof stamped on the brick floor: a dull thud and a scuff
function stomp(k) { const io = Music.sfx(1); if (!io) return; const { ctx, out } = io; const t0 = ctx.currentTime;
  const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(95, t0); o.frequency.exponentialRampToValueAtTime(42, t0 + 0.16);
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.9 * k, t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.28); o.connect(g).connect(out); o.start(t0); o.stop(t0 + 0.3);
  const b = buf(ctx, 0.12, (d, sr) => { for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / sr * 45); });
  const lp = ctx.createBiquadFilter(); lp.type = 'bandpass'; lp.frequency.value = 900; lp.Q.value = 0.8; const g2 = ctx.createGain(); g2.gain.value = 0.5 * k; play(b, ctx, out, t0, [lp, g2]); }
// a low, cross nicker: a voiced rumble with a shaky pitch through the horse's long nose
function grumble() { const io = Music.sfx(1.4); if (!io) return; const { ctx, out } = io; const t0 = ctx.currentTime, D = 0.75;
  const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(118, t0); o.frequency.linearRampToValueAtTime(96, t0 + D);
  const vib = ctx.createOscillator(); vib.frequency.value = 9; const vg = ctx.createGain(); vg.gain.value = 9; vib.connect(vg).connect(o.frequency);
  const am = ctx.createOscillator(); am.frequency.value = 11; const ag = ctx.createGain(); ag.gain.value = 0.35; const g = ctx.createGain(); g.gain.value = 0;
  am.connect(ag).connect(g.gain);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.5, t0 + 0.06); g.gain.setValueAtTime(0.5, t0 + D - 0.2); g.gain.linearRampToValueAtTime(0, t0 + D);
  const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 520; f1.Q.value = 3; const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1150; f2.Q.value = 5;
  const mix = ctx.createGain(); mix.gain.value = 0.9; o.connect(f1).connect(g); o.connect(f2).connect(g); g.connect(mix).connect(out);
  for (const x of [o, vib, am]) { x.start(t0); x.stop(t0 + D + 0.05); } }
// and a short grumpy tune: a plucked bass going down - dum, dum, duuum - with a little woodblock
function tune() { const io = Music.sfx(2.6); if (!io) return; const { ctx, out } = io; const t0 = ctx.currentTime;
  const notes = [[146.83, 0, 0.22], [138.59, 0.26, 0.22], [130.81, 0.52, 0.22], [98.0, 0.86, 1.1]];
  for (const [f, at, dur] of notes) { const o = ctx.createOscillator(), o2 = ctx.createOscillator(); o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f * 2;
    const g = ctx.createGain(), s = t0 + at; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(0.42, s + 0.008); g.gain.exponentialRampToValueAtTime(0.001, s + dur);
    const g2 = ctx.createGain(); g2.gain.value = 0.18; o.connect(g); o2.connect(g2).connect(g); g.connect(out); for (const x of [o, o2]) { x.start(s); x.stop(s + dur + 0.05); } }
  for (const at of [0.13, 0.39]) { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = 1250; const g = ctx.createGain(), s = t0 + at; g.gain.setValueAtTime(0.06, s); g.gain.exponentialRampToValueAtTime(0.0005, s + 0.05);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1300; bp.Q.value = 6; o.connect(bp).connect(g).connect(out); o.start(s); o.stop(s + 0.06); } }
export const _state = () => ({ ready: S.ready, x: +S.x.toFixed(2), z: +S.z.toFixed(2), t: +S.t.toFixed(2), flying: S.flies ? S.flies.count : 0, count: S.count, next: +S.next.toFixed(1) });
