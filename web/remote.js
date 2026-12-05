// The remote control (5 Dec): a button in the navigation bar that opens the settings — music, the lights in the room
// you are in, the paintings in the hall — and later the floor plan.
import * as Music from './music.js';
import * as Lights from './lights.js';
import * as Paint from './paintings.js';

const ICON = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
  <rect x="7" y="2.5" width="10" height="19" rx="3"/><circle cx="12" cy="7" r="1.8"/><path d="M10 11.5h.01M14 11.5h.01M10 14.5h.01M14 14.5h.01M10 17.5h4"/></svg>`;
const CSS = `
#remoteBtn{display:inline-flex;align-items:center;justify-content:center;gap:6px}
#remote{position:fixed;right:14px;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 74px);z-index:6;width:min(320px,calc(100vw - 28px));padding:14px 16px 16px;box-shadow:0 10px 34px #0007;max-height:calc(100vh - 110px);max-height:calc(100dvh - 110px);overflow-y:auto}
#remote h2{margin:0 0 6px;font:600 17px Georgia,serif;display:flex;justify-content:space-between;align-items:center}
#remote h2 button{min-height:36px;min-width:36px;padding:0;font-size:18px}
#remote section{padding:10px 0;border-top:1px solid #cbbfac}#remote section:first-of-type{border-top:0}
#remote h3{margin:0 0 6px;font:600 12px "Avenir Next",system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#6b5a48}
#remote .row{display:flex;align-items:center;gap:10px}
#remote .row button{flex:0 0 auto}
#remote input[type=range]{flex:1;accent-color:#695541}
#remote small{display:block;color:#6b5f52;margin-top:4px}
#remote .wide{width:100%}
#remote .soon{opacity:.55}
#remoteBtn .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
@media(max-width:650px){#remote{left:10px;right:10px;width:auto;bottom:170px}}`;
let panel = null, btn = null, sceneName = 'garden';

let opts = {};
export function setup(o = {}) {
  opts = o;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  btn = document.createElement('button'); btn.id = 'remoteBtn'; btn.type = 'button'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'remote');
  btn.title = 'Remote control: music, lights, paintings'; btn.innerHTML = ICON + '<span class="sr">Settings</span>';
  const nav = document.querySelector('nav'); nav.insertBefore(btn, nav.querySelector('#jump'));
  panel = document.createElement('section'); panel.id = 'remote'; panel.className = 'panel'; panel.hidden = true; panel.setAttribute('aria-label', 'Remote control');
  panel.innerHTML = `<h2>Remote control <button type="button" class="rc-x" aria-label="Close">×</button></h2>
    <section><h3>Music</h3><div class="row"><button type="button" class="rc-mus" aria-pressed="true">On</button><input type="range" class="rc-vol" min="0" max="1" step="0.05" aria-label="Volume"></div><small class="rc-now"></small></section>
    <section><h3>Night</h3><div class="row"><button type="button" class="rc-night wide" aria-pressed="false"></button></div><small>Night turns off every light, inside and out, and lets the house go dark. Press again for the lights to come back.</small></section>
    <section><h3>Lights</h3><button type="button" class="rc-lights wide"></button><small>You can also click a lamp, a sconce, the chandelier or a lantern to turn it off or on.</small></section>
    <section class="rc-looks"><h3>Walls and floor</h3><small class="rc-room"></small>
      <div class="row" style="margin-top:6px"><label for="rcWall" style="width:64px">Walls</label><select id="rcWall" class="rc-wall" style="flex:1"></select></div>
      <div class="row" style="margin-top:6px"><label for="rcFloor" style="width:64px">Floor</label><select id="rcFloor" class="rc-floor" style="flex:1"></select></div></section>
    <section class="rc-carpets"><h3>Stair carpets</h3><div class="rc-crows"></div><small>Choose a velvet carpet for each set of stairs, or none.</small></section>
    <section class="rc-paint"><h3>Paintings</h3><button type="button" class="rc-pbtn wide">Choose the paintings on the walls</button></section>
    <section class="soon"><h3>Floor plan</h3><small>Coming soon: a map of the house and the rooms you have found.</small></section>`;
  document.body.appendChild(panel);
  const $ = s => panel.querySelector(s);
  const open = on => { panel.hidden = !on; btn.setAttribute('aria-expanded', String(on)); if (on) refresh(); };
  btn.addEventListener('click', () => open(panel.hidden));
  $('.rc-x').onclick = () => open(false);
  $('.rc-mus').onclick = () => { Music.setOn(!Music.isOn()); refresh(); };
  $('.rc-vol').oninput = e => { if (!Music.isOn()) Music.setOn(true); Music.setVolume(+e.target.value); refresh(); };
  $('.rc-lights').onclick = () => { Lights.allLights(sceneName, !Lights.anyOn(sceneName)); refresh(); };
  if (opts.looks) {
    const L = opts.looks, opt = list => '<option value="">Standard</option>' + list.map(w => `<option value="${w.key}">${w.name}</option>`).join('');
    $('.rc-wall').innerHTML = opt(L.WALLS); $('.rc-floor').innerHTML = opt(L.FLOORS);
    $('.rc-wall').onchange = e => { const r = L.here(); if (r) L.set(r.id, 'wall', e.target.value); };
    $('.rc-floor').onchange = e => { const r = L.here(); if (r) L.set(r.id, 'floor', e.target.value); };
  }
  if (opts.carpets) {
    const C = opts.carpets;
    $('.rc-crows').innerHTML = C.STAIRS.map(st => `<div class="row" style="margin-top:6px"><label for="rcC_${st.key}" style="width:110px">${st.name}</label><select id="rcC_${st.key}" data-k="${st.key}" style="flex:1"><option value="off">No carpet</option>${C.COLOURS.map(c => `<option value="${c.key}">${c.name}</option>`).join('')}</select></div>`).join('');
    panel.querySelectorAll('.rc-crows select').forEach(sel => sel.onchange = e => C.set(e.target.dataset.k, e.target.value));
  }
  $('.rc-night').onclick = () => { if (opts.setNight) opts.setNight(!opts.isNight()); refresh(); };
  $('.rc-pbtn').onclick = () => { open(false); Paint.openPanel(); };
  panel.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') open(false); });
  panel.addEventListener('pointerdown', e => e.stopPropagation());
  setInterval(() => { if (!panel.hidden) $('.rc-now').textContent = Music.isOn() ? 'Now playing: ' + Music.nowPlaying() : 'Music is off'; }, 1000);
}
function refresh() {
  const $ = s => panel.querySelector(s);
  $('.rc-mus').textContent = Music.isOn() ? 'On' : 'Off'; $('.rc-mus').setAttribute('aria-pressed', String(Music.isOn()));
  $('.rc-vol').value = Music.volume();
  $('.rc-now').textContent = Music.isOn() ? 'Now playing: ' + Music.nowPlaying() : 'Music is off';
  const lightsHere = sceneName === 'boutique' || sceneName === 'garden';
  $('.rc-lights').disabled = !lightsHere;
  $('.rc-lights').textContent = !lightsHere ? 'No lights to switch here' : Lights.anyOn(sceneName) ? 'Turn off the lights in this room' : 'Turn on the lights in this room';
  $('.rc-paint').hidden = sceneName !== 'boutique';
  { const r = opts.looks && opts.looks.here();
    $('.rc-looks').hidden = !opts.looks;
    $('.rc-room').textContent = r ? r.label : 'Walk into a room to change its walls and floor.';
    $('.rc-wall').disabled = !r || !r.hasWalls; $('.rc-floor').disabled = !r || !r.hasFloors;
    $('.rc-wall').value = r ? r.wall : ''; $('.rc-floor').value = r ? r.floor : ''; }
  $('.rc-carpets').hidden = !opts.carpets || sceneName !== 'boutique';
  if (opts.carpets) panel.querySelectorAll('.rc-crows select').forEach(sel => sel.value = opts.carpets.get(sel.dataset.k));
  const nt = opts.isNight && opts.isNight();
  $('.rc-night').textContent = nt ? '☀ Lights back on' : '☾ Night: all dark'; $('.rc-night').setAttribute('aria-pressed', String(!!nt));
}
export function scene(name) { sceneName = name; Music.scene(name); if (panel && !panel.hidden) refresh(); }
