// The kitten (5 Dec evening): Mathilda's Bengal kitten from Meshy ("Playful Pounce"), up on her hind legs batting at a silver
// star with a blue bell. Rigged and animated in Blender (cat3d/cat_play.blend: paws, head, star and tail move) and exported to
// st/kitten/Cat_Play.json. In the garden she plays in one spot, then pounces in little leaps to another; come too close and
// she bounds away; after a while she slips off altogether and comes back later somewhere else.
// 6 Dec: no more jumping – she rolls out of a little snow mound, plays with her star, and rolls back into the snow and is gone.
// (Before: six picture poses on a card, st/kitten/*.webp.)
import * as Later from './later.js';   // 7 Dec (night): loads after the first picture
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';

const AREA = { x0: -17, x1: 17, z0: 6, z1: 30 };
const SIZE = 0.36;
const ROLL_R = 0.22, ROLL_T = 1.7, MOUND_T = 0.7, IN_T = ROLL_T + MOUND_T;   // 6 Dec: the mound rises, she rolls out; leaving is the same played backwards   // 6 Dec: the roll in and out of the snow   // the model is 1.39 tall: about 50 cm up on her hind legs
let K = null;
const rnd = (a, b) => a + Math.random() * (b - a);

export function build(scene, okAt) {
  const g = new THREE.Group(); g.name = 'Kitten'; scene.add(g); g.visible = false;
  const sh = document.createElement('canvas'); sh.width = sh.height = 64; { const q = sh.getContext('2d'), gr = q.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.012; g.add(shadow);
  const body = new THREE.Group(); g.add(body);
  const roll = new THREE.Group(); roll.position.y = ROLL_R; body.add(roll);   // she rolls about her middle
  const moundGeo = new THREE.SphereGeometry(0.5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const mound = new THREE.Mesh(moundGeo, new THREE.MeshLambertMaterial({ color: 0xf2f5fb, emissive: 0x3a4250 })); mound.scale.set(1, 0.001, 1); mound.position.y = -0.02; g.add(mound);
  K = { g, body, roll, mound, mx: 0, mz: 0, side: 1, shadow, okAt, ready: false, mixer: null, act: null, x: 4, z: 14, y: 0, heading: 0, state: 'away', timer: rnd(8, 20), life: 0, tx: 0, tz: 0, hop: null, rest: 0, t: 0, fast: false };
  Later.ready().then(() => fetch('st/kitten/Cat_Play.json')).then(r => r.json()).then(j => { const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();   /* j.u8: a packed model, already unpacked (index.html) */
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', gl => {
      const m0 = gl.scene; m0.scale.setScalar(SIZE);
      m0.traverse(m => { if (!m.isMesh) return; m.frustumCulled = false; const s = m.material; if (s.map) s.map.colorSpace = THREE.SRGBColorSpace;
        m.material = new THREE.MeshLambertMaterial({ map: s.map, normalMap: s.normalMap || null, emissive: 0xffffff, emissiveMap: s.map, emissiveIntensity: 0.4 }); });
      m0.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(m0);
      m0.position.set(-(bb.min.x + bb.max.x) / 2, -bb.min.y - ROLL_R, -(bb.min.z + bb.max.z) / 2); roll.add(m0);   // stand her on the ground, centred (inside the roll pivot)
      K.mixer = new THREE.AnimationMixer(m0); if (gl.animations[0]) { K.act = K.mixer.clipAction(gl.animations[0]); K.act.play(); }
      K.ready = true;
    }); }).catch(e => console.warn('kitten', e));
}
function pick(x0, x1, z0, z1) { for (let i = 0; i < 30; i++) { const x = rnd(x0, x1), z = rnd(z0, z1); if (K.okAt(x, z)) return [x, z]; } return [K.x, K.z]; }
function go(state, timer) { K.state = state; K.timer = timer; }
function hopTo(tx, tz, fast) { K.tx = tx; K.tz = tz; K.fast = fast; K.hop = null; K.rest = 0; go('leap', fast ? 4 : 12); }

export function tick(dt, player, camera, active) {
  if (!K || !K.ready) return;
  K.t += dt; K.timer -= dt;
  const k = K, dist = Math.hypot(k.x - player.x, k.z - player.z);
  if (!active) { k.g.visible = false; return; }
  const ease = u => u * u * (3 - 2 * u);
  if (k.state === 'away') {
    k.g.visible = false;
    if (k.timer <= 0) { let p; for (let i = 0; i < 20; i++) { p = pick(AREA.x0, AREA.x1, AREA.z0, AREA.z1); if (Math.hypot(p[0] - player.x, p[1] - player.z) > 7) break; }
      [k.mx, k.mz] = p; k.side = Math.random() < 0.5 ? 1 : -1; k.heading = rnd(-Math.PI, Math.PI); go('emerge', IN_T); }
    return;
  }
  k.g.visible = true;
  if (k.mixer) k.mixer.update(dt * (k.state === 'play' ? 1 : k.state === 'watch' ? 0.5 : 0.3));
  // the mound she lives in, and where she is beside it
  const sx = Math.cos(k.heading) * k.side, sz = -Math.sin(k.heading) * k.side;   // sideways, the way she rolls
  // ph runs 0 → 1 as she arrives: first the mound rises out of the snow, then she rolls out of it. Leaving runs the same ph from 1 → 0.
  let ph = 1;
  if (k.state === 'emerge') { ph = 1 - Math.max(0, k.timer) / IN_T; if (k.timer <= 0) go('play', rnd(12, 20)); }
  else if (k.state === 'hide') { ph = Math.max(0, k.timer) / IN_T; if (k.timer <= 0) { k.g.visible = false; go('away', rnd(20, 45)); return; } }
  const mu = ease(Math.min(1, ph * IN_T / MOUND_T)), u = ease(Math.max(0, (ph * IN_T - MOUND_T) / ROLL_T));
  const out = u, sink = 1 - u, spin = (1 - u) * Math.PI * 2, moundA = mu;
  if (k.state !== 'emerge' && k.state !== 'hide' && k.timer <= 0) {
    if (k.state === 'play' && Math.random() < 0.35) go('watch', rnd(3, 5));
    else if (Math.random() < 0.4) go('hide', IN_T);   // back into the snow
    else go('play', rnd(8, 14));
  }
  if ((k.state === 'play' || k.state === 'watch') && dist < 4) go('watch', 2);   // come close and she looks at you
  if (k.state === 'watch') { const want = Math.atan2(player.x - k.x, player.z - k.z); let d = want - k.heading; d = Math.atan2(Math.sin(d), Math.cos(d)); k.heading += d * Math.min(1, dt * 2); }
  else if (k.state === 'play') k.heading += Math.sin(k.t * 0.7) * dt * 0.3;
  k.x = k.mx + sx * 0.75 * out; k.z = k.mz + sz * 0.75 * out;
  k.g.position.set(k.mx, 0, k.mz);
  k.body.position.set(sx * 0.75 * out, -0.5 * sink, sz * 0.75 * out); k.body.rotation.set(0, k.heading, 0);
  k.roll.rotation.z = spin * k.side;   // rolling sideways, through the snow
  k.mound.visible = moundA > 0.002; k.mound.scale.set(0.4 + 0.6 * moundA, Math.max(0.001, 0.42 * moundA * (1 + Math.sin(Math.min(1, sink) * Math.PI) * 0.15)), 0.4 + 0.6 * moundA);
  k.shadow.position.set(k.body.position.x, 0.012, k.body.position.z); k.shadow.material.opacity = 1 - sink; k.roll.visible = u > 0.001 || moundA > 0.98;
}
// for testing: bring the kitten out now, next to (x, z)
export function comeOut(x, z) { if (!K) return; K.mx = x; K.mz = z; K.side = 1; K.heading = 0; go('emerge', IN_T); }
export function state() { return K && { state: K.state, x: +K.x.toFixed(2), z: +K.z.toFixed(2), heading: +K.heading.toFixed(2), ready: K.ready }; }
export function watch() { if (K) go('watch', 8); }
export function hide() { if (K && K.state !== 'away' && K.state !== 'hide') go('hide', IN_T); }
