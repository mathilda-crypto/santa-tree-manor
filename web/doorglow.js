// 7 Dec (night): a red glimmer under the kitchen's glass doors to the deck, in the coral red of the Wood of Fear's sign: a soft
// red glow on the floor in front of the doors and little red sparkles drifting in from the gap underneath (more when they open).
import * as THREE from 'three';

let G = null, t = 0;
export function build(scene, door) {   // door: { x, z, w, h, y0, inward, t } – a doorway along x, the room towards z * inward
  if (!door) return;
  const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d');
  const gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,220,210,.6)'); gr.addColorStop(1, 'rgba(255,200,190,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64);
  q.strokeStyle = 'rgba(255,255,255,.8)'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(32, 6); q.lineTo(32, 58); q.moveTo(6, 32); q.lineTo(58, 32); q.stroke();
  const tex = new THREE.CanvasTexture(c);
  const N = 90, pos = new Float32Array(N * 3), P = [];
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: tex, size: 0.1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(2.2, 0.32, 0.18) }));
  pts.frustumCulled = false; scene.add(pts);
  for (let i = 0; i < N; i++) P.push({ life: -Math.random() * 6 });
  // the glow on the floor: strongest at the doors, fading into the room
  const k = document.createElement('canvas'); k.width = 256; k.height = 128; const g = k.getContext('2d');
  const lg = g.createLinearGradient(0, 0, 0, 128); lg.addColorStop(0, 'rgba(255,255,255,.95)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = lg; g.fillRect(0, 0, 256, 128);
  g.globalCompositeOperation = 'destination-in'; const vg = g.createLinearGradient(0, 0, 256, 0); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.18, 'rgba(0,0,0,1)'); vg.addColorStop(0.82, 'rgba(0,0,0,1)'); vg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = vg; g.fillRect(0, 0, 256, 128);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(door.w * 1.15, 1.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.0, 0.12, 0.06) }));
  pool.rotation.x = -Math.PI / 2; if (door.inward < 0) pool.rotation.z = Math.PI;   // the bright edge at the doors
  pool.position.set(door.x, door.y0 + 0.01, door.z + door.inward * 0.8); scene.add(pool);
  const light = new THREE.PointLight(0xff2a14, 1.2, 4.5, 1.6); light.position.set(door.x, door.y0 + 0.5, door.z + door.inward * 0.6); scene.add(light);
  G = { door, P, pos, geo, pool, light };
}
export function tick(dt) {
  if (!G) return;
  t += dt;
  const { door, P, pos, geo, pool, light } = G, open = Math.min(1, door.t || 0), tw = 0.82 + 0.18 * Math.sin(t * 2.3) * Math.sin(t * 0.9 + 1);
  pool.material.opacity = Math.min(1, (0.75 + 0.35 * open) * tw); pool.scale.y = 0.7 + 0.8 * open;
  pool.position.z = door.z + door.inward * (0.56 + 0.64 * open);
  light.intensity = (1.1 + 1.9 * open) * tw;
  for (let i = 0; i < P.length; i++) {
    const p = P[i]; p.life -= dt;
    if (p.life <= 0) {   // a new sparkle from the gap under the doors, or from the whole doorway when they stand open
      if (p.life > -0.01 || Math.random() < (open > 0.3 ? 0.9 : 0.3) * dt * 3) {
        p.life = 3 + Math.random() * 3; p.age = 0; p.x = door.x + (Math.random() - 0.5) * door.w * 0.9; p.z = door.z + door.inward * 0.05;
        p.y = door.y0 + (open > 0.3 ? 0.1 + Math.random() * door.h * 0.9 : 0.02 + Math.random() * 0.08);
        p.vz = door.inward * (0.16 + Math.random() * 0.24); p.vy = 0.04 + Math.random() * 0.1; p.ph = Math.random() * 6;
      } else { pos[i * 3 + 1] = -100; continue; }
    }
    p.age += dt; p.z += p.vz * dt; p.y += p.vy * dt; p.x += Math.sin(t * 1.3 + p.ph) * 0.08 * dt;
    const blink = Math.sin(p.age * 6 + p.ph) > -0.3 ? 1 : 0;
    pos[i * 3] = p.x; pos[i * 3 + 1] = blink ? p.y : -100; pos[i * 3 + 2] = p.z;
  }
  geo.attributes.position.needsUpdate = true;
}
