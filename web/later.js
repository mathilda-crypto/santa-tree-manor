// 7 Dec (night): things nobody can see from the garden gate (the spa, the hay in the stable, the Wood of Fear's flowers, the
// kitten) wait until the first picture is on screen and the browser has a quiet moment, so the visible garden loads first.
// Use: Later.ready().then(() => fetch(...)). app.js calls release() just after the loading screen goes.
const queue = []; let open = false;
const idle = f => (window.requestIdleCallback ? requestIdleCallback(() => f(), { timeout: 3000 }) : setTimeout(f, 60));
export function ready() { return new Promise(r => (open ? idle(r) : queue.push(r))); }
export function release() {
  if (open) return; open = true; try { window.dispatchEvent(new Event('stm-later')); } catch (e) {}   // 9 Dec: index.html then loads the decoration scripts
  queue.splice(0).forEach((r, i) => setTimeout(() => idle(r), 350 * i));   // one after another, not all at once
}
setTimeout(release, 20000);   // in case the first picture never comes (a background tab): start anyway
