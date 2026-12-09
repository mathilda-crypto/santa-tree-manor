// 9 Dec: Mathilda's Snowy Tickle Plant (a mimosa in a snowy concrete planter with a brass "Tickle Plant" plaque) beside the
// garden path, between the 4th and 5th lantern from the house. Click it: the leaflets fold up in pairs and the fans drop, as
// a real mimosa does, and you jump back two metres. Model: her GLB, through Blender (scripts/blender/tickle_plant.py:
// the touching hand removed, snow and planter thinned, one clip) → st/garden/Tickle_Plant.json.
import * as THREE from 'three';
import * as Later from './later.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
export const AT = { x: -2.95, z: 22.5, ry: Math.PI / 2, s: 0.46 };   // the plaque faces the path
const P = { g: null, mixer: null, act: null, hit: null, busy: 0 };
export function build(scene) {
  const g = P.g = new THREE.Group(); g.name = 'Tickle_Plant'; g.position.set(AT.x, 0, AT.z); g.rotation.y = AT.ry; g.scale.setScalar(AT.s); scene.add(g);
  P.hit = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.9, 2.6, 12), new THREE.MeshBasicMaterial({ visible: false })); P.hit.position.y = 1.3; g.add(P.hit);
  Later.ready().then(() => fetch('st/garden/Tickle_Plant.json')).then(r => r.json()).then(j => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(j.u8.buffer, '', gl => {
    gl.scene.traverse(o => { if (o.isMesh && o.material) { const m = o.material; m.vertexColors = true; m.side = THREE.DoubleSide; if (m.metalness > 0.5) m.metalness = 0.35;   // the brass plaque, without an environment map
      m.emissive = new THREE.Color(0x1c1e22); } });
    g.add(gl.scene); const clip = gl.animations[0];
    if (clip) { P.mixer = new THREE.AnimationMixer(gl.scene); P.act = P.mixer.clipAction(clip); P.act.setLoop(THREE.LoopOnce, 1); P.act.clampWhenFinished = false; P.dur = clip.duration; }
  })).catch(() => {});
  return { x: AT.x, z: AT.z, r: 0.5 };
}
// a click: the plant folds up and drops, and returns the place to jump back to
export function click(ray, player) {
  if (!P.hit) return null; const h = ray.intersectObject(P.hit, false)[0]; if (!h || h.distance > 7) return null;
  if (P.act && P.busy <= 0) { P.act.reset(); P.act.play(); P.busy = P.dur || 4; }
  const dx = player.x - AT.x, dz = player.z - AT.z, L = Math.hypot(dx, dz) || 1;
  return { x: player.x + dx / L * 4, z: player.z + dz / L * 4,   /* 9 Dec: four metres, a real jump */ text: 'Tickle! The leaves fold up and drop · and you jump back' };
}
export function tick(dt) { if (P.mixer && P.busy > 0) { P.mixer.update(dt); P.busy -= dt; } }
