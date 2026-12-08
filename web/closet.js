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
const LABEL = {};   /* 8 Dec: just "Aging" */   /* 7 Dec (late evening): a tenth gauge, an alarm clock on top of the cabinet */
const LEVELS = ['Low', 'Medium', 'High'];
let root = null, mixer = null, actions = new Map(), values = new Map(), anims = new Map(), lightMats = [], ready = false;
const st = { door: false, drawers: [false, false], thread: false, off: false, gauges: Array(10).fill(0) };
let inRoom = false, party = false, panel = null, ui = {}, ctx = null; const leaves = [];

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
      /* 8 Dec: the Aging alarm clock on top of the cabinet is gone; Aging is still a gauge in the controls */
      { // 8 Dec: the glass door is two leaves now, parted in the middle: they glide out to the sides (the old hinged door's parts are taken away)
        const old = g.scene.getObjectByName('Door'); let white = null, glass = null, brass = null;
        g.scene.traverse(o => { if (!o.isMesh) return; const n = o.material.name || ''; if (!white && /white painted oak/i.test(n)) white = o.material; if (!glass && /glass/i.test(n)) glass = o.material; if (!brass && /polished.*brass/i.test(n)) brass = o.material; });
        if (old && white && glass) { old.clear();
          const W = 1.502, H = 2.616, mk = (geo, m, x, y, z, grp) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.userData.closet = true; grp.add(me); return me; };
          for (const side of [-1, 1]) {
            const L = new THREE.Group(); L.name = side < 0 ? 'Door leaf L' : 'Door leaf R'; L.position.set(side * W / 2, 0.616 + H / 2, 0.575); L.userData.side = side; g.scene.add(L); leaves.push(L);
            for (const sx of [-1, 1]) mk(new THREE.BoxGeometry(0.09, H, 0.05), white, sx * (W / 2 - 0.045), 0, 0, L);          // stiles
            for (const sy of [-1, 1]) mk(new THREE.BoxGeometry(W - 0.18, 0.11, 0.05), white, 0, sy * (H / 2 - 0.055), 0, L);   // rails
            const pane = mk(new THREE.PlaneGeometry(W - 0.18, H - 0.22), glass, 0, 0, 0, L); pane.renderOrder = 2;
            const back = mk(new THREE.PlaneGeometry(W - 0.18, H - 0.22), glass, 0, 0, 0, L); back.rotation.y = Math.PI; back.renderOrder = 2;
            mk(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 12), brass || white, -side * (W / 2 - 0.045), -0.05, 0.06, L);   // a brass pull by the middle
          }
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
  { const k = (values.get('Glass Door') || 0) / 0.85, e = k * k * (3 - 2 * k); for (const L of leaves) L.position.x = L.userData.side * (0.751 + e * 1.44); }   // 8 Dec: the two glass leaves glide apart
  const lit = 1 - 0.94 * (values.get('Off Duty Until Morning') || 0) / 0.42;   // the shelf lights go down with the off-duty switch
  for (const m of lightMats) m.emissiveIntensity = m.userData.e0 * lit;
}

// ---------------------------------------------------------------- the controls (as in Mathilda's page)
export function setDoor(v) { st.door = v; animate('Glass Door', v ? 0.85 : 0, 900); paint(); }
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
.sc-g{display:grid;grid-template-columns:minmax(98px,1fr) repeat(3,46px);align-items:center;gap:2px;padding:2px 0;border-bottom:1px solid #efe3c8}
.sc-g span{font-size:12.5px}.sc-head{border-bottom:0;padding:0 0 1px}.sc-head i{font:600 10.5px system-ui,sans-serif;color:#9a7428;text-align:center;font-style:normal}
.sc-panel .sc-g button.sc-dot{justify-self:center;width:20px;height:20px;min-height:0;padding:0;border-radius:50%;border:2px solid #c99a3c;opacity:.3;box-shadow:none}   /* 8 Dec: small gold-framed dots, green · yellow · red */
.sc-panel .sc-g button.sc-dot[data-l="0"]{background:#4caf50}.sc-panel .sc-g button.sc-dot[data-l="1"]{background:#f2c230}.sc-panel .sc-g button.sc-dot[data-l="2"]{background:#d94a3a}
.sc-panel .sc-g button.sc-dot:hover{opacity:.7}.sc-panel .sc-g button.sc-dot[aria-pressed=true]{opacity:1;border-color:#a87a22;box-shadow:0 0 0 2px #fffdf8,0 0 0 3.5px #c99a3c}
.sc-min{position:absolute;top:10px;right:52px;width:34px;height:34px;border-radius:50%!important;padding:0!important;font-size:20px!important;line-height:1}
.sc-panel.min{overflow:hidden;padding-bottom:12px}.sc-panel.min>*:not(h2):not(.sc-x):not(.sc-min){display:none}.sc-panel.min h2{margin:0;padding-right:84px}
.sc-x{position:absolute;top:10px;right:10px;width:34px;height:34px;border-radius:50%!important;padding:0!important;font-size:18px!important}
.sc-music{margin-top:10px;font-size:12.5px;color:#9a7428}
.sc-foot{display:flex;justify-content:space-between;gap:8px;margin-top:12px}
@media(max-width:600px){.sc-panel{left:8px;right:8px;top:62px;width:auto;max-height:38vh;padding:12px 12px 10px;border-radius:10px}.sc-panel h2{font-size:19px}.sc-panel>p:first-of-type{display:none}.sc-panel h3{margin:10px 0 5px;font-size:15px}.sc-g{grid-template-columns:minmax(84px,1fr) repeat(3,44px)}.sc-x{top:6px;right:6px}.sc-min{top:6px;right:46px}}   /* 7 Dec (evening): on a phone a compact panel at the top, so the cabinet can be seen moving */`;
function makePanel() {
  const css = document.createElement('style'); css.textContent = CSS; document.head.appendChild(css);
  panel = document.createElement('section'); panel.className = 'sc-panel'; panel.hidden = true; panel.setAttribute('aria-label', 'The Sleep Closet controls');
  panel.innerHTML = `<button type="button" class="sc-x" aria-label="Close the controls">×</button><button type="button" class="sc-min" aria-label="Minimise the controls" aria-expanded="true">–</button><h2>The Sleep Closet</h2><p>How much is on your mind tonight?</p>
    <div class="sc-row"><button type="button" data-k="door">Glass door</button><button type="button" data-k="d0">Left drawer</button><button type="button" data-k="d1">Right drawer</button></div>
    <h3>Gauges</h3><div class="sc-gauges"></div>
    <!-- 8 Dec: the gold thread and the off-duty switch are reached by opening a drawer and clicking them -->
    <p class="sc-music" aria-live="polite"></p>
    <div class="sc-foot"><button type="button" data-k="reset">Reset the closet</button></div>`;
  document.body.appendChild(panel);
  const gw = panel.querySelector('.sc-gauges');
  gw.insertAdjacentHTML('beforeend', '<div class="sc-g sc-head" aria-hidden="true"><span></span><i>Low</i><i>Medium</i><i>High</i></div>');   /* 8 Dec: the three words once, then a row of dots for each gauge */
  ui.g = GAUGES.map((name, i) => { const row = document.createElement('div'); row.className = 'sc-g'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', name);
    row.innerHTML = `<span>${LABEL[name] || name}</span>` + LEVELS.map((l, j) => `<button type="button" class="sc-dot" data-l="${j}" aria-label="${name}: ${l}" title="${l}"></button>`).join(''); gw.appendChild(row);
    const bs = [...row.querySelectorAll('button')]; bs.forEach((b, j) => b.onclick = () => setGauge(i, j)); return bs; });
  const on = (k, f) => panel.querySelector(`[data-k="${k}"]`).onclick = f;
  on('door', () => setDoor(!st.door)); on('d0', () => setDrawer(0, !st.drawers[0])); on('d1', () => setDrawer(1, !st.drawers[1]));
  on('reset', reset);
  panel.querySelector('.sc-x').onclick = () => showPanel(false);
  { const mb = panel.querySelector('.sc-min'); mb.onclick = () => { const m = panel.classList.toggle('min'); mb.textContent = m ? '+' : '–'; mb.setAttribute('aria-expanded', String(!m)); mb.setAttribute('aria-label', m ? 'Show the controls' : 'Minimise the controls'); }; }
  panel.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') showPanel(false); });
  panel.addEventListener('keyup', e => e.stopPropagation());
  panel.addEventListener('pointerdown', e => e.stopPropagation());
  panel.addEventListener('wheel', e => e.stopPropagation());
  paint();
}
function paint() {
  if (!panel) return;
  const pr = (k, v) => panel.querySelector(`[data-k="${k}"]`).setAttribute('aria-pressed', String(v));
  pr('door', st.door); pr('d0', st.drawers[0]); pr('d1', st.drawers[1]);
  /* 8 Dec: no thread and switch buttons in the panel any more */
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
  else if (name === 'Drawer_0' || name === 'Drawer_1') { const i = +name.slice(-1);   /* 8 Dec: click a closed drawer to open it; click the open drawer to use what is inside (the panel's drawer buttons close it) */
    if (!st.drawers[i]) { setDrawer(i, true); msg = (i ? 'Right drawer open · click it again for the off-duty switch' : 'Left drawer open · click it again to pull the gold thread'); }
    else if (i === 0) { setThread(!st.thread); msg = st.thread ? 'The gold thread is untangled' : 'The gold thread is tangled again'; }
    else { setSwitch(!st.off); msg = 'Off duty switch · ' + (st.off ? 'Off' : 'On'); } }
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
  out.push({ key: 'sleepCloset', text: 'The Sleep Closet · click to open', x: AT.x, y: ROOM.y + 3.41 * S + 0.25, z: AT.z, range: 4.5 });   /* above the cabinet */
}
