// 8 Dec: the green present on the marble table in the Think, Feel & Dream room, modelled in Blender (scripts/blender/matcha_a.py,
// st/rooms/Matcha_Gift.json, meshopt + gzip): a deep green box with embossed stars and a gold satin bow. Click it and the lid
// swings up: under it a green glass heart, "with love", that glows; inside, on dark silk, a matcha ceremony set of our own –
// a jade celadon bowl with a gold rim, a bamboo whisk and scoop, a whisk holder, a jade lacquer caddy and a linen cloth.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
import * as GiftBox from './giftbox.js';   // 8 Dec: after the first time, a different present inside each time

let teaSet = null, envMap = null, root = null, lid = null, heartM = null, glow = null, open = 0, want = 0, t = 0, ready = false;
const OPEN = -1.83, SEEN = 'stm-manor-gift-seen';
let firstOpen = true;   // the lid stands a little past upright, so the heart faces you

export function build({ scene, env, x, y, z, ry }) {
  envMap = env || null;
  root = new THREE.Group(); root.name = 'Matcha_Gift'; root.position.set(x, y, z); root.rotation.y = ry; scene.add(root);
  const S = (o) => new THREE.MeshStandardMaterial({ envMap: env || null, ...o });
  const M = {
    MG_Paper: S({ color: 0x0e4a24, roughness: 0.7, envMapIntensity: 0.35, emissive: 0x06200f }),
    MG_Star: S({ color: 0x1f7a3a, roughness: 0.3, metalness: 0.35, envMapIntensity: 0.9, emissive: 0x0a2e14 }),
    MG_Ribbon: S({ color: 0xe0b04a, roughness: 0.3, metalness: 0.75, envMapIntensity: 1.1, emissive: 0x3a2808 }),
    MG_Gold: S({ color: 0xe6bd5c, roughness: 0.22, metalness: 0.95, envMapIntensity: 1.2, emissive: 0x3a2808 }),
    MG_Lining: S({ color: 0xefe4c6, roughness: 0.8, envMapIntensity: 0.2, emissive: 0x5a523f }),
    MG_Silk: S({ color: 0x0a3a1c, roughness: 0.42, metalness: 0.15, envMapIntensity: 0.8, emissive: 0x04140a }),
    MG_Celadon: S({ color: 0x9fd0ac, roughness: 0.12, envMapIntensity: 1.0, emissive: 0x24382a }),
    MG_CeladonIn: S({ color: 0xcfe8d2, roughness: 0.15, envMapIntensity: 0.9, emissive: 0x38473a }),
    MG_Lacquer: S({ color: 0x0f6a44, roughness: 0.06, metalness: 0.2, envMapIntensity: 1.3, emissive: 0x062a1a }),
    MG_Bamboo: S({ color: 0xd9b678, roughness: 0.5, envMapIntensity: 0.4, emissive: 0x3d2f18 }),
    MG_BambooDark: S({ color: 0x9a7436, roughness: 0.55, envMapIntensity: 0.4, emissive: 0x2a1e0c }),
    MG_Thread: S({ color: 0x141210, roughness: 0.8, envMapIntensity: 0.2 }),
    MG_Linen: S({ color: 0xf3eee2, roughness: 0.9, envMapIntensity: 0.2, emissive: 0x5c5850 }),
    MG_Heart: S({ color: 0x0fa348, roughness: 0.03, metalness: 0.0, envMapIntensity: 1.6, transparent: true, opacity: 0.93, emissive: 0x14d05c, emissiveIntensity: 0.4 })
  };
  const TEXT = new THREE.MeshBasicMaterial({ color: 0x5a3c0a });   // "with love": dark antique gold, so it reads on the glowing glass
  heartM = M.MG_Heart;
  fetch('st/rooms/Matcha_Gift.json').then(r => r.json()).then(j => {
    const u8 = j.u8 || Uint8Array.from(atob(j.glb), ch => ch.charCodeAt(0));
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', g => {
      g.scene.traverse(o => { if (o.isMesh) { o.material = /^LidLining/.test(o.name) ? M.MG_Silk : /^WithLove/.test(o.name) ? TEXT : M[o.material.name] || M.MG_Gold; } });   /* dark silk under the lid, so the heart glows against it; the letters come without a material name */   /* the letters come without a name: gold */
      lid = g.scene.getObjectByName('Lid'); teaSet = g.scene.getObjectByName('Tea_Set'); root.add(g.scene); GiftBox.attach(root, envMap, 0.17); GiftBox.hide();
      glow = new THREE.PointLight(0x4dff9a, 0, 1.6, 1.5); glow.position.set(0, 0.5, 0.05); root.add(glow);
      ready = true;
    }, e => console.warn('matcha gift', e));
  }).catch(e => console.warn('matcha gift', e));
}
export function handleClick(ray) {
  if (!ready) return null;
  const h = ray.intersectObject(root, true)[0]; if (!h || h.distance > 6) return null;
  want = want ? 0 : 1;
  if (!want) return 'The lid closes';
  let seen = false; try { seen = localStorage.getItem(SEEN) === '1'; localStorage.setItem(SEEN, '1'); } catch (e) {}
  if (!seen && firstOpen) { firstOpen = false; if (teaSet) teaSet.visible = true; GiftBox.hide(); return 'With love: a matcha ceremony set · click again to close the lid'; }
  firstOpen = false; if (teaSet) teaSet.visible = false;   /* from then on: a different present each time it is opened */
  return 'With love: ' + GiftBox.choose() + ' · click again to close the lid';
}
export function tick(dt) {
  if (!ready) return; t += dt;
  if (open !== want) { open += Math.sign(want - open) * Math.min(Math.abs(want - open), dt / 1.3); const e = open * open * (3 - 2 * open); lid.rotation.x = OPEN * e; }
  const k = open * open, pulse = 0.85 + 0.15 * Math.sin(t * 2.1);
  heartM.emissiveIntensity = 0.4 + 1.3 * k * pulse; glow.intensity = 1.4 * k * pulse; GiftBox.tick(t);
}
export const state = () => ({ ready, open: +open.toFixed(2), inside: teaSet && teaSet.visible ? 'matcha' : GiftBox.current() });
export function testShow(k) { if (teaSet) teaSet.visible = false; want = 1; return GiftBox.choose(k); }   // for tests
