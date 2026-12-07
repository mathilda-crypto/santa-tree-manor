// 7 Dec: the red fire extinguisher from the first Santa Tree calendar (room/extinguisher.webp), now made in 3D here in code:
// a glossy red cylinder with a domed top, the chrome valve with its pressure gauge and squeeze lever, the black braided hose
// curving down to its nozzle in a clip, and the ribbed foot ring. It stands in the corner by the foot of the west stairs.
import * as THREE from 'three';

export function build(scene, { x, z, ry = 0, env = null }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const red = new THREE.MeshPhysicalMaterial({ color: 0x9a0a0a, roughness: 0.3, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.08, envMap: env, envMapIntensity: 0.45, emissive: 0x1a0202 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xdcdfe2, roughness: 0.18, metalness: 1, envMap: env, envMapIntensity: 1.2 });
  const hoseM = new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: 0.5, metalness: 0.35, envMap: env, envMapIntensity: 0.6 });
  const blackM = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.6 });
  // the body: foot ring, straight wall, shoulder dome (radius 0.08, 0.55 m to the top of the dome: a 6 kg extinguisher)
  const R = 0.08, prof = [[0, 0], [R * 0.92, 0], [R * 0.98, 0.012], [R * 0.95, 0.03], [R, 0.045], [R, 0.43], [R * 0.97, 0.46], [R * 0.86, 0.495], [R * 0.64, 0.525], [R * 0.36, 0.545], [0.022, 0.552], [0.022, 0.56], [0, 0.56]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), red); g.add(body);
  for (const y of [0.018, 0.032]) { const rib = new THREE.Mesh(new THREE.TorusGeometry(R * 0.97, 0.003, 6, 40), red); rib.rotation.x = Math.PI / 2; rib.position.y = y; g.add(rib); }   // the ribbed foot
  // the label band, a slightly darker red, with a white pictogram strip
  { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x2 = c.getContext('2d'); x2.fillStyle = '#a10d0d'; x2.fillRect(0, 0, 512, 128);
    x2.fillStyle = '#f4efe6'; x2.fillRect(150, 22, 212, 84); x2.fillStyle = '#a10d0d'; x2.font = '700 38px system-ui, sans-serif'; x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.fillText('ABC · 6 kg', 256, 64);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.0008, R + 0.0008, 0.14, 48, 1, true, -Math.PI * 0.55, Math.PI * 1.1), new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, envMap: env, envMapIntensity: 0.6 }));
    band.position.y = 0.26; g.add(band); }
  // the valve: chrome neck and head, the gauge facing forward, the carry handle and the squeeze lever above it
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.04, 20), chrome); neck.position.y = 0.58; g.add(neck);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.035, 0.04), chrome); head.position.y = 0.615; g.add(head);
  const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.012, 24), chrome); gauge.rotation.x = Math.PI / 2; gauge.position.set(0, 0.6, 0.026); g.add(gauge);
  { const c = document.createElement('canvas'); c.width = c.height = 64; const x2 = c.getContext('2d'); x2.fillStyle = '#f6f3ea'; x2.beginPath(); x2.arc(32, 32, 30, 0, 7); x2.fill();
    x2.lineWidth = 8; x2.strokeStyle = '#c0261c'; x2.beginPath(); x2.arc(32, 32, 22, Math.PI * 0.8, Math.PI * 1.25); x2.stroke(); x2.strokeStyle = '#2e8a3a'; x2.beginPath(); x2.arc(32, 32, 22, Math.PI * 1.3, Math.PI * 1.7); x2.stroke();
    x2.strokeStyle = '#111'; x2.lineWidth = 3; x2.beginPath(); x2.moveTo(32, 32); x2.lineTo(40, 14); x2.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const face = new THREE.Mesh(new THREE.CircleGeometry(0.0145, 24), new THREE.MeshBasicMaterial({ map: t })); face.position.set(0, 0.6, 0.0325); g.add(face); }
  const pin = new THREE.Mesh(new THREE.TorusGeometry(0.009, 0.0018, 6, 16), new THREE.MeshStandardMaterial({ color: 0xd8c040, metalness: 0.8, roughness: 0.3 })); pin.position.set(0.034, 0.62, 0.01); pin.rotation.y = Math.PI / 2; g.add(pin);   // the safety pin
  const lever = (len, y, tilt) => { const m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.008, 0.026), chrome); m.geometry.translate(len / 2, 0, 0); m.position.set(-0.02, y, 0); m.rotation.z = tilt; g.add(m); return m; };
  lever(0.15, 0.635, 0.32); lever(0.13, 0.625, 0.08);   // the squeeze lever (up) and the carry handle
  const outlet = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.035, 12), chrome); outlet.rotation.z = Math.PI / 2; outlet.position.set(-0.045, 0.612, 0); g.add(outlet);
  // the hose: from the valve's outlet, out over the shoulder, down the left side to the nozzle in its clip low on the body
  const hp = [[-0.06, 0.612, 0], [-0.1, 0.6, 0.004], [-0.125, 0.55, 0.008], [-0.13, 0.42, 0.01], [-0.12, 0.25, 0.01], [-0.105, 0.12, 0.006], [-0.095, 0.075, 0.004]].map(a => new THREE.Vector3(...a));
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp), 64, 0.0085, 10), hoseM); g.add(hose);
  { // the braid: thin bright lines spiralling the hose
    const curve = new THREE.CatmullRomCurve3(hp), pts = []; for (let i = 0; i <= 400; i++) { const u = i / 400, p = curve.getPointAt(u), tg = curve.getTangentAt(u), n = new THREE.Vector3(0, 0, 1).cross(tg).normalize(), b = tg.clone().cross(n), a = u * 160;
      pts.push(p.clone().addScaledVector(n, Math.cos(a) * 0.0088).addScaledVector(b, Math.sin(a) * 0.0088)); }
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x8a8d92 }))); }
  const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 14), chrome); ferrule.position.set(-0.095, 0.06, 0.004); g.add(ferrule);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.013, 0.05, 14), blackM); nozzle.position.set(-0.095, 0.025, 0.004); g.add(nozzle);
  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.03), blackM); clip.position.set(-0.084, 0.07, 0.004); g.add(clip);
  return g;
}
