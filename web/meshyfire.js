// Mathilda's Meshy fireplace (5 Dec evening): stacked slate, a raised hearth, a rough oak mantel with candles and a willow
// wreath; the fire is painted into its texture, with a warm flickering light in front of it.
// Made with Meshy (1.8 M triangles → 62 k, textures 1024 px). Blender: fire3d/meshy_fireplace.blend → st/hall/Meshy_Fireplace.json.
// The model is centred on 0 (1.37 wide, 1.90 tall, 0.73 deep), its front towards +z.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';

let src = null;
const load = () => src || (src = fetch('st/hall/Meshy_Fireplace.json').then(r => r.json()).then(j => new Promise((ok, no) => {
  const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();   /* j.u8: a packed model, already unpacked (index.html) */
  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', g => ok(g.scene), no);
})));
export const W = 1.372, H = 1.904, D = 0.73;
// the firebox, in model units from the floor and the back: centre x, bottom y, top y, z of the fire
// 6 Dec: a moving fire, drawn in the shader: rising noise shaped into tongues of flame, red at the edges, gold to white inside
function fireMat(ph) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
    uniforms: { t: { value: 0 }, ph: { value: ph } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vUv; uniform float t; uniform float ph;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * n(p); p *= 2.03; a *= 0.5; } return v; }
      void main(){
        vec2 uv = vUv; float y = uv.y;
        float sway = (fbm(vec2(y * 2.0 - t * 0.7, ph)) - 0.5) * 0.25 * y;
        float x = (uv.x - 0.5 + sway) * 2.0;
        float q = fbm(vec2(x * 2.2 + ph, y * 2.6 - t * 2.1));
        float r = fbm(vec2(x * 4.0 - ph, y * 4.5 - t * 3.3));
        float body = (1.0 - y * 1.15) - abs(x) * (0.9 + y * 1.6);
        float f = body + (q - 0.5) * 0.9 + (r - 0.5) * 0.45;
        float a = smoothstep(0.02, 0.38, f) * smoothstep(0.0, 0.08, y);
        vec3 c = mix(vec3(0.75, 0.12, 0.02), vec3(1.0, 0.55, 0.08), smoothstep(0.1, 0.45, f));
        c = mix(c, vec3(1.0, 0.92, 0.6), smoothstep(0.45, 0.85, f));
        gl_FragColor = vec4(c * a * 1.25, a);
      }` });
}
export const BOX = { x: -0.03, y0: 0.5, y1: 0.95, z: 0.38 };

// place(parent, s): the fireplace at scale s, standing on y = 0 with its back at z = 0 of the parent
export function place(parent, s) {
  const g = new THREE.Group(); parent.add(g);
  const flames = [], fires = [], sparkSets = [];
  const ready = load().then(scn => {
    const m0 = scn.clone(true); m0.scale.setScalar(s); m0.position.set(0, 0.952 * s, 0.366 * s); g.add(m0);
    m0.traverse(m => { if (!m.isMesh) return; const o = m.material; if (o.map) o.map.colorSpace = THREE.SRGBColorSpace;
      m.material = new THREE.MeshLambertMaterial({ map: o.map, normalMap: o.normalMap || null, emissive: 0xffffff, emissiveMap: o.map, emissiveIntensity: 0.4 }); });
    // 6 Dec: living flames over the painted fire: three crossed sheets with a moving-fire shader (glowing, not paper), and sparks
    const w = 0.62 * s, h = 0.62 * s, cx = BOX.x * s, cy = (BOX.y0 - 0.05) * s + h / 2, cz = (BOX.z - 0.11) * s;   // 6 Dec: the flames start low, behind the logs
    for (const [ry, ph] of [[0, 0], [0.6, 1.7], [-0.6, 3.1]]) {
      const mat = fireMat(ph); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(cx, cy, cz + (ry ? -0.02 : 0.03) * s); m.rotation.y = ry; m.renderOrder = 4; g.add(m); fires.push(mat); }
    const N = 26, pos = new Float32Array(N * 3), sp = []; for (let i = 0; i < N; i++) sp.push({ t: Math.random(), x: (Math.random() - 0.5) * 0.4 * s, z: (Math.random() - 0.5) * 0.15 * s, v: (0.25 + Math.random() * 0.35) * s });
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const sparks = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffb04a, size: 0.018 * s, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); sparks.frustumCulled = false; g.add(sparks);
    sparkSets.push({ sparks, sp, pos, cx, cz, y0: (BOX.y0 + 0.05) * s, y1: (BOX.y1 + 0.05) * s });
  }).catch(e => console.warn('meshy fireplace', e));
  return { group: g, flames, fires, sparkSets, ready, frontZ: D * s, width: W * s };
}
export function flicker(f, t, on = true) {
  for (const m of f.fires || []) { m.uniforms.t.value = t; m.visible = on; }
  let last = f._t || t; const dt = Math.min(0.1, Math.max(0, t - last)); f._t = t;
  for (const S of f.sparkSets || []) { S.sparks.visible = on; for (let i = 0; i < S.sp.length; i++) { const p = S.sp[i]; p.t += dt * p.v / (S.y1 - S.y0); if (p.t > 1) { p.t = 0; p.x = (Math.random() - 0.5) * 0.4 * (S.y1 - S.y0) * 2; }
      S.pos[i * 3] = S.cx + p.x + Math.sin(t * 3 + i) * 0.02; S.pos[i * 3 + 1] = S.y0 + p.t * (S.y1 - S.y0) * 1.2; S.pos[i * 3 + 2] = S.cz + p.z; }
    S.sparks.geometry.attributes.position.needsUpdate = true; }
  for (const { o, base, ph } of f.flames) { o.visible = on; if (!on) continue; const k = 0.75 + 0.3 * Math.sin(t * (6.1 + ph) + ph) + 0.1 * Math.sin(t * 13.3 + ph * 2); o.scale.y = k; o.position.y = base + 0.11 * (k - 1) * 0.5; }
}
