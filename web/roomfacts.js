// Fact flyers that drift in when you walk into a room of the house (6 Dec). Facts are given without causes, and each links
// to its part of the sources page. The kitchen: UN Women, Progress of the World's Women 2019–2020 (data from 89 countries):
// 101.3 million households where lone mothers live alone with their children, 84% of lone-parent households; many more
// lone mothers live in extended households, so the real number is higher. Lone mothers are twice as likely as couple
// families to live in poverty (data from 40 countries).
import { showFlyer } from './jet.js';
import { roomIdAt } from './siderooms.js';
const ROOMS = {
  kitchen: { level: 0, src: 'single parents', icon: 'family', texts: {
    en: ['Over 100 million', 'mothers in the world raise their children on their own.', 'They lead 84% of all single-parent homes, and the real number is higher still: many live with relatives. Lone mothers are twice as likely to live in poverty as couple families.', 'Somewhere tonight, one parent is making Christmas for everyone.'],
    sv: ['Över 100 miljoner', 'mammor i världen tar hand om sina barn ensamma.', 'De leder 84 % av alla hem med en ensamstående förälder, och den verkliga siffran är ännu högre: många bor med släktingar. Ensamstående mammor löper dubbelt så stor risk att leva i fattigdom som familjer med två föräldrar.', 'Någonstans i kväll ordnar en förälder julen för alla.'],
    de: ['Über 100 Millionen', 'Mütter weltweit ziehen ihre Kinder allein groß.', 'Sie führen 84 % aller Alleinerziehenden-Haushalte, und die wahre Zahl ist noch höher: Viele leben bei Verwandten. Alleinerziehende Mütter leben doppelt so oft in Armut wie Paarfamilien.', 'Irgendwo macht heute Abend ein Elternteil Weihnachten für alle.'],
    fi: ['Yli 100 miljoonaa', 'äitiä maailmassa kasvattaa lapsensa yksin.', 'He johtavat 84 % kaikista yksinhuoltajakodeista, ja todellinen luku on vielä suurempi: moni asuu sukulaisten luona. Yksinhuoltajaäidit elävät köyhyydessä kaksi kertaa todennäköisemmin kuin pariperheet.', 'Jossain tänä iltana yksi vanhempi tekee joulun kaikille.'],
    nb: ['Over 100 millioner', 'mødre i verden tar seg av barna sine alene.', 'De leder 84 % av alle hjem med én forelder, og det virkelige tallet er enda høyere: mange bor hos slektninger. Enslige mødre lever dobbelt så ofte i fattigdom som familier med to foreldre.', 'Et sted i kveld lager én forelder jul for alle.'],
    da: ['Over 100 millioner', 'mødre i verden opdrager deres børn alene.', 'De står for 84 % af alle hjem med én forælder, og det reelle tal er endnu højere: mange bor hos familie. Enlige mødre lever dobbelt så ofte i fattigdom som familier med to forældre.', 'Et sted i aften laver én forælder jul for alle.'],
    es: ['Más de 100 millones', 'de madres en el mundo crían solas a sus hijos.', 'Encabezan el 84 % de los hogares monoparentales, y la cifra real es aún mayor: muchas viven con familiares. Las madres solas tienen el doble de probabilidades de vivir en la pobreza que las familias con pareja.', 'En algún lugar, esta noche, una madre o un padre prepara la Navidad para todos.'],
    pt: ['Mais de 100 milhões', 'de mães no mundo criam os filhos sozinhas.', 'Lideram 84% dos lares monoparentais, e o número real é ainda maior: muitas vivem com familiares. As mães sozinhas têm o dobro da probabilidade de viver na pobreza do que as famílias com casal.', 'Algures, esta noite, um pai ou uma mãe está a fazer o Natal para todos.']
  } }
};
let t = 0, was = null, due = null;
const last = {};
export function tick(dt, x, z, level, on) {
  t += dt;
  const id = on ? roomIdAt(x, z, level) : null, R = id && ROOMS[id] && ROOMS[id].level === level ? id : null;
  if (R && R !== was && t - (last[R] || -1e9) > 90) { last[R] = t; due = { id: R, at: t + 1.6 }; }
  if (due && t > due.at) { const d = due; due = null; if (R === d.id) { const r = ROOMS[d.id]; showFlyer(r.texts, r.src, r.icon); } }
  was = R;
}
