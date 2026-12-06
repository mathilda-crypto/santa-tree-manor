// By the Santa Tree in the hall (6 Dec): a flyer drifts by with a thought and a fact about the children who will not find a
// present under a tree this Christmas. Facts (no cause given): UNICEF, The State of the World's Children 2025 (20 Nov 2025):
// 412 million children live in extreme monetary poverty on less than US$3 a day; about 50 million children (23%) in 37
// high-income countries live in relative poverty. UNICEF, Humanitarian Action for Children 2026 (Dec 2025): more than
// 200 million children will need humanitarian assistance in 2026.
import { showFlyer } from './jet.js';
import { TREE } from './decorate.js';
const TEXTS = {   // [big, rest, more, lead]
  en: ['412 million children', 'live in extreme poverty, on less than US$3 a day.', 'More than 200 million children will need humanitarian aid in 2026. Even in the 37 richest countries, about 50 million children live in poverty.', 'Not every child will find a present under the tree this Christmas.'],
  sv: ['412 miljoner barn', 'lever i extrem fattigdom, på mindre än 3 dollar om dagen.', 'Över 200 miljoner barn behöver humanitär hjälp under 2026. Även i världens 37 rikaste länder lever omkring 50 miljoner barn i fattigdom.', 'Alla barn hittar inte en julklapp under granen i år.'],
  de: ['412 Millionen Kinder', 'leben in extremer Armut, mit weniger als 3 US-Dollar am Tag.', 'Mehr als 200 Millionen Kinder werden 2026 humanitäre Hilfe brauchen. Selbst in den 37 reichsten Ländern leben rund 50 Millionen Kinder in Armut.', 'Nicht jedes Kind findet dieses Jahr ein Geschenk unter dem Baum.'],
  fi: ['412 miljoonaa lasta', 'elää äärimmäisessä köyhyydessä, alle 3 dollarilla päivässä.', 'Yli 200 miljoonaa lasta tarvitsee humanitaarista apua vuonna 2026. Jopa 37 rikkaimmassa maassa noin 50 miljoonaa lasta elää köyhyydessä.', 'Kaikki lapset eivät löydä lahjaa kuusen alta tänä jouluna.'],
  nb: ['412 millioner barn', 'lever i ekstrem fattigdom, på mindre enn 3 dollar om dagen.', 'Over 200 millioner barn vil trenge humanitær hjelp i 2026. Selv i de 37 rikeste landene lever rundt 50 millioner barn i fattigdom.', 'Ikke alle barn finner en gave under treet denne julen.'],
  da: ['412 millioner børn', 'lever i ekstrem fattigdom, for under 3 dollar om dagen.', 'Over 200 millioner børn får brug for humanitær hjælp i 2026. Selv i de 37 rigeste lande lever omkring 50 millioner børn i fattigdom.', 'Ikke alle børn finder en gave under træet denne jul.'],
  es: ['412 millones de niños', 'viven en pobreza extrema, con menos de 3 dólares al día.', 'Más de 200 millones de niños necesitarán ayuda humanitaria en 2026. Incluso en los 37 países más ricos, unos 50 millones de niños viven en la pobreza.', 'No todos los niños encontrarán un regalo bajo el árbol esta Navidad.'],
  pt: ['412 milhões de crianças', 'vivem em pobreza extrema, com menos de 3 dólares por dia.', 'Mais de 200 milhões de crianças vão precisar de ajuda humanitária em 2026. Mesmo nos 37 países mais ricos, cerca de 50 milhões de crianças vivem na pobreza.', 'Nem todas as crianças vão encontrar um presente debaixo da árvore neste Natal.']
};
export function show() { showFlyer(TEXTS, 'children', 'gift'); }   // 6 Dec: from the bulb by the tree
let last = -1e9, away = true, t = 0;
export function update(dt, player, level) {
  t += dt; if (!player) { away = true; return; }
  const d = Math.hypot(player.x - TREE.x, player.z - TREE.z), near = level === 0 && d < TREE.r + 1.9;
  if (near && away && t - last > 90) { last = t; showFlyer(TEXTS, 'children', 'gift'); }
  away = !near && d > TREE.r + 3;
}
