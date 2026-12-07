// Names (6 Dec): white enamel plates with gold borders on gold posts beside the vehicles, a carved name board over the
// horse's stall, and big gold letters on the side of the hangar. Every name is in the visitor's language.
// The Gulfstream is the Santa Falcon, the Porsche the Santa Snowcrawler, the helicopter the Airspeeder-5, the horse Peace.
import * as THREE from 'three';
import { lang } from './i18n.js';

const L = ['en', 'sv', 'de', 'fi', 'nb', 'da', 'es', 'pt'];
const pick = row => row[Math.max(0, L.indexOf(lang))] || row[0];
export const NAMES = {   // [en, sv, de, fi, nb, da, es, pt]
  jet: ['Santa Falcon', 'Tomtefalken', 'Santa-Falke', 'Joulupukin Haukka', 'Nissefalken', 'Julemandsfalken', 'Halcón de Papá Noel', 'Falcão do Pai Natal'],
  car: ['Santa Snowcrawler', 'Tomtens Snökrypare', 'Santas Schneekriecher', 'Joulupukin Lumiryömijä', 'Nissens Snøkryper', 'Julemandens Snekravler', 'Oruga de Nieve de Papá Noel', 'Lagarta de Neve do Pai Natal'],
  heli: ['Airspeeder-5', 'Luftsnabben-5', 'Luftflitzer-5', 'Ilmakiituri-5', 'Luftfareren-5', 'Luftfareren-5', 'Aeroveloz-5', 'Aeroveloz-5'],
  horse: ['Peace', 'Frid', 'Frieden', 'Rauha', 'Fred', 'Fred', 'Paz', 'Paz'],
  sled: ['Santa’s Valkyrie 1984', 'Tomtens Valkyria 1984', 'Santas Walküre 1984', 'Joulupukin Valkyyria 1984', 'Nissens Valkyrie 1984', 'Julemandens Valkyrie 1984', 'La Valquiria de Papá Noel 1984', 'A Valquíria do Pai Natal 1984']   // 7 Dec: renamed   // 6 Dec: the snowmobile
};
const KIND = {
  jet: ['Private jet', 'Privatjet', 'Privatjet', 'Yksityiskone', 'Privatfly', 'Privatfly', 'Jet privado', 'Jato privado'],
  car: ['Sports car', 'Sportbil', 'Sportwagen', 'Urheiluauto', 'Sportsbil', 'Sportsvogn', 'Deportivo', 'Desportivo'],
  heli: ['Helicopter', 'Helikopter', 'Hubschrauber', 'Helikopteri', 'Helikopter', 'Helikopter', 'Helicóptero', 'Helicóptero'],
  sled: ['Snowmobile', 'Snöskoter', 'Schneemobil', 'Moottorikelkka', 'Snøscooter', 'Snescooter', 'Moto de nieve', 'Mota de neve']
};
const HANGAR = ['SANTA FALCON · HANGAR', 'TOMTEFALKENS HANGAR', 'HANGAR SANTA-FALKE', 'JOULUPUKIN HAUKAN HALLI', 'NISSEFALKENS HANGAR', 'JULEMANDSFALKENS HANGAR', 'HANGAR DEL HALCÓN DE PAPÁ NOEL', 'HANGAR DO FALCÃO DO PAI NATAL'];
export const name = k => NAMES[k][0];   // 7 Dec: the names themselves are always in English, in every language

function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function fit(g, text, font, maxW, size) { let s = size; do { g.font = font.replace('#', s); s -= 2; } while (g.measureText(text).width > maxW && s > 12); }
function star(g, x, y, r, fill) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = fill; g.fill(); }

// a white enamel plate with a gold double border: the name, and what it is, underneath
function plateTex(k) {
  return tex(1024, 400, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#f1ece1'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const gold = g.createLinearGradient(0, 0, W, H); gold.addColorStop(0, '#b8862f'); gold.addColorStop(0.45, '#f3d27a'); gold.addColorStop(1, '#a87420');
    g.strokeStyle = gold; g.lineWidth = 22; g.strokeRect(11, 11, W - 22, H - 22); g.lineWidth = 4; g.strokeRect(38, 38, W - 76, H - 76);
    star(g, W / 2, 92, 26, gold);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1b2a52';
    const nm = name(k); fit(g, nm, '600 #px Georgia, serif', W - 140, 104); g.fillText(nm, W / 2, 210);
    g.fillStyle = '#9a7428'; g.font = 'italic 40px Georgia, serif'; g.fillText(pick(KIND[k]), W / 2, 302);
  });
}
// a plate on a gold post: x, z on the ground, facing ry (0 = towards +z)
export function plate(scene, k, x, z, ry, y0 = 0) {
  const g = new THREE.Group(); g.position.set(x, y0, z); g.rotation.y = ry; scene.add(g);
  const goldM = new THREE.MeshStandardMaterial({ color: 0xd9ae55, metalness: 0.8, roughness: 0.3, emissive: 0x3a2a08 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.0, 16), goldM); post.position.y = 0.5; g.add(post);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.05, 24), goldM); foot.position.y = 0.025; g.add(foot);
  const front = new THREE.MeshStandardMaterial({ map: plateTex(k), roughness: 0.35, metalness: 0, emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0 });
  front.emissive = new THREE.Color(0x2a2a2a);
  const back = new THREE.MeshStandardMaterial({ color: 0xf1ece1, roughness: 0.5 });
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.39, 0.03), [back, back, back, back, front, back]); board.position.y = 1.12; board.rotation.x = -0.32; g.add(board);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.43, 0.02), goldM); rim.position.set(0, 1.12, 0); rim.rotation.x = -0.32; rim.translateZ(-0.02); g.add(rim);
  return g;
}
// the name board over the horse's stall: carved oak, gold letters, and her name in the other languages underneath
export function horseSign() {
  const t = tex(1024, 420, (g, W, H) => {
    const wood = g.createLinearGradient(0, 0, 0, H); wood.addColorStop(0, '#6e4a2a'); wood.addColorStop(0.5, '#5a3a20'); wood.addColorStop(1, '#4a2f19'); g.fillStyle = wood; g.fillRect(0, 0, W, H);
    g.globalAlpha = 0.16; for (let i = 0; i < 70; i++) { g.strokeStyle = i % 2 ? '#2e1c0e' : '#8a6038'; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); const y = Math.random() * H; g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + 8, W * 0.6, y - 8, W, y + 4); g.stroke(); } g.globalAlpha = 1;
    const gold = g.createLinearGradient(0, 0, W, 0); gold.addColorStop(0, '#c9993f'); gold.addColorStop(0.5, '#f6dc8f'); gold.addColorStop(1, '#c08a32');
    g.strokeStyle = gold; g.lineWidth = 8; g.strokeRect(22, 22, W - 44, H - 44);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const nm = name('horse'); fit(g, nm, 'italic 700 #px Georgia, serif', W - 160, 170);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillText(nm, W / 2 + 4, 178); g.fillStyle = gold; g.fillText(nm, W / 2, 174);
    star(g, 110, 174, 26, gold); star(g, W - 110, 174, 26, gold);
    const others = [...new Set(NAMES.horse)].filter(n => n !== nm).join('  ·  ');
    g.font = 'italic 34px Georgia, serif'; g.fillStyle = '#f1dcae'; g.fillText(others, W / 2, 322);
  });
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.54, 0.04), [0, 0, 0, 0, 1, 0].map(i => i ? new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: 0x241608 }) : new THREE.MeshStandardMaterial({ color: 0x4a2f19, roughness: 0.8 }))));
  return g;
}
// big gold letters on the hangar's side, on a white band with a gold line above and below
export function hangarSign(len) {
  const text = HANGAR[0];   // 7 Dec: always in English
  const t = tex(2048, 256, (g, W, H) => {
    g.fillStyle = '#f7f3ea'; g.fillRect(0, 0, W, H);
    const gold = g.createLinearGradient(0, 0, 0, H); gold.addColorStop(0, '#f3d27a'); gold.addColorStop(1, '#b8862f');
    g.fillStyle = gold; g.fillRect(0, 14, W, 10); g.fillRect(0, H - 24, W, 10);
    g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, text, '700 #px Georgia, serif', W - 300, 150);
    const ink = g.createLinearGradient(0, 40, 0, H - 40); ink.addColorStop(0, '#c99a3a'); ink.addColorStop(1, '#8a5c14');   // 6 Dec (night): deeper gold with a navy edge, so the name stands out
    g.fillStyle = '#1b2a52'; g.fillText(text, W / 2 + 4, H / 2 + 6); g.lineWidth = 5; g.strokeStyle = '#1b2a52'; g.strokeText(text, W / 2, H / 2); g.fillStyle = ink; g.fillText(text, W / 2, H / 2);
    const w = g.measureText(text).width; star(g, W / 2 - w / 2 - 80, H / 2, 46, gold); star(g, W / 2 + w / 2 + 80, H / 2, 46, gold);
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(len, len / 8), new THREE.MeshBasicMaterial({ map: t, fog: false, toneMapped: false, side: THREE.FrontSide }));   // 7 Dec: always at its lightest - no fog, no night, no dimming   // 7 Dec: a bit brighter; 6 Dec (night): lit from within, so it reads at night and on a phone
}
