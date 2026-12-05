// Day and night, snow and weather in the garden (5 Dec). Standard: the garden goes slowly from dusk to night and back again,
// the stars come out as the sky darkens, and the windows of the house glow brighter after dark. It snows some of the time:
// the snow comes and goes on its own. Both can be fixed in the remote: always dusk or always night; clear, light snow,
// snowing or a snowstorm.
import * as THREE from 'three';
const KEY = 'stm-manor-weather';
export const TIMES = [{ key: 'cycle', name: 'Dusk to night (standard)' }, { key: 'dusk', name: 'Always dusk' }, { key: 'night', name: 'Always night' }];
export const WEATHERS = [{ key: 'auto', name: 'Snows sometimes (standard)' }, { key: 'clear', name: 'Clear and starry' }, { key: 'light', name: 'Light snow' }, { key: 'snow', name: 'Snowing' }, { key: 'heavy', name: 'Snowstorm' }];
const AMOUNT = { clear: 0, light: 0.3, snow: 0.75, heavy: 1 };
let opt = { time: 'cycle', weather: 'auto' }; try { Object.assign(opt, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
let density = 1, R = null, clock = 30, t = 0, snowNow = 0.75, snowTarget = 0.75, nextChange = 70;
const C = (h) => new THREE.Color(h);
const DUSK = { top: C(0x1d2c5e), mid: C(0x5d5b8f), hor: C(0xe39a7c), fog: C(0x5e6488), hemi: 1.35, moon: 0.55, win: 0.62 };
const NIGHT = { top: C(0x05091a), mid: C(0x0a1230), hor: C(0x1a2a52), fog: C(0x0b1226), hemi: 0.9, moon: 0.9, win: 1.3 };
export function setDensity(k) { density = k; }
export function get() { return { ...opt }; }
export function set(k, v) { opt[k] = v; try { localStorage.setItem(KEY, JSON.stringify(opt)); } catch (e) {} if (k === 'weather' && v !== 'auto') snowTarget = AMOUNT[v]; }
export function timeLabel() { return t < 0.15 ? 'dusk' : t > 0.85 ? 'night' : 'evening'; }
export function setup(refs) {
  R = refs;
  R.sky.material = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, hor: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 hor; varying vec3 vp; void main(){ float h = clamp(vp.y, 0.0, 1.0); vec3 c = mix(hor, mid, smoothstep(0.0, 0.2, h)); c = mix(c, top, smoothstep(0.18, 0.75, h)); gl_FragColor = vec4(c, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  R.stars.material.transparent = true;
  R.winBase = R.windowMats.map(m => m.color.clone());
  if (opt.weather !== 'auto') snowTarget = snowNow = AMOUNT[opt.weather];
  apply();
}
function apply() {
  const k = t * t * (3 - 2 * t), L = (a, b) => a.clone().lerp(b, k), n = (a, b) => a + (b - a) * k;
  const u = R.sky.material.uniforms; u.top.value.copy(L(DUSK.top, NIGHT.top)); u.mid.value.copy(L(DUSK.mid, NIGHT.mid)); u.hor.value.copy(L(DUSK.hor, NIGHT.hor));
  const snowFog = snowNow * 0.014;
  R.garden.fog.color.copy(L(DUSK.fog, NIGHT.fog)).lerp(new THREE.Color(0x8890a8), snowNow * 0.25 * (1 - k * 0.7));
  R.garden.fog.density = 0.016 + snowFog;
  R.hemi.intensity = n(DUSK.hemi, NIGHT.hemi); R.moon.intensity = n(DUSK.moon, NIGHT.moon);
  R.stars.material.opacity = Math.max(0, k * 1.2 - 0.2) * (1 - snowNow * 0.8);
  R.moonDisc.material.opacity = 0.35 + 0.65 * k;
  R.windowMats.forEach((m, i) => m.color.copy(R.winBase[i]).multiplyScalar(n(DUSK.win, NIGHT.win)));
  const count = Math.round(R.SNOW * snowNow * density); R.snowGeo.setDrawRange(0, count); R.snow.visible = count > 0;
  R.snow.material.size = 0.1 + snowNow * 0.05;
}
export function tick(dt) {
  if (!R) return;
  clock += dt;
  const P = 480, p = clock % P;   // 30 s dusk, 3 min into night, 3.5 min of night, 1 min back to dusk
  const cyc = p < 30 ? 0 : p < 210 ? (p - 30) / 180 : p < 420 ? 1 : 1 - (p - 420) / 60;
  const want = opt.time === 'dusk' ? 0 : opt.time === 'night' ? 1 : cyc;
  t += (want - t) * Math.min(1, dt * (opt.time === 'cycle' ? 4 : 1.5));
  if (opt.weather === 'auto' && clock > nextChange) {   // the snow comes and goes
    const r = Math.random(); snowTarget = r < 0.3 ? 0 : r < 0.55 ? 0.3 : r < 0.9 ? 0.75 : 1; nextChange = clock + 60 + Math.random() * 90;
  }
  snowNow += (snowTarget - snowNow) * Math.min(1, dt * 0.6);
  apply();
}
