// The Gulfstream (5 Dec, night): Mathilda's white jet on a snowy airstrip west of the garden, past the carport (the hangar
// comes later). Walk up and board it (E or a click), choose where to fly – Santa Monica (Los Angeles), Bondi Beach
// (Sydney) or Nigeria – and it taxis, rolls down the runway, lifts off and folds its gear away. The flight itself plays
// above the clouds in the light of where you are going (over Nigeria: the candlelight film below), and you come in to land
// in the picture of the place. From there you fly on, or home to Sweden: the jet comes in low over the forest, lands on
// the runway and rolls back to the apron. The jet's sound is jetsound.js; the model is Mathilda's (gear folded in code).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/meshopt_decoder_reference.js';
import { jet as jetSound, stopJet } from './jetsound.js';
import { lang } from './i18n.js';
import * as Music from './music.js';
import * as Names from './nameplates.js';
import { earthTex } from './spacelift.js';

export const RW = { z: 17, x0: -98, x1: -660, w: 30 };          // the runway runs west from the apron
export const APRON = { x0: -98, x1: -30.5, z0: -31, z1: 33 };   // 6 Dec: room to walk round the back of the hangar   // 6 Dec: reaches back to the hangar, so walking there never leads into the forest
export const HANGAR = { cx: -66, front: 10, S: 1.4 };              // 6 Dec: Mathilda's ivory hangar, its doors towards the runway
const PARK = { x: -66, z: -6, h: Math.PI };                        // inside the hangar, nose out
const HW = 12 * HANGAR.S, HD = 25 * HANGAR.S;                     // half width, depth
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const ease = k => k * k * (3 - 2 * k);
const SAND = {   // 6 Dec: UNEP (Sand and Sustainability): about 50 billion tonnes a year, far faster than nature replaces it
  en: ['50 billion tonnes of sand', 'are taken from rivers, beaches and seas every year – far faster than nature can replace it.'],
  sv: ['50 miljarder ton sand', 'tas från floder, stränder och hav varje år – långt snabbare än naturen hinner ersätta den.'],
  de: ['50 Milliarden Tonnen Sand', 'werden jedes Jahr aus Flüssen, Stränden und Meeren entnommen – weit schneller, als die Natur ihn ersetzen kann.'],
  fi: ['50 miljardia tonnia hiekkaa', 'otetaan joka vuosi joista, rannoilta ja meristä – paljon nopeammin kuin luonto ehtii sitä korvata.'],
  nb: ['50 milliarder tonn sand', 'tas fra elver, strender og hav hvert år – langt raskere enn naturen kan erstatte den.'],
  da: ['50 milliarder ton sand', 'tages fra floder, strande og have hvert år – langt hurtigere, end naturen kan erstatte det.'],
  es: ['50 mil millones de toneladas de arena', 'se extraen cada año de ríos, playas y mares, mucho más rápido de lo que la naturaleza puede reponerla.'],
  pt: ['50 mil milhões de toneladas de areia', 'são retiradas todos os anos de rios, praias e mares – muito mais depressa do que a natureza a consegue repor.']
};
const CORAL = {   // 6 Dec: NOAA Coral Reef Watch (2023–2025) and the IUCN Red List of Ecosystems (2026); no cause given, at Mathilda's wish
  en: ['84% of the world’s coral reefs', 'faced bleaching-level heat stress between 2023 and 2025 – the most ever recorded.', 'Almost all coral reef ecosystems now face a high risk of collapse within 50 years.'],
  sv: ['84 % av världens korallrev', 'utsattes för värmestress på blekningsnivå 2023–2025 – det mesta som någonsin uppmätts.', 'Nästan alla korallrevsekosystem löper nu hög risk att kollapsa inom 50 år.'],
  de: ['84 % der Korallenriffe der Welt', 'erlebten 2023–2025 Hitzestress auf Bleiche-Niveau – so viel wie nie zuvor gemessen.', 'Fast alle Korallenriff-Ökosysteme sind heute stark vom Zusammenbruch innerhalb von 50 Jahren bedroht.'],
  fi: ['84 % maailman koralliriutoista', 'koki vaalenemistason lämpöstressiä vuosina 2023–2025 – eniten koskaan mitattu.', 'Lähes kaikkia koralliriuttaekosysteemejä uhkaa nyt suuri romahtamisen riski 50 vuoden sisällä.'],
  nb: ['84 % av verdens korallrev', 'ble utsatt for varmestress på blekingsnivå i 2023–2025 – det meste som noen gang er målt.', 'Nesten alle korallrevøkosystemer står nå i høy fare for å kollapse innen 50 år.'],
  da: ['84 % af verdens koralrev', 'blev udsat for varmestress på blegningsniveau i 2023–2025 – det mest nogensinde målt.', 'Næsten alle koralrevsøkosystemer har nu høj risiko for at kollapse inden for 50 år.'],
  es: ['El 84 % de los arrecifes de coral del mundo', 'sufrió estrés térmico de nivel de blanqueamiento entre 2023 y 2025, el mayor jamás registrado.', 'Casi todos los ecosistemas de arrecifes de coral corren hoy un alto riesgo de colapso en 50 años.'],
  pt: ['84% dos recifes de coral do mundo', 'sofreram stress térmico de nível de branqueamento entre 2023 e 2025 – o maior alguma vez registado.', 'Quase todos os ecossistemas de recifes de coral enfrentam agora um risco elevado de colapso em 50 anos.']
};
const AIR = {   // 6 Dec: the fact sheet on the hangar wall. WHO 2022 (99%), State of Global Air 2024 (8.1 million), WHO household energy (2.1 billion),
  // IEA via Our World in Data (transport CO2: road ~75%, aviation ~12%), Crippa et al., Nature Food 2021 (food ~1/3 of greenhouse gases)
  en: { t: 'The air we all share', lead: '99% of people breathe air above the WHO’s safety limits.', pts: ['Air pollution is now the world’s second-biggest risk to life – 8.1 million deaths in 2021.', 'Home energy matters: 2.1 billion people still cook over open fires or polluting stoves.', 'On the move: road traffic makes three-quarters of transport’s CO₂, flying about an eighth.', 'What we eat counts all year: food makes about a third of greenhouse gases.'], now: 'Why now? Most of it comes from burning fuel – so cleaner air and a cooler planet are the same choice, and every step helps both, today.', read: 'Read the fact sheet (E)' },
  sv: { t: 'Luften vi alla delar', lead: '99 % av alla människor andas luft över WHO:s gränsvärden.', pts: ['Luftföroreningar är nu världens näst största hot mot livet – 8,1 miljoner dödsfall 2021.', 'Energin hemma spelar roll: 2,1 miljarder människor lagar fortfarande mat över öppen eld eller förorenande spisar.', 'På väg: vägtrafiken står för tre fjärdedelar av transporternas koldioxid, flyget för ungefär en åttondel.', 'Det vi äter räknas hela året: maten står för ungefär en tredjedel av växthusgaserna.'], now: 'Varför nu? Det mesta kommer från förbränning – ren luft och en svalare planet är samma val, och varje steg hjälper båda, redan i dag.', read: 'Läs faktabladet (E)' },
  de: { t: 'Die Luft, die wir alle teilen', lead: '99 % der Menschen atmen Luft über den Grenzwerten der WHO.', pts: ['Luftverschmutzung ist heute das zweitgrößte Lebensrisiko der Welt – 8,1 Millionen Todesfälle im Jahr 2021.', 'Energie zu Hause zählt: 2,1 Milliarden Menschen kochen noch über offenem Feuer oder auf schmutzigen Öfen.', 'Unterwegs: Der Straßenverkehr verursacht drei Viertel des CO₂ im Verkehr, das Fliegen etwa ein Achtel.', 'Was wir essen, zählt das ganze Jahr: Lebensmittel verursachen etwa ein Drittel der Treibhausgase.'], now: 'Warum jetzt? Das meiste stammt aus Verbrennung – saubere Luft und ein kühlerer Planet sind dieselbe Wahl, und jeder Schritt hilft beidem, schon heute.', read: 'Das Faktenblatt lesen (E)' },
  fi: { t: 'Ilma, jonka kaikki jaamme', lead: '99 % ihmisistä hengittää ilmaa, joka ylittää WHO:n raja-arvot.', pts: ['Ilmansaaste on nyt maailman toiseksi suurin hengenvaara – 8,1 miljoonaa kuolemaa vuonna 2021.', 'Kodin energia ratkaisee: 2,1 miljardia ihmistä valmistaa yhä ruokaa avotulella tai saastuttavilla liesillä.', 'Liikkeellä: tieliikenne tuottaa kolme neljäsosaa liikenteen hiilidioksidista, lentäminen noin kahdeksasosan.', 'Ruoka ratkaisee ympäri vuoden: ruoka tuottaa noin kolmanneksen kasvihuonekaasuista.'], now: 'Miksi nyt? Suurin osa syntyy polttamisesta – puhtaampi ilma ja viileämpi planeetta ovat sama valinta, ja jokainen askel auttaa molempia jo tänään.', read: 'Lue faktalehti (E)' },
  nb: { t: 'Luften vi alle deler', lead: '99 % av alle mennesker puster inn luft over WHOs grenseverdier.', pts: ['Luftforurensning er nå verdens nest største trussel mot livet – 8,1 millioner dødsfall i 2021.', 'Energien hjemme betyr noe: 2,1 milliarder mennesker lager fortsatt mat over åpen ild eller forurensende ovner.', 'På farten: veitrafikken står for tre firedeler av transportens CO₂, flyene for omtrent en åttendedel.', 'Det vi spiser teller hele året: maten står for omtrent en tredjedel av klimagassene.'], now: 'Hvorfor nå? Det meste kommer fra forbrenning – renere luft og en kjøligere planet er det samme valget, og hvert steg hjelper begge, allerede i dag.', read: 'Les faktaarket (E)' },
  da: { t: 'Den luft, vi alle deler', lead: '99 % af alle mennesker indånder luft over WHO’s grænseværdier.', pts: ['Luftforurening er nu verdens næststørste trussel mod livet – 8,1 millioner dødsfald i 2021.', 'Energien derhjemme betyder noget: 2,1 milliarder mennesker laver stadig mad over åben ild eller forurenende komfurer.', 'På farten: vejtrafikken står for tre fjerdedele af transportens CO₂, flyene for omkring en ottendedel.', 'Det, vi spiser, tæller hele året: maden står for omkring en tredjedel af drivhusgasserne.'], now: 'Hvorfor nu? Det meste kommer fra afbrænding – renere luft og en køligere planet er det samme valg, og hvert skridt hjælper begge, allerede i dag.', read: 'Læs faktaarket (E)' },
  es: { t: 'El aire que todos compartimos', lead: 'El 99 % de las personas respira aire por encima de los límites de la OMS.', pts: ['La contaminación del aire es hoy el segundo mayor riesgo para la vida en el mundo: 8,1 millones de muertes en 2021.', 'La energía en casa importa: 2.100 millones de personas aún cocinan con fuego abierto o cocinas contaminantes.', 'En movimiento: el tráfico por carretera genera tres cuartas partes del CO₂ del transporte; la aviación, cerca de un octavo.', 'Lo que comemos cuenta todo el año: la comida genera cerca de un tercio de los gases de efecto invernadero.'], now: '¿Por qué ahora? Casi todo viene de quemar combustibles: un aire más limpio y un planeta más fresco son la misma elección, y cada paso ayuda a ambos desde hoy.', read: 'Leer la hoja informativa (E)' },
  pt: { t: 'O ar que todos partilhamos', lead: '99% das pessoas respiram ar acima dos limites da OMS.', pts: ['A poluição do ar é hoje o segundo maior risco para a vida no mundo – 8,1 milhões de mortes em 2021.', 'A energia em casa conta: 2,1 mil milhões de pessoas ainda cozinham em fogo aberto ou fogões poluentes.', 'Em movimento: o tráfego rodoviário produz três quartos do CO₂ dos transportes; a aviação, cerca de um oitavo.', 'O que comemos conta todo o ano: a comida produz cerca de um terço dos gases com efeito de estufa.'], now: 'Porquê agora? Quase tudo vem da queima de combustíveis – ar mais limpo e um planeta mais fresco são a mesma escolha, e cada passo ajuda ambos, já hoje.', read: 'Ler a folha informativa (E)' }
};
const AIR_SRC = 'WHO 2022 · State of Global Air 2024 · WHO household energy · IEA / Our World in Data · Crippa et al., Nature Food 2021';
const GLACIER = {   // 6 Dec: WGMS (Nature Reviews Earth & Environment 2026) and Van Tricht et al. (Nature Climate Change 2025)
  en: ['390 billion tonnes of ice', 'melt from the world’s glaciers every year – four times more than in the late 20th century.', 'On today’s path, about 3,000 glaciers a year could vanish by mid-century – raising the seas and taking water, farming and hydropower from the valleys below.'],
  sv: ['390 miljarder ton is', 'smälter från världens glaciärer varje år – fyra gånger mer än i slutet av 1900-talet.', 'Med dagens kurs kan omkring 3 000 glaciärer om året försvinna kring mitten av seklet – haven stiger och dalarna nedanför förlorar vatten, jordbruk och vattenkraft.'],
  de: ['390 Milliarden Tonnen Eis', 'schmelzen jedes Jahr von den Gletschern der Welt – viermal so viel wie Ende des 20. Jahrhunderts.', 'Auf dem heutigen Kurs könnten Mitte des Jahrhunderts rund 3.000 Gletscher pro Jahr verschwinden – der Meeresspiegel steigt, und den Tälern fehlen Wasser, Landwirtschaft und Wasserkraft.'],
  fi: ['390 miljardia tonnia jäätä', 'sulaa maailman jäätiköistä joka vuosi – neljä kertaa enemmän kuin 1900-luvun lopulla.', 'Nykyisellä kurssilla noin 3 000 jäätikköä vuodessa voi kadota vuosisadan puoliväliin mennessä – meret nousevat, ja laaksoilta katoavat vesi, viljely ja vesivoima.'],
  nb: ['390 milliarder tonn is', 'smelter fra verdens isbreer hvert år – fire ganger mer enn på slutten av 1900-tallet.', 'Med dagens kurs kan rundt 3000 isbreer i året forsvinne innen midten av århundret – havet stiger, og dalene nedenfor mister vann, jordbruk og vannkraft.'],
  da: ['390 milliarder ton is', 'smelter fra verdens gletsjere hvert år – fire gange mere end i slutningen af 1900-tallet.', 'Med den nuværende kurs kan omkring 3.000 gletsjere om året forsvinde omkring midten af århundredet – havet stiger, og dalene nedenfor mister vand, landbrug og vandkraft.'],
  es: ['390.000 millones de toneladas de hielo', 'se funden cada año en los glaciares del mundo, cuatro veces más que a finales del siglo XX.', 'Al ritmo actual, unos 3.000 glaciares al año podrían desaparecer a mediados de siglo: sube el mar y los valles pierden agua, cultivos y energía hidroeléctrica.'],
  pt: ['390 mil milhões de toneladas de gelo', 'derretem todos os anos nos glaciares do mundo – quatro vezes mais do que no final do século XX.', 'Ao ritmo atual, cerca de 3.000 glaciares por ano poderão desaparecer a meio do século – o mar sobe e os vales perdem água, agricultura e energia hidroelétrica.']
};
export const DEST = {
  la: { key: 'la', name: 'Santa Monica', place: 'Los Angeles, USA', km: 8880, sky: ['#27306b', '#c2577e', '#ffaf66'], cloud: '#f1c3b4',
    arrive: 'st/jet/santa-monica-above.webp', film: 'st/jet/santa-monica.mp4', once: true, fact: [SAND, 'UNEP · Sand and Sustainability', 'sand'], land: [0.6, 0.74], welcome: 'st/jet/santa-monica-pier.webp', thumb: 'st/jet/t-santa-monica-pier.webp',
    line: 'The pier, the big wheel and the Pacific at sunset.' },
  bondi: { key: 'bondi', name: 'Bondi Beach', place: 'Sydney, Australia', km: 15600, sky: ['#2f62a8', '#94c1e8', '#ffe2b0'], cloud: '#ffffff',
    arrive: 'st/jet/bondi.webp', film: 'st/jet/bondi.mp4', fact: [CORAL, 'NOAA Coral Reef Watch 2025 · IUCN Red List of Ecosystems 2026', 'wave'], land: [0.33, 0.36], welcome: 'st/jet/bondi.webp', thumb: 'st/jet/t-bondi.webp',
    line: 'Sunrise over the sand, the surf and the Icebergs pool.' },
  ng: { key: 'ng', name: 'Christmas at night', place: 'By candlelight', to: 'Flying into Christmas at night', over: 'Christmas at night, from above',   /* 8 Dec: no longer named after a country (Mathilda); the electricity bulb stays on this flight */ km: 5300, sky: ['#04050d', '#10142e', '#3a2635'], cloud: null, video: 'st/jet/candlelight2.mp4', fact: [null, 'Tracking SDG7 · Energy Progress Report 2026', 'candle'], lights: [[0.3662, 0.6876, 0.99], [0.5535, 0.459, 0.93], [0.2, 0.185, 0.93], [0.3914, 0.5813, 0.96], [0.5477, 0.4157, 0.9], [0.5569, 0.4248, 0.95], [0.6042, 0.4743, 0.99], [0.4151, 0.6335, 1.0], [0.7289, 0.7225, 0.93], [0.1934, 0.2434, 0.95], [0.5129, 0.4123, 0.97], [0.5296, 0.4878, 0.86], [0.127, 0.6417, 0.97], [0.7897, 0.1709, 0.88], [0.7335, 0.733, 0.85], [0.3273, 0.6712, 0.8], [0.0541, 0.4355, 0.79], [0.3802, 0.7258, 0.95], [0.344, 0.6514, 0.9], [0.4079, 0.6257, 0.87], [0.5475, 0.4756, 0.79], [0.7958, 0.2088, 0.76], [0.5589, 0.466, 0.74], [0.5757, 0.5202, 0.72], [0.5368, 0.4416, 0.66], [0.7922, 0.1599, 0.65], [0.2186, 0.2067, 0.65], [0.7539, 0.2152, 0.63], [0.7731, 0.2334, 0.83], [0.1199, 0.6403, 0.62], [0.1785, 0.1812, 0.61], [0.7897, 0.791, 0.81], [0.745, 0.7166, 0.75], [0.8639, 0.3236, 0.51], [0.504, 0.8317, 0.67], [0.5739, 0.4245, 0.5], [0.3515, 0.1856, 0.65], [0.5379, 0.3716, 0.59], [0.2031, 0.1913, 0.4], [0.3792, 0.6838, 0.79], [0.3502, 0.6897, 0.79], [0.2282, 0.7285, 0.38], [0.5111, 0.4819, 0.32], [0.8042, 0.1622, 0.38], [0.7835, 0.2141, 0.56], [0.683, 0.1196, 0.54], [0.3642, 0.7083, 0.54], [0.2626, 0.1227, 0.52], [0.5582, 0.4307, 0.3], [0.2844, 0.4559, 0.41], [0.3657, 0.1807, 0.4], [0.3732, 0.6015, 0.75], [0.9034, 0.6026, 0.35], [0.1986, 0.1886, 0.3], [0.6803, 0.3783, 0.29], [0.4252, 0.6196, 0.32], [0.68, 0.3751, 0.31], [0.7775, 0.1647, 0.3], [0.3929, 0.5834, 0.28], [0.7626, 0.6706, 0.28], [0.3684, 0.6844, 0.28], [0.3684, 0.6908, 0.27], [0.3642, 0.6908, 0.26], [0.6029, 0.4761, 0.25]],
    arrive: 'st/jet/nigeria-night.webp', land: [0.55, 0.47], welcome: 'st/jet/nigeria-night.webp', thumb: 'st/jet/t-nigeria-night.webp',
    line: 'Candlelight scattered across the night.' },
  zermatt: { key: 'zermatt', name: 'Zermatt', place: 'The Swiss Alps', km: 1700, sky: ['#2a5aa8', '#8fb8e6', '#ffe6c2'], cloud: '#ffffff',
    arrive: 'st/jet/zermatt.webp', film: 'st/jet/zermatt.mp4', once: true, fact: [GLACIER, 'WGMS 2026 · Van Tricht et al., Nature Climate Change 2025', 'glacier'], land: [0.5, 0.42], welcome: 'st/jet/zermatt.webp', thumb: 'st/jet/t-zermatt.webp',
    line: 'Fresh powder under the Matterhorn.' },
  home: { key: 'home', name: 'Home', place: 'Sweden', sky: ['#040a1c', '#163056', '#2f7f74'], cloud: '#c9d6ea' }
};
const J = { mode: 'parked', x: PARK.x, z: PARK.z, y: 0, h: PARK.h, pitch: 0, bank: 0, v: 0, t: 0, gear: 0, camYaw: 0, camPitch: 0.18, dest: null, at: 'home', from: null };
export const state = J;
let opts = {}, model = null, gears = [], group = null, hud = null, say = () => {};
export function busy() { return J.mode !== 'parked'; }
export function near(x, z) { return J.mode === 'parked' && model && Math.hypot(x - J.x, z - J.z) < 24; }
export function hits(ray) { return model && J.mode === 'parked' ? ray.intersectObject(model, true)[0] : null; }
export function walkable(x, z) {
  const hx = Math.abs(x - HANGAR.cx), inHangar = hx < HW - 0.9 && z > HANGAR.front - HD + 0.9 && z < HANGAR.front + 0.5;
  if (hx < HW + 0.8 && z > HANGAR.front - HD - 0.8 && z < HANGAR.front + 0.8 && !inHangar) return false;   // the hangar's walls
  if (inHangar && z > HANGAR.front - 1.2 && hx > 10.4 * HANGAR.S - 0.6) return false;                      // the folded doors
  return ((x > APRON.x0 && x < APRON.x1 && z > APRON.z0 && z < APRON.z1) || inHangar) && !(J.mode === 'parked' && Math.hypot(x - J.x, z - (J.z - 4)) < 10);
}
// 6 Dec: the edge of the land round the hangar: one step further and you wander into the dark woods (app.js fades out)
export function fringe(x, z) {
  const E = 1.6, inBox = (e) => x > APRON.x0 - e && x < APRON.x1 + e && z > APRON.z0 - e && z < APRON.z1 + e;
  if (!inBox(E) || inBox(0)) return false;
  if (x < APRON.x0 + 1 && Math.abs(z - RW.z) < RW.w / 2 + 2) return false;   // not onto the runway
  return true;
}
export function clears(x, z, pad = 0) { return (x < -28 && x > RW.x1 - 900 && Math.abs(z - RW.z) < 26 + pad) || (x > HANGAR.cx - HW - 8 - pad && x < HANGAR.cx + HW + 8 + pad && z > HANGAR.front - HD - 8 - pad && z < 14); }   // keep trees off the airstrip and its approach

function loadJSON(url) { return fetch(url).then(r => r.json()).then(j => new Promise((ok, no) => { const u8 = j.u8 || (() => { const bin = atob(j.glb), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; })();   /* j.u8: a packed model, already unpacked (index.html) */ const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); L.parse(u8.buffer, '', ok, no); })); }
function setGear(m, k) {   // 0 = down, 1 = folded away
  m.traverse(o => { if (/^(Nose|Main)[ _]gear(_\d+)?$/.test(o.name)) { o.rotation.z = -1.6 * k; o.scale.setScalar(Math.max(0.01, 1 - 0.99 * k)); } });
}
function pose(m, x, y, z, h, pitch, bank) {   // the model's nose is +x: turn it to heading h (forward = sin h, -cos h)
  m.position.set(x, y, z); m.rotation.set(0, 0, 0); m.rotateY(Math.PI / 2 - h); m.rotateZ(pitch); m.rotateX(bank);
}

// ---------------------------------------------------------------- the airstrip
export function build(scene, o) {
  opts = o || {}; say = opts.say || say;
  group = new THREE.Group(); group.name = 'Airstrip'; scene.add(group);
  const snow = new THREE.MeshLambertMaterial({ color: 0xdfe6f2, emissive: 0x2a3040 });
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(RW.x1) + 900, 160), snow); strip.rotation.x = -Math.PI / 2; strip.position.set((RW.x1 - 900 - 120) / 2, -0.04, RW.z); group.add(strip);
  const asphalt = new THREE.MeshLambertMaterial({ color: 0x2c313b, emissive: 0x0c0e13 });
  const rw = new THREE.Mesh(new THREE.PlaneGeometry(RW.x0 - RW.x1, RW.w), asphalt); rw.rotation.x = -Math.PI / 2; rw.position.set((RW.x0 + RW.x1) / 2, 0.02, RW.z); group.add(rw);
  const ap = new THREE.Mesh(new THREE.PlaneGeometry(APRON.x1 - APRON.x0, APRON.z1 - APRON.z0), asphalt); ap.rotation.x = -Math.PI / 2; ap.position.set((APRON.x0 + APRON.x1) / 2, 0.025, (APRON.z0 + APRON.z1) / 2); group.add(ap);
  const paint = new THREE.MeshBasicMaterial({ color: 0xeef1f6 }), gold = new THREE.MeshBasicMaterial({ color: 0xd8b25e });
  const dash = new THREE.PlaneGeometry(12, 0.9); dash.rotateX(-Math.PI / 2);
  for (let x = RW.x0 - 20; x > RW.x1 + 20; x -= 24) { const d = new THREE.Mesh(dash, paint); d.position.set(x, 0.04, RW.z); group.add(d); }
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(RW.x0 - RW.x1, 0.6), paint); e.rotation.x = -Math.PI / 2; e.position.set((RW.x0 + RW.x1) / 2, 0.04, RW.z + s * (RW.w / 2 - 1)); group.add(e); }
  for (const xe of [RW.x0 - 6, RW.x1 + 6]) for (let i = -5; i <= 5; i++) { if (!i) continue; const b = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.2), paint); b.rotation.x = -Math.PI / 2; b.position.set(xe - Math.sign(xe - (RW.x0 + RW.x1) / 2) * 7, 0.04, RW.z + i * 2.3); group.add(b); }
  // a gold line from the apron to the runway, and the parking mark
  { const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1), gold); ln.rotation.x = -Math.PI / 2; ln.scale.y = RW.z - PARK.z; ln.position.set(PARK.x, 0.045, (PARK.z + RW.z) / 2); group.add(ln);
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.7, 40), gold); ring.rotation.x = -Math.PI / 2; ring.position.set(PARK.x, 0.045, PARK.z); group.add(ring); }
  // runway lights: white along the edges, green at the ends
  { const pos = [], col = [], cw = new THREE.Color(0xfff2d0), cg = new THREE.Color(0x7dffb0);
    for (let x = RW.x0; x >= RW.x1; x -= 30) for (const s of [-1, 1]) { pos.push(x, 0.5, RW.z + s * (RW.w / 2 + 1)); col.push(cw.r, cw.g, cw.b); }
    for (const xe of [RW.x0, RW.x1]) for (let i = -6; i <= 6; i++) { pos.push(xe, 0.5, RW.z + i * 2.4); col.push(cg.r, cg.g, cg.b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const glow = document.createElement('canvas'); glow.width = glow.height = 64; { const c = glow.getContext('2d'), r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); }
    group.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 2.2, map: new THREE.CanvasTexture(glow), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))); }
  buildHangar(); buildForest();
  loadJSON('st/jet/Gulfstream.json').then(gl => {
    model = gl.scene; model.name = 'Gulfstream';
    model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.userData.jet = true; if (o.material && o.material.name === 'Pearl enamel') { o.material.envMapIntensity = 1; o.material.emissive = new THREE.Color(0x2a2e38); } } });
    group.add(model); park();
  }).catch(e => console.warn('jet', e));
  buildHud();
}
// a forest around the airstrip and behind the hangar (the valley's own trees only show when you fly)
function buildForest() {
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const spots = [];
  for (let i = 0; i < 4000 && spots.length < 900; i++) {
    const x = -40 - rnd() * 700, z = -120 + rnd() * 270;
    if (Math.abs(z - RW.z) < 34 && x < RW.x0 + 6) continue;                                  // the runway and its edges
    if (x > APRON.x0 - 8 && z > HANGAR.front - HD - 10 && z < APRON.z1 + 10) continue;          // the apron and the hangar
    if (Math.hypot(x, z + 6) < 52) continue;                                                     // the garden
    if (x < RW.x1 - 40 && Math.abs(z - RW.z) < 60) continue;                                     // the approach
    spots.push([x, z, 0.75 + rnd() * 0.9, rnd() * Math.PI * 2]);
  }
  const cone = new THREE.ConeGeometry(2.6, 8, 7); cone.translate(0, 4.6, 0);
  const cap = new THREE.ConeGeometry(1.5, 3.2, 7); cap.translate(0, 7.4, 0);
  const trunk = new THREE.CylinderGeometry(0.35, 0.45, 1.4, 6); trunk.translate(0, 0.7, 0);
  const meshes = [[cone, new THREE.MeshLambertMaterial({ color: 0x173326, emissive: 0x050c09 })], [cap, new THREE.MeshLambertMaterial({ color: 0xe8eef6, emissive: 0x2a3140 })], [trunk, new THREE.MeshLambertMaterial({ color: 0x3a2a1e })]]
    .map(([g, m]) => { const im = new THREE.InstancedMesh(g, m, spots.length); im.name = 'AirstripForest'; group.add(im); return im; });
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  spots.forEach(([x, z, k, r], i) => { M.compose(v.set(x, 0, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r), sc.set(k, k * (0.9 + (i % 5) * 0.06), k)); meshes.forEach(m => m.setMatrixAt(i, M)); });
}
// Mathilda's ivory hangar (from her walkthrough page): curved roof, steel frames, lights in the roof, folded doors
function buildHangar() {
  const S = HANGAR.S, pos = [], col = [];
  const P = (x, y, z) => [HANGAR.cx + x * S, y * S, HANGAR.front + z * S];
  function quad(a, b, c, d, color) { for (const p of [a, b, c, a, c, d]) { pos.push(...P(...p)); col.push(...color); } }
  function box(x, y, z, w, h, l, color) { const Q = (i, j, k) => [x + i * w, y + j * h, z + k * l];
    for (const [a, b, c, d, sh] of [[0, 1, 3, 2, 1], [4, 6, 7, 5, .88], [0, 2, 6, 4, .86], [1, 5, 7, 3, .94], [2, 3, 7, 6, 1.04], [0, 4, 5, 1, .8]]) { const pts = [a, b, c, d].map(n => Q(n & 1, (n >> 1) & 1, (n >> 2) & 1)); quad(...pts, color.map(v => v * sh)); } }
  const cream = [.88, .85, .78], inner = [.80, .77, .69], steel = [.48, .47, .43], edge = [.95, .93, .87], floor = [.72, .70, .65], lamp = [1, .94, .74];
  const half = 12, depth = 25, eave = 7, thick = .18, opening = 10.4, roof = x => eave + 3.4 * (1 - (x / half) ** 2);
  for (const side of [-1, 1]) { const x = side < 0 ? -half : half - thick; box(x, 0, -depth, thick, eave, depth, cream); box(side < 0 ? -half : opening, 0, 0, half - opening, eave, .20, cream);
    for (let j = 0; j < 5; j++) box(side * (opening + j * .23) - .08, .04, .16, .16, 6.88, .16, edge); }
  box(-half, -.14, -depth, 2 * half, .14, depth + .2, floor);
  box(-half, 0, -depth, 2 * half, eave, thick, inner);
  for (let i = 0; i < 60; i++) { const x = -half + 24 * i / 60, X = x + .4, y = roof(x), Y = roof(X);
    quad([x, y, .2], [X, Y, .2], [X, Y, -depth], [x, y, -depth], cream); quad([x, y - .10, .0], [X, Y - .10, 0], [X, Y - .10, -depth], [x, y - .10, -depth], inner);
    for (const z of [.21, -depth]) quad([x, eave, z], [X, eave, z], [X, Y, z], [x, y, z], cream);
    quad([x, y - .18, .23], [X, Y - .18, .23], [X, Y, .23], [x, y, .23], edge); }
  const lamps = [];
  for (let z = -.35; z > -depth; z -= 4.8) { for (const sd of [-1, 1]) box(sd * (half - .36) - .09, 0, z - .16, .18, eave + .09, .19, steel);
    for (let j = 0; j < 24; j++) { const x = -half + j, X = x + 1, y = roof(x) - .19, Y = roof(X) - .19; quad([x, y, z], [X, Y, z], [X, Y - .20, z], [x, y - .20, z], steel); quad([x, y - .20, z], [X, Y - .20, z], [X, Y - .20, z - .15], [x, y - .20, z - .15], steel.map(v => v * .82)); }
    for (const x of [-6.6, 6.6]) { const y = roof(x) - .46; box(x - .5, y - .1, z - .32, 1, .09, .48, [.56, .54, .48]); lamps.push([x, y - .12, z - .08]); } }
  for (const x of [-9, -6, -3, 0, 3, 6, 9]) box(x - .045, roof(x) - .22, -depth, .09, .10, depth, steel);
  for (const x of [-8, -4, 0, 4, 8]) box(x, 0, -depth + .18, .12, roof(x) - .23, .12, steel);
  for (const h of [2.4, 4.8]) { box(-half + .18, h, -depth + .18, 24 - .36, .09, .09, steel); for (const sd of [-1, 1]) box(sd * (half - .23) - .04, h, -depth + .18, .08, .09, depth - .18, steel); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const hangar = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x2b2820 })); hangar.name = 'Hangar'; hangar.receiveShadow = true; group.add(hangar);
  // the roof lights glow, and light the floor and the jet
  const lg = new THREE.PlaneGeometry(0.88 * S, 0.4 * S); lg.rotateX(Math.PI / 2);
  const lm = new THREE.MeshBasicMaterial({ color: 0xfff1c8, toneMapped: false, side: THREE.DoubleSide });
  for (const [x, y, z] of lamps) { const l = new THREE.Mesh(lg, lm); l.position.set(...P(x, y, z)); group.add(l); }
  for (const z of [-6, -18]) { const pl = new THREE.PointLight(0xffe6b8, 60, 38, 1.4); pl.position.set(...P(0, 8.5, z)); group.add(pl); }
  // 6 Dec: a roller door across the opening (open to start with), a switch outside and inside, and a fact sheet on the wall
  const dc = document.createElement('canvas'); dc.width = 64; dc.height = 256; { const q = dc.getContext('2d'); q.fillStyle = '#c9c6bd'; q.fillRect(0, 0, 64, 256); for (let y = 0; y < 256; y += 16) { const gr = q.createLinearGradient(0, y, 0, y + 16); gr.addColorStop(0, '#e4e1d8'); gr.addColorStop(0.5, '#b9b5ab'); gr.addColorStop(1, '#8f8b82'); q.fillStyle = gr; q.fillRect(0, y, 64, 16); } }
  const dt = new THREE.CanvasTexture(dc); dt.colorSpace = THREE.SRGBColorSpace; dt.wrapS = dt.wrapT = THREE.RepeatWrapping;
  const W = 20.8 * S, H = eave * S; dt.repeat.set(12, 9);
  const roll = new THREE.Group(); roll.position.set(...P(0, eave, -0.06)); group.add(roll);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(W, H).translate(0, -H / 2, 0), new THREE.MeshLambertMaterial({ map: dt, side: THREE.DoubleSide, emissive: 0x23221e })); door.name = 'HangarDoor'; roll.add(door);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, W + 0.4, 20).rotateZ(Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0x8d8a82, emissive: 0x1c1b18 })); drum.position.set(...P(0, eave - 0.5, -0.5)); group.add(drum);
  HD_.door = door; HD_.roll = roll; HD_.tex = dt; HD_.H = H;
  const sw = (x, z, ry) => { const g2 = new THREE.Group(); g2.position.set(...P(x, 0, z)); g2.rotation.y = ry; group.add(g2);
    const box2 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.46, 0.12), new THREE.MeshLambertMaterial({ color: 0xe9c43a, emissive: 0x2a2208 })); box2.position.y = 1.35; g2.add(box2);
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 16).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x35c46a })); btn.position.set(0, 1.42, 0.07); g2.add(btn);
    const btn2 = btn.clone(); btn2.material = new THREE.MeshBasicMaterial({ color: 0x5a1d1d }); btn2.position.y = 1.27; g2.add(btn2);
    g2.userData = { up: btn, down: btn2 }; HD_.switches.push(g2); return g2; };
  sw(11.7, 0.27, 0);                         // outside, on the front wall right of the opening
  { const sign = Names.hangarSign(26); sign.position.set(...P(half + 0.04, 5.3, -12.5)); sign.rotation.y = Math.PI / 2; group.add(sign); }   // 6 Dec: the name in big gold letters on the side that faces the garden
  Names.plate(group, 'jet', HANGAR.cx + 7.5, PARK.z + 9.5, 0);   // and a plate beside the jet's nose
  sw(12 - 0.25, -2.2, -Math.PI / 2);         // inside, on the right-hand wall
  // the fact sheet: printed paper on the left-hand wall inside, near the front
  const L = AIR[lang] || AIR.en, pc = document.createElement('canvas'); pc.width = 900; pc.height = 1280; drawSheet(pc.getContext('2d'), L);
  const ptx = new THREE.CanvasTexture(pc); ptx.colorSpace = THREE.SRGBColorSpace; ptx.anisotropy = 8;
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 4.98),   // 6 Dec (evening): as big as two of the wall's panels
    new THREE.MeshLambertMaterial({ map: ptx, emissive: 0xffffff, emissiveMap: ptx, emissiveIntensity: 0.3, color: 0xa8a8a8, fog: false })); sheet.name = 'AirSheet';
  sheet.position.set(...P(-12 + 0.32, 0, -2.75)); sheet.position.y = 3.25; sheet.rotation.y = Math.PI / 2; group.add(sheet);   // out in front of the wall's rail
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.03, 5.14, 3.66), new THREE.MeshLambertMaterial({ color: 0x3a2f22 })); frame.position.copy(sheet.position); frame.position.x -= 0.025; group.add(frame);
  HD_.sheet = sheet; HD_.sheetAt = { x: sheet.position.x, z: sheet.position.z }; HD_.switchAt = HD_.switches.map(g2 => ({ x: g2.position.x, z: g2.position.z }));
}
function wrapT(q, text, x, y, w, lh) { const words = text.split(' '); let line = ''; for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (q.measureText(t).width > w && line) { q.fillText(line, x, y); y += lh; line = wd; } else line = t; } if (line) { q.fillText(line, x, y); y += lh; } return y; }
function drawSheet(q, L) {
  const g = q.createLinearGradient(0, 0, 900, 1280); g.addColorStop(0, '#fbf5e6'); g.addColorStop(1, '#efe2c2'); q.fillStyle = g; q.fillRect(0, 0, 900, 1280);
  q.strokeStyle = '#b8893c'; q.lineWidth = 4; q.strokeRect(26, 26, 848, 1228);
  q.fillStyle = '#7a4b12'; q.textAlign = 'center'; q.font = '700 64px Georgia, serif'; let y = wrapT(q, L.t, 450, 130, 760, 70);
  q.fillStyle = '#3a2c1a'; q.font = 'italic 40px Georgia, serif'; y = wrapT(q, L.lead, 450, y + 30, 760, 50);
  q.textAlign = 'left'; q.font = '32px Georgia, serif';
  y += 24; for (const pt of L.pts) { q.fillStyle = '#b8893c'; q.beginPath(); q.arc(92, y - 11, 8, 0, Math.PI * 2); q.fill(); q.fillStyle = '#2a2116'; y = wrapT(q, pt, 120, y, 700, 42) + 22; }
  q.fillStyle = '#7a4b12'; q.font = '700 32px Georgia, serif'; y = wrapT(q, L.now, 92, y + 14, 728, 42);
  q.fillStyle = '#7a6440'; q.textAlign = 'center'; q.font = '20px system-ui, sans-serif'; wrapT(q, 'SOURCES · THESANTATREE.COM/SOURCES', 450, 1196, 760, 26);
}
const HD_ = { open: 1, target: 1, switches: [] };   // the hangar door: 1 = open
export function doorNear(x, z) { if (!HD_.sheetAt) return null; if (HD_.switchAt.some(p => Math.hypot(x - p.x, z - p.z) < 2.4)) return 'door'; if (Math.hypot(x - HD_.sheetAt.x, z - HD_.sheetAt.z) < 3.2) return 'sheet'; return null; }
export function doorLabel() { return HD_.target ? 'Close the hangar door (E)' : 'Open the hangar door (E)'; }
export function sheetLabel() { return (AIR[lang] || AIR.en).read; }
export function toggleDoor(v) { HD_.target = v === undefined ? (HD_.target ? 0 : 1) : v; doorSound(); say(HD_.target ? 'The hangar door rolls up' : 'The hangar door rolls down'); }
export function doorState() { return { open: +HD_.open.toFixed(2), target: HD_.target }; }
export function doorShut(x, z) { return HD_.open < 0.6 && Math.abs(x - HANGAR.cx) < 10.4 * HANGAR.S && z > HANGAR.front - 0.45 && z < HANGAR.front + 0.45; }   // you can't walk through a closed door
export function doorHits(ray) { if (!HD_.sheet) return null; const h = ray.intersectObjects([HD_.sheet, ...HD_.switches], true)[0]; if (!h) return null; let o = h.object; while (o && o !== HD_.sheet && !HD_.switches.includes(o)) o = o.parent; return { kind: o === HD_.sheet ? 'sheet' : 'door', distance: h.distance }; }
function doorTick(dt) {
  if (!HD_.roll) return;
  const was = HD_.open; HD_.open += Math.sign(HD_.target - HD_.open) * Math.min(Math.abs(HD_.target - HD_.open), dt / 5);   // five seconds up or down
  const k = Math.max(0.004, 1 - HD_.open); HD_.roll.scale.y = k; HD_.roll.visible = k > 0.005; HD_.tex.repeat.y = 9 * k; HD_.tex.offset.y = 1 - 9 * k % 1;
  for (const g2 of HD_.switches) { g2.userData.up.material.color.setHex(HD_.target ? 0x35c46a : 0x1d4a2c); g2.userData.down.material.color.setHex(HD_.target ? 0x5a1d1d : 0xe0463a); }
  if (was !== HD_.open && HD_.open === HD_.target) stopDoorSound();
}
let doorHum = null;
function doorSound() {
  stopDoorSound(); const S = Music.sfx ? Music.sfx(5.2) : null; if (!S) return; const { ctx, out } = S, t = ctx.currentTime;
  const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 52; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260;
  const b = ctx.createBuffer(1, ctx.sampleRate * 5.2, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(i / ctx.sampleRate * 2 * Math.PI * 9));
  const n = ctx.createBufferSource(); n.buffer = b; const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 900; nf.Q.value = 2;
  const gn = ctx.createGain(); gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(0.09, t + 0.3); gn.gain.setValueAtTime(0.09, t + 4.7); gn.gain.linearRampToValueAtTime(0, t + 5.1);
  o.connect(f); f.connect(gn); n.connect(nf); nf.connect(gn); gn.connect(out); o.start(t); n.start(t); o.stop(t + 5.2); n.stop(t + 5.2); doorHum = { gn, ctx };
}
function stopDoorSound() { if (doorHum) { try { doorHum.gn.gain.cancelScheduledValues(doorHum.ctx.currentTime); doorHum.gn.gain.setTargetAtTime(0, doorHum.ctx.currentTime, 0.08); } catch (e) {} doorHum = null; } }
// the fact sheet, read close up: a card like the flyers, standing still, with a ×
export function openSheet() {
  const L = AIR[lang] || AIR.en; let el = document.querySelector('.air-sheet');
  if (!flyerEl) { showFlyer(); hideFlyer(); }   // the flyers' look (made with the first flyer)
  if (!el) { el = document.createElement('div'); el.className = 'air-sheet jet-flyer'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', L.t); document.body.appendChild(el);
    el.addEventListener('pointerdown', e => e.stopPropagation()); addEventListener('keydown', e => { if (e.key === 'Escape') el.hidden = true; });
    const st = document.createElement('style'); st.textContent = '.air-sheet{left:50%!important;top:50%!important;transform:translate(-50%,-50%)!important;width:min(460px,90vw)!important;max-height:86vh;overflow:auto;text-align:left!important}.air-sheet ul{margin:10px 0 0;padding-left:18px;font:15px/1.4 Georgia,serif;color:#2a2116}.air-sheet li{margin:6px 0}.air-sheet .now{display:block;margin-top:10px;font:700 15px/1.4 Georgia,serif;color:#7a4b12}'; document.head.appendChild(st); }
  el.innerHTML = `<span class="big">${L.t}</span><span class="rest">${L.lead}</span><ul>${L.pts.map(p => `<li>${p}</li>`).join('')}</ul><span class="now">${L.now}</span><hr>${sourcesLink('air')}<button type="button" class="x" aria-label="Close">×</button>`;
  el.querySelector('.x').onclick = () => { el.hidden = true; }; el.hidden = false; el.style.opacity = 1;
}
function park() { J.mode = 'parked'; J.x = PARK.x; J.z = PARK.z; J.y = 0; J.h = PARK.h; J.pitch = J.bank = J.v = 0; J.gear = 0; J.at = 'home'; if (model) { model.visible = true; setGear(model, 0); pose(model, J.x, 0, J.z, J.h, 0, 0); } }

// ---------------------------------------------------------------- up into space (a starry black for now; Mathilda's picture comes)
let spaceM = null;
function space(k) {
  if (!spaceM) {
    if (!k || !group) return;
    spaceM = new THREE.Group(); spaceM.renderOrder = -5;
    const pt = new THREE.TextureLoader().load('st/jet/space-stars.webp'); pt.colorSpace = THREE.SRGBColorSpace; pt.wrapS = THREE.RepeatWrapping; pt.repeat.x = -1;   // Mathilda's planet panorama (seen from inside)
    const sky = new THREE.Mesh(new THREE.SphereGeometry(5200, 48, 24), new THREE.MeshBasicMaterial({ map: pt, color: 0xffffff, side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false })); sky.renderOrder = -5; sky.rotation.y = -Math.PI / 2; spaceM.add(sky);
    const pos = []; for (let i = 0; i < 2600; i++) { const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = 5000; pos.push(Math.sqrt(1 - u * u) * Math.cos(a) * r, Math.abs(u) * r * (Math.random() < 0.85 ? 1 : -0.3), Math.sqrt(1 - u * u) * Math.sin(a) * r); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const st = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false })); st.renderOrder = -4; spaceM.add(st);
    group.parent.add(spaceM); spaceM.userData = { sky, st, planets: null };
    { // 6 Dec (evening): the Earth below you, its curve on the horizon, turning slowly; a thin blue haze round it
      const et = earthTex(); et.anisotropy = 8;
      const earth = new THREE.Mesh(new THREE.SphereGeometry(3000, 96, 48), new THREE.MeshBasicMaterial({ map: et, transparent: true, opacity: 0, fog: false, depthWrite: false, color: new THREE.Color(0.95, 0.97, 1.05) }));
      const haze = new THREE.Mesh(new THREE.SphereGeometry(3070, 64, 32), new THREE.MeshBasicMaterial({ color: 0x5fa8ff, transparent: true, opacity: 0, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      earth.position.y = haze.position.y = -3650; earth.renderOrder = haze.renderOrder = -3; spaceM.add(earth, haze); spaceM.userData.earth = earth; spaceM.userData.haze = haze; }
    // 6 Dec: the eight planets as real spheres, made in Blender from Mathilda's planet picture (3D Manor House/space3d/planets.blend)
    loadJSON('st/jet/Planets.json').then(gl => { const p = gl.scene; p.scale.setScalar(55); p.traverse(o => { if (o.isMesh) { o.material.fog = false; o.frustumCulled = false; if (/ring/i.test(o.name)) { o.material.transparent = true; o.material.side = THREE.DoubleSide; o.material.depthWrite = false; } } });
      p.children.forEach(o => { const r = Math.hypot(o.position.x, o.position.z), an = Math.atan2(o.position.x, -o.position.z) * 2.9; o.position.x = Math.sin(an) * r; o.position.z = -Math.cos(an) * r; });   // spread round the whole sky
      spaceM.add(p); spaceM.userData.planets = p; }).catch(e => console.warn('planets', e));
  }
  spaceM.visible = k > 0.001; spaceM.userData.sky.material.opacity = Math.min(1, k * 1.15); spaceM.userData.st.material.opacity = Math.max(0, Math.min(0.5, k * 0.8 - 0.2)); spaceM.userData.sky.rotation.y = -Math.PI / 2 + performance.now() / 1000 * 0.004;   // the stars drift slowly round
  { const e = spaceM.userData.earth, h = spaceM.userData.haze, a = Math.max(0, Math.min(1, (k - 0.35) / 0.4)); e.material.opacity = a; h.material.opacity = a * 0.35; e.visible = h.visible = a > 0.01; e.rotation.y = performance.now() / 1000 * 0.01; }
  const pl = spaceM.userData.planets; if (pl) { pl.visible = k > 0.15; pl.children.forEach((o, i) => { o.rotation.y = performance.now() / 1000 * (0.05 + i * 0.013); }); }   // each planet turns
  if (opts.onSpace) opts.onSpace(k);
}

// ---------------------------------------------------------------- the panel while flying (like the car's)
function buildHud() {
  hud = document.createElement('section'); hud.className = 'panel heli-hud jet-hud'; hud.hidden = true; hud.setAttribute('aria-label', Names.name('jet'));
  hud.innerHTML = `<b class="hh-read">${Names.name('jet')}</b><div class="hh-row"><button type="button" class="jh-skip">⏭ Skip ahead</button><button type="button" class="jh-home">Take me home</button></div><small>Drag the screen to look around</small>`;
  document.body.appendChild(hud);
  hud.addEventListener('pointerdown', e => e.stopPropagation());
  const st = document.createElement('style'); st.textContent = `
.jet-hud{left:50%!important;transform:translateX(-50%);top:14px;padding:10px 14px 9px;z-index:40!important;position:fixed;display:flex;flex-direction:column;align-items:center;gap:6px}.jet-hud[hidden]{display:none}.jet-hud button{min-height:40px}
body.jet-on header.panel{display:none}
.jet-ov{position:fixed;inset:0;width:100vw;height:100vh;z-index:30;display:none;background:#000;transition:opacity 1.1s}.jet-ov.on{display:block}.jet-ov.out{opacity:0;pointer-events:none}
.jet-cap{position:fixed;left:50%;bottom:118px;transform:translateX(-50%);z-index:35;text-align:center;color:#f6e7c1;font:600 15px/1.35 Georgia,serif;text-shadow:0 1px 8px #000;pointer-events:none;opacity:0;transition:opacity .6s}.jet-cap.on{opacity:1}
.jet-cap b{display:block;font-size:26px;letter-spacing:.02em}.jet-cap .bar{width:240px;height:3px;margin:8px auto 0;background:rgba(255,255,255,.2);border-radius:2px;overflow:hidden}.jet-cap .bar i{display:block;height:100%;width:0;background:#d8b25e}
.jet-pick,.jet-hello{position:fixed;inset:0;z-index:45;display:flex;align-items:center;justify-content:center;background:rgba(5,8,18,.55);backdrop-filter:blur(3px)}
.jet-hello{align-items:flex-end;padding-bottom:22px;background:none;backdrop-filter:none;pointer-events:none}.jet-hello .jet-card{pointer-events:auto;background:linear-gradient(rgba(20,26,44,.9),rgba(11,15,28,.92))}
.jet-pick[hidden],.jet-hello[hidden]{display:none}
.jet-card{background:linear-gradient(#141a2c,#0b0f1c);border:1px solid rgba(216,178,94,.55);border-radius:18px;padding:18px 18px 14px;color:#f3e6c4;max-width:min(720px,94vw);box-shadow:0 20px 60px rgba(0,0,0,.6);font-family:system-ui,sans-serif}
.jet-card h2{margin:0 0 2px;font:600 22px Georgia,serif;color:#f6dc9a}.jet-card p{margin:0 0 12px;font-size:13px;color:rgba(243,230,196,.75)}
.jet-dests{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}
.jet-dest{all:unset;cursor:pointer;border-radius:12px;overflow:hidden;border:1px solid rgba(216,178,94,.35);background:#0d1220;display:flex;flex-direction:column}
.jet-dest:hover,.jet-dest:focus-visible{border-color:#f6dc9a;box-shadow:0 0 0 2px rgba(246,220,154,.35);background:#141b30!important;color:inherit!important}
.jet-dest img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block;background:#05070d}.jet-dest span{padding:8px 10px 10px;font:600 15px Georgia,serif;color:#f6dc9a}.jet-dest small{display:block;font:12px system-ui,sans-serif;color:rgba(243,230,196,.7);margin-top:2px}
.jet-dest.homecard img{background:linear-gradient(160deg,#0a1630,#1d5a5a 60%,#e9eef7)}.jet-dest.spacecard img{background:url(st/jet/t-space.webp) center/cover,#02030a}
.jet-x{all:unset;cursor:pointer;float:right;font-size:20px;color:#f6dc9a;padding:0 4px}
.jet-hello{align-items:flex-end;padding-bottom:110px;background:none;backdrop-filter:none;pointer-events:none}.jet-hello .jet-card{pointer-events:auto;max-width:min(560px,94vw)}
.jet-hello .row{display:flex;flex-wrap:wrap;gap:8px}.jet-hello .row button{all:unset;cursor:pointer;padding:9px 14px;border-radius:999px;border:1px solid rgba(216,178,94,.55);color:#f3e6c4;font:600 13px system-ui,sans-serif}
.jet-hello .row button:hover{background:rgba(246,220,154,.15)}.jet-hello .row button.home{background:#d8b25e;color:#111;border-color:#d8b25e}
.jet-bg{position:fixed;inset:0;z-index:31;object-fit:cover;width:100vw;height:100vh;opacity:0;transition:opacity 1.2s;pointer-events:none}.jet-bg.on{opacity:1}`;
  document.head.appendChild(st);
}

// ---------------------------------------------------------------- choosing where to fly
let pickEl = null;
export function board() {
  if (J.mode !== 'parked' && J.mode !== 'away') return;
  showPick(J.at);
}
function showPick(at) {
  if (!pickEl) { pickEl = document.createElement('div'); pickEl.className = 'jet-pick'; pickEl.hidden = true; document.body.appendChild(pickEl);
    pickEl.addEventListener('pointerdown', e => e.stopPropagation()); pickEl.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') pickEl.hidden = true; }); }
  const list = ['la', 'bondi', 'ng', 'zermatt'].filter(k => k !== at).map(k => DEST[k]); if (at === 'air') at = 'home';
  pickEl.innerHTML = `<div class="jet-card" role="dialog" aria-label="Where to?"><button type="button" class="jet-x" aria-label="Close">×</button><h2>Where shall we fly?</h2><p>${J.mode === 'parked' ? 'You fly the Gulfstream yourself with the arrow keys: ↑ for power on the runway, then ↑ ↓ to climb and descend, ← → to turn.' : 'Choose where to go – the rest of the way flies itself.'}</p><div class="jet-dests">`
    + list.map(d => `<button type="button" class="jet-dest" data-k="${d.key}"><img src="${d.thumb}" alt=""><span>${d.name}<small>${d.place}${at === 'home' ? ' · ' + d.km.toLocaleString('en-GB') + ' km' : ''}</small></span></button>`).join('')
    + (at !== 'home' ? `<button type="button" class="jet-dest homecard" data-k="home"><img alt=""><span>Home<small>Sweden · back to the manor</small></span></button>` : '')
    + (at === 'home' ? `<button type="button" class="jet-dest homecard spacecard" data-k="space"><img alt=""><span>Space<small>Straight up among the planets</small></span></button>` : '')
    + (at === 'home' && J.mode === 'parked' ? `<button type="button" class="jet-dest homecard" data-k="free"><img alt=""><span>Just fly<small>Around the manor – and up into space</small></span></button>` : '') + `</div></div>`;
  pickEl.hidden = false;
  pickEl.querySelector('.jet-x').onclick = () => { pickEl.hidden = true; };
  pickEl.querySelectorAll('.jet-dest').forEach(b => b.onclick = () => { pickEl.hidden = true; go(b.dataset.k); });
  const f = pickEl.querySelector('.jet-dest'); if (f) f.focus();
}
function go(k) {
  J.dest = k === 'free' ? null : DEST[k];
  if (J.mode === 'parked') J.at = 'home';   /* 7 Dec (night): with a destination too, you take off yourself; the autopilot takes over in the climb (update, 'air') */
  if (k === 'space') { fly('space'); return; }
  if (HD_.target === 0) toggleDoor(1);   // 6 Dec: the door rolls up before the jet comes out
  if (J.mode === 'parked') { J.mode = 'taxi'; J.t = 0; J.from = { x: J.x, z: J.z, h: J.h }; J.camYaw = J.h + 2.5; J.camPitch = 0.16; J.thr = 0; hud.hidden = false; setHud(); say('The engines start… taxiing to the runway'); }
  else if (J.mode === 'air') { J.mode = 'flight'; if (model) model.visible = false; flight(J.dest); }
  else { hideHello(); flight(J.dest); }
}
function setHud() {   // the panel's buttons follow what you are doing
  const row = hud.querySelector('.hh-row'), help = hud.querySelector('small'), m = J.mode;
  const b = (cls, txt) => `<button type="button" class="${cls}">${txt}</button>`;
  if (m === 'ground') { row.innerHTML = b('jh-skip', '⏭ Take off for me') + b('jh-home', 'Take me home'); help.textContent = 'Hold ↑ for power · ← → keep it on the runway'; }
  else if (m === 'air') { row.innerHTML = b('jh-space', J.y > 9000 ? '⬇ Back down' : '🚀 To space') + b('jh-pick', '✈ Fly somewhere') + b('jh-land', 'Land at home'); help.textContent = '↑ climb · ↓ descend (fast) · ← → turn · drag to look around'; }   // 6 Dec (evening): one way home up here (it lands on the runway)
  else { row.innerHTML = b('jh-skip', '⏭ Skip ahead') + b('jh-home', 'Take me home'); help.textContent = 'Drag the screen to look around'; }
  const on = (c, f) => { const e = row.querySelector(c); if (e) e.onclick = f; };
  on('.jh-skip', () => skip()); on('.jh-home', () => { if (J.mode === 'away' || J.mode === 'flight') { hideHello(); hideFlyer(); J.mode = 'flight'; setHud(); openOverlay(); overStockholm(); return; }   /* 7 Dec (night): from far away: a few seconds over Stockholm, then home */
    closeOverlay(); hideHello(); hideFlyer(); stopJet(true); park(); hud.hidden = true; space(0); if (opts.onHome) opts.onHome(); });
  on('.jh-go', () => go(J.dest.key)); on('.jh-space', () => { J.lift = J.y > 9000 ? 600 : 15000; setTimeout(setHud, 4200); }); on('.jh-pick', () => showPick('air')); on('.jh-land', () => { hideFlyer(); J.lift = 0; comeHome(true); });
}

// ---------------------------------------------------------------- take-off and landing at the manor
let musicOut = false;
export function update(dt, want = new Set()) {
  document.body.classList.toggle('jet-on', J.mode !== 'parked');
  if ((J.mode !== 'parked') !== musicOut) { musicOut = J.mode !== 'parked'; Music.scene(musicOut ? 'jet' : 'garden'); }   // 6 Dec (evening): the garden's music stops while you fly
  doorTick(dt);
  if (!model || J.mode === 'parked' || J.mode === 'away' || J.mode === 'flight') return;
  J.t += dt;
  const up = want.has('forward'), down = want.has('back'), L = want.has('turnL') || want.has('left'), R = want.has('turnR') || want.has('right');
  const rwStart = { x: RW.x0 - 14, z: RW.z, h: -Math.PI / 2 };
  if (J.mode === 'taxi') {   // out of the hangar, then along to the start of the runway (by itself)
    const T = 9, k = Math.min(1, J.t / T), mid = { x: PARK.x, z: RW.z };
    if (k < 0.45) { const e = ease(k / 0.45); J.x = J.from.x; J.z = J.from.z + (mid.z - J.from.z) * e; J.h = J.from.h; }
    else { const e = ease((k - 0.45) / 0.55); J.x = mid.x + (rwStart.x - mid.x) * e; J.z = mid.z; J.h = wrap(J.from.h + wrap(rwStart.h - J.from.h) * Math.min(1, e * 2.5)); }
    J.v = 6; jetSound(0.3, 6, true, dt);
    if (J.t > T) { J.mode = 'ground'; J.t = 0; J.v = 0; J.thr = 0; J.x = rwStart.x; J.z = rwStart.z; J.h = rwStart.h; setHud(); say('Your turn: hold ↑ for full power down the runway'); }
  } else if (J.mode === 'ground') {   // the take-off run, flown by you
    J.thr = Math.max(0, Math.min(1, J.thr + (up ? 0.7 : down ? -1.5 : -0.15) * dt));
    J.v = Math.max(0, J.v + (J.thr * 7.5 - 0.4 - (down ? 6 : 0)) * dt);
    J.h = wrap(J.h + (R ? 1 : L ? -1 : 0) * 0.35 * dt * Math.max(0.15, 1 - J.v / 110));
    J.x += Math.sin(J.h) * J.v * dt; J.z -= Math.cos(J.h) * J.v * dt;
    if (J.v > 62) J.pitch = Math.min(0.14, J.pitch + dt * 0.1);
    jetSound(0.25 + J.thr * 0.75, J.v, true, dt);
    if (Math.abs(J.z - RW.z) > RW.w / 2 + 2 || J.x < RW.x1 + 5) {   // off the runway: back to the start
      J.v = 0; J.thr = 0; J.pitch = 0; say('Off the runway – back to the start. Keep it between the lights with ← →');
      J.x = rwStart.x; J.z = rwStart.z; J.h = rwStart.h; J.camYaw = J.h;
      if (opts.flash) opts.flash();
    }
    if (J.v > 70) { J.mode = 'air'; J.t = 0; J.bank = 0; J.cruiseTo = 2200; setHud();   /* 7 Dec (evening): it climbs on its own to cruising height */ say(J.dest && J.dest.key !== 'home' ? `Airborne! Keep climbing – the autopilot takes over to ${J.dest.name}` : 'Airborne! ↑ climb · ↓ descend · ← → turn'); }
  } else if (J.mode === 'air') {   // flying, gently: it cannot crash and it never goes too far
    if (J.dest && J.dest.key !== 'home' && J.at === 'home' && (J.y > 380 || J.t > 7)) {   // 7 Dec (night): climbing out – the autopilot takes over to the destination
      say(`Autopilot on – flying you to ${J.dest.name}`); J.mode = 'flight'; if (model) model.visible = false; flight(J.dest); return; }
    J.gear = Math.min(1, J.gear + dt / 3);
    let wantBank = R ? 0.45 : L ? -0.45 : 0;
    const dHome = Math.hypot(J.x - PARK.x, J.z - PARK.z);
    if (dHome > 14000 && !L && !R) { const toHome = Math.atan2(PARK.x - J.x, -(PARK.z - J.z)); wantBank = Math.max(-0.45, Math.min(0.45, wrap(toHome - J.h) * 0.8)); }   // too far out: it turns back by itself
    J.bank += (wantBank - J.bank) * Math.min(1, dt * 1.6);
    J.h = wrap(J.h + J.bank * 0.55 * dt);
    let wantPitch = up ? 0.3 : down ? -0.22 : 0.03;
    if (J.y < 90 && wantPitch < 0.02) wantPitch = 0.04;   // a soft floor: no crashing
    J.pitch += (wantPitch - J.pitch) * Math.min(1, dt * 1.1);
    const cruise = 240 + Math.min(1, J.y / 3000) * 90; J.v += (cruise - J.v) * Math.min(1, dt * 0.8);   // 7 Dec (evening): faster: about 860 km/h low, 1,190 km/h high up
    // 6 Dec: quick to climb and descend – about 160 m a second, faster the higher you are; the rocket button flies you straight up or down
    let vy = up ? 160 + J.y * 0.12 : down ? -(160 + J.y * 0.12) : 0;
    const auto = J.dest && J.dest.key !== 'home' && J.at === 'home';   /* 7 Dec (night): heading for a destination, the climb carries on even after ↑ */
    if ((up || down) && !auto) J.cruiseTo = 0; else if (J.cruiseTo && !J.lift && !up) { const d = J.cruiseTo - J.y; vy = Math.sign(d) * Math.min(Math.abs(d) * 0.5, 180); if (Math.abs(d) < 20) J.cruiseTo = 0; J.pitch += ((d > 0 ? 0.22 : 0) - J.pitch) * Math.min(1, dt * 1.5); }   // the climb to cruising height (any ↑ / ↓ takes over)
    if (J.lift) { const d = J.lift - J.y; vy = Math.sign(d) * Math.min(Math.abs(d) * 1.2, 4500); if (Math.abs(d) < 30) J.lift = 0; J.pitch += ((d > 0 ? 0.3 : -0.2) - J.pitch) * Math.min(1, dt * 2); }
    J.y = Math.max(60, J.y + vy * dt);
    const hv = Math.cos(J.pitch) * J.v; J.x += Math.sin(J.h) * hv * dt; J.z -= Math.cos(J.h) * hv * dt;
    jetSound(up ? 0.95 : down ? 0.45 : 0.7, J.v, false, dt);
    space(Math.max(0, Math.min(1, (J.y - 2500) / 9000)));
  } else if (J.mode === 'approach') {   // home: in low over the forest, from the west, and down onto the runway
    const tdX = RW.x1 + 70;
    J.v = Math.max(68, J.v - 2 * dt); J.x += J.v * dt; J.h = Math.PI / 2; J.z += (RW.z - J.z) * Math.min(1, dt);
    const dist = tdX - J.x; J.y = Math.max(0, dist * Math.tan(0.06)); J.pitch = J.y < 6 ? 0.08 : 0.04; J.gear = 0; J.bank = 0;
    jetSound(0.4, J.v, false, dt);
    if (J.y <= 0.01) { J.mode = 'rollout'; J.t = 0; J.pitch = 0.06; say('Touchdown – welcome home'); }
  } else if (J.mode === 'rollout') {
    J.pitch = Math.max(0, J.pitch - dt * 0.08); J.v = Math.max(0, J.v - 8.5 * dt); J.x += J.v * dt; J.h = Math.PI / 2;
    jetSound(J.t < 4 ? 0.62 : 0.28, J.v, true, dt);   // reverse thrust, then idle
    if (J.v <= 0.5) { J.mode = 'taxihome'; J.t = 0; J.from = { x: J.x, z: J.z, h: J.h }; }
  } else if (J.mode === 'taxihome') {   // along to the hangar, turn nose out, and back in (quicker than real life)
    const T = 9, k = Math.min(1, J.t / T), mid = { x: PARK.x, z: RW.z };
    if (k < 0.5) { const e = ease(k / 0.5); J.x = J.from.x + (mid.x - J.from.x) * e; J.z = J.from.z + (mid.z - J.from.z) * e; J.h = Math.PI / 2; }
    else if (k < 0.65) { J.x = mid.x; J.z = mid.z; J.h = Math.PI / 2 + (Math.PI / 2) * ease((k - 0.5) / 0.15); }
    else { const e = ease((k - 0.65) / 0.35); J.x = mid.x; J.z = mid.z + (PARK.z - mid.z) * e; J.h = PARK.h; }
    J.v = 8; jetSound(k < 0.95 ? 0.3 : 0, 8, true, dt);
    if (J.t > T + 0.4) { jetSound(0, 0, true, dt); stopJet(); park(); hud.hidden = true; say(`${Names.name('jet')} · back in the hangar`); if (opts.onHome) opts.onHome(); return; }
  }
  setGear(model, J.gear);
  { const fl = floatK(), ft = performance.now() / 1000;   // 6 Dec: a floating feel in the air, weightless up in space
    pose(model, J.x, J.y + fl * 1.6 * Math.sin(ft * 0.6), J.z, J.h, J.pitch + fl * 0.035 * Math.sin(ft * 0.45), J.bank + fl * 0.07 * Math.sin(ft * 0.37)); }
  hud.querySelector('.hh-read').textContent = J.mode === 'taxi' ? 'Taxiing to the runway' : J.mode === 'ground' ? `Take-off run · ${Math.round(J.v * 3.6)} km/h · power ${Math.round(J.thr * 100)} %` : J.mode === 'air' ? (J.y > 8000 ? `Space · ${Math.round(J.y / 1000)} km up` : `${(Math.round(J.y / 100) * 100).toLocaleString('en-GB')} m · ${Math.round(J.v * 3.6)} km/h`) : J.mode === 'roll' ? `Take-off roll · ${Math.round(J.v * 3.6)} km/h` : J.mode === 'climb' ? `Climbing · ${Math.round(J.y)} m` : J.mode === 'approach' ? `Landing at home · ${Math.round(J.y)} m` : J.mode === 'rollout' ? `Touchdown · ${Math.round(J.v * 3.6)} km/h` : 'Back to the stand';
}
function floatK() { return J.mode === 'air' ? Math.min(1, 0.3 + Math.max(0, J.y - 1500) / 7000) : 0; }   // gentle low down, full in space
export function camera(cam, look, dragging) {
  if (!model || J.mode === 'parked') return;
  J.camYaw += look.dyaw; J.camPitch = Math.max(-0.05, Math.min(1.0, J.camPitch + look.dpitch));
  if (!dragging) J.camYaw += wrap(J.h - J.camYaw) * Math.min(1, (J.mode === 'taxi' ? 0.25 : 0.9) / 60);
  const dist = 44, back = new THREE.Vector3(-Math.sin(J.camYaw), 0, Math.cos(J.camYaw));
  cam.position.set(J.x, J.y + 3, J.z).addScaledVector(back, dist * Math.cos(J.camPitch)); cam.position.y += dist * Math.sin(J.camPitch) + 4;
  const fl = floatK(), ft = performance.now() / 1000;
  if (fl) { cam.position.x += fl * 1.4 * Math.sin(ft * 0.33); cam.position.y += fl * 1.8 * Math.sin(ft * 0.41 + 1); cam.position.z += fl * 1.1 * Math.sin(ft * 0.29 + 2); }
  cam.lookAt(J.x + Math.sin(J.h) * 6, J.y + 3, J.z - Math.cos(J.h) * 6);
  if (fl) cam.rotateZ(fl * 0.045 * Math.sin(ft * 0.23));   // a slow sway, as if floating
  if (spaceM) spaceM.position.copy(cam.position);
}
export function abort() { if (homeFilm) { homeFilm.onended = null; clearTimeout(homeFilm._t); homeFilm.classList.remove('on'); homeFilm.pause(); } hideFlyer(); space(0); closeOverlay(); hideHello(); if (pickEl) pickEl.hidden = true; stopJet(true); if (hud) hud.hidden = true; document.body.classList.remove('jet-on'); park(); }
function skip() {
  if (J.mode === 'taxi' || J.mode === 'ground') { J.mode = 'air'; J.x = RW.x0 - 260; J.z = RW.z; J.h = -Math.PI / 2; J.y = 120; J.v = 95; J.pitch = 0.1; J.gear = 1; J.bank = 0; J.cruiseTo = 2200; setHud(); say('Airborne! ↑ climb · ↓ descend · ← → turn'); }
  else if (J.mode === 'approach' || J.mode === 'rollout' || J.mode === 'taxihome') { J.mode = 'taxihome'; J.t = 9; J.from = { x: PARK.x, z: PARK.z, h: PARK.h }; }
  else if (O && O.phase) O.skip = true;
}

// ---------------------------------------------------------------- the flight and the arrival (a second, simple picture)
let O = null;
export function overlayOn() { return !!(O && O.on); }
function overlay() {
  if (O) return O;
  const c = document.createElement('canvas'); c.className = 'jet-ov'; document.body.appendChild(c);
  const r = new THREE.WebGLRenderer({ canvas: c, antialias: true }); r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(48, 1, 0.5, 9000);
  scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x3a3040, 1.6)); const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(-300, 400, 200); scene.add(sun);
  // the sky: a gradient dome
  const skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(6000, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: skyU,
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 low; varying vec3 p; void main(){ float h = p.y; vec3 c = h > 0.0 ? mix(mid, top, pow(clamp(h,0.0,1.0),0.6)) : mix(mid, low, clamp(-h*3.0,0.0,1.0)); gl_FragColor = vec4(c,1.0); }' }));
  scene.add(sky);   // (hidden while the picture of the place fills the view)
  // the cloud sea
  const ct = document.createElement('canvas'); ct.width = ct.height = 512; { const g = ct.getContext('2d'); g.clearRect(0, 0, 512, 512); let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 260; i++) { const x = rnd() * 512, y = rnd() * 512, rr = 20 + rnd() * 70, a = 0.05 + rnd() * 0.12; for (const [dx, dy] of [[0, 0], [512, 0], [-512, 0], [0, 512], [0, -512]]) { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rr); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x + dx - rr, y + dy - rr, rr * 2, rr * 2); } } }
  const cloudTex = new THREE.CanvasTexture(ct); cloudTex.wrapS = cloudTex.wrapT = THREE.RepeatWrapping; cloudTex.repeat.set(10, 10);
  const clouds = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, depthWrite: false, opacity: 0.95, fog: false }));
  clouds.rotation.x = -Math.PI / 2; clouds.position.y = -90; scene.add(clouds);
  const clouds2 = clouds.clone(); clouds2.material = clouds.material.clone(); clouds2.position.y = -140; clouds2.material.opacity = 0.7; scene.add(clouds2);
  // the ground at night (the candlelight film)
  const video = document.createElement('video'); video.muted = true; video.loop = true; video.playsInline = true; video.crossOrigin = 'anonymous';
  const vtex = new THREE.VideoTexture(video); vtex.colorSpace = THREE.SRGBColorSpace;
  const groundV = new THREE.Mesh(new THREE.PlaneGeometry(2400, 1350), new THREE.MeshBasicMaterial({ map: vtex, toneMapped: false })); groundV.rotation.x = -Math.PI / 2; groundV.position.y = -260; groundV.visible = false; scene.add(groundV);
  // the picture of the place you land in
  const back = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ toneMapped: false, depthWrite: false })); back.visible = false; back.renderOrder = -1; scene.add(back);
  const jetM = model ? model.clone(true) : new THREE.Group(); setGear(jetM, 1); scene.add(jetM);
  const cap = document.createElement('div'); cap.className = 'jet-cap'; cap.innerHTML = '<b></b><span></span><div class="bar"><i></i></div>'; document.body.appendChild(cap);
  O = { c, r, scene, cam, sky, skyU, clouds, clouds2, cloudTex, video, vtex, groundV, back, jetM, cap, on: false, phase: null, t: 0, texs: {} };
  addEventListener('resize', () => size());
  return O;
}
function size() { if (!O) return; const w = innerWidth, h = innerHeight; O.r.setSize(w, h, false); O.cam.aspect = w / h; O.cam.updateProjectionMatrix(); }
function tex(url) { if (!O.texs[url]) { const t = new THREE.TextureLoader().load(url); t.colorSpace = THREE.SRGBColorSpace; O.texs[url] = t; } return O.texs[url]; }
function openOverlay() { overlay(); clearTimeout(O.outT); O.c.classList.remove('out'); if (!O.jetM.children.length && model) { O.scene.remove(O.jetM); O.jetM = model.clone(true); O.jetM.visible = true; setGear(O.jetM, 1); O.scene.add(O.jetM); } O.on = true; O.c.classList.add('on'); size(); hud.hidden = false; if (!O.raf) loop(); }
// 7 Dec: every flyer is a light bulb now: over the place you fly to, a glowing bulb in the corner holds its fact
let bulbEl = null;
function factBulb(d) {
  if (!bulbEl) { bulbEl = document.createElement('button'); bulbEl.type = 'button'; bulbEl.className = 'jet-bulb'; bulbEl.setAttribute('aria-label', 'A fact about this place');
    bulbEl.innerHTML = '<svg viewBox="0 0 64 88" width="44" height="60" aria-hidden="true"><defs><radialGradient id="jbg" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#fffbe0"/><stop offset=".55" stop-color="#ffe27a"/><stop offset="1" stop-color="#f0b43c"/></radialGradient></defs><path d="M32 4C17 4 7 15 7 29c0 10 6 16 10 21 3 4 4 7 4 11h22c0-4 1-7 4-11 4-5 10-11 10-21C57 15 47 4 32 4z" fill="url(#jbg)"/><rect x="21" y="64" width="22" height="6" rx="2" fill="#b9a27a"/><rect x="22" y="72" width="20" height="6" rx="2" fill="#a08a64"/><path d="M27 82h10" stroke="#8a7452" stroke-width="5" stroke-linecap="round"/></svg><span>Click the bulb</span>';
    const st = document.createElement('style'); st.textContent = '.jet-bulb{position:fixed;right:22px;top:84px;z-index:37;display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:0;cursor:pointer;color:#fff3c8;font:600 12px Georgia,serif;text-shadow:0 1px 3px #000;filter:drop-shadow(0 0 14px rgba(255,214,90,.85));animation:jbp 1.8s ease-in-out infinite}.jet-bulb[hidden]{display:none}@keyframes jbp{50%{filter:drop-shadow(0 0 26px rgba(255,224,110,1));transform:translateY(-3px)}}@media (max-width:600px){.jet-bulb{top:70px;right:12px}.jet-bulb svg{width:36px;height:50px}}';
    document.head.appendChild(st); document.body.appendChild(bulbEl); bulbEl.addEventListener('pointerdown', e => e.stopPropagation()); }
  bulbEl.onclick = e => { e.stopPropagation(); const keep = FLYER_MS; FLYER_MS = 12000; showFlyer(d.fact[0] || FLYER, d.fact[1], d.fact[2]); FLYER_MS = keep; };
  bulbEl.hidden = false;
}
function hideFactBulb() { if (bulbEl) bulbEl.hidden = true; }
function closeOverlay() { hideFactBulb(); if (!O) return; O.on = false;   // 6 Dec (evening): the place fades away as you leave it, instead of vanishing
  if (O.c.classList.contains('on')) { O.c.classList.add('out'); clearTimeout(O.outT); O.outT = setTimeout(() => { if (!O.on) O.c.classList.remove('on', 'out'); }, 1150); } O.cap.classList.remove('on'); O.phase = null; try { O.video.pause(); } catch (e) {} if (O.bgEl) O.bgEl.classList.remove('on'); }
let last = 0;
function loop() {
  O.raf = requestAnimationFrame(loop);
  if (!O.on) { cancelAnimationFrame(O.raf); O.raf = 0; return; }
  const now = performance.now(), dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
  O.t += dt; if (O.phase) O.phase(dt);
  O.r.render(O.scene, O.cam);
}
// above the clouds, towards d
function flight(d) {
  openOverlay(); J.mode = 'flight'; J.dest = d; setHud();
  if (d.arrive) { tex(d.arrive); tex(d.welcome); }   // ready by the time we land
  const from = J.at, cs = d.sky.map(c => new THREE.Color(c)); O.skyU.top.value.copy(cs[0]); O.skyU.mid.value.copy(cs[2]); O.skyU.low.value.copy(cs[1]);
  const night = d.key === 'ng' || d.key === 'home';
  O.clouds.visible = O.clouds2.visible = !!d.cloud; if (d.cloud) { O.clouds.material.color.set(d.cloud); O.clouds2.material.color.set(d.cloud); }
  O.groundV.visible = !!d.video; if (d.video) { O.video.loop = true; O.video.playbackRate = 1; if (!O.video.src.endsWith(d.video)) O.video.src = d.video; O.video.play().catch(() => {}); O.groundV.material.color.setScalar(2.2); }
  O.back.visible = false; O.sky.visible = true; O.jetM.visible = true; setGear(O.jetM, 1); if (O.tw) O.tw.visible = false;
  hud.querySelector('.hh-read').textContent = d.key === 'home' ? 'Flying home' : d.to || `Flying to ${d.name}`;
  O.cap.querySelector('b').textContent = d.key === 'home' ? 'Flying home to Sweden' : d.to || `Flying to ${d.name}`;
  O.cap.querySelector('span').textContent = d.key === 'home' ? 'Back to the manor in the snow' : d.place + (from === 'home' ? ` · ${d.km.toLocaleString('en-GB')} km` : '');
  O.cap.classList.add('on'); const bar = O.cap.querySelector('.bar i');
  const T = d.key === 'home' ? 1.2 : 3;   /* 7 Dec (night): home is quick */ O.t = 0; O.skip = false;
  O.phase = dt => {
    const k = Math.min(1, O.t / T);
    O.cloudTex.offset.x -= dt * 0.035; O.clouds2.material.map && (O.clouds2.material.map.offset.x -= dt * 0.02);
    if (O.groundV.visible) O.groundV.position.x = 300 - O.t * 50;
    const a = O.t * 0.18 + 0.6, rr = 52;
    O.cam.position.set(Math.cos(a) * rr, 9 + Math.sin(O.t * 0.3) * 4, Math.sin(a) * rr); O.cam.lookAt(0, 0, 0);
    pose(O.jetM, 0, Math.sin(O.t * 0.9) * 0.6, 0, -Math.PI / 2, 0.02, Math.sin(O.t * 0.5) * 0.06);
    jetSound(0.72, 230, false, dt); bar.style.width = (k * 100) + '%';
    if (k >= 1 || O.skip) { O.cap.classList.remove('on'); if (d.key === 'home') overStockholm(); else flyover(d); }
  };
}
// low over the place in its picture, a turn, and away again
function flyover(d) {
  O.clouds.visible = O.clouds2.visible = false; O.groundV.visible = false;
  if (d.sky) { const cs = d.sky.map(c => new THREE.Color(c)); O.skyU.top.value.copy(cs[0]); O.skyU.mid.value.copy(cs[2]); O.skyU.low.value.copy(cs[1]); }   // 7 Dec (late evening): the place's sky, for the climb out (also when you come straight from the Jump menu)
  const t = tex(d.arrive); O.back.material.map = t; O.back.material.opacity = 1; O.back.material.transparent = false; O.back.material.needsUpdate = true; O.back.visible = true; O.sky.visible = false;
  if (d.film) { O.video.src = d.film; O.video.loop = !d.once; O.video.onloadedmetadata = () => { O.video.playbackRate = d.once ? Math.max(0.5, O.video.duration / 9) : 1; };   // 6 Dec: Santa Monica's drone flight plays once, slowed to the length of the pass
    O.video.play().then(() => { O.back.material.map = O.vtex; O.back.material.needsUpdate = true; }).catch(() => {}); }   // 6 Dec: Bondi from the drone (the picture until the film runs)
  hud.querySelector('.hh-read').textContent = d.over || `Flying low over ${d.name}`;
  O.cam.position.set(0, 0, 0); O.cam.rotation.set(0, 0, 0); O.cam.fov = 48; O.cam.updateProjectionMatrix();
  const D = 2400, vh = 2 * D * Math.tan(THREE.MathUtils.degToRad(O.cam.fov / 2)), vw = vh * O.cam.aspect;
  const img = t.image, ar = img && img.width ? img.width / img.height : 2;
  let pw = vw, ph = vw / ar; if (ph < vh) { ph = vh; pw = vh * ar; }
  O.back.scale.set(pw, ph, 1); O.back.position.set(0, 0, -D);
  twinkles(d, pw, ph, D); if (O.tw) O.tw.visible = true;
  // the path: from behind you, low over the place, a wide turn above it, and back out over your head
  const at = (u, v, depth) => new THREE.Vector3((u - 0.5) * pw * depth / D, (0.5 - v) * ph * depth / D, -depth);
  const P = [new THREE.Vector3(16, -3, 12), at(d.land[0], d.land[1] - 0.06, 260), at(d.land[0] + 0.25, d.land[1] - 0.2, 700), at(d.land[0] - 0.22, d.land[1] - 0.28, 420)];   // 6 Dec (evening): the turn ends in front of you, and the jet flies on circling (cruise)
  const C = at(d.land[0], 0.5, 300); C.x *= 0.3; C.y = 30;   // the circle: in front, above the middle of the picture
  const bez = k => { const u = 1 - k; return P[0].clone().multiplyScalar(u * u * u).add(P[1].clone().multiplyScalar(3 * u * u * k)).add(P[2].clone().multiplyScalar(3 * u * k * k)).add(P[3].clone().multiplyScalar(k * k * k)); };
  const T = 9; O.t = 0; O.skip = false; O.jetM.visible = false; O.pic = { pw, ph, D };   // 7 Dec (late evening): no jet in the picture – you are in the plane (Mathilda)
  O.cap.querySelector('b').textContent = d.name; O.cap.querySelector('span').textContent = d.over ? d.place : 'Flying low over ' + d.place; O.cap.querySelector('.bar i').style.width = '100%'; O.cap.classList.add('on');
  if (d.fact) factBulb(d); else hideFactBulb();   // 7 Dec: the fact waits in a glowing bulb; it opens when you click it
  O.phase = dt => {   /* a slow glide in towards the place, climbing a little, with the gentle sway and bank of a plane */
    const k = Math.min(1, O.t / T), e = k * k * (3 - 2 * k);
    inPlane(e, O.t);
    if (O.tw) O.tw.material.uniforms.t.value = O.t;
    jetSound(0.62, 110, false, dt);
    if (O.t > 4) O.cap.classList.remove('on');
    if (k >= 1 || O.skip) { hover(); afterFlyover(d); }
  };
}
// 7 Dec (late evening): the view from the plane over a place: e (0..1) how far in, t the time for the sway
function inPlane(e, t) {
  const P = O.pic; if (!P) return;
  O.cam.position.set(Math.sin(t * 0.33) * P.pw * 0.004, e * P.ph * 0.04 + Math.sin(t * 0.7) * P.ph * 0.002, -e * P.D * 0.18);
  O.cam.rotation.set(-0.012 * e + Math.sin(t * 0.45) * 0.006, Math.sin(t * 0.21) * 0.01, Math.sin(t * 0.5) * 0.022);
}
function hover() {   // while you choose where to go next, the plane keeps flying gently over the place
  O.phase = dt => { inPlane(1, O.t); if (O.tw) O.tw.material.uniforms.t.value = O.t; jetSound(0.6, 110, false, dt); };
}
// leaving: the plane climbs, the place sinks away below and you fly out over the horizon into the sky, then on
function riseOut(next) {
  hideHello(); hideFlyer(); hideFactBulb(); O.cap.classList.remove('on');
  const P = O.pic; if (!O.on || !P || !O.back.visible) { next(); return; }
  O.sky.renderOrder = -1; O.sky.visible = true;   /* drawn first, so it stays behind the picture and shows above it as you climb */
  const y0 = O.cam.position.y, z0 = O.cam.position.z, rx = O.cam.rotation.x, t0 = O.t; let done = false;
  O.phase = dt => {
    const k = Math.min(1, (O.t - t0) / 1.6), e = k * k;
    O.cam.position.set(O.cam.position.x * (1 - k), y0 + e * P.ph * 1.15, z0 - e * P.D * 0.12);
    O.cam.rotation.set(rx + e * 0.22, O.cam.rotation.y * (1 - k), O.cam.rotation.z * (1 - k));
    if (O.tw) O.tw.visible = k < 0.5;
    O.back.material.transparent = true; O.back.material.opacity = 1 - Math.max(0, (k - 0.3) / 0.7) ** 1.5;   /* the place fades into the sky as it sinks away */
    jetSound(0.66 + e * 0.2, 150 + e * 80, false, dt);
    if (k >= 1 && !done) { done = true; O.back.visible = false; next(); }
  };
}
function twinkles(d, pw, ph, D) {   // the candles in the picture flicker
  if (O.tw) { O.scene.remove(O.tw); O.tw.geometry.dispose(); O.tw = null; }
  if (!d.lights) return;
  const pos = [], seed = [], size = [];
  for (const [u, v, b] of d.lights) { pos.push((u - 0.5) * pw * 0.995, (0.5 - v) * ph * 0.995, -D * 0.995); seed.push(Math.random() * 100); size.push(18 + b * 26); }
  for (let i = 0; i < 90; i++) { const [u, v] = d.lights[Math.floor(Math.random() * d.lights.length)]; pos.push((u - 0.5 + (Math.random() - 0.5) * 0.04) * pw, (0.5 - v + (Math.random() - 0.5) * 0.04) * ph, -D * 0.995); seed.push(Math.random() * 100); size.push(8 + Math.random() * 10); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 1)); g.setAttribute('size', new THREE.Float32BufferAttribute(size, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: innerHeight / 900 } },
    vertexShader: 'attribute float seed; attribute float size; uniform float t; uniform float k; varying float f; void main(){ f = 0.55 + 0.25*sin(t*7.0+seed) + 0.2*sin(t*13.0+seed*3.1) + 0.12*sin(t*2.1+seed*0.7); vec4 mv = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*mv; gl_PointSize = size*k*(0.75+0.35*f); }',
    fragmentShader: 'varying float f; void main(){ vec2 c = gl_PointCoord-0.5; float r = length(c); float a = smoothstep(0.5,0.0,r); float core = smoothstep(0.16,0.0,r); gl_FragColor = vec4(vec3(1.0,0.72,0.28)*a*f + vec3(1.0,0.95,0.8)*core*f, a*f); }' });
  O.tw = new THREE.Points(g, m); O.tw.renderOrder = 2; O.scene.add(O.tw);
}
let helloEl = null, homeTimer = 0;
function cruise(c, p0, v0) {   // 6 Dec (evening): after the pass the jet keeps flying, in wide circles over the place
  const S = 90, RX = 75, RZ = 120, R = (RX + RZ) / 2, p = p0.clone(), v = (v0.lengthSq() > 1e-6 ? v0 : new THREE.Vector3(-1, 0, 0)).setLength(S); let a = Math.atan2(p.z - c.z, p.x - c.x), prevH = null;
  O.jetM.visible = true;
  O.phase = dt => {
    a += dt * S / R;
    const tgt = new THREE.Vector3(c.x + Math.cos(a + 0.6) * RX, c.y + Math.sin(O.t * 0.4) * 8, c.z + Math.sin(a + 0.6) * RZ);
    v.lerp(tgt.sub(p).setLength(S), Math.min(1, dt * 1.2)).setLength(S); p.addScaledVector(v, dt);
    const h = Math.atan2(v.x, -v.z), pitch = Math.atan2(v.y, Math.hypot(v.x, v.z));
    const turn = prevH === null ? 0 : wrap(h - prevH) / Math.max(dt, 1e-3); prevH = h;
    pose(O.jetM, p.x, p.y, p.z, h, pitch * 0.6, Math.max(-0.7, Math.min(0.7, turn * 0.9)));
    if (O.tw) O.tw.material.uniforms.t.value = O.t;
    jetSound(0.55 + Math.max(0, 1 - p.length() / 400) * 0.3, 110, false, dt);
  };
}
function afterFlyover(d) {   // a short card at the bottom while the jet flies on: fly on, over Stockholm, or home
  J.at = d.key; J.mode = 'away';
  jetSound(0.5, 120, false, 0.016);
  if (!helloEl) { helloEl = document.createElement('div'); helloEl.className = 'jet-hello'; document.body.appendChild(helloEl); helloEl.addEventListener('pointerdown', e => e.stopPropagation()); }
  const others = ['la', 'bondi', 'ng', 'zermatt'].filter(k => k !== d.key).map(k => DEST[k]);
  helloEl.innerHTML = `<div class="jet-card" role="dialog" aria-label="${d.name}"><h2>${d.name}</h2><p>${d.place} · ${d.line}</p><div class="row">`
    + others.map(o => `<button type="button" data-k="${o.key}">✈ Fly on to ${o.name}</button>`).join('') + `<button type="button" data-k="stockholm">✈ Fly home over Stockholm</button><button type="button" class="home" data-k="home">Fly home to Sweden <span class="cd"></span></button></div></div>`;
  helloEl.hidden = false; hud.querySelector('.hh-read').textContent = `${d.over || 'Over ' + d.name} · heading home soon`;
  helloEl.querySelectorAll('button').forEach(b => b.onclick = () => { clearInterval(homeTimer); const k = b.dataset.k; riseOut(() => { if (k === 'home') quickHome(); else if (k === 'stockholm') homeViaStockholm(); else go(k); }); });   // 7 Dec (late evening): climb out of the picture first
  let n = 8; const cd = helloEl.querySelector('.cd'); cd.textContent = `(${n})`;   // 6 Dec (evening): time to choose before it turns for home
  clearInterval(homeTimer); homeTimer = setInterval(() => { n--; if (cd) cd.textContent = `(${n})`; if (n <= 0) { clearInterval(homeTimer); if (J.mode === 'away') riseOut(quickHome); } }, 1000);
}
// a flyer gliding over Africa (in the visitor's language)
const FLYER = {
  en: ['Around 655 million', 'people in the world live without electricity.'], sv: ['Omkring 655 miljoner', 'människor i världen lever utan elektricitet.'],
  de: ['Rund 655 Millionen', 'Menschen weltweit leben ohne Strom.'], fi: ['Noin 655 miljoonaa', 'ihmistä maailmassa elää ilman sähköä.'],
  nb: ['Rundt 655 millioner', 'mennesker i verden lever uten strøm.'], da: ['Omkring 655 millioner', 'mennesker i verden lever uden elektricitet.'],
  es: ['Alrededor de 655 millones', 'de personas en el mundo viven sin electricidad.'], pt: ['Cerca de 655 milhões', 'de pessoas no mundo vivem sem eletricidade.']
};
// 6 Dec: the sources are on their own page (thesantatree.com/sources); each fact box links to its part of it
const SRC_WORD = { en: 'Sources', sv: 'Källor', de: 'Quellen', fi: 'Lähteet', nb: 'Kilder', da: 'Kilder', es: 'Fuentes', pt: 'Fontes' };
const SRC_KEY = s => s[0] === '#' ? s.slice(1) : /forests/i.test(s) ? 'forests' : /insulin/i.test(s) ? 'insulin' : /antivenom|snake/i.test(s) ? 'antivenom' : /children/i.test(s) ? 'children' : /cancer/i.test(s) ? 'cancer' : /single parent/i.test(s) ? 'parents' : /street children/i.test(s) ? 'streets' : /stray dogs/i.test(s) ? 'dogs' : /ocean plastic/i.test(s) ? 'plastic' : /playfulness/i.test(s) ? 'play' : /SDG7|electric/i.test(s) ? 'electricity' : /UNICEF|water/i.test(s) ? 'water' : /UNEP|sand/i.test(s) ? 'sand' : /NOAA|coral/i.test(s) ? 'coral' : /WGMS|glacier/i.test(s) ? 'glaciers' : /Ipsos|santa/i.test(s) ? 'santa' : /air|WHO 2022/i.test(s) ? 'air' : '';
export function sourcesLink(s) { const k = SRC_KEY(s || ''), base = 'sources.html'; return `<a class="src" href="${base}${k ? '#' + k : ''}" target="_blank" rel="noopener">${SRC_WORD[lang] || SRC_WORD.en} ↗</a>`; }   // 6 Dec (night): beside the page, in the same folder (on thesantatree.com: /hope/sources.html via the plugin's folder)
let flyerEl = null, flyerRaf = 0, FLYER_MS = 12000, flyerHold = false;
export function flyerTime(ms) { FLYER_MS = ms; }
export function showFlyer(texts = FLYER, source = 'Tracking SDG7 · Energy Progress Report 2026', icon = 'candle') {   // 6 Dec: also used by the water pump
  if (!flyerEl) {
    flyerEl = document.createElement('div'); flyerEl.className = 'jet-flyer'; flyerEl.setAttribute('role', 'note'); document.body.appendChild(flyerEl);
    flyerEl.addEventListener('pointerdown', e => e.stopPropagation()); flyerEl.addEventListener('pointerenter', () => { flyerHold = true; }); flyerEl.addEventListener('pointerleave', () => { flyerHold = false; }); addEventListener('keydown', e => { if (e.key === 'Escape' && !flyerEl.hidden) hideFlyer(); });
    const st = document.createElement('style'); st.textContent = `
.jet-flyer{position:fixed;left:0;top:0;z-index:36;width:min(340px,78vw);padding:22px 24px 16px;border-radius:6px;pointer-events:auto;color:#2a2116;
  background:radial-gradient(120% 90% at 30% 20%,#fffaf0,#f3e6c8 70%,#e9d6ad);box-shadow:0 18px 40px rgba(0,0,0,.55),inset 0 0 0 1px rgba(160,120,50,.35),inset 0 0 0 7px #fbf3e0,inset 0 0 0 8px rgba(184,140,60,.55);
  transform-origin:50% 0;will-change:transform;font-family:Georgia,'Times New Roman',serif;text-align:center}
.jet-flyer svg{display:block;margin:0 auto 8px;width:34px;height:44px}
.jet-flyer .lead{display:block;margin:0 0 10px;font:italic 17px/1.3 Georgia,serif;color:#8a2a1e}
.jet-flyer .big{display:block;font:700 30px/1.08 Georgia,serif;letter-spacing:.01em;color:#7a4b12}
.jet-flyer .rest{display:block;margin-top:6px;font:italic 17px/1.35 Georgia,serif;color:#3a2c1a}
.jet-flyer .more{display:block;margin-top:8px;font:14px/1.35 Georgia,serif;color:#5a4426}
.jet-flyer hr{border:0;height:1px;margin:12px auto 8px;width:60%;background:linear-gradient(90deg,transparent,#b8893c,transparent)}
.jet-flyer .x{position:absolute;top:6px;right:6px;width:34px;height:34px;border:1.5px solid #b8893c;border-radius:50%;background:#fbf3df;color:#7a4b12;font:700 22px/1 system-ui,sans-serif;box-shadow:0 1px 4px rgba(0,0,0,.2);cursor:pointer;display:flex;align-items:center;justify-content:center}.jet-flyer .x:hover,.jet-flyer .x:focus-visible{background:rgba(122,75,18,.28);outline:none}
.jet-flyer a.src{display:inline-block;font:12px/1.3 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#7a5b28;text-decoration:underline;text-underline-offset:3px}.jet-flyer a.src:hover,.jet-flyer a.src:focus-visible{color:#3a2a10}
.jet-flyer small{display:block;font:11px/1.3 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#7a6440}`;
    document.head.appendChild(st);
  }
  const [big, rest, more, lead] = texts[lang] || texts.en;
  const art = icon === 'paw'   // 6 Dec: a paw print
    ? `<svg viewBox="0 0 34 44" aria-hidden="true"><g fill="#8a5a2e"><ellipse cx="17" cy="29" rx="8" ry="6.5"/><ellipse cx="8" cy="20" rx="3.2" ry="4"/><ellipse cx="14" cy="14.5" rx="3.2" ry="4.2"/><ellipse cx="20" cy="14.5" rx="3.2" ry="4.2"/><ellipse cx="26" cy="20" rx="3.2" ry="4"/></g></svg>`
    : icon === 'family'   // 6 Dec: a parent holding a child's hand
    ? `<svg viewBox="0 0 34 44" aria-hidden="true"><circle cx="12" cy="9" r="4" fill="#c0392b"/><path d="M6 40V24c0-5 3-8 6-8s6 3 6 8v16" fill="#d9493a" stroke="#7a1f17"/><circle cx="25" cy="21" r="3" fill="#e8a33a"/><path d="M21 40v-9c0-3 2-5 4-5s4 2 4 5v9" fill="#f0c060" stroke="#a07a20"/><path d="M17 27c2 1 3 1 5 1" stroke="#7a1f17" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`
    : icon === 'heart'   // 6 Dec: a heart held in two hands
    ? `<svg viewBox="0 0 34 44" aria-hidden="true"><path d="M17 30C9 24 5 19 5 14.5 5 11 7.6 8.5 10.8 8.5c2.6 0 4.6 1.6 6.2 3.8 1.6-2.2 3.6-3.8 6.2-3.8 3.2 0 5.8 2.5 5.8 6 0 4.5-4 9.5-12 15.5z" fill="#d9586a" stroke="#8a2a3a"/><path d="M3 30c3 2 6 5 9 9h10c3-4 6-7 9-9" fill="none" stroke="#b8894a" stroke-width="2.2" stroke-linecap="round"/></svg>`
    : icon === 'gift'   // 6 Dec: a wrapped present
    ? `<svg viewBox="0 0 34 44" aria-hidden="true"><rect x="5" y="18" width="24" height="20" rx="1.5" fill="#c0392b" stroke="#7a1f17"/><rect x="3" y="13" width="28" height="7" rx="1.5" fill="#d9493a" stroke="#7a1f17"/><path d="M17 13v25" stroke="#e8c15a" stroke-width="3.4"/><path d="M17 13c-3-6-10-6-8-1 1 2 5 2 8 1zM17 13c3-6 10-6 8-1-1 2-5 2-8 1z" fill="#f0cf6a" stroke="#a07a20"/></svg>`
    : icon === 'glacier'
    ? `<svg viewBox="0 0 34 44" aria-hidden="true"><path d="M2 34L13 12l5 8 4-5 10 19z" fill="#e9f3fb" stroke="#4d7fa3" stroke-linejoin="round"/><path d="M13 12l-3 8 4-2 2 3 2-1" fill="none" stroke="#4d7fa3"/><path d="M8 38c2 1.6 3 1.6 5 0s3-1.6 5 0 3 1.6 5 0" stroke="#5fa7d4" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M24 22v5M24 30v1" stroke="#5fa7d4" stroke-width="2" stroke-linecap="round"/></svg>`
    : icon === 'letter'
    ? `<svg viewBox="0 0 34 44" aria-hidden="true"><rect x="3" y="12" width="28" height="19" rx="2" fill="#f6ecd2" stroke="#8a6a3a"/><path d="M3 13l14 10 14-10" fill="none" stroke="#8a6a3a"/><rect x="23" y="15" width="5" height="6" fill="#c0392b"/><path d="M17 5c-2-3-6-1-4 2l4 4 4-4c2-3-2-5-4-2z" fill="#c0392b"/></svg>`
    : icon === 'sand'
    ? `<svg viewBox="0 0 34 44" aria-hidden="true"><path d="M9 4h16M9 40h16" stroke="#8a6a3a" stroke-width="2.4" stroke-linecap="round"/><path d="M10 6c0 9 7 11 7 16s-7 7-7 16h14c0-9-7-11-7-16s7-7 7-16z" fill="#f6ecd2" stroke="#8a6a3a"/><path d="M12.5 37c1.5-4 3-5 4.5-6 1.5 1 3 2 4.5 6z" fill="#d9a85a"/><path d="M14 11h6l-3 4z" fill="#d9a85a"/></svg>`
    : icon === 'wave'
    ? `<svg viewBox="0 0 34 44" aria-hidden="true"><path d="M4 30c4-4 7-4 10 0s7 4 10 0 6-4 7-2" stroke="#2f7fa8" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M17 26V12M17 18l-5-5M17 16l5-6M12 13l-3 1M22 10l3-1" stroke="#e07a6a" stroke-width="2.2" stroke-linecap="round"/><path d="M4 37c4-4 7-4 10 0s7 4 10 0 6-4 7-2" stroke="#7fc0dc" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`
    : icon === 'drop'
    ? `<svg viewBox="0 0 34 44" aria-hidden="true"><defs><linearGradient id="fd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd6ea"/><stop offset="1" stop-color="#2f7fa8"/></linearGradient></defs><path d="M17 3C12 12 6 19 6 27a11 11 0 0 0 22 0C28 19 22 12 17 3z" fill="url(#fd)" stroke="#1f5d7c"/><path d="M11 27a6 6 0 0 0 5 6" stroke="#e8f7fc" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`
    : icon === 'note'   /* 8 Dec: two joined music notes */
    ? `<svg viewBox="0 0 34 44" aria-hidden="true"><path d="M13 32V10l15-4v22" fill="none" stroke="#7a4b12" stroke-width="2.6" stroke-linejoin="round"/><path d="M13 16l15-4" stroke="#7a4b12" stroke-width="2.6"/><ellipse cx="9" cy="33" rx="5" ry="3.8" fill="#c0392b" stroke="#7a1f17"/><ellipse cx="24" cy="29" rx="5" ry="3.8" fill="#c0392b" stroke="#7a1f17"/></svg>`
    : `<svg viewBox="0 0 34 44" aria-hidden="true"><defs><radialGradient id="fg" cx="50%" cy="40%" r="50%"><stop offset="0" stop-color="#fff2b0"/><stop offset="1" stop-color="#ffb02e" stop-opacity="0"/></radialGradient></defs><circle cx="17" cy="12" r="11" fill="url(#fg)"/><path d="M17 3c3 4 4 7 0 12c-4-5-3-8 0-12z" fill="#f2a12b"/><rect x="11" y="18" width="12" height="22" rx="2" fill="#efe3c6" stroke="#b8893c"/><line x1="17" y1="15" x2="17" y2="18" stroke="#5a4020"/></svg>`;
  flyerEl.innerHTML = `${art}${lead ? `<span class="lead">${lead}</span>` : ''}<span class="big">${big}</span><span class="rest">${rest}</span>${more ? `<span class="more">${more}</span>` : ''}<hr>${sourcesLink(source)}<button type="button" class="x" aria-label="Close">×</button>`;
  flyerEl.querySelector('.x').onclick = e => { e.stopPropagation(); hideFlyer(); };   // 6 Dec: easy to close
  flyerEl.hidden = false;
  const T = FLYER_MS; let el = 0, prev = performance.now();   // 6 Dec: it holds still while the pointer is on it, so the × is easy to hit
  const step = now => {
    if (!flyerHold) el += now - prev; prev = now;
    const u = Math.min(1, el / T), s = 2 * u - 1, w = innerWidth, h = innerHeight, fw = flyerEl.offsetWidth;
    const x = w / 2 - fw / 2 - Math.sign(s) * Math.pow(Math.abs(s), 3) * (w * 0.75), y = h * 0.25 + Math.sin(u * Math.PI * 2) * h * 0.03;
    flyerEl.style.transform = `translate(${x}px,${y}px) perspective(800px) rotateZ(${Math.sin(u * Math.PI * 3) * 5}deg) rotateY(${Math.sin(u * Math.PI * 2) * 14}deg) rotateX(${8 + Math.sin(u * Math.PI * 4) * 6}deg)`;
    flyerEl.style.opacity = Math.min(1, u * 8, (1 - u) * 8);
    if (u < 1) flyerRaf = requestAnimationFrame(step); else hideFlyer();
  };
  cancelAnimationFrame(flyerRaf); flyerRaf = requestAnimationFrame(step);
}
export function hideFlyer() { cancelAnimationFrame(flyerRaf); flyerHold = false; if (flyerEl) flyerEl.hidden = true; }
function quickHome() {   // 6 Dec: straight back to the hangar after a visit
  hideHello(); hideFlyer(); const back = () => { closeOverlay(); stopJet(); space(0); park(); hud.hidden = true; document.body.classList.remove('jet-on'); say(`Back home – ${Names.name('jet')} is in its hangar`); if (opts.onHome) opts.onHome(); };
  if (opts.fade) opts.fade(back); else back();
}
function homeViaStockholm() { hideHello(); hideFlyer(); J.mode = 'flight'; J.dest = null; O.jetM.visible = false; if (O.tw) O.tw.visible = false; setHud(); overStockholm(); }
function hideHello() { clearInterval(homeTimer); if (helloEl) helloEl.hidden = true; }
// 6 Dec (evening): on the way home you fly over Stockholm in the snow at night (Mathilda's film), then come in to land
let homeFilm = null;
function overStockholm() {
  O.phase = null;
  if (!homeFilm) { homeFilm = document.createElement('video'); homeFilm.className = 'jet-bg'; homeFilm.muted = true; homeFilm.playsInline = true; homeFilm.preload = 'auto'; homeFilm.src = 'st/jet/stockholm.mp4'; document.body.appendChild(homeFilm); }
  const v = homeFilm; let done = false;
  const end = () => { if (done) return; done = true; clearTimeout(v._t); v.onended = null; comeHome(true); setTimeout(() => { v.classList.remove('on'); setTimeout(() => v.pause(), 1300); }, 350); };
  O.cap.querySelector('b').textContent = 'Over Stockholm'; O.cap.querySelector('span').textContent = 'Nearly home'; O.cap.classList.add('on');
  hud.querySelector('.hh-read').textContent = 'Over Stockholm · nearly home';
  try { v.currentTime = 0; } catch (e) {}
  v.onended = end; v._t = setTimeout(end, 4200);   // 7 Dec (night): only a few seconds over Stockholm, then home (also if the film cannot play)
  v.play().then(() => v.classList.add('on')).catch(() => end());
  O.skip = false; O.phase = dt => { jetSound(0.6, 210, false, dt); if (O.skip) { O.skip = false; end(); } };
}
function comeHome(fromAir) {   // back over the forest at the manor, gear down, onto the runway
  closeOverlay(); hideHello(); J.at = 'home'; J.dest = null;
  if (fromAir) {   // 7 Dec (night): suddenly back – parked in the hangar, you beside it (no landing and taxiing)
    const back = () => { stopJet(true); park(); hud.hidden = true; space(0); if (opts.onHome) opts.onHome(); say('Welcome home to the manor'); };
    if (opts.fade) opts.fade(back); else back(); return; }
  const go2 = () => {
  J.mode = 'approach'; J.t = 0; J.x = RW.x1 - 520; J.z = RW.z; J.h = Math.PI / 2; J.v = 72; J.gear = 0; J.camYaw = J.h + 0.5; J.camPitch = 0.1; J.bank = 0; space(0); setHud();
  if (model) model.visible = true; say('Home: coming in to land at the manor');
  };
  if (fromAir && opts.fade) opts.fade(go2); else go2();
}
// 6 Dec: straight to space, or straight to a place, from the Jump menu
export function fly(k) {
  if (!model) return;
  if (J.mode !== 'parked') abort();
  hud.hidden = false; J.at = 'home';
  if (k === 'space') {
    J.dest = null; J.mode = 'air'; J.x = -300; J.z = RW.z; J.h = -Math.PI / 2; J.y = 14000; J.v = 160; J.pitch = 0.04; J.bank = 0; J.gear = 1; J.camYaw = J.h + 0.6; J.camPitch = 0.12;
    model.visible = true; setGear(model, 1); setHud(); say('Space · ↑ ↓ ← → to fly · Land at home brings you back');
  } else if (k === 'stockholm') { J.dest = null; J.mode = 'flight'; model.visible = false; openOverlay(); setHud(); overStockholm();   // 6 Dec (evening): over Stockholm, then in to land at home
  } else if (DEST[k]) { J.dest = DEST[k]; J.mode = 'flight'; model.visible = false; openOverlay(); setHud(); flyover(DEST[k]); }
}
// for testing
export function test(k) { if (k === 'pick') return board(); if (DEST[k] || k === 'free') { hud.hidden = false; return go(k); } }
export const _O = () => O;   // 7 Dec (late evening): for tests (window.__manor.Jet._O())
