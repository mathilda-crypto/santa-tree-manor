// The Sleep Closet (7 Dec), from Mathilda's Sleep-Closet.html: her white Blender cabinet with brass gauges, a glass door and two
// drawers (st/bedroom/Sleep_Closet.json, meshopt + gzip, with its own animations). It stands against the white bedroom's
// windowless wall (the one towards the travel room). Click it for its controls: the glass door, the drawers, nine gauges
// (Low / Medium / High), the gold thread and the off-duty switch, as in her page. The parts on the cabinet can be clicked too.
// When the glass door opens a crazy 90s eurodance loop plays ("Sleep Closet Party", made here: scripts/music/eurodance.py),
// as long as you are in the bedroom; closing the door brings the room's own music back.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
import * as Music from './music.js';

const ROOM = { x0: -18.5, x1: -10.9, z0: -11.4, z1: -2.2, y: 3.6, level: 1 };   // the white bedroom (bedroom.js)
const S = 0.8, AT = { x: -13.6, z: -2.22 - 0.62 * S };   // the back against the wall at z = -2.2, facing into the room
const FOOT = { x0: AT.x - 1.66 * S, x1: AT.x + 1.66 * S, z0: AT.z - 0.62 * S, z1: AT.z + 0.62 * S };   // where you cannot walk
const GAUGES = ['Worry', 'Stress', 'Anxiety', 'Decisions', 'Relationships', 'Money', 'Unfinished Tasks', 'Tomorrow', 'Sleep Pressure', 'Aging'];
const LABEL = { Aging: 'Aging (getting older)' };   /* 7 Dec (late evening): a tenth gauge, an alarm clock on top of the cabinet */
const LEVELS = ['Low', 'Medium', 'High'];
let root = null, mixer = null, actions = new Map(), values = new Map(), anims = new Map(), lightMats = [], ready = false;
const st = { door: false, drawers: [false, false], thread: false, off: false, gauges: Array(10).fill(0) };
let inRoom = false, party = false, panel = null, ui = {}, ctx = null;

export function build(c) {
  ctx = c;
  root = new THREE.Group(); root.name = 'Sleep_Closet'; root.position.set(AT.x, ROOM.y, AT.z); root.rotation.y = Math.PI; root.scale.setScalar(S); c.scene.add(root);
  fetch('st/bedroom/Sleep_Closet.json').then(r => r.json()).then(j => {
    const u8 = j.u8 || Uint8Array.from(atob(j.glb), ch => ch.charCodeAt(0));
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', g => {
      g.scene.traverse(o => {
        if (!o.isMesh) return; o.userData.closet = true; const m = o.material;
        if (c.env) { m.envMap = c.env; m.envMapIntensity = m.metalness > 0.5 ? 1.0 : 0.4; }
        if (/glass/i.test(m.name)) { m.transparent = true; m.opacity = Math.min(m.opacity, 0.28); m.depthWrite = false; m.roughness = 0.05; o.renderOrder = 2; }
        if (/light/i.test(m.name)) { m.userData.e0 = m.emissiveIntensity || 1; lightMats.push(m); }
      });
      root.add(g.scene);
      { // 7 Dec (late evening): "Aging (getting older)": a copy of the Tomorrow alarm clock on top of the cabinet, with its own label and its own lever
        const src = g.scene.getObjectByName('Instrument_TOMORROW'), clip = g.animations.find(a => a.name === 'Tomorrow');
        if (src && clip) {
          const ag = src.clone(true); ag.name = 'Instrument_AGING';
          ag.traverse(o => { if (o.name === 'Slider_7') o.name = 'Slider_9'; else if (o.name === 'Control_7') o.name = 'Control_9'; });
          const old = ag.getObjectByName('TOMORROW'); if (old) old.visible = false;
          const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d');
          x.fillStyle = '#5a3a20'; x.font = '600 62px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; if ('letterSpacing' in x) x.letterSpacing = '6px'; x.fillText('AGING', 256, 50);
          const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
          const label = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.094), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }));
          label.position.set(0, 0.609, 0.29); ag.add(label);
          const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.62), new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.5 }));   /* a white stand under the clock */
          plinth.position.set(0, 0.025, 0.12); ag.add(plinth);
          ag.position.set(0, 3.41, -0.05); g.scene.add(ag);
          ag.traverse(o => { if (o.isMesh) o.userData.closet = true; });
          const a2 = clip.clone(); a2.name = 'Aging'; a2.tracks.forEach(t => { t.name = t.name.replace(/^Slider_7\b/, 'Slider_9').replace(/^Control_7\b/, 'Control_9'); });
          g.animations.push(a2);
        }
      }
      mixer = new THREE.AnimationMixer(g.scene);
      for (const clip of g.animations) { const a = mixer.clipAction(clip); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.play(); a.paused = true; a.time = 0; actions.set(clip.name, a); values.set(clip.name, 0); }
      mixer.update(0); ready = true; paint();
    }, e => console.warn('closet', e));
  }).catch(e => console.warn('closet', e));
}

// ---------------------------------------------------------------- moving the parts (each clip is scrubbed to a time)
function animate(name, to, ms) { if (!actions.has(name)) return; anims.set(name, { from: values.get(name) || 0, to, ms, t: 0 }); }
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export function tick(dt, px, pz, level, here) {
  inRoom = !!here && level === ROOM.level && px > ROOM.x0 && px < ROOM.x1 && pz > ROOM.z0 && pz < ROOM.z1;
  const want = inRoom && st.door;   // the 90s party plays while the glass door is open and you are in the room
  if (want !== party) { party = want; Music.override(party ? 'closet' : null); }
  if (!inRoom && panel && !panel.hidden) showPanel(false);   /* the controls go away when you leave the room */
  if (!ready || !anims.size) return;
  for (const [name, a] of anims) {
    a.t += dt * 1000; const k = reduced.matches ? 1 : Math.min(1, a.t / a.ms), e = k * k * (3 - 2 * k);
    const v = a.from + (a.to - a.from) * e; values.set(name, v); actions.get(name).time = v;
    if (k >= 1) anims.delete(name);
  }
  mixer.update(0);
  const lit = 1 - 0.94 * (values.get('Off Duty Until Morning') || 0) / 0.42;   // the shelf lights go down with the off-duty switch
  for (const m of lightMats) m.emissiveIntensity = m.userData.e0 * lit;
}

// ---------------------------------------------------------------- the controls (as in Mathilda's page)
export function setDoor(v) { st.door = v; animate('Glass Door', v ? 0.85 : 0, 700); paint(); }
export function setDrawer(i, v) { st.drawers[i] = v; animate('Drawer ' + (i + 1), v ? 0.62 : 0, 565); paint(); }
export function setThread(v) { st.thread = v; if (v && !st.drawers[0]) setDrawer(0, true); animate('Untangle Gold Thread', v ? 1.55 : 0, 1580); paint(); }
export function setSwitch(v) { st.off = v; if (!st.drawers[1]) setDrawer(1, true); animate('Off Duty Until Morning', v ? 0.42 : 0, 420); paint(); }
export function setGauge(i, j) { st.gauges[i] = j; animate(GAUGES[i], j / 2, 360); paint(); }
function reset() { setDoor(false); setDrawer(0, false); setDrawer(1, false); GAUGES.forEach((_, i) => setGauge(i, 0)); setThread(false); st.off = false; animate('Off Duty Until Morning', 0, 420); paint(); }
export const state = () => JSON.parse(JSON.stringify(st));
export const isParty = () => party;

const CSS = `.sc-panel{position:fixed;right:14px;top:70px;z-index:9;width:min(340px,calc(100vw - 28px));max-height:calc(100vh - 210px);overflow:auto;background:#fffdf8f5;color:#3a2c1c;border:1.5px solid #c9a456;border-radius:12px;padding:16px 16px 14px;box-shadow:0 14px 40px #000a;font:14px/1.45 system-ui,sans-serif}
.sc-panel[hidden]{display:none}
.sc-panel h2{font:normal 23px/1.1 Georgia,serif;margin:0 30px 4px 0;color:#3a2c1c}.sc-panel h3{font:normal 17px/1.1 Georgia,serif;margin:14px 0 7px;color:#9a7428}
.sc-panel p{margin:0 0 10px;color:#7a6446}
.sc-panel button{font:inherit;color:#5a4220;background:#fffaf0;border:1px solid #d6b878;border-radius:6px;padding:7px 8px;cursor:pointer;min-height:36px}
.sc-panel button:hover{border-color:#b88a2e;background:#fbf1dc}.sc-panel button:focus-visible{outline:2px solid #b88a2e;outline-offset:2px}
.sc-panel button[aria-pressed=true]{background:linear-gradient(180deg,#e9c977,#c99a3c);color:#2e2010;border-color:#b88a2e;box-shadow:inset 0 1px 0 #fff3c9}   /* 7 Dec (late evening): white with gold controls */
.sc-row{display:flex;flex-wrap:wrap;gap:6px}.sc-row button{font-size:13px}
.sc-g{display:grid;grid-template-columns:minmax(98px,1fr) repeat(3,minmax(46px,1fr));align-items:center;gap:4px;padding:3px 0;border-bottom:1px solid #efe3c8}
.sc-g span{font-size:12.5px}.sc-g button{font-size:11.5px;padding:4px 2px;min-height:32px}
.sc-x{position:absolute;top:10px;right:10px;width:34px;height:34px;border-radius:50%!important;padding:0!important;font-size:18px!important}
.sc-music{margin-top:10px;font-size:12.5px;color:#9a7428}
.sc-foot{display:flex;justify-content:space-between;gap:8px;margin-top:12px}
@media(max-width:600px){.sc-panel{left:8px;right:8px;top:62px;width:auto;max-height:38vh;padding:12px 12px 10px;border-radius:10px}.sc-panel h2{font-size:19px}.sc-panel>p:first-of-type{display:none}.sc-panel h3{margin:10px 0 5px;font-size:15px}.sc-g{grid-template-columns:minmax(84px,1fr) repeat(3,minmax(40px,1fr))}.sc-x{top:6px;right:6px}}   /* 7 Dec (evening): on a phone a compact panel at the top, so the cabinet can be seen moving */`;
function makePanel() {
  const css = document.createElement('style'); css.textContent = CSS; document.head.appendChild(css);
  panel = document.createElement('section'); panel.className = 'sc-panel'; panel.hidden = true; panel.setAttribute('aria-label', 'The Sleep Closet controls');
  panel.innerHTML = `<button type="button" class="sc-x" aria-label="Close the controls">×</button><h2>The Sleep Closet</h2><p>How much is on your mind tonight?</p>
    <div class="sc-row"><button type="button" data-k="door">Glass door</button><button type="button" data-k="d0">Left drawer</button><button type="button" data-k="d1">Right drawer</button></div>
    <h3>Gauges</h3><div class="sc-gauges"></div>
    <h3>Inside the drawers</h3><div class="sc-row"><button type="button" data-k="thread"></button><button type="button" data-k="switch"></button></div>
    <p class="sc-music" aria-live="polite"></p>
    <div class="sc-foot"><button type="button" data-k="reset">Reset the closet</button></div>`;
  document.body.appendChild(panel);
  const gw = panel.querySelector('.sc-gauges');
  ui.g = GAUGES.map((name, i) => { const row = document.createElement('div'); row.className = 'sc-g'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', name);
    row.innerHTML = `<span>${LABEL[name] || name}</span>` + LEVELS.map((l, j) => `<button type="button" data-l="${j}">${l}</button>`).join(''); gw.appendChild(row);
    const bs = [...row.querySelectorAll('button')]; bs.forEach((b, j) => b.onclick = () => setGauge(i, j)); return bs; });
  const on = (k, f) => panel.querySelector(`[data-k="${k}"]`).onclick = f;
  on('door', () => setDoor(!st.door)); on('d0', () => setDrawer(0, !st.drawers[0])); on('d1', () => setDrawer(1, !st.drawers[1]));
  on('thread', () => setThread(!st.thread)); on('switch', () => setSwitch(!st.off)); on('reset', reset);
  panel.querySelector('.sc-x').onclick = () => showPanel(false);
  panel.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') showPanel(false); });
  panel.addEventListener('keyup', e => e.stopPropagation());
  panel.addEventListener('pointerdown', e => e.stopPropagation());
  panel.addEventListener('wheel', e => e.stopPropagation());
  paint();
}
function paint() {
  if (!panel) return;
  const pr = (k, v) => panel.querySelector(`[data-k="${k}"]`).setAttribute('aria-pressed', String(v));
  pr('door', st.door); pr('d0', st.drawers[0]); pr('d1', st.drawers[1]); pr('thread', st.thread); pr('switch', st.off);
  panel.querySelector('[data-k="thread"]').textContent = st.thread ? 'Retangle gold thread' : 'Pull gold thread';
  panel.querySelector('[data-k="switch"]').textContent = 'Off duty switch · ' + (st.off ? 'Off' : 'On');
  ui.g.forEach((bs, i) => bs.forEach((b, j) => b.setAttribute('aria-pressed', String(st.gauges[i] === j))));
  panel.querySelector('.sc-music').textContent = st.door ? '♪ Sleep Closet Party (90s eurodance) · close the glass door to stop it' : '♪ Open the glass door for a 90s party';
}
export function showPanel(v = true) { if (!panel) makePanel(); panel.hidden = !v; paint(); if (v) panel.querySelector('[data-k="door"]').focus({ preventScroll: true }); }
export const panelOpen = () => !!panel && !panel.hidden;

// a click on the cabinet: the part you clicked moves, and the controls open
export function handleClick(ray) {
  if (!ready) return null;
  const h = ray.intersectObject(root, true)[0]; if (!h || h.distance > 6) return null;
  let o = h.object, name = '';
  while (o && o !== root) { const n = o.name.replace(/_/g, ' ').replace(/^Drawer ([01])$/, 'Drawer_$1'); if (/^(Door|Glass|Drawer_[01]|Switch|Instrument |Thread)/.test(n)) { name = n; break; } o = o.parent; }   /* three.js writes spaces in names as _ */
  let msg = 'The Sleep Closet · its controls are open';
  if (/^Instrument /.test(name)) { const i = GAUGES.findIndex(g => name.toUpperCase().endsWith(g.toUpperCase())); if (i >= 0) { setGauge(i, (st.gauges[i] + 1) % 3); msg = GAUGES[i] + ': ' + LEVELS[st.gauges[i]]; } }
  else if (/^Thread/.test(name)) { setThread(!st.thread); msg = st.thread ? 'The gold thread is untangled' : 'The gold thread is tangled again'; }
  else if (/^Switch/.test(name)) { setSwitch(!st.off); msg = 'Off duty switch · ' + (st.off ? 'Off' : 'On'); }
  else if (name === 'Drawer_0' || name === 'Drawer_1') { const i = +name.slice(-1); setDrawer(i, !st.drawers[i]); msg = (i ? 'Right' : 'Left') + ' drawer ' + (st.drawers[i] ? 'open' : 'closed'); }
  else if (/^(Door|Glass)/.test(name)) { setDoor(!st.door); msg = st.door ? '♪ The glass door opens · 90s party!' : 'The glass door closes'; }
  showPanel(true);
  return msg;
}
// walking: the cabinet is in the way
export function blocks(x, z, level) { return level === ROOM.level && x > FOOT.x0 - 0.25 && x < FOOT.x1 + 0.25 && z > FOOT.z0 - 0.25 && z < FOOT.z1 + 0.2; }
// the floating name as you come near
const _p = new THREE.Vector3();
export function spots(out, px, pz, level) {
  if (!ready || level !== ROOM.level || Math.hypot(px - AT.x, pz - AT.z) > 4.5) return;
  out.push({ key: 'sleepCloset', text: 'The Sleep Closet · click to open', x: AT.x, y: ROOM.y + (3.41 + 0.78) * S + 0.12, z: AT.z, range: 4.5 });   /* above the Aging clock */
}
