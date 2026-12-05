// Labels next to things (6 Dec). The action prompt ("Step inside (E)", "Climb into the bed (E)" …) used to sit at the bottom
// centre of the screen, far from the door, bed or helicopter it belongs to. Now it is shown at the thing itself: the thing's
// place in the world is projected to the screen and the prompt sits just above it, with a small pointer. It stays inside the
// screen; on very small screens, or when the thing is behind you, it falls back to the bottom centre as before.
// The same for the things you can click in the rooms (the X-In screen, the loungers, the travel pictures, the globe, the
// "Send a message" card, the lamps, the flowers): a small hint floats by the nearest one or two, and what a click did is
// said right where you clicked.
import * as THREE from 'three';
import * as I18n from './i18n.js';

const v = new THREE.Vector3(), HINTS = 2, pool = [], used = {}, seen = {}, SEEN_MAX = 16;
let layer = null, sayEl = null, sayT = 0;
export const small = () => innerWidth < 520 || innerHeight < 430;
const navTop = () => { const n = document.querySelector('nav.panel'); return n ? n.getBoundingClientRect().top : innerHeight - 80; };

function setup() {
  if (layer) return;
  const st = document.createElement('style');
  st.textContent = `#action.at{bottom:auto;transform:translate(-50%,calc(-100% - 13px))}
#action.at::after{content:'';position:absolute;left:calc(50% + var(--px,0px));top:100%;margin-left:-9px;border:9px solid transparent;border-top-color:#f3e7d8;filter:drop-shadow(0 1.5px 0 #b8954f)}
#action.at.nop::after{display:none}
.spot-layer{position:fixed;inset:0;z-index:2;pointer-events:none;overflow:hidden}
.spot{position:absolute;left:0;top:0;transform:translate(-50%,calc(-100% - 10px));max-width:min(240px,70vw);padding:6px 11px;border-radius:14px;background:rgba(251,245,232,.93);border:1px solid #c9b48f;color:#33281f;font:13px/1.25 Georgia,serif;text-align:center;box-shadow:0 4px 14px #0005;opacity:0;transition:opacity .35s}
.spot.on{opacity:1}
.spot::after{content:'';position:absolute;left:calc(50% + var(--px,0px));top:100%;margin-left:-6px;border:6px solid transparent;border-top-color:rgba(251,245,232,.93)}
.spot.say{background:#f3e7d8;border-color:#b8954f;font-weight:600;z-index:1}.spot.say::after{border-top-color:#f3e7d8}`;
  document.head.appendChild(st);
  layer = document.createElement('div'); layer.className = 'spot-layer'; layer.setAttribute('aria-hidden', 'true'); document.body.appendChild(layer);
  for (let i = 0; i < HINTS; i++) { const e = document.createElement('div'); e.className = 'spot'; layer.appendChild(e); pool.push({ e, key: '' }); }
  sayEl = document.createElement('div'); sayEl.className = 'spot say'; sayEl.setAttribute('role', 'status'); layer.appendChild(sayEl);
}
// where a point in the world is on the screen (null: behind you or far off to the side)
function project(camera, p) {
  v.set(p.x, p.y, p.z).project(camera);
  if (v.z > 1 || v.z < -1 || Math.abs(v.x) > 1.25 || Math.abs(v.y) > 1.35) return null;
  return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight };
}
// put el just above screen point (x, y), kept inside the screen; the pointer still points at x
function put(el, x, y, gap) {
  const w = el.offsetWidth || 160, h = el.offsetHeight || 40, m = 8;
  const cx = Math.max(m + w / 2, Math.min(innerWidth - m - w / 2, x));
  const cy = Math.max(92 + h + gap, Math.min(navTop() - 10, y));
  el.style.left = cx.toFixed(1) + 'px'; el.style.top = cy.toFixed(1) + 'px';
  const off = Math.max(-w / 2 + 16, Math.min(w / 2 - 16, x - cx));
  el.style.setProperty('--px', off.toFixed(1) + 'px');
  return Math.abs(x - cx) < w / 2 && Math.abs(y - cy) < 60;   // is the pointer still honest?
}
// the action prompt: at the thing (pos: {x, y, z}), or back at the bottom centre
export function action(el, camera, pos) {
  setup();
  const s = pos && !small() && !el.classList.contains('corner') ? project(camera, pos) : null;
  if (!s) { if (el.classList.contains('at')) { el.classList.remove('at', 'nop'); el.style.left = el.style.top = ''; } return; }
  el.classList.add('at');
  el.classList.toggle('nop', !put(el, s.x, s.y, 13));
}
// hints by the things you can click: list of { key, text, x, y, z, range }
export function hints(camera, list, quiet, dt = 0) {
  setup();
  const c = camera.position, show = [];
  if (!quiet && !small()) for (const h of list) {
    if ((used[h.key] || 0) >= 2 || (seen[h.key] || 0) > SEEN_MAX) continue;   // you know this one by now (used twice, or read for a good while)
    const d = Math.hypot(h.x - c.x, h.y - c.y, h.z - c.z); if (d > (h.range || 4.5) || Math.abs(h.y - c.y) > 2.7) continue;
    const s = project(camera, h); if (!s || s.x < 30 || s.x > innerWidth - 30 || s.y < 40 || s.y > innerHeight - 20) continue;
    show.push({ h, s, d });
  }
  show.sort((a, b) => a.d - b.d);
  const keep = []; for (const k of show) { if (keep.length < HINTS && !keep.some(o => o.h.key === k.h.key || (Math.abs(o.s.x - k.s.x) < 200 && Math.abs(o.s.y - k.s.y) < 44))) keep.push(k); }
  for (const p of pool) { const i = keep.findIndex(o => o.h.key === p.key); p.hit = i >= 0 ? keep.splice(i, 1)[0] : null; }
  for (const p of pool) if (!p.hit) { if (keep.length) { p.hit = keep.shift(); p.key = p.hit.h.key; p.e.textContent = I18n.t(p.hit.h.text); } else p.key = ''; }
  for (const p of pool) { if (p.hit && sayT <= 0) { put(p.e, p.hit.s.x, p.hit.s.y, 10); p.e.classList.add('on'); seen[p.key] = (seen[p.key] || 0) + dt; } else p.e.classList.remove('on'); }
}
// what a click did, said where you clicked; kind: which hint it answers (after two clicks that hint stays away)
export function sayAt(text, x, y, kind) {
  setup(); if (kind) used[kind] = (used[kind] || 0) + 1;
  if (small() || !text) return;
  sayEl.textContent = I18n.t(text); put(sayEl, x, y - 6, 10); sayEl.classList.add('on'); sayT = Math.min(6, 2.2 + text.length * 0.035);
}
export function tick(dt) { if (sayT > 0) { sayT -= dt; if (sayT <= 0 && sayEl) sayEl.classList.remove('on'); } }
export function state() { return { say: sayEl && sayEl.classList.contains('on') ? sayEl.textContent : '', hints: pool.filter(p => p.e.classList.contains('on')).map(p => p.e.textContent) }; }
