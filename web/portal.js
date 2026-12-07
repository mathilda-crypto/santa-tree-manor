// 7 Dec (night): a floating ring of bright light between the two windows in the travel room – a portal. Click it and choose
// where to step out: the hangar, the car, the snowmobile or the helicopter (app.js does the jump, with a white flash).
import * as THREE from 'three';
import { obstacles } from './siderooms.js';

export const AT = { x: -18.18, y: 3.6 + 1.6, z: 1.9 };   // the travel room's outer wall is at x -18.5; the windows are at z -0.1 and 3.9
const R = 0.62;
let g = null, ring = null, disc = null, glow = null, sparks = null, light = null, hits = [], t = 0, panel = null, go = null;
const PLACES = [   // [jump name in the garden, label, icon]
  ['The Gulfstream', 'The hangar', '✈'],
  ['The carport', 'The car', '🚗'],
  ['Valkyrie', 'The snowmobile', '🛷'],
  ['The helipad', 'The helicopter', '🚁']
];

function glowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const gr = x.createRadialGradient(128, 128, 40, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,244,214,0)'); gr.addColorStop(0.38, 'rgba(255,236,190,.9)'); gr.addColorStop(0.5, 'rgba(255,214,140,.55)'); gr.addColorStop(1, 'rgba(255,200,120,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 256); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}

export function build({ scene, choose }) {
  go = choose;
  g = new THREE.Group(); g.name = 'Travel_Portal'; g.position.set(AT.x, AT.y, AT.z); g.rotation.y = Math.PI / 2; scene.add(g);
  // the ring itself: brighter than white, so the bloom makes it shine
  ring = new THREE.Mesh(new THREE.TorusGeometry(R, 0.065, 20, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 2.0, 0.9), toneMapped: false }));
  g.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(R + 0.07, 0.012, 8, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.4, 0.7), toneMapped: false, transparent: true, opacity: 0.8 }));
  g.add(ring2); ring.userData.ring2 = ring2;
  // a soft halo round it
  glow = new THREE.Mesh(new THREE.PlaneGeometry(R * 3.6, R * 3.6), new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  glow.position.z = -0.01; g.add(glow);
  // inside: a slow swirl of light
  disc = new THREE.Mesh(new THREE.CircleGeometry(R - 0.03, 64), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float t; varying vec2 vUv;
      void main(){ vec2 p = vUv - 0.5; float r = length(p) * 2.0; float a = atan(p.y, p.x);
        float sw = sin(a * 5.0 + r * 9.0 - t * 2.2) * 0.5 + 0.5; float sw2 = sin(a * 3.0 - r * 6.0 + t * 1.4) * 0.5 + 0.5;
        float v = mix(sw, sw2, 0.5) * smoothstep(1.0, 0.15, r) + pow(1.0 - r, 3.0) * 0.6 + smoothstep(0.75, 1.0, r) * 0.5;
        vec3 col = mix(vec3(1.0, 0.82, 0.5), vec3(1.0, 0.97, 0.9), sw2);
        gl_FragColor = vec4(col * v, v * 0.85 * smoothstep(1.02, 0.96, r)); }`
  }));
  g.add(disc);
  // sparks circling the ring
  const N = 90, pos = new Float32Array(N * 3), ph = new Float32Array(N);
  for (let i = 0; i < N; i++) { ph[i] = Math.random() * Math.PI * 2; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  sparks = new THREE.Points(sg, new THREE.PointsMaterial({ color: new THREE.Color(2.2, 1.9, 1.2), size: 0.035, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  sparks.userData.ph = ph; sparks.userData.sp = Float32Array.from({ length: N }, () => 0.4 + Math.random() * 0.8); sparks.userData.rr = Float32Array.from({ length: N }, () => R + (Math.random() - 0.5) * 0.18);
  g.add(sparks);
  light = new THREE.PointLight(0xffe2b0, 1.6, 5, 1.6); light.position.z = 0.4; g.add(light);
  // a larger invisible target, easy to click
  const hit = new THREE.Mesh(new THREE.CircleGeometry(R + 0.12, 24), new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })); g.add(hit);
  hits = [hit, ring, disc];
  obstacles.push({ x0: -18.5, x1: -17.75, z0: AT.z - 0.75, z1: AT.z + 0.75, level: 1 });   // it floats in front of the wall: you can't walk through it
}

function closePanel() { if (panel) { panel.remove(); panel = null; } }
function openPanel() {
  if (panel) return;
  if (!document.getElementById('ptCss')) { const st = document.createElement('style'); st.id = 'ptCss'; st.textContent = `
.pt-wrap{position:fixed;inset:0;z-index:30;display:grid;place-items:center;background:rgba(20,14,6,.35);padding:14px}
.pt{background:radial-gradient(circle at 50% 0,#fffaf0,#f4ead6);color:#33281f;border:1px solid #d9bf86;border-radius:16px;box-shadow:0 0 40px rgba(255,214,140,.55),0 16px 50px #0008;width:min(420px,100%);padding:18px 20px 20px;text-align:center}
.pt h3{margin:0 0 4px;font:italic 700 26px Georgia,serif}.pt p{margin:0 0 14px;font:15px Georgia,serif;color:#6b5a48}
.pt .pt-g{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.pt .pt-g button{min-height:64px;border-radius:12px;border:1px solid #c9a050;background:#fffdf8;font:600 16px Georgia,serif;color:#33281f;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
.pt .pt-g button span{font-size:24px}.pt .pt-g button:hover,.pt .pt-g button:focus-visible{background:#fff4dc;box-shadow:0 0 14px rgba(240,190,90,.6)}
.pt .pt-x{position:absolute;right:12px;top:10px;min-width:36px;min-height:36px;border-radius:50%;border:1px solid #c9b48f;background:#fffdf8;font-size:18px;cursor:pointer}
.pt{position:relative}`; document.head.appendChild(st); }
  panel = document.createElement('div'); panel.className = 'pt-wrap';
  panel.innerHTML = `<div class="pt" role="dialog" aria-modal="true" aria-label="The portal"><button type="button" class="pt-x" aria-label="Close">×</button>
    <h3>✦ The portal ✦</h3><p>Step through the ring of light. Where to?</p>
    <div class="pt-g">${PLACES.map(([k, n, i]) => `<button type="button" data-k="${k}"><span>${i}</span>${n}</button>`).join('')}</div></div>`;
  document.body.appendChild(panel);
  panel.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') closePanel(); });
  panel.addEventListener('keyup', e => e.stopPropagation());
  panel.addEventListener('click', e => {
    if (e.target === panel || e.target.closest('.pt-x')) { closePanel(); return; }
    const b = e.target.closest('button[data-k]'); if (b) { closePanel(); go && go(b.dataset.k); }
  });
  panel.querySelector('button[data-k]').focus();
}

export function handleClick(ray) {
  if (!g || panel) return null;
  const h = ray.intersectObjects(hits, false)[0]; if (!h || h.distance > 9) return null;
  openPanel(); return 'The portal: where do you want to go?';
}
export function isOpen() { return !!panel; }
export function close() { closePanel(); }

export function tick(dt, on) {
  if (!g) return; g.visible = on; if (!on) return;
  t += dt;
  g.position.y = AT.y + Math.sin(t * 1.1) * 0.05;   // it floats
  disc.material.uniforms.t.value = t;
  const pulse = 1 + Math.sin(t * 2.3) * 0.12;
  glow.scale.setScalar(pulse); light.intensity = 1.4 + Math.sin(t * 2.3) * 0.35;
  ring.userData.ring2.rotation.z = t * 0.4; ring.userData.ring2.scale.setScalar(1 + Math.sin(t * 1.7) * 0.03);
  const p = sparks.geometry.attributes.position, ph = sparks.userData.ph, sp = sparks.userData.sp, rr = sparks.userData.rr;
  for (let i = 0; i < ph.length; i++) { const a = ph[i] + t * sp[i]; p.setXYZ(i, Math.cos(a) * rr[i], Math.sin(a) * rr[i], Math.sin(a * 3 + i) * 0.06); }
  p.needsUpdate = true;
}
