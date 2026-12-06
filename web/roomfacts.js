// Fact flyers that drift in when you walk into a room of the house (6 Dec). Facts are given without causes, and each links
// to its part of the sources page. The kitchen: UN Women, Progress of the World's Women 2019–2020 (data from 89 countries):
// 101.3 million households where lone mothers live alone with their children, 84% of lone-parent households; many more
// lone mothers live in extended households, so the real number is higher. Lone mothers are twice as likely as couple
// families to live in poverty (data from 40 countries).
import { showFlyer } from './jet.js';
import { roomIdAt } from './siderooms.js';
const ROOMS = {
  kitchen: { level: 0, src: 'single parents', icon: 'family', texts: {
    en: ['Over 100 million', 'mothers in the world raise children on their own, making up 84% of all single-parent homes.', 'The real number is higher still, as many live with relatives. Lone mothers are twice as likely to live in poverty as couple families.'],
    sv: ['Över 100 miljoner', 'mammor i världen tar hand om sina barn ensamma, vilket är 84 % av alla hem med en ensamstående förälder.', 'Den verkliga siffran är ännu högre, eftersom många bor med släktingar. Ensamstående mammor löper dubbelt så stor risk att leva i fattigdom som familjer med två föräldrar.'],
    de: ['Über 100 Millionen', 'Mütter weltweit ziehen ihre Kinder allein groß – 84 % aller Alleinerziehenden-Haushalte.', 'Die wahre Zahl ist noch höher, denn viele leben bei Verwandten. Alleinerziehende Mütter leben doppelt so oft in Armut wie Paarfamilien.'],
    fi: ['Yli 100 miljoonaa', 'äitiä maailmassa kasvattaa lapsensa yksin, ja he muodostavat 84 % kaikista yksinhuoltajakodeista.', 'Todellinen luku on vielä suurempi, koska moni asuu sukulaisten luona. Yksinhuoltajaäidit elävät köyhyydessä kaksi kertaa todennäköisemmin kuin pariperheet.'],
    nb: ['Over 100 millioner', 'mødre i verden tar seg av barna sine alene, 84 % av alle hjem med én forelder.', 'Det virkelige tallet er enda høyere, siden mange bor hos slektninger. Enslige mødre lever dobbelt så ofte i fattigdom som familier med to foreldre.'],
    da: ['Over 100 millioner', 'mødre i verden opdrager deres børn alene, 84 % af alle hjem med én forælder.', 'Det reelle tal er endnu højere, da mange bor hos familie. Enlige mødre lever dobbelt så ofte i fattigdom som familier med to forældre.'],
    es: ['Más de 100 millones', 'de madres en el mundo crían solas a sus hijos: el 84 % de todos los hogares monoparentales.', 'La cifra real es aún mayor, ya que muchas viven con familiares. Las madres solas tienen el doble de probabilidades de vivir en la pobreza que las familias con pareja.'],
    pt: ['Mais de 100 milhões', 'de mães no mundo criam os filhos sozinhas: 84% de todos os lares monoparentais.', 'O número real é ainda maior, pois muitas vivem com familiares. As mães sozinhas têm o dobro da probabilidade de viver na pobreza do que as famílias com casal.']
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
