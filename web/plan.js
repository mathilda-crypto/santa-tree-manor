// The floor plan (5 Dec): a map of the garden, the ground floor and upstairs in the remote. Tap a room to go there; a gold
// arrow shows where you are and which way you face. Rooms you have walked into are filled in, so you can see what is
// left to find ("You have found 9 of 18 places").
const KEY = 'stm-manor-found';
// [id, label, scene, jump name, x0, z0, x1, z1]: rectangles in the walkthrough's own metres (x across, z towards the garden)
const LEVELS = {
  garden: { name: 'Garden', box: [-31, -20.5, 31, 43], places: [
    ['manor', 'The manor', 'garden', 'Front steps', -14, -19.1, 14, 0.7],
    ['wingW', 'West side house', 'garden', 'The west side house', -29.3, -7, -16.9, 0],
    ['wingE', 'East side house', 'garden', 'The east side house', 16.9, -7, 29.3, 0],
    ['gardenL', 'Left garden', 'garden', 'Left garden', -26, 4, -5, 26],
    ['gardenR', 'Right garden', 'garden', 'Right garden', 5, 4, 24, 26],
    ['heli', 'Helipad', 'garden', 'The helipad', 24.8, 10.8, 37.2, 23.2],
    ['path', 'Path', 'garden', 'Main path', -2.5, 1, 2.5, 33],
    ['gate', 'Gate', 'garden', 'Garden gate', -6, 33, 6, 37],
    ['road', 'Road to the woods', 'garden', 'The road into the woods', -3, 37, 3, 43]] },
  ground: { name: 'Ground floor', box: [-19.5, -15, 19.5, 8.2], places: [
    ['hall', 'The hall', 'boutique', 'Entrance', -9.25, -10.05, 9.25, 5.8],
    ['dining', 'Dining room', 'boutique', 'The dining room', -18.5, -2.0, -9.5, 5.8],
    ['kitchen', 'Kitchen', 'boutique', 'The kitchen', -18.5, -11.4, -9.5, -2.2],
    ['salon', 'Christmas salon', 'boutique', 'The Christmas salon', 9.5, -2.0, 18.5, 5.8],
    ['library', 'Library', 'boutique', 'The library', 9.5, -11.4, 18.5, -2.2],
    ['cards', 'Studio', 'boutique', 'The studio', -8.9, -14.2, -1.45, -10.3],
    ['lift', 'Lift', 'boutique', 'The lift', -1.2, -12.2, 1.2, -10.3],
    ['stones', 'Stone room', 'boutique', 'The stone room', 3.25, -13.25, 6.13, -10.3],
    ['aqua', 'Aquarium (down the cellar stairs)', 'aquarium', 'The aquarium ball pit', -1, -1, -1, -1]] },
  upper: { name: 'Upstairs', box: [-19.5, -15, 19.5, 7], places: [
    ['balcony', 'The balcony', 'boutique', 'Balcony', -9.25, -12.0, 9.25, -6.2],
    ['galW', 'West gallery', 'boutique', 'West gallery', -10.69, -6.2, -9.25, 2.4],
    ['galE', 'East gallery', 'boutique', 'East gallery', 9.25, -6.2, 10.69, 2.4],
    ['westUpB', 'The white bedroom', 'boutique', 'The white bedroom', -18.5, -11.4, -10.9, -2.2],
    ['westUpF', 'West front room', 'boutique', 'West front room, upstairs', -18.5, -2.0, -10.9, 5.8],
    ['eastUpB', 'East back room', 'boutique', 'East rooms, upstairs', 10.9, -11.4, 18.5, -2.2],
    ['eastUpF', 'East front room', 'boutique', 'East front room, upstairs', 10.9, -2.0, 18.5, 5.8]] }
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
export function draw(el, levelKey, here, go) {
  const L = LEVELS[levelKey], [bx0, bz0, bx1, bz1] = L.box, W = 340, H = Math.round(W * (bz1 - bz0) / (bx1 - bx0));
  const X = x => (x - bx0) / (bx1 - bx0) * W, Z = z => (z - bz0) / (bz1 - bz0) * H;
  const cur = here ? placeAt(here.scene, here.x, here.z, here.level) : null;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="${L.name}: tap a room to go there" class="pl-svg">`;
  if (levelKey === 'garden') s += `<circle cx="${X(0)}" cy="${Z(-6)}" r="${X(40.5) - X(0)}" fill="#e9eef3" stroke="#c7d0da"/>`;
  for (const p of L.places) {
    const [id, label, , , x0, z0, x1, z1] = p; if (x0 === x1) continue;
    const f = found.has(id), on = id === cur;
    s += `<g class="pl-room${on ? ' here' : ''}" tabindex="0" role="button" data-id="${id}" aria-label="${label}${f ? '' : ' (not found yet)'}${on ? ', you are here' : ''}">
      <rect x="${X(x0) + 1}" y="${Z(z0) + 1}" width="${X(x1) - X(x0) - 2}" height="${Z(z1) - Z(z0) - 2}" rx="3" fill="${on ? '#f3d9a0' : f ? '#efe3cc' : '#fbf8f2'}" stroke="${on ? '#9a6b2f' : '#a79c8e'}" stroke-width="${on ? 2 : 1}" ${f ? '' : 'stroke-dasharray="4 3"'}/>
      <text x="${(X(x0) + X(x1)) / 2}" y="${(Z(z0) + Z(z1)) / 2 + 4}" text-anchor="middle" font-size="${X(x1) - X(x0) < 48 ? 8.5 : 11}" opacity="${f || on ? 1 : 0.6}">${X(x1) - X(x0) < 48 ? label.split(' ')[0] : label}${f ? ' ✓' : ''}</text></g>`;
  }
  if (levelKey === 'ground') {   // the stairs, the cellar stairs and the front door, for orientation
    for (const sx of [-1, 1]) s += `<rect x="${X(sx * 6.4 - (sx > 0 ? 0 : 2.8))}" y="${Z(-6.2)}" width="${X(2.8) - X(0)}" height="${Z(-1.9) - Z(-6.2)}" fill="url(#st)" opacity=".6"/>`;
    const aq = L.places.find(p => p[0] === 'aqua');
    for (const sx of [-1, 1]) s += `<g class="pl-room" tabindex="0" role="button" data-id="aqua" aria-label="${aq[1]}"><rect x="${X(sx * 7.9 - 0.8)}" y="${Z(-6.65)}" width="${X(1.6) - X(0)}" height="${Z(-3.1) - Z(-6.65)}" fill="${found.has('aqua') ? '#cfe6ef' : '#eef5f8'}" stroke="#7aa5b8"/></g>`;
    s += `<text x="${X(0)}" y="${Z(5.8) + 13}" text-anchor="middle" font-size="10" fill="#6b5a48">front door ▼ garden</text>`;
  }
  s += '<defs><pattern id="st" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 3h6" stroke="#a79c8e"/></pattern></defs>';
  // you are here: a gold arrow pointing the way you face
  if (here && (here.scene === 'garden') === (levelKey === 'garden') && here.scene !== 'aquarium' && here.scene !== 'giftroom' && (levelKey === 'garden' || (here.level ? 'upper' : 'ground') === levelKey)) {
    const deg = here.yaw * -180 / Math.PI;
    s += `<g class="pl-me" transform="translate(${X(here.x)} ${Z(here.z)}) rotate(${deg})"><circle r="7" fill="#9a6b2f" opacity=".25"/><path d="M0 -8 L5 5 L0 2 L-5 5Z" fill="#9a6b2f" stroke="#fff" stroke-width="1"/></g>`;
  }
  s += '</svg>';
  el.innerHTML = s; el._st = { levelKey, cur, n: found.size, X, Z };
  el.querySelectorAll('.pl-room').forEach(g => {
    const p = all().find(q => q[0] === g.dataset.id); const act = () => go(p[2], p[3]);
    g.addEventListener('click', act); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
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
