// Fact flyers that drift in when you walk into a room of the house (6 Dec). Facts are given without causes, and each links
// to its part of the sources page. The kitchen: UN Women, Progress of the World's Women 2019–2020 (data from 89 countries):
// 101.3 million households where lone mothers live alone with their children, 84% of lone-parent households; many more
// lone mothers live in extended households, so the real number is higher. Lone mothers are twice as likely as couple
// families to live in poverty (data from 40 countries).
import { showFlyer } from './jet.js';
import { roomIdAt } from './siderooms.js';
import { SANTA, bowlAt } from './hallfire.js';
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
// 6 Dec: flyers by things in the hall: the Nordic Santa by the sofa, and the dog's water bowl by the fireplace.
// Street children: nobody knows the number. Often-quoted global figures of 100–150 million have no firm basis; a 2015
// statistical estimate (Child Indicators Research) gives 10–15 million (UNICEF's definition: under 18, the street as home).
// Dogs: the World Health Organization estimates around 200 million stray dogs in the world (as quoted by Four Paws).
const SPOTS = [
  { id: 'streets', at: () => SANTA, r: 2.3, level: 0, src: 'street children', icon: 'gift', texts: {
    en: ['Millions of children', 'live on the streets around the world, many of them alone.', 'Nobody knows the exact number. Estimates range from 10–15 million to as many as 100–150 million, because most of these children have never been counted.', 'Not every child has a home to come back to at Christmas.'],
    sv: ['Miljontals barn', 'lever på gatan runt om i världen, många av dem ensamma.', 'Ingen vet det exakta antalet. Uppskattningarna går från 10–15 miljoner till så många som 100–150 miljoner, eftersom de flesta av barnen aldrig har räknats.', 'Alla barn har inte ett hem att komma hem till i jul.'],
    de: ['Millionen Kinder', 'leben weltweit auf der Straße, viele von ihnen allein.', 'Niemand kennt die genaue Zahl. Die Schätzungen reichen von 10–15 Millionen bis zu 100–150 Millionen, weil die meisten dieser Kinder nie gezählt wurden.', 'Nicht jedes Kind hat an Weihnachten ein Zuhause.'],
    fi: ['Miljoonat lapset', 'elävät kaduilla eri puolilla maailmaa, monet heistä yksin.', 'Tarkkaa lukua ei tiedä kukaan. Arviot vaihtelevat 10–15 miljoonasta jopa 100–150 miljoonaan, koska useimpia näistä lapsista ei ole koskaan laskettu.', 'Kaikilla lapsilla ei ole kotia, johon palata jouluna.'],
    nb: ['Millioner av barn', 'lever på gaten rundt om i verden, mange av dem alene.', 'Ingen vet det nøyaktige tallet. Anslagene går fra 10–15 millioner til så mange som 100–150 millioner, fordi de fleste av barna aldri er blitt telt.', 'Ikke alle barn har et hjem å komme hjem til i jul.'],
    da: ['Millioner af børn', 'lever på gaden rundt om i verden, mange af dem alene.', 'Ingen kender det præcise tal. Skønnene går fra 10–15 millioner til hele 100–150 millioner, fordi de fleste af børnene aldrig er blevet talt.', 'Ikke alle børn har et hjem at komme hjem til i julen.'],
    es: ['Millones de niños', 'viven en la calle en todo el mundo, muchos de ellos solos.', 'Nadie sabe la cifra exacta. Las estimaciones van de 10–15 millones hasta 100–150 millones, porque la mayoría de estos niños nunca han sido contados.', 'No todos los niños tienen un hogar al que volver en Navidad.'],
    pt: ['Milhões de crianças', 'vivem na rua em todo o mundo, muitas delas sozinhas.', 'Ninguém sabe o número exato. As estimativas vão de 10–15 milhões até 100–150 milhões, porque a maioria destas crianças nunca foi contada.', 'Nem todas as crianças têm uma casa para onde voltar no Natal.']
  } },
  { id: 'dogs', at: () => bowlAt(), r: 1.9, level: 0, src: 'stray dogs', icon: 'paw', texts: {
    en: ['Around 200 million', 'dogs in the world have no home, according to estimates by the World Health Organization.', 'And there are even more homeless cats.', 'Many children wish for a puppy or a kitten for Christmas.'],
    sv: ['Omkring 200 miljoner', 'hundar i världen saknar ett hem, enligt uppskattningar från Världshälsoorganisationen.', 'Och det finns ännu fler hemlösa katter.', 'Många barn önskar sig en valp eller en kattunge i julklapp.'],
    de: ['Rund 200 Millionen', 'Hunde weltweit haben kein Zuhause, schätzt die Weltgesundheitsorganisation.', 'Und es gibt noch mehr heimatlose Katzen.', 'Viele Kinder wünschen sich zu Weihnachten einen Welpen oder ein Kätzchen.'],
    fi: ['Noin 200 miljoonaa', 'koiraa maailmassa on vailla kotia Maailman terveysjärjestön arvion mukaan.', 'Ja kodittomia kissoja on vielä enemmän.', 'Moni lapsi toivoo jouluksi koiranpentua tai kissanpentua.'],
    nb: ['Rundt 200 millioner', 'hunder i verden har ikke noe hjem, ifølge anslag fra Verdens helseorganisasjon.', 'Og det finnes enda flere hjemløse katter.', 'Mange barn ønsker seg en valp eller en kattunge til jul.'],
    da: ['Omkring 200 millioner', 'hunde i verden har intet hjem, ifølge skøn fra Verdenssundhedsorganisationen.', 'Og der er endnu flere hjemløse katte.', 'Mange børn ønsker sig en hvalp eller en killing til jul.'],
    es: ['Unos 200 millones', 'de perros en el mundo no tienen hogar, según estimaciones de la Organización Mundial de la Salud.', 'Y hay todavía más gatos sin hogar.', 'Muchos niños piden un cachorro o un gatito por Navidad.'],
    pt: ['Cerca de 200 milhões', 'de cães no mundo não têm casa, segundo estimativas da Organização Mundial da Saúde.', 'E há ainda mais gatos sem casa.', 'Muitas crianças pedem um cachorrinho ou um gatinho no Natal.']
  } }
];
const spotWas = {}, spotLast = {};
let t = 0, was = null, due = null;
const last = {};
export function tick(dt, x, z, level, on) {
  t += dt;
  const id = on ? roomIdAt(x, z, level) : null, R = id && ROOMS[id] && ROOMS[id].level === level ? id : null;
  if (R && R !== was && t - (last[R] || -1e9) > 90) { last[R] = t; due = { id: R, at: t + 1.6 }; }
  if (due && t > due.at) { const d = due; due = null; if (R === d.id) { const r = ROOMS[d.id]; showFlyer(r.texts, r.src, r.icon); } }
  was = R;
  for (const S of SPOTS) {   // the flyers by things in the hall
    const p = on && level === S.level ? S.at() : null, near = !!p && Math.hypot(x - p.x, z - p.z) < S.r;
    if (near && !spotWas[S.id] && t - (spotLast[S.id] || -1e9) > 90) { spotLast[S.id] = t; showFlyer(S.texts, S.src, S.icon); }
    spotWas[S.id] = near;
  }
}
