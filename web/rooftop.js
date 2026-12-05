// The roof top (5 Dec): the lift goes all the way up and pops out of a little olive-and-brass lift house on a snowy deck on
// the ridge of the manor's roof. Walk to the edge and off it, and you glide slowly down over the roof into the garden.
// The lift house's doors take you back down to the hall.
import * as THREE from 'three';

// the house (facade.js): 28 m wide, 19.1 m deep, eaves at 11.1 m, a hip roof 4.2 m high with its ridge along z = -8.95
const HW = 14.6, HD = 10.25, Y0 = 11.1, RH = 4.2, RL = HW - HD * 0.92, ZC = -8.95;
export const DECK = { x0: -3.2, x1: 3.2, z0: -10.9, z1: -6.6, y: 15.55 };
export const HOUSE = { x0: -1.45, x1: 1.45, z0: -10.9, z1: -8.95 };      // the lift house on the deck, its door facing the garden
export const START = { x: 0, z: -8.3, yaw: Math.PI };                     // just outside its doors
// the height of the roof's surface at (x, z), 0 off the roof
export function surface(x, z) {
  const ax = Math.abs(x), dz = Math.abs(z - ZC);
  if (ax > HW || dz > HD) return 0;
  return Y0 + RH * Math.max(0, Math.min((HD - dz) / HD, (HW - ax) / (HW - RL)));
}
export const onDeck = (x, z) => x > DECK.x0 + 0.25 && x < DECK.x1 - 0.25 && z > DECK.z0 + 0.35 && z < DECK.z1 - 0.15 && !inHouse(x, z);
export const inHouse = (x, z) => x > HOUSE.x0 - 0.25 && x < HOUSE.x1 + 0.25 && z < HOUSE.z1 + 0.25;
export const byDoor = (x, z) => Math.abs(x) < 1.3 && z > HOUSE.z1 && z < HOUSE.z1 + 1.6;

export function build(garden, env) {
  const g = new THREE.Group(); g.name = 'Roof_Top'; garden.add(g);
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const boards = tex(256, 256, (c, w, h) => { for (let i = 0; i < 8; i++) { const v = 120 + (i * 37 % 5) * 8; c.fillStyle = `rgb(${v},${v - 34},${v - 66})`; c.fillRect(0, i * 32, w, 31); } c.fillStyle = 'rgba(240,246,255,.55)'; for (let i = 0; i < 300; i++) c.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 8, 2); });
  boards.repeat.set(2.4, 1.6);
  const olive = tex(256, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#716747'); gr.addColorStop(0.5, '#4e492d'); gr.addColorStop(1, '#3a3622'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#ab8a48'; c.lineWidth = 6; c.strokeRect(18, 18, w - 36, h - 36); c.lineWidth = 2; c.strokeRect(30, 30, w - 60, h - 60); });
  const M = {
    deck: new THREE.MeshStandardMaterial({ map: boards, roughness: 0.8, emissive: 0x141018 }),
    snow: new THREE.MeshStandardMaterial({ color: 0xf2f6ff, roughness: 0.9, emissive: 0x2a3142 }),
    olive: new THREE.MeshStandardMaterial({ map: olive, roughness: 0.6, emissive: 0x1d1b0f }),
    brass: new THREE.MeshStandardMaterial({ color: 0xd4ad5c, metalness: 0.9, roughness: 0.28, envMap: env || null, emissive: 0x3a2508 }),
    dome: new THREE.MeshStandardMaterial({ color: 0x5f7f78, metalness: 0.6, roughness: 0.4, envMap: env || null, emissive: 0x0c1412 }),
    glow: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.85, 1.2) }),
    inside: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.75, 0.45) })
  };
  const box = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
  const cx = (DECK.x0 + DECK.x1) / 2, cz = (DECK.z0 + DECK.z1) / 2, W = DECK.x1 - DECK.x0, D = DECK.z1 - DECK.z0;
  // the deck on its posts, standing on the roof, with a snowy rim
  box(W, 0.18, D, M.deck, cx, DECK.y - 0.09, cz);
  box(W + 0.12, 0.08, 0.12, M.snow, cx, DECK.y + 0.02, DECK.z1); box(0.12, 0.08, D, M.snow, DECK.x0, DECK.y + 0.02, cz); box(0.12, 0.08, D, M.snow, DECK.x1, DECK.y + 0.02, cz);
  for (const x of [DECK.x0 + 0.2, cx, DECK.x1 - 0.2]) for (const z of [DECK.z0 + 0.2, DECK.z1 - 0.2]) { const base = surface(x, z); box(0.16, DECK.y - base, 0.16, M.olive, x, (DECK.y + base) / 2, z); }
  // a brass rail along the back only: the sides and the front are open, for gliding
  for (let x = DECK.x0 + 0.1; x <= DECK.x1 - 0.05; x += 0.4) box(0.03, 0.95, 0.03, M.brass, x, DECK.y + 0.47, DECK.z0 + 0.08);
  box(W, 0.05, 0.06, M.brass, cx, DECK.y + 0.95, DECK.z0 + 0.08);
  // the lift house: olive panels, brass edges, a green copper dome with a lantern, lit doors standing open
  const hx = (HOUSE.x0 + HOUSE.x1) / 2, hz = (HOUSE.z0 + HOUSE.z1) / 2, HWd = HOUSE.x1 - HOUSE.x0, HDp = HOUSE.z1 - HOUSE.z0, HH = 2.9;
  box(HWd, HH, 0.08, M.olive, hx, DECK.y + HH / 2, HOUSE.z0 + 0.04);
  for (const x of [HOUSE.x0, HOUSE.x1]) box(0.08, HH, HDp, M.olive, x, DECK.y + HH / 2, hz);
  for (const x of [HOUSE.x0 + 0.2, HOUSE.x1 - 0.2]) box(0.4, HH, 0.08, M.olive, x, DECK.y + HH / 2, HOUSE.z1);
  box(HWd, 0.5, 0.08, M.olive, hx, DECK.y + HH - 0.25, HOUSE.z1);
  box(HWd - 0.8, HH - 0.5, 0.02, M.inside, hx, DECK.y + (HH - 0.5) / 2, HOUSE.z0 + 0.1);   // the warm-lit cabin inside
  for (const [x, z] of [[HOUSE.x0, HOUSE.z1], [HOUSE.x1, HOUSE.z1], [HOUSE.x0, HOUSE.z0], [HOUSE.x1, HOUSE.z0]]) box(0.1, HH + 0.05, 0.1, M.brass, x, DECK.y + HH / 2, z);
  box(HWd + 0.3, 0.16, HDp + 0.3, M.brass, hx, DECK.y + HH + 0.08, hz);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.15, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.dome); dome.scale.set(1, 0.6, 0.85); dome.position.set(hx, DECK.y + HH + 0.16, hz); g.add(dome);
  const snowCap = new THREE.Mesh(new THREE.SphereGeometry(1.17, 32, 10, 0, Math.PI * 2, 0, 0.7), M.snow); snowCap.scale.set(1, 0.6, 0.85); snowCap.position.copy(dome.position); g.add(snowCap);
  box(0.22, 0.3, 0.22, M.glow, hx, DECK.y + HH + 0.95, hz); box(0.3, 0.05, 0.3, M.brass, hx, DECK.y + HH + 1.12, hz);
  box(0.7, 0.16, 0.04, M.glow, hx, DECK.y + HH - 0.25, HOUSE.z1 + 0.05);   // a lit sign over the doors
  // the open doors folded back either side
  for (const s of [-1, 1]) { const l = box(0.04, HH - 0.55, 0.5, M.olive, hx + s * (HWd / 2 - 0.45), DECK.y + (HH - 0.55) / 2, HOUSE.z1 + 0.25); l.rotation.y = s * 0.15; }
  const lamp = new THREE.PointLight(0xffd8a0, 4, 9, 1.6); lamp.position.set(hx, DECK.y + 2.2, HOUSE.z1 + 0.6); g.add(lamp);
  // lanterns at the front corners of the deck
  for (const x of [DECK.x0 + 0.2, DECK.x1 - 0.2]) { box(0.06, 0.9, 0.06, M.brass, x, DECK.y + 0.45, DECK.z1 - 0.2); box(0.2, 0.26, 0.2, M.glow, x, DECK.y + 1.03, DECK.z1 - 0.2); }
  return g;
}
