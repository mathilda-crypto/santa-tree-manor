// Fact flyers that drift in when you walk into a room of the house (6 Dec). Facts are given without causes, and each links
// to its part of the sources page. The kitchen: UN Women, Progress of the World's Women 2019–2020 (data from 89 countries):
// 101.3 million households where lone mothers live alone with their children, 84% of lone-parent households; many more
// lone mothers live in extended households, so the real number is higher. Lone mothers are twice as likely as couple
// families to live in poverty (data from 40 countries).
import { showFlyer } from './jet.js';
import { roomIdAt } from './siderooms.js';
import { SANTA, bowlAt } from './hallfire.js';
import { MED, VEN } from './factcabinets.js';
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
export const ALONE_AT = { x: -16.25, z: 2.0 };   // 7 Dec (evening): the head of the dining table (kitchen.js: the table at x -14.3, z 2.0)
const SPOTS = [
  // 7 Dec (evening): over the empty head of the dining table. King's College London, Policy Institute (24 Dec 2024): 11% of UK
  // adults spent Christmas Day alone in 2024 (Focaldata, 996 adults 21+, 11-12 Dec 2024) against 5% in 1969 (NOP, 1,742
  // people); aged 21-34: 9% against 1%; 65+: 15% in both years. BPS (16 Dec 2025): loneliness isn't the same as being alone;
  // Christmas can make feelings of loneliness stand out.
  { id: 'alone', at: () => ALONE_AT, r: 2.0, level: 0, src: '#alone', icon: 'heart', texts: {
    en: ['Twice as many', 'people in the UK spend Christmas Day alone as in 1969: 11% of adults, up from 5%.', 'Among 21–34-year-olds it is now 1 in 11, up from 1 in 100. Being alone is not the same as feeling lonely – but Christmas can make loneliness stand out.'],
    sv: ['Dubbelt så många', 'i Storbritannien firar juldagen ensamma som 1969: 11 % av de vuxna, mot 5 % då.', 'Bland 21–34-åringar är det nu 1 av 11, mot 1 av 100. Att vara ensam är inte samma sak som att känna sig ensam – men julen kan få ensamheten att märkas mer.'],
    de: ['Doppelt so viele', 'Menschen in Großbritannien verbringen den Weihnachtstag allein wie 1969: 11 % der Erwachsenen, damals 5 %.', 'Bei den 21- bis 34-Jährigen ist es heute jeder Elfte, damals einer von 100. Allein sein ist nicht dasselbe wie sich einsam fühlen – doch Weihnachten kann Einsamkeit deutlicher spürbar machen.'],
    fi: ['Kaksi kertaa niin moni', 'Britanniassa viettää joulupäivän yksin kuin vuonna 1969: 11 % aikuisista, kun silloin 5 %.', '21–34-vuotiaista jo joka yhdestoista, kun ennen yksi sadasta. Yksin oleminen ei ole sama asia kuin yksinäisyys – mutta joulu voi tehdä yksinäisyydestä tuntuvampaa.'],
    nb: ['Dobbelt så mange', 'i Storbritannia tilbringer første juledag alene som i 1969: 11 % av de voksne, mot 5 % da.', 'Blant 21–34-åringer er det nå 1 av 11, mot 1 av 100. Å være alene er ikke det samme som å føle seg ensom – men julen kan få ensomheten til å merkes mer.'],
    da: ['Dobbelt så mange', 'i Storbritannien tilbringer juledag alene som i 1969: 11 % af de voksne, mod 5 % dengang.', 'Blandt 21–34-årige er det nu 1 ud af 11, mod 1 ud af 100. At være alene er ikke det samme som at føle sig ensom – men julen kan få ensomheden til at træde tydeligere frem.'],
    es: ['El doble', 'de personas en el Reino Unido pasan el día de Navidad solas que en 1969: el 11 % de los adultos, frente al 5 %.', 'Entre los 21 y los 34 años ya es 1 de cada 11, frente a 1 de cada 100. Estar solo no es lo mismo que sentirse solo, pero la Navidad puede hacer que la soledad se note más.'],
    pt: ['O dobro', 'de pessoas no Reino Unido passa o dia de Natal sozinha em relação a 1969: 11% dos adultos, contra 5%.', 'Entre os 21 e os 34 anos já é 1 em cada 11, contra 1 em cada 100. Estar sozinho não é o mesmo que sentir solidão, mas o Natal pode fazer a solidão sobressair.']
  } },
  { id: 'streets', at: () => SANTA, r: 2.3, level: 0, src: '#streets', icon: 'gift', texts: {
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
    en: ['Around 200 million', 'dogs in the world have no home.', 'And there are even more homeless cats.', 'Many children wish for a puppy or a kitten for Christmas.'],
    sv: ['Omkring 200 miljoner', 'hundar i världen saknar ett hem.', 'Och det finns ännu fler hemlösa katter.', 'Många barn önskar sig en valp eller en kattunge i julklapp.'],
    de: ['Rund 200 Millionen', 'Hunde weltweit haben kein Zuhause.', 'Und es gibt noch mehr heimatlose Katzen.', 'Viele Kinder wünschen sich zu Weihnachten einen Welpen oder ein Kätzchen.'],
    fi: ['Noin 200 miljoonaa', 'koiraa maailmassa on vailla kotia.', 'Ja kodittomia kissoja on vielä enemmän.', 'Moni lapsi toivoo jouluksi koiranpentua tai kissanpentua.'],
    nb: ['Rundt 200 millioner', 'hunder i verden har ikke noe hjem.', 'Og det finnes enda flere hjemløse katter.', 'Mange barn ønsker seg en valp eller en kattunge til jul.'],
    da: ['Omkring 200 millioner', 'hunde i verden har intet hjem.', 'Og der er endnu flere hjemløse katte.', 'Mange børn ønsker sig en hvalp eller en killing til jul.'],
    es: ['Unos 200 millones', 'de perros en el mundo no tienen hogar.', 'Y hay todavía más gatos sin hogar.', 'Muchos niños piden un cachorro o un gatito por Navidad.'],
    pt: ['Cerca de 200 milhões', 'de cães no mundo não têm casa.', 'E há ainda mais gatos sem casa.', 'Muitas crianças pedem um cachorrinho ou um gatinho no Natal.']
  } },
  // 6 Dec (evening): by the medicine cabinet in the X-In room. WHO (12 Nov 2021): of the 60+ million people with type 2
  // diabetes who need insulin, half do not get it (about 30 million). Herkert et al., JAMA Intern Med 2019: about 1 in 4
  // insulin users at the Yale Diabetes Center used less than prescribed because of cost; deaths from rationing have been
  // reported (AJMC). Mathilda's "43% mortality over 20 years in sub-Saharan Africa" could not be verified; in its place:
  // GBD 2019 Diabetes Mortality Collaborators, Lancet Diabetes Endocrinol 2022: 16,300 diabetes deaths under 25 worldwide in
  // 2019; Gregory et al., Lancet Diabetes Endocrinol 2022 (T1D Index): about 35,000 non-diagnosed under-25s died in 2021 in
  // low-resource countries (6 Dec evening, Mathilda's choice; the two come from different studies, so not added together).
  { id: 'insulin', at: () => MED, r: 2.2, level: 1, src: 'insulin', icon: 'heart', texts: {
    en: ['About 30 million people', 'who need insulin cannot get it. Half of everyone with type 2 diabetes who needs insulin goes without.', 'In the US, about 1 in 4 people who use insulin have rationed it because of the price, and some have died. In 2019, 16,300 children and young people died of diabetes worldwide – and in 2021 an estimated 35,000 young people in low-resource countries died without ever being told they had diabetes.', 'Not every medicine cabinet is full.'],
    sv: ['Omkring 30 miljoner människor', 'som behöver insulin kan inte få det. Hälften av alla med typ 2-diabetes som behöver insulin blir utan.', 'I USA har ungefär 1 av 4 som använder insulin snålat på det på grund av priset, och några har dött. 2019 dog 16 300 barn och unga i diabetes i världen – och 2021 dog uppskattningsvis 35 000 unga i resurssvaga länder utan att någonsin ha fått veta att de hade diabetes.', 'Alla medicinskåp är inte fyllda.'],
    de: ['Rund 30 Millionen Menschen', 'die Insulin brauchen, bekommen es nicht. Die Hälfte aller Menschen mit Typ-2-Diabetes, die Insulin brauchen, geht leer aus.', 'In den USA hat etwa jeder vierte Insulinnutzer es wegen des Preises rationiert, und manche sind gestorben. 2019 starben weltweit 16.300 Kinder und junge Menschen an Diabetes – und 2021 starben schätzungsweise 35.000 junge Menschen in ressourcenarmen Ländern, ohne je erfahren zu haben, dass sie Diabetes hatten.', 'Nicht jeder Medizinschrank ist gefüllt.'],
    fi: ['Noin 30 miljoonaa ihmistä', 'tarvitsee insuliinia mutta ei saa sitä. Puolet tyypin 2 diabeetikoista, jotka tarvitsevat insuliinia, jäävät ilman.', 'Yhdysvalloissa noin joka neljäs insuliinin käyttäjä on säännöstellyt sitä hinnan vuoksi, ja jotkut ovat kuolleet. Vuonna 2019 maailmassa kuoli diabetekseen 16 300 lasta ja nuorta – ja vuonna 2021 arviolta 35 000 nuorta vähävaraisissa maissa kuoli tietämättä koskaan sairastavansa diabetesta.', 'Kaikki lääkekaapit eivät ole täynnä.'],
    nb: ['Rundt 30 millioner mennesker', 'som trenger insulin, får det ikke. Halvparten av alle med type 2-diabetes som trenger insulin, står uten.', 'I USA har omtrent 1 av 4 som bruker insulin, rasjonert det på grunn av prisen, og noen har dødd. I 2019 døde 16 300 barn og unge av diabetes i verden – og i 2021 døde anslagsvis 35 000 unge i ressurssvake land uten noen gang å ha fått vite at de hadde diabetes.', 'Ikke alle medisinskap er fulle.'],
    da: ['Omkring 30 millioner mennesker', 'der har brug for insulin, kan ikke få det. Halvdelen af alle med type 2-diabetes, der har brug for insulin, må undvære.', 'I USA har omkring 1 ud af 4 insulinbrugere rationeret det på grund af prisen, og nogle er døde. I 2019 døde 16.300 børn og unge af diabetes i verden – og i 2021 døde anslået 35.000 unge i ressourcesvage lande uden nogensinde at have fået at vide, at de havde diabetes.', 'Ikke alle medicinskabe er fyldte.'],
    es: ['Unos 30 millones de personas', 'que necesitan insulina no pueden conseguirla. La mitad de las personas con diabetes tipo 2 que la necesitan se quedan sin ella.', 'En EE. UU., alrededor de 1 de cada 4 usuarios de insulina la ha racionado por su precio, y algunos han muerto. En 2019 murieron de diabetes 16.300 niños y jóvenes en el mundo, y en 2021 se calcula que 35.000 jóvenes de países con pocos recursos murieron sin saber nunca que tenían diabetes.', 'No todos los botiquines están llenos.'],
    pt: ['Cerca de 30 milhões de pessoas', 'que precisam de insulina não a conseguem obter. Metade das pessoas com diabetes tipo 2 que precisam de insulina ficam sem ela.', 'Nos EUA, cerca de 1 em cada 4 utilizadores de insulina racionou-a por causa do preço, e alguns morreram. Em 2019 morreram de diabetes 16 300 crianças e jovens em todo o mundo – e em 2021 estima-se que 35 000 jovens em países com poucos recursos morreram sem nunca saberem que tinham diabetes.', 'Nem todos os armários de medicamentos estão cheios.']
  } },
  // 6 Dec (evening): by the venom cabinet in the Think, Feel & Dream room. WHO fact sheet (2023): 81,410–137,880 deaths a year
  // from snakebite. MSF Access: the last batch of Fav-Afrique was produced in January 2014 and very quickly sold out.
  { id: 'antivenom', at: () => VEN, r: 2.6, level: 1, src: 'antivenom', icon: 'gift', texts: {
    en: ['81,000–138,000 people', 'die from snakebite every year.', 'The right antivenom, given in time, can save lives, yet many rural clinics struggle to get it. In 2014 the last batch of Fav-Afrique, an antivenom for bites from several African snakes, sold out quickly.', 'This could be a present too:'],
    sv: ['81 000–138 000 människor', 'dör av ormbett varje år.', 'Rätt motgift i tid kan rädda liv, men många kliniker på landsbygden har svårt att få tag på det. 2014 tog den sista omgången av Fav-Afrique, ett motgift mot bett från flera afrikanska ormar, snabbt slut.', 'Det här kan också vara en julklapp:'],
    de: ['81.000–138.000 Menschen', 'sterben jedes Jahr an Schlangenbissen.', 'Das richtige Gegengift, rechtzeitig gegeben, kann Leben retten, doch viele Kliniken auf dem Land kommen kaum daran. 2014 war die letzte Charge von Fav-Afrique, einem Gegengift gegen die Bisse mehrerer afrikanischer Schlangen, schnell ausverkauft.', 'Auch das könnte ein Geschenk sein:'],
    fi: ['81 000–138 000 ihmistä', 'kuolee käärmeenpuremaan joka vuosi.', 'Oikea vastamyrkky ajoissa voi pelastaa hengen, mutta monien maaseudun klinikoiden on vaikea saada sitä. Vuonna 2014 viimeinen erä Fav-Afriquea, useiden afrikkalaisten käärmeiden puremiin käytettyä vastamyrkkyä, myytiin nopeasti loppuun.', 'Tämäkin voisi olla lahja:'],
    nb: ['81 000–138 000 mennesker', 'dør av slangebitt hvert år.', 'Riktig motgift i tide kan redde liv, men mange klinikker på landsbygda strever med å skaffe det. I 2014 ble det siste partiet av Fav-Afrique, en motgift mot bitt fra flere afrikanske slanger, raskt utsolgt.', 'Dette kan også være en gave:'],
    da: ['81.000–138.000 mennesker', 'dør af slangebid hvert år.', 'Den rette modgift i tide kan redde liv, men mange klinikker på landet har svært ved at skaffe den. I 2014 blev det sidste parti Fav-Afrique, en modgift mod bid fra flere afrikanske slanger, hurtigt udsolgt.', 'Dette kunne også være en gave:'],
    es: ['Entre 81.000 y 138.000 personas', 'mueren cada año por mordedura de serpiente.', 'El antiveneno adecuado, a tiempo, puede salvar vidas, pero muchas clínicas rurales tienen dificultades para conseguirlo. En 2014, el último lote de Fav-Afrique, un antiveneno para las mordeduras de varias serpientes africanas, se agotó rápidamente.', 'Esto también podría ser un regalo:'],
    pt: ['Entre 81 000 e 138 000 pessoas', 'morrem todos os anos por mordedura de cobra.', 'O antiveneno certo, a tempo, pode salvar vidas, mas muitas clínicas rurais têm dificuldade em obtê-lo. Em 2014, o último lote de Fav-Afrique, um antiveneno para mordeduras de várias cobras africanas, esgotou rapidamente.', 'Isto também podia ser um presente:']
  } }
];
// 6 Dec: the bulbs by the flyers bring them back on a click
export function show(id) { const r = ROOMS[id] || SPOTS.find(S => S.id === id); if (r) showFlyer(r.texts, r.src, r.icon); }
const spotWas = {}, spotLast = {};
let t = 0, was = null, due = null;
const last = {};
export function tick(dt, x, z, level, on) {
  t += dt;
  const id = on ? roomIdAt(x, z, level) : null, R = id && ROOMS[id] && ROOMS[id].level === level ? id : null;
  if (R && R !== was && t - (last[R] || -1e9) > 90) { last[R] = t; due = { id: R, at: t + 1.6 }; }
  if (due && t > due.at) due = null;   // 6 Dec (night): the room and hall flyers only open from their bulbs now, never by themselves
  was = R;
  for (const S of SPOTS) {   // the flyers by things in the hall
    const p = on && level === S.level ? S.at() : null, near = !!p && Math.hypot(x - p.x, z - p.z) < S.r;

    spotWas[S.id] = near;
  }
}

// 6 Dec: the aquarium: a flyer about plastic in the sea, a few seconds after you arrive. Facts: van Sebille et al., Environmental
// Research Letters 2015 (15–51 trillion floating microplastic particles); Savoca et al., Global Change Biology 2021 (across
// studies about one in four fish had eaten plastic); an estimate quoted by PIRG (518–3,078 microplastic pieces a year for an
// adult eating fish one to four times a week).
const SEA = {
  en: ['Up to 51 trillion', 'tiny pieces of plastic float in the world’s oceans.', 'About 1 in 4 fish studied had eaten plastic. Someone who eats fish 1–4 times a week may swallow around 500 to 3,000 pieces of microplastic a year.', 'The sea here is waiting for you.'],
  sv: ['Upp till 51 biljoner', 'små plastbitar flyter i världens hav.', 'Ungefär 1 av 4 undersökta fiskar hade ätit plast. Den som äter fisk 1–4 gånger i veckan kan få i sig omkring 500 till 3 000 mikroplastbitar om året.', 'Havet här väntar på dig.'],
  de: ['Bis zu 51 Billionen', 'winzige Plastikteilchen treiben in den Weltmeeren.', 'Etwa jeder vierte untersuchte Fisch hatte Plastik gefressen. Wer 1–4 Mal pro Woche Fisch isst, nimmt womöglich rund 500 bis 3.000 Mikroplastikteilchen im Jahr auf.', 'Das Meer hier wartet auf dich.'],
  fi: ['Jopa 51 biljoonaa', 'pientä muovinpalaa kelluu maailman merissä.', 'Noin joka neljäs tutkittu kala oli syönyt muovia. Kalaa 1–4 kertaa viikossa syövä voi niellä noin 500–3 000 mikromuovihiukkasta vuodessa.', 'Meri täällä odottaa sinua.'],
  nb: ['Opptil 51 billioner', 'små plastbiter flyter i verdenshavene.', 'Omtrent 1 av 4 undersøkte fisker hadde spist plast. Den som spiser fisk 1–4 ganger i uken, kan få i seg rundt 500 til 3 000 mikroplastbiter i året.', 'Havet her venter på deg.'],
  da: ['Op til 51 billioner', 'små plaststykker flyder i verdenshavene.', 'Omkring 1 ud af 4 undersøgte fisk havde spist plast. Den, der spiser fisk 1–4 gange om ugen, kan få omkring 500 til 3.000 stykker mikroplast i sig om året.', 'Havet her venter på dig.'],
  es: ['Hasta 51 billones', 'de pequeños trozos de plástico flotan en los océanos del mundo.', 'Alrededor de 1 de cada 4 peces estudiados había comido plástico. Quien come pescado de 1 a 4 veces por semana puede ingerir entre unos 500 y 3.000 trozos de microplástico al año.', 'El mar de aquí te está esperando.'],
  pt: ['Até 51 biliões', 'de pequenos pedaços de plástico flutuam nos oceanos do mundo.', 'Cerca de 1 em cada 4 peixes estudados tinha comido plástico. Quem come peixe 1 a 4 vezes por semana pode ingerir cerca de 500 a 3.000 pedaços de microplástico por ano.', 'O mar aqui está à tua espera.']
};
// 6 Dec: and by the balls, when you have walked into the ball pit: play. OnePoll survey for Tropicana (2023, 2,000 British
// adults): 56% said they had lost their sense of fun, on average at age 27 (CBS News).
const PLAY = {
  en: ['More than half', 'of adults say they have lost their sense of fun as they grew older.', '56% say so – on average, the fun faded at age 27. The balls are waiting.', 'Remember how it felt to jump into a ball pit?'],
  sv: ['Mer än hälften', 'av alla vuxna säger att de har tappat sin känsla för lek och skoj med åren.', '56 % säger det – i snitt försvann det vid 27 års ålder. Bollarna väntar.', 'Minns du hur det kändes att hoppa ner i ett bollhav?'],
  de: ['Mehr als die Hälfte', 'der Erwachsenen sagt, dass ihnen der Spaß mit den Jahren abhandengekommen ist.', '56 % sagen das – im Schnitt mit 27 Jahren. Die Bälle warten.', 'Weißt du noch, wie es war, in ein Bällebad zu springen?'],
  fi: ['Yli puolet', 'aikuisista sanoo menettäneensä hauskanpidon tunteen vanhetessaan.', '56 % sanoo niin – keskimäärin 27-vuotiaana. Pallot odottavat.', 'Muistatko, miltä tuntui hypätä pallomereen?'],
  nb: ['Mer enn halvparten', 'av voksne sier at de har mistet følelsen av lek og moro med årene.', '56 % sier det – i snitt forsvant det ved 27 års alder. Ballene venter.', 'Husker du hvordan det føltes å hoppe ned i et ballbasseng?'],
  da: ['Mere end halvdelen', 'af voksne siger, at de har mistet følelsen af leg og sjov med årene.', '56 % siger det – i gennemsnit forsvandt det ved 27-årsalderen. Boldene venter.', 'Kan du huske, hvordan det føltes at hoppe ned i et boldbassin?'],
  es: ['Más de la mitad', 'de los adultos dice que ha perdido las ganas de divertirse con los años.', 'El 56 % lo dice: de media, la diversión se apagó a los 27 años. Las bolas te esperan.', '¿Recuerdas lo que se sentía al saltar a una piscina de bolas?'],
  pt: ['Mais de metade', 'dos adultos diz que perdeu o sentido de diversão com a idade.', '56% dizem-no – em média, a diversão desapareceu aos 27 anos. As bolas estão à espera.', 'Lembras-te de como era saltar para uma piscina de bolas?']
};
// 6 Dec (evening): in the library, by the bookcase: reading. UNESCO Institute for Statistics (2017): 387 million children of
// primary-school age not reaching minimum proficiency in reading, two-thirds of children not learning are in school. World Bank,
// UNICEF and others, State of Global Learning Poverty 2022: an estimated 70% of 10-year-olds in low- and middle-income countries
// cannot read and understand a simple text. UNESCO (Dec 2025): 762 million adults cannot read, two-thirds of them women.
const READ = {
  en: ['Nearly 400 million', 'children of primary-school age cannot read properly.', 'Most of them go to school. In poorer countries, 7 in 10 ten-year-olds cannot read and understand a simple story. And 762 million adults cannot read – two in three of them women.', 'Every book on these shelves is a door. Not every child gets to open one.'],
  sv: ['Nästan 400 miljoner', 'barn i lågstadie- och mellanstadieåldern kan inte läsa ordentligt.', 'De flesta av dem går i skolan. I fattigare länder kan 7 av 10 tioåringar inte läsa och förstå en enkel berättelse. Och 762 miljoner vuxna kan inte läsa – två av tre är kvinnor.', 'Varje bok i de här hyllorna är en dörr. Alla barn får inte öppna den.'],
  de: ['Fast 400 Millionen', 'Kinder im Grundschulalter können nicht richtig lesen.', 'Die meisten von ihnen gehen zur Schule. In ärmeren Ländern können 7 von 10 Zehnjährigen eine einfache Geschichte nicht lesen und verstehen. Und 762 Millionen Erwachsene können nicht lesen – zwei Drittel davon Frauen.', 'Jedes Buch in diesen Regalen ist eine Tür. Nicht jedes Kind darf sie öffnen.'],
  fi: ['Lähes 400 miljoonaa', 'alakouluikäistä lasta ei osaa lukea kunnolla.', 'Useimmat heistä käyvät koulua. Köyhemmissä maissa 7 kymmenestä 10-vuotiaasta ei osaa lukea ja ymmärtää yksinkertaista tarinaa. Ja 762 miljoonaa aikuista ei osaa lukea – kaksi kolmesta heistä on naisia.', 'Jokainen kirja näillä hyllyillä on ovi. Kaikki lapset eivät pääse avaamaan sitä.'],
  nb: ['Nesten 400 millioner', 'barn i barneskolealder kan ikke lese ordentlig.', 'De fleste av dem går på skolen. I fattigere land kan 7 av 10 tiåringer ikke lese og forstå en enkel fortelling. Og 762 millioner voksne kan ikke lese – to av tre er kvinner.', 'Hver bok i disse hyllene er en dør. Ikke alle barn får åpne den.'],
  da: ['Næsten 400 millioner', 'børn i grundskolealderen kan ikke læse ordentligt.', 'De fleste af dem går i skole. I fattigere lande kan 7 ud af 10 tiårige ikke læse og forstå en enkel historie. Og 762 millioner voksne kan ikke læse – to ud af tre er kvinder.', 'Hver bog på disse hylder er en dør. Ikke alle børn får lov at åbne den.'],
  es: ['Casi 400 millones', 'de niños en edad de primaria no saben leer bien.', 'La mayoría va a la escuela. En los países más pobres, 7 de cada 10 niños de 10 años no pueden leer y entender un cuento sencillo. Y 762 millones de adultos no saben leer: dos de cada tres son mujeres.', 'Cada libro de estas estanterías es una puerta. No todos los niños pueden abrirla.'],
  pt: ['Quase 400 milhões', 'de crianças em idade do ensino primário não sabem ler bem.', 'A maioria anda na escola. Nos países mais pobres, 7 em cada 10 crianças de 10 anos não conseguem ler e compreender uma história simples. E 762 milhões de adultos não sabem ler – dois em cada três são mulheres.', 'Cada livro destas estantes é uma porta. Nem todas as crianças a podem abrir.']
};
export function showRead() { showFlyer(READ, '#reading', 'letter'); }
// 7 Dec (evening): by the golden toothbrush and toothpaste in Santa's gift room. WHO oral health fact sheet (17 Mar 2025):
// oral diseases affect an estimated 3.7 billion people; untreated caries in permanent teeth is the most common health
// condition (Global Burden of Disease 2021); severe periodontal disease is estimated at more than 1 billion cases.
// The "2.5 billion with untreated caries" in Mathilda's text could not be confirmed (FDI gives 2.3 billion, without a year), so it is left out.
const TEETH = {
  en: ['3.7 billion people', 'in the world have diseases of the mouth.', 'Untreated tooth decay is the most common health condition on Earth, and severe gum disease counts more than a billion cases. A toothbrush and toothpaste can be a real gift.'],
  sv: ['3,7 miljarder människor', 'i världen har sjukdomar i munnen.', 'Obehandlad karies är det vanligaste hälsotillståndet i världen, och svår tandköttssjukdom räknas i mer än en miljard fall. En tandborste och tandkräm kan vara en riktig julklapp.'],
  de: ['3,7 Milliarden Menschen', 'weltweit haben Erkrankungen des Mundes.', 'Unbehandelte Karies ist die häufigste Gesundheitsstörung der Welt, und schwere Zahnfleischerkrankungen zählen über eine Milliarde Fälle. Zahnbürste und Zahnpasta können ein echtes Geschenk sein.'],
  fi: ['3,7 miljardia ihmistä', 'maailmassa sairastaa suun sairauksia.', 'Hoitamaton hammaskaries on maailman yleisin terveysongelma, ja vakavaa iensairautta on yli miljardi tapausta. Hammasharja ja hammastahna voivat olla oikea lahja.'],
  nb: ['3,7 milliarder mennesker', 'i verden har sykdommer i munnen.', 'Ubehandlet karies er den vanligste helsetilstanden i verden, og alvorlig tannkjøttsykdom teller over en milliard tilfeller. En tannbørste og tannkrem kan være en ekte gave.'],
  da: ['3,7 milliarder mennesker', 'i verden har sygdomme i munden.', 'Ubehandlet karies er den mest udbredte sundhedstilstand i verden, og alvorlig tandkødssygdom tæller over en milliard tilfælde. En tandbørste og tandpasta kan være en rigtig gave.'],
  es: ['3700 millones de personas', 'en el mundo tienen enfermedades bucodentales.', 'La caries sin tratar es la afección de salud más común del planeta, y la enfermedad grave de las encías suma más de mil millones de casos. Un cepillo y pasta de dientes pueden ser un verdadero regalo.'],
  pt: ['3,7 mil milhões de pessoas', 'no mundo têm doenças da boca.', 'A cárie não tratada é a condição de saúde mais comum do planeta, e a doença grave das gengivas soma mais de mil milhões de casos. Uma escova e pasta de dentes podem ser um verdadeiro presente.']
};
export function showTeeth() { showFlyer(TEETH, '#teeth', 'gift'); }
// 7 Dec (late evening): beside the Sleep Closet in the white bedroom. Benjafield et al., Lancet Respir Med 2019: 936 million
// adults aged 30-69 have obstructive sleep apnoea; ResMed (the study's sponsor, 9 Jul 2019): more than 85% undiagnosed.
// Sleep Foundation: 10-15% chronic insomnia (Bonnet & Arand 2022); women 40% more likely (Mong & Cusmano 2016).
// Stranges et al., Sleep 2012 (INDEPTH WHO-SAGE, 43,935 adults 50+ in 8 countries in Africa and Asia): 16.6% severe/extreme
// nocturnal sleep problems. Left out (not confirmed): "35% don't get enough sleep", "6.8 hours", "30%/16% insomnia", "46% of older adults".
export const SLEEP_AT = { x: -15.4, z: -3.05 };   // left of the Sleep Closet (its glass door swings to the right)
const SLEEP = {
  en: ['Nearly a billion adults', 'have obstructive sleep apnoea – their breathing stops again and again while they sleep. Most of them have never been diagnosed.', '10–15% of people live with chronic insomnia, and women are 40% more likely to have insomnia than men. In a study of over 40,000 older adults in Africa and Asia, 1 in 6 had severe sleep problems at night.'],
  sv: ['Nästan en miljard vuxna', 'har obstruktiv sömnapné – andningen stannar gång på gång medan de sover. De flesta har aldrig fått en diagnos.', '10–15 % av människor lever med kronisk sömnlöshet, och kvinnor löper 40 % större risk än män att drabbas. I en studie av över 40 000 äldre i Afrika och Asien hade 1 av 6 svåra sömnproblem på natten.'],
  de: ['Fast eine Milliarde Erwachsene', 'haben obstruktive Schlafapnoe – ihre Atmung setzt im Schlaf immer wieder aus. Die meisten von ihnen haben nie eine Diagnose bekommen.', '10–15 % der Menschen leben mit chronischer Schlaflosigkeit, und Frauen haben ein um 40 % höheres Risiko als Männer. In einer Studie mit über 40.000 älteren Menschen in Afrika und Asien hatte jeder Sechste nachts schwere Schlafprobleme.'],
  fi: ['Lähes miljardi aikuista', 'sairastaa obstruktiivista uniapneaa – hengitys katkeaa unen aikana yhä uudelleen. Useimmat heistä eivät ole koskaan saaneet diagnoosia.', '10–15 % ihmisistä elää kroonisen unettomuuden kanssa, ja naisilla unettomuus on 40 % yleisempää kuin miehillä. Yli 40 000 iäkkään tutkimuksessa Afrikassa ja Aasiassa joka kuudennella oli vaikeita yöunen ongelmia.'],
  nb: ['Nesten en milliard voksne', 'har obstruktiv søvnapné – pusten stopper igjen og igjen mens de sover. De fleste har aldri fått en diagnose.', '10–15 % av mennesker lever med kronisk søvnløshet, og kvinner har 40 % høyere risiko enn menn. I en studie av over 40 000 eldre i Afrika og Asia hadde 1 av 6 alvorlige søvnproblemer om natten.'],
  da: ['Næsten en milliard voksne', 'har obstruktiv søvnapnø – vejrtrækningen stopper igen og igen, mens de sover. De fleste har aldrig fået en diagnose.', '10–15 % af mennesker lever med kronisk søvnløshed, og kvinder har 40 % større risiko end mænd. I en undersøgelse af over 40.000 ældre i Afrika og Asien havde 1 ud af 6 alvorlige søvnproblemer om natten.'],
  es: ['Casi mil millones de adultos', 'tienen apnea obstructiva del sueño: dejan de respirar una y otra vez mientras duermen. La mayoría nunca ha sido diagnosticada.', 'Entre el 10 y el 15 % de las personas vive con insomnio crónico, y las mujeres tienen un 40 % más de probabilidades que los hombres. En un estudio con más de 40 000 personas mayores de África y Asia, 1 de cada 6 tenía problemas graves para dormir por la noche.'],
  pt: ['Quase mil milhões de adultos', 'têm apneia obstrutiva do sono: a respiração para vezes sem conta enquanto dormem. A maioria nunca foi diagnosticada.', 'Entre 10 e 15% das pessoas vivem com insónia crónica, e as mulheres têm 40% mais probabilidade do que os homens. Num estudo com mais de 40 000 pessoas idosas em África e na Ásia, 1 em cada 6 tinha problemas graves de sono à noite.']
};
export function showSleep() { showFlyer(SLEEP, '#sleep', 'heart'); }
// 7 Dec (late evening): beside the globe in the travel room. Pew Research Center, International travel (6 Dec 2023; spring
// 2023 survey in 24 countries): a median of 21% have never travelled to another country; only 3% of Indians have travelled
// abroad; more than 99% in Sweden and the Netherlands have; in Kenya 81% have not but would like to. Left out (no exact
// primary figure): Indonesia 92%, Nigeria 90%, Brazil 87%, Japan 34-35%, and "80% have never flown".
export const TRAVEL_AT = { x: -12.6, z: 0.0 };   /* in the open, between the globe and the door side, clear of the case and the rocket */
const TRAVEL = {
  en: ['Around 1 in 5 adults', 'in 24 countries have never been outside their own country.', 'In India only 3% have ever travelled abroad, while in Sweden and the Netherlands more than 99% have. In Kenya, 81% have never left the country but would like to.'],
  sv: ['Ungefär 1 av 5 vuxna', 'i 24 länder har aldrig varit utanför sitt eget land.', 'I Indien har bara 3 % någonsin rest utomlands, medan över 99 % har gjort det i Sverige och Nederländerna. I Kenya har 81 % aldrig lämnat landet men skulle vilja.'],
  de: ['Etwa jeder fünfte Erwachsene', 'in 24 Ländern war noch nie außerhalb des eigenen Landes.', 'In Indien sind nur 3 % jemals ins Ausland gereist, in Schweden und den Niederlanden über 99 %. In Kenia haben 81 % das Land nie verlassen, würden es aber gern.'],
  fi: ['Noin joka viides aikuinen', '24 maassa ei ole koskaan käynyt oman maansa ulkopuolella.', 'Intiassa vain 3 % on koskaan matkustanut ulkomaille, kun taas Ruotsissa ja Alankomaissa yli 99 %. Keniassa 81 % ei ole koskaan lähtenyt maasta, mutta haluaisi.'],
  nb: ['Omtrent 1 av 5 voksne', 'i 24 land har aldri vært utenfor sitt eget land.', 'I India har bare 3 % noen gang reist utenlands, mens over 99 % har gjort det i Sverige og Nederland. I Kenya har 81 % aldri forlatt landet, men vil gjerne.'],
  da: ['Omkring 1 ud af 5 voksne', 'i 24 lande har aldrig været uden for deres eget land.', 'I Indien har kun 3 % nogensinde rejst til udlandet, mens over 99 % har gjort det i Sverige og Holland. I Kenya har 81 % aldrig forladt landet, men vil gerne.'],
  es: ['Alrededor de 1 de cada 5 adultos', 'en 24 países nunca ha salido de su propio país.', 'En la India solo el 3 % ha viajado alguna vez al extranjero, mientras que en Suecia y los Países Bajos lo ha hecho más del 99 %. En Kenia, el 81 % nunca ha salido del país, pero le gustaría.'],
  pt: ['Cerca de 1 em cada 5 adultos', 'em 24 países nunca saiu do seu próprio país.', 'Na Índia, só 3% alguma vez viajaram para o estrangeiro, enquanto na Suécia e nos Países Baixos mais de 99% já o fizeram. No Quénia, 81% nunca saíram do país, mas gostariam.']
};
export function showTravel() { showFlyer(TRAVEL, '#travel', 'letter'); }
// 7 Dec (late evening): two bulbs in the X-In room. Beauty: World Data Lab (29 Apr 2026): the global beauty market is $637
// billion in 2026. WFP: ending hunger by 2030 would cost $40 billion a year (D. Beasley, 26 Jul 2021); a later WFP figure is
// $93 billion a year (UN DPPA). World Bank (Hutton & Varughese 2016): safely managed water and sanitation for all (SDG 6.1,
// 6.2) about $114 billion a year. 637 / (93 + 114) = 3.1, so "about three times ... together" holds even for the higher
// hunger figure. Left out (not confirmed): "$35-45 billion humanitarian funding", "$937 billion beauty and wellness".
// Mirror: The Real Cost of Beauty Ideals (Dove with Deloitte Access Economics and Harvard's STRIPED, Oct 2022; US, 2019):
// body dissatisfaction costs $305 billion a year, $221 billion of it well-being costs and $84 billion economic; 45 million
// people aged 10 and over (16%) severely affected.
export const BEAUTY_AT = { x: 11.6, z: -4.4 }, MIRROR_AT = { x: 15.95, z: -10.25 };   /* beauty: by the side table, out of the way to the next room; mirror: at the right end of the vanity, clear of the door's swing */
const BEAUTY = {
  en: ['$637 billion', 'a year is spent on beauty around the world.', 'That is about three times what it would cost each year to end world hunger ($40–93 billion) and bring safe water and toilets to everyone ($114 billion) – together.'],
  sv: ['637 miljarder dollar', 'om året läggs på skönhet i världen.', 'Det är ungefär tre gånger så mycket som det varje år skulle kosta att avskaffa hungern i världen (40–93 miljarder dollar) och ge alla rent vatten och toaletter (114 miljarder dollar) – tillsammans.'],
  de: ['637 Milliarden Dollar', 'werden weltweit jedes Jahr für Schönheit ausgegeben.', 'Das ist etwa dreimal so viel, wie es jährlich kosten würde, den Hunger in der Welt zu beenden (40–93 Milliarden Dollar) und allen sauberes Wasser und Toiletten zu geben (114 Milliarden Dollar) – zusammen.'],
  fi: ['637 miljardia dollaria', 'käytetään vuosittain kauneuteen eri puolilla maailmaa.', 'Se on noin kolme kertaa niin paljon kuin maksaisi vuosittain lopettaa maailman nälkä (40–93 miljardia dollaria) ja tuoda kaikille puhdas vesi ja käymälät (114 miljardia dollaria) – yhteensä.'],
  nb: ['637 milliarder dollar', 'i året brukes på skjønnhet i verden.', 'Det er omtrent tre ganger så mye som det hvert år ville koste å avskaffe sulten i verden (40–93 milliarder dollar) og gi alle rent vann og toaletter (114 milliarder dollar) – til sammen.'],
  da: ['637 milliarder dollar', 'om året bruges på skønhed i verden.', 'Det er omkring tre gange så meget, som det hvert år ville koste at afskaffe sulten i verden (40–93 milliarder dollar) og give alle rent vand og toiletter (114 milliarder dollar) – tilsammen.'],
  es: ['637 000 millones de dólares', 'al año se gastan en belleza en todo el mundo.', 'Es unas tres veces lo que costaría cada año acabar con el hambre en el mundo (40 000–93 000 millones) y dar agua potable y retretes a todos (114 000 millones), sumados.'],
  pt: ['637 mil milhões de dólares', 'por ano são gastos em beleza em todo o mundo.', 'É cerca de três vezes o que custaria por ano acabar com a fome no mundo (40–93 mil milhões) e levar água potável e casas de banho a todos (114 mil milhões) – juntos.']
};
const MIRROR = {
  en: ['$305 billion', 'a year is what body dissatisfaction costs the United States.', '45 million people there, aged 10 and over, are badly affected. $221 billion of the cost is to health and well-being – depression, anxiety and eating disorders among it – and $84 billion is healthcare and lost work. You are more than what the mirror shows.'],
  sv: ['305 miljarder dollar', 'om året är vad missnöje med den egna kroppen kostar USA.', '45 miljoner människor där, från 10 år och uppåt, är svårt drabbade. 221 miljarder dollar av kostnaden gäller hälsa och välmående – bland annat depression, ångest och ätstörningar – och 84 miljarder dollar vård och förlorat arbete. Du är mer än det spegeln visar.'],
  de: ['305 Milliarden Dollar', 'kostet die Unzufriedenheit mit dem eigenen Körper die USA jedes Jahr.', '45 Millionen Menschen dort, ab 10 Jahren, sind stark betroffen. 221 Milliarden Dollar der Kosten entfallen auf Gesundheit und Wohlbefinden – darunter Depressionen, Ängste und Essstörungen – und 84 Milliarden auf Behandlung und verlorene Arbeit. Du bist mehr als das, was der Spiegel zeigt.'],
  fi: ['305 miljardia dollaria', 'vuodessa on se, mitä tyytymättömyys omaan kehoon maksaa Yhdysvalloille.', 'Siellä 45 miljoonaa ihmistä, 10-vuotiaista alkaen, kärsii siitä vakavasti. Kustannuksista 221 miljardia dollaria kohdistuu terveyteen ja hyvinvointiin – muun muassa masennukseen, ahdistukseen ja syömishäiriöihin – ja 84 miljardia hoitoon ja menetettyyn työhön. Olet enemmän kuin peili näyttää.'],
  nb: ['305 milliarder dollar', 'i året er det misnøye med egen kropp koster USA.', '45 millioner mennesker der, fra 10 år og oppover, er hardt rammet. 221 milliarder dollar av kostnaden gjelder helse og velvære – blant annet depresjon, angst og spiseforstyrrelser – og 84 milliarder helsehjelp og tapt arbeid. Du er mer enn det speilet viser.'],
  da: ['305 milliarder dollar', 'om året er det, utilfredshed med egen krop koster USA.', '45 millioner mennesker der, fra 10 år og op, er hårdt ramt. 221 milliarder dollar af omkostningerne gælder helbred og trivsel – blandt andet depression, angst og spiseforstyrrelser – og 84 milliarder behandling og tabt arbejde. Du er mere end det, spejlet viser.'],
  es: ['305 000 millones de dólares', 'al año le cuesta a Estados Unidos la insatisfacción con el propio cuerpo.', 'Allí 45 millones de personas, de 10 años en adelante, la sufren gravemente. 221 000 millones del coste corresponden a la salud y el bienestar –entre ellos depresión, ansiedad y trastornos alimentarios– y 84 000 millones a atención sanitaria y trabajo perdido. Eres más de lo que muestra el espejo.'],
  pt: ['305 mil milhões de dólares', 'por ano é quanto a insatisfação com o próprio corpo custa aos Estados Unidos.', 'Lá, 45 milhões de pessoas, a partir dos 10 anos, são gravemente afetadas. 221 mil milhões do custo dizem respeito à saúde e ao bem-estar – entre eles depressão, ansiedade e perturbações alimentares – e 84 mil milhões a cuidados de saúde e trabalho perdido. És mais do que o espelho mostra.']
};
export function showBeauty() { showFlyer(BEAUTY, '#beauty', 'drop'); }
export function showMirror() { showFlyer(MIRROR, '#mirror', 'heart'); }
// 7 Dec (late evening): above the green gift on the table in the Think, Feel & Dream room. NRF winter holiday survey 2026
// (Prosper Insights & Analytics; nrf.com, Oct 2026): 47% of holiday shoppers would like gift cards, clothing 44%, books and
// other media 25%, personal care or beauty 24%; 27% plan to give an experience, up from 19% five years ago. Left out (not
// confirmed): the SHEIN figures (55% choose their own, cash 28%, vouchers 27%), "50% give experiences (Deloitte)", Listopia's barometer.
export const WISH_AT = { x: 13.64, z: 1.9 };
const WISH = {
  en: ['Gift cards', 'top the Christmas wish lists: 47% of holiday shoppers in the US would like one this year.', 'Next come clothing (44%), books and other media (25%) and beauty (24%). More people give experiences too: 27% plan to, up from 19% five years ago.'],
  sv: ['Presentkort', 'toppar önskelistorna till jul: 47 % av julhandlarna i USA vill ha ett i år.', 'Sedan kommer kläder (44 %), böcker och annan media (25 %) och skönhet (24 %). Fler ger också upplevelser: 27 % planerar att göra det, mot 19 % för fem år sedan.'],
  de: ['Gutscheinkarten', 'stehen ganz oben auf den Weihnachtswunschlisten: 47 % der Weihnachtseinkäufer in den USA wünschen sich dieses Jahr eine.', 'Danach kommen Kleidung (44 %), Bücher und andere Medien (25 %) und Kosmetik (24 %). Auch Erlebnisse werden öfter verschenkt: 27 % haben es vor, vor fünf Jahren waren es 19 %.'],
  fi: ['Lahjakortit', 'ovat joulun toivelistojen kärjessä: 47 % yhdysvaltalaisista jouluostoksilla olevista toivoo saavansa sellaisen tänä vuonna.', 'Seuraavina tulevat vaatteet (44 %), kirjat ja muu media (25 %) sekä kauneustuotteet (24 %). Myös elämyksiä annetaan yhä useammin: 27 % aikoo antaa sellaisen, kun viisi vuotta sitten 19 %.'],
  nb: ['Gavekort', 'topper ønskelistene til jul: 47 % av julehandlerne i USA vil gjerne ha et i år.', 'Deretter kommer klær (44 %), bøker og andre medier (25 %) og skjønnhet (24 %). Flere gir også opplevelser: 27 % planlegger det, mot 19 % for fem år siden.'],
  da: ['Gavekort', 'topper ønskesedlerne til jul: 47 % af julehandlende i USA vil gerne have et i år.', 'Derefter kommer tøj (44 %), bøger og andre medier (25 %) og skønhed (24 %). Flere giver også oplevelser: 27 % har planer om det, mod 19 % for fem år siden.'],
  es: ['Las tarjetas regalo', 'encabezan las listas de deseos navideños: el 47 % de los compradores en EE. UU. quiere una este año.', 'Les siguen la ropa (44 %), los libros y otros medios (25 %) y la belleza (24 %). También se regalan más experiencias: el 27 % piensa hacerlo, frente al 19 % de hace cinco años.'],
  pt: ['Os cartões-oferta', 'lideram as listas de desejos de Natal: 47% dos compradores nos EUA querem receber um este ano.', 'Seguem-se a roupa (44%), os livros e outros meios (25%) e a beleza (24%). Também se oferecem mais experiências: 27% planeiam fazê-lo, contra 19% há cinco anos.']
};
// 7 Dec (night): by the front steps of the house. Talker Research for Dave & Buster's, 5,000 U.S. adults (100 per state),
// online 21 Apr – 1 May 2026 (talkerresearch.com/are-us-adults-having-enough-fun): 48% say their life lacks fun, 52% that fun is
// harder to have than 10 years ago, 12% can't remember their last full free day for fun, and those short of fun want 17 more hours a week.
export const FUN_AT = { x: -3.5, z: 5.6 };
const FUN = {
  en: ['The fun deficit', '48% of adults in the US say their life lacks fun right now – and 52% find fun harder to have than 10 years ago.', '12% can\u2019t remember their last full free day for fun. Those short of fun say they would need about 17 more hours of it a week.'],
  sv: ['Nöjesunderskottet', '48 % av de vuxna i USA säger att livet just nu saknar roliga stunder – och 52 % tycker att det är svårare att ha roligt än för tio år sedan.', '12 % minns inte när de senast hade en hel ledig dag att bara ha roligt. De som har för lite roligt säger att de skulle behöva ungefär 17 timmar till i veckan.'],
  de: ['Das Spaßdefizit', '48 % der Erwachsenen in den USA sagen, dass ihrem Leben gerade der Spaß fehlt – und 52 % finden es schwerer als vor zehn Jahren, Spaß zu haben.', '12 % wissen nicht mehr, wann sie zuletzt einen ganzen freien Tag nur zum Vergnügen hatten. Wem Spaß fehlt, der bräuchte nach eigener Schätzung etwa 17 Stunden mehr pro Woche.'],
  fi: ['Hauskuusvaje', '48 % yhdysvaltalaisista aikuisista sanoo, että heidän elämästään puuttuu nyt hauskuutta – ja 52 % kokee hauskanpidon vaikeammaksi kuin kymmenen vuotta sitten.', '12 % ei muista, milloin heillä oli viimeksi kokonainen vapaapäivä pitää hauskaa. Ne, joilta hauskuus puuttuu, arvioivat tarvitsevansa noin 17 tuntia lisää viikossa.'],
  nb: ['Morounderskuddet', '48 % av voksne i USA sier at livet deres mangler moro akkurat nå – og 52 % synes det er vanskeligere å ha det gøy enn for ti år siden.', '12 % husker ikke sist de hadde en hel fridag bare for moro skyld. De som har for lite moro, anslår at de trenger rundt 17 timer mer i uka.'],
  da: ['Sjovunderskuddet', '48 % af voksne i USA siger, at deres liv mangler sjov lige nu – og 52 % synes, det er sværere at have det sjovt end for ti år siden.', '12 % kan ikke huske, hvornår de sidst havde en hel fridag bare til at have det sjovt. De, der mangler sjov, mener, de har brug for omkring 17 timer mere om ugen.'],
  es: ['El déficit de diversión', 'El 48 % de los adultos en EE. UU. dice que ahora mismo a su vida le falta diversión, y el 52 % cree que divertirse es más difícil que hace diez años.', 'El 12 % no recuerda cuándo tuvo por última vez un día libre entero para divertirse. Quienes se divierten poco calculan que necesitarían unas 17 horas más a la semana.'],
  pt: ['O défice de diversão', '48% dos adultos nos EUA dizem que agora falta diversão na sua vida – e 52% acham que divertir-se é mais difícil do que há dez anos.', '12% não se lembram da última vez que tiveram um dia livre inteiro para se divertirem. Quem se diverte pouco estima que precisaria de cerca de 17 horas a mais por semana.']
};
// 7 Dec (night): beside the Gulfstream's cockpit in the hangar. Carnegie Mellon HCII (Yuxuan Li, Hirokazu Shirado), news 30 Oct 2025;
// paper "Spontaneous Giving and Calculated Greed in Language Models" (arXiv:2502.17720, EMNLP 2025): in a Public Goods game
// non-reasoning models shared 96% of the time, the reasoning model 20%; in groups the reasoning models' selfishness dragged the
// cooperative models' collective performance down by 81%. Left out: the Reddit opinions (a forum thread, not a checkable fact).
export const PILOT_AT = { x: -63.6, z: 6.8 };
const PILOT = {
  en: ['Pilot cooperation', 'Smarter AI cooperates less: in a Carnegie Mellon study, AI models that reason step by step shared with the group only 20% of the time – models that didn\u2019t, 96%.', 'The selfishness was contagious too: in groups it dragged the cooperative models\u2019 joint result down by 81%.'],
  sv: ['Samarbete i cockpit', 'Smartare AI samarbetar mindre: i en studie från Carnegie Mellon delade AI-modeller som resonerar steg för steg med gruppen bara 20 % av gångerna – modeller som inte gör det 96 %.', 'Själviskheten smittade dessutom: i grupper drog den ner de samarbetsvilliga modellernas gemensamma resultat med 81 %.'],
  de: ['Zusammenarbeit im Cockpit', 'Klügere KI kooperiert weniger: In einer Studie der Carnegie Mellon University teilten KI-Modelle, die Schritt für Schritt nachdenken, nur in 20 % der Fälle mit der Gruppe – Modelle ohne diese Denkschritte in 96 %.', 'Der Egoismus war zudem ansteckend: In Gruppen zog er das gemeinsame Ergebnis der kooperativen Modelle um 81 % nach unten.'],
  fi: ['Yhteistyö ohjaamossa', 'Älykkäämpi tekoäly tekee vähemmän yhteistyötä: Carnegie Mellonin tutkimuksessa askel askeleelta päättelevät tekoälymallit jakoivat ryhmän kanssa vain 20 % kerroista – muut mallit 96 %.', 'Itsekkyys myös tarttui: ryhmissä se pudotti yhteistyöhaluisten mallien yhteistä tulosta 81 %.'],
  nb: ['Samarbeid i cockpit', 'Smartere KI samarbeider mindre: I en studie fra Carnegie Mellon delte KI-modeller som resonnerer steg for steg med gruppen bare 20 % av gangene – modeller som ikke gjør det, 96 %.', 'Egoismen smittet også: I grupper trakk den de samarbeidsvillige modellenes felles resultat ned med 81 %.'],
  da: ['Samarbejde i cockpittet', 'Klogere AI samarbejder mindre: I et studie fra Carnegie Mellon delte AI-modeller, der ræsonnerer trin for trin, med gruppen kun 20 % af gangene – modeller, der ikke gør, 96 %.', 'Egoismen smittede også: I grupper trak den de samarbejdsvillige modellers fælles resultat ned med 81 %.'],
  es: ['Cooperación en cabina', 'Una IA más lista coopera menos: en un estudio de Carnegie Mellon, los modelos de IA que razonan paso a paso compartieron con el grupo solo el 20 % de las veces; los que no razonan así, el 96 %.', 'Además, el egoísmo se contagiaba: en grupo hizo caer un 81 % el resultado conjunto de los modelos cooperativos.'],
  pt: ['Cooperação no cockpit', 'Uma IA mais inteligente coopera menos: num estudo da Carnegie Mellon, os modelos de IA que raciocinam passo a passo partilharam com o grupo apenas 20% das vezes – os que não o fazem, 96%.', 'O egoísmo também era contagioso: em grupo, fez cair 81% o resultado conjunto dos modelos cooperativos.']
};
export function showPilot() { showFlyer(PILOT, '#pilotcoop', 'family'); }
export function showFun() { showFlyer(FUN, '#fun', 'heart'); }
export function showWish() { showFlyer(WISH, '#wishes', 'gift'); }
export function showSea() { showFlyer(SEA, 'ocean plastic', 'wave'); }
export function showPlay() { showFlyer(PLAY, 'playfulness', 'gift'); }
let seaT = 0, seaLast = -1e9, seaShown = false, playShown = false, start = null;
export function tickScene(dt, active, p) {
  if (active !== 'aquarium') { seaT = 0; seaShown = false; playShown = false; start = null; return; }
  seaT += dt; if (!start && p) start = { x: p.x, z: p.z };
  // 6 Dec (night): the aquarium flyers open from their bulbs only
  const moved = p && start ? Math.hypot(p.x - start.x, p.z - start.z) : 0;

}

// 6 Dec (evening): out in the garden, by the spruces before the hangar: forests. FAO, State of the World's Forests 2020
// (80% of amphibian, 75% of bird and 68% of mammal species);
// Smithsonian (ForestGEO), "Five unexpected facts about forests" (2024): in a tropical rainforest an area the size of a
// baseball field can hold more than 166 tree species (a baseball field, not a baseball);
// FAO: more than 2 billion people depend on woodfuel for cooking or heating; close to 1.6 billion rely on forests for a living.
export const FOREST_AT = { x: -34.4, z: 12.4 };
const FOREST = {
  en: ['80% of amphibians', 'live in forests – and 75% of bird species and 68% of mammal species.', 'In a tropical rainforest, an area the size of a baseball field can hold more than 166 kinds of trees. More than 2 billion people cook or keep warm with wood, and about 1.6 billion live from the forest: food, honey, nuts, medicine and income.', 'Every forest is somebody’s home.'],
  sv: ['80 % av alla groddjur', 'lever i skogen – och 75 % av fågelarterna och 68 % av däggdjursarterna.', 'I en tropisk regnskog kan en yta stor som en basebollplan rymma mer än 166 trädarter. Mer än 2 miljarder människor lagar mat eller håller värmen med ved, och omkring 1,6 miljarder lever av skogen: mat, honung, nötter, medicin och inkomst.', 'Varje skog är någons hem.'],
  de: ['80 % der Amphibien', 'leben im Wald – und 75 % der Vogelarten und 68 % der Säugetierarten.', 'Im tropischen Regenwald können auf einer Fläche so groß wie ein Baseballfeld mehr als 166 Baumarten wachsen. Mehr als 2 Milliarden Menschen kochen oder heizen mit Holz, und rund 1,6 Milliarden leben vom Wald: Nahrung, Honig, Nüsse, Medizin und Einkommen.', 'Jeder Wald ist irgendjemandes Zuhause.'],
  fi: ['80 % sammakkoeläimistä', 'elää metsissä – samoin 75 % lintulajeista ja 68 % nisäkäslajeista.', 'Trooppisessa sademetsässä baseball-kentän kokoisella alueella voi kasvaa yli 166 puulajia. Yli 2 miljardia ihmistä valmistaa ruokansa tai lämmittää puulla, ja noin 1,6 miljardia saa elantonsa metsästä: ruokaa, hunajaa, pähkinöitä, lääkkeitä ja tuloja.', 'Jokainen metsä on jonkun koti.'],
  nb: ['80 % av amfibiene', 'lever i skogen – og 75 % av fugleartene og 68 % av pattedyrartene.', 'I en tropisk regnskog kan et område på størrelse med en baseballbane romme mer enn 166 treslag. Mer enn 2 milliarder mennesker lager mat eller holder varmen med ved, og rundt 1,6 milliarder lever av skogen: mat, honning, nøtter, medisin og inntekt.', 'Hver skog er noens hjem.'],
  da: ['80 % af padderne', 'lever i skove – og 75 % af fuglearterne og 68 % af pattedyrarterne.', 'I en tropisk regnskov kan et område på størrelse med en baseballbane rumme mere end 166 træarter. Mere end 2 milliarder mennesker laver mad eller holder varmen med brænde, og omkring 1,6 milliarder lever af skoven: mad, honning, nødder, medicin og indkomst.', 'Hver skov er nogens hjem.'],
  es: ['El 80 % de los anfibios', 'vive en los bosques, igual que el 75 % de las especies de aves y el 68 % de las de mamíferos.', 'En una selva tropical, un área del tamaño de un campo de béisbol puede albergar más de 166 especies de árboles. Más de 2.000 millones de personas cocinan o se calientan con leña, y unos 1.600 millones viven del bosque: alimentos, miel, frutos secos, medicinas e ingresos.', 'Cada bosque es el hogar de alguien.'],
  pt: ['80% dos anfíbios', 'vivem nas florestas – tal como 75% das espécies de aves e 68% das de mamíferos.', 'Numa floresta tropical, uma área do tamanho de um campo de basebol pode ter mais de 166 espécies de árvores. Mais de 2 mil milhões de pessoas cozinham ou aquecem-se com lenha, e cerca de 1,6 mil milhões vivem da floresta: alimentos, mel, frutos secos, medicamentos e rendimento.', 'Cada floresta é a casa de alguém.']
};
// 7 Dec: in the gym. Buyalskaya, Ho, Milkman, Li, Duckworth & Camerer, PNAS 2023 (Caltech news, 17 Apr 2023): gym attendance
// took about six months on average to become predictable, handwashing among hospital workers a few weeks. Norcross & Vangarelli,
// J Subst Abuse 1988 (200 resolvers): 77% kept their resolution for a week, 55% for a month, 40% for six months, 19% for two years.
// 7 Dec: by the stable. Save the Children, "Stop the War on Children" (19 Nov 2026, with PRIO): about 589 million children lived in
// conflict zones in 2025 (within 50 km of fighting), nearly one in four and the most since 1990. Save the Children, Stop the War on
// Children (2019): at least 550,000 babies died of the indirect effects of conflict 2013–2017 in the 10 worst-affected countries.
export const CONFLICT_AT = { x: 26.3, z: 1.9 };
const CONFLICT = {
  en: ['589 million children', 'lived in conflict zones in 2025 – nearly one in four, the most since records began in 1990.', 'War also kills far from the fighting: through hunger, bombed hospitals and blocked aid, conflict has been estimated to cost the lives of at least 100,000 babies a year.'],
  sv: ['589 miljoner barn', 'levde i konfliktområden 2025 – nästan vart fjärde barn, fler än någonsin sedan mätningarna började 1990.', 'Krig dödar också långt från striderna: genom svält, bombade sjukhus och stoppad hjälp har konflikter beräknats kosta minst 100 000 spädbarn livet varje år.'],
  de: ['589 Millionen Kinder', 'lebten 2025 in Konfliktgebieten – fast jedes vierte Kind, so viele wie nie seit Beginn der Aufzeichnungen 1990.', 'Krieg tötet auch fern der Kämpfe: durch Hunger, zerbombte Krankenhäuser und blockierte Hilfe kosten Konflikte Schätzungen zufolge jedes Jahr mindestens 100.000 Babys das Leben.'],
  fi: ['589 miljoonaa lasta', 'eli konfliktialueilla vuonna 2025 – lähes joka neljäs lapsi, eniten mittausten alettua vuonna 1990.', 'Sota tappaa myös kaukana taisteluista: nälän, pommitettujen sairaaloiden ja estetyn avun vuoksi konfliktien on arvioitu vievän vuosittain ainakin 100 000 vauvan hengen.'],
  nb: ['589 millioner barn', 'levde i konfliktområder i 2025 – nesten hvert fjerde barn, flest siden målingene begynte i 1990.', 'Krig dreper også langt fra kampene: gjennom sult, bombede sykehus og stanset hjelp er konflikter anslått å koste minst 100 000 spedbarn livet hvert år.'],
  da: ['589 millioner børn', 'levede i konfliktzoner i 2025 – næsten hvert fjerde barn, flest siden målingerne begyndte i 1990.', 'Krig dræber også langt fra kampene: gennem sult, bombede hospitaler og blokeret nødhjælp anslås konflikter at koste mindst 100.000 spædbørn livet hvert år.'],
  es: ['589 millones de niños', 'vivían en zonas de conflicto en 2025: casi uno de cada cuatro, la cifra más alta desde que hay registros (1990).', 'La guerra también mata lejos del combate: por el hambre, los hospitales bombardeados y la ayuda bloqueada, se estima que los conflictos cuestan la vida de al menos 100.000 bebés al año.'],
  pt: ['589 milhões de crianças', 'viviam em zonas de conflito em 2025 – quase uma em cada quatro, o número mais alto desde que há registos (1990).', 'A guerra também mata longe dos combates: pela fome, pelos hospitais bombardeados e pela ajuda bloqueada, estima-se que os conflitos custem a vida de pelo menos 100 mil bebés por ano.']
};
export function showConflict() { showFlyer(CONFLICT, '#conflict', 'heart'); }
// 7 Dec: in the Christmas salon. UN Women, Gender Snapshot 2026 (via UNRIC, "AI is advancing fast – women are being left behind"):
// women are around 22% of AI professionals worldwide and hold fewer than 14% of senior leadership positions.
const AIWOMEN = {
  en: ['22% of AI professionals', 'worldwide are women – so men hold nearly 80% of the jobs building artificial intelligence.', 'At the top it is even fewer: women hold less than 14% of senior leadership positions in AI.'],
  sv: ['22 % av AI-yrkesverksamma', 'i världen är kvinnor – män har alltså nästan 80 % av jobben med att bygga artificiell intelligens.', 'Högst upp är de ännu färre: kvinnor har mindre än 14 % av de högsta ledande positionerna inom AI.'],
  de: ['22 % der KI-Fachkräfte', 'weltweit sind Frauen – Männer haben also fast 80 % der Jobs, in denen künstliche Intelligenz gebaut wird.', 'An der Spitze sind es noch weniger: Frauen haben weniger als 14 % der Führungspositionen in der KI.'],
  fi: ['22 % tekoälyammattilaisista', 'maailmassa on naisia – miehillä on siis lähes 80 % tekoälyä rakentavista työpaikoista.', 'Huipulla heitä on vielä vähemmän: naisilla on alle 14 % tekoälyalan ylimmän johdon tehtävistä.'],
  nb: ['22 % av KI-fagfolkene', 'i verden er kvinner – menn har altså nesten 80 % av jobbene med å bygge kunstig intelligens.', 'På toppen er de enda færre: kvinner har under 14 % av de øverste lederstillingene innen KI.'],
  da: ['22 % af AI-fagfolkene', 'i verden er kvinder – mænd har altså næsten 80 % af jobbene med at bygge kunstig intelligens.', 'I toppen er de endnu færre: kvinder har under 14 % af de øverste lederstillinger inden for AI.'],
  es: ['El 22 % de los profesionales de la IA', 'en el mundo son mujeres: los hombres ocupan casi el 80 % de los empleos que construyen la inteligencia artificial.', 'En la cima son aún menos: las mujeres ocupan menos del 14 % de los puestos de alta dirección en IA.'],
  pt: ['22% dos profissionais de IA', 'no mundo são mulheres – os homens ocupam quase 80% dos empregos que constroem a inteligência artificial.', 'No topo são ainda menos: as mulheres ocupam menos de 14% dos cargos de liderança sénior em IA.']
};
export function showAIWomen() { showFlyer(AIWOMEN, '#aiwomen', 'heart'); }
// 8 Dec: by the white speaker in the Christmas salon: the Swedish songs most played in the world on Spotify. Wake Me Up: 3.307 billion
// (Wikipedia, List of Spotify streaming records, as of 5 Dec 2026). The order of the next four differs between trackers, so none is given.
const SONGS = {
  en: ["Wake Me Up", "by Avicii is the most played Swedish song in the world on Spotify: over 3.3 billion plays.", "Also among the most played: The Nights (Avicii), Lush Life (Zara Larsson), Dancing Queen (ABBA) and Symphony (Clean Bandit & Zara Larsson). The Final Countdown (Europe) is around number 33, with about 870 million plays.<br><a class=\"src\" href=\"https://open.spotify.com/playlist/5yO8kHVQ19lgs7mZLQhX6T\" target=\"_blank\" rel=\"noopener\">Listen on Spotify ↗</a>"],
  sv: ["Wake Me Up", "av Avicii är den mest spelade svenska låten i världen på Spotify: över 3,3 miljarder spelningar.", "Också bland de mest spelade: The Nights (Avicii), Lush Life (Zara Larsson), Dancing Queen (ABBA) och Symphony (Clean Bandit & Zara Larsson). The Final Countdown (Europe) ligger runt plats 33, med cirka 870 miljoner spelningar.<br><a class=\"src\" href=\"https://open.spotify.com/playlist/5yO8kHVQ19lgs7mZLQhX6T\" target=\"_blank\" rel=\"noopener\">Lyssna på Spotify ↗</a>"],
  de: ["Wake Me Up", "von Avicii ist der weltweit meistgespielte schwedische Song auf Spotify: über 3,3 Milliarden Wiedergaben.", "Ebenfalls unter den meistgespielten: The Nights (Avicii), Lush Life (Zara Larsson), Dancing Queen (ABBA) und Symphony (Clean Bandit & Zara Larsson). The Final Countdown (Europe) liegt etwa auf Platz 33, mit rund 870 Millionen Wiedergaben.<br><a class=\"src\" href=\"https://open.spotify.com/playlist/5yO8kHVQ19lgs7mZLQhX6T\" target=\"_blank\" rel=\"noopener\">Auf Spotify anhören ↗</a>"],
  fi: ["Wake Me Up", "– Aviciin kappale on maailman soitetuin ruotsalainen kappale Spotifyssa: yli 3,3 miljardia kuuntelukertaa.", "Soitetuimpien joukossa myös: The Nights (Avicii), Lush Life (Zara Larsson), Dancing Queen (ABBA) ja Symphony (Clean Bandit & Zara Larsson). The Final Countdown (Europe) on noin sijalla 33, noin 870 miljoonalla kuuntelukerralla.<br><a class=\"src\" href=\"https://open.spotify.com/playlist/5yO8kHVQ19lgs7mZLQhX6T\" target=\"_blank\" rel=\"noopener\">Kuuntele Spotifyssa ↗</a>"],
  nb: ["Wake Me Up", "av Avicii er den mest spilte svenske låten i verden på Spotify: over 3,3 milliarder avspillinger.", "Også blant de mest spilte: The Nights (Avicii), Lush Life (Zara Larsson), Dancing Queen (ABBA) og Symphony (Clean Bandit & Zara Larsson). The Final Countdown (Europe) ligger rundt plass 33, med omtrent 870 millioner avspillinger.<br><a class=\"src\" href=\"https://open.spotify.com/playlist/5yO8kHVQ19lgs7mZLQhX6T\" target=\"_blank\" rel=\"noopener\">Hør på Spotify ↗</a>"],
  da: ["Wake Me Up", "af Avicii er den mest spillede svenske sang i verden på Spotify: over 3,3 milliarder afspilninger.", "Også blandt de mest spillede: The Nights (Avicii), Lush Life (Zara Larsson), Dancing Queen (ABBA) og Symphony (Clean Bandit & Zara Larsson). The Final Countdown (Europe) ligger omkring nummer 33, med cirka 870 millioner afspilninger.<br><a class=\"src\" href=\"https://open.spotify.com/playlist/5yO8kHVQ19lgs7mZLQhX6T\" target=\"_blank\" rel=\"noopener\">Lyt på Spotify ↗</a>"],
  es: ["Wake Me Up", "de Avicii es la canción sueca más escuchada del mundo en Spotify: más de 3300 millones de reproducciones.", "También entre las más escuchadas: The Nights (Avicii), Lush Life (Zara Larsson), Dancing Queen (ABBA) y Symphony (Clean Bandit & Zara Larsson). The Final Countdown (Europe) ronda el puesto 33, con unos 870 millones de reproducciones.<br><a class=\"src\" href=\"https://open.spotify.com/playlist/5yO8kHVQ19lgs7mZLQhX6T\" target=\"_blank\" rel=\"noopener\">Escuchar en Spotify ↗</a>"],
  pt: ["Wake Me Up", "de Avicii é a canção sueca mais ouvida do mundo no Spotify: mais de 3,3 mil milhões de reproduções.", "Também entre as mais ouvidas: The Nights (Avicii), Lush Life (Zara Larsson), Dancing Queen (ABBA) e Symphony (Clean Bandit & Zara Larsson). The Final Countdown (Europe) anda pelo 33.º lugar, com cerca de 870 milhões de reproduções.<br><a class=\"src\" href=\"https://open.spotify.com/playlist/5yO8kHVQ19lgs7mZLQhX6T\" target=\"_blank\" rel=\"noopener\">Ouvir no Spotify ↗</a>"]
};
export function showSongs() { showFlyer(SONGS, '#swedishsongs', 'note'); }
// 8 Dec: by the second mirror in the X-In room (the one that flatters you). Cheng et al., "Sycophantic AI decreases prosocial
// intentions and promotes dependence", Science 391, eaec8352 (26 Mar 2026), first covered by The Guardian (24 Oct 2025, preprint):
// 11 models affirmed users' actions 49% more often than humans; users rated sycophantic replies higher and trusted them more.
export const SYCO_AT = { x: 14.25, z: -10.25 };
const SYCO = {
  en: ["Validation and backup", "People rate AI higher and trust it more when it takes their side of a story or affirms their choices.", "Across 11 leading AI models, the AI backed users’ actions 49% more often than people did – even when they described deceiving or harming someone.", "Sycophancy"],
  sv: ["Medhåll och uppbackning", "Människor ger AI högre betyg och litar mer på den när den håller med om deras version av en historia eller bekräftar deras val.", "I 11 ledande AI-modeller backade AI:n upp användarnas handlingar 49 % oftare än människor gjorde – även när de beskrev att de lurat eller skadat någon.", "Inställsamhet"],
  de: ["Bestätigung und Rückendeckung", "Menschen bewerten KI besser und vertrauen ihr mehr, wenn sie ihre Sicht einer Geschichte stützt oder ihre Entscheidungen bestätigt.", "Bei 11 führenden KI-Modellen gab die KI den Handlungen der Nutzer 49 % häufiger recht als Menschen – selbst wenn diese beschrieben, jemanden getäuscht oder verletzt zu haben.", "Schmeichelei"],
  fi: ["Myötäily ja tuki", "Ihmiset arvioivat tekoälyn paremmaksi ja luottavat siihen enemmän, kun se asettuu heidän puolelleen tarinassa tai vahvistaa heidän valintansa.", "11 johtavassa tekoälymallissa tekoäly tuki käyttäjien tekoja 49 % useammin kuin ihmiset – silloinkin, kun he kertoivat pettäneensä tai vahingoittaneensa jotakuta.", "Mielistely"],
  nb: ["Medhold og støtte", "Folk gir KI bedre karakter og stoler mer på den når den tar deres side i en historie eller bekrefter valgene deres.", "I 11 ledende KI-modeller støttet KI-en brukernes handlinger 49 % oftere enn mennesker gjorde – selv når de beskrev at de hadde lurt eller skadet noen.", "Smiger"],
  da: ["Medhold og opbakning", "Folk vurderer AI højere og stoler mere på den, når den tager deres side af en historie eller bekræfter deres valg.", "I 11 førende AI-modeller bakkede AI’en brugernes handlinger op 49 % oftere end mennesker gjorde – selv når de beskrev, at de havde snydt eller skadet nogen.", "Smiger"],
  es: ["Validación y respaldo", "La gente valora mejor a la IA y confía más en ella cuando le da la razón en su versión de una historia o respalda sus decisiones.", "En 11 modelos de IA líderes, la IA respaldó las acciones de los usuarios un 49 % más a menudo que las personas, incluso cuando contaban que habían engañado o hecho daño a alguien.", "Complacencia"],
  pt: ["Validação e apoio", "As pessoas avaliam melhor a IA e confiam mais nela quando lhes dá razão na sua versão de uma história ou confirma as suas escolhas.", "Em 11 modelos de IA de topo, a IA apoiou as ações dos utilizadores 49% mais vezes do que as pessoas – mesmo quando descreviam ter enganado ou prejudicado alguém.", "Bajulação"]
};
export function showSyco() { showFlyer(SYCO, '#sycophancy', 'heart'); }
// 9 Dec: by the basketball hoop – why grown-ups play ball (sources.html#playball)
export const BALL_AT = { x: -16.25, z: 1.75 };
const BALL = {
  en: ["Why grown-ups play ball", "Throwing, catching and chasing a ball is play, and play helps us think better and faster, says the historian John Fox. For adults, team sport goes with less stress and a stronger sense of belonging than exercising alone.", "Regular activity protects the heart and lifts the mood. Play with care, though: in recreational basketball, about 4 ankle injuries happen for every 1,000 times someone plays – most often on landing.", "Play ball"],
  sv: ["Varför vuxna spelar boll", "Att kasta, fånga och jaga en boll är lek, och lek hjälper oss att tänka bättre och snabbare, säger historikern John Fox. För vuxna hänger lagidrott ihop med mindre stress och en starkare känsla av gemenskap än att träna ensam.", "Regelbunden rörelse skyddar hjärtat och lyfter humöret. Men lek med varsamhet: i motionsbasket sker ungefär 4 fotledsskador per 1 000 gånger någon spelar – oftast vid landning.", "Spela boll"],
  de: ["Warum Erwachsene Ball spielen", "Einen Ball werfen, fangen und jagen ist Spiel, und Spiel hilft uns, besser und schneller zu denken, sagt der Historiker John Fox. Bei Erwachsenen geht Mannschaftssport mit weniger Stress und einem stärkeren Zugehörigkeitsgefühl einher als allein zu trainieren.", "Regelmäßige Bewegung schützt das Herz und hebt die Stimmung. Aber spiel mit Vorsicht: Im Freizeitbasketball kommt es auf 1.000 Einsätze zu etwa 4 Knöchelverletzungen – meist bei der Landung.", "Ballspiel"],
  fi: ["Miksi aikuiset pelaavat palloa", "Pallon heittäminen, kiinniottaminen ja jahtaaminen on leikkiä, ja leikki auttaa ajattelemaan paremmin ja nopeammin, sanoo historioitsija John Fox. Aikuisilla joukkueurheilu liittyy vähäisempään stressiin ja vahvempaan yhteenkuuluvuuteen kuin yksin treenaaminen.", "Säännöllinen liikunta suojaa sydäntä ja kohottaa mielialaa. Leiki kuitenkin varoen: harrastekoripallossa sattuu noin 4 nilkkavammaa 1 000 pelikertaa kohden – useimmiten alastulossa.", "Pallopeli"],
  nb: ["Hvorfor voksne spiller ball", "Å kaste, fange og jage en ball er lek, og lek hjelper oss å tenke bedre og raskere, sier historikeren John Fox. For voksne henger lagidrett sammen med mindre stress og en sterkere følelse av tilhørighet enn å trene alene.", "Regelmessig aktivitet beskytter hjertet og løfter humøret. Men lek med forsiktighet: i mosjonsbasket skjer det omtrent 4 ankelskader per 1 000 ganger noen spiller – oftest ved landing.", "Ballspill"],
  da: ["Hvorfor voksne spiller bold", "At kaste, gribe og jage en bold er leg, og leg hjælper os til at tænke bedre og hurtigere, siger historikeren John Fox. For voksne hænger holdsport sammen med mindre stress og en stærkere følelse af fællesskab end at træne alene.", "Regelmæssig motion beskytter hjertet og løfter humøret. Men leg med omtanke: i motionsbasket sker der omkring 4 ankelskader for hver 1.000 gange nogen spiller – oftest ved landing.", "Boldspil"],
  es: ["Por qué los adultos juegan a la pelota", "Lanzar, atrapar y perseguir una pelota es jugar, y el juego nos ayuda a pensar mejor y más rápido, dice el historiador John Fox. En los adultos, el deporte en equipo va unido a menos estrés y un mayor sentido de pertenencia que entrenar a solas.", "La actividad regular protege el corazón y levanta el ánimo. Pero juega con cuidado: en el baloncesto recreativo se producen unas 4 lesiones de tobillo por cada 1.000 veces que alguien juega, sobre todo al caer.", "A jugar"],
  pt: ["Porque é que os adultos jogam à bola", "Atirar, apanhar e perseguir uma bola é brincar, e brincar ajuda-nos a pensar melhor e mais depressa, diz o historiador John Fox. Nos adultos, o desporto de equipa anda a par de menos stress e de um sentido de pertença mais forte do que treinar sozinho.", "A atividade regular protege o coração e melhora o humor. Mas joga com cuidado: no basquetebol recreativo há cerca de 4 lesões no tornozelo por cada 1000 vezes que alguém joga – sobretudo na aterragem.", "Jogar à bola"]
};
export function showBall() { showFlyer(BALL, '#playball', 'heart'); }
export const HABITS_AT = { x: -25.4, z: -6.4 };
const HABITS = {
  en: ['About 6 months', 'is how long gym visits took, on average, to settle into a habit you could predict. Handwashing among hospital workers took only a few weeks.', 'New Year\'s resolutions fade much faster: in one study 77% kept theirs for a week, 55% for a month and just 19% for two years. Give a new habit time.'],
  sv: ['Omkring 6 månader', 'tog det i snitt innan gymbesöken blev en vana som gick att förutsäga. Handtvätt bland sjukhuspersonal tog bara några veckor.', 'Nyårslöften bleknar mycket snabbare: i en studie höll 77 % sitt i en vecka, 55 % i en månad och bara 19 % i två år. Ge en ny vana tid.'],
  de: ['Etwa 6 Monate', 'dauerte es im Schnitt, bis Besuche im Fitnessstudio zu einer vorhersagbaren Gewohnheit wurden. Händewaschen beim Klinikpersonal nur wenige Wochen.', 'Neujahrsvorsätze verblassen viel schneller: In einer Studie hielten 77 % ihren eine Woche, 55 % einen Monat und nur 19 % zwei Jahre. Gib einer neuen Gewohnheit Zeit.'],
  fi: ['Noin 6 kuukautta', 'kesti keskimäärin, ennen kuin kuntosalikäynneistä tuli ennustettava tapa. Käsienpesu sairaalahenkilökunnalla vakiintui muutamassa viikossa.', 'Uudenvuodenlupaukset hiipuvat paljon nopeammin: eräässä tutkimuksessa 77 % piti lupauksensa viikon, 55 % kuukauden ja vain 19 % kaksi vuotta. Anna uudelle tavalle aikaa.'],
  nb: ['Omtrent 6 måneder', 'tok det i snitt før treningsbesøkene ble en vane man kunne forutsi. Håndvask blant sykehusansatte tok bare noen uker.', 'Nyttårsforsetter blekner mye raskere: i én studie holdt 77 % sitt i en uke, 55 % i en måned og bare 19 % i to år. Gi en ny vane tid.'],
  da: ['Omkring 6 måneder', 'tog det i gennemsnit, før besøg i fitnesscentret blev en vane, man kunne forudsige. Håndvask blandt sygehuspersonale tog kun nogle få uger.', 'Nytårsforsætter falmer meget hurtigere: i én undersøgelse holdt 77 % deres i en uge, 55 % i en måned og kun 19 % i to år. Giv en ny vane tid.'],
  es: ['Unos 6 meses', 'tardaron de media las visitas al gimnasio en convertirse en un hábito predecible. Lavarse las manos en el personal hospitalario, solo unas semanas.', 'Los propósitos de Año Nuevo se desvanecen mucho antes: en un estudio, el 77 % mantuvo el suyo una semana, el 55 % un mes y solo el 19 % dos años. Dale tiempo a un hábito nuevo.'],
  pt: ['Cerca de 6 meses', 'foi quanto demorou, em média, para as idas ao ginásio se tornarem um hábito previsível. Lavar as mãos entre profissionais hospitalares levou só algumas semanas.', 'As resoluções de Ano Novo desvanecem muito mais depressa: num estudo, 77% mantiveram a sua durante uma semana, 55% durante um mês e só 19% durante dois anos. Dê tempo a um hábito novo.']
};
export function showHabits() { showFlyer(HABITS, '#habits', 'heart'); }
let forestWas = false, forestLast = -1e9;
// 7 Dec: the bulb over the fire extinguisher by the west stairs (NFPA and the U.S. Fire Administration; see sources.html#candles)
const CANDLES = {
  en: ['About 2.5 times', 'as many home candle fires start on Christmas Day as on an average day in the US, and Christmas Eve comes second. December is the peak month for candle fires.', 'In 3 of 5 candle fires, something that could burn was too close. Keep candles 30 cm from anything that burns, and blow them out when you leave the room.'],
  sv: ['Ungefär 2,5 gånger', 'fler bränder från levande ljus startar i hemmen på juldagen än en vanlig dag i USA, och julafton kommer tvåa. December är toppmånaden för ljusbränder.', 'I 3 av 5 ljusbränder stod något brännbart för nära. Håll ljusen 30 cm från allt som kan brinna, och blås ut dem när du lämnar rummet.'],
  de: ['Etwa 2,5-mal', 'so viele Kerzenbrände in Wohnungen beginnen in den USA am ersten Weihnachtstag wie an einem durchschnittlichen Tag; Heiligabend folgt auf Platz zwei. Der Dezember ist der Spitzenmonat für Kerzenbrände.', 'Bei 3 von 5 Kerzenbränden stand etwas Brennbares zu nah. Halte Kerzen 30 cm von allem fern, was brennen kann, und blase sie aus, wenn du den Raum verlässt.'],
  fi: ['Noin 2,5 kertaa', 'enemmän kynttiläpaloja syttyy kodeissa joulupäivänä kuin tavallisena päivänä Yhdysvalloissa, ja jouluaatto on toisena. Joulukuu on kynttiläpalojen huippukuukausi.', 'Kolmessa viidestä kynttiläpalosta jokin syttyvä oli liian lähellä. Pidä kynttilät 30 cm:n päässä kaikesta, mikä voi palaa, ja sammuta ne, kun lähdet huoneesta.'],
  nb: ['Omtrent 2,5 ganger', 'så mange stearinlysbranner starter i hjemmet første juledag som en vanlig dag i USA, og julaften kommer på andreplass. Desember er toppmåneden for lysbranner.', 'I 3 av 5 lysbranner sto noe brennbart for nær. Hold lysene 30 cm fra alt som kan brenne, og blås dem ut når du går ut av rommet.'],
  da: ['Omkring 2,5 gange', 'så mange stearinlysbrande starter i hjemmet juledag som på en gennemsnitlig dag i USA, og juleaften kommer på andenpladsen. December er topmåneden for lysbrande.', 'I 3 ud af 5 lysbrande stod noget brændbart for tæt. Hold lys 30 cm fra alt, der kan brænde, og pust dem ud, når du forlader rummet.'],
  es: ['Unas 2,5 veces', 'más incendios de velas en casa empiezan el día de Navidad que un día normal en EE. UU., y Nochebuena queda segunda. Diciembre es el mes con más incendios de velas.', 'En 3 de cada 5 incendios de velas había algo inflamable demasiado cerca. Mantén las velas a 30 cm de todo lo que pueda arder y apágalas al salir de la habitación.'],
  pt: ['Cerca de 2,5 vezes', 'mais incêndios de velas começam em casa no dia de Natal do que num dia normal nos EUA, e a véspera de Natal fica em segundo. Dezembro é o mês com mais incêndios de velas.', 'Em 3 de cada 5 incêndios de velas havia algo inflamável perto demais. Mantenha as velas a 30 cm de tudo o que possa arder e apague-as ao sair da divisão.']
};
export function showCandles() { showFlyer(CANDLES, '#candles', 'candle'); }
export function showForest() { showFlyer(FOREST, 'forests', 'gift'); }
export function tickGarden(active, p) {
  const near = active === 'garden' && p && Math.hypot(p.x - FOREST_AT.x, p.z - FOREST_AT.z) < 4.2;

  forestWas = near;
}
