// Santa's mailbox (6 Dec): Mathilda's red enamel garden mailbox with "Santa" painted on the front, improved in Blender
// (3D Manor House/mailbox3d/mailbox.blend: smooth-shaded enamel and snow, a little brass flag on the side). It stands by
// the path just inside the gate, on the right, so you see it from the first view. Walk up to it and a letter to Santa
// floats down from above, tips over and slides in through the slot; the flag pops up and a flyer glides by.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
import * as Music from './music.js';
import { showFlyer } from './jet.js';

export const AT = { x: 2.3, z: 30, ry: -1.07, s: 1 };   // 11 Dec: in the place of the lantern pair at z 30   // 6 Dec: in the line of lanterns on the right of the path, between two of them, turned to the path and the gate   // right of the path, in front of the lantern, turned a little towards the gate
const DROP = 1.6, CLIP = 3.4, FLAG = 0.5;   // seconds: the letter floats down, slides in, the flag goes up
const BELIEVE = {   // Ipsos Holiday Season Poll, December 2022 (US adults); five-year-olds: Woolley et al., Journal of Cognition and Development 2011
  en: ['1 in 5 adults', 'still say they believe in Santa Claus.', 'And 83% of five-year-olds say Santa is real.'],
  sv: ['1 av 5 vuxna', 'säger att de fortfarande tror på jultomten.', 'Och 83 % av femåringarna säger att tomten finns på riktigt.'],
  de: ['1 von 5 Erwachsenen', 'sagt, dass er noch an den Weihnachtsmann glaubt.', 'Und 83 % der Fünfjährigen sagen, dass es den Weihnachtsmann wirklich gibt.'],
  fi: ['Joka viides aikuinen', 'sanoo uskovansa yhä joulupukkiin.', 'Ja 83 % viisivuotiaista sanoo, että joulupukki on totta.'],
  nb: ['1 av 5 voksne', 'sier at de fortsatt tror på julenissen.', 'Og 83 % av femåringene sier at julenissen finnes på ekte.'],
  da: ['1 ud af 5 voksne', 'siger, at de stadig tror på julemanden.', 'Og 83 % af femårige siger, at julemanden findes i virkeligheden.'],
  es: ['1 de cada 5 adultos', 'dice que todavía cree en Papá Noel.', 'Y el 83 % de los niños de cinco años dice que Papá Noel es real.'],
  pt: ['1 em cada 5 adultos', 'diz que ainda acredita no Pai Natal.', 'E 83% das crianças de cinco anos dizem que o Pai Natal é real.']
};
let M = null;

// 11 Dec: the mailbox is black now: its painted front keeps the cream "Santa", the red behind it turns to black enamel
function blacken(mat) {
  const tex = mat.map, im = tex && tex.image; if (!im || !im.width) return;
  const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), a = d.data;
  for (let i = 0; i < a.length; i += 4) { const r = a[i], g = a[i + 1], b = a[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0;
    if (r > g && r > b && sat > 0.2) { const k = Math.min(1, (sat - 0.2) / 0.25), v = (0.3 * r + 0.59 * g + 0.11 * b) * 0.22; a[i] = r + (v - r) * k; a[i + 1] = g + (v - g) * k; a[i + 2] = b + (v - b) * k; } }
  x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c); t.flipY = tex.flipY; t.colorSpace = tex.colorSpace; t.wrapS = tex.wrapS; t.wrapT = tex.wrapT; t.channel = tex.channel; t.anisotropy = tex.anisotropy;
  mat.map = t; mat.color.setHex(0xffffff); mat.needsUpdate = true;
}
export function build(scene, opts = {}) {
  const g = new THREE.Group(); g.name = 'SantaMailbox'; g.position.set(AT.x, 0, AT.z); g.rotation.y = AT.ry; g.scale.setScalar(AT.s); scene.add(g);
  if (opts.collide) opts.collide(AT.x, AT.z, 0.3);
  M = { g, model: null, letter: null, flag: null, q0: null, mixer: null, act: null, t: 0, t0: -99, last: -1e9, flyerAt: -1e9, away: true, say: opts.say || (() => {}) };
  fetch('st/garden/Santa_Mailbox.json').then(r => r.json()).then(j => { const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(u8.buffer, '', gl => {
      const m = gl.scene; g.add(m); M.model = m;
      m.traverse(o => { if (!o.isMesh) return; o.castShadow = true; const n = o.material && o.material.name || '';
        if (/Snow/.test(n)) o.material.emissive = new THREE.Color(0x3a4252);
        else if (/Enamel|Trim|Painted/.test(n)) { o.material.emissive = new THREE.Color(0x1a0303); if (/Painted/.test(n)) { blacken(o.material); o.material.emissiveMap = o.material.map; o.material.emissive = new THREE.Color(0x2a2a2a); }
          else { o.material.color.setHex(/Trim/.test(n) ? 0x0b0b0b : 0x161616); o.material.emissive = new THREE.Color(0x050505); } }   /* 11 Dec: black enamel now (Mathilda) */
        else if (/paper|Santa, Up|Fold/.test(n)) { o.material.emissiveMap = o.material.map || null; o.material.emissive = new THREE.Color(o.material.map ? 0x555555 : 0x3a3020); } });
      M.letter = m.getObjectByName('Letter_to_Santa') || m.getObjectByName('Letter to Santa'); M.flag = m.getObjectByName('Flag');
      if (M.flag) M.q0 = M.flag.quaternion.clone();
      M.mixer = new THREE.AnimationMixer(m);
      if (gl.animations[0]) { M.act = M.mixer.clipAction(gl.animations[0]); M.act.setLoop(THREE.LoopOnce, 1); M.act.clampWhenFinished = true; M.act.timeScale = gl.animations[0].duration / CLIP; }
      M.letter.visible = false;
    });
  }).catch(e => console.warn('mailbox', e));
}
export function showFact() { showFlyer(BELIEVE, 'santa', 'letter'); }
export function near(x, z) { return M && M.model && Math.hypot(x - AT.x, z - AT.z) < 2.6; }
export function hits(ray) { return M && M.model ? ray.intersectObject(M.model, true)[0] : null; }
// post a letter: it floats down from above, then the clip from Blender tips it over and slides it in through the slot
export function post() {
  if (!M || !M.model || !M.act) return;
  if (M.t - M.t0 < DROP + CLIP + FLAG + 1) return;
  M.t0 = M.t; M.letter.visible = true; M.act.reset(); M.act.play(); M.act.paused = true; M.mixer.update(0);
  M.home = M.letter.position.clone(); swish();
  /* 7 Dec: the flyer opens from its bulb beside the mailbox now, not by itself */
}
export function update(dt, player) {
  if (!M || !M.model) return;
  M.t += dt;
  // walk up to it and a letter comes (once each visit)
  if (player) { const d = Math.hypot(player.x - AT.x, player.z - AT.z);
    if (d < 2.4 && M.away) { M.away = false; post(); }
    else if (d > 5) M.away = true; }
  const age = M.t - M.t0;
  if (M.flyerDue && age > DROP + CLIP) { M.flyerDue = false; showFlyer(BELIEVE, 'santa', 'letter'); }
  if (age < DROP) {   // drifting down like a leaf, swaying
    const u = age / DROP, e = 1 - (1 - u) ** 3;
    M.letter.position.set(M.home.x + Math.sin(u * Math.PI * 2.5) * 0.18 * (1 - u), M.home.y + 1.5 * (1 - e), M.home.z + Math.sin(u * Math.PI * 1.5) * 0.06 * (1 - u));
    M.letter.rotation.z += Math.cos(u * Math.PI * 2.5) * dt * 0.8 * (1 - u);
  } else if (age < DROP + CLIP + 0.2) {
    if (M.act.paused) { M.act.paused = false; clunk(DROP + CLIP - age - 0.35); }
    M.mixer.update(dt);
  } else if (M.letter.visible) M.letter.visible = false;
  if (M.flag) {   // up when the letter is in, slowly down again later
    const up = age > DROP + CLIP - 0.2 && age < DROP + CLIP + 12 ? 1 : 0;
    M.flagK = (M.flagK || 0) + (up - (M.flagK || 0)) * Math.min(1, dt * (up ? 7 : 1.5));
    M.flag.quaternion.copy(M.q0).slerp(new THREE.Quaternion(), M.flagK);
  }
}
// a paper swish as it floats down, and the clap of the flap when it goes in: made in the browser
function noise(ctx, s) { const b = ctx.createBuffer(1, ctx.sampleRate * s, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const n = ctx.createBufferSource(); n.buffer = b; return n; }
function swish() {
  const S = Music.sfx(1.6); if (!S) return; const { ctx, out } = S, t = ctx.currentTime;
  const n = noise(ctx, 1.6), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(2600, t); f.frequency.linearRampToValueAtTime(1500, t + 1.5);
  const gn = ctx.createGain(); gn.gain.setValueAtTime(0, t); for (let i = 0; i < 6; i++) { gn.gain.linearRampToValueAtTime(0.05, t + i * 0.26 + 0.1); gn.gain.linearRampToValueAtTime(0.012, t + i * 0.26 + 0.24); } gn.gain.linearRampToValueAtTime(0, t + 1.6);
  n.connect(f); f.connect(gn); gn.connect(out); n.start(t); n.stop(t + 1.6);
}
function clunk(after) {
  setTimeout(() => { const S = Music.sfx(0.8); if (!S) return; const { ctx, out } = S, t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(320, t); o.frequency.exponentialRampToValueAtTime(110, t + 0.18);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.4);
    const n = noise(ctx, 0.12), hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500; const ng = ctx.createGain(); ng.gain.setValueAtTime(0.12, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    n.connect(hp); hp.connect(ng); ng.connect(out); n.start(t); n.stop(t + 0.12); }, Math.max(0, after) * 1000);
}
export function state() { return M && { ready: !!M.model, age: +(M.t - M.t0).toFixed(2), letter: !!(M.letter && M.letter.visible), flag: +(M.flagK || 0).toFixed(2) }; }
