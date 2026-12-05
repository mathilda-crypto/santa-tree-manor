// The kitten (5 Dec), from Mathilda's pose sheet: a fluffy ginger kitten that lives in the garden. Now and then it is out:
// it wanders about, sits and looks, stretches, rolls on its back, naps, and chases a little red ball of wool. Come too close
// and it runs away from you; after a while it slips off altogether and comes back later somewhere else.
// The six poses are pictures (st/kitten/*.webp) on an upright card that always turns towards you.
import * as THREE from 'three';

const POSES = ['sit', 'walk', 'stretch', 'roll', 'sleep', 'look'];
const H = { sit: 0.5, walk: 0.4, stretch: 0.4, roll: 0.38, sleep: 0.3, look: 0.47 };   // how tall each picture stands (m)
const AREA = { x0: -17, x1: 17, z0: 6, z1: 30 };
let K = null;
const rnd = (a, b) => a + Math.random() * (b - a);

export function build(scene, okAt) {
  const loader = new THREE.TextureLoader(), tex = {}, aspect = {};
  const g = new THREE.Group(); g.name = 'Kitten'; scene.add(g); g.visible = false;
  const mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.35, color: new THREE.Color(0.92, 0.88, 0.84), side: THREE.DoubleSide, depthWrite: true });
  const card = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); card.position.y = 0.5; const pivot = new THREE.Group(); pivot.add(card); g.add(pivot);
  const sh = document.createElement('canvas'); sh.width = sh.height = 64; { const q = sh.getContext('2d'), gr = q.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.012; g.add(shadow);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), new THREE.MeshLambertMaterial({ color: 0xb3202a, emissive: 0x3a0a0c })); ball.visible = false; scene.add(ball);
  for (const p of POSES) loader.load(`st/kitten/${p}.webp`, t => { t.colorSpace = THREE.SRGBColorSpace; tex[p] = t; aspect[p] = t.image.width / t.image.height; });
  K = { g, pivot, card, mat, shadow, ball, tex, aspect, okAt, x: 4, z: 14, state: 'away', timer: rnd(8, 20), pose: 'sit', face: 1, tx: 0, tz: 0, speed: 0, t: 0, bx: 0, bz: 0, bvx: 0, bvz: 0 };
}
function setPose(p) {
  if (!K.tex[p]) return; K.pose = p; K.mat.map = K.tex[p]; K.mat.needsUpdate = true;
  const h = H[p], w = h * K.aspect[p]; K.card.scale.set(w, h, 1); K.card.position.y = h / 2; K.shadow.scale.set(w * 1.6, 1, 1);
}
function pick(x0, x1, z0, z1) { for (let i = 0; i < 30; i++) { const x = rnd(x0, x1), z = rnd(z0, z1); if (K.okAt(x, z)) return [x, z]; } return [K.x, K.z]; }
function go(state, timer) { K.state = state; K.timer = timer; }

export function tick(dt, player, camera, active) {
  if (!K || !Object.keys(K.tex).length) return;
  K.t += dt; K.timer -= dt;
  const k = K, dx = k.x - player.x, dz = k.z - player.z, dist = Math.hypot(dx, dz);
  if (!active) { k.g.visible = false; k.ball.visible = false; return; }
  // away for a while, then back somewhere in the garden, not right next to you
  if (k.state === 'away') {
    k.g.visible = false; k.ball.visible = false;
    if (k.timer <= 0) { let p; for (let i = 0; i < 20; i++) { p = pick(AREA.x0, AREA.x1, AREA.z0, AREA.z1); if (Math.hypot(p[0] - player.x, p[1] - player.z) > 9) break; } [k.x, k.z] = p; k.life = rnd(50, 110); setPose('look'); go('idle', rnd(2, 4)); }
    return;
  }
  k.g.visible = true; k.life -= dt;
  // too close: it runs away from you
  if (dist < 4.2 && k.state !== 'flee') { const a = Math.atan2(dz, dx) + rnd(-0.5, 0.5); k.tx = k.x + Math.cos(a) * 9; k.tz = k.z + Math.sin(a) * 9; k.speed = 3.6; setPose('walk'); k.ball.visible = false; go('flee', 3.5); }
  if (k.state === 'flee' || k.state === 'walk' || k.state === 'chase') {
    const vx = k.tx - k.x, vz = k.tz - k.z, d = Math.hypot(vx, vz);
    if (d > 0.15) {
      const st = Math.min(d, k.speed * dt), nx = k.x + vx / d * st, nz = k.z + vz / d * st;
      if (k.okAt(nx, nz)) { k.x = nx; k.z = nz; } else { k.tx = k.x + rnd(-6, 6); k.tz = k.z + rnd(-6, 6); }
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);   // walk picture faces right: turn it to match the way it goes on screen
      k.face = vx * right.x + vz * right.z >= 0 ? 1 : -1;
    }
    if (k.state === 'chase') { k.bx = k.x + k.face * 0.25; k.ball.position.set(k.bx, 0.055, k.z + 0.02); k.ball.rotation.z -= k.face * dt * 8; }
    if (d <= 0.15 || k.timer <= 0) {
      if (k.state === 'flee' && k.life < 0) { go('away', rnd(25, 60)); return; }
      if (k.state === 'chase') { setPose('roll'); go('play', rnd(2.5, 4)); }
      else { setPose(Math.random() < 0.5 ? 'look' : 'sit'); go('idle', rnd(2, 5)); }
    }
  } else if (k.timer <= 0) {
    if (k.life < 0) { const p = pick(AREA.x0, AREA.x1, AREA.z0, AREA.z1); k.tx = p[0]; k.tz = p[1]; k.speed = 1.2; setPose('walk'); go('flee', 12); return; }   // off it goes
    const r = Math.random();
    if (r < 0.38) { const p = pick(k.x - 6, k.x + 6, Math.max(AREA.z0, k.z - 6), Math.min(AREA.z1, k.z + 6)); k.tx = p[0]; k.tz = p[1]; k.speed = 0.7; setPose('walk'); go('walk', 10); }
    else if (r < 0.55) { setPose('stretch'); go('idle', rnd(1.8, 3)); }
    else if (r < 0.72) { const p = pick(k.x - 3, k.x + 3, k.z - 2, k.z + 2); k.tx = p[0]; k.tz = p[1]; k.speed = 1.6; k.ball.visible = true; setPose('walk'); go('chase', 4); }
    else if (r < 0.84) { setPose('sleep'); k.ball.visible = false; go('idle', rnd(6, 12)); }
    else { setPose(Math.random() < 0.5 ? 'sit' : 'look'); go('idle', rnd(2, 5)); }
  }
  if (k.state === 'play') { k.ball.position.set(k.x + Math.sin(k.t * 3) * 0.2, 0.055 + Math.abs(Math.sin(k.t * 5)) * 0.08, k.z + 0.1); }
  // the card turns towards you about its upright axis; walking it bobs, running it bounds
  const moving = k.state === 'flee' || k.state === 'walk' || k.state === 'chase';
  const bob = moving ? Math.abs(Math.sin(k.t * (k.speed > 2 ? 16 : 9))) * (k.speed > 2 ? 0.06 : 0.015) : 0;
  k.g.position.set(k.x, bob, k.z);
  k.pivot.rotation.y = Math.atan2(camera.position.x - k.x, camera.position.z - k.z);
  k.card.scale.x = Math.abs(k.card.scale.x) * (moving ? k.face : 1);
  if (k.pose === 'roll') k.card.rotation.z = Math.sin(k.t * 4) * 0.12; else k.card.rotation.z = 0;
}
// for testing: bring the kitten out now, next to (x, z)
export function comeOut(x, z) { if (!K) return; K.x = x; K.z = z; K.life = 60; setPose('sit'); go('idle', 3); }
export function state() { return K && { state: K.state, pose: K.pose, x: K.x, z: K.z }; }
