// The floor plan (5 Dec): a map of the garden, the ground floor and upstairs in the remote. Tap a room to go there; a gold
// arrow shows where you are and which way you face. Rooms you have walked into are filled in, so you can see what is
// left to find ("You have found 9 of 18 places").
const KEY = 'stm-manor-found';
// [id, label, scene, jump name, x0, z0, x1, z1]: rectangles in the walkthrough's own metres (x across, z towards the garden)
const LEVELS = {
  garden: { name: 'Garden', box: [-86, -27, 38, 43], places: [
    ['manor', 'The manor', 'garden', 'Front steps', -14, -19.1, 14, 0.7],
    ['wingW', 'West side house', 'garden', 'The west side house', -29.3, -7, -16.9, 0],
    ['wingE', 'East side house', 'garden', 'The east side house', 16.9, -7, 29.3, 0],
    ['gardenL', 'Left garden', 'garden', 'Left garden', -26, 4, -5, 26],
    ['gardenR', 'Right garden', 'garden', 'Right garden', 5, 4, 24, 26],
    ['heli', 'Helipad and the Airspeeder-5', 'garden', 'The helipad', 24.8, 10.8, 37.2, 23.2],
    ['carport', 'The carport and the Santa Snowcrawler', 'garden', 'The carport', -31, 14.5, -23, 19.5],
    ['jet', 'The hangar and the Santa Falcon', 'garden', 'The Gulfstream', -83, -25, -49, 10],
    ['path', 'Path', 'garden', 'Main path', -2.5, 1, 2.5, 33],
    ['gate', 'Gate', 'garden', 'Garden gate', -6, 33, 6, 37],
    ['road', 'Road to the woods', 'garden', 'The road into the woods', -3, 37, 3, 43]] },
  ground: { name: 'Ground floor', box: [-19.5, -15, 19.5, 9.6], places: [
    ['hall', 'The hall', 'boutique', 'Entrance', -9.25, -10.05, 9.25, 5.8],
    ['dining', 'Dining room', 'boutique', 'The dining room', -18.5, -2.0, -9.5, 5.8],
    ['kitchen', 'Kitchen', 'boutique', 'The kitchen', -18.5, -11.4, -9.5, -2.2],
    ['salon', 'Christmas salon', 'boutique', 'The Christmas salon', 9.5, -2.0, 18.5, 5.8],
    ['library', 'Library', 'boutique', 'The library', 9.5, -11.4, 18.5, -2.2],
    ['cards', 'Christmas cards (the studio)', 'boutique', 'The studio', -8.9, -14.2, -1.45, -10.3],
    ['lift', 'Lift', 'boutique', 'The lift', -1.2, -12.2, 1.2, -10.3],
    ['stones', 'Stone room', 'boutique', 'The stone room', 3.25, -13.25, 6.13, -10.3],
    ['aqua', 'Aquarium (down the cellar stairs)', 'aquarium', 'The aquarium ball pit', -1, -1, -1, -1]] },
  upper: { name: 'Upstairs', box: [-19.5, -15, 19.5, 7], places: [
    ['balcony', 'The balcony', 'boutique', 'Balcony', -9.25, -12.0, 9.25, -6.2],
    ['galW', 'West gallery', 'boutique', 'West gallery', -10.69, -6.2, -7.85, 2.9],
    ['galE', 'East gallery', 'boutique', 'East gallery', 7.85, -6.2, 10.69, 2.9],
    ['westUpB', 'The white bedroom', 'boutique', 'The white bedroom', -18.5, -11.4, -10.9, -2.2],
    ['westUpF', 'The travel room', 'boutique', 'The travel room', -18.5, -2.0, -9.5, 5.8],
    ['eastUpB', 'The X-In room', 'boutique', 'The X-In room', 10.9, -11.4, 18.5, -2.2],
    ['eastUpF', 'The Think, Feel & Dream room', 'boutique', 'The Think, Feel & Dream room', 9.5, -2.0, 18.5, 5.8]] }
};
let found = new Set(); try { found = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) {}
const all = () => Object.values(LEVELS).flatMap(L => L.places);
function placeAt(scene, x, z, level) {
  if (scene === 'aquarium') return 'aqua';
  if (scene === 'giftroom') return 'lift';
  const L = scene === 'garden' ? LEVELS.garden : level ? LEVELS.upper : LEVELS.ground;
  // smaller rooms first, so the path wins over the garden it runs through
  const hit = L.places.filter(p => x > p[4] && x < p[6] && z > p[5] && z < p[7]).sort((a, b) => (a[6] - a[4]) * (a[7] - a[5]) - (b[6] - b[4]) * (b[7] - b[5]))[0];
  return hit ? hit[0] : null;
}
export function track(scene, x, z, level) { const id = placeAt(scene, x, z, level); if (id && !found.has(id)) { found.add(id); try { localStorage.setItem(KEY, JSON.stringify([...found])); } catch (e) {} } return id; }
// draws one level into the element; go(scene, jumpName) moves you there
// 5 Dec (evening): in the Santa Tree colours (navy and gold); no names written on the plan: hover a room (or tap it once on
// a phone) to see its name under the map, click (or tap again) to go there
export function draw(el, levelKey, here, go) {
  const L = LEVELS[levelKey], [bx0, bz0, bx1, bz1] = L.box, W = 340, H = Math.round(W * (bz1 - bz0) / (bx1 - bx0));
  const X = x => (x - bx0) / (bx1 - bx0) * W, Z = z => (z - bz0) / (bz1 - bz0) * H;
  const cur = here ? placeAt(here.scene, here.x, here.z, here.level) : null;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="${L.name}: choose a room to go there" class="pl-svg">`;
  s += '<defs><pattern id="st" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 2.5h5" stroke="rgba(227,183,91,.55)"/></pattern><radialGradient id="plGlow"><stop offset="0" stop-color="#f6dc9a" stop-opacity=".55"/><stop offset="1" stop-color="#f6dc9a" stop-opacity="0"/></radialGradient></defs>';
  if (levelKey === 'garden') s += `<circle cx="${X(0)}" cy="${Z(-6)}" r="${X(40.5) - X(0)}" fill="rgba(170,200,235,.07)" stroke="rgba(227,183,91,.25)"/>`;
  let num = 0; const nums = {};
  for (const p of L.places) nums[p[0]] = ++num;   // 5 Dec (night): every place has a number, and the key under the map names it
  for (const p of L.places) {
    const [id, label, , , x0, z0, x1, z1] = p; if (x0 === x1) continue;
    const f = found.has(id), on = id === cur;
    s += `<g class="pl-room${on ? ' here' : ''}${f ? ' found' : ''}" tabindex="0" role="button" data-id="${id}" data-name="${label}" aria-label="${label}${f ? '' : ' (not found yet)'}${on ? ', you are here' : ''}"><title>${label}</title>
      <rect x="${X(x0) + 1.5}" y="${Z(z0) + 1.5}" width="${X(x1) - X(x0) - 3}" height="${Z(z1) - Z(z0) - 3}" rx="5"/>
      <g class="pl-num" pointer-events="none"><circle cx="${(X(x0) + X(x1)) / 2}" cy="${(Z(z0) + Z(z1)) / 2}" r="7"/><text x="${(X(x0) + X(x1)) / 2}" y="${(Z(z0) + Z(z1)) / 2 + 3}">${nums[id]}</text></g></g>`;
  }
  if (levelKey === 'ground') {   // the stairs, and the cellar stairs down to the aquarium
    for (const sx of [-1, 1]) s += `<rect x="${X(sx * 6.4 - (sx > 0 ? 0 : 2.8))}" y="${Z(-6.2)}" width="${X(2.8) - X(0)}" height="${Z(-1.9) - Z(-6.2)}" fill="url(#st)" opacity=".8" pointer-events="none"/>`;
    const aq = L.places.find(p => p[0] === 'aqua');
    for (const sx of [-1, 1]) s += `<g class="pl-room pl-aqua${found.has('aqua') ? ' found' : ''}" tabindex="0" role="button" data-id="aqua" data-name="${aq[1]}" aria-label="${aq[1]}"><title>${aq[1]}</title><rect x="${X(sx * 7.9 - 0.8)}" y="${Z(-6.65)}" width="${X(1.6) - X(0)}" height="${Z(-3.1) - Z(-6.65)}" rx="3"/></g>`;
    s += `<g class="pl-num" pointer-events="none"><circle cx="${X(-7.9)}" cy="${Z(-4.9)}" r="7"/><text x="${X(-7.9)}" y="${Z(-4.9) + 3}">${nums.aqua}</text></g>`;
    s += `<text class="pl-word" x="${X(-4.8)}" y="${Z(-4.1)}">stairs</text><text class="pl-word" x="${X(4.8)}" y="${Z(-4.1)}">stairs</text>`;
    s += `<path d="M${X(0) - 6} ${Z(5.8) + 14} l6 -6 6 6" fill="none" stroke="rgba(227,183,91,.8)" stroke-width="1.6"/><text class="pl-word" x="${X(0)}" y="${Z(5.8) + 25}">entrance</text>`;
  }
  if (levelKey === 'upper') s += `<text class="pl-word" x="${X(0)}" y="${Z(-1)}">open to the hall below</text>`;
  if (levelKey === 'garden') s += `<text class="pl-word" x="${X(0)}" y="${Z(41.5)}">to the woods and the city</text>`;
  // you are here: a gold arrow pointing the way you face
  if (here && (here.scene === 'garden') === (levelKey === 'garden') && here.scene !== 'aquarium' && here.scene !== 'giftroom' && (levelKey === 'garden' || (here.level ? 'upper' : 'ground') === levelKey)) {
    const deg = here.yaw * -180 / Math.PI;
    s += `<g class="pl-me" transform="translate(${X(here.x)} ${Z(here.z)}) rotate(${deg})"><circle r="11" fill="url(#plGlow)"/><path d="M0 -8 L5 5 L0 2 L-5 5Z" fill="#f6dc9a" stroke="#0b1226" stroke-width="1"/></g>`;
  }
  s += '</svg><div class="pl-tip" aria-live="polite"></div>';
  s += `<ol class="pl-key" aria-label="Key">${L.places.map(p => `<li><button type="button" data-id="${p[0]}" class="${p[0] === cur ? 'here' : found.has(p[0]) ? 'found' : ''}"><b>${nums[p[0]]}</b>${p[1].replace(/ \(.*\)$/, '')}</button></li>`).join('')}</ol>`;
  s += '<p class="pl-help">Gold = you are here · filled = visited · dashed = not found yet · click a room or a name to go there</p>';
  if (!document.getElementById('plCss')) { const st = document.createElement('style'); st.id = 'plCss'; st.textContent = `
.pl-map svg{width:100%;height:auto;display:block;background:radial-gradient(ellipse at 50% 30%,#14213f,#0a1226 75%)!important;border:1px solid rgba(227,183,91,.35)!important;border-radius:14px!important}
.pl-room{cursor:pointer;outline:none}.pl-room rect{fill:rgba(255,255,255,.03);stroke:rgba(227,183,91,.38);stroke-width:1;stroke-dasharray:4 3;transition:fill .15s}
.pl-room.found rect{fill:rgba(227,183,91,.16);stroke:rgba(227,183,91,.6);stroke-dasharray:none}
.pl-room.here rect{fill:rgba(246,220,154,.42);stroke:#f6dc9a;stroke-width:2;stroke-dasharray:none}
.pl-room:hover rect,.pl-room:focus-visible rect,.pl-room.tip rect{fill:rgba(246,220,154,.32);stroke:#f6dc9a;stroke-dasharray:none}
.pl-aqua rect{stroke:rgba(140,200,230,.7)}.pl-aqua.found rect{fill:rgba(140,200,230,.25)}
.pl-dot{fill:#f6dc9a}
.pl-tip{min-height:18px;margin-top:4px;text-align:center;font:600 12px Georgia,serif;color:#f6dc9a}
.pl-map svg{max-width:270px;margin:0 auto}
.pl-num circle{fill:#0b1226;stroke:rgba(227,183,91,.75);stroke-width:1}#remote .pl-num text,.pl-num text{font:700 8.5px system-ui,sans-serif;fill:#f6dc9a;text-anchor:middle}
.pl-room.here .pl-num circle{fill:#f6dc9a}#remote .pl-room.here .pl-num text,.pl-room.here .pl-num text{fill:#0b1226}
#remote .pl-word,.pl-word{font:italic 8px Georgia,serif;fill:rgba(227,183,91,.75);text-anchor:middle;pointer-events:none}
.pl-key{list-style:none;margin:4px 0 0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:1px 8px}
.pl-key button,#remote .pl-key button{all:unset;min-height:0!important;border:0!important;background:transparent!important;box-shadow:none!important;box-sizing:border-box;width:100%;display:flex;gap:6px;align-items:center;padding:3px 4px;border-radius:6px;font:12px/1.25 system-ui,sans-serif;color:rgba(243,230,196,.75);cursor:pointer}
.pl-key button b{flex:none;width:17px;height:17px;border-radius:50%;display:grid;place-items:center;font-size:10px;border:1px solid rgba(227,183,91,.6);color:#f6dc9a}
.pl-key button.found{color:#f3e6c4}.pl-key button.here{color:#f6dc9a;font-weight:700}.pl-key button.here b{background:#f6dc9a;color:#0b1226}
.pl-key button:hover,.pl-key button:focus-visible,#remote .pl-key button:hover{background:rgba(246,220,154,.12)!important;color:#f6dc9a}
.pl-help{margin:5px 0 0;font:11px/1.3 system-ui,sans-serif;color:rgba(243,230,196,.55);text-align:center}`; document.head.appendChild(st); }
  el.innerHTML = s; el._st = { levelKey, cur, n: found.size, X, Z };
  const tip = el.querySelector('.pl-tip'), touch = matchMedia('(hover: none)').matches;
  const show = g => { el.querySelectorAll('.pl-room.tip').forEach(x => x.classList.remove('tip')); if (g) { g.classList.add('tip'); tip.textContent = g.dataset.name + (g.classList.contains('found') || g.classList.contains('here') ? '' : ' · not found yet'); } else tip.textContent = ''; };
  el.querySelectorAll('.pl-key button').forEach(b => { const p = all().find(q => q[0] === b.dataset.id); const g = el.querySelector(`.pl-room[data-id="${b.dataset.id}"]`);
    b.addEventListener('click', () => go(p[2], p[3])); b.addEventListener('pointerenter', () => g && show(g)); b.addEventListener('pointerleave', () => { if (!touch) show(null); }); });
  el.querySelectorAll('.pl-room').forEach(g => {
    const p = all().find(q => q[0] === g.dataset.id); const act = () => go(p[2], p[3]);
    g.addEventListener('pointerenter', () => show(g)); g.addEventListener('pointerleave', () => { if (!touch) show(null); });
    g.addEventListener('focus', () => show(g));
    g.addEventListener('click', () => { if (touch && !g.classList.contains('tip')) { show(g); return; } act(); });   // on a phone: first tap names it, second goes
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
  });
}
// cheap update while the map is open: move the arrow; redraw only when the room or the found rooms change
export function update(el, levelKey, here, go) {
  const st = el._st, cur = here ? placeAt(here.scene, here.x, here.z, here.level) : null;
  if (!st || st.levelKey !== levelKey || st.cur !== cur || st.n !== found.size) return draw(el, levelKey, here, go);
  const me = el.querySelector('.pl-me'); if (me) me.setAttribute('transform', `translate(${st.X(here.x)} ${st.Z(here.z)}) rotate(${here.yaw * -180 / Math.PI})`);
}
export function counts() { const ids = all().map(p => p[0]); return { found: ids.filter(i => found.has(i)).length, total: ids.length }; }
export function levelFor(here) { return !here || here.scene === 'garden' ? 'garden' : here.level ? 'upper' : 'ground'; }
export const LEVEL_KEYS = Object.keys(LEVELS).map(k => ({ key: k, name: LEVELS[k].name }));
