// The Dove Globe on the wish pedestal: a 60 cm glass globe on a gilded base with a dove inside.
// When a wish is sealed the glass cracks, bursts and the dove flies up into the dome.
// The shapes are ported from Dove-Globe-Flight-3D.html (one scene unit there = 30 cm).
import * as THREE from 'three';

const UNIT = 0.3;                       // metres per unit of the original model
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ------------------------------------------------------------------ geometry (same recipe as the original)
function buildVertices() {
  const vertices = [];
  const add = (a, b) => a.map((v, i) => v + b[i]);
  const mul = (a, k) => a.map(v => v * k);
  const sub = (a, b) => add(a, mul(b, -1));
  const cross = ([x, y, z], [u, v, w]) => [y * w - z * v, z * u - x * w, x * v - y * u];
  const unit = a => mul(a, 1 / Math.hypot(...a));
  function surface(rows, columns, point, material) {
    for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
      const a = point(row / rows, column / columns), b = point((row + 1) / rows, column / columns);
      const c = point((row + 1) / rows, (column + 1) / columns), d = point(row / rows, (column + 1) / columns);
      for (const [p, n, color] of [a, b, c, a, c, d]) vertices.push(...p, ...n, ...color, material);
    }
  }
  const ivory = [0.98, 0.94, 0.86], warmIvory = [0.94, 0.875, 0.77], gold = [0.82, 0.57, 0.285], brightGold = [1, 0.80, 0.46];
  function ellipsoid(center, radii, color, options = {}) {
    const axis = options.axis || [0, 1, 0];
    const x = unit(cross(axis, Math.abs(axis[2]) > 0.94 ? [0, 1, 0] : [0, 0, 1])), z = cross(x, axis);
    const orient = ([a, b, c]) => add(add(mul(x, a), mul(axis, b)), mul(z, c));
    surface(options.rows || 10, options.columns || 16, (v, u) => {
      const lat = v * Math.PI, lon = u * 2 * Math.PI;
      const normal = [Math.sin(lat) * Math.cos(lon), Math.cos(lat), Math.sin(lat) * Math.sin(lon)];
      const p = add(center, orient(normal.map((n, i) => n * radii[i])));
      const n = unit(orient(normal.map((value, i) => value / radii[i])));
      return [p, n, options.tip && normal[1] > 0.64 ? brightGold : color];
    }, options.material || 0);
  }
  function feather(start, end, width, depth, color, tip = false) {
    const offset = sub(end, start);
    ellipsoid(mul(add(start, end), 0.5), [width, Math.hypot(...offset) / 2, depth], color, { axis: unit(offset), tip, rows: 8, columns: 12 });
  }
  // gilded base
  const profile = [[-1.23, 0.01], [-1.23, 0.64], [-1.21, 0.67], [-1.18, 0.67], [-1.16, 0.64], [-1.145, 0.643], [-1.13, 0.61], [-1.03, 0.56], [-1.015, 0.56], [-0.99, 0.58], [-0.967, 0.58], [-0.945, 0.54], [-0.94, 0.01]];
  for (let i = 0; i < profile.length - 1; i++) {
    const [y0, r0] = profile[i], [y1, r1] = profile[i + 1];
    surface(1, 96, (v, u) => {
      const angle = 2 * Math.PI * u, radius = r0 + (r1 - r0) * v;
      const normal = unit([(y1 - y0) * Math.cos(angle), r0 - r1, (y1 - y0) * Math.sin(angle)]);
      return [[radius * Math.cos(angle), y0 + (y1 - y0) * v, radius * Math.sin(angle)], normal, i % 3 === 0 ? brightGold : gold];
    }, 1);
  }
  for (let i = 0; i < 28; i++) {
    const angle = i * Math.PI / 14;
    const point = (r, y, a = 0) => [r * Math.cos(angle + a), y, r * Math.sin(angle + a)];
    for (const sign of [-1, 1]) {
      feather(point(0.596, -1.12), point(0.567, -1.042, sign * 0.072), 0.012, 0.007, brightGold);
      feather(point(0.613, -1.132, sign * 0.007), point(0.591, -1.084, sign * 0.081), 0.009, 0.006, brightGold);
    }
    ellipsoid(point(0.563, -1.042), [0.011, 0.011, 0.011], brightGold, { material: 1 });
  }
  const birdStart = vertices.length / 10;
  const body = (center, radii, axis, color = ivory) => ellipsoid(center, radii, color, { axis: unit(axis), rows: 18, columns: 24 });
  body([0.025, -0.05, 0.01], [0.103, 0.245, 0.126], [0.49, 0.87, 0]);
  body([0.13, 0.092, 0.012], [0.077, 0.136, 0.078], [0.51, 0.85, 0]);
  body([0.211, 0.202, 0.018], [0.071, 0.082, 0.067], [0.32, 0.95, 0]);
  feather([0.246, 0.191, 0.019], [0.322, 0.168, 0.019], 0.017, 0.021, [0.94, 0.63, 0.49]);
  for (const side of [-1, 1]) {
    const eye = [0.236, 0.223, 0.073 * side + 0.018];
    ellipsoid(eye, [0.017, 0.016, 0.008], [0.52, 0.37, 0.24]);
    ellipsoid(add(eye, [0.002, 0, 0.006 * side]), [0.009, 0.01, 0.004], [0.09, 0.055, 0.04]);
    ellipsoid(add(eye, [-0.002, 0.005, 0.009 * side]), [0.003, 0.003, 0.002], ivory, { material: 2 });
    const foot = [0.047, -0.212, 0.065 * side];
    feather([0.03, -0.154, 0.058 * side], foot, 0.012, 0.01, [0.86, 0.51, 0.43]);
    for (let toe = -1; toe <= 1; toe++) {
      const joint = add(foot, [0.027, -0.016, toe * 0.013]);
      feather(foot, joint, 0.005, 0.005, [0.85, 0.50, 0.42]);
      feather(joint, add(joint, [-0.003, -0.018, toe * 0.004]), 0.004, 0.004, [0.85, 0.50, 0.42]);
    }
  }
  for (let i = -5; i <= 5; i++) {
    const t = i / 5;
    feather([-0.065, -0.158, t * 0.038], [-0.23 + 0.116 * t, -0.433 + 0.078 * t * t, 0.141 * t - 0.037], 0.033, 0.012, i % 2 ? ivory : warmIvory, true);
  }
  const wings = [];
  for (const side of [-1, 1]) {
    const first = vertices.length / 10;
    const shoulder = [-0.002, 0.059, 0.078 * side], wrist = [-0.17, 0.228, 0.245 * side];
    body(mul(add(shoulder, wrist), 0.5), [0.071, 0.146, 0.067], sub(wrist, shoulder));
    for (let i = 0; i < 11; i++) {
      const t = i / 10, start = add(mul(shoulder, 1 - t), mul(wrist, t));
      const end = [-0.264 - 0.27 * t, 0.03 + 0.49 * t, side * (0.15 + 0.30 * t)];
      feather(start, end, 0.034, 0.014, i % 2 ? ivory : warmIvory, i > 2);
      feather(add(start, [0, 0.022, 0]), add(mul(start, 0.40), mul(end, 0.60)), 0.033, 0.021, ivory);
    }
    wings.push({ first, count: vertices.length / 10 - first, shoulder, side });
  }
  const birdEnd = vertices.length / 10;
  for (const [x, y, z] of [[-.49, .55, .42], [.43, .57, -.25], [.52, .04, .48], [-.56, -.27, .33], [.27, -.55, .37], [-.48, .06, -.47], [.54, -.38, -.15], [.06, .76, .14]])
    ellipsoid([x, y, z], [.009, .009, .009], [1, .86, .55], { material: 2 });
  const sparkEnd = vertices.length / 10;
  const pointOnGlass = (v, u, r = 1) => [r * Math.sin(v * Math.PI) * Math.cos(u * 2 * Math.PI), r * Math.cos(v * Math.PI), r * Math.sin(v * Math.PI) * Math.sin(u * 2 * Math.PI)];
  const cracks = [];
  for (let ray = 0; ray < 9; ray++) {
    const first = vertices.length / 10, longitude = ray / 9, extent = 0.28 + 0.12 * Math.sin(ray * 4.7) ** 2;
    const path = [[0, longitude], [0.06, longitude + .011], [0.13, longitude - .016], [0.19, longitude + .014], [extent, longitude - .013]];
    const segment = (a, b) => { for (const [v, u] of [a, b]) vertices.push(...pointOnGlass(v, u, 1.005), 0, 1, 0, 1, .94, .79, 4); };
    for (let i = 1; i < path.length; i++) segment(path[i - 1], path[i]);
    segment(path[2], [.185, longitude - .055]); segment(path[3], [.26, longitude + .066]);
    cracks.push({ first, count: vertices.length / 10 - first });
  }
  const pieces = [];
  for (let row = 0; row < 8; row++) for (let column = 0; column < 16; column++) {
    const first = vertices.length / 10;
    surface(7, 6, (v, u) => { const p = pointOnGlass((row + v) / 8, (column + u) / 16); return [p, p, [1, 1, 1]]; }, 3);
    pieces.push({ first, count: vertices.length / 10 - first, direction: pointOnGlass((row + .5) / 8, (column + .5) / 16), speed: .65 + .35 * Math.sin(row * 14 + column * 31) ** 2 });
  }
  return { vertices: new Float32Array(vertices), birdStart, wings, birdEnd, sparkEnd, cracks, pieces };
}

function geometryOf(V, first, count, shift = [0, 0, 0]) {
  const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), col = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const o = (first + i) * 10;
    pos[i * 3] = V[o] - shift[0]; pos[i * 3 + 1] = V[o + 1] - shift[1]; pos[i * 3 + 2] = V[o + 2] - shift[2];
    nor.set([V[o + 3], V[o + 4], V[o + 5]], i * 3); col.set([V[o + 6], V[o + 7], V[o + 8]], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

// the original glass look: a faint body, a strong rim, a soft window highlight and a small glint
function glassMaterial() {   // 7 Dec: a glass bubble lit in Blender (Cycles), used as a matcap: dark where clear, bright reflections and rims, so it looks round
  const mc = new THREE.TextureLoader().load('st/hall/glass_matcap.webp'); mc.colorSpace = THREE.SRGBColorSpace;
  return new THREE.ShaderMaterial({
    uniforms: { opacity: { value: 1 }, mc: { value: mc } }, transparent: true, depthWrite: false, side: THREE.FrontSide, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = -mv.xyz; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform float opacity; uniform sampler2D mc; varying vec3 vN; varying vec3 vV;
      void main(){
        vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
        vec3 e = normalize(vV); vec3 x = normalize(vec3(e.z, 0.0, -e.x)); vec3 y = cross(e, x);   // the matcap seen from where you stand
        vec2 uv = vec2(dot(x, n), dot(y, n)) * 0.495 + 0.5;
        vec3 c = texture2D(mc, uv).rgb;
        float rim = pow(1.0 - max(dot(n, e), 0.0), 3.0);
        gl_FragColor = vec4((c * 1.9 + vec3(0.9, 0.95, 1.0) * rim * 0.22 + vec3(0.025)) * opacity, 1.0);
      }`
  });
}

// ------------------------------------------------------------------ the globe in the hall
export function createDoveGlobe({ scene, position, facing = 0, env = null }) {
  const M = buildVertices(), V = M.vertices;
  const root = new THREE.Group(); root.position.copy(position); root.scale.setScalar(UNIT); scene.add(root);
  const spin = new THREE.Group(); spin.rotation.y = facing; root.add(spin);

  const goldMat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.85, roughness: 0.28, envMap: env, envMapIntensity: 1.1, emissive: 0x3a2508 });
  const birdMat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, roughness: 0.62, emissive: 0x2e2a24 });
  const sparkMat = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(2.2, 2, 1.6), toneMapped: false });
  const glassMat = glassMaterial();
  const crackMat = new THREE.LineBasicMaterial({ color: new THREE.Color(1.6, 1.5, 1.25), transparent: true, opacity: 0, toneMapped: false });

  spin.add(new THREE.Mesh(geometryOf(V, 0, M.birdStart), goldMat));
  const sparks = new THREE.Mesh(geometryOf(V, M.birdEnd, M.sparkEnd - M.birdEnd), sparkMat); spin.add(sparks);
  // the dove: its own holder so it can leave the globe and fly in hall coordinates
  const flight = new THREE.Group(); root.add(flight);
  const dove = new THREE.Group(); dove.rotation.y = facing; flight.add(dove);
  dove.add(new THREE.Mesh(geometryOf(V, M.birdStart, M.wings[0].first - M.birdStart), birdMat));
  const wings = M.wings.map(w => {
    const hinge = new THREE.Group(); hinge.position.fromArray(w.shoulder);
    hinge.add(new THREE.Mesh(geometryOf(V, w.first, w.count, w.shoulder), birdMat)); dove.add(hinge);
    return { hinge, side: w.side };
  });
  // glass: 128 curved pieces that sit together as one sphere until the burst
  const pieces = M.pieces.map(p => {
    const pivot = new THREE.Group(); pivot.position.fromArray(p.direction);
    const mesh = new THREE.Mesh(geometryOf(V, p.first, p.count, p.direction), glassMat); mesh.renderOrder = 3; pivot.add(mesh); spin.add(pivot);
    return { pivot, dir: new THREE.Vector3(...p.direction), speed: p.speed };
  });
  // 7 Dec: a soft white glow around the globe, so it reads as glass from across the hall
  const haloTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 30, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.62, 'rgba(255,255,255,0.32)'); gr.addColorStop(0.72, 'rgba(240,246,255,0.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0.9 }));
  halo.scale.setScalar(2.75); halo.material.opacity = 0.3; halo.renderOrder = 2; spin.add(halo);
  const crackGeo = geometryOf(V, M.cracks[0].first, M.cracks.at(-1).first + M.cracks.at(-1).count - M.cracks[0].first);
  const crackLines = new THREE.LineSegments(crackGeo, crackMat); crackLines.renderOrder = 4; spin.add(crackLines);
  const crackEnds = M.cracks.map(c => c.first + c.count - M.cracks[0].first);

  // where the dove flies: straight up, drifting away from the chandelier, into the dome
  const away = new THREE.Vector3(position.x, 0, position.z + 0.6).normalize();   // from the chandelier axis (z = -0.6) to the pedestal
  if (!isFinite(away.x)) away.set(0, 0, -1);
  const TOP = 7.0;                     // metres the dove climbs before it disappears into the dome
  let t0 = null, elapsed = 0, playing = false, last = 0, onDone = null, holdUntil = 0, startAt = 0;

  function pose(e) {
    const burst = Math.max(0, e - 1.42), fl = Math.max(0, e - 1.34);
    const rise = fl * (0.6 + fl * 0.82) * UNIT;                                       // metres
    const out = Math.min(0.6, rise * 0.25), sway = 0.08 * Math.sin(fl * 2.2);
    flight.position.set((away.x * out + sway) / UNIT, rise / UNIT, (away.z * out) / UNIT);
    const gone = rise > TOP;
    // after the flight a new dove settles in and the glass closes again
    const back = Math.min(1, Math.max(0, (e - 8.2) / 1.2));
    dove.visible = !gone || back > 0;
    if (gone && back > 0) { flight.position.set(0, 0, 0); dove.scale.setScalar(Math.max(0.001, back)); } else dove.scale.setScalar(1);
    const beat = fl > 0 && !gone && !reduced() ? Math.sin(fl * 19) * .57 : 0;
    wings.forEach(w => w.hinge.rotation.x = w.side * beat);
    dove.rotation.z = fl > 0 && !gone ? Math.min(0.35, fl * 0.25) : 0;               // nose lifts as it climbs
    sparks.visible = burst < 1.6 || back > 0; sparks.position.y = back > 0 ? 0 : burst * .2;
    const shard = Math.max(0, 1 - burst * .67);
    glassMat.uniforms.opacity.value = burst > 0 ? (back > 0 ? back : shard) : 1;
    halo.material.opacity = 0.3 * glassMat.uniforms.opacity.value;
    for (const p of pieces) {
      if (burst === 0 || back > 0) { p.pivot.position.copy(p.dir); p.pivot.rotation.x = 0; p.pivot.visible = true; continue; }
      p.pivot.visible = shard > 0;
      const o = p.dir.clone().multiplyScalar(burst * p.speed * .9); o.y += burst * .41 - burst * burst * .82;
      p.pivot.position.copy(p.dir).add(o); p.pivot.rotation.x = reduced() ? 0 : burst * p.dir.x * 2;
    }
    if (e > .38 && e < 1.66) {
      crackMat.opacity = Math.min(1, (e - .38) * 3, (1.66 - e) * 5);
      crackGeo.setDrawRange(0, crackEnds[Math.min(crackEnds.length, Math.ceil((e - .38) * 17)) - 1]);
      crackLines.visible = true;
    } else crackLines.visible = false;
  }
  pose(0);
  const DURATION = 9.5;
  return {
    get playing() { return playing; },
    // holdMs: the glass stays empty this long before the new dove settles in (5 Dec: 1 minute)
    release(done, holdMs = 0) { t0 = null; startAt = 0; playing = true; onDone = done || null; holdUntil = holdMs ? Date.now() + holdMs : 0; },
    // start in the empty state (after a reload during the wait)
    hold(until, done) { if (until <= Date.now()) return; holdUntil = until; startAt = 8.1; t0 = null; playing = true; onDone = done || null; },
    waitLeft() { return playing ? Math.max(0, holdUntil - Date.now()) : 0; },
    // where the visitor's eye should follow while the dove flies (null when nothing to watch)
    watch() {
      if (!playing) return null;
      const fl = Math.max(0, elapsed - 1.34), rise = fl * (0.6 + fl * 0.82) * UNIT;
      if (elapsed > 7.2) return null;
      return new THREE.Vector3(root.position.x + flight.position.x * UNIT, root.position.y + Math.min(rise, TOP) + 0.1, root.position.z + flight.position.z * UNIT);
    },
    tick(t) {
      if (!playing) return;
      if (t0 === null) t0 = t - startAt;
      let e = t - t0;
      if (e > 8.1 && Date.now() < holdUntil) { e = 8.1; t0 = t - 8.1; }     // the glass stays empty until the wait is over
      elapsed = Math.min(DURATION, e); pose(elapsed);
      if (elapsed >= DURATION) { playing = false; pose(0); const d = onDone; onDone = null; d && d(); }
    }
  };
}
