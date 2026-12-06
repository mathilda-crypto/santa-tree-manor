// The kitten (5 Dec evening): Mathilda's Bengal kitten from Meshy ("Playful Pounce"), up on her hind legs batting at a silver
// star with a blue bell. Rigged and animated in Blender (cat3d/cat_play.blend: paws, head, star and tail move) and exported to
// st/kitten/Cat_Play.json. In the garden she plays in one spot, then pounces in little leaps to another; come too close and
// she bounds away; after a while she slips off altogether and comes back later somewhere else.
// (Before: six picture poses on a card, st/kitten/*.webp.)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';

const AREA = { x0: -17, x1: 17, z0: 6, z1: 30 };
const SIZE = 0.36;   // the model is 1.39 tall: about 50 cm up on her hind legs
let K = null;
const rnd = (a, b) => a + Math.random() * (b - a);

export function build(scene, okAt) {
  const g = new THREE.Group(); g.name = 'Kitten'; scene.add(g); g.visible = false;
  const sh = document.createElement('canvas'); sh.width = sh.height = 64; { const q = sh.getContext('2d'), gr = q.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.012; g.add(shadow);
  const body = new THREE.Group(); g.add(body);
  K = { g, body, shadow, okAt, ready: false, mixer: null, act: null, x: 4, z: 14, y: 0, heading: 0, state: 'away', timer: rnd(8, 20), life: 0, tx: 0, tz: 0, hop: null, rest: 0, t: 0, fast: false };
  fetch('st/kitten/Cat_Play.json').then(r => r.json()).then(j => { const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();   /* j.u8: a packed model, already unpacked (index.html) */
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', gl => {
      const m0 = gl.scene; m0.scale.setScalar(SIZE);
      m0.traverse(m => { if (!m.isMesh) return; m.frustumCulled = false; const s = m.material; if (s.map) s.map.colorSpace = THREE.SRGBColorSpace;
        m.material = new THREE.MeshLambertMaterial({ map: s.map, normalMap: s.normalMap || null, emissive: 0xffffff, emissiveMap: s.map, emissiveIntensity: 0.4 }); });
      m0.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(m0);
      m0.position.set(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2); body.add(m0);   // stand her on the ground, centred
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
  if (k.state === 'away') {
    k.g.visible = false;
    if (k.timer <= 0) { let p; for (let i = 0; i < 20; i++) { p = pick(AREA.x0, AREA.x1, AREA.z0, AREA.z1); if (Math.hypot(p[0] - player.x, p[1] - player.z) > 9) break; } [k.x, k.z] = p; k.life = rnd(50, 110); go('play', rnd(3, 6)); }
    return;
  }
  k.g.visible = true; k.life -= dt;
  if (k.mixer) k.mixer.update(dt * (k.state === 'leap' ? 1.6 : k.state === 'watch' ? 0.45 : 1));
  // too close: she bounds away from you
  if (dist < 3.6 && !(k.state === 'leap' && k.fast)) { const a = Math.atan2(k.z - player.z, k.x - player.x) + rnd(-0.5, 0.5); hopTo(k.x + Math.cos(a) * 8, k.z + Math.sin(a) * 8, true); }
  if (k.state === 'leap') {
    // a string of pounces: each one an arc of 0.5–1.1 m, with a short crouch between
    if (!k.hop) {
      if (k.rest > 0) k.rest -= dt;
      else {
        const vx = k.tx - k.x, vz = k.tz - k.z, d = Math.hypot(vx, vz);
        if (d < 0.25 || k.timer <= 0) { if (k.fast && k.life < 0) { go('away', rnd(25, 60)); return; } go(Math.random() < 0.4 ? 'watch' : 'play', rnd(3, 7)); }
        else { const len = Math.min(d, k.fast ? rnd(0.9, 1.3) : rnd(0.5, 0.9)), nx = k.x + vx / d * len, nz = k.z + vz / d * len;
          if (k.okAt(nx, nz)) k.hop = { x0: k.x, z0: k.z, x1: nx, z1: nz, t: 0, T: k.fast ? 0.38 : 0.5, h: k.fast ? 0.22 : 0.3 }; else { const p = pick(k.x - 5, k.x + 5, k.z - 5, k.z + 5); k.tx = p[0]; k.tz = p[1]; }
          k.heading = Math.atan2(vx, vz); }
      }
    }
    if (k.hop) { const h = k.hop; h.t += dt; const u = Math.min(1, h.t / h.T);
      k.x = h.x0 + (h.x1 - h.x0) * u; k.z = h.z0 + (h.z1 - h.z0) * u; k.y = Math.sin(u * Math.PI) * h.h;
      if (u >= 1) { k.hop = null; k.y = 0; k.rest = k.fast ? 0.08 : rnd(0.25, 0.6); } }
  } else if (k.timer <= 0) {
    if (k.life < 0) { const p = pick(AREA.x0, AREA.x1, AREA.z0, AREA.z1); hopTo(p[0], p[1], true); return; }   // off she goes
    const r = Math.random();
    if (r < 0.55) { const p = pick(k.x - 5, k.x + 5, Math.max(AREA.z0, k.z - 5), Math.min(AREA.z1, k.z + 5)); hopTo(p[0], p[1], false); }
    else if (r < 0.8) go('play', rnd(3, 7));
    else go('watch', rnd(3, 6));
  }
  // playing she turns a little now and then; watching she turns towards you
  if (k.state === 'watch') { const want = Math.atan2(player.x - k.x, player.z - k.z); let d = want - k.heading; d = Math.atan2(Math.sin(d), Math.cos(d)); k.heading += d * Math.min(1, dt * 2); }
  else if (k.state === 'play') k.heading += Math.sin(k.t * 0.7) * dt * 0.3;
  k.g.position.set(k.x, 0, k.z); k.body.position.y = k.y; k.body.rotation.y = k.heading;
  k.body.rotation.x = k.hop ? (k.hop.t / k.hop.T - 0.5) * -0.5 : 0;   // nose up taking off, down landing
  k.shadow.scale.setScalar(1 - k.y * 1.2);
}
// for testing: bring the kitten out now, next to (x, z)
export function comeOut(x, z) { if (!K) return; K.x = x; K.z = z; K.life = 60; go('play', 6); }
export function state() { return K && { state: K.state, x: +K.x.toFixed(2), z: +K.z.toFixed(2), heading: +K.heading.toFixed(2), ready: K.ready }; }
export function watch() { if (K) go('watch', 8); }
