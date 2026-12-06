// The remote control (5 Dec): a button in the navigation bar that opens four tabs: the map (floor plan, tap a room to go
// there), lights and sky (night, the lights, the weather outside), rooms (walls and floor, curtains, stair carpets, the
// paintings) and settings (music and comfort). The phone's back button and Escape close it; M opens the map.
import * as Music from './music.js';
import * as Lights from './lights.js';
import * as Paint from './paintings.js';
import * as Plan from './plan.js';

const ICON = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
  <rect x="7" y="2.5" width="10" height="19" rx="3"/><circle cx="12" cy="7" r="1.8"/><path d="M10 11.5h.01M14 11.5h.01M10 14.5h.01M14 14.5h.01M10 17.5h4"/></svg>`;
const CSS = `
#remoteBtn{display:inline-flex;align-items:center;justify-content:center;gap:6px}
#remote{position:fixed;right:14px;width:min(380px,calc(100vw - 28px));bottom:calc(max(14px,env(safe-area-inset-bottom)) + var(--navh,74px) - 10px);z-index:6;padding:14px 16px 16px;box-shadow:0 10px 34px #0007;max-height:calc(100vh - 110px);max-height:calc(100dvh - var(--navh,74px) - 40px);overflow-y:auto}
#remote h2{margin:0 0 6px;font:600 17px Georgia,serif;display:flex;justify-content:space-between;align-items:center}
#remote h2 button{min-height:36px;min-width:36px;padding:0;font-size:18px}
#remote section{padding:10px 0;border-top:1px solid #cbbfac}#remote section:first-of-type{border-top:0}
#remote h3{margin:0 0 6px;font:600 12px "Avenir Next",system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#6b5a48}
#remote .row{display:flex;align-items:center;gap:10px}
#remote .row button{flex:0 0 auto}
#remote input[type=range]{flex:1;accent-color:#695541}
#remote small{display:block;color:#6b5f52;margin-top:4px}
#remote .wide{width:100%}
#remote .tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:2px 0 8px}
#remote .tabs button{min-height:40px;padding:0 4px;font-size:12.5px;font-weight:600}
#remote .tabs button[aria-selected=true]{background:#695541;color:#fbf5e8;border-color:#695541}
#remote [data-tab][hidden]{display:none}
#remote .pl-levels{display:flex;gap:4px;margin-bottom:6px}#remote .pl-levels button{flex:1;min-height:36px;font-size:12.5px}
#remote .pl-room{cursor:pointer}#remote .pl-room text{fill:#3a2f26;font-family:"Avenir Next",system-ui,sans-serif;pointer-events:none}
#remote .pl-list{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px}#remote .pl-list button{min-height:34px;font-size:12px;padding:0 8px}
#remoteBtn .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
@media(max-width:650px){#remote{left:10px;right:10px;width:auto;bottom:170px}}
/* 5 Dec (evening): the Santa Tree look: near-black panel, gold headings, round coloured tab buttons, dark pill controls */
#remote{background:rgba(7,11,22,.95);border:1px solid rgba(227,183,91,.42);border-radius:20px;color:#f1e6c8;padding:16px 18px 18px}
#remote h2{color:#f6dc9a;font:600 18px Georgia,serif}#remote h2 button{background:none;border:1px solid rgba(227,183,91,.45);border-radius:50%;color:#f6dc9a}
#remote h3{color:#e3b75b;font:700 12px system-ui,sans-serif;letter-spacing:.12em}
#remote section{border-top:1px solid rgba(227,183,91,.16)}
#remote button,#remote select{background:rgba(255,255,255,.05);border:1px solid rgba(227,183,91,.3);color:#f1e6c8;border-radius:12px}
#remote button:hover,#remote select:hover{background:rgba(246,220,154,.13)}
#remote button[aria-pressed=true]{background:linear-gradient(#f3dc9a,#d9b766);color:#2b2112;border-color:#e8c77c}
#remote select option{background:#0b1226;color:#f1e6c8}#remote label{color:#e6dcc4}#remote input[type=range]{accent-color:#e3b75b}
#remote small{color:rgba(236,217,166,.6)}
#remote .tabs{display:flex;gap:14px;justify-content:center;margin:6px 0 12px;padding:10px 12px;border:1px solid rgba(227,183,91,.3);border-radius:18px;background:rgba(255,255,255,.03)}
#remote .tabs button{width:48px;height:48px;min-height:0;padding:0;border-radius:50%;display:grid;place-items:center;color:#fff;border:2px solid rgba(255,255,255,.22);box-shadow:inset 0 -6px 10px rgba(0,0,0,.25),0 3px 8px rgba(0,0,0,.4)}
#remote .tabs button.rt-map{background:radial-gradient(circle at 35% 30%,#7bd57a,#2f8f3c)}#remote .tabs button.rt-light{background:radial-gradient(circle at 35% 30%,#4a5ea8,#1c2552)}
#remote .tabs button.rt-rooms{background:radial-gradient(circle at 35% 30%,#ef6b5f,#a8232a)}#remote .tabs button.rt-set{background:radial-gradient(circle at 35% 30%,#ffb35c,#d9661c)}
#remote .tabs button[aria-selected=true]{border-color:#f6dc9a;box-shadow:0 0 0 3px rgba(246,220,154,.35),0 3px 8px rgba(0,0,0,.4);transform:translateY(-1px)}
#remote .tabs button:hover{filter:brightness(1.12)}
#remote .rc-map .pl-levels button{border-radius:999px}#remote .pl-levels button[aria-pressed=true]{background:linear-gradient(#f3dc9a,#d9b766);color:#2b2112;font-weight:600}`;
let panel = null, btn = null, sceneName = 'garden', tab = 'map', mapLevel = null, pushed = false;
const TABS = [['map', 'Map'], ['light', 'Lights & sky'], ['rooms', 'Rooms'], ['set', 'Settings']];
// 5 Dec (evening): round coloured buttons for the tabs, as on thesantatree.com (the name shows when you hover)
const sv = d => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const TAB_ICON = {
  map: sv('<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z"/><path d="M9 4v13.5M15 6.5V20"/>'),
  light: sv('<path d="M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10z"/>'),
  rooms: sv('<path d="M12 3a9 9 0 1 0 0 18c1.3 0 1.8-1 1.3-2-.6-1.2.2-2.5 1.6-2.5H17a4 4 0 0 0 4-4C21 7 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10.5" cy="7" r="1.2" fill="currentColor"/><circle cx="15" cy="7.5" r="1.2" fill="currentColor"/>'),
  set: sv('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>')
};

let opts = {};
export function setup(o = {}) {
  opts = o;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  btn = document.createElement('button'); btn.id = 'remoteBtn'; btn.type = 'button'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'remote');
  btn.title = 'Remote control: map, lights and sky, rooms, settings (press M for the map)'; btn.innerHTML = ICON + '<span class="sr">Settings</span>';
  const nav = document.querySelector('nav'); nav.insertBefore(btn, nav.querySelector('#jump'));
  panel = document.createElement('section'); panel.id = 'remote'; panel.className = 'panel'; panel.hidden = true; panel.setAttribute('aria-label', 'Remote control');
  panel.innerHTML = `<h2>Remote control <button type="button" class="rc-x" aria-label="Close">×</button></h2>
    <div class="tabs" role="tablist">${TABS.map(([k, n]) => `<button type="button" role="tab" data-go="${k}" aria-selected="false" aria-label="${n}" title="${n}" class="rt-${k}">${TAB_ICON[k]}</button>`).join('')}</div>
    <section data-tab="map" class="rc-map"><div class="pl-levels" role="group" aria-label="Floor"></div><div class="pl-map"></div><small class="pl-count"></small></section>
    <section data-tab="set"><h3>Quote book</h3><button type="button" class="rc-quotes wide">❦ Open the quote book</button></section>
    <section data-tab="set"><h3>Music</h3><div class="row"><button type="button" class="rc-mus" aria-pressed="true">On</button><input type="range" class="rc-vol" min="0" max="1" step="0.05" aria-label="Volume"></div><small class="rc-now"></small></section>
    <section data-tab="light"><h3>Night</h3><div class="row"><button type="button" class="rc-night wide" aria-pressed="false"></button></div><small>Night turns off every light, inside and out, and lets the house go dark. Press again for the lights to come back.</small></section>
    <section data-tab="light"><h3>Lights</h3><button type="button" class="rc-lights wide"></button><small>You can also click a lamp, a sconce, the chandelier or a lantern to turn it off or on.</small></section>
    <section data-tab="rooms" class="rc-looks"><h3>Walls and floor</h3><small class="rc-room"></small>
      <div class="row" style="margin-top:6px"><label for="rcWall" style="width:64px">Walls</label><select id="rcWall" class="rc-wall" style="flex:1"></select></div>
      <div class="row" style="margin-top:6px"><label for="rcFloor" style="width:64px">Floor</label><select id="rcFloor" class="rc-floor" style="flex:1"></select></div></section>
    <section data-tab="light" class="rc-weather"><h3>Weather outside</h3>
      <div class="row"><label for="rcTime" style="width:64px">Sky</label><select id="rcTime" class="rc-time" style="flex:1"></select></div>
      <div class="row" style="margin-top:6px"><label for="rcWx" style="width:64px">Weather</label><select id="rcWx" class="rc-wx" style="flex:1"></select></div>
      <small>Out in the garden: dusk turning to night, and snow that comes and goes. Choose to keep it one way.</small></section>
    <section data-tab="rooms" class="rc-curtains"><h3>Curtains</h3><div class="row"><select class="rc-curt" aria-label="Curtain colour" style="flex:1"></select></div><small>The colour of the curtains all through the house (the white bedroom keeps its white curtains).</small></section>
    <section data-tab="rooms" class="rc-flowers"><h3>Flower arrangements</h3><div class="row"><select class="rc-fl" aria-label="Flower arrangement" style="flex:1"></select></div><small>All four places at once. Click an arrangement in the hall to choose for one place, or drag one on the balcony to move it.</small></section>
    <section data-tab="rooms" class="rc-book"><h3>The book on the sofa table</h3><div class="row"><select class="rc-bk" aria-label="Book on the sofa table" style="flex:1"></select></div><small>Click the book on the table to open it.</small></section>
    <section data-tab="rooms" class="rc-doors"><h3>Doors</h3><div class="row"><select class="rc-door" aria-label="Door colour" style="flex:1"></select></div><small>The colour of the doors inside the house. The oak doors outside stay oak.</small></section>
    <section data-tab="rooms" class="rc-carpets"><h3>Stair carpets</h3><div class="rc-crows"></div><small>Choose a velvet carpet for each set of stairs, or none.</small></section>
    <section data-tab="rooms" class="rc-paint"><h3>Paintings</h3><button type="button" class="rc-pbtn wide">Choose the paintings on the walls</button></section>
    <section data-tab="set" class="rc-comfort"><h3>Comfort</h3>
      <div class="row"><label for="rcQ" style="width:84px">Picture</label><select id="rcQ" class="rc-q" style="flex:1"></select></div>
      <div class="row" style="margin-top:6px"><label for="rcLk" style="width:84px">Look speed</label><select id="rcLk" class="rc-lk" style="flex:1"></select></div>
      <div class="row" style="margin-top:6px"><label for="rcSt" style="width:84px">Joystick</label><select id="rcSt" class="rc-st" style="flex:1"></select></div>
      <small>Choose “Low” if the walk feels slow on an older phone. The joystick walks you about; drag anywhere else to look.</small></section>`;
  document.body.appendChild(panel);
  const $ = s => panel.querySelector(s);
  open = (on, t) => {
    if (t) tab = t; panel.hidden = !on; btn.setAttribute('aria-expanded', String(on));
    if (on) { mapLevel = null; refresh(); if (!pushed) { try { history.pushState({ remote: 1 }, ''); pushed = true; } catch (e) {} } }
    else if (pushed) { pushed = false; try { history.back(); } catch (e) {} }
  };
  addEventListener('popstate', () => { if (pushed) { pushed = false; panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
  addEventListener('keydown', e => { if (e.code === 'KeyM' && !e.target.closest?.('input,textarea,select') && !document.querySelector('.deco-sheet:not([hidden])')) open(panel.hidden || tab !== 'map', 'map'); });
  panel.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { tab = b.dataset.go; refresh(); });
  btn.addEventListener('click', () => open(panel.hidden));
  $('.rc-x').onclick = () => open(false);
  $('.rc-quotes').onclick = () => { open(false); if (opts.quotes) opts.quotes(); };
  $('.rc-mus').onclick = () => { Music.setOn(!Music.isOn()); refresh(); };
  $('.rc-vol').oninput = e => { if (!Music.isOn()) Music.setOn(true); Music.setVolume(+e.target.value); refresh(); };
  $('.rc-lights').onclick = () => { Lights.allLights(sceneName, !Lights.anyOn(sceneName)); refresh(); };
  if (opts.looks) {
    const L = opts.looks, opt = list => '<option value="">Standard</option>' + list.map(w => `<option value="${w.key}">${w.name}</option>`).join('');
    $('.rc-wall').innerHTML = opt(L.WALLS); $('.rc-floor').innerHTML = opt(L.FLOORS);
    $('.rc-wall').onchange = e => { const r = L.here(); if (r) L.set(r.id, 'wall', e.target.value); };
    $('.rc-floor').onchange = e => { const r = L.here(); if (r) L.set(r.id, 'floor', e.target.value); };
  }
  if (opts.comfort) { const C = opts.comfort, o = l => l.map(x => `<option value="${x.key}">${x.name}</option>`).join('');
    $('.rc-q').innerHTML = o(C.QUALITY); $('.rc-lk').innerHTML = o(C.LOOK); $('.rc-st').innerHTML = o(C.STICK);
    $('.rc-q').onchange = e => C.set('quality', e.target.value); $('.rc-lk').onchange = e => C.set('look', e.target.value); $('.rc-st').onchange = e => C.set('stick', e.target.value); }
  if (opts.weather) { const W = opts.weather, o = l => l.map(x => `<option value="${x.key}">${x.name}</option>`).join('');
    $('.rc-time').innerHTML = o(W.TIMES); $('.rc-wx').innerHTML = o(W.WEATHERS); $('.rc-time').onchange = e => W.set('time', e.target.value); $('.rc-wx').onchange = e => W.set('weather', e.target.value); }
  if (opts.book) { $('.rc-bk').innerHTML = opts.book.BOOKS.map(c => `<option value="${c.key}">${c.name}</option>`).join(''); $('.rc-bk').onchange = e => opts.book.set(e.target.value); }
  if (opts.flowers) { $('.rc-fl').innerHTML = '<option value="">The original bouquets (standard)</option><option value=\"mixed\" disabled>Mixed</option>' + opts.flowers.SETS.map(c => `<option value="${c.key}">${c.name}</option>`).join(''); $('.rc-fl').onchange = e => opts.flowers.set(e.target.value); }
  if (opts.doors) { $('.rc-door').innerHTML = '<option value="">Grey-blue (standard)</option>' + opts.doors.COLOURS.map(c => `<option value="${c.key}">${c.name}</option>`).join(''); $('.rc-door').onchange = e => opts.doors.set(e.target.value); }
  if (opts.curtains) { $('.rc-curt').innerHTML = '<option value="">Gold (standard)</option>' + opts.curtains.COLOURS.map(c => `<option value="${c.key}">${c.name}</option>`).join(''); $('.rc-curt').onchange = e => opts.curtains.set(e.target.value); }
  if (opts.carpets) {
    const C = opts.carpets;
    $('.rc-crows').innerHTML = C.STAIRS.map(st => `<div class="row" style="margin-top:6px"><label for="rcC_${st.key}" style="width:110px">${st.name}</label><select id="rcC_${st.key}" data-k="${st.key}" style="flex:1"><option value="off">No carpet</option>${C.COLOURS.map(c => `<option value="${c.key}">${c.name}</option>`).join('')}</select></div>`).join('');
    panel.querySelectorAll('.rc-crows select').forEach(sel => sel.onchange = e => C.set(e.target.dataset.k, e.target.value));
  }
  $('.rc-night').onclick = () => { if (opts.setNight) opts.setNight(!opts.isNight()); refresh(); };
  $('.rc-pbtn').onclick = () => { open(false); Paint.openPanel(); };
  panel.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') open(false); });
  panel.addEventListener('pointerdown', e => e.stopPropagation());
  setInterval(() => { if (!panel.hidden && tab === 'map') drawMap(true); }, 700);
  setInterval(() => { if (!panel.hidden) $('.rc-now').textContent = Music.isOn() ? 'Now playing: ' + Music.nowPlaying() : 'Music is off'; }, 1000);
}
let open = () => {};
function drawMap(light) {
  const $ = s => panel.querySelector(s), P = opts.plan; if (!P) return;
  const here = P.here(), lv = mapLevel || Plan.levelFor(here);
  const lvBox = $('.pl-levels');
  if (!lvBox.children.length) { lvBox.innerHTML = Plan.LEVEL_KEYS.map(l => `<button type="button" data-l="${l.key}">${l.name}</button>`).join(''); lvBox.querySelectorAll('button').forEach(b => b.onclick = () => { mapLevel = b.dataset.l; drawMap(); }); }
  lvBox.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === lv)));
  const go = (sc, name) => { open(false); P.go(sc, name); };
  if (light) { Plan.update($('.pl-map'), lv, here, go); } else Plan.draw($('.pl-map'), lv, here, go);
  const c = Plan.counts(); $('.pl-count').textContent = `${c.found} of ${c.total} places found`;
}
function refresh() {
  const $ = s => panel.querySelector(s);
  panel.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.go === tab)));
  panel.querySelectorAll('[data-tab]').forEach(sec => { if (sec.dataset.tab !== tab) sec.hidden = true; else sec.hidden = false; });
  if (tab === 'map') drawMap();
  $('.rc-mus').textContent = Music.isOn() ? 'On' : 'Off'; $('.rc-mus').setAttribute('aria-pressed', String(Music.isOn()));
  $('.rc-vol').value = Music.volume();
  $('.rc-now').textContent = Music.isOn() ? 'Now playing: ' + Music.nowPlaying() : 'Music is off';
  const lightsHere = Lights.hasLights(sceneName);
  $('.rc-lights').disabled = !lightsHere;
  { const where = sceneName === 'garden' ? 'in the garden' : sceneName === 'boutique' ? 'in the house' : 'here';
    $('.rc-lights').textContent = !lightsHere ? 'No lights to switch here' : Lights.anyOn(sceneName) ? `Turn off all the lights ${where}` : `Turn on all the lights ${where}`; }
  if (tab === 'rooms') $('.rc-paint').hidden = sceneName !== 'boutique';
  { const r = opts.looks && opts.looks.here();
    if (tab === 'rooms') $('.rc-looks').hidden = !opts.looks;
    $('.rc-room').textContent = r ? r.label : 'Walk into a room to change its walls and floor.';
    $('.rc-wall').disabled = !r || !r.hasWalls; $('.rc-floor').disabled = !r || !r.hasFloors;
    $('.rc-wall').value = r ? r.wall : ''; $('.rc-floor').value = r ? r.floor : ''; }
  if (opts.comfort) { const c = opts.comfort.get(); $('.rc-q').value = c.quality; $('.rc-lk').value = c.look; $('.rc-st').value = c.stick; }
  if (tab === 'light') $('.rc-weather').hidden = !opts.weather; if (opts.weather) { const g = opts.weather.get(); $('.rc-time').value = g.time; $('.rc-wx').value = g.weather; }
  if (tab === 'rooms') $('.rc-curtains').hidden = !opts.curtains; if (opts.curtains) $('.rc-curt').value = opts.curtains.get();
  if (tab === 'rooms') $('.rc-book').hidden = !opts.book; if (opts.book) $('.rc-bk').value = opts.book.get();
  if (tab === 'rooms') $('.rc-flowers').hidden = !opts.flowers; if (opts.flowers) $('.rc-fl').value = opts.flowers.get();
  if (tab === 'rooms') $('.rc-doors').hidden = !opts.doors; if (opts.doors) $('.rc-door').value = opts.doors.get();
  if (tab === 'rooms') $('.rc-carpets').hidden = !opts.carpets;
  if (opts.carpets) panel.querySelectorAll('.rc-crows select').forEach(sel => sel.value = opts.carpets.get(sel.dataset.k));
  const nt = opts.isNight && opts.isNight();
  $('.rc-night').textContent = nt ? '☀ Lights back on' : '☾ Night: all dark'; $('.rc-night').setAttribute('aria-pressed', String(!!nt));
}
export function openTab(t) { open(true, t); }
// 6 Dec: the same four round buttons as quick links in the bar at the bottom. Map, lights & sky and rooms open the remote
// on that page; the music note turns the sound on and off (a line through it when it is off).
export function quickLinks(nav) {
  if (!nav || nav.querySelector('.ql')) return;
  const box = document.createElement('div'); box.className = 'ql'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Quick links');
  box.innerHTML = TABS.map(([k, n]) => k === 'set'
    ? `<button type="button" class="ql-b rt-set ql-mus" aria-pressed="true" aria-label="Sound on" title="Sound on – click to mute">${TAB_ICON.set}<i class="ql-off" aria-hidden="true"></i></button>`
    : `<button type="button" class="ql-b rt-${k}" data-go="${k}" aria-label="${n}" title="${n}">${TAB_ICON[k]}</button>`).join('');
  nav.prepend(box);
  box.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => openTab(b.dataset.go)));
  const mus = box.querySelector('.ql-mus');
  const show = () => { const on = Music.isOn(); mus.setAttribute('aria-pressed', on); mus.classList.toggle('off', !on); mus.setAttribute('aria-label', on ? 'Sound on' : 'Sound off'); mus.title = on ? 'Sound on – click to mute' : 'Sound off – click to turn it on'; };
  mus.addEventListener('click', () => { Music.setOn(!Music.isOn()); show(); const r = document.querySelector('#remote .rc-mus'); if (r) { r.setAttribute('aria-pressed', Music.isOn()); r.textContent = Music.isOn() ? 'On' : 'Off'; } });
  show();
  const st = document.createElement('style'); st.textContent = `
nav.panel .ql{display:flex;gap:8px;align-items:center;padding-right:6px;margin-right:2px;border-right:1px solid rgba(227,183,91,.25)}
nav.panel .ql .ql-b{position:relative;width:40px;height:40px;min-height:0;padding:0;border-radius:50%;display:grid;place-items:center;color:#fff;border:2px solid rgba(255,255,255,.22);box-shadow:inset 0 -5px 9px rgba(0,0,0,.25),0 3px 7px rgba(0,0,0,.4)}
nav.panel .ql .ql-b svg{width:20px;height:20px}
nav.panel .ql .rt-map{background:radial-gradient(circle at 35% 30%,#7bd57a,#2f8f3c)}nav.panel .ql .rt-light{background:radial-gradient(circle at 35% 30%,#4a5ea8,#1c2552)}
nav.panel .ql .rt-rooms{background:radial-gradient(circle at 35% 30%,#ef6b5f,#a8232a)}nav.panel .ql .rt-set{background:radial-gradient(circle at 35% 30%,#ffb35c,#d9661c)}
nav.panel .ql .ql-b:hover{filter:brightness(1.12);border-color:#f6dc9a}
nav.panel .ql .ql-off{display:none;position:absolute;left:8px;right:8px;top:50%;height:2.5px;background:#fff;border-radius:2px;transform:rotate(-40deg);box-shadow:0 0 0 1.5px rgba(150,60,10,.8)}
nav.panel .ql .ql-mus.off{filter:saturate(.35) brightness(.8)}nav.panel .ql .ql-mus.off .ql-off{display:block}
@media(max-width:650px){nav.panel .ql{border-right:0;padding-right:0;width:100%;justify-content:center}}`;
  document.head.appendChild(st);
}

export function scene(name) { sceneName = name; Music.scene(name); if (panel && !panel.hidden) refresh(); }
