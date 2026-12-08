// The Think, Feel & Dream room (5 Dec), after Mathilda's picture: upstairs on the right, the front room through the door
// off the balcony. Two deep green velvet sofas face each other across a white marble table on a brass frame; on it a big
// lime gift with a green satin bow and red roses in a round glass vase. Lit cream shelves full of wrapped gifts, a lit niche
// between the two windows, a walnut desk with a brass lamp and a green leather chair, a mahogany glass vitrine, a brass
// chandelier with pleated shades, spruce garlands and candles in hurricane glasses on the sills (furniture made in Blender:
// st/tfd/TFD_Set.json, scripts/tfd_a.py). Green bubbles drift out from under its door into the hall.
import * as THREE from 'three';
import { obstacles } from './siderooms.js';
import * as Lights from './lights.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
import * as Matcha from './matcha.js';
import * as Books from './bookcases.js';
import * as Feathers from './feathers.js';   // 8 Dec: white feathers with "A dream" sailing down

export const ROOM = { x0: 10.9, x1: 18.5, z0: -2.0, z1: 5.8, y0: 3.6, h: 3.7 };
const C = { x: 14.0, z: 1.9 };   // the middle of the sitting group
let built = false, t = 0, bub = null;

// ---------------------------------------------------------------- the green bubbles under the door
function bubbleTex() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d');
  const gr = q.createRadialGradient(32, 32, 14, 32, 32, 30); gr.addColorStop(0, 'rgba(120,255,150,0.05)'); gr.addColorStop(0.75, 'rgba(120,255,150,0.25)'); gr.addColorStop(0.92, 'rgba(190,255,200,0.95)'); gr.addColorStop(1, 'rgba(190,255,200,0)');
  q.fillStyle = gr; q.beginPath(); q.arc(32, 32, 30, 0, 7); q.fill();
  q.fillStyle = 'rgba(255,255,255,.9)'; q.beginPath(); q.ellipse(23, 21, 6, 3.5, -0.7, 0, 7); q.fill();   // the shine
  return new THREE.CanvasTexture(c);
}
function buildBubbles(scene, door) {
  const dir = -Math.sign(door.x);   // out of the room, into the hall
  const N = 70, pos = new Float32Array(N * 3), size = new Float32Array(N), P = [];
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { map: { value: bubbleTex() }, scale: { value: 700 } },
    vertexShader: 'attribute float size; varying float vS; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * 700.0 / -mv.z; vS = size; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform sampler2D map; void main(){ vec4 c = texture2D(map, gl_PointCoord); if (c.a < 0.02) discard; gl_FragColor = vec4(c.rgb * 1.15, c.a); }',
    transparent: true, depthWrite: false
  });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; scene.add(pts);
  for (let i = 0; i < N; i++) P.push({ life: -Math.random() * 5 });
  // a soft green pool of light on the floor in front of the door
  const k = document.createElement('canvas'); k.width = 128; k.height = 256; const g = k.getContext('2d');
  const lg = g.createLinearGradient(0, 0, 128, 0); lg.addColorStop(0, 'rgba(110,255,140,.85)'); lg.addColorStop(1, 'rgba(110,255,140,0)'); g.fillStyle = lg; g.fillRect(0, 0, 128, 256);
  g.globalCompositeOperation = 'destination-in'; const vg = g.createLinearGradient(0, 0, 0, 256); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.2, 'rgba(0,0,0,1)'); vg.addColorStop(0.8, 'rgba(0,0,0,1)'); vg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = vg; g.fillRect(0, 0, 128, 256);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(0.5, 1.0, 0.6) }));
  pool.rotation.x = -Math.PI / 2; if (dir < 0) pool.rotation.z = Math.PI; scene.add(pool);
  const light = new THREE.PointLight(0x6dff8f, 1, 4.5, 1.5); light.position.set(door.x + dir * 0.5, door.y0 + 0.5, door.z); scene.add(light);
  bub = { door, dir, P, pos, size, geo, pool, light };
}
function tickBubbles(dt) {
  if (!bub) return;
  const { door, dir, P, pos, size, geo, pool, light } = bub, open = door.open, tw = 0.85 + 0.15 * Math.sin(t * 2.1);
  pool.material.opacity = (0.5 + 0.5 * open) * tw; pool.scale.x = 0.6 + 1.2 * open; pool.position.set(door.x + dir * (0.3 + 0.6 * open), door.y0 + 0.008, door.z);
  light.intensity = (0.8 + 1.4 * open) * tw;
  for (let i = 0; i < P.length; i++) {
    const p = P[i]; p.life -= dt;
    if (p.life <= 0) {   // a new bubble: from the gap under the shut door, from the whole doorway when it is open
      if (p.life > -0.01 || Math.random() < (open > 0.3 ? 1.2 : 0.4) * dt * 3) {
        p.life = 3.5 + Math.random() * 3.5; p.age = 0; p.x = door.x - dir * 0.02; p.z = door.z + (Math.random() - 0.5) * door.w * 0.9;
        p.y = door.y0 + (open > 0.3 ? 0.05 + Math.random() * door.h * 0.7 : 0.03 + Math.random() * 0.04);
        p.vx = dir * (0.15 + Math.random() * 0.25); p.vy = 0.08 + Math.random() * 0.14; p.ph = Math.random() * 6; p.s = 0.03 + Math.random() * 0.06;
      } else { pos[i * 3 + 1] = -100; size[i] = 0; continue; }
    }
    p.age += dt; p.x += p.vx * dt; p.vx *= 1 - 0.25 * dt; p.y += p.vy * dt; p.z += Math.sin(t * 1.4 + p.ph) * 0.1 * dt;
    const grow = Math.min(1, p.age / 0.8), pop = p.life < 0.25 ? 1 + (0.25 - p.life) * 3 : 1;   // they swell, and pop at the end
    pos[i * 3] = p.x + Math.sin(p.age * 2 + p.ph) * 0.03; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z; size[i] = p.s * grow * pop * (p.life < 0.08 ? 0 : 1);
  }
  geo.attributes.position.needsUpdate = true; geo.attributes.size.needsUpdate = true;
}

// ---------------------------------------------------------------- the room
function rugTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384; const g = c.getContext('2d');
  g.fillStyle = '#a8a69c'; g.fillRect(0, 0, 512, 384);
  let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) { g.fillStyle = r() > 0.5 ? `rgba(225,222,210,${0.1 + r() * 0.2})` : `rgba(110,108,100,${0.08 + r() * 0.12})`; g.beginPath(); g.ellipse(r() * 512, r() * 384, 8 + r() * 40, 4 + r() * 20, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(235,232,222,.6)'; g.lineWidth = 6; g.strokeRect(14, 14, 484, 356); g.lineWidth = 2; g.strokeRect(26, 26, 460, 332);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
export function build({ scene, env, door }) {
  Feathers.build(scene, ROOM, (x, z) => obstacles.some(o => o.level === 1 && x > o.x0 - 0.35 && x < o.x1 + 0.35 && z > o.z0 - 0.35 && z < o.z1 + 0.35));
  if (door) buildBubbles(scene, door);
  const g = new THREE.Group(); g.name = 'TFD_Room'; scene.add(g);
  const y0 = ROOM.y0;
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3.6), new THREE.MeshLambertMaterial({ map: rugTex(), emissive: 0x3a3934 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(C.x, y0 + 0.012, C.z); g.add(rug);
  // light: the chandelier, and the warm glow of the shelves
  const main = new THREE.PointLight(0xffd9a0, 3.2, 12, 1.3); main.position.set(C.x, y0 + 2.6, C.z); g.add(main);
  const shelfL = new THREE.PointLight(0xffc780, 1.4, 5, 1.6); shelfL.position.set(12.1, y0 + 1.4, -1.2); g.add(shelfL);
  const nicheL = new THREE.PointLight(0xffc780, 1.0, 4, 1.6); nicheL.position.set(17.6, y0 + 1.6, C.z); g.add(nicheL);
  const glows = [];
  fetch('st/tfd/TFD_Set.json').then(r => r.json()).then(j => new Promise((ok, no) => {
    const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();   /* j.u8: a packed model, already unpacked (index.html) */
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', gl => ok(gl.scene), no);
  })).then(set => {
    const mats = {}, L = (c, k) => new THREE.MeshLambertMaterial({ color: c, emissive: c.clone().multiplyScalar(k) });
    const own = m => {
      const n = (m.name || '').replace(/^TFD_/, ''); if (mats[n]) return mats[n];
      const c = m.color.clone(); let out;
      if (n === 'Glass' || n === 'Water') out = new THREE.MeshStandardMaterial({ color: 0xeef6f4, roughness: 0.04, transparent: true, opacity: n === 'Water' ? 0.25 : 0.28, envMap: env || null, depthWrite: false });
      else if (n === 'Brass' || n === 'Gold') out = new THREE.MeshStandardMaterial({ color: 0xd9b067, metalness: 0.85, roughness: 0.28, envMap: env || null, emissive: 0x4a3410 });
      else if (n === 'Glow') { out = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.75, 1.15) }); glows.push(out); }
      else if (n === 'Flame') out = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.7, 0.8) });
      else if (n === 'Shade') { out = new THREE.MeshLambertMaterial({ color: 0xfff3dc, emissive: 0xf2c88a, side: THREE.DoubleSide }); glows.push(out); }
      else if (n === 'Velvet') out = new THREE.MeshStandardMaterial({ color: 0x1f3d18, roughness: 0.95, emissive: 0x0b1608 });   /* 7 Dec: no sheen on a standard material (it only warned) */
      else if (n === 'Marble') out = L(new THREE.Color(0xf4f2ee), 0.62);
      else if (n === 'Rose' || n === 'Berry') out = L(new THREE.Color(0x9a0a10), 0.45);
      else if (n === 'Lime') out = L(new THREE.Color(0x8fb52a), 0.5);
      else if (n === 'Satin') out = new THREE.MeshStandardMaterial({ color: 0x14602a, roughness: 0.3, metalness: 0.15, emissive: 0x062610, envMap: env || null });
      else out = L(c, /Cream|White|Pillow|Shade/.test(n) ? 0.6 : 0.4);
      return (mats[n] = out);
    };
    const put = (name, x, z, ry = 0, y = y0, sc = 1) => { const src = set.getObjectByName(name); if (!src) return null; const o = src.clone(true); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(sc); o.traverse(m => { if (m.isMesh) m.material = own(m.material); }); g.add(o); return o; };
    const block = (x0, x1, z0, z1) => obstacles.push({ x0, x1, z0, z1, level: 1 });
    // the sitting group: sofas facing each other across the marble table
    /* 8 Dec: the sofas stand 40 cm further from the table, so you can walk between sofa and table */
    const sofaA = put('TFD_Sofa', C.x, C.z - 1.85, 0); block(C.x - 1.15, C.x + 1.15, C.z - 2.35, C.z - 1.37);
    const sofaB = put('TFD_Sofa', C.x, C.z + 1.85, Math.PI); block(C.x - 1.15, C.x + 1.15, C.z + 1.37, C.z + 2.35);
    put('TFD_Table', C.x, C.z); block(C.x - 0.75, C.x + 0.75, C.z - 0.48, C.z + 0.48);
    Matcha.build({ scene, env, x: C.x - 0.36, y: y0 + 0.47, z: C.z, ry: -Math.PI / 2 + 0.1 });   /* 8 Dec: the new present (matcha.js) in place of the lime box; its front towards the doorway */
    /* 8 Dec: the roses are replaced by a flower place like the balcony's (flowers.js): click it to choose the flowers */
    // the lit niche between the windows, the desk by the window, the vitrine in the corner, the shelves by the doorway
    // 8 Dec: the niche, the vitrine and the built-in shelves are now three white bookcases of the hall's make (bookcases.js), all the
    // same height, with the same presents in them as before (their colours kept), set out on the four shelves
    const fill = (name, pl, re, perShelf) => {
      const bc = Books.extra(scene, env, { ...pl, y: y0 }), src = set.getObjectByName(name); if (!src) return;
      const items = src.children.filter(o => re.test(o.name)).slice(0, perShelf * 4);
      items.forEach((it, n) => { const o = it.clone(true); o.traverse(m => { if (m.isMesh) m.material = own(m.material); });
        const row = Math.floor(n / perShelf), col = n % perShelf, k = Math.min(1, (Books.INNER_W - 0.2) / perShelf / 0.3);
        /* the pieces keep their own scale and offset (the packed models carry these on the node), so each is wrapped and set down by its bounding box */
        const w = new THREE.Group(); o.rotation.set(0, 0, 0); o.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(o);
        o.position.x -= (bb.min.x + bb.max.x) / 2; o.position.y -= bb.min.y; o.position.z -= (bb.min.z + bb.max.z) / 2; w.add(o);
        w.position.set((col - (perShelf - 1) / 2) * (Books.INNER_W - 0.16) / perShelf, Books.SHELF_Y[row] - 205.5 * 1.6 / 248, 0.02); w.scale.setScalar(k); bc.add(w); });
    };
    fill('TFD_Niche', { x: ROOM.x1 - 0.03, z: C.z, r: -Math.PI / 2 }, /^(NGift|NVase)/, 3); block(ROOM.x1 - 0.55, ROOM.x1, C.z - 0.85, C.z + 0.85);
    put('TFD_Desk', 16.95, -0.15, -Math.PI / 2); put('TFD_Chair', 17.65, -0.15, -Math.PI / 2); block(16.55, 18.0, -0.85, 0.55);
    fill('TFD_Vitrine', { x: ROOM.x0 + 0.03, z: VIT_Z, r: Math.PI / 2 }, /^(VBox|Candle)/, 3); block(ROOM.x0, ROOM.x0 + 0.55, VIT_Z - 0.85, VIT_Z + 0.85);   /* 8 Dec: moved from the corner to the empty wall by the door (Mathilda) */
    fill('TFD_Shelves', { x: 12.1, z: ROOM.z0 + 0.03, r: 0 }, /^(SGift(?!Top)|SJar)/, 4); block(11.25, 12.95, ROOM.z0, ROOM.z0 + 0.55);
    // garlands on top of the three bookcases, the chandelier, candles on the sills
    put('TFD_Garland', 12.1, ROOM.z0 + 0.28, 0, y0 + 2.64, 0.5);
    put('TFD_Garland', ROOM.x1 - 0.28, C.z, Math.PI / 2, y0 + 2.64, 0.5);
    put('TFD_Garland', ROOM.x0 + 0.28, VIT_Z, -Math.PI / 2, y0 + 2.64, 0.5);
    [sofaA, sofaB].forEach(sf => sf && pillows(g, sf, env));   // 8 Dec: the cushions can be moved about, and a green velvet heart on each sofa
    put('TFD_Chandelier', C.x, C.z, 0, y0 + ROOM.h);
    for (const x of [11.3, 14.0, 16.7]) put('TFD_Hurricane', x, ROOM.z1 - 0.1, 0, y0 + 0.78);
    for (const z of [-0.05, 3.85]) put('TFD_Hurricane', ROOM.x1 - 0.1, z, 0, y0 + 0.78);
  }).catch(e => console.warn('TFD set', e));
  let on = true;
  Lights.register({ id: 'tfdLights', name: 'the chandelier in the Think, Feel & Dream room', scene: 'boutique', meshes: Lights.hits(g, [[C.x, y0 + ROOM.h - 0.75, C.z, 0.8]]),
    set: v => { on = v; main.intensity = v ? 3.2 : 0.4; for (const m of glows) { if (m.isMeshBasicMaterial) m.color.setRGB(...(v ? [2.2, 1.75, 1.15] : [0.5, 0.45, 0.38])); else m.emissive.set(v ? 0xf2c88a : 0x3a3228); } } });
  built = true;
  return g;
}
// ---- 8 Dec: the sofa cushions can be picked up and moved along the sofa (press and drag), and each sofa has a big heart
// cushion in dark green velvet (Mathilda). A cushion stays on its own sofa: it slides along the seat and down into it.
const VIT_Z = 4.2, PIL = [], plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), _h = new THREE.Vector3();
let pilGrab = null, velvet = null;
function heartGeo() {   // a classic heart: two round lobes, a deep dip between them and a clear point at the bottom
  const sh = new THREE.Shape(), k = 0.025, P = (x, y) => [(x - 5) * k, (9.5 - y) * k];
  const m = (x, y) => sh.moveTo(...P(x, y)), b = (a, c, d, e, f, g) => sh.bezierCurveTo(...P(a, c), ...P(d, e), ...P(f, g));
  m(5, 5); b(5, 5, 4, 0, 0, 0); b(-6, 0, -6, 7, -6, 7); b(-6, 11, -3, 15.4, 5, 19); b(12, 15.4, 16, 11, 16, 7); b(16, 7, 16, 0, 10, 0); b(7, 0, 5, 5, 5, 5);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.045, bevelSize: 0.03, bevelSegments: 6, curveSegments: 36 }); g.center(); return g;
}
function pillows(g, sofa, env) {
  sofa.updateMatrixWorld(true);
  const cush = []; sofa.traverse(o => { if (o.isMesh && /^Cushion/.test(o.name)) cush.push(o); });
  const along = new THREE.Vector3(1, 0, 0).applyQuaternion(sofa.quaternion), depth = new THREE.Vector3(0, 0, 1).applyQuaternion(sofa.quaternion);
  const add = (obj, base) => { obj.traverse(m => { if (m.isMesh) m.userData.pillow = PIL.length; }); PIL.push({ obj, base: base.clone(), y0: obj.position.y, b0: base.clone().sub(sofa.position).dot(depth), sofa: sofa.position.clone(), along, depth }); };
  cush.forEach(c => { const wp = new THREE.Vector3(), wq = new THREE.Quaternion(), ws = new THREE.Vector3(); c.matrixWorld.decompose(wp, wq, ws); g.attach(c); add(c, wp); });   // lifted out of the sofa, so each can move on its own
  if (!cush.length) return;
  velvet = velvet || new THREE.MeshPhysicalMaterial({ color: 0x05200f, roughness: 0.88, sheen: 1, sheenColor: new THREE.Color(0x2c6a42), sheenRoughness: 0.4, envMap: env || null, envMapIntensity: 0.3, emissive: 0x010804 });   /* darker velvet */
  const h = new THREE.Mesh(heartGeo(), velvet), c0 = cush[0], mid = new THREE.Vector3();
  cush.forEach(c => mid.add(c.position)); mid.divideScalar(cush.length);
  h.position.copy(sofa.position).setY(mid.y + 0.06).addScaledVector(depth, depth.dot(new THREE.Vector3().subVectors(mid, sofa.position)) - 0.02);
  h.quaternion.copy(sofa.quaternion); h.rotateX(-0.28); g.add(h); add(h, h.position);
}
export function pillowGrab(ray, level) {
  if (level !== 1 || !PIL.length) return false;
  const hit = ray.intersectObjects(PIL.map(p => p.obj), true)[0]; if (!hit || hit.distance > 5) return false;
  let o = hit.object; while (o && o.userData.pillow === undefined) o = o.parent; if (!o) return false;
  const p = PIL[o.userData.pillow]; plane.setFromNormalAndCoplanarPoint(p.depth, p.obj.position); if (!ray.ray.intersectPlane(plane, _h)) return false;   /* an upright plane along the sofa */
  pilGrab = { p, off: p.obj.position.clone().sub(_h), moved: false, sx: _h.x, sy: _h.y, sz: _h.z }; return true;
}
export function pillowMove(ray) {
  if (!pilGrab || !ray.ray.intersectPlane(plane, _h)) return; const { p } = pilGrab;
  if (!pilGrab.moved && Math.hypot(_h.x - pilGrab.sx, _h.y - pilGrab.sy, _h.z - pilGrab.sz) < 0.04) return; pilGrab.moved = true;
  const want = _h.clone().add(pilGrab.off), d = want.clone().sub(p.sofa);
  const a = Math.max(-0.95, Math.min(0.95, d.dot(p.along)));   // along the seat …
  const y = Math.max(p.y0 - 0.2, Math.min(p.y0 + 0.06, want.y));   // … and down, up to 20 cm (or a touch up)
  const b = p.b0 + Math.max(0, p.y0 - y) * 1.15;   /* lower down it comes forwards onto the seat, so it stays on the outside of the sofa instead of sinking into the back */
  p.obj.position.set(p.sofa.x, y, p.sofa.z).addScaledVector(p.along, a).addScaledVector(p.depth, b);
}
export function pillowDrop() { if (!pilGrab) return null; const m = pilGrab.moved; pilGrab = null; return m ? '' : 'Press and drag a cushion to move it along the sofa, or down into it'; }
export const pillowState = () => PIL.map(p => [+p.obj.position.x.toFixed(2), +p.obj.position.z.toFixed(2)]);
export const featherTest = (sec, camera) => Feathers.fastForward(sec, camera);
export const giftTest = k => Matcha.testShow(k);   // for tests
export function tick(dt, camera, px, pz, level) { t += dt; tickBubbles(dt); Matcha.tick(dt);
  const near = level === 1 && px > ROOM.x0 - 0.5 && px < ROOM.x1 + 0.5 && pz > ROOM.z0 - 0.5 && pz < ROOM.z1 + 0.5;   // feathers fall while you are in the room
  Feathers.tick(dt, camera, near); }
export const giftClick = ray => Matcha.handleClick(ray), giftState = () => Matcha.state();
