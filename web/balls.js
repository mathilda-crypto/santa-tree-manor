// 9 Dec: three basketballs in the snow by the lantern near the hoop (Mathilda). Click one to pick it up and carry it (in the
// garden only). With a ball in hand, click the hoop to shoot: click right on the rim and it drops through the net; the
// further off you click, the further off it flies – off the board, the rim or past it. Every ball ends up in the snow again.
import * as THREE from 'three';
const G = 9.8, R = 0.12, KEY = 'stm-manor-balls';
function save() { try { localStorage.setItem(KEY, JSON.stringify(S.balls.map(b => [+b.p.x.toFixed(2), +b.p.z.toFixed(2)]))); } catch (e) {} }
const S = { scene: null, balls: [], held: null, hoop: null, rim: new THREE.Vector3(), board: null, ground: () => 0, lastPos: new THREE.Vector3(), net: null, netT: -1 };
function ballTex() { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#e2762a'); gr.addColorStop(1, '#c85a18'); g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = '#2a160a'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 64); g.lineTo(256, 64); g.moveTo(64, 0); g.lineTo(64, 128); g.moveTo(192, 0); g.lineTo(192, 128); g.stroke();
  g.beginPath(); g.ellipse(128, 64, 40, 64, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 64, 40, -1.6, 1.6); g.stroke(); g.beginPath(); g.arc(256, 64, 40, 1.6, 4.7); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
// hoop: the hoop's group (hoop.js); rim: its rim centre in the world; spots: where the balls lie
export function build({ scene, hoop, rim, board, spots, ground }) {
  S.scene = scene; S.hoop = hoop; S.rim.copy(rim); S.board = board; S.ground = ground || S.ground;
  hoop.traverse(o => { if (o.isLineSegments) S.net = o; });
  const mat = new THREE.MeshStandardMaterial({ map: ballTex(), roughness: 0.75, emissive: 0x2a1204 });
  let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}   // 9 Dec: where you left them (Reset puts them back by the lantern)
  spots = spots.map((p, i) => saved && saved[i] && isFinite(saved[i][0]) ? saved[i] : p);
  for (const [x, z] of spots) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(R, 24, 16), mat); m.name = 'Basketball'; scene.add(m);
    const b = { m, p: new THREE.Vector3(x, S.ground(x, z) + R, z), v: new THREE.Vector3(), mode: 'rest', fly: null, spin: new THREE.Vector3() };
    m.position.copy(b.p); m.rotation.set(Math.random() * 3, Math.random() * 3, 0); S.balls.push(b);
  }
}
export const holding = () => !!S.held;
// a click in the garden: pick a ball up, or (holding one) shoot at the hoop
export function click(ray, camera) {
  if (!S.scene) return null;
  if (!S.held) {
    const hit = ray.intersectObjects(S.balls.filter(b => b.mode === 'rest').map(b => b.m), false)[0];
    if (!hit || hit.distance > 4.5) return hit ? 'Walk up to the ball to pick it up' : null;
    S.held = S.balls.find(b => b.m === hit.object); S.held.mode = 'held';
    return 'You have the ball · click the hoop to shoot, or anywhere to throw it';
  }
  const h = ray.intersectObject(S.hoop, true)[0];
  if (!h) return toss(ray);   // 9 Dec (later): click anywhere else and the ball is thrown that way
  const d = S.rim.distanceTo(ray.ray.origin);
  if (d > 16) return 'Get a little closer to the hoop';
  return shoot(ray, camera);
}
function shoot(ray, camera) {
  const b = S.held; S.held = null; b.mode = 'fly';
  const miss = ray.ray.distanceToPoint(S.rim), aim = new THREE.Vector3(); ray.ray.closestPointToPoint(S.rim, aim);
  const off = aim.sub(S.rim), score = miss < 0.17;
  const target = score ? S.rim.clone().add(new THREE.Vector3(0, 0.04, 0)) : S.rim.clone().add(off.multiplyScalar(1.25));
  const start = b.p.clone(), dist = start.distanceTo(target), T = Math.min(1.5, 0.55 + dist * 0.07);
  const v0 = target.clone().sub(start).addScaledVector(new THREE.Vector3(0, -G, 0), -0.5 * T * T).multiplyScalar(1 / T);
  b.fly = { start, v0, T, t: 0, score, target }; b.v.copy(v0); b.spin.set(-6, 0, 0);
  return score ? 'Swish!' : miss < 0.4 ? 'So close! Pick it up and try again' : 'Missed · pick it up and try again';
}
function toss(ray) {   // a free throw: along where you clicked, up a little; it lands and rolls in the snow
  const b = S.held; S.held = null; b.mode = 'roll'; const d = ray.ray.direction;
  b.v.set(d.x, 0, d.z).normalize().multiplyScalar(7.5); b.v.y = 3.2 + Math.max(-2, d.y * 6);
  return 'Thrown! Pick it up again wherever it lands';
}
export function onSay(f) { S.say = f; }
const _f = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3();
export function tick(dt, camera, inGarden, player) {
  if (!S.scene) return; dt = Math.min(dt, 0.05);
  if (S.held) {
    if (inGarden) {   // the ball in your hands, low and to the right
      camera.getWorldDirection(_f); _r.crossVectors(_f, camera.up).normalize(); _u.crossVectors(_r, _f).normalize();
      S.held.p.copy(camera.position).addScaledVector(_f, 0.55).addScaledVector(_r, 0.22).addScaledVector(_u, -0.3); S.held.m.position.copy(S.held.p);
      S.lastPos.set(player.x, 0, player.z);
    } else {   // you left the garden: the ball stays where you were
      const b = S.held; S.held = null; b.mode = 'roll'; b.p.set(S.lastPos.x + 0.4, S.ground(S.lastPos.x, S.lastPos.z) + R + 0.3, S.lastPos.z); b.v.set(0, 0, 0); b.m.position.copy(b.p);
    }
  }
  for (const b of S.balls) {
    if (b.mode === 'fly') {
      const f = b.fly; f.t += dt; const t = Math.min(f.t, f.T);
      b.p.copy(f.start).addScaledVector(f.v0, t).add(new THREE.Vector3(0, -0.5 * G * t * t, 0));
      if (f.t >= f.T) {
        b.mode = 'roll'; b.v.copy(f.v0).add(new THREE.Vector3(0, -G * f.T, 0));
        if (f.score) { b.v.set(0, -1.6, 0); b.p.copy(S.rim); S.netT = 0; }   // through the net
        else if (S.board && Math.abs(b.p.x - S.board.x) < S.board.w / 2 + R && b.p.y > S.board.y0 - R && b.p.y < S.board.y1 + R && b.p.z < S.board.z + 0.5) { b.v.z = Math.abs(b.v.z) * 0.55 + 0.4; b.v.x *= 0.6; }   // off the board
        else if (Math.hypot(b.p.x - S.rim.x, b.p.z - S.rim.z) < 0.4 && Math.abs(b.p.y - S.rim.y) < 0.2) { b.v.multiplyScalar(-0.35); b.v.y = 1.6; }   // off the rim
      }
    } else if (b.mode === 'roll') {
      b.v.y -= G * dt; b.p.addScaledVector(b.v, dt);
      const gy = S.ground(b.p.x, b.p.z) + R;
      if (b.p.y < gy) { b.p.y = gy; if (Math.abs(b.v.y) > 0.6) { b.v.y = -b.v.y * 0.55; b.v.x *= 0.8; b.v.z *= 0.8; } else { b.v.y = 0; b.v.x *= Math.pow(0.15, dt); b.v.z *= Math.pow(0.15, dt); } }
      if (b.p.z < 0.75 && Math.abs(b.p.x) < 31 && !(b.p.x > -16.9 && b.p.x < -14.0)) { b.p.z = 0.75; b.v.z = Math.abs(b.v.z) * 0.4; }   // the house fronts: back into the garden
      if (b.p.z < -9) { b.p.z = -9; b.v.z = Math.abs(b.v.z) * 0.4; }
      if (b.p.y <= gy + 0.001 && Math.hypot(b.v.x, b.v.z) < 0.05) { b.mode = 'rest'; b.v.set(0, 0, 0); save(); }
      b.m.rotation.x += b.v.z * dt / R; b.m.rotation.z -= b.v.x * dt / R;
    }
    if (b.mode !== 'held') b.m.position.copy(b.p);
  }
  if (S.netT >= 0 && S.net) { S.netT += dt; const k = Math.max(0, 1 - S.netT / 0.8); S.net.scale.set(1 - 0.12 * k * Math.sin(S.netT * 30), 1 + 0.25 * k, 1 - 0.12 * k * Math.sin(S.netT * 30)); if (S.netT > 0.8) { S.netT = -1; S.net.scale.set(1, 1, 1); } }
}
