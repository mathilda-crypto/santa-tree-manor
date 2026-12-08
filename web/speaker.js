// 8 Dec: a white design speaker by the front window of the Christmas salon: a pearl-white orb on three slim brass legs, a
// round white grille in a gold ring with a small glowing heart, and a ring of light that breathes with the music. Built
// here in code (no download). Beside it stands the bulb with Sweden's most played songs (roomfacts.js, showSongs).
import * as THREE from 'three';
export const AT = { x: 13.2, z: 5.3 }, BULB_AT = { x: 12.45, z: 5.3 };
let ring = null, heart = null, cone = null;
export function build({ scene, env, obstacles }) {
  const G = new THREE.Group(); G.name = 'Salon_Speaker'; G.position.set(AT.x, 0, AT.z); G.rotation.y = Math.PI + 0.35; scene.add(G);   /* the grille looks into the room */
  const white = new THREE.MeshPhysicalMaterial({ color: 0xf6f4ee, roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.15, envMap: env, envMapIntensity: 0.7, emissive: 0x4a4944 });
  const brass = new THREE.MeshStandardMaterial({ color: 0xd2a650, metalness: 0.95, roughness: 0.25, envMap: env, emissive: 0x2a1c06 });
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#eceae3'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#b9b5ab';
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { g.beginPath(); g.arc(x * 8 + (y % 2 ? 4 : 0) + 2, y * 8 + 4, 1.7, 0, 7); g.fill(); }
  const gt = new THREE.CanvasTexture(c); gt.colorSpace = THREE.SRGBColorSpace; gt.anisotropy = 8;
  const grille = new THREE.MeshStandardMaterial({ map: gt, roughness: 0.8, emissive: 0x55534d });
  const R = 0.36, Y = 1.02;
  const orb = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32), white); orb.position.y = Y; orb.scale.set(1, 1.06, 0.94); G.add(orb);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.235, 48), grille); face.position.set(0, Y, R * 0.94 * 0.775); G.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 12, 64), brass); rim.position.copy(face.position); G.add(rim);
  ring = new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.006, 8, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.45, 0.7) })); ring.position.copy(face.position); ring.position.z -= 0.004; G.add(ring);
  cone = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), white); cone.rotation.x = Math.PI / 2; cone.scale.z = 0.5; cone.position.set(0, Y, face.position.z + 0.002); G.add(cone); cone.userData.z0 = cone.position.z;
  heart = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.6) })); heart.position.set(0, Y - 0.19, face.position.z + 0.012); G.add(heart);
  const band = new THREE.Mesh(new THREE.TorusGeometry(R * 0.985, 0.008, 8, 64), brass); band.rotation.x = Math.PI / 2; band.position.y = Y - 0.2; band.scale.set(0.83, 0.79, 1); G.add(band);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.06, 20), brass); hub.position.y = Y - R - 0.02; G.add(hub);
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + Math.PI / 6, L = 0.7, leg = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.008, L, 10), brass);
    const top = new THREE.Vector3(Math.cos(a) * 0.04, Y - R - 0.03, Math.sin(a) * 0.04), foot = new THREE.Vector3(Math.cos(a) * 0.3, 0.005, Math.sin(a) * 0.3), d = foot.clone().sub(top);
    leg.scale.y = d.length() / L; leg.position.copy(top).addScaledVector(d, 0.5); leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.clone().normalize()); G.add(leg);
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), brass); pad.position.copy(foot); G.add(pad); }
  const glow = new THREE.PointLight(0xffd9a0, 0.5, 2.2, 1.8); glow.position.set(0, Y, 0.5); G.add(glow);
  if (obstacles) obstacles.push({ x0: AT.x - 0.3, x1: AT.x + 0.3, z0: AT.z - 0.3, z1: AT.z + 0.3, level: 0 });
}
export function tick(t) { if (!ring) return; const b = 0.5 + 0.5 * Math.sin(t * 5.2) * Math.sin(t * 1.3 + 1); ring.material.color.setRGB(1.2 + 0.9 * b, 0.95 + 0.7 * b, 0.45 + 0.4 * b); cone.position.z = cone.userData.z0 + 0.004 * b; heart.scale.setScalar(0.85 + 0.4 * b); }
