// Comfort settings (5 Dec): picture quality (with a low setting for older phones), how fast dragging turns the view, and an
// on-screen joystick for walking on phones and tablets. "Auto" quality picks a level from the device and steps down by
// itself if the walkthrough runs slowly, so it stays smooth for everyone.
const KEY = 'stm-manor-comfort';
export const QUALITY = [{ key: 'auto', name: 'Automatic (standard)' }, { key: 'high', name: 'High' }, { key: 'balanced', name: 'Balanced' }, { key: 'low', name: 'Low, for older phones' }];
export const LOOK = [{ key: 'slow', name: 'Slow' }, { key: 'normal', name: 'Normal (standard)' }, { key: 'fast', name: 'Fast' }];
export const STICK = [{ key: 'auto', name: 'On touch screens (standard)' }, { key: 'on', name: 'Always' }, { key: 'off', name: 'Never' }];
let opt = { quality: 'auto', look: 'normal', stick: 'auto' }; try { Object.assign(opt, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
export const touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
const weak = touch && ((navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4);
const lowMem = (() => { try { return !!sessionStorage.getItem('stm-manor-lowmem'); } catch (e) { return false; } })();   // 8 Dec: the picture was lost once on this visit
let autoLevel = weak || lowMem ? 'low' : touch ? 'balanced' : 'high', applyQ = () => {}, notify = () => {};
export const joy = { x: 0, y: 0 };
export function get() { return { ...opt }; }
export function level() { return opt.quality === 'auto' ? autoLevel : opt.quality; }
export function lookK() { return opt.look === 'slow' ? 0.6 : opt.look === 'fast' ? 1.6 : 1; }
export function set(k, v) { opt[k] = v; try { localStorage.setItem(KEY, JSON.stringify(opt)); } catch (e) {} if (k === 'quality') applyQ(level()); if (k === 'stick') showStick(); }
export function setup({ apply, say }) { applyQ = apply; notify = say || notify; applyQ(level()); buildStick(); }
// the frame-rate watch: in automatic mode, step down when it stays below ~24 frames a second
let acc = 0, frames = 0, grace = 6;
export function tick(dt) {
  if (opt.quality !== 'auto') return;
  if (dt > 0.5) { acc = 0; frames = 0; grace = Math.max(grace, 4); return; }   // 8 Dec: back from another app or a long pause – not a slow phone
  acc += dt; frames++; if (acc < 4) return;
  const fps = frames / acc; acc = 0; frames = 0;
  if (grace > 0) { grace -= 4; return; }
  if (fps < 24 && autoLevel !== 'low') { autoLevel = autoLevel === 'high' ? 'balanced' : 'low'; applyQ(autoLevel); notify('The picture was made a little simpler so it runs smoothly'); grace = 8; }
}
// ---- the joystick: press inside the ring and push the way you want to walk
let el = null, knob = null;
function buildStick() {
  el = document.createElement('div'); el.id = 'stick'; el.setAttribute('role', 'application'); el.setAttribute('aria-label', 'Walk: push up to walk, down to back up, sideways to turn');
  el.innerHTML = '<div class="ring"><svg viewBox="0 0 104 104" aria-hidden="true"><path d="M52 7l6 9H46zM52 97l6-9H46zM7 52l9-6v12zM97 52l-9-6v12z"/></svg></div><div class="knob"></div>';   /* 8 Dec: small black arrows: up, down, left, right */ document.body.appendChild(el); knob = el.querySelector('.knob');
  const css = document.createElement('style');
  css.textContent = `#stick{position:fixed;left:16px;bottom:calc(var(--navh,72px) + 22px);width:104px;height:104px;z-index:3;touch-action:none;user-select:none;-webkit-user-select:none}
#stick[hidden]{display:none}#stick .ring{position:absolute;inset:0;border-radius:50%;background:rgba(238,229,215,.28);border:2px solid rgba(238,229,215,.7);box-shadow:0 4px 18px #0006;backdrop-filter:blur(3px)}
#stick .knob{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(243,231,216,.95);border:1px solid #a79c8e;box-shadow:0 3px 10px #0007;transition:transform .12s}
#stick.on .knob{transition:none}
#stick .ring svg{position:absolute;inset:0;width:100%;height:100%;fill:#15110d;opacity:.82;pointer-events:none}
body.touchui .walk{display:none}
body.touchui nav.panel button,body.touchui nav.panel select{min-height:48px}`;
  document.head.appendChild(css);
  let id = null, cx = 0, cy = 0;
  const move = e => { const R = 38; let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy); if (d > R) { dx *= R / d; dy *= R / d; }
    knob.style.transform = `translate(${dx}px,${dy}px)`; const k = Math.min(1, d / R); const dead = k < 0.15 ? 0 : (k - 0.15) / 0.85;
    joy.x = d ? dx / Math.max(d, 1e-6) * dead : 0; joy.y = d ? dy / Math.max(d, 1e-6) * dead : 0; };
  el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); id = e.pointerId; el.setPointerCapture(id); const r = el.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; el.classList.add('on'); move(e); });
  el.addEventListener('pointermove', e => { if (e.pointerId === id) move(e); });
  const end = e => { if (e.pointerId !== id) return; id = null; joy.x = joy.y = 0; knob.style.transform = ''; el.classList.remove('on'); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => el.addEventListener(t, end));
  showStick();
  const nav = document.querySelector('nav.panel'); const fit = () => document.documentElement.style.setProperty('--navh', (nav ? nav.getBoundingClientRect().height + (innerWidth <= 650 ? 46 : 34) : 92) + 'px');
  addEventListener('resize', fit); setTimeout(fit, 50); setTimeout(fit, 1500);
}
function showStick() { if (!el) return; const on = opt.stick === 'on' || (opt.stick === 'auto' && touch); el.hidden = !on; document.body.classList.toggle('touchui', on); joy.x = joy.y = 0; }
export function hideStick(h) { if (el) el.style.visibility = h ? 'hidden' : ''; }
