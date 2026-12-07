// Music (5 Dec): songs 1–3 from The Santa Tree, each a seamless loop.
// The garden plays "Kitchen Nocturne", the hall and its rooms "Snowlight Waltz", Santa's gift room "The Quiet Room".
// The Christmas salon and the library (7 Dec): "Silent Night" in a calm, up-to-date arrangement made here.
// Down in the aquarium: "Disco Sleigh", an 80s disco Jingle Bells (6 Dec; it was the waltz, as if under water). Songs cross-fade when you move between places.
// Browsers only allow sound after the visitor has clicked or pressed a key, so it starts then. On / off and volume
// are in the remote control and remembered on this device.
const TRACKS = {
  nocturne: { f: 'st/music/music-nocturne.mp4', len: 45.714, n: 'Kitchen Nocturne' },
  waltz: { f: 'st/music/music-waltz.mp4', len: 55.385, n: 'Snowlight Waltz' },
  quiet: { f: 'st/music/music-giftroom.mp4', len: 60.952, n: 'The Quiet Room' },
  disco: { f: 'st/music/music-disco.mp4', len: 64.0, n: 'Disco Sleigh' },   // 6 Dec: an 80s disco Jingle Bells for the aquarium
  ride: { f: 'st/music/music-ride.mp4', len: 60.0, n: 'Santa’s Valkyrie 1984 · the ride' },
  zen: { f: 'st/music/music-zenspa.mp4', len: 68.571, n: 'Bamboo Water (a soft spa melody)' },   // 7 Dec: the X-In room, Clean White and Cosy Yellow
  action: { f: 'st/music/music-action.mp4', len: 60.0, n: 'Rooftop Chase (action)' },   // 7 Dec: the X-In room's other lights
  closet: { f: 'st/music/music-closet.mp4', len: 56.471, n: 'Sleep Closet Party (90s eurodance)' },   // 7 Dec: while the Sleep Closet's glass door is open (scripts/music/eurodance.py)
  silent: { f: 'st/music/music-silentnight.mp4', len: 75.6, n: 'Silent Night (a calm new version)' }   // 7 Dec: Gruber's 1818 carol (public domain), newly arranged: e-piano, pad, music box, flute, a soft brushed beat   // 6 Dec: a happy disco tune (original) for the snowmobile
};
const FOR = { garden: 'nocturne', boutique: 'waltz', salon: 'silent', xinzen: 'zen', xinaction: 'action', giftroom: 'quiet', aquarium: 'disco', sled: 'ride', jet: null, fear: null };   // 7 Dec: the Wood of Fear has its own sound (fearwood.js)   // 6 Dec (evening): no garden music in the jet, only its engines
const KEY = 'stm-manor-music';
let over = null;   /* 7 Dec: a song that takes over wherever you are (the Sleep Closet's party), null = the place's own */
let ctx = null, master = null, filter = null, cur = null, want = 'garden', buffers = {}, prefs = { on: true, vol: 0.55, silent: true };
try { prefs = Object.assign(prefs, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
if (prefs.silent === false) FOR.salon = null;   // 7 Dec: Silent Night can be turned off at the piano (the salon and library are then quiet)
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {} };

async function buffer(k) {
  if (!buffers[k]) buffers[k] = fetch(TRACKS[k].f).then(r => r.arrayBuffer()).then(a => new Promise((res, rej) => ctx.decodeAudioData(a, res, rej)));
  return buffers[k];
}
function start() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC();
  filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 20000;
  master = ctx.createGain(); master.gain.value = prefs.on ? prefs.vol : 0;
  filter.connect(master); master.connect(ctx.destination);
  play(want, true);
}
async function play(scene, now) {
  want = scene; if (!ctx) return;
  const k = over || (scene in FOR && FOR[scene] === null ? 'none' : FOR[scene] || 'waltz');
  if (k === 'none') { if (cur && cur.g) { const o = cur; o.g.gain.setTargetAtTime(0, ctx.currentTime, 0.6); setTimeout(() => { try { o.src.stop(); } catch (e) {} }, 4000); } cur = { k }; return; }
  filter.frequency.setTargetAtTime(20000, ctx.currentTime, 0.4);   // 6 Dec: the aquarium has its own disco loop now, played clear (it was the waltz, muffled as under water)
  if (cur && cur.k === k) return;
  const old = cur; cur = { k };
  const buf = await buffer(k); if (cur.k !== k) return;
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.loopStart = 0; src.loopEnd = Math.min(buf.duration, TRACKS[k].len);
  const g = ctx.createGain(); g.gain.value = 0; src.connect(g); g.connect(filter); src.start();
  g.gain.setTargetAtTime(1, ctx.currentTime, now ? 0.3 : 0.8);
  cur.src = src; cur.g = g;
  if (old && old.g) { old.g.gain.setTargetAtTime(0, ctx.currentTime, 0.6); const s = old.src; setTimeout(() => { try { s.stop(); } catch (e) {} }, 4000); }
}
export function scene(name) { play(name); }
export function nowPlaying() { if (over) return TRACKS[over].n; return FOR[want] === null ? '–' : TRACKS[FOR[want] || 'waltz'].n; }
export function override(k) { over = k && TRACKS[k] ? k : null; if (ctx) play(want, true); else start(); }   // 7 Dec
export function isOn() { return prefs.on; }
export function silentOn() { return prefs.silent !== false; }
export function setSilent(on) { prefs.silent = !!on; save(); FOR.salon = on ? 'silent' : null; if (ctx) play(want, true); else start(); }   // 7 Dec: the switch on the piano
export function volume() { return prefs.vol; }
export function setOn(on) { prefs.on = on; save(); start(); if (master) master.gain.setTargetAtTime(on ? prefs.vol : 0, ctx.currentTime, 0.2); }
export function setVolume(v) { prefs.vol = v; save(); if (master && prefs.on) master.gain.setTargetAtTime(v, ctx.currentTime, 0.1); }
// 5 Dec (night): sound effects (the Porsche starting) go through the same volume and on/off; the music dips while they play
export function sfx(dur = 3) {
  start(); if (!ctx || !prefs.on) return null;
  if (cur && cur.g) { const t = ctx.currentTime; cur.g.gain.setTargetAtTime(0.3, t, 0.15); cur.g.gain.setTargetAtTime(1, t + dur, 0.8); }
  const out = ctx.createGain(); out.gain.value = 0.55; out.connect(master); return { ctx, out };
}
// a lasting sound (the Porsche driving): through the same volume and on/off, without dipping the music
export function bus() { start(); if (!ctx) return null; const out = ctx.createGain(); out.gain.value = 0.5; out.connect(master); return { ctx, out }; }
// the first click or key press starts the sound (browsers require it)
const kick = () => { start(); removeEventListener('pointerdown', kick); removeEventListener('keydown', kick); };
addEventListener('pointerdown', kick); addEventListener('keydown', kick);
