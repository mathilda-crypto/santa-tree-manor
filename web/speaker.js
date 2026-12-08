// 8 Dec: the white design speaker in the Christmas salon, modelled in Blender (scripts/blender/speaker_a.py → st/rooms/
// Salon_Speaker.json, meshopt + gzip): a pearl-white orb on a slim brass tripod, a soft grille in a gold ring with a ring
// of light, and a gold-rimmed dome in the middle. Press and drag the speaker to move it anywhere in the salon (it stays
// where you leave it, on this device); click the dome in the middle to turn the music on or off – the ring of light
// breathes while the music plays. Beside the window stands the bulb with Sweden's most played songs (roomfacts.js).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
import * as Music from './music.js';

export const AT = { x: 13.2, z: 5.3 }, BULB_AT = { x: 12.45, z: 5.3 };
const KEY = 'stm-manor-speaker', ROOM = { x0: 9.9, x1: 18.0, z0: -1.6, z1: 5.45 };
let root = null, glowM = null, capM = null, light = null, hits = [], capHits = [], ob = null, ready = false, grabbed = null, t = 0;
let pos = { x: AT.x, z: AT.z, ry: Math.PI + 0.35 };
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && isFinite(s.x) && isFinite(s.z)) pos = { ...pos, ...s }; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(pos)); } catch (e) {} };

function grilleTex() {   // a fine round-hole grille, mapped flat across the front (the model comes without texture coordinates)
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#ecebe5'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#b8b4aa';
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { g.beginPath(); g.arc(x * 8 + (y % 2 ? 4 : 0) + 2, y * 8 + 4, 1.9, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function build({ scene, env, obstacles }) {
  root = new THREE.Group(); root.name = 'Salon_Speaker'; scene.add(root);
  const S = o => new THREE.MeshStandardMaterial({ envMap: env || null, ...o });
  glowM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.45, 0.7), toneMapped: false });
  capM = new THREE.MeshPhysicalMaterial({ color: 0xfbfaf6, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08, envMap: env || null, envMapIntensity: 0.9, emissive: 0xffe2a8, emissiveIntensity: 0.15 });
  const M = {
    SP_White: new THREE.MeshPhysicalMaterial({ color: 0xf5f3ee, roughness: 0.2, clearcoat: 0.9, clearcoatRoughness: 0.12, envMap: env || null, envMapIntensity: 0.75, emissive: 0x4a4944 }),
    SP_Inner: S({ color: 0xd9d6cf, roughness: 0.55, envMapIntensity: 0.3, emissive: 0x3a3833 }),
    SP_Grille: S({ map: grilleTex(), roughness: 0.85, envMapIntensity: 0.2, emissive: 0x5a5852 }),
    SP_Gold: S({ color: 0xe0b45a, roughness: 0.22, metalness: 0.95, envMapIntensity: 1.2, emissive: 0x3a2808 }),
    SP_Glow: glowM, SP_Cap: capM,
    SP_Dark: S({ color: 0x121212, roughness: 0.7, envMapIntensity: 0.1 })
  };
  for (const m of Object.values(M)) m.side = THREE.DoubleSide;   /* the turned surfaces are open shells: seen (and clicked) from both sides */
  ob = { level: 0 }; if (obstacles) obstacles.push(ob); place();
  fetch('st/rooms/Salon_Speaker.json').then(r => r.json()).then(j => {
    const u8 = j.u8 || Uint8Array.from(atob(j.glb), ch => ch.charCodeAt(0));
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', g => {
      g.scene.traverse(o => { if (!o.isMesh) return; o.material = M[o.material.name] || M.SP_White; hits.push(o); if (/^Cap/.test(o.name)) capHits.push(o);
        if (/^Grille/.test(o.name)) { const p = o.geometry.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[2 * i] = 0.5 + p.getX(i) / 0.56; uv[2 * i + 1] = 0.5 + p.getY(i) / 0.56; } o.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); } });
      root.add(g.scene);
      light = new THREE.PointLight(0xffd9a0, 0.5, 2.4, 1.8); light.position.set(0, 1.02, 0.55); root.add(light);
      ready = true;
    }, e => console.warn('speaker', e));
  }).catch(e => console.warn('speaker', e));
}
function place() { if (!root) return; root.position.set(pos.x, 0, pos.z); root.rotation.y = pos.ry; Object.assign(ob, { x0: pos.x - 0.3, x1: pos.x + 0.3, z0: pos.z - 0.3, z1: pos.z + 0.3 }); }
// ---- press on the speaker: a drag moves it about the salon, a click on the dome turns the music on or off
const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
export function grab(ray, level) {
  if (!ready || level !== 0) return false;
  const h = ray.intersectObjects(hits, false)[0]; if (!h || h.distance > 8) return false;
  grabbed = { cap: capHits.includes(h.object), moved: false, dx: 0, dz: 0, sx: 0, sz: 0 };
  if (ray.ray.intersectPlane(plane, hit)) { grabbed.dx = pos.x - hit.x; grabbed.dz = pos.z - hit.z; grabbed.sx = hit.x; grabbed.sz = hit.z; }
  return true;
}
export function move(ray) {
  if (!grabbed || !ray.ray.intersectPlane(plane, hit)) return;
  if (!grabbed.moved && Math.hypot(hit.x - grabbed.sx, hit.z - grabbed.sz) < 0.08) return;   // a small wobble is still a click
  grabbed.moved = true;
  pos.x = Math.max(ROOM.x0, Math.min(ROOM.x1, hit.x + grabbed.dx)); pos.z = Math.max(ROOM.z0, Math.min(ROOM.z1, hit.z + grabbed.dz)); place();
}
export function drop(camera) {
  if (!grabbed) return null; const g = grabbed; grabbed = null;
  if (g.moved) { if (camera) { pos.ry = Math.atan2(camera.position.x - pos.x, camera.position.z - pos.z); place(); } save(); return 'The speaker stands here now · it turns to face you'; }
  if (g.cap) { const on = !Music.isOn(); Music.setOn(on); return on ? 'The music is on ♪' : 'The music is off'; }
  return 'Drag the speaker to move it · click the dome in the middle to turn the music on or off';
}
export const dragging = () => !!grabbed;
export const state = () => ({ ...pos, ready, music: Music.isOn() });
export function testMove(x, z) { pos.x = x; pos.z = z; place(); save(); }
export function hint(out) { if (ready) out.push({ key: 'speaker', text: 'Click the middle for music · drag to move', x: pos.x, y: 1.55, z: pos.z, range: 3.5 }); }
export function tick(dt) {
  if (!ready) return; t += typeof dt === 'number' && dt < 1 ? dt : 0.016; const on = Music.isOn();
  const b = on ? 0.5 + 0.5 * Math.sin(t * 5.2) * Math.sin(t * 1.3 + 1) : 0;
  glowM.color.setRGB(...(on ? [1.2 + 0.9 * b, 0.95 + 0.7 * b, 0.45 + 0.4 * b] : [0.35, 0.32, 0.28]));
  capM.emissiveIntensity = on ? 0.18 + 0.2 * b : 0.02; if (light) light.intensity = on ? 0.4 + 0.4 * b : 0.08;
}
