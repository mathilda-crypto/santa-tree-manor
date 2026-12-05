// The stair carpet (5 Dec): a deep red velvet runner over every step of both staircases, covering the whole tread,
// the riser and a rounded nosing, instead of the separate red pads that were baked into the hall.
// The staircase shape is the hall's own: 22 steps, 3.6 m up, curving in towards the hall at the bottom.
import * as THREE from 'three';

const STEPS = 22, RISE = 3.6 / STEPS, S0 = -1.38, S1 = 2.92, TREAD = (S1 - S0) / STEPS, RIGHT = 9.25;
const half = t => 1.15 + 0.48 * (1 - t) ** 2.65;
const cx = t => RIGHT - 0.045 - half(t);
const zOf = s => -3.25 - s;                    // the stairs climb towards the back of the hall

function velvetTexture(base = '#7c1420', hi = '255,120,120', lo = '40,0,5') {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) { const v = Math.random(); g.fillStyle = v > 0.5 ? `rgba(${hi},${0.03 + Math.random() * 0.05})` : `rgba(${lo},${0.05 + Math.random() * 0.08})`; g.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 3 + Math.random() * 6); }
  // a thin gold border near each edge, as on a real stair runner
  for (const x of [10, 246]) { g.fillStyle = '#c9a05a'; g.fillRect(x - 2, 0, 4, 256); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + (x < 128 ? 3 : -5), 0, 2, 256); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

// 5 Dec: the carpets can be switched in the remote: off, red or turquoise, for the hall stairs and the cellar stairs
const KEY = 'stm-manor-carpets', DEF = { hall: 'red', cellar: 'turquoise' };
const runners = {};
let choice = (() => { try { return Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return { ...DEF }; } })();
export const COLOURS = [{ key: 'red', name: 'Red velvet' }, { key: 'turquoise', name: 'Turquoise velvet' }, { key: 'blue', name: 'Helipad blue velvet' }];
export const STAIRS = [{ key: 'hall', name: 'Hall stairs' }, { key: 'cellar', name: 'Cellar stairs' }];
function mats(env, side) {
  const r = velvetTexture(), t = velvetTexture('#0b5a63', '120,255,240', '0,25,30'), b = velvetTexture('#0a0ad8', '140,150,255', '0,0,40');
  for (const x of [r, t, b]) x.repeat.set(1, 1 / 0.35);
  return {
    red: new THREE.MeshPhysicalMaterial({ map: r, color: 0xffffff, roughness: 0.88, metalness: 0, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color(1.0, 0.45, 0.45), envMap: env, envMapIntensity: 0.35, emissive: 0x1a0204, side }),
    blue: new THREE.MeshPhysicalMaterial({ map: b, color: 0xffffff, roughness: 0.88, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color(0.5, 0.55, 1.0), envMap: env, envMapIntensity: 0.3, emissive: 0x02021e, side }),   // 5 Dec: the helipad's blue
    turquoise: new THREE.MeshPhysicalMaterial({ map: t, color: 0xffffff, roughness: 0.9, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color(0.45, 1.0, 0.95), envMap: env, envMapIntensity: 0.3, emissive: 0x021a1c, side }),
  };
}
function apply(k) { const r = runners[k]; if (!r) return; const v = choice[k]; r.mesh.visible = v !== 'off'; if (r.mats[v]) r.mesh.material = r.mats[v]; }
export function get(k) { return choice[k]; }
export function set(k, v) { choice[k] = v; try { localStorage.setItem(KEY, JSON.stringify(choice)); } catch (e) {} apply(k); }

export function hallReady({ scene, meshes, env }) {
  // 1. take the old red pads out of the baked hall (flat red triangles on the treads)
  const red = meshes.find(m => m.userData.matName === 'Santa_Red_Lacquer');
  if (red && red.geometry.index) {
    red.updateWorldMatrix(true, false);
    const g = red.geometry, pos = g.attributes.position, idx = g.index.array, keep = [];
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
    for (let i = 0; i < idx.length; i += 3) {
      a.fromBufferAttribute(pos, idx[i]).applyMatrix4(red.matrixWorld); b.fromBufferAttribute(pos, idx[i + 1]).applyMatrix4(red.matrixWorld); c.fromBufferAttribute(pos, idx[i + 2]).applyMatrix4(red.matrixWorld);
      n.crossVectors(e1.subVectors(b, a), e2.subVectors(c, a)).normalize();
      const m = a.clone().add(b).add(c).multiplyScalar(1 / 3);
      const onStairs = Math.abs(m.x) > 6.4 && m.z < -1.6 && m.z > -6.4 && m.y > 0.05 && m.y < 3.75;
      if (!(onStairs && Math.abs(n.y) > 0.9)) keep.push(idx[i], idx[i + 1], idx[i + 2]);
    }
    g.setIndex(keep);
  }
  // 2. the velvet runner: tread, riser and nosing for every step, on both sides
  const tex = velvetTexture();
  const mat = new THREE.MeshPhysicalMaterial({ map: tex, color: 0xffffff, roughness: 0.88, metalness: 0, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color(1.0, 0.45, 0.45), envMap: env, envMapIntensity: 0.35, emissive: 0x1a0204 });
  const pos = [], uv = [], ind = [];
  const quad = (p0, p1, p2, p3, v0, v1) => {
    const k = pos.length / 3; pos.push(...p0, ...p1, ...p2, ...p3); uv.push(0, v0, 1, v0, 1, v1, 0, v1); ind.push(k, k + 1, k + 2, k, k + 2, k + 3);
  };
  for (const sg of [-1, 1]) {
    let v = 0;
    for (let i = 0; i < STEPS; i++) {
      const t = (i + 0.5) / STEPS, x = sg * cx(t), w = half(t) * 2 - 0.75;     // 5 Dec: a runner, with a good band of white step free on each side
      const zc = zOf(S0 + (i + 0.5) * TREAD), zf = zc + TREAD / 2 + 0.056, zb = zc - TREAD / 2 + 0.056, y = RISE * (i + 1) + 0.014, yl = RISE * i + 0.014;   // wrapped over the white step edge
      const xl = x - w / 2, xr = x + w / 2, r = 0.03;
      // riser (facing the hall), then the rounded nosing, then the tread
      quad([xl, yl, zf], [xr, yl, zf], [xr, y - r, zf], [xl, y - r, zf], v, v + RISE); v += RISE;
      for (let k = 0; k < 4; k++) {
        const a0 = k / 4 * Math.PI / 2, a1 = (k + 1) / 4 * Math.PI / 2;
        const p = a => [zf - r + r * Math.cos(a), y - r + r * Math.sin(a)];
        const [z0, y0] = p(a0), [z1, y1] = p(a1);
        quad([xl, y0, z0], [xr, y0, z0], [xr, y1, z1], [xl, y1, z1], v, v + 0.01); v += 0.01;
      }
      quad([xl, y, zf - r], [xr, y, zf - r], [xr, y, zb], [xl, y, zb], v, v + TREAD); v += TREAD;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ind);
  geo.computeVertexNormals();
  tex.repeat.set(1, 1 / 0.35);
  const runner = new THREE.Mesh(geo, mat); runner.name = 'Stair_Runner'; scene.add(runner);
  runners.hall = { mesh: runner, mats: mats(env, THREE.FrontSide) }; apply('hall');
  return runner;
}

// 5 Dec: a deep turquoise velvet runner down both cellar stairs (16 steps from the hall floor down to the aquarium passage)
export function cellarReady({ scene, env }) {
  const C = { n: 16, z0: -6.65, run: 0.2245, top: -0.165, rise: 0.17, x: 7.9, w: 1.12 };   // 5 Dec: narrower, the step edges free
  const tex = velvetTexture('#0b5a63', '120,255,240', '0,25,30');
  tex.repeat.set(1, 1 / 0.35);
  const mat = new THREE.MeshPhysicalMaterial({ map: tex, color: 0xffffff, roughness: 0.9, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color(0.45, 1.0, 0.95), envMap: env, envMapIntensity: 0.3, emissive: 0x021a1c, side: THREE.DoubleSide });
  const pos = [], uv = [], ind = [];
  const quad = (p0, p1, p2, p3, v0, v1) => { const k = pos.length / 3; pos.push(...p0, ...p1, ...p2, ...p3); uv.push(0, v0, 1, v0, 1, v1, 0, v1); ind.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  for (const sg of [-1, 1]) {
    const xl = sg * C.x - C.w / 2, xr = sg * C.x + C.w / 2; let v = 0, prevY = 0.012;
    const r = 0.03, e = 0.012;
    quad([xl, prevY, C.z0 - 0.25], [xr, prevY, C.z0 - 0.25], [xr, prevY, C.z0 + e - r], [xl, prevY, C.z0 + e - r], v, v + 0.22); v += 0.22;   // over the hall floor edge
    for (let i = 0; i < C.n; i++) {
      const zb = C.z0 + i * C.run + e, y = C.top - i * C.rise + e;
      for (let k = 0; k < 4; k++) {        // the rounded nosing over the edge above
        const p = a => [zb - r + r * Math.cos(a), prevY - r + r * Math.sin(a)];
        const [z0, y0] = p(Math.PI / 2 * (1 - k / 4)), [z1, y1] = p(Math.PI / 2 * (1 - (k + 1) / 4));
        quad([xl, y0, z0], [xr, y0, z0], [xr, y1, z1], [xl, y1, z1], v, v + 0.01); v += 0.01;
      }
      quad([xl, prevY - r, zb], [xr, prevY - r, zb], [xr, y, zb], [xl, y, zb], v, v + C.rise); v += C.rise;          // riser
      const zn = i < C.n - 1 ? zb + C.run - r : zb + C.run + 0.25;                                                     // tread (the last runs on a little)
      quad([xl, y, zb], [xr, y, zb], [xr, y, zn], [xl, y, zn], v, v + C.run); v += C.run;
      prevY = y;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ind);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat); m.name = 'Cellar_Runner'; scene.add(m);
  runners.cellar = { mesh: m, mats: mats(env, THREE.DoubleSide) }; apply('cellar'); return m;
}
