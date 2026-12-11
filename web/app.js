import * as THREE from 'three';
// 7 Dec (evening): pictures load through <img>, outside fetch: if the host refuses one (429, too many requests at once),
// try it again after a short, growing wait, up to five times, before giving up.
{ const L0 = THREE.ImageLoader.prototype.load;
  THREE.ImageLoader.prototype.load = function (url, onLoad, onProgress, onError) {
    let tries = 0; const self = this;
    const once = done => L0.call(self, url, img => { done(); if (onLoad) onLoad(img); }, onProgress, e => { done(); if (tries++ < 5) setTimeout(go, 600 * 2 ** tries * (0.75 + Math.random() * 0.5)); else if (onError) onError(e); });
    /* 7 Dec (night): pictures wait their turn in index.html's download queue too (6 at a time), so 60+ shelf pictures never
       arrive at the host in one burst */
    const go = () => window.__netSlot && !/^(data|blob):/.test(url) ? window.__netSlot(() => new Promise(res => once(res))) : once(() => {});
    go(); return null; }; }
// 8 Dec: phones – big pictures are scaled down before they go to the graphics chip (1024 px at most; 512 after the picture was
// lost once), so the manor needs far less memory and the browser doesn't throw the page out. Both ways three.js loads pictures.
{ const lowMem = (() => { try { return !!sessionStorage.getItem('stm-manor-lowmem'); } catch (e) { return false; } })();
  const cap = () => Comfort.touch ? (lowMem ? 512 : 1024) : 0;
  const L1 = THREE.ImageLoader.prototype.load;
  THREE.ImageLoader.prototype.load = function (url, onLoad, onProgress, onError) {
    return L1.call(this, url, img => { const c = cap(), w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, m = Math.max(w, h);
      if (c && m > c) { try { const k = c / m, cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k)); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); img = cv; } catch (e) {} }
      if (onLoad) onLoad(img); }, onProgress, onError); };
  const B0 = THREE.ImageBitmapLoader.prototype.load;
  THREE.ImageBitmapLoader.prototype.load = function (url, onLoad, onProgress, onError) {
    return B0.call(this, url, bmp => { const c = cap(), m = bmp ? Math.max(bmp.width, bmp.height) : 0;
      if (c && m > c && typeof createImageBitmap === 'function') { const k = c / m;
        createImageBitmap(bmp, { resizeWidth: Math.max(1, Math.round(bmp.width * k)), resizeHeight: Math.max(1, Math.round(bmp.height * k)), resizeQuality: 'medium' }).then(s => { try { bmp.close(); } catch (e) {} if (onLoad) onLoad(s); }, () => { if (onLoad) onLoad(bmp); });
      } else if (onLoad) onLoad(bmp); }, onProgress, onError); }; }
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
import * as Deco from './decorate.js';
import * as Furn from './furniture.js';
import * as Lotus from './lotus.js';
import * as Extinguisher from './extinguisher.js';
import * as Books from './bookcases.js';
import * as Lift from './lift.js';
import { buildFacade } from './facade.js';
import * as Paint from './paintings.js';
import * as Stones from './stoneroom.js';
import * as Cards from './cardroom.js';
import * as Tfd from './tfdroom.js';
import * as I18n from './i18n.js';
import * as Labels from './labels.js';
import * as Kitten from './kitten.js';
import * as Mailbox from './mailbox.js';
import * as WelcomeSign from './welcomesign.js';   /* 11 Dec: the hanging welcome sign across from the mailbox */
import * as ChildFacts from './childfacts.js';
import * as RoomFacts from './roomfacts.js';   // 6 Dec: fact flyers in the rooms   // 6 Dec: the flyer by the Santa Tree
import * as SpaceLift from './spacelift.js';
import * as Names from './nameplates.js';
import * as Houses from './houses.js';
import * as Hay from './hay.js';
import * as Music from './music.js';
import * as Advice from './advice.js';
import * as Wonder from './wonderland.js';
import * as Closet from './closet.js';
import * as Hatch from './trapdoor.js';   // 7 Dec (evening): the hatch in the dining room floor   // 7 Dec: the Sleep Closet in the white bedroom
import * as Piano from './piano.js';   // 7 Dec: the Worst Advise AI laptop in the salon   // 7 Dec: the snorting hay in the stable
import * as Travel from './travel.js';
import * as Aqua from './aquarium.js';
import * as Slide from './slide.js';
import * as Giant from './giantshark.js';   /* 11 Dec: the giant shark in the aquarium */   /* 9 Dec: the hatch is a water slide */
import * as Fear from './fearwood.js';
import * as LibCab from './libcab.js';
import * as WishWell from './wishwell.js';
import * as Snowballs from './snowballs.js';
import * as Tickle from './tickle.js';
import * as BedCurtains from './bedcurtains.js';
import * as GymFun from './gymfun.js';
import * as Balls from './balls.js';
import * as Share from './share.js';
import * as SpaPool from './spapool.js';
import * as Lights from './lights.js';
import * as Remote from './remote.js';
import * as Runner from './stairrunner.js';
import * as Wings from './siderooms.js';
import * as GardenModels from './gardenmodels.js';
import * as Cafe from './cafe.js';
import * as Cottages from './cottages.js';
import * as Kitchen from './kitchen.js';
import * as Fortune from './fortune.js';
import * as Dine from './diningtable.js';
import * as Vacuum from './vacuum.js';   /* 9 Dec: the red robot vacuum in the kitchen */   /* 9 Dec: move or clear the things on the dining table */   /* 9 Dec: fortune cookies on the dining table */
import * as Milkshake from './milkshake.js';
import * as Salon from './salon.js';
import * as Speaker from './speaker.js';
import * as Cushions from './cushions.js';
import * as Hoop from './hoop.js';
import * as Bedroom from './bedroom.js';
import * as Gallery from './gallery.js';
import * as Roof from './rooftop.js';
import * as Xin from './xinroom.js';
const roof = { y: null, air: false, t: 0 };   // 5 Dec: on the roof top (y = feet height) and gliding down
const NOFLOW = { dy: 0, speed: 1 }, calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches; let bedroomFlow = NOFLOW;
import * as Looks from './looks.js';
import * as HallFire from './hallfire.js';
import * as Bulbs from './flyerbulbs.js';
import * as Glitter from './glitter.js';
import * as FactCabinets from './factcabinets.js';
import * as GardenFacts from './gardenfacts.js';   // 6 Dec (evening): ten more facts round the garden, behind lit bulbs   // 6 Dec (evening): the medicine and venom cabinets upstairs   // 6 Dec (evening): the garden spruces glitter now and then   // 6 Dec: yellow bulbs where the fact flyers are
import * as Curtains from './curtains.js';
import * as Portal from './portal.js';
import * as CeilHatch from './ceilhatch.js';
import * as DoorGlow from './doorglow.js';
import * as Later from './later.js';
import * as Weather from './weather.js';
import * as Comfort from './comfort.js';
import * as Plan from './plan.js';
import * as Doors from './doors.js';
import * as Heli from './heli.js';
import * as Valley from './valley.js';
import * as Jet from './jet.js';
import * as Pump from './pump.js';   // 6 Dec: the water pump by the garden path   // 5 Dec (night): the Gulfstream
import * as Car from './car.js';
import * as Sled from './sled.js';   // 6 Dec: Valkyrie, the snowmobile
import * as Flowers from './flowers.js';

const $ = s => document.querySelector(s);
const canvas = $('#c'), hint = $('#hint'), actionBtn = $('#action'), fadeEl = $('#fade');
const jumpSel = $('#jump'), fastBtn = $('#fast'), fullBtn = $('#full');
const loaderEl = $('#loader'), barEl = $('#bar i'), ltxt = $('#ltxt');

function fail(msg) { const e = $('#err'); e.hidden = false; e.textContent = msg; console.error(msg); }

// ---------------------------------------------------------------- renderer
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !Comfort.touch, powerPreference: 'high-performance' }); renderer.localClippingEnabled = true;   /* 11 Dec: the tall lanterns are cut from two copies */   /* 8 Dec: no multisampled back buffer on phones – the picture goes through the composer anyway, and it saves memory */
} catch (e) { fail('This walkthrough needs WebGL. Try another browser or device.'); throw e; }
let DPR = Math.min(window.devicePixelRatio || 1, 1.5);
renderer.setPixelRatio(DPR);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 1.0;

const camera = new THREE.PerspectiveCamera(62, 1, 0.05, 400);
camera.rotation.order = 'YXZ';

// ---------------------------------------------------------------- helpers
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...o });
const glow = (color, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) });
function add(scene, geo, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); scene.add(m); return m; }
function boxAt(scene, w, h, d, mat, x, y, z) { return add(scene, new THREE.BoxGeometry(w, h, d), mat, x, y + h / 2, z); }
let seed = 87328;
const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;

function canvasTex(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8; return t;
}

// ================================================================ GARDEN
const garden = new THREE.Scene();
garden.background = null;   // 5 Dec: a sky dome instead, so the hall can show through the open front doors
const skyDome = (() => { const sky = new THREE.Mesh(new THREE.SphereGeometry(320, 24, 12), new THREE.MeshBasicMaterial({ color: 0x070b18, side: THREE.BackSide, fog: false, depthWrite: false })); sky.renderOrder = -10; garden.add(sky); return sky; })();
garden.fog = new THREE.FogExp2(0x0b1226, 0.016);
const gardenHemi = new THREE.HemisphereLight(0x8fa6d9, 0x2b2f45, 0.9); garden.add(gardenHemi);
const moon = new THREE.DirectionalLight(0xb9c8ff, 0.9); moon.position.set(-30, 50, 20); garden.add(moon);

const snowTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#dfe6f5'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { const v = 200 + rnd() * 55 | 0; g.fillStyle = `rgba(${v},${v + 4},255,.35)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
}, [40, 40]);
const M4c = new THREE.Matrix4(), Qc = new THREE.Quaternion();
const stoneTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#7e7b8c'; g.fillRect(0, 0, w, h);
  const rows = 8, cols = 4;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const off = r % 2 ? w / cols / 2 : 0, x = c * w / cols + off, y = r * h / rows;
    const v = 150 + rnd() * 40 | 0; g.fillStyle = `rgb(${v},${v - 4},${v + 10})`;
    g.fillRect(x + 3, y + 3, w / cols - 6, h / rows - 6); g.fillRect(x + 3 - w, y + 3, w / cols - 6, h / rows - 6);
  }
  g.fillStyle = 'rgba(235,240,255,.55)'; for (let i = 0; i < 500; i++) g.fillRect(rnd() * w, rnd() * h, 3, 2);
}, [1, 12]);

const P = { cream: 0xe8c5a1, white: 0xf1ece4, trim: 0xf6e3c8, roof: 0x9aa6c6, snow: 0xe8eefc, red: 0x830f26, wood: 0x6e3a1c, metal: 0x28242c, green: 0x1f3a31, glass: 0xffc27a };
const groundMat = std(0xffffff, { map: snowTex, roughness: 0.95 });
const ground = add(garden, new THREE.PlaneGeometry(260, 260), groundMat); ground.rotation.x = -Math.PI / 2;
const pathMat = std(0xffffff, { map: stoneTex, roughness: 0.9 });
// 6 Dec (evening): the paths are laid with real-looking flagstones now: grey, slate and brown stones of different sizes, damp
// patches, snow packed into the joints and lying here and there (st/garden/path_stone*.webp, 3 m a tile, with a relief map)
const pathLoader = new THREE.TextureLoader();
function path(x, z, w, d) { const a = pathLoader.load('st/garden/path_stone.webp'), n = pathLoader.load('st/garden/path_stone_n.webp'); a.colorSpace = THREE.SRGBColorSpace;   // each its own copy (the browser fetches the picture once)
  for (const t of [a, n]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(w / 3, d / 3); }
  const m = add(garden, new THREE.PlaneGeometry(w, d), std(0xffffff, { map: a, normalMap: n, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.82, emissive: 0xffffff, emissiveMap: a, emissiveIntensity: 0.12 }), x, 0.012 + (path.n = (path.n || 0) + 1) * 0.002, z); m.rotation.x = -Math.PI / 2; }   // each a hair higher, so crossings do not flicker
path(0, 21.2, 3.4, 37.6);          // main path z 2.4..40
path(0, 11, 46, 2.2);              // cross path
path(-23.1, 5.5, 2.2, 9); path(23.1, 5.5, 2.2, 9);
// --- the road into the woods (4 Dec): from the end of the path it winds off between the spruces and into the dark
const ROAD_Z0 = 39.6, ROAD_Z1 = 118;
const roadX = z => z < 44 ? 0 : 5.5 * (1 - Math.cos((z - 44) / 17)) - 0.9 * Math.sin((z - 44) / 9);
const onRoad = (x, z) => z > 36 && z < ROAD_Z1 && Math.abs(x - roadX(z)) < 2.1;
{
  const snowRoad = canvasTex(256, 512, (g, w, h) => {
    g.fillStyle = '#c9cfdc'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) { const v = 170 + rnd() * 70 | 0; g.fillStyle = `rgba(${v},${v + 4},${v + 14},.5)`; g.fillRect(rnd() * w, rnd() * h, 2, 2 + rnd() * 5); }
    for (const cx of [0.3, 0.7]) { const gr = g.createLinearGradient(w * (cx - 0.08), 0, w * (cx + 0.08), 0);   // two wheel ruts of trodden snow and gravel
      gr.addColorStop(0, 'rgba(120,112,108,0)'); gr.addColorStop(0.5, 'rgba(112,104,100,.55)'); gr.addColorStop(1, 'rgba(120,112,108,0)'); g.fillStyle = gr; g.fillRect(w * (cx - 0.08), 0, w * 0.16, h);
      for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(90,84,80,${0.2 + rnd() * 0.3})`; g.fillRect(w * cx + (rnd() - 0.5) * w * 0.1, rnd() * h, 2, 3); } }
    for (const e of [0, 1]) { const gr = g.createLinearGradient(e ? w : 0, 0, e ? w * 0.85 : w * 0.15, 0); gr.addColorStop(0, 'rgba(238,242,252,1)'); gr.addColorStop(1, 'rgba(238,242,252,0)'); g.fillStyle = gr; g.fillRect(e ? w * 0.85 : 0, 0, w * 0.15, h); }
  });
  snowRoad.wrapS = snowRoad.wrapT = THREE.RepeatWrapping;
  const N = 160, W = 4.4, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const z = ROAD_Z0 + (ROAD_Z1 + 4 - ROAD_Z0) * i / N, x = roadX(z), dx = (roadX(z + 0.1) - x) / 0.1, l = Math.hypot(dx, 1), nx = 1 / l, nz = -dx / l;
    pos.push(x - nx * W / 2, 0.014, z - nz * W / 2, x + nx * W / 2, 0.014, z + nz * W / 2); uv.push(0, (z - ROAD_Z0) / 6, 1, (z - ROAD_Z0) / 6);
    if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); rg.setIndex(idx); rg.computeVertexNormals();
  garden.add(new THREE.Mesh(rg, std(0xffffff, { map: snowRoad, roughness: 0.95 })));
  // ploughed snowbanks along both sides
  const bank = new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), bm = std(0xe6ebf7, { roughness: 0.97 });
  const banks = [];
  for (let z = 41; z < ROAD_Z1 + 4; z += 1.6) for (const sd of [-1, 1]) banks.push([roadX(z) + sd * (2.6 + rnd() * 0.3), z + rnd() * 0.6, 0.9 + rnd() * 0.5, 0.35 + rnd() * 0.25]);
  const ib = new THREE.InstancedMesh(bank, bm, banks.length);
  banks.forEach(([x, z, r, h], i) => { M4c.compose(new THREE.Vector3(x, 0, z), Qc.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 3), new THREE.Vector3(r * 0.8, h, r * 1.3)); ib.setMatrixAt(i, M4c); });
  garden.add(ib);
}

const colliders = [];               // {x0,x1,z0,z1} or {x,z,r}
const rect = (x0, x1, z0, z1) => colliders.push({ x0, x1, z0, z1 });
const circ = (x, z, r) => colliders.push({ x, z, r });

// --- manor (built in facade.js, after Mathilda's picture of the snowy Swedish manor)
const manorStart = garden.children.length;
const { doors, spots: facadeSpots } = buildFacade(garden, { std, glow, rect, circ, P, colliderGate: c => colliders.push(c) });
Cafe.gates(facadeSpots.parasol).forEach(c => colliders.push(c));
Fear.sign(garden); for (const sx of [-1.65, 1.65]) circ(Fear.SIGN.x + sx, Fear.SIGN.z, 0.14);   // 7 Dec: the sign to the Wood of Fear, behind the house   // 5 Dec: the café chairs and table move about
Cottages.build(garden, facadeSpots.wings);
Houses.build({ scene: garden, wings: facadeSpots.wings, colliders }); { const hg = Hoop.build({ scene: garden, colliders }); Balls.build({ scene: garden, hoop: hg, rim: new THREE.Vector3(Hoop.AT.x, 3.05, Hoop.AT.z + 0.99), board: { x: Hoop.AT.x, w: 1.8, y0: 2.62, y1: 3.68, z: Hoop.AT.z + 0.64 }, spots: [[-3.0, 15.35], [-3.4, 14.95], [-2.95, 14.55]], ground: (x, z) => gardenHeight(x, z) }); Balls.onSay(t => { hint.textContent = t; }); }   /* 9 Dec: three basketballs by the lantern */ GymFun.build({ scene: garden, colliders, room: { x0: -28.7, x1: -21.2, z0: -9.45, z1: -0.6 }, at: { x: -27.1, z: -8.75, r: 0 }, plants: Houses.GYM_PLANTS, yoga: Houses.YOGA });   // 9 Dec: the gym's step ladder and the dumbbells' red cloud   // 9 Dec: a basketball hoop between the main house and the gym   // 5 Dec: the gym & spa (west) and the stable (east)
Hay.build(garden, colliders);   // 7 Dec: the snorting hay pile, front-left in the stable
// everything of the manor except the front steps; hidden when the garden is drawn behind the hall's open front doors
const manorParts = garden.children.slice(manorStart).filter(o => !o.userData.keep && new THREE.Box3().setFromObject(o).max.z < 1.35);
// --- lanterns
const lanterns = [];
const lampGlass = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.55, 0.06) }) /* 5 Dec: warm amber, saturated so it stays amber after tone mapping */, postMat = std(P.metal, { roughness: 0.6 });
function lantern(x, z) {   // 5 Dec: the iron lantern itself is the Blender model (gardenmodels.js)
  const tall = z === 35 ? 2 : 1, v = new THREE.Vector3(x, 1.48 * tall, z); v.tall = tall;   /* 11 Dec: the two lanterns just before the mailbox and the welcome sign, at double height (Mathilda) */
  colliders.push({ x, z, r: 0.25, post: true }); lanterns.push(v);   /* 11 Dec: a slim post – the Snowcrawler may pass closer */
}
for (let z = 5; z <= 38; z += 5) { if (z === 30) continue; lantern(-2.3, z); lantern(2.3, z); }   /* 11 Dec: the pair at z 30 made way for the mailbox and the welcome sign (Mathilda) */
// 7 Dec: a glade opens off the garden behind the decorated spruce, past the bulbs, to the wishing well at its end
const WELL = { x: -31, z: 40 }, GLADE_A = { x: -12, z: 30.5 };
function inGlade(x, z, pad = 0) {
  const ax = WELL.x - GLADE_A.x, az = WELL.z - GLADE_A.z, t = Math.max(0, Math.min(1, ((x - GLADE_A.x) * ax + (z - GLADE_A.z) * az) / (ax * ax + az * az)));
  return Math.hypot(x - GLADE_A.x - ax * t, z - GLADE_A.z - az * t) < 6.5 + pad || Math.hypot(x - WELL.x, z - WELL.z) < 9 + pad;
}
WishWell.build(garden, WELL.x, WELL.z, Math.atan2(GLADE_A.x - WELL.x, GLADE_A.z - WELL.z)); circ(WELL.x, WELL.z, 1.55);   // 7 Dec: the wishing well, facing the way you come
{ const c = Tickle.build(garden); circ(c.x, c.z, c.r); }   // 9 Dec: the tickle plant by the path
Snowballs.build(garden, -12.4, 26.2, 0.4, WELL); circ(-12.4, 26.2, 0.75);   // 7 Dec: a pile of snowballs to throw into the well
for (const t of [0.3, 0.55, 0.8]) for (const sd of [-1, 1]) { const ax = WELL.x - GLADE_A.x, az = WELL.z - GLADE_A.z, L = Math.hypot(ax, az); lantern(GLADE_A.x + ax * t - az / L * sd * 3.2, GLADE_A.z + az * t + ax / L * sd * 3.2); }
for (const z of [44, 51]) for (const sd of [-1, 1]) lantern(roadX(z) + sd * 2.45, z);
for (const x of [-3.2, 3.2]) lantern(x, 4.7);
const lampLights = [];
for (let i = 0; i < 8; i++) { const l = new THREE.PointLight(0xffb36b, 6, 9, 1.6); garden.add(l); lampLights.push(l); }
{ const hm = new THREE.MeshBasicMaterial({ visible: false }); const hits = lanterns.map(v => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6), hm); m.position.copy(v); garden.add(m); return m; });
  Lights.gardenReady({ glass: lampGlass, lights: lampLights, hits }); }
const doorLight = new THREE.PointLight(0xffc98a, 6, 10, 1.6); doorLight.position.set(0, 4.2, 3.2); garden.add(doorLight);

// --- trees (instanced)
function pineGeo(snowy) {
  // a spruce: seven drooping tiers, each with a cap of snow
  const parts = [], N = 7;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), r = 1.0 - 0.82 * t, y = 0.12 + t * 0.78, h = 0.26 - 0.08 * t;
    const g = snowy ? new THREE.ConeGeometry(r * 0.78, h * 0.42, 14, 1, true) : new THREE.ConeGeometry(r, h, 14, 2);
    const pos = g.attributes.position;
    for (let k = 0; k < pos.count; k++) {            // ragged, drooping edges
      const px = pos.getX(k), pz = pos.getZ(k), rr = Math.hypot(px, pz), a = Math.atan2(pz, px);
      if (rr > 0.05) { const j = 1 + 0.12 * Math.sin(a * 7 + i * 1.7); pos.setX(k, px * j); pos.setZ(k, pz * j); pos.setY(k, pos.getY(k) - (rr / Math.max(r, 0.01)) * 0.03 * (1 + Math.sin(a * 5 + i))); }
    }
    g.computeVertexNormals(); g.translate(0, y + (snowy ? h * 0.42 : h / 2), 0); parts.push(g);
  }
  if (!snowy) { const tr = new THREE.CylinderGeometry(0.04, 0.07, 0.2, 6); tr.translate(0, 0.1, 0); parts.push(tr); }
  return mergeGeometries(parts.map(g => g.toNonIndexed()));
}
const pineG = pineGeo(false), pineS = pineGeo(true);
const forest = [];
for (let i = 0; i < 300; i++) {
  const a = rnd() * Math.PI * 2, r = 46 + rnd() * 34, x = Math.sin(a) * r, z = -6 + Math.cos(a) * r;
  forest.push([x, z, 5 + rnd() * 6]);
}
for (const [x, z] of [[-34, 30], [34, 30], [-36, 14], [36, 14], [-30, -18], [30, -18], [-40, 0], [40, 0]]) forest.push([x, z, 6 + rnd() * 3]);
for (let i = forest.length - 1; i >= 0; i--) { const [x, z, h] = forest[i]; if (z > 34 && Math.abs(x - roadX(z)) < 3.6 + h * 0.42) forest.splice(i, 1); }   // the road runs between the trees
for (let z = 44; z < ROAD_Z1 + 10; z += 2.6) for (const sd of [-1, 1]) { const h = 6 + rnd() * 5; forest.push([roadX(z) + sd * (3.4 + h * 0.42 + rnd() * 1.5), z + rnd() * 1.5, h]); }
for (let i = 0; i < 160; i++) { const z = 45 + rnd() * (ROAD_Z1 - 40), sd = rnd() < 0.5 ? -1 : 1, h = 6 + rnd() * 6; forest.push([roadX(z) + sd * (4 + h * 0.42 + rnd() * 16), z, h]); }
for (let i = forest.length - 1; i >= 0; i--) if (Math.hypot(forest[i][0] - Heli.PAD.x, forest[i][1] - Heli.PAD.z) < 26) forest.splice(i, 1);   // 5 Dec: a clearing for the helipad
Car.buildRoute(roadX);   // 5 Dec (evening): the road on to the city, and room for the carport
for (let i = forest.length - 1; i >= 0; i--) { const [x, z, h] = forest[i]; if (Math.hypot(x - Car.PORT.x, z - Car.PORT.z) < 12 || Jet.clears(x, z, h * 0.5) || (z > 100 && Car.routeDist(x, z) < 5 + h * 0.42)) forest.splice(i, 1); }
for (let i = forest.length - 1; i >= 0; i--) { const [x, z, h] = forest[i]; if (inGlade(x, z, 2 + h * 0.45)) forest.splice(i, 1); }   // 7 Dec: the glade to the wishing well
// 6 Dec: a few snowy spruces between the carport and the hangar
for (const [x, z, h] of [[-36.5, 9.5, 6.5], [-39.5, 15.5, 8], [-36.8, 21.5, 6], [-41.5, 23.5, 7.5], [-42.5, 7, 7], [-40, 28.5, 6.5]]) { forest.push([x, z, h]); circ(x, z, h * 0.12 + 0.3); }
const deco = [[-17.5, 24.0, 4.7] /* 7 Dec: moved to the right of the view from the snowballs, so the wishing well is seen; still clear of the carport and the car */, [8, 22, 4.7], [-7.3, 7.2, 3.8], [12.0, 8.1, 3.8] /* 7 Dec (evening): out towards the path, clear of the parasol and chairs */, [-26.5, 9.3, 3.2], [23.4, 22.2, 3.2],   /* 5 Dec (evening): the east one stands in the helipad view, to the right, clear of the pad */ [-15, 8.4, 2.9], [15, 8.4, 2.9]];
const allTrees = forest;   // 5 Dec: the decorated garden spruces are the Blender model (gardenmodels.js)
const imG = new THREE.InstancedMesh(pineG, std(0x1f3b2c, { roughness: 0.9 }), allTrees.length);
const imS = new THREE.InstancedMesh(pineS, std(0xe9eefa, { roughness: 0.95, side: THREE.DoubleSide }), allTrees.length);
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion();
allTrees.forEach(([x, z, h], i) => {
  M4.compose(new THREE.Vector3(x, 0, z), Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6), new THREE.Vector3(h * 0.42, h, h * 0.42));
  imG.setMatrixAt(i, M4); imS.setMatrixAt(i, M4);
});
garden.add(imG, imS);
deco.forEach(([x, z, h]) => circ(x, z, h * 0.36));
Bulbs.add(garden, { x: RoomFacts.FOREST_AT.x, z: RoomFacts.FOREST_AT.z, where: 'garden', open: () => RoomFacts.showForest(), pooled: true });
Bulbs.add(garden, { x: RoomFacts.CONFLICT_AT.x, z: RoomFacts.CONFLICT_AT.z, where: 'garden', open: () => RoomFacts.showConflict(), pooled: true }); circ(RoomFacts.CONFLICT_AT.x, RoomFacts.CONFLICT_AT.z, 0.25);   // 7 Dec: children in conflict, by the stable
Bulbs.add(garden, { x: RoomFacts.BALL_AT.x, z: RoomFacts.BALL_AT.z, where: 'garden', open: () => RoomFacts.showBall(), pooled: true }); circ(RoomFacts.BALL_AT.x, RoomFacts.BALL_AT.z, 0.25);   // 9 Dec: why grown-ups play ball, by the hoop
Bulbs.add(garden, { x: RoomFacts.HABITS_AT.x, z: RoomFacts.HABITS_AT.z, y0: 0.5, where: 'garden', open: () => RoomFacts.showHabits(), pooled: true }); circ(RoomFacts.HABITS_AT.x, RoomFacts.HABITS_AT.z, 0.25);   // 7 Dec: habits, in the gym
Bulbs.add(garden, { x: 0.8, z: 23.5, where: 'garden', open: () => Mailbox.showFact(), pooled: true });   /* 8 Dec: on the path up to the house – and you walk straight through it, nothing on the path stops you */   // 7 Dec: the mailbox's flyer in a bulb
Bulbs.add(garden, { x: Pump.AT.x + 1.1, z: Pump.AT.z + 0.5, where: 'garden', open: () => Pump.showFact(), pooled: true }); circ(Pump.AT.x + 1.1, Pump.AT.z + 0.5, 0.25);   // and the water pump's
for (const f of GardenFacts.LIST) { Bulbs.add(garden, { x: f.x, z: f.z, where: 'garden', open: f.show, pooled: true }); circ(f.x, f.z, 0.25); }   // click the bulb for the fact
circ(RoomFacts.FOREST_AT.x, RoomFacts.FOREST_AT.z, 0.25);   // 6 Dec (evening): the forest flyer's bulb
Glitter.build(garden, [...deco.map(([x, z, h]) => [x, z, h, 70]), ...forest.filter(([x, z]) => Math.hypot(x, z + 6) < 62).map(([x, z, h]) => [x, z, h, 30])]);
Pump.build(garden, { collide: (x, z, r) => circ(x, z, r), say: m => { hint.textContent = m; } });
Mailbox.build(garden, { collide: (x, z, r) => circ(x, z, r) }); WelcomeSign.build(garden, (x, z, r) => colliders.push({ x, z, r, post: true }));
{ for (const [x, z] of [[Mailbox.AT.x, Mailbox.AT.z], [WelcomeSign.AT.x + 0.5, WelcomeSign.AT.z]]) for (const [dx, dz, y] of [[0.2, 1.6, 2.2], [-0.4, -1.5, 2.4]]) {   /* 11 Dec: a soft warm light on the mailbox and the welcome sign, from the front and from behind */
    const l = new THREE.PointLight(0xffd6a0, 3.2, 4.2, 1.5); l.position.set(x + dx, y, z + dz); garden.add(l); } }   // 6 Dec: Santa's mailbox by the gate
// 6 Dec: name plates by the Snowcrawler's carport and the Airspeeder's pad (the Falcon's is in the hangar)
{ const pg = Names.plate(garden, 'car', Car.PORT.x + 3.4, Car.PORT.z, Math.PI / 2, -0.016); const [post, foot, board, rim] = pg.children;   // 6 Dec: hangs from the carport's front edge, 1.8 times bigger
  post.visible = foot.visible = false; board.rotation.x = rim.rotation.x = 0; rim.position.set(0, 1.12, -0.02); pg.scale.setScalar(1.8);
  for (const sx of [-0.4, 0.4]) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.13, 6), rim.material); ch.position.set(sx, 1.378, -0.01); pg.add(ch); }
  // 6 Dec (evening): Christmas lights round the sign, and the sign lit a little from within, so the name reads in the dark
  { const f = board.material[4]; f.emissive.setHex(0xffffff); f.emissiveMap = f.map; f.emissiveIntensity = 0.55; f.needsUpdate = true; }
  { const pts = [], W = 0.54, H = 0.23, N = 30; for (let i = 0; i < N; i++) { const t = i / N * 2 * (W + H) * 2, per = 2 * (W * 2 + H * 2); let d = (i / N) * per, x, y;
      if (d < 2 * W) { x = -W + d; y = H; } else if ((d -= 2 * W) < 2 * H) { x = W; y = H - d; } else if ((d -= 2 * H) < 2 * W) { x = W - d; y = -H; } else { d -= 2 * W; x = -W; y = -H + d; } pts.push([x, 1.12 + y, 0.03]); }
    const cols = [[2.2, 0.3, 0.25], [2.2, 1.7, 0.45], [0.4, 1.9, 0.5], [0.5, 0.9, 2.4], [2.1, 2.0, 1.7]], c = new THREE.Color();
    const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), pts.length); const M = new THREE.Matrix4();
    pts.forEach(([x, y, z], i) => { M.makeTranslation(x, y, z); bulbs.setMatrixAt(i, M); bulbs.setColorAt(i, c.setRGB(...cols[i % cols.length])); }); pg.add(bulbs);
    const lamp = new THREE.PointLight(0xffe2b0, 1.2, 3.2, 2); lamp.position.set(0, 1.12, 0.55); pg.add(lamp); } }
{ const pg = Names.plate(garden, 'sled', Sled.PARK.x + 2.4, Sled.PARK.z - 2.6, -0.4); const [post, , board, rim] = pg.children; post.scale.y = 1.65; post.position.y = 0.825; board.position.y += 0.65; rim.position.y += 0.65; }   // 6 Dec: a taller post, so the plate shows over Valkyrie
circ(Sled.PARK.x + 2.4, Sled.PARK.z - 2.6, 0.25); circ(Sled.PARK.x, Sled.PARK.z, 1.1); circ(Sled.PARK.x + 0.35, Sled.PARK.z - 1.3, 0.8); circ(Sled.PARK.x - 0.4, Sled.PARK.z + 1.2, 0.8);   // 6 Dec: Valkyrie
Names.plate(garden, 'heli', Heli.PAD.x - Heli.PAD.r - 1.2, Heli.PAD.z - 3.6, -Math.PI / 2 + 0.35); circ(Heli.PAD.x - Heli.PAD.r - 1.2, Heli.PAD.z - 3.6, 0.25);
GardenModels.build(garden, { lanterns, glass: lampGlass, trees: deco, spots: facadeSpots, rnd, onAdded: o => { if (o.position.z < 1.35) manorParts.push(o); } });
// fairy lights on the decorated garden trees: one string per tree, so each tree can be clicked off and on (5 Dec)
const treeLightMat = new THREE.PointsMaterial({ color: new THREE.Color(0xffc070).multiplyScalar(2), size: 0.11 });
const hitInvisible = new THREE.MeshBasicMaterial({ visible: false });
deco.forEach(([x, z, h], k) => {
  const pos = []; for (let i = 0; i < 90; i++) { const t = i / 90, rr = h * (0.43 * (1 - t) ** 0.92 + 0.035) * 0.88, a = i * 2.3; pos.push(x + Math.cos(a) * rr, h * (0.1 + 0.8 * t), z + Math.sin(a) * rr); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const pts = new THREE.Points(g, treeLightMat); garden.add(pts);
  const hit = new THREE.Mesh(new THREE.ConeGeometry(h * 0.4, h, 10), hitInvisible); hit.position.set(x, h / 2, z); garden.add(hit);
  Lights.register({ id: 'tree' + k, name: 'the lights on the tree', scene: 'garden', meshes: [hit], set: on => { pts.visible = on; } });
});
const FRONT_WORDS = { y: 4.36, z: 1.42 };
function goldWords(scene, words, x, y, z, w, h) {   // 6 Dec (evening): gold words outside on the white, over a door
  const c = document.createElement('canvas'); c.width = 2048; c.height = 256; const g = c.getContext('2d'); let fs = 230;
  do { g.font = `italic ${fs}px "Snell Roundhand","Brush Script MT","Segoe Script",cursive`; fs -= 8; } while (g.measureText(words).width > 1980 && fs > 100); g.textAlign = 'center'; g.textBaseline = 'middle';
  const gr = g.createLinearGradient(0, 30, 0, 230); gr.addColorStop(0, '#a87616'); gr.addColorStop(0.5, '#5a3804'); gr.addColorStop(1, '#b0801e');
  g.fillStyle = 'rgba(255,250,232,.85)'; g.fillText(words, 1024, 137); g.lineWidth = 10; g.strokeStyle = 'rgba(40,22,0,.9)'; g.strokeText(words, 1024, 132); g.fillStyle = gr; g.fillText(words, 1024, 132);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  m.position.set(x, y, z); scene.add(m); return m;
}
goldWords(garden, 'Hope & Possibility', 0, FRONT_WORDS.y, FRONT_WORDS.z, 2.6, 0.33);
goldWords(garden, 'Behavior shapes life', -23.1, 3.98, 0.33, 1.7, 0.22);   // over the Spa Gym's door
goldWords(garden, 'Pleasuresome hardship', 23.1, 3.98, 0.33, 1.7, 0.22);   // and the stable's
// the strings of lights on the house (garland, balcony wreath, window boxes) and the wall lanterns by the doors
for (const lg of facadeSpots.lightGroups) Lights.register({ id: lg.id, name: lg.name, scene: 'garden', meshes: [lg.hit], set: on => { lg.points.visible = on; } });
facadeSpots.wallLamps.forEach((m, k) => {
  const base = m.material.color.clone();
  const hit = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.9, 0.7), hitInvisible); hit.position.copy(m.position); garden.add(hit);
  Lights.register({ id: 'wallLamp' + k, name: 'the wall lantern', scene: 'garden', meshes: [hit, m], set: on => { m.material.color.copy(on ? base : new THREE.Color(0.1, 0.09, 0.08)); } });
});

// --- sky: stars + moon
let starPts = null;
{ const pos = []; for (let i = 0; i < 1400; i++) { const a = rnd() * Math.PI * 2, e = 0.08 + rnd() * 1.4, r = 180; pos.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  starPts = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xdfe6ff, size: 0.7, sizeAttenuation: true, fog: false })); garden.add(starPts); }
// 5 Dec: the moon goes through its phases, full to a thin crescent and back again, every five minutes
const moonCv = document.createElement('canvas'); moonCv.width = moonCv.height = 192;
const moonTex = new THREE.CanvasTexture(moonCv); moonTex.colorSpace = THREE.SRGBColorSpace;
const moonAlbedo = (() => { const n = 192, a = new Float32Array(n * n).fill(1); let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 26; k++) { const cx = r() * n, cy = r() * n, rad = 6 + r() * (k < 6 ? 38 : 12), dk = k < 6 ? 0.2 : 0.12;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const d = Math.hypot(x - cx, y - cy) / rad; if (d < 1) a[y * n + x] -= dk * (1 - d * d); } }
  return a; })();
let moonPhase = -1;
function drawMoon(theta) {      // theta 0 = full, PI/2 = half, near PI = a thin crescent
  const n = 192, g = moonCv.getContext('2d'), img = g.createImageData(n, n), d = img.data, c = Math.cos(theta);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x + 0.5) / n * 2 - 1, v = (y + 0.5) / n * 2 - 1, rr = u * u + v * v, i = (y * n + x) * 4;
    if (rr > 1) { d[i + 3] = 0; continue; }
    const lim = c * Math.sqrt(1 - v * v), soft = Math.min(1, Math.max(0, (lim - u) * 18 + 0.5)), al = moonAlbedo[y * n + x];
    const lit = soft * al, edge = Math.min(1, (1 - Math.sqrt(rr)) * 40);
    d[i] = 18 + 237 * lit; d[i + 1] = 22 + 222 * lit; d[i + 2] = 34 + 186 * lit; d[i + 3] = 255 * edge;
  }
  g.putImageData(img, 0, 0); moonTex.needsUpdate = true;
}
const moonDisc = add(garden, new THREE.CircleGeometry(6, 40), new THREE.MeshBasicMaterial({ map: moonTex, color: new THREE.Color(1, 1, 1).multiplyScalar(1.5), fog: false, transparent: true, depthWrite: false }), -60, 70, -120);
drawMoon(0);
moonDisc.lookAt(0, 0, 0);

// --- snowfall
const SNOW = 3000, snowPos = new Float32Array(SNOW * 3), snowVel = new Float32Array(SNOW);
for (let i = 0; i < SNOW; i++) { snowPos[i * 3] = (rnd() - 0.5) * 60; snowPos[i * 3 + 1] = rnd() * 22; snowPos[i * 3 + 2] = (rnd() - 0.5) * 60; snowVel[i] = 0.6 + rnd() * 0.9; }
const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const flake = canvasTex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ map: flake, size: 0.12, transparent: true, depthWrite: false, color: 0xffffff }));
snow.frustumCulled = false; garden.add(snow);
Valley.build(garden, { pad: Heli.PAD, clear: (x, z) => Car.routeDist(x, z) < 14 || Jet.clears(x, z, 20) });
Jet.build(garden, { say: m => { hint.textContent = m; }, fade: fn => fadeTo(fn), flash: () => { fadeEl.style.background = '#000'; fadeEl.style.opacity = 0.85; setTimeout(() => { fadeEl.style.opacity = 0; }, 250); }, onSpace: k => { spaceK = k; }, onHome: () => atGate() });   /* 8 Dec: Take me home ends at the garden gate */
Car.setup({ scene: garden, env: null, floor: (x, z) => gardenHeight(x, z), gardenOk: (x, z) => Math.hypot(x, z + 6) <= FOREST_R - 1.5 && !blocked(x, z, colliders, 0.95, 0.55), gardenEnd: (x, z) => Math.hypot(x, z + 6) <= FOREST_R - 0.8 && !blocked(x, z, colliders, 0.45), say: m => { hint.textContent = m; },
  fade: (fn, msg) => fadeTo(fn, msg), onDone: btn => { if (btn) return atGate(); player.x = Car.PORT.x + 4.6; player.z = Car.PORT.z + 2.2; player.yaw = -2.0; player.pitch = -0.05; } });
let sledCols_ = null; const sledCols = () => sledCols_ || (sledCols_ = colliders.filter(c => !(c.r !== undefined && Math.hypot(c.x - Sled.PARK.x, c.z - Sled.PARK.z) < 1.6)));   // (not the sled's own spot)
Sled.setup({ scene: garden, groundMat, trees: allTrees, bend: [imG, imS], routeDist: (x, z) => Car.routeDist(x, z), blocked: (x, z) => (x > Car.PORT.x - 3.7 && x < Car.PORT.x + 3.7 && z > Car.PORT.z - 2.5 && z < Car.PORT.z + 2.5) || blocked(x, z, sledCols(), 0.7),   /* 6 Dec (evening): and round the carport, not through the car */ say: m => { hint.textContent = m; },   // 6 Dec: Valkyrie
  fade: (fn, msg) => fadeTo(fn, msg), onDone: () => atGate() });
Kitten.build(garden, (x, z) => z > 4.5 && Math.hypot(x, z + 6) < FOREST_R - 3 && !onRoad(x, z) && !blocked(x, z, colliders, 0.35));   // 5 Dec: the kitten in the garden
Roof.build(garden);   // 5 Dec: the roof top with the lift house
// 5 Dec: how high things stand in the garden and beyond, for the helicopter (it always flies over them)
function heliFloor(x, z) {
  if (Math.hypot(x - Heli.PAD.x, z - Heli.PAD.z) < Heli.PAD.r + 16) return 0;   // the clearing round the pad
  let h = 0;
  const rs = Roof.surface(x, z); if (rs > 0) h = rs + 1;
  if (x > Roof.DECK.x0 - 1 && x < Roof.DECK.x1 + 1 && z > Roof.DECK.z0 - 1 && z < Roof.DECK.z1 + 1) h = Math.max(h, Roof.DECK.y + 4.4);
  for (const W of facadeSpots.wings) if (Math.abs(x - W.cx) < W.w / 2 + 1.5 && z < 1.5 && z > -W.d - 1.5) h = Math.max(h, 10.5);
  for (const c of colliders) if (c.r !== undefined && c.r > 0.6 && !c.cafe && Math.hypot(x - c.x, z - c.z) < c.r + 1.5) h = Math.max(h, 13);
  const rr = Math.hypot(x, z + 6); if (rr > FOREST_R - 4) h = Math.max(h, 18);
  if (rr > 90) h = Math.max(h, Valley.heightAt(x, z));
  return h;
}
const heliPad = Heli.setup({ floor: (x, z) => heliFloor(x, z), scene: garden, say: m => { hint.textContent = m; }, onDone: () => { atGate(); hint.textContent = 'Welcome back to the garden gate'; } });
function atGate() { const j = SCENES.garden.jumps['Garden gate']; Object.assign(player, { x: j[0], z: j[1], yaw: j[2], pitch: -0.02 }); }   // 8 Dec: where every "Take me home" ends
circ(Heli.PAD.x - 0.6, Heli.PAD.z, 3.2); circ(Heli.PAD.x + 3.6, Heli.PAD.z, 1.1); circ(Heli.PAD.x + 5.6, Heli.PAD.z, 0.9);   // you walk all round the parked helicopter (nose towards the garden, tail towards the forest)
Lights.register({ id: 'padLights', name: 'the helipad lights', scene: 'garden', meshes: [], set: on => heliPad.lamp.color.setRGB(on ? 1.6 : 0.15, on ? 1.7 : 0.15, on ? 2.6 : 0.2) });
const moonBase = new THREE.Vector3();
Weather.setup({ garden, sky: skyDome, stars: starPts, hemi: gardenHemi, moon, moonDisc, snow, snowGeo, SNOW, windowMats: facadeSpots.windowMats });

function gardenHeight(x, z) {
  if (SpaPool.inPool(x, z)) return SpaPool.floor();   // 7 Dec: waist deep in the spa pool
  for (const W of facadeSpots.wings) {   // 5 Dec: inside the side houses (and on their balconies) the floor is 0.5 up; the door step 0.25
    const lo = Math.min(W.cx - W.w / 2, W.xo + W.s * 1.2), hi = Math.max(W.cx + W.w / 2, W.xo + W.s * 1.2);
    if (x > lo && x < hi && z > -W.d && z < 0.02) return W.PLW;
    if (Math.abs(x - W.cx) < 1.3 && z >= 0.02 && z < 0.9) return 0.25;
  }
  return (Math.abs(x) < 3.8 && z > -0.2 && z < 3.95) ? 0.8 * Math.min(1, (3.95 - z) / 2.8) : 0;
}

// ================================================================ BOUTIQUE
const boutique = new THREE.Scene();
const hallBg = new THREE.Color(0xc4c6b6);   // wall-toned, so a hairline between two pieces never shows as a black dot
 boutique.background = hallBg;
boutique.add(new THREE.AmbientLight(0xffffff, 0.15));
let boutiqueReady = false, boutiqueProgress = 0;
const tw = [];   // twinkling materials
// 5 Dec: the light coming up the cellar stairs from the aquarium, shifting between deep blue and sea green
const cellarGlowMat = new THREE.MeshBasicMaterial({ color: 0x2fd8ff, toneMapped: false });
const cellarSpill = [];
function cellarGlow(scene) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  const sx = g.createLinearGradient(0, 0, 64, 0); sx.addColorStop(0, 'rgba(0,0,0,1)'); sx.addColorStop(0.2, 'rgba(0,0,0,0)'); sx.addColorStop(0.8, 'rgba(0,0,0,0)'); sx.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = sx; g.fillRect(0, 0, 64, 256);
  const tx = new THREE.CanvasTexture(c);
  const rc = document.createElement('canvas'); rc.width = rc.height = 128; const r = rc.getContext('2d'), rg = r.createRadialGradient(64, 64, 0, 64, 64, 64);
  rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.4, 'rgba(255,255,255,.35)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); r.fillStyle = rg; r.fillRect(0, 0, 128, 128);
  const rt = new THREE.CanvasTexture(rc);
  for (const sg of [-1, 1]) {
    const x = sg * 8.05;
    // light washing up the treads from the bottom (a sloped glow just above the steps), and a bright haze at the foot
    const run = 3.59, len = Math.hypot(run, 2.72), slope = Math.atan2(2.72, run);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.85, len), new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }));
    m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2 + slope, 0, Math.PI);      // lies on the treads, brightest at the foot
    m.position.set(x, -1.36 + 0.06, -6.65 + run / 2); scene.add(m); cellarSpill.push(m);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 1.61), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }));
    f.rotation.x = -Math.PI / 2; f.position.set(x, -2.68, -2.255); scene.add(f); cellarSpill.push(f);
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: rt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    h.position.set(x, -1.5, -1.9); h.scale.set(3.2, 3.2, 1); scene.add(h); cellarSpill.push(h);
  }
}
function tickCellarGlow(t) {
  const k = 0.5 + 0.5 * Math.sin(t * 0.7) * Math.sin(t * 0.43 + 1);          // slow, uneven shifting
  const col = new THREE.Color().setHSL(0.44 + 0.2 * k, 1, 0.28);              // sea green ↔ deep blue, deep and fully saturated
  // the hall's tone mapping (AgX) washes strong colours out towards white, so push them past full saturation first
  const vivid = (c, gain) => { const l = (c.r + c.g + c.b) / 3; return new THREE.Color((c.r + (c.r - l) * 2.2) * gain, (c.g + (c.g - l) * 2.2) * gain, (c.b + (c.b - l) * 2.2) * gain); };
  cellarGlowMat.color.copy(vivid(col, 1.5 + 0.3 * Math.sin(t * 1.9)));
  for (const m of cellarSpill) m.material.color.copy(vivid(col, m.isSprite ? 1.3 : 1.0));
}
const BAKED = new Set(['Oak_Floor', 'Moulding_White', 'Door_Cream', 'Marble_Floor', 'Cream_Lacquer', 'Santa_Red_Lacquer', 'Walnut', 'Ceiling_Plaster', 'Fir_Green', 'Fir_Green_Light', 'Ornament_Pearl', 'Marble_Top', 'Velvet_Cream', 'Snow_White', 'Inlay_Burgundy',
  'Wall_Sage', 'Panel_Field', 'Frieze_Blue', 'Cabinet_Green', 'Cabinet_Wood', 'Curtain_Gold', 'Candle_Wax', 'Pearl_Grey', 'Check_Blue']);
const REFLECT = { Oak_Floor: 0.22, Marble_Floor: 0.07, Marble_Top: 0.08, Santa_Red_Lacquer: 0.12, Walnut: 0.2, Inlay_Burgundy: 0.08 };   // keep in step with KEEP_NORMALS in scripts/tools/pack.mjs
const GLASS = { Glass: [0xffffff, 0.1], Crystal: [0xffffff, 0.22], Perfume_Amber: [0xffa24d, 0.55] };

// The model's geometry is stored as base64 inside model/boutique.json. The host does not let the page
// fetch data: URLs, so the page reads the JSON itself, decodes the geometry and hands the loader a GLB in memory.
async function fetchWithProgress(url, onProgress) {
  const res = await fetch(url);
  if (!res.ok) throw new Error('HTTP ' + res.status + ' for ' + url);
  const total = +res.headers.get('Content-Length') || 0;
  if (!res.body || !res.body.getReader) return await res.text();
  const reader = res.body.getReader(), parts = []; let got = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); got += value.length; onProgress(total ? got / total : Math.min(0.9, got / 5e6)); }
  const all = new Uint8Array(got); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; }
  return new TextDecoder().decode(all);
}
function toGLB(json) {
  const uri = json.buffers[0].uri, b64 = uri.slice(uri.indexOf(',') + 1);
  const bin = atob(b64), n = bin.length, binPad = (4 - n % 4) % 4;
  delete json.buffers[0].uri;
  const jsonBytes = new TextEncoder().encode(JSON.stringify(json)), jPad = (4 - jsonBytes.length % 4) % 4;
  const total = 12 + 8 + jsonBytes.length + jPad + 8 + n + binPad;
  const out = new ArrayBuffer(total), dv = new DataView(out), u8 = new Uint8Array(out);
  dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, total, true);
  dv.setUint32(12, jsonBytes.length + jPad, true); dv.setUint32(16, 0x4E4F534A, true);
  u8.set(jsonBytes, 20); for (let i = 0; i < jPad; i++) u8[20 + jsonBytes.length + i] = 0x20;
  let o = 20 + jsonBytes.length + jPad;
  dv.setUint32(o, n + binPad, true); dv.setUint32(o + 4, 0x004E4942, true); o += 8;
  for (let i = 0; i < n; i++) u8[o + i] = bin.charCodeAt(i);
  return out;
}
(async () => {
  try {
    let text = await fetchWithProgress('model/hall.json', p => boutiqueProgress = p * 0.97);
    if (text.slice(0, 7) === '{"gz":"') text = new TextDecoder().decode(await window.__gunzip(text.slice(7, text.lastIndexOf('"'))));   // 6 Dec: packed
    const glb = toGLB(JSON.parse(text));
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(glb, 'model/', gltf => {
  const root = gltf.scene; boutique.add(root);
  const metals = [], reflect = [], treeMeshes = [], ornamentMeshes = [], hallMeshes = [];
  root.traverse(o => {
    if (!o.isMesh) return;
    const name = (o.material && o.material.name || '').replace(/\.\d+$/, '');
    const m = o.material; o.userData.matName = name;
    hallMeshes.push(o);
    if (/^Fir_Green/.test(name)) treeMeshes.push(o);
    if (/^Ornament_(Red|Gold|Pearl)$/.test(name)) ornamentMeshes.push(o);
    if (BAKED.has(name) && m.map) {
      m.map.colorSpace = THREE.SRGBColorSpace; m.map.anisotropy = 8;
      if (REFLECT[name] !== undefined) {
        o.material = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: m.map, roughness: REFLECT[name], metalness: 0 });
        reflect.push(o.material);
      } else o.material = new THREE.MeshBasicMaterial({ map: m.map, side: name === 'Moulding_White' ? THREE.DoubleSide : THREE.FrontSide });   // the stair panelling is also seen from behind, on the way down to the cellar
    } else if (GLASS[name]) {
      const [c, op] = GLASS[name];
      o.material = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0, metalness: 0, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide });
      metals.push(o.material); o.renderOrder = 2;
    } else if (name === 'Night_Glass') {
      o.material = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.012, 0.022, 0.055) });
    } else if (name === 'Basement_Dark') {
      o.material = cellarGlowMat;   // the opening at the foot of the cellar stairs: the aquarium's blue-green light
    } else if (name === 'Candle_Flame') {
      o.material = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.74, 0.36).multiplyScalar(3.2) });
    } else if (/LED|Fairy/.test(name)) {
      const col = name === 'Fairy_Light' ? new THREE.Color(1, 0.62, 0.3).multiplyScalar(3) : new THREE.Color(1, 0.82, 0.58).multiplyScalar(name === 'LED_Soft' ? 1.6 : 2.6);
      o.material = new THREE.MeshBasicMaterial({ color: col });
      if (name === 'Fairy_Light') tw.push(o.material);
    } else {
      m.envMapIntensity = 1.0; metals.push(m);
      if (/Brass|Gold/.test(name)) { m.emissive = m.color.clone().multiplyScalar(0.3); }   // gilding never goes black when it mirrors a dark window
    }
  });
  // reflections: capture the room once from its centre
  const cubeRT = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType });
  const cubeCam = new THREE.CubeCamera(0.1, 80, cubeRT); cubeCam.position.set(0, 2.4, -1); boutique.add(cubeCam);
  const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
  cubeCam.update(renderer, boutique); renderer.toneMapping = tm;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromCubemap(cubeRT.texture).texture;
  metals.forEach(m => { m.envMap = env; m.needsUpdate = true; });
  Doors.iron.envMap = env; Doors.iron.needsUpdate = true;
  reflect.forEach(m => { m.envMap = env; m.envMapIntensity = 0.55; m.needsUpdate = true; });
  boutiqueReady = true; boutiqueProgress = 1;
  // step 1: decorate the tree, hidden quotes, wish pedestal
  const pedestalHit = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.1, 16), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }));
  pedestalHit.position.set(0, 1.05, -2.125); boutique.add(pedestalHit);
  Books.hallReady({ scene: boutique, env });
  cellarGlow(boutique);
  Lights.hallReady({ scene: boutique, meshes: hallMeshes });
  Runner.hallReady({ scene: boutique, meshes: hallMeshes, env });
  Runner.cellarReady({ scene: boutique, env });
  Wings.hallReady({ scene: boutique, hallDoors });
  Gallery.build({ scene: boutique, hallMeshes, mats: Wings.shared });   // 5 Dec: the side galleries upstairs
  Kitchen.build({ scene: boutique, env }); Fortune.build(boutique); Dine.build(boutique, Fortune.items(), { setHint: t => hint.textContent = t }); Vacuum.build(boutique);
  CeilHatch.build({ scene: boutique, env });
  DoorGlow.build(boutique, Wings.gardenDoorSet());   // 7 Dec (night): a red glimmer under the kitchen's doors to the deck   // 7 Dec (night): the hatch in the dining room ceiling – a note falls out
  Hatch.build({ scene: boutique, env, fall: () => { busy = true; keys.clear(); held.clear(); player.x = Hatch.AT.x; player.z = Hatch.AT.z; hatchFall = { t: 0, down: true }; } });   // 7 Dec (evening): click it and fall to the aquarium
  Milkshake.build({ scene: boutique, env });   // 7 Dec: the blender and the milkshake on the island
  Salon.build({ scene: boutique, env }); Speaker.build({ scene: boutique, env, obstacles: Wings.obstacles });   /* 8 Dec: the white speaker by the salon window */
  Bedroom.build({ scene: boutique, env, door: hallDoors.find(d => d.name === 'the west balcony room') });
  Closet.build({ scene: boutique, env });   // 7 Dec: the Sleep Closet against the bedroom's windowless wall
  Xin.build({ scene: boutique, env }); Xin.setCamera(camera);   // 5 Dec: the X-In room upstairs on the right
  Tfd.build({ scene: boutique, env, door: hallDoors.find(d => d.name === 'the east upstairs room') });   // 5 Dec: the Think, Feel & Dream room, with green bubbles under its door
  Travel.build({ scene: boutique, env });
  Portal.build({ scene: boutique, choose: k => jumpTo('garden', k, { color: '#fff8e8', caption: 'Through the portal…' }) });   // 7 Dec (night): the ring of light between the travel room windows   // 5 Dec: the travel room upstairs on the left
  HallFire.build({ scene: boutique, env });
  { const B = (x, z, open, level = 0, y0 = 0) => Bulbs.add(boutique, { x, z, y0, where: 'boutique', level, open, obstacles: Wings.obstacles });   // 6 Dec: the flyers' bulbs
    { const EX = { x: -8.9, z: -1.55 }; Extinguisher.build(boutique, { ...EX, ry: Math.PI / 2, env }); hallObstacles.push({ x: EX.x, z: EX.z, r: 0.12 });   // 7 Dec: the fire extinguisher from the first calendar, in the corner by the foot of the west stairs
      Bulbs.add(boutique, { x: EX.x + 0.05, z: EX.z, y0: 0.2, where: 'boutique', level: 0, open: () => RoomFacts.showCandles() }); }   // and its bulb: candle fires at Christmas
    santaBulb = Bulbs.add(boutique, { x: -5.35, z: -2.05, y0: 0.3, where: 'boutique', level: 0, open: () => RoomFacts.show('streets') });   // over the Santa and his teddy; it follows him when he is moved (7 Dec)
    B(5.75, -3.85, () => RoomFacts.show('dogs')); B(4.75, 0.55, () => ChildFacts.show());   // 7 Dec: these two had been lost behind a comment
    B(RoomFacts.ALONE_AT.x, RoomFacts.ALONE_AT.z, () => RoomFacts.show('alone'));
    B(RoomFacts.SLEEP_AT.x, RoomFacts.SLEEP_AT.z, () => RoomFacts.showSleep(), 1, 3.6);
    B(RoomFacts.TRAVEL_AT.x, RoomFacts.TRAVEL_AT.z, () => RoomFacts.showTravel(), 1, 3.6);
    Bulbs.add(boutique, { x: RoomFacts.WISH_AT.x, z: RoomFacts.WISH_AT.z, y0: 3.72, where: 'boutique', level: 1, open: () => RoomFacts.showWish() });   // 7 Dec (late evening): what people wish for, above the green gift on the table in the Think, Feel & Dream room
    B(RoomFacts.BEAUTY_AT.x, RoomFacts.BEAUTY_AT.z, () => RoomFacts.showBeauty(), 1, 3.6); B(RoomFacts.MIRROR_AT.x, RoomFacts.MIRROR_AT.z, () => RoomFacts.showMirror(), 1, 3.6); B(RoomFacts.SYCO_AT.x, RoomFacts.SYCO_AT.z, () => RoomFacts.showSyco(), 1, 3.6);   /* 8 Dec: sycophancy, by the mirror that flatters */   // 7 Dec (late evening): the X-In room: beauty spending, and body dissatisfaction by the mirror   // 7 Dec (late evening): who has never been abroad, beside the globe in the travel room   // 7 Dec (late evening): sleep problems, beside the Sleep Closet in the white bedroom   // 7 Dec (evening): Christmas Day alone, over the head of the dining table
    B(-10.25, -6.55, () => RoomFacts.show('kitchen')); B(11.55, -6.75, () => Xin.showFact(), 1, 3.6);
    FactCabinets.build({ scene: boutique, env }); B(17.95, -10.5, () => RoomFacts.show('insulin'), 1, 3.6); B(15.75, -1.05, () => RoomFacts.show('antivenom'), 1, 3.6);   /* 7 Dec: just beside the venom cabinet */
    B(10.6, -4.7, () => RoomFacts.showRead()); B(10.7, 3.9, () => RoomFacts.showAIWomen()); B(Speaker.BULB_AT.x, Speaker.BULB_AT.z, () => RoomFacts.showSongs()); }   // 7 Dec: women in AI, in the Christmas salon   // 6 Dec (evening): the reading flyer's bulb by the library bookcase
  Curtains.hallReady(hallMeshes.filter(m => m.userData.matName === 'Curtain_Gold').map(m => m.material), Lights.refreshHall);
  Looks.register('salon', 'The Christmas salon', { floors: [{ mat: Salon.floorMats.salon, sx: 2.2, sy: 2.2 }] });
  Looks.register('library', 'The library', { floors: [{ mat: Salon.floorMats.library, sx: 2.2, sy: 2.2 }] });
  { // the hall itself: its sage walls and its oak floor (baked; they get world-placed patterns)
    const by = n => { const ms = hallMeshes.filter(o => o.userData.matName === n); return ms.length ? [{ mat: ms[0].material, meshes: ms }] : []; };
    Looks.register('hall', 'The hall', { walls: [...by('Wall_Sage'), ...Gallery.lookWalls], floors: by('Oak_Floor') });
  }
  Object.assign(SCENES.boutique.jumps, Wings.JUMPS, {
    'West front room, upstairs': [-12.0, 4.3, -0.72, 1], 'East front room, upstairs': [14, 2.0, Math.PI, 1], 'West gallery': [-8.6, 0.4, Math.PI, 1], 'East gallery': [8.6, 0.4, Math.PI, 1],
    'The studio': [-4.69, -8.9, 0, 0, 'the studio'], 'The stone room': [4.69, -8.9, 0, 0, 'the stone room'], 'The lift': [0, -8.9, 0, 0],
    'The fireplace': [3.9, -5.0, 1.5708, 0] }); fillJumps();
  Paint.hallReady({ scene: boutique, hallMeshes, renderer });
  Deco.hallReady({ scene: boutique, camera, env, treeMeshes, ornamentMeshes, hallMeshes, pedestalHit,
    setHint: t => hint.textContent = t, defaultHint: () => 'Welcome to the Santa Tree hall · take the stairs to the balcony · leave through the front doors',
    onModal: on => { modal = on; keys.clear(); held.clear(); }, sparkle, rayXY: (x, y) => rayAt({ clientX: x, clientY: y }) });
  Furn.hallReady({ scene: boutique, camera, env, setHint: t => hint.textContent = t, onModal: on => { modal = on; keys.clear(); held.clear(); } });
  Lotus.build({ table: Furn.sofaTable.g, scene: boutique, env });   // 7 Dec: the lotus that falls when you come too close
  Flowers.hallReady({ scene: boutique, bouquets: Furn.billboards, blockers: Furn.blockers, say: t => { hint.textContent = t; } });
  Stones.hallReady({ scene: boutique, env, door: hallDoors.find(d => d.stones), setHint: t => hint.textContent = t });
  // 6 Dec (evening): gold words over the stone room, the Christmas card room and the lift
  for (const [d, words] of [[hallDoors.find(d => d.stones), 'The way it should be'], [hallDoors.find(d => d.cards), 'The world to write'], [hallDoors.find(d => d.lift), 'Gravity calls you down'], [hallDoors.find(d => d.lift2), 'Curiosity calls you up'], [hallDoors.find(d => d.name === 'the room under the west stairs'), 'We can make things better'], [hallDoors.find(d => d.name === 'the east wing'), 'This is a place for rising'], [hallDoors.find(d => d.name === 'the room under the east stairs'), 'In books all things are possible'], [hallDoors.find(d => d.name === 'the west wing'), 'We can make things easier'], [hallDoors.find(d => d.name === 'the west balcony room'), 'Dreams unlock the universe'], [hallDoors.find(d => d.name === 'the east balcony room'), 'Attention can be captured'], [hallDoors.find(d => d.name === 'the west upstairs room'), 'Greater journeys ahead']]) { const c = document.createElement('canvas'); c.width = 2048; c.height = 192; const g = c.getContext('2d');   // 6 Dec (evening): gold handwriting on the white moulding over the stone room's door
    const two = words.length > 32, lines = two ? (() => { const mid = words.length / 2; let k = words.indexOf(', '); if (k < 0 || Math.abs(k - mid) > 12) { k = words.lastIndexOf(' ', mid + 4); return [words.slice(0, k), words.slice(k + 1)]; } return [words.slice(0, k + 1), words.slice(k + 2)]; })() : [words];   // 6 Dec (night): long words on two lines
    if (two) c.height = 384;
    let fs = 190; do { g.font = `italic ${fs}px "Snell Roundhand","Brush Script MT","Segoe Script",cursive`; fs -= 8; } while (Math.max(...lines.map(l => g.measureText(l).width)) > 1960 && fs > 100); g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => { const y = 100 + i * 184, gr = g.createLinearGradient(0, y - 70, 0, y + 70); gr.addColorStop(0, '#9a6a14'); gr.addColorStop(0.5, '#523203'); gr.addColorStop(1, '#a27218');   // 7 Dec: deeper, with a light edge below, so it reads like engraved gold
      g.fillStyle = 'rgba(255,250,232,.85)'; g.fillText(l, 1024, y + 5); g.lineWidth = 9; g.strokeStyle = 'rgba(40,22,0,.9)'; g.strokeText(l, 1024, y); g.fillStyle = gr; g.fillText(l, 1024, y); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.85, two ? 0.34 : 0.17), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }));   // 7 Dec: a little bigger
    if (d.axis === 'z') { m.position.set(d.x - d.out[0] * 0.181, d.y0 + d.h + (d.level ? 0.1 : 0.24) + (two ? 0.06 : 0), d.z); m.rotation.y = -d.out[0] * Math.PI / 2; } else m.position.set(d.x, d.level ? d.y0 + d.h + 0.2 : 3.04, d.z + 0.181);   /* 9 Dec: and over the lift on the balcony */   // 6 Dec (evening): and over the kitchen door
    boutique.add(m); }
  Cards.hallReady({ scene: boutique, env, door: hallDoors.find(d => d.cards), setHint: t => hint.textContent = t, onModal: on => { modal = on; keys.clear(); held.clear(); } });
  Lift.hallReady({ scene: boutique, env,
    setBusy: b => { busy = b; keys.clear(); held.clear(); }, setHint: t => hint.textContent = t,
    walkTo: (x, z, yaw) => { glide = { x, z, yaw }; },
    faceDoors: (dt, lv) => { const k = Math.min(1, dt * 4); player.x += (0 - player.x) * k; player.z += ((lv ? -11.3 + Lift.UP.dz : -11.3) - player.z) * k; let d = Math.PI - player.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); player.yaw += d * k; player.pitch += (0.04 - player.pitch) * k; },
    closeHallDoor: lv => { (lv ? liftDoor2 : liftDoor).target = 0; }, openHallDoor: lv => { (lv ? liftDoor2 : liftDoor).target = 1; },
    onModal: on => { modal = on; keys.clear(); held.clear(); },
    arriveFloor: lv => fadeTo(() => { if (active !== 'boutique') setScene('boutique', 0, -11.3, Math.PI); player.x = 0; player.z = lv ? -11.3 + Lift.UP.dz : -11.3; player.yaw = Math.PI; hall.level = lv; hall.onStair = false; hall.basement = false; liftDoor.open = liftDoor.target = liftDoor.lin = 0; liftDoor2.open = liftDoor2.target = 0; Lift.arrived(lv); }, '', 0, '#151a12'),
    arriveRoof: () => fadeTo(() => { Lift.leave(); busy = false; setScene('garden', Roof.START.x, Roof.HOUSE.z1 - 0.4, Roof.START.yaw); roof.y = Roof.DECK.y; roof.air = false; roof.t = 0; glide = { x: Roof.START.x, z: Roof.START.z, yaw: Roof.START.yaw }; hint.textContent = 'On the roof of the manor! Walk to the edge and off it to glide down into the garden'; }, 'The roof', 500, '#151a12'),
    arriveSpace: () => fadeTo(() => { Lift.leave(); SpaceLift.open(() => fadeTo(() => { SpaceLift.close(); setScene('boutique', 0, -11.3, Math.PI); hall.level = 0; hall.onStair = false; hall.basement = false; liftDoor.open = liftDoor.target = liftDoor.lin = 0; Lift.backFromRoof(); }, 'The hall', 500, '#000')); hint.textContent = 'In space, in the open lift · drag to look around'; }, 'Space', 700, '#000'),   // 6 Dec: the lift's top stop
    arriveAqua: () => fadeTo(() => { Lift.leave(); setScene('aquarium', 0, -8.1, Math.PI); Aqua.liftDoorsNow(false); busy = true; setTimeout(() => { Aqua.liftDoors(true); setTimeout(() => { busy = false; hint.textContent = 'The aquarium · walk out of the lift into the ball pit'; }, 1100); }, 400); }, 'The aquarium', 500, '#050d20'),   // 6 Dec
    aquaDoors: open => Aqua.liftDoors(open),
    arriveGift: () => fadeTo(() => { setScene('giftroom', 0, 2.9, 0); Lift.inGift(); }, 'Santa’s private gift room', 500, '#151a12'),
    leaveGift: () => fadeTo(() => { setScene('boutique', 0, -11.3, Math.PI); hall.level = 0; hall.onStair = false; hall.basement = false; liftDoor.open = 0; liftDoor.target = 0; liftDoor.lin = 0; Lift.startUp(); }, '', 0, '#151a12')
  });
  SCENES.giftroom = { scene: Lift.giftScene(), exposure: 1.0, bloom: 0.12, eye: 1.6, speed: 2.0, jumps: { 'Santa’s gift room': [0, 2.9, 0] } };   // 5 Dec: a room you walk round
  Bulbs.add(SCENES.giftroom.scene, { x: Lift.GR.table.x - 0.4, z: Lift.GR.table.z + 0.05, y0: 0.45, where: 'giftroom', open: () => RoomFacts.showTeeth() });   // 7 Dec (evening): over the golden toothbrush and toothpaste
  fillJumps();
}, err => fail('The boutique could not be loaded: ' + (err && err.message || err)));
  } catch (err) { fail('The boutique could not be loaded: ' + (err && err.message || err)); }
})();

// ---- hall walking model (three coords: x, z = -blender_y). Two levels: ground (0) and balcony (3.6), joined by the side stairs.
const HALL = { x: 8.8, front: 5.35, back: -9.55, upBack: -12.0, gallery: 3.6, stBot: -1.87, stTop: -6.17 };
const stairHalf = t => 1.15 + 0.48 * (1 - t) ** 2.65;
const balcEdge = x => -(3.25 + 1.86 + 1.06 * Math.min(1, Math.abs(x) / 6.7) ** 2);   // z of the balcony's front edge
const stairT = z => Math.min(1, Math.max(0, (HALL.stBot - z) / (HALL.stBot - HALL.stTop)));
function inStairBand(x, z) {
  const t = stairT(z), inner = 9.205 - 2 * stairHalf(t) + 0.3;
  return Math.abs(x) > inner && Math.abs(x) < 8.95;
}
const hallObstacles = [{ x: 0, z: -2.125, r: 0.85 }, { x: 6.12, z: 2.68, r: 1.45 }];
const hall = { level: 0, onStair: false, basement: false };
const BASE = { x0: 7.1, x1: 9.0, top: -6.65, bot: -3.06, depth: 2.72, end: -1.45 };
const inBaseBand = x => Math.abs(x) > BASE.x0 && Math.abs(x) < BASE.x1;
function hallAllowed(x, z) {
  // returns { ok, onStair, level, basement } for a proposed position
  const band = inStairBand(x, z);
  if (hall.basement) {
    if (!inBaseBand(x) || z > BASE.end + 0.3) return { ok: false };
    if (z < -6.95) return { ok: true, onStair: false, level: 0, basement: false };
    return { ok: true, onStair: false, level: 0, basement: true };
  }
  if (hall.onStair) {
    if (!band) return { ok: false };
    if (z > HALL.stBot) return { ok: Math.abs(x) < HALL.x, onStair: false, level: 0 };
    if (z < HALL.stTop) return { ok: Math.abs(x) < 9.0 && z > HALL.upBack, onStair: false, level: 1 };
    return { ok: true, onStair: true, level: hall.level };
  }
  // 5 Dec: the eight side rooms, through the wing, under-stairs and balcony doors
  const wa = Wings.allows(x, z, hall.level);
  if (wa !== null) return wa && !(hall.level === 0 && Furn.blocks(x, z, 0)) ? { ok: true, onStair: false, level: hall.level } : { ok: false };   // 7 Dec: the moved chairs are in the way too
  if (hall.level === 1) {
    { const lu = Lift.allowsUp(x, z, liftDoor2 ? liftDoor2.open : 0); if (lu !== null) return lu ? { ok: true, onStair: false, level: 1 } : { ok: false }; }   // the lift upstairs
    if (Gallery.on(x, z)) return { ok: true, onStair: false, level: 1 };   // 5 Dec: the side galleries
    if (Math.abs(x) > 9.0 || z < HALL.upBack || Furn.blocks(x, z, 1)) return { ok: false };
    if (z <= balcEdge(x) - 0.35 || (Math.abs(x) > 6.9 && z <= HALL.stTop)) return { ok: true, onStair: false, level: 1 };
    if (band && z >= HALL.stTop - 0.05 && z < HALL.stTop + 0.45) return { ok: true, onStair: true, level: 1 };   // onto the stairs only at their top
    return { ok: false };
  }
  // ground: the lift cabin behind the middle doors
  const ca = Cards.allows(x, z);
  if (ca !== null && !hall.basement) return ca ? { ok: true, onStair: false, level: 0 } : { ok: false };
  const sa = Stones.allows(x, z);
  if (sa !== null && !hall.basement) return sa ? { ok: true, onStair: false, level: 0 } : { ok: false };
  const la = Lift.allows(x, z, liftDoor ? liftDoor.open : 0);
  if (la !== null) return la ? { ok: true, onStair: false, level: 0 } : { ok: false };
  if (Math.abs(x) > HALL.x || z > HALL.front || z < HALL.back) return { ok: false };
  for (const c of hallObstacles) if (Math.hypot(x - c.x, z - c.z) < c.r + 0.3) return { ok: false };
  if (Furn.blocks(x, z, 0)) return { ok: false };
  if (inBaseBand(x) && z > -6.95 && z < -6.4) return { ok: true, onStair: false, level: 0, basement: true };   // down to the basement
  if (Math.abs(x) > 6.2 && z < HALL.stBot && z > -6.95) {            // stairs above, basement stairwell below
    if (band && z < HALL.stBot && z > HALL.stBot - 0.6) return { ok: true, onStair: true, level: 0 };
    return { ok: false };
  }
  return { ok: true, onStair: false, level: 0 };
}
function hallFloor() {
  if (hall.basement) return -Math.min(1, Math.max(0, (player.z - BASE.top) / (BASE.bot - BASE.top))) * BASE.depth;
  if (hall.onStair) return stairT(player.z) * HALL.gallery;
  return hall.level ? HALL.gallery : 0;
}

// ================================================================ STATE / NAV
const SCENES = {
  garden: { scene: garden, exposure: 0.95, bloom: 0.38, eye: 1.7, speed: 4.2,
    jumps: { 'The Gratitude Well': [-23.0, 36.0, -2.03], 'The road into the woods': [0, 41, Math.PI], 'Garden gate': [0, 34, 0], 'The carport': [-15.7, 19.5, -1.25], 'Valkyrie': [11.2, 28.6, 0.5], 'The Gulfstream': [-60, 16, -0.28], 'Main path': [0, 18, 0], 'Front steps': [0, 4.5, 0], 'Left garden': [-14, 14, -0.6], 'Right garden': [14, 14, 0.6], 'The west side house': [-23.1, -1.1, 0], 'The east side house': [23.1, -1.1, 0], 'The helipad': [17.5, 17.6, Math.PI / 2] } },
  aquarium: { scene: (() => { const sc = Aqua.build(); Slide.build(sc); Giant.build(sc); return sc; })(),   /* 11 Dec: the slide is there however you come in */ exposure: 1.0, bloom: 0.55, eye: 1.6, speed: 2.6, jumps: { 'The aquarium ball pit': [0, -3.6, Math.PI] } },
  fear: { scene: Fear.build(), exposure: 1.0, bloom: 0.3, eye: 1.65, speed: 2.2, jumps: {} },   // 7 Dec: the Wood of Fear
  boutique: { scene: boutique, exposure: 0.92, bloom: 0.22, eye: 1.65, speed: 2.6,
    jumps: { 'Entrance': [0, 4.6, 0, 0], 'Centre pedestal': [0, 1.2, 0, 0], 'The Santa Tree': [2.3, 3.2, 1.43, 0], 'Under the balcony': [0, -6.4, 0, 0], 'Balcony': [0, -10.2, Math.PI, 1], 'Rear shelves': [-2.35, -7.2, 0, 0] } }
};
Bulbs.add(SCENES.aquarium.scene, { x: 2.1, z: -5.1, y0: Aqua.floorY(-5.1), where: 'aquarium', open: () => RoomFacts.showSea() });   // 6 Dec: the sea flyer's bulb
Bulbs.add(SCENES.aquarium.scene, { x: 0, z: 3.2, y0: Aqua.floorY(3.2) + 0.95, size: 2.8, cord: 7, where: 'aquarium', open: () => RoomFacts.showPlay() });   // and the one by the balls (7 Dec, night: bigger, hanging on a cord over the middle of the pit)
Bulbs.add(garden, { x: RoomFacts.PILOT_AT.x, z: RoomFacts.PILOT_AT.z, y0: 1.35, size: 1.9, where: 'garden', open: () => RoomFacts.showPilot(), pooled: true });   // 7 Dec (night): pilot cooperation, beside the jet's cockpit in the hangar
Bulbs.add(garden, { x: RoomFacts.FUN_AT.x, z: RoomFacts.FUN_AT.z, where: 'garden', open: () => RoomFacts.showFun(), pooled: true });   // 7 Dec (night): the fun deficit, by the front steps
let active = 'garden';
const player = { x: 0, z: 34, yaw: 0, pitch: -0.02 };

const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(garden, camera);
const gardenCam = new THREE.PerspectiveCamera(62, 1, 0.05, 400); gardenCam.rotation.order = 'YXZ';
const gardenPass = new RenderPass(garden, gardenCam); gardenPass.enabled = false;
const HALL_DZ = 5.2;   // the garden's doorway (z 0.72) is the hall's front doorway (z 5.92)
const hallCam = new THREE.PerspectiveCamera(62, 1, 0.05, 400); hallCam.rotation.order = 'YXZ';
const hallPass = new RenderPass(boutique, hallCam); hallPass.enabled = false;
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.6, 0.55, 0.86);
composer.addPass(gardenPass); composer.addPass(hallPass); composer.addPass(renderPass); composer.addPass(bloom); composer.addPass(new OutputPass());

// one list for the whole place: the garden outside and the hall inside
// 5 Dec (evening): a shorter Jump list, as Mathilda chose (every place still has its jump for the floor plan)
const JUMP_MENU = {
  Outside: [['garden', 'Garden gate'], ['garden', 'The helipad', `Helipad · ${Names.name('heli')}`], ['garden', 'The carport', `Carport · ${Names.name('car')}`], ['garden', 'Valkyrie', `Snowmobile · ${Names.name('sled')}`], ['garden', 'The Gulfstream', `Hangar · ${Names.name('jet')}`], ['garden', 'The west side house', 'West side house'], ['garden', 'The east side house', 'East side house'], ['garden', 'The Gratitude Well', 'Gratitude Well'], ['fearjump', 'in', 'Wood of Fear']],   // 7 Dec (night): shorter labels, no "The" unless it belongs to the name
  Downstairs: [['boutique', 'Entrance'], ['boutique', 'The Santa Tree'], ['boutique', 'The kitchen', 'Kitchen'], ['boutique', 'The dining room', 'Dining room'], ['boutique', 'The Christmas salon', 'Christmas salon'], ['boutique', 'The library', 'Library'],
    ['boutique', 'The studio', 'Christmas cards'], ['boutique', 'The lift', 'Lift'], ['boutique', 'The stone room', 'Stone room']],
  Upstairs: [['boutique', 'Balcony'], ['boutique', 'The X-In room', 'X-In room'], ['boutique', 'The Think, Feel & Dream room', 'Think, Feel & Dream room'], ['boutique', 'The white bedroom', 'White bedroom'], ['boutique', 'The travel room', 'Travel room']],
  Below: [['giftroom', 'Santa’s gift room'], ['aquarium', 'The aquarium ball pit', 'Aquarium ball pit']],
  'Fly away': [['fly', 'space', 'Space'], ['fly', 'la', 'Santa Monica, Los Angeles'], ['fly', 'bondi', 'Bondi Beach, Sydney'], ['fly', 'ng', 'Christmas at night'], ['fly', 'zermatt', 'Zermatt, Switzerland'], ['fly', 'stockholm', 'Stockholm, Sweden']]   // 6 Dec: Zermatt too
};
function fillJumps() {
  const opt = ([sc, k, label]) => (sc === 'fly' || sc === 'fearjump' || (SCENES[sc] && SCENES[sc].jumps[k])) ? `<option value="${sc}|${k}">${label || k}</option>` : '';
  jumpSel.innerHTML = `<option value="">${I18n.t('Jump to…')}</option>` + Object.entries(JUMP_MENU).map(([g, list]) => `<optgroup label="${g}">${list.map(opt).join('')}</optgroup>`).join('');
}
function setScene(name, x, z, yaw, keepPitch) {
  roof.y = null; roof.air = false;
  if (name !== 'garden') { Heli.abort(); Car.abort(); Jet.abort(); Sled.abort(); }   // 5 Dec: the helicopter (and its panel) wait on the pad
  if (name !== 'fear') Fear.leave();
  active = name; const S = SCENES[name];
  renderPass.scene = S.scene; renderer.toneMappingExposure = S.exposure; bloom.strength = S.bloom;
  bloom.threshold = name === 'garden' ? 0.92 : name === 'aquarium' ? 0.55 : 0.985;
  player.x = x; player.z = z; player.yaw = yaw; if (!keepPitch) player.pitch = name === 'boutique' ? 0.1 : -0.02;
  hint.textContent = name === 'garden' ? 'Drag to look · ↑ ↓ to walk · ← → to turn · Shift to go faster' : name === 'giftroom' ? 'Santa’s private gift room · drag to look around · click the present, the drawers and the cabinets' : name === 'aquarium' ? 'The aquarium ball pit · wade through the glowing balls · the lift is in the middle of the steps, the stairs up to the hall on each side' : 'Welcome to the Santa Tree hall · take the stairs to the balcony · leave through the front doors';
  if (document.body.classList.contains('touchui') && name === 'garden') hint.textContent = 'Drag to look · push the round joystick to walk';
  fillJumps();
  const bb = document.getElementById('book'); if (bb) bb.hidden = true;   // 5 Dec (evening): the quote book is in the remote now
  Paint.setVisible(name === 'boutique');
  Remote.scene(name);
}
jumpSel.addEventListener('change', () => {
  const [sc, name] = jumpSel.value.split('|'); jumpSel.value = ''; canvas.focus();
  if (sc === 'fearjump') { if (active === 'fear' || busy) return; if (active !== 'garden') { jumpTo('garden', 'Main path'); setTimeout(enterFear, 1700); } else enterFear(); return; }   // 7 Dec: straight into the Wood of Fear
  if (sc === 'fly') { if (active !== 'garden') { jumpTo('garden', 'The Gulfstream'); setTimeout(() => Jet.fly(name), 1600); } else Jet.fly(name); return; }   // 6 Dec: space and the places the jet flies to
  jumpTo(sc, name);
});
function enterFear() {   // 7 Dec: under the sign, or from the Jump menu
  fadeTo(() => { setScene('fear', 0, 2.5, 0); hint.textContent = 'The Wood of Fear · walk if you dare · Get out at the bottom of the screen';
    Fear.enter(() => { if (busy) return; fadeTo(() => { setScene('garden', Fear.SIGN.x, Fear.SIGN.z + 1.6, Math.PI); }, '', 300); }); }, 'The Wood of Fear', 900);
}
// go to a named place (from the Jump menu or the floor plan); j = [x, z, yaw, level, door to open]
let pendingJump = null, musicRoom = null, wonderDrag = false, speakerDrag = false, pillowDrag = false, bowlDrag = false, curtainDrag = false, ladderDrag = false; let dineDrag = false;   // musicRoom: 7 Dec, which song the hall plays (the salon's or the hall's)
function jumpTo(sc, name, opt) {
  let j = sc && SCENES[sc] && SCENES[sc].jumps[name]; if (!j) return;
  if (sc === 'garden') {   // 9 Dec: the vehicles: stand in front of them, looking at them, wherever they are parked
    const V = name === 'Valkyrie' ? Sled.state : name === 'The carport' ? Car.state : null;
    if (V && V.mode === 'parked') { const d = (name === 'Valkyrie' ? 4.6 : 5.2) * (innerWidth < innerHeight ? 1.5 : 1), fx = Math.sin(V.h), fz = -Math.cos(V.h); j = [V.x + fx * d, V.z + fz * d, V.h + Math.PI, 0, null, -0.3]; }
  }
  if (busy) { pendingJump = [sc, name]; return; }   // in the middle of a fade or a door: go as soon as it is done
  pendingJump = null;
  const go = () => { player.x = j[0]; player.z = j[1]; player.yaw = j[2]; if (j[5] !== undefined) player.pitch = j[5]; hall.level = j[3] || 0; hall.onStair = false; hall.basement = false;
    if (roof.y !== null) { roof.y = null; roof.air = false; hint.textContent = 'Drag to look · ↑ ↓ to walk · ← → to turn · Shift to go faster'; }   // 6 Dec: a jump from the roof top puts you on the ground again, not in the air
    if (j[4]) { const d = hallDoors.find(h => h.name === j[4]); if (d) d.target = 1; } };
  if (sc === active && !(window.__lift && window.__lift.away())) { go(); return; }
  if (sc === 'boutique' && !boutiqueReady) { hint.textContent = `The hall is still loading… ${Math.round(boutiqueProgress * 100)}%`; return; }
  fadeTo(() => {
    if (window.__lift) window.__lift.leave();
    if (inVoid) { inVoid = null; }
    if (sc !== active) { setScene(sc, j[0], j[1], j[2]); if (sc === 'boutique') hallDoors.forEach(d => { d.target = 0; d.open = 0; }); else { doorOpen = 0; doorTarget = 0; } }
    go(); if (sc === 'giftroom') Lift.inGift();
  }, (opt && opt.caption) || (sc === 'boutique' ? 'The Santa Tree Hall' : sc === 'giftroom' ? 'Santa’s private gift room' : sc === 'aquarium' ? 'The aquarium ball pit' : ''), 0, (opt && opt.color) || '#000');   /* 7 Dec (night): opt – a caption and colour of its own (the portal's white flash) */
}

let santaBulb = null, santaAdded = false, chairsAdded = false, salonChairs = false, salonTables = false, salonBig = false, salonBits = false;   // 7 Dec: the Santa and his teddy can be moved like the furniture
let busy = false, glide = null; const joyS = { x: 0, y: 0 };
const soonEl = document.createElement('div'); soonEl.setAttribute('aria-live', 'polite'); soonEl.innerHTML = '<span>Coming soon</span><small>This little house is being made ready</small>';
Object.assign(soonEl.style, { position: 'fixed', left: '50%', top: '38%', transform: 'translate(-50%,-50%)', zIndex: '3', pointerEvents: 'none', opacity: '0', transition: 'opacity .6s', textAlign: 'center', color: '#fff8e8', textShadow: '0 2px 18px #000a', font: 'italic 600 clamp(34px,6vw,64px) Georgia,serif', display: 'flex', flexDirection: 'column', gap: '6px' });
soonEl.querySelector('small').style.cssText = 'font:italic 400 clamp(15px,2vw,20px) Georgia,serif;opacity:.9';
document.body.appendChild(soonEl); let soonOn = false;
const captionEl = document.getElementById('caption');
const LIGHT = '#fffaf0';
let hatchFall = null, fallDy = 0, dineExp = 1, tickleZoom = null;
const dineShade = { o: 0, el: (() => { const d = document.createElement('div'); d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:fixed;inset:0;pointer-events:none;mix-blend-mode:multiply;background:radial-gradient(ellipse at 50% 55%,#8a5426 0%,#4a2a10 75%);opacity:0;transition:opacity .2s'; canvas.after(d); return d; })() };   /* 9 Dec: the dining moods */
const _lp = new THREE.Vector3(), _lt = new THREE.Vector3(), _lq = new THREE.Quaternion(), _lq2 = new THREE.Quaternion(), _lm = new THREE.Matrix4(); let lotusHold = false;   // 7 Dec (night): the view while the lotus falls
// 7 Dec (late evening): the first time someone opens the site, the camera comes in from high above for 3 seconds – over the
// hangar, the carport, the well, the house with the mountains behind it, the helipad and the snowmobile – and comes to rest at
// the garden gate. Once per device (localStorage); a click or a key skips it; not with reduced motion.
const fly = { t: -1, dur: 5.0, done: null };
const FLY_KEY = 'stm-manor-flyin';
const flyP = [new THREE.Vector3(-30, 30, 62), new THREE.Vector3(-12, 19, 56), new THREE.Vector3(0, 5, 43)], flyT0 = new THREE.Vector3(-12, 0, 8);   /* low enough that the winter haze does not hide the start */
const _fp = new THREE.Vector3(), _ft = new THREE.Vector3(), _fe = new THREE.Vector3();
function startFly(done) {
  let seen = false; try { seen = localStorage.getItem(FLY_KEY) === '1'; } catch (e) {}
  if (seen || active !== 'garden' || matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try { localStorage.setItem(FLY_KEY, '1'); } catch (e) {}
  const j = SCENES.garden.jumps['Garden gate']; player.x = j[0]; player.z = j[1]; player.yaw = j[2]; player.pitch = -0.02;
  fly.t = 0; fly.done = done; busy = true; keys.clear(); held.clear();
  const skip = () => { if (fly.t >= 0) fly.t = fly.dur; };
  addEventListener('pointerdown', skip, { once: true }); addEventListener('keydown', skip, { once: true });
  return true;
}
function flyFrame(dt) {
  fly.t += dt; const k = Math.min(1, fly.t / fly.dur), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  _fe.copy(camera.position);   /* where you will stand: the gate, at eye height */
  const a = flyP[0], b = flyP[1], c = flyP[2], u = 1 - e;   /* a gentle curve down, then the last stretch to the eye */
  _fp.set(u * u * a.x + 2 * u * e * b.x + e * e * c.x, u * u * a.y + 2 * u * e * b.y + e * e * c.y, u * u * a.z + 2 * u * e * b.z + e * e * c.z);
  const land = Math.max(0, (e - 0.7) / 0.3); _fp.lerp(_fe, land * land * (3 - 2 * land));
  _ft.set(0, 0, -1).applyQuaternion(camera.quaternion).multiplyScalar(12).add(_fe);   /* what you will be looking at from the gate */
  const turn = Math.min(1, Math.max(0, (e - 0.35) / 0.65)); _ft.lerpVectors(flyT0, _ft, turn * turn * (3 - 2 * turn));
  camera.position.copy(_fp); camera.lookAt(_ft);
  if (k >= 1) { fly.t = -1; camera.position.copy(_fe); camera.rotation.set(player.pitch, -player.yaw, 0); busy = false; const d = fly.done; fly.done = null; if (d) d(); }
}   // 7 Dec (evening): the fall through the dining room hatch
function fadeTo(fn, caption = '', hold = 0, color = '#000') {
  busy = true; keys.clear(); held.clear();
  fadeEl.style.background = color; captionEl.style.color = color === '#000' ? '#f3e7d8' : '#3a2c22';
  captionEl.textContent = caption; captionEl.style.opacity = 0;
  fadeEl.style.opacity = 1;
  setTimeout(() => {
    fn();
    if (caption) captionEl.style.opacity = 1;
    setTimeout(() => {
      captionEl.style.opacity = 0; fadeEl.style.opacity = 0;
      setTimeout(() => busy = false, 700);
    }, hold + (caption ? 1600 : 150));
  }, 750);
}
let doorOpen = 0, doorTarget = 0;
const hallWarm = { n: 0, busy: false };   // 9 Dec: the hall's shaders, compiled ahead
let kitchenArmed = true, fearArmed = true;   // 7 Dec: you have to step away from the kitchen's garden doors before walking in again
// ---------------------------------------------------------------- garden front doors
function enterBoutique() {
  if (!boutiqueReady) { actionBtn.textContent = `The hall is being decorated… ${Math.round(boutiqueProgress * 100)}%`; return; }
  hall.level = 0; hall.onStair = false; setScene('boutique', 0, 4.6, 0); hallDoors.forEach(d => { d.target = 0; d.open = 0; });   // 7 Dec (evening): straight in, no fade to black and no caption (Mathilda: the black was too long)
}
function exitBoutique() {            // walk straight out through the open front doors into the garden
  const x = Math.max(-1.4, Math.min(1.4, player.x));
  setScene('garden', x, 1.25, player.yaw, true); doorOpen = 1; doorTarget = 1;
  hallDoors.forEach(d => { d.target = 0; d.open = 0; });
  setTimeout(() => { doorTarget = 0; }, 2500);
}

// ---------------------------------------------------------------- hall doors that swing open onto black
// three coords: x, z = -blender_y. axis = the direction the door's width runs along. out = away from the hall.
// warm Gustavian grey-blue, picked to sit with the sage walls; the raised mouldings a shade lighter
const leafMat = new THREE.MeshLambertMaterial({ color: 0x4a5656, emissive: 0x5b6a6a }), panelMat = new THREE.MeshLambertMaterial({ color: 0x566463, emissive: 0x6c7d7b });
const doorGlassMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.02, 0.035, 0.09) });
Doors.paint(leafMat, panelMat);
boutique.add(new THREE.HemisphereLight(0xfff6e8, 0xb8ab98, 2.4));
const HALL_DOORS = [
  { x: 0, z: 5.925, axis: 'x', w: 3.528, h: 3.679, y0: 0, out: [0, 1], level: 0, glazed: true, exit: true, name: 'the garden' },
  { x: 0, z: -10.175, axis: 'x', w: 2.36, h: 2.8, y0: 0, out: [0, -1], level: 0, name: 'the lift', lift: true, swingToHall: true },
  { x: -4.69, z: -10.175, axis: 'x', w: 2.36, h: 2.8, y0: 0, out: [0, -1], level: 0, name: 'the studio', cards: true },
  { x: 4.69, z: -10.175, axis: 'x', w: 2.36, h: 2.8, y0: 0, out: [0, -1], level: 0, name: 'the stone room', stones: true },
  { x: -9.375, z: 0.38, axis: 'z', w: 2.4, h: 2.77, y0: 0, out: [-1, 0], level: 0, name: 'the west wing', wing: true },
  { x: 9.375, z: 0.38, axis: 'z', w: 2.4, h: 2.77, y0: 0, out: [1, 0], level: 0, name: 'the east wing', wing: true },
  { x: -9.375, z: -7.97, axis: 'z', w: 2.14, h: 2.72, y0: 0, out: [-1, 0], level: 0, name: 'the room under the west stairs', wing: true },
  { x: 9.375, z: -7.97, axis: 'z', w: 2.14, h: 2.72, y0: 0, out: [1, 0], level: 0, name: 'the room under the east stairs', wing: true },
  // 5 Dec: upstairs the doors stand in the side galleries' walls (gallery.js): the balcony rooms at the back, and new doors over the wing doors
  { x: -10.8, z: -9.3, axis: 'z', w: 2.38, h: 2.72, y0: 3.6, out: [-1, 0], level: 1, name: 'the west balcony room', wing: true, flat: true },
  { x: 10.8, z: -9.3, axis: 'z', w: 2.38, h: 2.72, y0: 3.6, out: [1, 0], level: 1, name: 'the east balcony room', wing: true, flat: 1 },   /* 8 Dec: the leaf by the loungers folds flat to the wall, clear of them (the other has the back wall behind it) */
  { x: -10.8, z: 0.38, axis: 'z', w: 2.4, h: 2.77, y0: 3.6, out: [-1, 0], level: 1, name: 'the west upstairs room', wing: true },   // 5 Dec: in the straight gallery wall   // right above the wing door
  { x: 10.8, z: 0.38, axis: 'z', w: 2.4, h: 2.77, y0: 3.6, out: [1, 0], level: 1, name: 'the east upstairs room', wing: true },
  { x: 0, z: -12.555, axis: 'x', w: 2.36, h: 2.72, y0: 3.6, out: [0, -1], level: 1, name: 'the lift upstairs', lift2: true, swingToHall: true }   // 5 Dec: the lift stops here too
];
const clickable = [];            // meshes a click can open
function buildLeaf(d, side) {    // side -1 = hinge at the low end, +1 = hinge at the high end
  // 5 Dec: the leaves are the Blender doors (doors.js): panelled, or glazed for the doors to the garden
  const lw = d.w / 2 - 0.002, g = new THREE.Group();
  const L = Doors.leaf(d.glazed ? 'glazed' : 'panel', lw, d.h, { leaf: leafMat, mould: panelMat, glass: doorGlassMat }, { astragal: side > 0, door: d, shade: true });
  if (d.axis === 'x') L.scale.x = -side; else L.rotation.y = side < 0 ? -Math.PI / 2 : Math.PI / 2;   // the leaf runs from the hinge towards the middle
  g.add(L);
  const hinge = (d.axis === 'x') ? new THREE.Vector3(d.x + side * d.w / 2, d.y0, d.z) : new THREE.Vector3(d.x, d.y0, d.z + side * d.w / 2);
  g.position.copy(hinge); boutique.add(g);
  // angle that swings this leaf away from the hall
  const o = (d.axis === 'x' ? d.out[1] : d.out[0]) * (d.swingToHall ? -1 : 1);
  const swing = (d.flat === true || d.flat === side) ? 2.95 : 1.5;   /* 8 Dec: flat may name one leaf (side) only */   /* 7 Dec (night): d.flat – the leaves fold right back against the inside wall (the white bedroom: the closet stays in view) */
  g.userData.openAngle = d.axis === 'x' ? (side < 0 ? -o : o) * swing : (side < 0 ? o : -o) * swing;
  return g;
}
const hallDoors = HALL_DOORS.map(d => Object.assign(d, { leaves: [buildLeaf(d, -1), buildLeaf(d, 1)], open: 0, target: 0 }));
// invisible click areas covering each whole doorway (so the seam between leaves still counts)
const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });
for (const d of hallDoors) {
  const m = new THREE.Mesh(d.axis === 'x' ? new THREE.BoxGeometry(d.w, d.h, 0.4) : new THREE.BoxGeometry(0.4, d.h, d.w), hitMat);
  m.position.set(d.x, d.y0 + d.h / 2, d.z); m.userData.door = d; clickable.push(m); boutique.add(m);
}
const doorLightMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.97, 0.9).multiplyScalar(2.6) });
for (const d of hallDoors) {
  if (d.exit || d.lift || d.lift2 || d.stones || d.cards || d.wing) continue;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(d.w + 1.6, d.h + 1.2), doorLightMat);
  m.position.set(d.x + d.out[0] * 0.9, d.y0 + d.h / 2, d.z + d.out[1] * 0.9);
  m.lookAt(d.x, d.y0 + d.h / 2, d.z); boutique.add(m);
}
const liftDoor = hallDoors.find(d => d.lift), liftDoor2 = hallDoors.find(d => d.lift2);
const BASEMENT_DOORS = [-1, 1].map(sg => ({ x: sg * 7.9, z: -1.02, out: [0, 1], level: 0, basement: true, name: sg < 0 ? 'the west cellar' : 'the east cellar' }));
const gardenDoorHit = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.7, 0.5), hitMat);
gardenDoorHit.position.set(0, 0.8 + 1.85, 0.8); garden.add(gardenDoorHit);

let nearDoor = null, inVoid = null, modal = false;
// a small burst of golden sparks where something was placed
const sparks = [];
const sparkTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
function sparkle(p) {
  const n = 26, pos = new Float32Array(n * 3), vel = [];
  for (let i = 0; i < n; i++) { pos.set([p.x, p.y, p.z], i * 3); vel.push(new THREE.Vector3((Math.random() - 0.5) * 1.6, Math.random() * 1.4 + 0.2, (Math.random() - 0.5) * 1.6)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: sparkTex, size: 0.09, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(2, 1.7, 1.1), toneMapped: false }));
  boutique.add(pts); sparks.push({ pts, vel, life: 1 });
}
let aquaSide = 1;
function intoAquarium(side) {
  aquaSide = side;
  fadeTo(() => { setScene('aquarium', side * Aqua.SD.x, -4.9, Math.PI); hall.basement = false; Aqua.liftDoorsNow(true); }, 'The aquarium ball pit', 300, '#050d20');   // 6 Dec: in through the door at the foot of that stair
}
function leaveAquarium() {
  fadeTo(() => { setScene('boutique', aquaSide * 7.9, -2.1, 0); hall.level = 0; hall.onStair = false; hall.basement = true; }, '', 0, '#050d20');
}
// which side of a door you are on: > 0 beyond it (in the room), < 0 in the hall; and whether you stand in its opening
function doorSide(d) { return (player.x - d.x) * d.out[0] + (player.z - d.z) * d.out[1]; }
function inDoorway(d) { return alongDist(d) < d.w / 2 + 0.1 && Math.abs(doorSide(d)) < 0.75; }
function toggleDoor(d) { if (d.target && inDoorway(d)) return; d.target = d.target ? 0 : 1; }
function wallDist(d) { return d.axis === 'x' ? Math.abs(player.z - d.z) : Math.abs(player.x - d.x); }
function alongDist(d) { return d.axis === 'x' ? Math.abs(player.x - d.x) : Math.abs(player.z - d.z); }
function intoVoid(d) {
  if (d.exit) { exitBoutique(); return; }
  busy = true; keys.clear(); held.clear(); inVoid = d;
  captionEl.textContent = (d.basement ? 'Down here: ' : 'Behind this door: ') + d.name + ' · coming soon'; captionEl.style.opacity = 0;
  fadeEl.style.background = LIGHT; captionEl.style.color = '#3a2c22'; fadeEl.style.opacity = 1;
  setTimeout(() => { captionEl.style.opacity = 1; busy = false; }, 750);
}
function backFromVoid() {
  const d = inVoid; if (!d) return;
  inVoid = null; captionEl.style.opacity = 0;
  fadeTo(() => {
    if (d.basement) { player.x = d.x; player.z = -7.6; player.yaw = Math.PI; hall.basement = false; }
    else { player.x = d.x - d.out[0] * 1.9; player.z = d.z - d.out[1] * 1.9; player.yaw = Math.atan2(-d.out[0], d.out[1]); d.target = 0; d.open = 0; }
    hall.level = d.level; hall.onStair = false;
  }, '', 0, LIGHT);
}
// ---- the forest around the garden
const FOREST_R = 40.5;
const roadDark = Object.assign(document.createElement('div'), { ariaHidden: 'true' });
Object.assign(roadDark.style, { position: 'fixed', inset: '0', background: '#000', opacity: '0', pointerEvents: 'none', zIndex: '1' }); document.body.appendChild(roadDark);
function intoForest(road) {
  fadeTo(() => { player.x = 0; player.z = 34; player.yaw = 0; player.pitch = -0.02; roadDark.style.opacity = 0; }, road ? 'The road disappears into the dark woods… and you find your way back to the gate' : 'You wander into the snowy forest… and find your way back to the gate', 300);
}
function doAction() {
  if (inVoid) { backFromVoid(); return; }
  if (busy) return;
  const k = actionBtn.dataset.kind;
  if (k === 'open-garden') doorTarget = 1;
  else if (k === 'hatch') { const up = Lift.hatchToggle(); hint.textContent = up ? 'It is dark up here… something for later' : 'Back down in the gift room'; }
  else if (k === 'enter') enterBoutique();
  else if (k === 'open' && nearDoor) toggleDoor(nearDoor);
  else if (k === 'through' && nearDoor) intoVoid(nearDoor);
  else if (k === 'tree') { if (Deco.trayOpen()) Deco.closeTray(); else Deco.openTray(); }
  else if (k === 'wish') Deco.openWish();
  else if (k === 'books') Furn.chooseBook();
  else if (k === 'heli') Heli.start();
  else if (k === 'car') Car.start();
  else if (k === 'slide-up') { if (Slide.crawl()) { busy = true; hatchFall = { crawl: true }; fallDy = 0; hint.textContent = 'Up you go, round and round…'; } }   /* 11 Dec: back up to the dining room */
  else if (k === 'sled') Sled.start();
  else if (k === 'jet') Jet.board();
  else if (k === 'pump') Pump.pump();
  else if (k === 'mail') Mailbox.post();
  else if (k === 'hdoor') Jet.toggleDoor();
  else if (k === 'sheet') Jet.openSheet();
  else if (k === 'putFlowers') { Flowers.putDown(player.x, player.z, hall.level ? 3.6 : 0, hall.level, player.yaw); hint.textContent = 'The flowers stand here now'; }
  else if (k === 'lift-in') Lift.stepIn();
  else if (k === 'lift-in-up') glide = { x: 0, z: -11.3 + Lift.UP.dz, yaw: Math.PI };
  else if (k === 'stone') Stones.pick();
  else if (k === 'card') Cards.openMaker();
  else if (k === 'bedIn' || k === 'bedOut') { glide = Bedroom.glideFor(k === 'bedIn' ? 'in' : 'out'); hint.textContent = k === 'bedIn' ? 'Bounce gently… walk about on the bed' : 'The Sleep Closet is ahead · the door out is right behind you'; }
  else if (k === 'aqua-up') { aquaSide = Aqua.doorAt(player.x, player.z) || aquaSide; leaveAquarium(); }
  else if (k === 'aqua-lift') { Lift.showPanel('aqua'); setTimeout(() => SpaceLift.prepare(), 60); }
  else if (k === 'ride') { Lift.showPanel(hall.level); setTimeout(() => SpaceLift.prepare(), 60); }   // 6 Dec: space gets ready while you choose
  else if (k === 'roofLift') fadeTo(() => { roof.y = null; roof.air = false; setScene('boutique', 0, -11.3, Math.PI); hall.level = 0; hall.onStair = false; hall.basement = false; liftDoor.open = liftDoor.target = liftDoor.lin = 0; Lift.backFromRoof(); }, 'The hall', 500, '#151a12');
  else if (k === 'lift-up') Lift.goUp();
}
actionBtn.addEventListener('click', doAction);

// ---------------------------------------------------------------- input
const keys = new Set(), held = new Set();
let spaceK = 0;   // 6 Dec: how far up towards space the jet is (0…1)
// 5 Dec: ← → turn the view (A / D still step sideways)
const KEYMAP = { KeyR: 'up', PageUp: 'up', KeyF: 'down', PageDown: 'down', KeyW: 'forward', ArrowUp: 'forward', KeyS: 'back', ArrowDown: 'back', KeyA: 'left', ArrowLeft: 'turnL', KeyD: 'right', ArrowRight: 'turnR', KeyQ: 'turnL' };
addEventListener('keydown', e => {
  if (modal) return;
  if (e.target === jumpSel && /Arrow|Enter|Space/.test(e.code)) return;
  if (KEYMAP[e.code]) { keys.add(KEYMAP[e.code]); e.preventDefault(); }
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') keys.add('fast');
  if (e.code === 'KeyE' || e.code === 'Enter') doAction();
});
addEventListener('keyup', e => { if (KEYMAP[e.code]) keys.delete(KEYMAP[e.code]); if (e.code.startsWith('Shift')) keys.delete('fast'); });
addEventListener('blur', () => { keys.clear(); held.clear(); });
document.querySelectorAll('[data-step]').forEach(b => {
  const step = b.dataset.step;   // ↶ ↷ turn, ← → step sideways
  const on = e => { e.preventDefault(); held.add(step); b.setPointerCapture?.(e.pointerId); };
  const off = () => held.delete(step);
  b.addEventListener('pointerdown', on); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => b.addEventListener(t, off));
});
let fast = true;   // 6 Dec (evening): fast walking is the default now; the button gives a slow walk
fastBtn.setAttribute('aria-pressed', 'false'); fastBtn.addEventListener('click', () => { fast = !fast; fastBtn.setAttribute('aria-pressed', !fast); });
// 5 Dec: Reset takes you back to where the visit starts, at the garden gate; the language button sits top right
{ const rb = document.createElement('button'); rb.id = 'reset'; rb.textContent = '⟲ ' + I18n.t('Reset'); rb.title = 'Everything back to ordinary, from the garden gate';
  fastBtn.before(rb);
  rb.addEventListener('click', () => {   // 7 Dec: Reset makes everything ordinary again: every choice and every moved thing back as it was, then a fresh start at the gate
    const KEEP = new Set(['stm-manor-lang', 'stm-manor-comfort', 'stm-manor-music', 'stm-arcade-best', 'stm-manor-cards']);   // kept: your language, comfort settings, sound, arcade score and the cards you wrote
    try { Object.keys(localStorage).filter(k => (k.startsWith('stm-manor') || k.startsWith('stm-bulbs')) && !KEEP.has(k)).forEach(k => localStorage.removeItem(k)); sessionStorage.setItem('stm-reset', '1'); } catch (e) {}
    location.reload(); });
  if (false) rb.addEventListener('click', () => { canvas.focus(); Bulbs.resetRead(); if (busy) { location.reload(); return; } Heli.abort(); Car.abort(); Jet.abort(); Sled.abort(); document.querySelectorAll('.cm-wrap,.xin-ui.xin-lp').forEach(e => e.remove());
    { const S = facadeSpots.sled, H = facadeSpots.sledHome, o = facadeSpots.sledObj; if (S && H) { Object.assign(S, H); if (o) { o.position.x = H.x; o.position.z = H.z; o.rotation.y = H.ry; } } try { localStorage.removeItem('stm-manor-sled'); } catch (e) {} }   // the sled home again
    Cafe.reset();   // and the café table and chairs
    jumpTo('garden', 'Garden gate'); }); }
fastBtn.textContent = I18n.t('Slow walk'); fullBtn.textContent = I18n.t('Full screen'); { const bb = $('#book'); if (bb) bb.textContent = I18n.t('❦ Quote book'); }
I18n.button(); I18n.watch(hint, actionBtn, document.getElementById('caption'));
// 5 Dec: the welcome: "The Santa Tree – Santa's house up north, preparing for Christmas", then "Welcome in"; a click closes it
function showIntro() {
  const el = document.createElement('div'); el.className = 'intro'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', I18n.t('The Santa Tree'));
  el.innerHTML = `<div class="i1"><h2>${I18n.t('The Santa Tree')}</h2><p>${I18n.t('Santa’s house up north, preparing for Christmas')}</p></div><div class="i2"><h2>${I18n.t('Come in from the cold')}</h2></div><small>${I18n.t('Click anywhere to begin')}</small>`;
  const st = document.createElement('style');
  st.textContent = `.intro{position:fixed;inset:0;z-index:8;display:grid;place-items:center;background:radial-gradient(ellipse at center,rgba(20,24,34,.55),rgba(10,12,18,.82));cursor:pointer;transition:opacity 1.2s;color:#fbf3e2;text-align:center;font-family:Georgia,serif}
.intro>div{grid-area:1/1;opacity:0;transition:opacity 1.4s;padding:0 24px}.intro h2{font:italic 600 clamp(40px,7vw,84px) Georgia,serif;margin:0 0 12px;text-shadow:0 4px 30px #000a;letter-spacing:.01em}
.intro p{font:italic clamp(18px,2.6vw,28px) Georgia,serif;margin:0;opacity:.92}.intro small{position:absolute;bottom:28px;left:0;right:0;font:14px system-ui,sans-serif;opacity:.7}.intro .on{opacity:1}`;
  document.head.appendChild(st); document.body.appendChild(el);
  const [a, b] = el.querySelectorAll('.intro>div'); let gone = false; const T = [];
  const close = () => { if (gone) return; gone = true; T.forEach(clearTimeout); el.style.opacity = 0; setTimeout(() => el.remove(), 1300); canvas.focus(); };
  el.addEventListener('click', close); addEventListener('keydown', close, { once: true });
  T.push(setTimeout(() => a.classList.add('on'), 200), setTimeout(() => a.classList.remove('on'), 4600), setTimeout(() => b.classList.add('on'), 6100), setTimeout(() => b.classList.remove('on'), 8600), setTimeout(close, 9400));
}

const bookBtn = document.getElementById('book'); bookBtn.addEventListener('click', () => Deco.showQuoteBook());
fullBtn.addEventListener('click', async () => {
  try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen(); else await document.exitFullscreen(); } catch (e) { }
});
document.addEventListener('fullscreenchange', () => fullBtn.setAttribute('aria-pressed', !!document.fullscreenElement));
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let drag = null, furnDrag = false, sledDrag = null, flowerDrag = false, cafeDrag = false;
// may a café piece stand here: inside the garden, not on you, clear of everything else
// 5 Dec (evening): the helicopter can also be started from the 'Helipad' jump spot, a few metres back, while you look at it
function heliInSight() {
  if (!Heli.near(Heli.PAD.x, Heli.PAD.z)) return false;   // not parked
  const dx = Heli.PAD.x - player.x, dz = Heli.PAD.z - player.z, d = Math.hypot(dx, dz);
  return d < 14.5 && (dx * Math.sin(player.yaw) - dz * Math.cos(player.yaw)) / d > 0.85;
}
// 5 Dec (evening): 'Make a wish' only while the whole glass globe with the dove is on the screen
const _gv = new THREE.Vector3();
function globeInView() {
  camera.updateMatrixWorld();
  for (const dx of [-0.33, 0.33]) for (const dz of [-0.33, 0.33]) for (const y of [1.17, 1.85]) {
    _gv.set(Deco.PEDESTAL.x + dx, y, Deco.PEDESTAL.z + dz).project(camera);
    if (_gv.z > 1 || Math.abs(_gv.x) > 0.96 || Math.abs(_gv.y) > 0.96) return false;
  }
  return true;
}
function cafeOk(nx, nz, name, r) {
  if (Math.hypot(nx, nz + 6) > FOREST_R - 1 || Math.hypot(nx - player.x, nz - player.z) < 0.5 + r) return false;
  for (const c of colliders) { if (c.cafe === name) continue; const pad = c.cafe ? r - 0.05 : r + 0.1; if (c.r !== undefined ? Math.hypot(nx - c.x, nz - c.z) < c.r + pad : nx > c.x0 - pad && nx < c.x1 + pad && nz > c.z0 - pad && nz < c.z1 + pad) return false; }
  return true;
}
const heliLook = { dyaw: 0, dpitch: 0 };
// 5 Dec: the kick-sled in the garden can be pulled about: press on it and drag; it turns the way you pull it
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), groundHit = new THREE.Vector3();
function sledGrab(r) {
  const S = facadeSpots.sled, o = facadeSpots.sledObj; if (!o) return false;
  const h = r.intersectObject(o, true)[0]; if (!h || h.distance > 12) return false;
  if (!r.ray.intersectPlane(groundPlane, groundHit)) return false;
  sledDrag = { dx: S.x - groundHit.x, dz: S.z - groundHit.z }; hint.textContent = 'Pull the sled where you like it'; return true;
}
function sledMove(r) {
  const S = facadeSpots.sled, o = facadeSpots.sledObj; if (!o || !r.ray.intersectPlane(groundPlane, groundHit)) return;
  const nx = groundHit.x + sledDrag.dx, nz = groundHit.z + sledDrag.dz, mx = nx - S.x, mz = nz - S.z, md = Math.hypot(mx, mz);
  if (md < 0.005 || md > 3) return;
  if (Math.hypot(nx, nz + 6) > FOREST_R - 1 || Math.hypot(nx - player.x, nz - player.z) < 0.9) return;
  for (const c of colliders) { if (c.r !== undefined && c.r === 0.7 && Math.abs(c.x - S.x) < 1e-6) continue; if (c.r !== undefined ? Math.hypot(nx - c.x, nz - c.z) < c.r + 0.6 : nx > c.x0 - 0.6 && nx < c.x1 + 0.6 && nz > c.z0 - 0.6 && nz < c.z1 + 0.6) return; }
  S.x = nx; S.z = nz; o.position.x = nx; o.position.z = nz;
  if (md > 0.02) { let want = Math.atan2(mx, mz), d = want - o.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.rotation.y += d * 0.25; S.ry = o.rotation.y; }
}
function rayAt(e) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera); return ray;
}
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId); canvas.focus();
  // sofa and table: drag them over the floor instead of turning the view
  if (active === 'boutique' && boutiqueReady && !busy && !modal && !inVoid && !hall.onStair && hall.level === 0 && Wonder.grab(rayAt(e))) { wonderDrag = true; drag = null; return; }   // 7 Dec: the Alice screen: drag to move, click to read
  if (active === 'boutique' && boutiqueReady && !busy && !modal && !inVoid && !hall.onStair && Speaker.grab(rayAt(e), hall.level)) { speakerDrag = true; drag = null; return; }
  if (active === 'garden' && !busy && !modal && !inVoid && GymFun.grab(rayAt(e))) { ladderDrag = true; drag = null; return; }   // 9 Dec: the gym's ladder
  if (active === 'boutique' && boutiqueReady && !busy && !modal && !inVoid && !hall.onStair && hall.level === 1 && BedCurtains.grab(rayAt(e))) { curtainDrag = true; drag = null; return; }   // 9 Dec: the bed's drapes
  if (active === 'boutique' && boutiqueReady && !busy && !modal && !inVoid && !hall.onStair && hall.level === 0) { const r = rayAt(e); if (Dine.hitDist(r) < Math.min(Furn.pickDist(r), Flowers.hitDist(r)) && Dine.grab(r)) { dineDrag = true; drag = null; return; } }   /* 9 Dec: plates, glasses, candles, cookies */
  if (active === 'boutique' && boutiqueReady && !busy && !modal && !inVoid && !hall.onStair && hall.level === 0 && Kitchen.bowlGrab(rayAt(e))) { bowlDrag = true; drag = null; return; }   // 9 Dec: the clementines
  if (active === 'boutique' && boutiqueReady && !busy && !modal && !inVoid && !hall.onStair && Cushions.grab(rayAt(e), hall.level)) { pillowDrag = true; drag = null; return; }   // 8 Dec: the sofa cushions in the Think, Feel & Dream room   // 8 Dec: the white speaker: drag to move, click the middle for music
  if (active === 'boutique' && boutiqueReady && !busy && !modal && !inVoid && !Advice.hits(rayAt(e)) && !(Flowers.hitDist(rayAt(e)) < Furn.pickDist(rayAt(e))) && Furn.grab(rayAt(e), hall.onStair ? -1 : hall.level)) { furnDrag = true; drag = null; return; }
  if (active === 'boutique' && boutiqueReady && !busy && !modal && !inVoid && !Advice.hits(rayAt(e)) && Flowers.grab(rayAt(e), hall.onStair ? -1 : hall.level)) { flowerDrag = true; drag = null; return; }
  if (active === 'boutique' && boutiqueReady && !busy && !modal && !inVoid && Deco.grab(rayAt(e))) { drag = null; return; }   // 5 Dec: a decoration on the tree: drag it about
  if (active === 'garden' && !busy && !modal && !Heli.busy()) { const m = Cafe.grab(rayAt(e)); if (m) { cafeDrag = true; drag = null; hint.textContent = m; return; } }
  if (active === 'garden' && !busy && !modal && sledGrab(rayAt(e))) { drag = null; return; }
  drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
});
canvas.addEventListener('dblclick', e => { if (active === 'boutique' && !modal && !busy && Wonder.turn(rayAt(e))) return; if (active === 'boutique' && !modal && !busy) Furn.turn(rayAt(e), hall.onStair ? -1 : hall.level); });
canvas.addEventListener('pointermove', e => {
  if (wonderDrag) { Wonder.move(rayAt(e)); return; }
  if (speakerDrag) { Speaker.move(rayAt(e)); return; }
  if (ladderDrag) { GymFun.move(rayAt(e)); return; }
  if (curtainDrag) { BedCurtains.move(rayAt(e)); return; }
  if (bowlDrag) { Kitchen.bowlMove(rayAt(e)); return; }
  if (dineDrag) { Dine.move(rayAt(e)); return; }
  if (pillowDrag) { Cushions.move(rayAt(e)); return; }
  if (furnDrag) { Furn.move(rayAt(e)); return; }
  if (flowerDrag) { Flowers.move(rayAt(e)); return; }
  if (Deco.moving()) { Deco.moveTo(rayAt(e)); return; }
  if (sledDrag) { sledMove(rayAt(e)); return; }
  if (cafeDrag) { Cafe.move(rayAt(e), cafeOk); return; }
  if (!drag || drag.id !== e.pointerId) return;
  if (active === 'garden' && Heli.busy()) { heliLook.dyaw -= (e.clientX - drag.x) * 0.0045 * Comfort.lookK(); heliLook.dpitch += (e.clientY - drag.y) * 0.0035 * Comfort.lookK(); drag.x = e.clientX; drag.y = e.clientY; return; }
  player.yaw -= (e.clientX - drag.x) * 0.0045 * Comfort.lookK();   /* 5 Dec: drag the view like in the other walkthroughs */
  player.pitch = Math.max(-1.1, Math.min(1.1, player.pitch + (e.clientY - drag.y) * 0.0035 * Comfort.lookK()));
  drag.x = e.clientX; drag.y = e.clientY;
});
let downAt = null;
canvas.addEventListener('pointerdown', e => { downAt = { x: e.clientX, y: e.clientY, t: performance.now() }; goChip.hidden = true; });
canvas.addEventListener('pointerup', e => {
  if (wonderDrag) { wonderDrag = false; const moved = Wonder.drop(); if (!moved && !busy && !modal) hint.textContent = Wonder.openNow(); else if (moved) hint.textContent = 'The Alice screen stays here'; downAt = null; return; }
  if (ladderDrag) { ladderDrag = false; const m = GymFun.drop(); if (m) hint.textContent = m; downAt = null; return; }
  if (curtainDrag) { curtainDrag = false; const m = BedCurtains.drop(); if (m) hint.textContent = m; downAt = null; return; }
  if (dineDrag) { dineDrag = false; const m = Dine.drop(); if (m) { hint.textContent = m; downAt = null; return; } }   /* not moved: a click (a cookie cracks open) */
  if (bowlDrag) { bowlDrag = false; const m = Kitchen.bowlDrop(); if (m) hint.textContent = m; downAt = null; return; }
  if (pillowDrag) { pillowDrag = false; const m = Cushions.drop(); if (m) hint.textContent = m; downAt = null; return; }
  if (speakerDrag) { speakerDrag = false; const m = Speaker.drop(camera); if (m) hint.textContent = m; downAt = null; return; }
  if (furnDrag) { furnDrag = false; if (Furn.drop()) { downAt = null; return; } }   /* 9 Dec (later): not moved, so it was a click (the lamps on the tables still switch) */
  if (flowerDrag) { flowerDrag = false; Flowers.drop(); downAt = null; return; }
  if (Deco.moving() && Deco.release()) { downAt = null; return; }   // dragged: not a click
  if (cafeDrag) { cafeDrag = false; Cafe.drop(); downAt = null; return; }
  if (sledDrag) { sledDrag = null; downAt = null; const S = facadeSpots.sled; try { localStorage.setItem('stm-manor-sled', JSON.stringify({ x: S.x, z: S.z, ry: S.ry })); } catch (e) {} return; }
  if (!downAt || Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 6 || busy || inVoid || modal) return;
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  if (active === 'giftroom') { const bm = Bulbs.handleClick(ray, active); if (bm) { hint.textContent = bm; return; } if (Lift.giftLiftHit(ray) && !Lift.giftBusy()) { if (Lift.nearLiftDown(player.x, player.z)) Lift.goUp(); else { glide = { x: 0, z: 2.9, yaw: Math.PI }; hint.textContent = 'The lift doors open – click them again (or press E) to ride up'; } return; } Lift.giftClick(ray); return; }   // 7 Dec (evening): its bulb first
  { const msg = Bulbs.handleClick(ray, active); if (msg) { hint.textContent = msg; return; } }
  { const msg = FactCabinets.handleClick(ray, active, hall.onStair ? -1 : hall.level); if (msg) { hint.textContent = msg; return; } }   // 7 Dec: the medicine cabinet's door   // 6 Dec: a flyer's bulb
  if (active === 'fear') { const msg = Fear.handleClick(ray); if (msg) hint.textContent = msg; return; }   // 7 Dec: the glass flowers in the Wood of Fear
  if (active === 'aquarium') { const msg = Aqua.handleClick(ray); if (msg) { hint.textContent = msg; Labels.sayAt(msg, e.clientX, e.clientY, 'aqua-ball'); } return; }   // 5 Dec: the flying balls
  if (active === 'boutique') { const msg = Lift.handleClick(ray); if (msg) { hint.textContent = msg; return; } }
  { const msg = Milkshake.handleClick(ray, active, hall.onStair ? -1 : hall.level); if (msg) { hint.textContent = msg; return; } }   // 7 Dec: the milkshake
  if (active === 'boutique' && hall.level === 0 && !hall.onStair) { const msg = CeilHatch.handleClick(ray); if (msg) { hint.textContent = msg; return; } }   // 7 Dec (night): the ceiling hatch
  if (active === 'boutique' && hall.level === 0 && !hall.onStair) { const msg = Hatch.handleClick(ray); if (msg) { hint.textContent = msg; return; } }   // 7 Dec (evening): the dining room hatch
  if (active === 'boutique' && hall.level === 1) { const msg = Closet.handleClick(ray); if (msg) { hint.textContent = msg; return; } }   // 7 Dec: the Sleep Closet
  if (active === 'boutique' && hall.level === 0) { const msg = Piano.handleClick(ray); if (msg) { hint.textContent = msg; return; } }   // 7 Dec: play the grand piano
  if (active === 'boutique' && hall.level === 0) { const msg = Wonder.handleClick(ray); if (msg) { hint.textContent = msg; return; } }   // 7 Dec: Alice's page wall
  if (active === 'boutique' && hall.level === 0) { const msg = Advice.handleClick(ray); if (msg) { hint.textContent = msg; return; } }   // 7 Dec: open/close the laptop, scroll its advice
  if (active === 'boutique' && hall.level === 0) { const msg = LibCab.handleClick(ray); if (msg) { hint.textContent = msg; const v = LibCab.takeView(); if (v === 'wonder') glide = Wonder.view(); else if (v) glide = v; return; } }   // 7 Dec: the library cupboards
  if (active === 'boutique' && hall.level === 0 && !hall.onStair) { const msg = Vacuum.click(ray); if (msg) { hint.textContent = msg; return; } }
  if (active === 'boutique' && hall.level === 0 && !hall.onStair) { const msg = Fortune.click(ray); if (msg) { hint.textContent = msg; return; } }
  if (active === 'boutique' && hall.level === 0) { const msg = Kitchen.handleClick(ray); if (msg) { hint.textContent = msg; return; } }   // 6 Dec: Drawer 01 in the kitchen   // 5 Dec: the box under the seat in the lift
  if (active === 'boutique') { const msg = Xin.handleClick(ray); if (msg) { hint.textContent = msg; const h = msg; Labels.sayAt(msg, e.clientX, e.clientY, h.startsWith('The lounger') ? 'xin-lounger' : 'xin-screen'); return; } }   // 5 Dec: the X-In screen and loungers
  if (active === 'boutique' && hall.level === 1) { const msg = Tfd.giftClick(ray); if (msg) { hint.textContent = msg; return; } }   // 8 Dec: the present on the table opens
  if (active === 'boutique' && hall.level === 1) { const msg = Portal.handleClick(ray); if (msg) { hint.textContent = msg; return; } }   // 7 Dec (night): the portal in the travel room
  if (active === 'boutique') { const msg = Travel.handleClick(ray); if (msg) { hint.textContent = msg; const h = msg; Labels.sayAt(msg, e.clientX, e.clientY, h.includes('globe') ? 'tr-globe' : 'tr-pic'); return; } }   // 5 Dec: the globe and the travel pictures
  if (active === 'garden') { const msg = Houses.hammockClick(ray); if (msg) { hint.textContent = msg; return; } }   // 9 Dec: the hammock swings, with a laugh
  if (active === 'garden') { const msg = Balls.click(ray, camera); if (msg) { hint.textContent = msg; return; } }   // 9 Dec: the basketballs
  if (active === 'garden') { const msg = GymFun.click(ray); if (msg) { hint.textContent = msg; return; } }   // 9 Dec: the dumbbells: OMG Heavy!
  if (active === 'garden') { const msg = Hay.handleClick(ray); if (msg) { hint.textContent = msg; return; } }   // 7 Dec: the hay snorts, Peace snorts back
  if (active === 'garden' && !glide) { const t = Tickle.click(ray, player); if (t) { hint.textContent = t.text; for (const f of [1, 0.75, 0.5]) { const gx = player.x + (t.x - player.x) * f, gz = player.z + (t.z - player.z) * f; if (standOk(player.x, player.z, gx, gz)) { tickleZoom = { t: 0, k: 0, go: { x: gx, z: gz, yaw: player.yaw, speed: 7, hop: { x: player.x, z: player.z, d: Math.hypot(gx - player.x, gz - player.z) || 1 } } }; busy = true; break; } } return; } }   /* 11 Dec: first the view zooms in to the plant, then the jump back */   // 9 Dec: the tickle plant: it folds, you jump back
  if (active === 'garden') { const msg = Snowballs.handleClick(ray); if (msg) { hint.textContent = msg; if (Math.hypot(player.x + 9.5, player.z - 25.5) > 0.5) glide = { x: -9.5, z: 25.5, yaw: -2.05, pitch: -0.1 }; return; } }   // 7 Dec: the snowballs before the spruce's lights behind them
  { const msg = Lights.handleClick(ray, active); if (msg) { hint.textContent = msg; const h = msg; Labels.sayAt(msg, e.clientX, e.clientY, 'lamp'); return; } }
  if (active === 'boutique') { const msg = Wings.gardenDoorClick(ray); if (msg) { hint.textContent = msg; return; } }   // 7 Dec: the kitchen's garden doors
  if (active === 'boutique') { const msg = Wings.curtainClick(ray); if (msg) { hint.textContent = msg; const h = msg; Labels.sayAt(msg, e.clientX, e.clientY, ''); return; } }   // 5 Dec: draw the bedroom curtains
  if (active === 'garden') {
    { const msg = SpaPool.handleClick(ray); if (msg) { hint.textContent = msg; return; } }   // 7 Dec: the pool's bubble buttons
    { const hh = Heli.hits(ray); if (hh && hh.distance < 18 && !Heli.busy()) { Heli.start(); return; } }
    { const ch = Car.hits(ray); if (ch && ch.distance < 14 && !Car.busy() && !Heli.busy()) { Car.start(); return; } }
    { const ph = Pump.hits(ray); if (ph && ph.distance < 6) { Pump.pump(); return; } }
    { const mh = Mailbox.hits(ray); if (mh && mh.distance < 8) { Mailbox.post(); return; } }
    { const dh = Jet.doorHits(ray); if (dh && dh.distance < 9) { if (dh.kind === 'door') Jet.toggleDoor(); else Jet.openSheet(); return; } }
    { const jh = Jet.hits(ray); if (jh && !Car.busy() && !Heli.busy()) { if (Jet.near(player.x, player.z)) Jet.board(); else hint.textContent = `Walk up to the ${Names.name('jet')} to board it`; return; } }   // 6 Dec: only from where the prompt shows
    const hit = ray.intersectObjects([...doors, gardenDoorHit], true)[0];
    if (hit && hit.distance < 14) { if (!doorTarget) doorTarget = 1; else if (Math.hypot(player.x, player.z - 1) < 4) enterBoutique(); }
    else offerGo(ray, e.clientX, e.clientY);
    return;
  }
  if (Stones.handleClick(ray)) return;
  if (Cards.handleClick(ray)) return;
  if (Furn.handleClick(ray)) return;
  if (Paint.handleClick(ray)) return;
  if (Books.handleClick(ray, Deco.quoteMeshes())) return;
  if (Deco.handleClick(ray, hall.level)) return;
  const hit = ray.intersectObjects(clickable, false)[0];
  if (!hit) { offerGo(ray, e.clientX, e.clientY); return; }
  const d = hit.object.userData.door;
  if (d.level === hall.level && hit.distance > 9) { offerGo(ray, e.clientX, e.clientY); return; }   // 6 Dec (evening): far off: offer to walk there
  if (d.level !== hall.level && !hall.onStair && !hall.basement) { offerGo(ray, e.clientX, e.clientY); return; }   // 9 Dec: a door on the other floor: offer the short cut there
  if (hit.distance > 9 || d.level !== hall.level) { hint.textContent = 'Walk a little closer to open that door'; return; }
  if (d.lift || d.lift2) { d.target = 1; d.hold = performance.now() + 12000; if (Math.hypot(player.x - d.x, player.z - d.z) > 1.8) glide = { x: d.x, z: d.z + 1.1, yaw: Math.PI }; hint.textContent = 'The lift is open – step in'; return; }   /* 9 Dec: clicked from afar it stays open and you walk up to it */   // 5 Dec: the lift doors just open; you step in (no old 'coming soon' note)
  if (d.open > 0.6 && wallDist(d) < 2.2 && !d.stones && !d.cards && !d.wing) intoVoid(d); else toggleDoor(d);
});
['pointerup', 'pointercancel'].forEach(t => canvas.addEventListener(t, () => { drag = null; if (furnDrag && t === 'pointercancel') { furnDrag = false; Furn.drop(); } if (dineDrag && t === 'pointercancel') { dineDrag = false; Dine.drop(); } }));

// ---------------------------------------------------------------- 5 Dec (evening): "Go here": click the floor, a small button
// pops up where you clicked; press it and you walk there by yourself (a gold ring marks the spot). Arrows or a drag stop it.
let goTo = null, goMark = null;
const goChip = document.createElement('button'); goChip.type = 'button'; goChip.className = 'go-chip'; goChip.hidden = true; goChip.innerHTML = '<span aria-hidden="true">➜</span> ' + I18n.t('Go here');
document.body.appendChild(goChip);
{ const st = document.createElement('style'); st.textContent = `.go-chip{position:fixed;z-index:8;transform:translate(-50%,-130%);min-height:38px;padding:0 16px;border-radius:999px;border:1px solid rgba(227,183,91,.6);background:rgba(7,11,22,.92);color:#f6dc9a;font:600 14px system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.45);cursor:pointer;animation:goPop .18s ease-out}
.go-chip:hover{background:rgba(30,40,64,.96)}.go-chip span{display:inline-block;margin-right:4px}@keyframes goPop{from{opacity:0;transform:translate(-50%,-110%) scale(.85)}to{opacity:1;transform:translate(-50%,-130%)}}`; document.head.appendChild(st); }
const _gn = new THREE.Vector3(), _gm = new THREE.Matrix3(), _gs = new THREE.Vector3();
function offerGo(ray, cx, cy) {
  if (Heli.busy() || Car.busy() || busy || inVoid || modal || (active !== 'boutique' && active !== 'garden')) return;
  const sc = SCENES[active].scene, hits = ray.intersectObject(sc, true);
  const chip = (mode, x, y, z) => { goChip.dataset.view = ''; goChip.dataset.mode = mode; goChip.dataset.x = x; goChip.dataset.z = z; goChip.dataset.y = y; goChip.innerHTML = '<span aria-hidden="true">' + (mode === 'space' ? '✦' : '➜') + '</span> ' + I18n.t(mode === 'space' ? 'Go to space' : 'Go here');
    goChip.style.left = cx + 'px'; goChip.style.top = cy + 'px'; goChip.hidden = false; clearTimeout(goChip._t); goChip._t = setTimeout(() => { goChip.hidden = true; }, 6000); };
  for (const h of hits) {
    if (h.distance > 200) break;   // the sky dome and the moon
    if (!h.face || !h.object.visible || h.object.isSprite || (h.object.material && h.object.material.visible === false) || (h.object.material && h.object.material.transparent && h.object.material.opacity < 0.5)) continue;
    _gn.copy(h.face.normal).applyMatrix3(_gm.getNormalMatrix(h.object.matrixWorld)).normalize();
    const p = h.point, fy = active === 'boutique' ? hallFloor() : gardenHeight(p.x, p.z);
    if (active === 'boutique' && !hall.onStair && !hall.basement && hall.level === 0 && p.z < -10.8 && Math.abs(p.x + 14) < 1.1 && p.y < 3.2) { chip('walk', -14, 0, -10.3); goChip.dataset.view = JSON.stringify({ yaw: 0, pitch: -0.03 }); return; }   /* 9 Dec: the kitchen's glass doors to the deck: right up in front of them */
    if (active === 'garden' && roof.y === null && h.distance < 90 && Math.abs(p.x) < 14.3 && p.z < 1.0 && p.z > -19.6 && p.y > 0.7 && !(Math.abs(player.x) < 14.4 && player.z < 0.5)) { chip('house', 0, 0, 0); return; }   // 9 Dec: the house: in, up to the balcony
    if (active === 'boutique' && !hall.onStair && hall.level === 1 && h.distance < 1.8 && ray.ray.direction.y < -0.25 && p.y > HALL.gallery + 0.3 && p.y < HALL.gallery + 1.4) continue;   // 9 Dec: looking down over the balustrade: past it
    if (active === 'boutique' && !hall.onStair && !hall.basement && hall.level === 1 && _gn.y > 0.75 && p.y < 0.6 && Math.abs(p.x) < 8.4 && p.z < HALL.front - 0.4 && p.z > HALL.back + 0.4 && !inStairBand(p.x, p.z) && !Furn.blocks(p.x, p.z, 0)) { chip('down', p.x, p.y, p.z); return; }   // 9 Dec: from the balcony, down to the hall floor
    if (active === 'boutique' && !hall.onStair && !hall.basement && hall.level === 0 && p.y > 2.9 && p.y < 7 && Math.abs(p.x) < 8.6 && p.z < balcEdge(p.x) + 0.45 && p.z > HALL.upBack - 0.6) {   // 9 Dec: from the hall floor, up onto the balcony
      const x = Math.max(-8.3, Math.min(8.3, p.x)), z = Math.max(HALL.upBack + 0.5, Math.min(balcEdge(x) - 0.6, p.z));
      for (let k = 0; k < 8; k++) { const zz = z - k * 0.3; if (zz > HALL.upBack + 0.4 && !Furn.blocks(x, zz, 1)) { chip('up', x, HALL.gallery, zz); return; } } }
    if (h.distance > 30) return;
    { const fb = new THREE.Box3().setFromObject(h.object), fs = fb.getSize(_gs); h.flat = _gn.y >= 0.75 && (p.y - fy < 0.12 || Math.max(fs.x, fs.z) > 3.5); }   // 9 Dec: the top of a sofa or a table is not floor
    if (_gn.y < 0.75 || !h.flat) {   // 6 Dec (evening): a thing or a door: walk up to just in front of it
      if (p.y < fy - 0.3 || p.y > fy + 3.2) return;   // on another floor
      const dx = ray.ray.direction.x, dz = ray.ray.direction.z, L = Math.hypot(dx, dz) || 1;
      // 9 Dec: stand back far enough to see the whole thing (or most of it), and look at its middle
      let obj = h.object, bb = new THREE.Box3().setFromObject(obj);   // the whole piece: up through its groups while they stay furniture-sized
      for (let k = 0; k < 6 && obj.parent && !obj.parent.isScene; k++) { const pb = new THREE.Box3().setFromObject(obj.parent), ps = pb.getSize(_gs); if (Math.max(ps.x, ps.y, ps.z) > 5 || !isFinite(ps.x)) break; obj = obj.parent; bb = pb; }
      const sz = bb.getSize(new THREE.Vector3()), size = Math.max(sz.x, sz.y, sz.z);
      let x = p.x - dx / L * 0.75, z = p.z - dz / L * 0.75, view = null;
      if (isFinite(size) && size < 7) {
        const c = bb.getCenter(new THREE.Vector3()), D = Math.min(4.5, Math.max(1.4, size * 1.15 + 0.5)); let ux = c.x - player.x, uz = c.z - player.z; const U = Math.hypot(ux, uz) || 1; ux /= U; uz /= U;
        for (const k of [1, 0.8, 0.6, 0.45]) { const tx = c.x - ux * D * k, tz = c.z - uz * D * k; if (standOk(player.x, player.z, tx, tz) !== false) { x = tx; z = tz; break; } }
        const ey = (active === 'boutique' ? fy : gardenHeight(x, z)) + 1.65, dd = Math.hypot(c.x - x, c.z - z) || 1;
        view = { yaw: Math.atan2(c.x - x, -(c.z - z)), pitch: Math.max(-0.7, Math.min(0.5, Math.atan2(c.y - ey, dd))) };
      }
      if (Math.hypot(x - player.x, z - player.z) < 0.5 && !view) return;
      chip('walk', x, active === 'boutique' ? fy : gardenHeight(x, z), z); goChip.dataset.view = view ? JSON.stringify(view) : ''; return;
    }
    if (Math.abs(p.y - fy) > 0.6 || Math.hypot(p.x - player.x, p.z - player.z) < 0.8) return;   // another floor, or right at your feet
    chip('walk', p.x, p.y, p.z); return;
  }
  if (active === 'garden' && ray.ray.direction.y > 0.08) chip('space', 0, 0, 0);   // 6 Dec (evening): the sky: up to space
}
function goSpace() { stopGo(); fadeTo(() => { SpaceLift.open(() => fadeTo(() => { SpaceLift.close(); setScene('boutique', 0, -11.3, Math.PI); hall.level = 0; hall.onStair = false; hall.basement = false; liftDoor.open = liftDoor.target = liftDoor.lin = 0; Lift.backFromRoof(); }, 'The hall', 500, '#000')); hint.textContent = 'In space · drag to look around'; }, 'Space', 700, '#000'); }
function goMarker(x, y, z) {
  if (!goMark) { goMark = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.28, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.25, 0.5), transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false })); goMark.rotation.x = -Math.PI / 2; }
  SCENES[active].scene.add(goMark); goMark.position.set(x, y + 0.03, z); goMark.visible = true;
}
function stopGo(msg) { goTo = null; if (goMark) goMark.visible = false; if (msg) hint.textContent = msg; }
goChip.addEventListener('pointerdown', e => e.stopPropagation());
goChip.addEventListener('click', e => { e.stopPropagation(); goChip.hidden = true; if (goChip.dataset.mode === 'space') { goSpace(); return; }
  if (goChip.dataset.mode === 'house') { stopGo(); jumpTo('boutique', 'Balcony'); return; }   /* 9 Dec: in, straight up to the balcony */
  if (goChip.dataset.mode === 'down' || goChip.dataset.mode === 'up') { stopGo(); const up = goChip.dataset.mode === 'up', gx = +goChip.dataset.x, gz = +goChip.dataset.z;   /* 9 Dec: a short cut between the balcony and the hall floor */
    fadeTo(() => { player.x = gx; player.z = gz; hall.level = up ? 1 : 0; hall.onStair = false; hall.basement = false; hint.textContent = up ? 'On the balcony' : 'In the hall'; }, '', 0); return; } let x = +goChip.dataset.x, z = +goChip.dataset.z, view = null;
  if (active === 'garden' && Math.hypot(x + 12.4, z - 26.2) < 3.2) { x = -9.5; z = 25.5; view = { yaw: -2.05, pitch: -0.1 }; }   // 7 Dec: by the snowballs: to where you see the pile and the well
  if (!view && goChip.dataset.view) { try { view = JSON.parse(goChip.dataset.view); } catch (e) {} }   /* 9 Dec: look at the thing you clicked */
  const path = findPath(x, z);   // through the doors
  goTo = { x, z, view, scene: active, last: { x: player.x, z: player.z }, still: 0, path: path || [{ x, z }] }; goMarker(x, +goChip.dataset.y, z); canvas.focus(); });
addEventListener('keydown', e => { if (!goChip.hidden && e.key === 'Escape') goChip.hidden = true; });
// one step of the walk there; returns true while walking
function goStep(dt, sp) {
  if (!goTo) return false;
  if (goTo.scene !== active || Heli.busy() || busy || inVoid || modal) { stopGo(); return false; }
  while (goTo.path.length > 1 && Math.hypot(goTo.path[0].x - player.x, goTo.path[0].z - player.z) < 0.35) goTo.path.shift();
  const wp = goTo.path[0], dx = wp.x - player.x, dz = wp.z - player.z, d = Math.hypot(dx, dz);
  if (d < (goTo.path.length > 1 ? 0.35 : 0.45)) { const v = goTo.view; stopGo(); if (v) glide = { x: player.x, z: player.z, ...v }; return false; }
  const want = Math.atan2(dx, -dz); let dy = want - player.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  player.yaw += dy * Math.min(1, dt * 8);
  const k = Math.max(0, Math.cos(dy)), st = Math.min(d, sp * (0.35 + 0.65 * k)), x0 = player.x, z0 = player.z;
  tryMove(dx / d * st, dz / d * st);
  goTo.still = Math.hypot(player.x - x0, player.z - z0) < st * 0.2 ? goTo.still + dt : 0;
  if (goTo.still > 1.2) stopGo('Something is in the way – walk around it, or click another spot');
  return true;
}
// ---------------------------------------------------------------- movement + collision
function blocked(x, z, list, pad = 0.3, postPad = pad) {   /* 11 Dec: postPad – slim posts (lanterns, the welcome sign) need less room round the car */
  for (const c of list) {
    if (c.r !== undefined) { if (Math.hypot(x - c.x, z - c.z) < c.r + (c.post ? Math.min(pad, postPad) : pad)) return true; }
    else if (x > c.x0 - pad && x < c.x1 + pad && z > c.z0 - pad && z < c.z1 + pad) return true;
  }
  return false;
}
// 5 Dec (night): "Go here" finds a way through doors: a grid search over the same rules as walking
function standOk(x0, z0, x, z) {
  if (active === 'garden') return roof.y === null && (Math.hypot(x, z + 6) <= FOREST_R - 0.2 || inGlade(x, z) || onRoad(x, z) || Math.hypot(x - Heli.PAD.x, z - Heli.PAD.z) < Heli.PAD.r + 10 || Jet.walkable(x, z)) && !blocked(x, z, colliders) && !Jet.doorShut(x, z);   // 6 Dec (evening): the apron and the hangar too, so a walk there keeps off the woods
  if (active !== 'boutique' || hall.onStair || hall.basement) return null;   // other places: walk straight
  if (!Bedroom.canStep(x0, z0, x, z, hall.level) || Closet.blocks(x, z, hall.level)) return false;
  const r = hallAllowed(x, z); return !!r.ok && !r.onStair && !r.basement && r.level === hall.level;
}
function lineOk(x0, z0, x1, z1) {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.12)); let px = x0, pz = z0;
  for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; if (!standOk(px, pz, x, z)) return false; px = x; pz = z; }
  return true;
}
function findPath(tx, tz) { return Wings.planWith(() => findPath0(tx, tz)); }
function findPath0(tx, tz) {
  const sx = player.x, sz = player.z;
  if (standOk(sx, sz, sx, sz) === null) return null;
  if (lineOk(sx, sz, tx, tz)) return [{ x: tx, z: tz }];
  const G = 0.3, pad = 16, x0 = Math.min(sx, tx) - pad, z0 = Math.min(sz, tz) - pad, W = Math.ceil((Math.max(sx, tx) + pad - x0) / G), H = Math.ceil((Math.max(sz, tz) + pad - z0) / G);
  const cx = i => x0 + (i % W) * G, cz = i => z0 + Math.floor(i / W) * G, idx = (x, z) => Math.round((z - z0) / G) * W + Math.round((x - x0) / G);
  // the end cell: the target, or the nearest walkable cell to it
  let goal = idx(tx, tz); if (!standOk(cx(goal), cz(goal), cx(goal), cz(goal))) { let best = -1, bd = 1.6; for (let dz = -5; dz <= 5; dz++) for (let dx = -5; dx <= 5; dx++) { const j = goal + dz * W + dx, x = cx(j), z = cz(j), d = Math.hypot(x - tx, z - tz); if (d < bd && standOk(x, z, x, z)) { bd = d; best = j; } } if (best < 0) return null; goal = best; }
  const start = idx(sx, sz), g = new Map([[start, 0]]), from = new Map(), open = [[Math.hypot(sx - tx, sz - tz), start]], cache = new Map(), done = new Set();
  const free = j => { let v = cache.get(j); if (v === undefined) { v = !!standOk(cx(j), cz(j), cx(j), cz(j)); cache.set(j, v); } return v; };
  const N = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  let found = false, steps = 0;
  while (open.length && steps++ < 40000) {
    let bi = 0; for (let k = 1; k < open.length; k++) if (open[k][0] < open[bi][0]) bi = k;
    const [, cur] = open[bi]; open[bi] = open[open.length - 1]; open.pop();
    if (done.has(cur)) continue; done.add(cur); if (cur === goal) { found = true; break; }
    const ci = cur % W, cj = Math.floor(cur / W);
    for (const [ddx, ddz, c] of N) {
      const ni = ci + ddx, nj = cj + ddz; if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue;
      const nb = nj * W + ni; if (done.has(nb) || !free(nb)) continue;
      if (ddx && ddz && (!free(cj * W + ni) || !free(nj * W + ci))) continue;   // no cutting corners
      if (!standOk(cx(cur), cz(cur), cx(nb), cz(nb))) continue;                 // e.g. the bed's drapes
      const ng = g.get(cur) + c * G; if (ng < (g.get(nb) ?? 1e9)) { g.set(nb, ng); from.set(nb, cur); open.push([ng + Math.hypot(cx(nb) - tx, cz(nb) - tz), nb]); }
    }
    if (open.length > 6000) open.sort((a, b) => a[0] - b[0]).length = 3000;
  }
  if (!found) return null;
  const pts = []; for (let c = goal; c !== undefined && c !== start; c = from.get(c)) pts.unshift({ x: cx(c), z: cz(c) });
  pts.push({ x: tx, z: tz });
  if (!standOk(tx, tz, tx, tz)) pts.pop();
  const out = []; let ax = sx, az = sz, i = 0;   // straighten: jump to the farthest point you can see
  while (i < pts.length) { let j = pts.length - 1; while (j > i && !lineOk(ax, az, pts[j].x, pts[j].z)) j--; out.push(pts[j]); ax = pts[j].x; az = pts[j].z; i = j + 1; }
  return out;
}
function tryMove(dx, dz) {
  if (active === 'aquarium') { [player.x, player.z] = Aqua.clamp(player.x + dx, player.z + dz); return; }
  if (active === 'fear') { for (const [nx, nz] of [[player.x + dx, player.z + dz], [player.x + dx, player.z], [player.x, player.z + dz]]) if (!Fear.blocked(nx, nz)) { player.x = nx; player.z = nz; return; } return; }
  if (active === 'giftroom') { for (const [nx, nz] of [[player.x + dx, player.z + dz], [player.x + dx, player.z], [player.x, player.z + dz]]) if (Lift.giftAllows(nx, nz)) { player.x = nx; player.z = nz; return; } return; }
  if (active === 'garden' && roof.y !== null) {   // 5 Dec: on the roof top, and gliding down from it
    const nx = player.x + dx, nz = player.z + dz;
    if (roof.air) { if (Math.hypot(nx, nz + 6) <= FOREST_R + 8) { player.x = nx; player.z = nz; } return; }
    if (Roof.onDeck(nx, nz)) { player.x = nx; player.z = nz; return; }
    if (Roof.inHouse(nx, nz) || nz < Roof.DECK.z0 + 0.35) return;   // the lift house and the rail at the back
    player.x = nx; player.z = nz; roof.air = true; hint.textContent = 'Gliding… steer with the arrows or the joystick'; return;
  }
  if (active === 'garden') {
    const ok = (x, z) => (Math.hypot(x, z + 6) <= FOREST_R + 5 || inGlade(x, z) || onRoad(x, z) || Math.hypot(x - Heli.PAD.x, z - Heli.PAD.z) < Heli.PAD.r + 10 || Jet.walkable(x, z) || Jet.fringe(x, z)) && !blocked(x, z, colliders) && !Jet.doorShut(x, z);   // 6 Dec: the fringe round the hangar leads off into the dark woods
    if (ok(player.x + dx, player.z + dz)) { player.x += dx; player.z += dz; }
    else if (Math.abs(dx) > Math.abs(dz) * 0.25 && ok(player.x + dx, player.z)) player.x += dx;   /* 8 Dec: only a real slide counts; a step of nearly nothing left you standing still */
    else if (Math.abs(dz) > Math.abs(dx) * 0.25 && ok(player.x, player.z + dz)) player.z += dz;
    else {   // 8 Dec: walked straight into a lantern, the mailbox or the steps' side wall: slip round it sideways (towards the middle of the path first)
      const m = Math.hypot(dx, dz); if (m > 1e-5) { let px = -dz, pz = dx; if (px * player.x > 0) { px = -px; pz = -pz; }
        if (ok(player.x + px, player.z + pz)) { player.x += px; player.z += pz; } else if (ok(player.x - px, player.z - pz)) { player.x -= px; player.z -= pz; } } }
    return;
  }
  for (const [nx, nz] of [[player.x + dx, player.z + dz], [player.x + dx, player.z], [player.x, player.z + dz]]) {
    if (!Bedroom.canStep(player.x, player.z, nx, nz, hall.level) || Closet.blocks(nx, nz, hall.level)) continue;   // the bed's drapes: in and out at the opening
    const r = hallAllowed(nx, nz);
    if (r.ok) { player.x = nx; player.z = nz; hall.onStair = r.onStair; hall.level = r.level; hall.basement = !!r.basement; return; }
  }
}

// ---------------------------------------------------------------- loop
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); gardenCam.aspect = w / h; gardenCam.updateProjectionMatrix(); hallCam.aspect = w / h; hallCam.updateProjectionMatrix();
  bloom.resolution.set(w * DPR / 2, h * DPR / 2);
}
addEventListener('resize', resize); resize();
// 5 Dec: picture quality: high (sharp, glow), balanced (normal sharpness), low (softer picture, no glow, less snow) for older phones
Comfort.setup({ apply: lv => { DPR = lv === 'high' ? Math.min(window.devicePixelRatio || 1, 1.5) : lv === 'balanced' ? Math.min(window.devicePixelRatio || 1, 1.0) : 0.7;
  renderer.setPixelRatio(DPR); bloom.enabled = lv !== 'low'; Weather.setDensity(lv === 'low' ? 0.4 : lv === 'balanced' ? 0.7 : 1); resize(); }, say: m => { hint.textContent = m; } });
setScene('garden', 0, 34, 0);

const clock = new THREE.Clock();
const tmpV = new THREE.Vector3();
let started = false;
// 8 Dec: if the phone takes the picture away (too little memory, or the browser was in the background for long), wait for it
// to come back; if it doesn't, load the page again once, in the simplest picture quality.
let ctxLost = false;
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); ctxLost = true; keys.clear(); held.clear(); hint.textContent = 'One moment – the picture is coming back…';
  setTimeout(() => { if (!ctxLost) return; try { if (sessionStorage.getItem('stm-manor-ctx')) { hint.textContent = 'The picture stopped. Please reload the page.'; return; } sessionStorage.setItem('stm-manor-ctx', '1'); sessionStorage.setItem('stm-manor-lowmem', '1'); } catch (er) {} location.reload(); }, 3000); });
canvas.addEventListener('webglcontextrestored', () => { ctxLost = false; hint.textContent = ''; resize(); });
setTimeout(() => { try { sessionStorage.removeItem('stm-manor-ctx'); } catch (e) {} }, 90000);   // ran fine for a while: a later loss may reload again
document.addEventListener('visibilitychange', () => { if (document.hidden) { keys.clear(); held.clear(); Comfort.joy.x = Comfort.joy.y = 0; } });
function frame() {
  if (ctxLost) { clock.getDelta(); requestAnimationFrame(frame); return; }
  const raw = clock.getDelta(), dt = Math.min(raw, 0.05), t = clock.elapsedTime;
  Comfort.tick(raw);
  if (pendingJump && !busy) jumpTo(...pendingJump);
  if ((frame.n = (frame.n || 0) + 1) % 30 === 0 && started) Plan.track(active, player.x, player.z, hall.level);
  // the moon's phase (redrawn about twice a second) and night mode (everything dark)
  { const ph = Math.round((0.5 - 0.5 * Math.cos(2 * Math.PI * t / 300)) * 0.9 * 120) / 120; if (active === 'garden' && ph !== moonPhase) { moonPhase = ph; drawMoon(ph * Math.PI); } }
  { const now = performance.now(), rd = Math.min(1, (now - (night.t || now)) / 1000); night.t = now; night.cur += (night.target - night.cur) * (1 - Math.exp(-rd * 3)); }
  { const inDining = active === 'boutique' && hall.level === 0 && !hall.onStair && player.x < -9.5 && player.x > -18.5 && player.z > -11.4 && player.z < 5.8;   /* the kitchen too */   /* 9 Dec: the dining lamp moods dim the whole room */
    dineExp += ((inDining ? Kitchen.moodExposure() : 1) - dineExp) * Math.min(1, dt * 4); }
  renderer.toneMappingExposure = SCENES[active].exposure * night.cur * (0.55 + 0.45 * dineExp);
  { const o = Math.round((1 - dineExp) * 85) / 100; if (o !== dineShade.o) { dineShade.o = o; dineShade.el.style.opacity = o; } }   /* most of the hall is unlit material, so a warm dusk over the view does the dimming */
  const S = SCENES[active];
  const flying = active === 'garden' && (Heli.busy() || Car.busy() || Jet.busy() || Sled.busy());   // (the Porsche counts as flying: the same camera, the far view)
  // gliding into the lift
  if (glide) {
    const dx = glide.x - player.x, dz = glide.z - player.z, dd = Math.hypot(dx, dz), st = Math.min(dd, (glide.speed || 2.2) * dt);
    if (dd > 0.02) { player.x += dx / dd * st; player.z += dz / dd * st; }
    let dyw = glide.yaw - player.yaw; dyw = Math.atan2(Math.sin(dyw), Math.cos(dyw)); player.yaw += dyw * Math.min(1, dt * 3);
    if (glide.pitch !== undefined) player.pitch += (glide.pitch - player.pitch) * Math.min(1, dt * 3);
    if (dd < 0.03 && Math.abs(dyw) < 0.03) glide = null;
    else if (glide.speed && dd < 0.03) glide = null;
  }
  if (Lift.riding()) busy = true;
  // movement
  let walking = false;
  if (!busy && !lotusHold && !inVoid && !modal && !glide && !flying && !(active === 'giftroom' && Lift.headInHatch())) {
    const want = new Set([...keys, ...held]);
    const jk = Math.min(1, dt * 9); joyS.x += (Comfort.joy.x - joyS.x) * jk; joyS.y += (Comfort.joy.y - joyS.y) * jk;   // 6 Dec (night): the joystick, smoothed: sideways turns you, up and down walks
    const jt = Math.sign(joyS.x) * joyS.x * joyS.x, turn = (want.has('turnR') ? 1 : 0) - (want.has('turnL') ? 1 : 0) + jt;
    if (turn) player.yaw += turn * 1.7 * dt;
    let f = (want.has('forward') ? 1 : 0) - (want.has('back') ? 1 : 0) - joyS.y, s = (want.has('right') ? 1 : 0) - (want.has('left') ? 1 : 0);
    walking = Math.abs(f) > 0.01 || Math.abs(s) > 0.01;
    if ((walking || turn) && goTo) stopGo();
    if (!walking && goTo) walking = goStep(dt, S.speed * 3.4 * dt * (active === 'boutique' ? bedroomFlow.speed : 1));   // 5 Dec (evening): Go here is always the fast walk
    else if (walking) {
      const sp = S.speed * (fast || want.has('fast') ? 3.4 : 1) * dt * (active === 'boutique' ? bedroomFlow.speed : 1), len = Math.max(1, Math.hypot(f, s));
      f /= len; s /= len;
      const sin = Math.sin(player.yaw), cos = Math.cos(player.yaw);
      tryMove((s * cos + f * sin) * sp, (s * sin - f * cos) * sp);
    }
  }
  // 5 Dec: the white bedroom: you float a little as you come in, and bounce on the bed
  bedroomFlow = active === 'boutique' && !hall.onStair && !hall.basement ? Bedroom.lift(player.x, player.z, hall.level, dt, walking, calmMotion) : NOFLOW;
  { // 5 Dec: inside the small houses in the garden: "Coming soon" for now
    let inCot = false;
    // 5 Dec (later): both houses are built now (houses.js), so no more 'Coming soon'
    if (inCot !== soonOn) { soonOn = inCot; soonEl.style.opacity = inCot ? 1 : 0; }
  }
  if (active === 'garden' && roof.y !== null) {   // gliding: a slow fall with a gentle drift forward, sliding over the roof
    if (roof.air) {
      roof.t += dt; const fx = Math.sin(player.yaw), fz = -Math.cos(player.yaw);
      if (!busy && !glide) { player.x += fx * 0.9 * dt; player.z += fz * 0.9 * dt; }
      const under = Math.max(Roof.surface(player.x, player.z), gardenHeight(player.x, player.z));
      roof.y = Math.max(under, roof.y - 1.45 * dt);
      if (roof.y <= under + 0.001 && under < 1.0) { roof.y = null; roof.air = false; hint.textContent = 'You glided down into the garden'; }
    }
  }
  // 7 Dec (evening): the fall through the dining room hatch: down into the dark, a fade, then down into the aquarium's balls
  if (hatchFall) {
    hatchFall.t += dt; const tt = hatchFall.t;
    if (hatchFall.down) {
      fallDy = Math.max(-1.45, -4.9 * tt * tt);   /* to just above the floor, looking into the black */
      if (tt > 0.35 && !hatchFall.faded) { hatchFall.faded = true;
        fadeTo(() => { setScene('aquarium', 0, 6, Math.PI); Hatch.close(); Aqua.liftDoorsNow(true); Slide.build(Aqua.build()); if (Slide.ride()) { hatchFall = { slide: true }; fallDy = 0; } else { hatchFall = { t: -1.9, land: true }; fallDy = 3.2; } busy = true; }   /* 9 Dec: down the water slide (the old straight drop if it cannot build) */, 'Wheee – down the water slide!', 300); }
    } else if (hatchFall.crawl) {
      if (Slide.upProgress() > 0.86 && !hatchFall.out) { hatchFall.out = true; fadeTo(() => { setScene('boutique', Hatch.AT.x, Hatch.AT.z + 0.6, Math.PI); hall.level = 0; hall.onStair = false; hall.basement = false; player.pitch = 0; hatchFall = null; busy = false; }, 'Out through the hatch in the dining room', 250); }
    } else if (hatchFall.slide) {
      if (active !== 'aquarium') { hatchFall = null; busy = false; fallDy = 0; } else if (!Slide.active()) { const e = Slide.end(); player.x = e.x; player.z = e.z; player.yaw = 0; player.pitch = -0.1; hatchFall = { t: Math.sqrt(3.2 / 4.9), land: true }; }   /* out of the tube: the splash */
    } else if (hatchFall.land) {
      const drop = 3.2 - 4.9 * Math.max(0, tt) ** 2;
      if (drop > 0) fallDy = drop; else { const b = tt - Math.sqrt(3.2 / 4.9); fallDy = Math.max(0, 0.35 * Math.sin(b * 7) * Math.exp(-b * 4)) - (b < 0.12 ? 0.25 * Math.sin(b / 0.12 * Math.PI) : 0);   /* a splash into the balls and a little bounce */
        if (b > 1.2) { fallDy = 0; hatchFall = null; busy = false; hint.textContent = 'Splash! You fell through the hatch into the aquarium ball pit'; } }
    }
  }
  const eyeY = fallDy + bedroomFlow.dy + S.eye + (active === 'garden' ? (roof.y !== null ? roof.y + (roof.air ? 0.06 * Math.sin(roof.t * 2.2) : 0) : gardenHeight(player.x, player.z)) : active === 'giftroom' ? Lift.giftEye(dt) : active === 'aquarium' ? Aqua.floorY(player.z) : active === 'fear' ? 0 : hallFloor() + Lift.dY());
  camera.position.set(player.x, eyeY + (glide && glide.hop ? Math.sin(Math.PI * Math.min(1, Math.hypot(player.x - glide.hop.x, player.z - glide.hop.z) / glide.hop.d)) * 0.7 : 0), player.z);   // 9 Dec: the tickle plant's jump back goes up and down
  // while the dove flies, the view follows it gently
  const w = active === 'boutique' && Deco.watchPoint();
  if (w) {
    const dx = w.x - player.x, dy = w.y - eyeY, dz = w.z - player.z;
    let dyaw = Math.atan2(dx, -dz) - player.yaw; dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
    const k = Math.min(1, dt * 2.2);
    player.yaw += dyaw * k;
    player.pitch += (Math.max(-1.1, Math.min(1.1, Math.atan2(dy, Math.hypot(dx, dz)))) - player.pitch) * k;
  }
  camera.rotation.set(player.pitch, -player.yaw, 0);
  if (active === 'aquarium' && Slide.active()) Slide.camera(camera, dt);
  if (tickleZoom) {   /* 11 Dec: the tickle plant: the view glides in close to the leaves as they fold, then you jump back and it eases out */
    const z = tickleZoom; z.t += dt;
    if (!z.started) { z.k = Math.min(1, z.t / 0.65); if (z.t > 1.0) { z.started = true; z.t0 = z.t; busy = false; glide = z.go; } }
    else { z.k = Math.max(0, 1 - (z.t - z.t0) / 0.5); if (z.k <= 0 || active !== 'garden') tickleZoom = null; }
    if (tickleZoom) { const e = z.k * z.k * (3 - 2 * z.k), P = new THREE.Vector3(Tickle.AT.x, gardenHeight(Tickle.AT.x, Tickle.AT.z) + 0.7, Tickle.AT.z);
      const away = camera.position.clone().sub(P); away.y = 0; away.setLength(1.15); const close = P.clone().add(away); close.y = P.y + 0.35;
      camera.position.lerp(close, e); const q0 = camera.quaternion.clone(), q1 = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(camera.position, P, camera.up)); camera.quaternion.copy(q0.slerp(q1, e)); }
  }
  if (fly.t >= 0) flyFrame(dt);   // 7 Dec (late evening): the first-visit flight in to the garden gate
  { const lv = active === 'boutique' && Lotus.view();   // 7 Dec (night): the lotus falls – step back and look down so you see it crack
    if (lv) { let dx = player.x - lv.x, dz = player.z - lv.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
      _lp.set(lv.x + dx * 2.2, 2.25, lv.z + dz * 2.2); camera.position.lerp(_lp, lv.w);
      _lq.copy(camera.quaternion); _lm.lookAt(camera.position, _lt.set(lv.x, lv.ly, lv.z), camera.up); _lq2.setFromRotationMatrix(_lm); camera.quaternion.copy(_lq).slerp(_lq2, lv.w);
      if (!lotusHold) { lotusHold = true; keys.clear(); held.clear(); } } else lotusHold = false; }
  FactCabinets.tick(dt); Milkshake.tick(dt, active, player, hall.onStair ? -1 : hall.level); Lotus.tick(dt, active, player, hall.onStair ? -1 : hall.level); Bulbs.tick(active, player, hall.onStair ? -1 : hall.level);  RoomFacts.tickScene(dt, active, player); RoomFacts.tickGarden(active, player);   // 6 Dec: the plastic flyer in the aquarium
  RoomFacts.tick(dt, player.x, player.z, hall.onStair ? -1 : hall.level, active === 'boutique' && boutiqueReady);
  ChildFacts.update(dt, active === 'boutique' && boutiqueReady && !hall.onStair ? player : null, hall.level);   // 6 Dec
  if (active === 'garden') {   // 5 Dec: the helicopter, and the sky that travels with you
    Heli.update(dt, new Set([...keys, ...held]), Comfort.joy, !!drag);
    Car.update(dt, new Set([...keys, ...held]), Comfort.joy, !!drag);
    Sled.update(dt, new Set([...keys, ...held]), Comfort.joy); Glitter.tick(dt);
    Jet.update(dt, new Set([...keys, ...held])); Pump.update(dt); Mailbox.update(dt, active === 'garden' ? player : null); if (active === 'garden') WelcomeSign.update(dt);
    if (Jet.busy()) { Jet.camera(camera, heliLook, !!drag); heliLook.dyaw = heliLook.dpitch = 0; player.x = Jet.state.x; player.z = Jet.state.z; }
    if (Sled.busy()) { Sled.camera(camera, heliLook); heliLook.dyaw = heliLook.dpitch = 0; player.x = Sled.state.x; player.z = Sled.state.z; }
    if (Car.busy()) { Car.camera(camera, heliLook); heliLook.dyaw = heliLook.dpitch = 0; player.x = Car.state.x; player.z = Car.state.z; }
    if (flying && Heli.busy()) { Heli.camera(camera, heliLook); heliLook.dyaw = heliLook.dpitch = 0; player.x = Heli.state.x; player.z = Heli.state.z; }
    const far = flying ? (Jet.busy() ? Math.max(6000, Jet.state.y * 1.6 + 5000) : 6000) : 400; if (camera.far !== far) { camera.far = far; camera.updateProjectionMatrix(); }
    { const vx = Jet.busy() ? Jet.state.x : Car.busy() ? Car.state.x : Heli.state.x, vz = Jet.busy() ? Jet.state.z : Car.busy() ? Car.state.z : Heli.state.z, high = (Heli.busy() && (Heli.state.y || 0) > 18) || (Jet.busy() && Jet.state.y > 18);
      Valley.setVisible(flying && !Sled.busy() && (high || Math.hypot(vx, vz + 6) > FOREST_R + 6)); }   // 5 Dec (night): the city is not seen from the courtyard, only once you are out of the garden or up high
    if (!moonBase.lengthSq()) moonBase.copy(moonDisc.position);
    skyDome.position.copy(camera.position); if (starPts) starPts.position.copy(camera.position); moonDisc.position.copy(moonBase).add(camera.position);
  }

  // 7 Dec: past the sign behind the house, into the Wood of Fear; "Get out" brings you back to the sign
  if (!busy && active === 'garden' && roof.y === null) {
    const dx = player.x - Fear.SIGN.x, dz = player.z - Fear.SIGN.z;
    Fear.signTick(performance.now() / 1000);
    if (dz > 0.8 || Math.abs(dx) > 3.5) fearArmed = true;
    else if (fearArmed && dz < -0.2 && Math.abs(dx) < 1.6) { fearArmed = false;   // in under the sign
      enterFear(); }
  }
  // 7 Dec: the kitchen's garden doors: out onto the deck behind the house, and in again the same way
  if (!busy && boutiqueReady && roof.y === null && !inVoid) {
    const kd = facadeSpots.kitchenDoor;
    if (active === 'boutique' && Wings.pastGardenDoor(player.x, player.z, hall.level)) fadeTo(() => { setScene('garden', kd.x, kd.z - 1.9, Math.atan2(Fear.SIGN.x - kd.x, -(Fear.SIGN.z - (kd.z - 1.9))), true); player.pitch = -0.04; kitchenArmed = false; }, 'The deck behind the house');   /* 9 Dec: out on the deck, looking straight at the Wood of Fear sign */
    else if (active === 'garden' && kd) {
      if (player.z < kd.z - 1.4 || Math.abs(player.x - kd.x) > 1.2) kitchenArmed = true;   // stepped away from the doors
      else if (kitchenArmed && Math.abs(player.x - kd.x) < 0.8 && player.z > kd.z - 1.05 && player.z < kd.z + 0.5) { kitchenArmed = false; const g = Wings.gardenDoorAt();   // only right at the doors (7 Dec: this line had been swallowed by its own comment, so the doors never let you in)
        if (g) fadeTo(() => { hall.level = 0; hall.onStair = false; hall.basement = false; setScene('boutique', g.x, g.z + 0.9, Math.PI, true); hallDoors.forEach(d => { d.target = 0; d.open = 0; }); Wings.openGardenDoors(); }, 'The kitchen'); }
    }
  }
  // contextual action
  let kind = '', label = ''; nearDoor = null;
  if (active !== 'garden' && roadDark.style.opacity !== '0') roadDark.style.opacity = 0;
  if (inVoid) { kind = 'back'; label = 'Walk back into the hall (E)'; }
  else if (active === 'garden') {
    const road = onRoad(player.x, player.z);
    if (roof.y === null && !busy && !flying && Math.hypot(player.x, player.z + 6) > FOREST_R + 4 && !road && !inGlade(player.x, player.z, 1) && Math.hypot(player.x - Heli.PAD.x, player.z - Heli.PAD.z) > Heli.PAD.r + 10.5 && !Jet.walkable(player.x, player.z)) intoForest();
    if (!busy && !flying && road && player.z > ROAD_Z1 - 8) intoForest(true);
    roadDark.style.opacity = road && !flying ? Math.min(1, Math.max(0, (player.z - 48) / (ROAD_Z1 - 8 - 48))) ** 1.4 : 0;
    const nearFront = Math.hypot(player.x, player.z - 2.2) < 5 && player.z > 0.6;
    if (!flying && (Heli.near(player.x, player.z) || heliInSight())) { kind = 'heli'; label = I18n.t('Start the Airspeeder-5 (E)'); }
    else if (!flying && Sled.near(player.x, player.z)) { kind = 'sled'; label = I18n.t('Ride Santa’s Valkyrie 1984 (E)'); }
    else if (!flying && Car.near(player.x, player.z)) { kind = 'car'; label = I18n.t('Drive the Santa Snowcrawler (E)'); }
    else if (!flying && Jet.doorNear(player.x, player.z) === 'door') { kind = 'hdoor'; label = Jet.doorLabel(); }
    else if (!flying && Jet.doorNear(player.x, player.z) === 'sheet') { kind = 'sheet'; label = Jet.sheetLabel(); }
    else if (!flying && Jet.near(player.x, player.z)) { kind = 'jet'; label = I18n.t('Board the Santa Falcon (E)'); }
    else if (!flying && Pump.near(player.x, player.z)) { kind = 'pump'; label = 'Pump water (E)'; }
    else if (!flying && Mailbox.near(player.x, player.z)) { kind = 'mail'; label = 'Post a letter to Santa (E)'; }
    else if (flying) { kind = ''; }
    else if (nearFront && doorOpen < 0.5 && !doorTarget) { kind = 'open-garden'; label = 'Open the doors (E)'; }
    else if (nearFront) { kind = 'enter'; label = boutiqueReady ? 'Step inside (E)' : `The hall is being decorated… ${Math.round(boutiqueProgress * 100)}%`; }
    // walking through the open doorway also takes you in
    if (roof.y === null && !busy && boutiqueReady && doorOpen > 0.5 && player.z < 1.7 && Math.abs(player.x) < 2.3) enterBoutique();   /* 8 Dec: a wider doorway to walk in through (was z < 1.15, |x| < 1.7) */
    if (roof.y !== null) { kind = ''; label = ''; if (!roof.air && !glide && Roof.byDoor(player.x, player.z)) { kind = 'roofLift'; label = 'Take the lift back down (E)'; } }
  } else if (active === 'giftroom') {
    Lift.giftDoorsNear(Lift.nearLiftDown(player.x, player.z) || (glide && glide.z === 2.9 && glide.x === 0));
    if (!busy && Lift.headInHatch()) { kind = 'hatch'; label = 'Come back down (E)'; }
    else if (!busy && Lift.underHatch(player.x, player.z)) { kind = 'hatch'; label = 'Stick your head into the hatch (E)'; }
    else if (!busy && Lift.nearLiftDown(player.x, player.z)) { kind = 'lift-up'; label = 'Take the lift back up (E)'; }
  } else if (Lift.inCabin(player.x, player.z) && hall.level === 0) {
    Lift.nowIn(); if (!busy && !Lift.panelOpen()) { kind = 'ride'; label = 'Choose a floor (E)'; }
  } else if (Lift.inCabinUp(player.x, player.z) && hall.level === 1 && !hall.onStair) {
    Lift.nowIn(); if (!busy && !Lift.panelOpen()) { kind = 'ride'; label = 'Choose a floor (E)'; }
  } else if (active === 'aquarium') {
    if (!busy && player.z < -5.45 && Aqua.doorAt(player.x, player.z)) { aquaSide = Aqua.doorAt(player.x, player.z); leaveAquarium(); }   // 6 Dec: out through either stair door
    else if (!busy && Aqua.atLift(player.x, player.z)) { kind = 'aqua-lift'; label = 'Take the lift (E)'; }
    else if (!busy && Aqua.doorAt(player.x, player.z)) { kind = 'aqua-up'; label = 'Go up the stairs to the hall (E)'; }
    else if (!busy && Slide.nearExit(player.x, player.z)) { kind = 'slide-up'; label = 'Crawl up the slide (E)'; }   /* 11 Dec */
  } else if (hall.basement) {
    if (!busy && player.z > BASE.end) intoAquarium(player.x < 0 ? -1 : 1);
  } else if (!hall.onStair) {
    // 5 Dec: the door you are at is the nearest one by its middle, on your floor, on either side of it
    let best = null, bd = 1e9;
    for (const d of hallDoors) {
      if (d.level !== hall.level || alongDist(d) > d.w / 2 + 0.6 || wallDist(d) > 2.4) continue;
      const dd = Math.hypot(player.x - d.x, player.z - d.z); if (dd < bd) { bd = dd; best = d; }
    }
    if (!best && boutiqueReady && Deco.nearTree(player.x, player.z, hall.level)) { kind = 'tree'; label = Deco.trayOpen() ? 'Close the decorations (E)' : 'Decorate the tree (E)'; }
    else if (!best && boutiqueReady && Furn.nearBooks(player.x, player.z, hall.level)) { kind = 'books'; label = 'Choose a book to read (E)'; }   // 6 Dec
    else if (!best && boutiqueReady && Deco.nearPedestal(player.x, player.z, hall.level) && globeInView()) { label = Deco.wishLabel(); kind = label ? 'wish' : ''; }
    Lift.nowOut();
    if (boutiqueReady && hall.level === 0 && Stones.nearBowl(player.x, player.z)) { best = null; if (!Stones.picking()) { kind = 'stone'; label = 'Pick your stone (E)'; } }
    if (boutiqueReady && Flowers.carried() && !Wings.inside(player.x, player.z, hall.level)) { best = null; if (hall.onStair) { kind = ''; label = ''; } else { kind = 'putFlowers'; label = 'Put the flowers down here (E)'; } }
    if (boutiqueReady && !hall.onStair && !glide) { const b = Bedroom.action(player.x, player.z, hall.level); if (b) { best = null; kind = b === 'in' ? 'bedIn' : 'bedOut'; label = b === 'in' ? 'Climb into the jump bed (E)' : 'Climb out of the jump bed (E)'; } }
    if (boutiqueReady && hall.level === 0 && Cards.nearTable(player.x, player.z)) best = null;   // 5 Dec: no prompt here; the 'Send a message' sign on the table opens the card maker
    if (best && (best.stones || best.cards || best.wing)) {   // rooms: 5 Dec: the doors open by themselves as you walk up (autoDoors)
      nearDoor = best;
    } else if (best && (best.lift || best.lift2)) {
      nearDoor = best;
      const inside = doorSide(best) > 0;
      if (best.open >= 0.6 && !inside) { kind = best.lift2 ? 'lift-in-up' : 'lift-in'; label = 'Step into the lift (E)'; }
    } else if (best) {
      nearDoor = best;
      if (best.open >= 0.6) { kind = 'through'; label = best.exit ? 'Walk out into the garden (E)' : 'Walk through (E)'; }
      // stepping into an open doorway goes through it
      if (!busy && best.open > 0.85 && wallDist(best) < 0.75 && alongDist(best) < best.w / 2 - 0.15) intoVoid(best);
    }
  }
  // 5 Dec: every door in the hall opens by itself as you walk up to it (from either side) and closes again once you have walked away
  if (active === 'boutique' && !inVoid && !hall.basement) for (const d of hallDoors) {
    const here = d.level === hall.level && !hall.onStair, dist = Math.hypot(player.x - d.x, player.z - d.z);
    if ((d.lift && Lift.inCabin(player.x, player.z)) || (d.lift2 && Lift.inCabinUp(player.x, player.z))) continue;   // in the lift, the lift decides
    if (here && wallDist(d) < 1.9 && alongDist(d) < d.w / 2 + 0.25) d.target = 1;
    else if (d.target && dist > 4.2 && !(d.hold && performance.now() < d.hold) && !(d.lift && Lift.inCabin(player.x, player.z)) && !(d.lift2 && Lift.inCabinUp(player.x, player.z))) d.target = 0;
  }
  if (active === 'garden' && !Heli.busy() && Math.hypot(player.x, player.z - 2.2) < 6.5 && player.z > 0.6 && !doorTarget) doorTarget = 1;   // the front doors too (9 Dec: they open a little earlier, so you never walk into them)
  if (active === 'garden' && boutiqueReady && !hallWarm.busy && hallWarm.n < 2 && renderer.compileAsync && Math.hypot(player.x, player.z - 2.2) < (hallWarm.n ? 12 : 40)) {   // 9 Dec: get the hall's shaders ready before the doors open,
    hallWarm.busy = true; renderer.compileAsync(boutique, hallCam).catch(() => {}).finally(() => { hallWarm.busy = false; hallWarm.n++; }); }   // so the first look through them is not a stall
  if (kind === 'tree' && Deco.trayOpen()) kind = '';
  if (active === 'giftroom' && Lift.giftBusy()) kind = '';
  actionBtn.classList.toggle('corner', active === 'giftroom');   // 5 Dec: down in the bottom corner in the gift room, out of the way
  if (kind && (!busy || inVoid)) { actionBtn.hidden = false; actionBtn.dataset.kind = kind; actionBtn.textContent = label; }
  else actionBtn.hidden = true;
  // 6 Dec: the prompt sits at the thing it belongs to (labels.js), and hints float by the things you can click
  { let at = null; const fy = active === 'boutique' ? hallFloor() : 0;
    if (!actionBtn.hidden) {
      if (kind === 'heli') at = { x: Heli.PAD.x, y: gardenHeight(Heli.PAD.x, Heli.PAD.z) + 2.3, z: Heli.PAD.z };
      else if (kind === 'jet') at = { x: Jet.state.x, y: 4.5, z: Jet.state.z };
      else if (kind === 'pump') at = { x: Pump.AT.x, y: 1.6, z: Pump.AT.z };
      else if (kind === 'hdoor' || kind === 'sheet') at = { x: player.x + Math.sin(player.yaw) * 1.2, y: 2.1, z: player.z - Math.cos(player.yaw) * 1.2 };
      else if (kind === 'mail') at = { x: Mailbox.AT.x, y: 1.8, z: Mailbox.AT.z };
      else if (kind === 'sled') at = { x: Sled.state.x, y: 1.5, z: Sled.state.z };
      else if (kind === 'car') at = { x: Car.state.x, y: gardenHeight(Car.state.x, Car.state.z) + 1.7, z: Car.state.z };
      else if (kind === 'open-garden' || kind === 'enter') at = { x: 0, y: gardenHeight(0, 1.2) + 1.75, z: 0.75 };
      else if (kind === 'roofLift') at = { x: 0, y: Roof.DECK.y + 1.9, z: player.z - 1.2 };
      else if (kind === 'aqua-up') at = { x: Math.sign(player.x) * Aqua.SD.x, y: Aqua.floorY(-5.4) + 1.6, z: -5.6 };
      else if (kind === 'aqua-lift') at = { x: 0, y: Aqua.floorY(-5.4) + 1.7, z: -8.4 };
      else if (kind === 'books') at = Furn.booksAt();
      else if (kind === 'wish') at = { x: Deco.PEDESTAL.x, y: 1.75, z: Deco.PEDESTAL.z };
      else if (kind === 'stone') at = { x: Stones.PED.x, y: 1.35, z: Stones.PED.z };
      else if (kind === 'bedIn' || kind === 'bedOut') at = kind === 'bedIn' ? { x: Bedroom.BED.x, y: Bedroom.BED.y + 1.45, z: Bedroom.BED.z } : { x: player.x + Math.sin(player.yaw) * 1.6, y: Bedroom.BED.y + 0.9, z: player.z - Math.cos(player.yaw) * 1.6 };
      else if (kind === 'putFlowers') at = { x: player.x + Math.sin(player.yaw) * 1.0, y: fy + 1.25, z: player.z - Math.cos(player.yaw) * 1.0 };
      else if (kind === 'ride') at = { x: player.x + Math.sin(player.yaw) * 1.2, y: camera.position.y - 0.25, z: player.z - Math.cos(player.yaw) * 1.2 };
      else if ((kind === 'through' || kind === 'lift-in' || kind === 'lift-in-up') && nearDoor) at = { x: nearDoor.x, y: nearDoor.y0 + Math.min(1.9, nearDoor.h * 0.6), z: nearDoor.z };
    }
    camera.updateMatrixWorld();
    Labels.action(actionBtn, camera, at);
    const hs = [];
    if (started && !busy && !modal && !inVoid && !flying) {
      document.body.classList.toggle('in-studio', active === 'boutique' && boutiqueReady && hall.level === 0 && Cards.inside(player.x, player.z));   // 5 Dec (evening): no title box in the studio
      if (active === 'boutique' && boutiqueReady) { Xin.spots(hs, player.x, player.z); Travel.spots(hs, player.x, player.z); Cards.spots(hs, player.x, player.z); Flowers.hintSpots(hs, player.x, player.z); if (hall.level === 0) Speaker.hint(hs); Furn.spots(hs, player.x, player.z, hall.level); Closet.spots(hs, player.x, player.z, hall.level); }
      if (active !== 'giftroom' && active !== 'aquarium') Lights.spots(hs, active, camera.position);
      if (active === 'garden') { Snowballs.hintSpots(hs, player.x, player.z); Hay.hintSpots(hs, player.x, player.z); SpaPool.hintSpots(hs, player.x, player.z); }
    }
    Labels.hints(camera, hs, false, dt); Labels.tick(dt); }

  // garden animation
  if (active === 'garden') {
    doorOpen += (doorTarget - doorOpen) * Math.min(1, dt * 3);
    // the side houses' doors open as you come up to them and close again when you have walked away
    for (const W of facadeSpots.wings) for (const dd of [W.door, W.balcony]) {
      const dist = Math.hypot(player.x - dd.x, player.z - dd.z);
      if (dist < 2.4) dd.target = 1; else if (dist > 5) dd.target = 0;
      dd.open += (dd.target - dd.open) * Math.min(1, dt * 3);
      for (const p of dd.pivots) p.rotation.y = p.userData.dir * dd.open * 1.45;
    }
    doors[0].rotation.y = -doorOpen * 1.45; doors[1].rotation.y = doorOpen * 1.45;
    Weather.tick(dt);
    snow.visible = spaceK < 0.15;   // 6 Dec (evening): no snowflakes up in space
    if (flying) garden.fog.density = (0.00042 + garden.fog.density * 0.01) * (1 - spaceK * 0.95);   // up in the air you see far (and further still towards space)
    if (fly.t >= 0) { const k = Math.min(1, fly.t / fly.dur); garden.fog.density *= 0.25 + 0.75 * k * k; }   // 7 Dec (late evening): a clear view on the first-visit flight, the usual haze back by the gate
    const arr = snowGeo.attributes.position.array;
    for (let i = 0; i < SNOW; i++) {
      let y = arr[i * 3 + 1] - snowVel[i] * dt; let x = arr[i * 3] + Math.sin(t * 0.7 + i) * 0.15 * dt;
      if (y > 0 && y < 5.2) for (const W of facadeSpots.wings) if (Math.abs(x - W.cx) < W.w / 2 && arr[i * 3 + 2] < 0 && arr[i * 3 + 2] > -W.d) y = -1;   // no snow inside the side houses
      if (y < 0) { y = 20 + rnd() * 2; x = player.x + (rnd() - 0.5) * 60; arr[i * 3 + 2] = player.z + (rnd() - 0.5) * 60; }
      arr[i * 3] = x; arr[i * 3 + 1] = y;
    }
    snowGeo.attributes.position.needsUpdate = true;
    // nearest lanterns get real lights
    lanterns.sort((a, b) => (a.x - player.x) ** 2 + (a.z - player.z) ** 2 - ((b.x - player.x) ** 2 + (b.z - player.z) ** 2));
    lampLights.forEach((l, i) => l.position.copy(lanterns[i]));
  } else {
    const k = 0.75 + 0.25 * Math.sin(t * 2.3);
    tw.forEach(m => m.color.setRGB(3 * k, 1.86 * k, 0.9 * k));
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i], a = s.pts.geometry.attributes.position.array; s.life -= dt * 1.1;
    for (let k = 0; k < s.vel.length; k++) { s.vel[k].y -= 2.2 * dt; a[k * 3] += s.vel[k].x * dt; a[k * 3 + 1] += s.vel[k].y * dt; a[k * 3 + 2] += s.vel[k].z * dt; }
    s.pts.geometry.attributes.position.needsUpdate = true; s.pts.material.opacity = Math.max(0, s.life);
    if (s.life <= 0) { boutique.remove(s.pts); s.pts.geometry.dispose(); sparks.splice(i, 1); }
  }
  Deco.tick(t);
  if (!chairsAdded && Kitchen.chairs.length === Kitchen.CHAIRS && Kitchen.chairs.every(c => c.o)) { chairsAdded = Kitchen.chairs.every(c => Furn.addMovable(c.o, c.name, c.def, c.hx, c.hz, 0, Wings.chairFloor)); }   // 7 Dec: the kitchen stools and dining chairs can be moved
  if (!salonChairs && Salon.chairs.length === 4) salonChairs = Salon.chairs.every(c => Furn.addMovable(c.o, c.name, c.def, 0.46, 0.42, 0, Wings.chairFloor));
  if (!salonTables && Salon.tables.length === 3) { salonTables = Salon.tables.every(c => Furn.addMovable(c.o, c.name, c.def, 0.3, 0.3, 0, Wings.chairFloor)); if (salonTables) Salon.tables.forEach(c => Flowers.follow(c.def.x, c.def.z, c.o)); }   // 9 Dec: the side tables, with their lamps and flowers   // 9 Dec: the Chesterfields in the salon and the library
  if (!salonBig && Salon.bigTables.length === 2) { salonBig = Salon.bigTables.every(c => Furn.addMovable(c.o, c.name, c.def, c.hx, c.hz, 0, Wings.chairFloor)); if (salonBig) Flowers.follow(14, -8.6, Salon.bigTables[1].o, 0.4); }   // 9 Dec (later): the coffee tables, with candles, books, flowers and the laptop
  if (!salonBits && Salon.blanket && Salon.floorLampG) salonBits = Furn.addMovable(Salon.blanket.o, Salon.blanket.name, Salon.blanket.def, 0.3, 0.3, 0, Wings.roomFloor) && Furn.addMovable(Salon.floorLampG.o, Salon.floorLampG.name, Salon.floorLampG.def, 0.2, 0.2, 0, Wings.chairFloor);   // and the plaid and the floor lamp
  if (!santaAdded && HallFire.santaRef.g && Furn.addMovable(HallFire.santaRef.g, 'Santa and his teddy', { x: HallFire.SANTA.x, z: HallFire.SANTA.z, r: HallFire.SANTA.ry }, 0.42, 0.3)) santaAdded = true;
  if (santaBulb && HallFire.santaRef.g) { santaBulb.position.x = HallFire.santaRef.g.position.x; santaBulb.position.z = HallFire.santaRef.g.position.z; }
  if (active === 'boutique') { Furn.tick(camera); Books.tick(dt); Flowers.tick(camera); }
  Kitten.tick(dt, player, camera, active === 'garden' && !Heli.busy() && roof.y === null);
  { const room = active === 'boutique' && !hall.onStair ? Wings.roomIdAt(player.x, player.z, hall.level) : null, m = hall.level === 0 && (room === 'salon' || room === 'library') ? 'salon' : hall.level === 1 && room === 'xin' ? (Xin.get() === 'white' || Xin.get() === 'cosy' ? 'xinzen' : 'xinaction') : active;   // 7 Dec: Silent Night in the salon and the library; in the X-In room a spa melody (Clean White and Cosy Yellow) or an action score
    if (active === 'boutique' && m !== musicRoom) { musicRoom = m; Music.scene(m); }
    else if (active === 'garden') { const gm = roof.y === null && player.x < -16.9 && player.x > -29.3 && player.z < 0 && player.z > -10 ? 'xinzen' : 'garden'; if (gm !== musicRoom) { if (musicRoom !== null || gm !== 'garden') Music.scene(gm); musicRoom = gm; } }   // 9 Dec: in the gym & spa, the X-In room's spa melody
    else musicRoom = null; }
  Houses.tick(dt, player.x, player.z, active === 'garden'); Hay.tick(dt, player.x, player.z, active === 'garden'); Travel.tick(dt, player.x, player.z, hall.level, active === 'boutique'); Portal.tick(dt, active === 'boutique');
  Lift.tick(dt); Stones.tick(dt); Cards.tick(dt); Hatch.tick(dt); CeilHatch.tick(dt); if (active === 'boutique') DoorGlow.tick(dt); if (active === 'boutique') { Kitchen.tick(t); Salon.tick(t); Speaker.tick(dt); LibCab.tick(dt); Advice.tick(dt, camera); Wonder.tick(dt); Piano.tick(dt); HallFire.tick(t); Wings.tick(dt); } Xin.tick(dt, player.x, player.z, hall.level, active === 'boutique' && !hall.onStair); Bedroom.tick(dt); Closet.tick(dt, player.x, player.z, hall.level, active === 'boutique' && !hall.onStair); Tfd.tick(dt, camera, player.x, player.z, hall.level);
  if (active === 'aquarium') { Aqua.tick(dt, player); Giant.update(dt, player); }
  if (active === 'boutique') Fortune.tick(dt);
  Dine.tick(dt, camera, active === 'boutique' && hall.level === 0 && !hall.onStair);
  Vacuum.tick(dt, active === 'boutique');
  if (active === 'garden') { WishWell.tick(dt); Snowballs.tick(dt); Tickle.tick(dt); GymFun.tick(dt); }
  Balls.tick(dt, camera, active === 'garden', player);
  SpaPool.tick(dt, player, active === 'garden' && roof.y === null);
  if (active === 'fear') Fear.tick(dt, player, camera);
  if (active === 'boutique') tickCellarGlow(t);
  if (active !== 'boutique' && Deco.trayOpen()) Deco.closeTray();
  for (const d of hallDoors) {
    if (d.lift || d.lift2) {   // 6 Dec: the lift's landing doors slide aside into the wall (like real lift doors), at an even pace, in step with the cabin doors
      d.lin = d.lin === undefined ? d.open : d.lin; d.lin += Math.sign(d.target - d.lin) * Math.min(Math.abs(d.target - d.lin), dt / 1.0);
      const e = d.lin * d.lin * (3 - 2 * d.lin); d.open = e;
      d.leaves.forEach((g, i) => { if (!g.userData.home) g.userData.home = g.position.clone(); g.rotation.y = 0; g.position.x = g.userData.home.x + (i ? 1 : -1) * e * (d.w / 2 - 0.02); });
      continue;
    }
    d.open += (d.target - d.open) * Math.min(1, dt * 3.2);
    d.leaves.forEach(g => g.rotation.y = g.userData.openAngle * d.open);
  }
  if (inVoid && (keys.has('back') || held.has('back'))) backFromVoid();
  const frontOpen = active === 'boutique' && hallDoors[0].open > 0.02;
  const hallView = active === 'garden' && boutiqueReady && doorOpen > 0.02;     // looking into the hall from the garden
  gardenPass.enabled = frontOpen; hallPass.enabled = hallView;
  renderPass.clear = !(frontOpen || hallView); renderPass.clearDepth = frontOpen || hallView;
  boutique.background = frontOpen ? null : hallBg;
  manorParts.forEach(o => o.visible = !frontOpen);
  hallDoors[0].leaves.forEach(l => l.visible = !hallView);
  if (frontOpen) {
    gardenCam.position.set(camera.position.x, camera.position.y + 0.8, camera.position.z - HALL_DZ);
    gardenCam.rotation.copy(camera.rotation);
  }
  if (hallView) {
    hallCam.position.set(camera.position.x, camera.position.y - 0.8, camera.position.z + HALL_DZ);
    hallCam.rotation.copy(camera.rotation);
    const fz = Math.cos(player.yaw) * Math.cos(player.pitch);       // how straight we look towards the hall
    hallCam.near = Math.max(0.05, (hallCam.position.z - 5.5) * Math.max(0.2, fz) - 0.05); hallCam.updateProjectionMatrix();
  }
  if (!Jet.overlayOn() && !SpaceLift.on()) composer.render(dt);   // during the flight the jet's own picture is on top
  if (!started) { started = true; setTimeout(Later.release, 1500); loaderEl.style.opacity = 0; setTimeout(() => loaderEl.remove(), 650); let again = false; try { again = sessionStorage.getItem('stm-reset') === '1'; sessionStorage.removeItem('stm-reset'); } catch (e) {} if (!again) { if (!startFly(showIntro)) showIntro(); } else hint.textContent = 'Everything is back to ordinary · welcome back at the garden gate'; }   // 7 Dec (late evening): the first time, a 3-second flight in from above first
  requestAnimationFrame(frame);
}
barEl.style.width = '100%'; ltxt.textContent = 'Lighting the lanterns…';
requestAnimationFrame(frame);
const night = { target: 1, cur: 1, on: false };
function setNight(on) {
  night.on = on; night.target = on ? 0.03 : 1;
  for (const sc of ['garden', 'boutique', 'aquarium']) Lights.allLights(sc, !on);
  try { localStorage.setItem('stm-manor-night', on ? '1' : '0'); } catch (e) {}
}
// which room you are standing in, for the walls and floor in the remote
function lookRoomHere() {
  if (active === 'garden') { for (const W of facadeSpots.wings) if (Math.abs(player.x - W.cx) < W.w / 2 && player.z < 0 && player.z > -W.d) return W.s < 0 ? 'cottage-west' : 'cottage-east'; return null; }
  if (active !== 'boutique' || hall.basement) return null;
  if (Cards.inside(player.x, player.z)) return 'cardroom';
  if (Stones.inside(player.x, player.z)) return null;
  if (Wings.inside(player.x, player.z, hall.level)) return Wings.roomIdAt(player.x, player.z, hall.level) || 'hall';
  return 'hall';
}
Remote.setup({ quotes: () => { if (boutiqueReady) Deco.showQuoteBook(); }, book: { BOOKS: Furn.BOOKS, get: Furn.getBook, set: Furn.setBook }, plan: { here: () => ({ scene: active, x: player.x, z: player.z, yaw: player.yaw, level: hall.level }), go: jumpTo }, setNight, isNight: () => night.on, comfort: Comfort, flowers: Flowers, doors: Doors, weather: Weather, curtains: { COLOURS: Curtains.COLOURS, get: Curtains.get, set: Curtains.set }, carpets: { STAIRS: Runner.STAIRS, COLOURS: Runner.COLOURS, get: Runner.get, set: Runner.set }, looks: { here: () => { const id = lookRoomHere(); return id && Looks.room(id); }, set: (id, k, v) => Looks.set(id, k, v), WALLS: Looks.WALLS, FLOORS: Looks.FLOORS } }); Remote.scene(active);
Share.setup();   // 9 Dec: the share button next to the remote
Remote.quickLinks(document.querySelector('nav.panel'));   // 6 Dec: map, lights, rooms and sound at the bottom
try { if (localStorage.getItem('stm-manor-night') === '1') { setNight(true); night.cur = night.target; } } catch (e) {}
window.__lift = { away: Lift.away, leave: Lift.leave };
window.__manor = { Giant, vacuum: () => Vacuum.where(), get dineExp() { return dineExp; }, get expo() { return renderer.toneMappingExposure; }, hatch: () => { busy = true; player.x = Hatch.AT.x; player.z = Hatch.AT.z; hatchFall = { t: 0, down: true }; }, get fall() { return hatchFall && Object.keys(hatchFall).join(); }, get hallReady() { return boutiqueReady; }, get hallPct() { return boutiqueProgress; }, goState: () => goTo && { x: goTo.x, z: goTo.z, still: goTo.still, path: goTo.path.length }, get busyNow() { return busy; }, GymFun, goAt: (cx, cy) => { const r = canvas.getBoundingClientRect(); ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); offerGo(ray, cx, cy); return goChip.hidden ? null : goChip.dataset.mode; }, BedCurtains, Salon, Cushions, Speaker, CeilHatch, Portal, Furn, Closet, Hatch, fly, startFly: d => { try { localStorage.removeItem(FLY_KEY); } catch (e) {} return startFly(d); }, Music, SpaPool, Lotus, garden, Sled, Cards, Kitchen, Deco, Jet, Mailbox, SpaceLift, findPath, standOk, lineOk, hallState: () => ({ ...hall }), goTest: (x, z) => { const path = findPath(x, z); goTo = { x, z, scene: active, last: { x: player.x, z: player.z }, still: 0, path: path || [{ x, z }] }; return path; }, Car, Houses, Hay, Advice, Wonder, Travel, Kitten, Tfd, Xin, Looks, Wings, Cafe, Flowers, Heli, Doors, jumpTo, colliders, Weather, Curtains, Runner, facadeSpots, Lights, Lift, THREE, boutique, player, hall, camera, doors, clickable, hallDoors, get busy() { return busy; }, get nearDoor() { return nearDoor && nearDoor.name; }, get doorTarget() { return doorTarget; }, get active() { return active; }, get root() { return SCENES[active] && (SCENES[active].scene || SCENES[active]); } };
