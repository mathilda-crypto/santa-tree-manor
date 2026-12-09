// Languages (5 Dec): a small language button in the top right corner. The walkthrough's own words (the buttons, the
// hints, the prompts, the welcome) are shown in the chosen language; the quotes follow it from the next visit.
// The choice is kept on this device (localStorage 'stm-manor-lang').
export const LANGS = [['en', 'English'], ['sv', 'Svenska'], ['de', 'Deutsch'], ['fi', 'Suomi'], ['nb', 'Norsk'], ['da', 'Dansk'], ['es', 'Español'], ['pt', 'Português']];
const KEY = 'stm-manor-lang';
export let lang = (() => { try { const l = localStorage.getItem(KEY); if (l && LANGS.some(x => x[0] === l)) return l; } catch (e) {}
  return 'en'; })();   // 7 Dec (night): always English to start; another language only when chosen with the language button
// [en, sv, de, fi, nb, da, es, pt]
const W = [
  ['The Santa Tree', 'The Santa Tree', 'The Santa Tree', 'The Santa Tree', 'The Santa Tree', 'The Santa Tree', 'The Santa Tree', 'The Santa Tree'],
  ['Santa’s house up north, preparing for Christmas', 'Tomtens hus i norr, en förberedelse för jul', 'Das Haus des Weihnachtsmanns hoch im Norden bereitet sich auf Weihnachten vor', 'Joulupukin talo kaukana pohjoisessa valmistautuu jouluun', 'Julenissens hus langt mot nord gjør seg klar til jul', 'Julemandens hus højt mod nord gør sig klar til jul', 'La casa de Papá Noel en el lejano norte se prepara para la Navidad', 'A casa do Pai Natal no extremo norte prepara-se para o Natal'],
  ['Welcome in', 'Välkommen in', 'Herzlich willkommen', 'Tervetuloa sisään', 'Velkommen inn', 'Velkommen indenfor', 'Bienvenido', 'Bem-vindo'],
  ['Come in from the cold', 'Kom in i värmen', 'Komm herein aus der Kälte', 'Tule sisään pakkasesta', 'Kom inn fra kulden', 'Kom ind fra kulden', 'Entra, que hace frío', 'Entre e fuja do frio'],
  ['For some warmth, a little wonder, and room to dream.', 'För lite värme, lite förundran och plats att drömma.', 'Für ein wenig Wärme, ein bisschen Staunen und Raum zum Träumen.', 'Vähän lämpöä, hiukan ihmettä ja tilaa unelmoida.', 'For litt varme, litt undring og rom til å drømme.', 'For lidt varme, lidt undren og plads til at drømme.', 'Para un poco de calor, algo de asombro y espacio para soñar.', 'Para um pouco de calor, algum encanto e espaço para sonhar.'],
  ['Take me home', 'Ta mig hem', 'Bring mich nach Hause', 'Vie minut kotiin', 'Ta meg hjem', 'Tag mig hjem', 'Llévame a casa', 'Leva-me para casa'],
  ['Click anywhere to begin', 'Klicka var som helst för att börja', 'Klicken Sie irgendwo, um zu beginnen', 'Aloita napsauttamalla mitä tahansa', 'Klikk hvor som helst for å begynne', 'Klik hvor som helst for at begynde', 'Haz clic en cualquier lugar para empezar', 'Clique em qualquer lugar para começar'],
  ['Reset', 'Börja om', 'Neu starten', 'Aloita alusta', 'Start på nytt', 'Start forfra', 'Reiniciar', 'Recomeçar'],
  ['Fast walk', 'Gå snabbt', 'Schnell gehen', 'Kävele nopeasti', 'Gå fort', 'Gå hurtigt', 'Caminar rápido', 'Andar depressa'],
  ['Slow walk', 'Gå långsamt', 'Langsam gehen', 'Kävele hitaasti', 'Gå sakte', 'Gå langsomt', 'Caminar despacio', 'Andar devagar'],
  ['Share', 'Dela', 'Teilen', 'Jaa', 'Del', 'Del', 'Compartir', 'Partilhar'],
  ['Copy', 'Kopiera', 'Kopieren', 'Kopioi', 'Kopier', 'Kopiér', 'Copiar', 'Copiar'],
  ['More', 'Mer', 'Mehr', 'Lisää', 'Mer', 'Mere', 'Más', 'Mais'],
  ['Full screen', 'Helskärm', 'Vollbild', 'Koko näyttö', 'Fullskjerm', 'Fuld skærm', 'Pantalla completa', 'Ecrã inteiro'],
  ['❦ Quote book', '❦ Citatboken', '❦ Zitatbuch', '❦ Sitaattikirja', '❦ Sitatboken', '❦ Citatbogen', '❦ Libro de citas', '❦ Livro de citações'],
  ['Jump to…', 'Gå till…', 'Springe zu…', 'Siirry…', 'Gå til…', 'Gå til…', 'Ir a…', 'Ir para…'],
  ['Language', 'Språk', 'Sprache', 'Kieli', 'Språk', 'Sprog', 'Idioma', 'Idioma'],
  ['Drag to look · ↑ ↓ to walk · ← → to turn · Shift to go faster', 'Dra för att titta · ↑ ↓ för att gå · ← → för att vända · Skift för att gå fortare', 'Ziehen zum Umsehen · ↑ ↓ zum Gehen · ← → zum Drehen · Umschalt für schneller', 'Katso vetämällä · ↑ ↓ kävele · ← → käänny · Vaihto nopeammin', 'Dra for å se · ↑ ↓ for å gå · ← → for å snu · Shift for å gå fortere', 'Træk for at se · ↑ ↓ for at gå · ← → for at dreje · Shift for at gå hurtigere', 'Arrastra para mirar · ↑ ↓ para caminar · ← → para girar · Mayús para ir más rápido', 'Arraste para olhar · ↑ ↓ para andar · ← → para virar · Shift para ir mais depressa'],
  ['Welcome to the Santa Tree hall · take the stairs to the balcony · leave through the front doors', 'Välkommen till Santa Tree-hallen · ta trappan upp till balkongen · gå ut genom ytterdörrarna', 'Willkommen in der Santa-Tree-Halle · die Treppe führt zum Balkon · hinaus geht es durch die Haustür', 'Tervetuloa Santa Tree -halliin · portaat vievät parvekkeelle · ulos pääset etuovista', 'Velkommen til Santa Tree-hallen · ta trappen opp til balkongen · gå ut gjennom inngangsdørene', 'Velkommen til Santa Tree-hallen · tag trappen op til balkonen · gå ud gennem hoveddørene', 'Bienvenido al salón de Santa Tree · sube la escalera al balcón · sal por las puertas principales', 'Bem-vindo ao salão Santa Tree · suba a escada até à varanda · saia pelas portas da frente'],
  ['Step inside (E)', 'Kliv in (E)', 'Eintreten (E)', 'Astu sisään (E)', 'Gå inn (E)', 'Gå indenfor (E)', 'Entrar (E)', 'Entrar (E)'],
  ['Walk through (E)', 'Gå igenom (E)', 'Hindurchgehen (E)', 'Kävele läpi (E)', 'Gå gjennom (E)', 'Gå igennem (E)', 'Pasar (E)', 'Passar (E)'],
  ['Walk out into the garden (E)', 'Gå ut i trädgården (E)', 'In den Garten gehen (E)', 'Kävele ulos puutarhaan (E)', 'Gå ut i hagen (E)', 'Gå ud i haven (E)', 'Salir al jardín (E)', 'Sair para o jardim (E)'],
  ['Step into the lift (E)', 'Kliv in i hissen (E)', 'In den Aufzug steigen (E)', 'Astu hissiin (E)', 'Gå inn i heisen (E)', 'Gå ind i elevatoren (E)', 'Entrar en el ascensor (E)', 'Entrar no elevador (E)'],
  ['Choose a floor (E)', 'Välj våning (E)', 'Stockwerk wählen (E)', 'Valitse kerros (E)', 'Velg etasje (E)', 'Vælg etage (E)', 'Elegir planta (E)', 'Escolher o piso (E)'],
  ['Decorate the tree (E)', 'Klä granen (E)', 'Den Baum schmücken (E)', 'Koristele kuusi (E)', 'Pynt treet (E)', 'Pynt træet (E)', 'Decorar el árbol (E)', 'Decorar a árvore (E)'],
  ['Close the decorations (E)', 'Stäng pyntet (E)', 'Schmuck schließen (E)', 'Sulje koristeet (E)', 'Lukk pynten (E)', 'Luk pynten (E)', 'Cerrar los adornos (E)', 'Fechar os enfeites (E)'],
  ['Pick your stone (E)', 'Välj din sten (E)', 'Deinen Stein wählen (E)', 'Valitse kivesi (E)', 'Velg steinen din (E)', 'Vælg din sten (E)', 'Elige tu piedra (E)', 'Escolha a sua pedra (E)'],
  ['Start the Airspeeder-5 (E)', 'Starta Airspeeder-5 (E)', 'Airspeeder-5 starten (E)', 'Käynnistä Airspeeder-5 (E)', 'Start Airspeeder-5 (E)', 'Start Airspeeder-5 (E)', 'Arrancar el Airspeeder-5 (E)', 'Ligar o Airspeeder-5 (E)'],   // 7 Dec: the names stay in English
  ['Ride Santa’s Valkyrie 1984 (E)', 'Kör Santa’s Valkyrie 1984 (E)', 'Santa’s Valkyrie 1984 fahren (E)', 'Aja Santa’s Valkyrie 1984 (E)', 'Kjør Santa’s Valkyrie 1984 (E)', 'Kør Santa’s Valkyrie 1984 (E)', 'Conducir Santa’s Valkyrie 1984 (E)', 'Conduzir Santa’s Valkyrie 1984 (E)'],   // 7 Dec: the names stay in English
  ['Drive the Santa Snowcrawler (E)', 'Kör Santa Snowcrawler (E)', 'Santa Snowcrawler fahren (E)', 'Aja Santa Snowcrawleria (E)', 'Kjør Santa Snowcrawler (E)', 'Kør Santa Snowcrawler (E)', 'Conducir el Santa Snowcrawler (E)', 'Conduzir o Santa Snowcrawler (E)'],   // 7 Dec: the names stay in English
  ['Board the Santa Falcon (E)', 'Gå ombord på Santa Falcon (E)', 'In den Santa Falcon einsteigen (E)', 'Nouse Santa Falconiin (E)', 'Gå om bord i Santa Falcon (E)', 'Gå om bord i Santa Falcon (E)', 'Subir al Santa Falcon (E)', 'Embarcar no Santa Falcon (E)'],   // 7 Dec: the names stay in English
  ['Take the lift back up (E)', 'Ta hissen upp igen (E)', 'Mit dem Aufzug zurück nach oben (E)', 'Palaa hissillä ylös (E)', 'Ta heisen opp igjen (E)', 'Tag elevatoren op igen (E)', 'Volver a subir en ascensor (E)', 'Voltar a subir de elevador (E)'],
  ['Take the lift back down (E)', 'Ta hissen ner igen (E)', 'Mit dem Aufzug zurück nach unten (E)', 'Palaa hissillä alas (E)', 'Ta heisen ned igjen (E)', 'Tag elevatoren ned igen (E)', 'Volver a bajar en ascensor (E)', 'Voltar a descer de elevador (E)'],
  ['Go back up to the hall (E)', 'Gå upp till hallen igen (E)', 'Zurück hinauf in die Halle (E)', 'Palaa ylös halliin (E)', 'Gå opp til hallen igjen (E)', 'Gå op til hallen igen (E)', 'Volver a subir al salón (E)', 'Voltar a subir ao salão (E)'],
  ['Walk back into the hall (E)', 'Gå tillbaka in i hallen (E)', 'Zurück in die Halle (E)', 'Kävele takaisin halliin (E)', 'Gå tilbake inn i hallen (E)', 'Gå tilbage ind i hallen (E)', 'Volver al salón (E)', 'Voltar ao salão (E)'],
  ['Climb into the jump bed (E)', 'Kliv upp i hoppsängen (E)', 'Ins Hüpfbett klettern (E)', 'Kiipeä hyppysänkyyn (E)', 'Klatre opp i sengen (E)', 'Kravl op i sengen (E)', 'Subir a la cama (E)', 'Subir para a cama (E)'],
  ['Climb out of the jump bed (E)', 'Kliv ur hoppsängen (E)', 'Aus dem Hüpfbett klettern (E)', 'Kiipeä pois hyppysängystä (E)', 'Klatre ut av sengen (E)', 'Kravl ud af sengen (E)', 'Bajar de la cama (E)', 'Sair da cama (E)'],
  ['Put the flowers down here (E)', 'Ställ ner blommorna här (E)', 'Die Blumen hier abstellen (E)', 'Laske kukat tähän (E)', 'Sett blomstene ned her (E)', 'Sæt blomsterne her (E)', 'Dejar las flores aquí (E)', 'Pousar as flores aqui (E)'],
  ['Send a message', 'Skicka ett meddelande', 'Eine Nachricht senden', 'Lähetä viesti', 'Send en melding', 'Send en besked', 'Enviar un mensaje', 'Enviar uma mensagem'],
  ['The Santa Tree Hall', 'Santa Tree-hallen', 'Die Santa-Tree-Halle', 'Santa Tree -halli', 'Santa Tree-hallen', 'Santa Tree-hallen', 'El salón de Santa Tree', 'O salão Santa Tree'],
  ['The gym and the spa', 'Gymmet och spat', 'Fitnessraum und Spa', 'Kuntosali ja kylpylä', 'Treningsrommet og spaet', 'Fitnessrummet og spaen', 'El gimnasio y el spa', 'O ginásio e o spa'],
  ['The stable', 'Stallet', 'Der Stall', 'Talli', 'Stallen', 'Stalden', 'El establo', 'O estábulo'],
  ['The picture was made a little simpler so it runs smoothly', 'Bilden gjordes lite enklare så att den går mjukt', 'Das Bild wurde etwas vereinfacht, damit es flüssig läuft', 'Kuvaa yksinkertaistettiin hieman, jotta se toimii sujuvasti', 'Bildet ble gjort litt enklere så det går jevnt', 'Billedet blev gjort lidt enklere, så det kører jævnt', 'La imagen se simplificó un poco para que vaya fluida', 'A imagem foi simplificada um pouco para correr suavemente'],
  ['Spin the globe', 'Snurra på globen', 'Den Globus drehen', 'Pyöritä karttapalloa', 'Snurr globusen', 'Drej globussen', 'Girar el globo', 'Girar o globo'],
  // 6 Dec: the hints that float by the things you can click
  ['Click the screen for the next view', 'Klicka på skärmen för nästa vy', 'Klicke auf den Bildschirm für die nächste Ansicht', 'Napsauta näyttöä nähdäksesi seuraavan näkymän', 'Klikk på skjermen for neste bilde', 'Klik på skærmen for næste billede', 'Haz clic en la pantalla para la vista siguiente', 'Clique no ecrã para a vista seguinte'],
  ['Click a lounger to turn or recline it', 'Klicka på en vilstol för att vrida eller fälla den', 'Klicke auf eine Liege, um sie zu drehen oder zu verstellen', 'Napsauta lepotuolia kääntääksesi tai kallistaaksesi sitä', 'Klikk på en hvilestol for å snu eller legge den ned', 'Klik på en liggestol for at dreje eller lægge den ned', 'Haz clic en una tumbona para girarla o reclinarla', 'Clique numa espreguiçadeira para a rodar ou reclinar'],
  ['Click a picture to put it on your travel plan', 'Klicka på en bild för att lägga den i din reseplan', 'Klicke auf ein Bild, um es auf deinen Reiseplan zu setzen', 'Napsauta kuvaa lisätäksesi sen matkasuunnitelmaasi', 'Klikk på et bilde for å legge det i reiseplanen din', 'Klik på et billede for at lægge det i din rejseplan', 'Haz clic en una imagen para añadirla a tu plan de viaje', 'Clique numa imagem para a pôr no seu plano de viagem'],
  ['Click the globe to spin it', 'Klicka på globen för att snurra den', 'Klicke auf den Globus, um ihn zu drehen', 'Napsauta karttapalloa pyörittääksesi sitä', 'Klikk på globusen for å snurre den', 'Klik på globussen for at dreje den', 'Haz clic en el globo para girarlo', 'Clique no globo para o girar'],
  ['Go here', 'Gå hit', 'Hierher gehen', 'Mene tänne', 'Gå hit', 'Gå herhen', 'Ir aquí', 'Ir aqui'],
  ['Go to space', 'Till rymden', 'Ins All', 'Avaruuteen', 'Til verdensrommet', 'Til rummet', 'Al espacio', 'Para o espaço'],
  ['Something is in the way – walk around it, or click another spot', 'Något är i vägen – gå runt, eller klicka på ett annat ställe', 'Etwas ist im Weg – geh drumherum oder klicke auf eine andere Stelle', 'Jokin on tiellä – kierrä se tai napsauta toista kohtaa', 'Noe er i veien – gå rundt, eller klikk et annet sted', 'Noget er i vejen – gå udenom, eller klik et andet sted', 'Algo está en medio: rodéalo o haz clic en otro sitio', 'Há algo no caminho – contorna-o ou clica noutro sítio'],
  ['Touch the heart to wish for something new', 'Rör vid hjärtat för att önska något nytt', 'Berühre das Herz, um dir etwas Neues zu wünschen', 'Kosketa sydäntä toivoaksesi jotain uutta', 'Rør ved hjertet for å ønske deg noe nytt', 'Rør ved hjertet for at ønske dig noget nyt', 'Toca el corazón para pedir algo nuevo', 'Toque no coração para pedir algo novo'],
  ['Click the card to send a message', 'Klicka på kortet för att skicka ett meddelande', 'Klicke auf die Karte, um eine Nachricht zu senden', 'Napsauta korttia lähettääksesi viestin', 'Klikk på kortet for å sende en melding', 'Klik på kortet for at sende en besked', 'Haz clic en la tarjeta para enviar un mensaje', 'Clique no cartão para enviar uma mensagem'],
  ['Click the lamp to turn it off or on', 'Klicka på lampan för att släcka eller tända den', 'Klicke auf die Lampe, um sie aus- oder einzuschalten', 'Napsauta lamppua sammuttaaksesi tai sytyttääksesi sen', 'Klikk på lampen for å slå den av eller på', 'Klik på lampen for at slukke eller tænde den', 'Haz clic en la lámpara para apagarla o encenderla', 'Clique no candeeiro para o apagar ou acender'],
  ['Click the flowers to change them · drag to move them', 'Klicka på blommorna för att byta dem · dra för att flytta dem', 'Klicke auf die Blumen, um sie zu wechseln · ziehe, um sie zu verschieben', 'Napsauta kukkia vaihtaaksesi ne · siirrä vetämällä', 'Klikk på blomstene for å bytte dem · dra for å flytte dem', 'Klik på blomsterne for at skifte dem · træk for at flytte dem', 'Haz clic en las flores para cambiarlas · arrastra para moverlas', 'Clique nas flores para as trocar · arraste para as mover'],
  // 6 Dec: prompts and hints that were still only in English
  ['Open the doors (E)', 'Öppna dörrarna (E)', 'Die Türen öffnen (E)', 'Avaa ovet (E)', 'Åpne dørene (E)', 'Åbn dørene (E)', 'Abrir las puertas (E)', 'Abrir as portas (E)'],
  ['Make a wish (E)', 'Önska dig något (E)', 'Wünsch dir etwas (E)', 'Esitä toive (E)', 'Ønsk deg noe (E)', 'Ønsk dig noget (E)', 'Pide un deseo (E)', 'Peça um desejo (E)'],
  ['Make a wish…', 'Önska dig något…', 'Wünsch dir etwas…', 'Esitä toive…', 'Ønsk deg noe…', 'Ønsk dig noget…', 'Pide un deseo…', 'Peça um desejo…'],
  ['Watch the dove…', 'Titta på duvan…', 'Schau der Taube zu…', 'Katso kyyhkyä…', 'Se på duen…', 'Se på duen…', 'Mira la paloma…', 'Veja a pomba…'],
  ['On the roof of the manor! Walk to the edge and off it to glide down into the garden', 'På herrgårdens tak! Gå till kanten och kliv ut för att glida ner i trädgården', 'Auf dem Dach des Herrenhauses! Geh zur Kante und darüber hinaus, um in den Garten zu gleiten', 'Kartanon katolla! Kävele reunalle ja sen yli liitääksesi alas puutarhaan', 'På taket av herregården! Gå til kanten og ut over den for å sveve ned i hagen', 'På herregårdens tag! Gå til kanten og ud over den for at svæve ned i haven', '¡En el tejado de la mansión! Camina hasta el borde y salta para planear hasta el jardín', 'No telhado da mansão! Caminhe até à beira e salte para planar até ao jardim'],
  ['Gliding… steer with the arrows or the joystick', 'Glider… styr med pilarna eller styrspaken', 'Gleiten… steuere mit den Pfeilen oder dem Joystick', 'Liidät… ohjaa nuolilla tai ohjaussauvalla', 'Svever… styr med pilene eller styrespaken', 'Svæver… styr med pilene eller joysticket', 'Planeando… dirige con las flechas o el joystick', 'A planar… dirija com as setas ou o joystick'],
  ['You glided down into the garden', 'Du gled ner i trädgården', 'Du bist in den Garten geglitten', 'Liidit alas puutarhaan', 'Du svevde ned i hagen', 'Du svævede ned i haven', 'Has planeado hasta el jardín', 'Planou até ao jardim'],
  ['Walk a little closer to open that door', 'Gå lite närmare för att öppna den dörren', 'Geh etwas näher, um diese Tür zu öffnen', 'Kävele hieman lähemmäs avataksesi oven', 'Gå litt nærmere for å åpne den døren', 'Gå lidt tættere på for at åbne den dør', 'Acércate un poco para abrir esa puerta', 'Aproxime-se um pouco para abrir essa porta'],
  ['The flowers stand here now', 'Blommorna står här nu', 'Die Blumen stehen jetzt hier', 'Kukat ovat nyt tässä', 'Blomstene står her nå', 'Blomsterne står her nu', 'Las flores están aquí ahora', 'As flores ficam aqui agora'],
  ['Going down to Santa’s private gift room…', 'Åker ner till tomtens privata klapprum…', 'Hinunter in Santas privates Geschenkezimmer…', 'Alas joulupukin omaan lahjahuoneeseen…', 'Ned til nissens private gaverom…', 'Ned til julemandens private gaverum…', 'Bajando a la sala de regalos privada de Papá Noel…', 'A descer para a sala de presentes privada do Pai Natal…'],
  ['The lift doors open…', 'Hissdörrarna öppnas…', 'Die Aufzugtüren öffnen sich…', 'Hissin ovet avautuvat…', 'Heisdørene åpner seg…', 'Elevatordørene åbner…', 'Las puertas del ascensor se abren…', 'As portas do elevador abrem-se…'],
  ['Back in the hall · walk out through the doors', 'Tillbaka i hallen · gå ut genom dörrarna', 'Zurück in der Halle · geh durch die Türen hinaus', 'Takaisin hallissa · kävele ulos ovista', 'Tilbake i hallen · gå ut gjennom dørene', 'Tilbage i hallen · gå ud gennem dørene', 'De vuelta en el salón · sal por las puertas', 'De volta ao salão · saia pelas portas'],
  ['Pick your stone…', 'Välj din sten…', 'Wähle deinen Stein…', 'Valitse kivesi…', 'Velg steinen din…', 'Vælg din sten…', 'Elige tu piedra…', 'Escolha a sua pedra…'],
  ['Drag to look · push the round joystick to walk', 'Dra för att titta · tryck på den runda styrspaken för att gå', 'Ziehen zum Umsehen · den runden Joystick schieben zum Gehen', 'Katso vetämällä · kävele työntämällä pyöreää ohjainta', 'Dra for å se · skyv den runde styrespaken for å gå', 'Træk for at se · skub det runde joystick for at gå', 'Arrastra para mirar · empuja el joystick redondo para caminar', 'Arraste para olhar · empurre o joystick redondo para andar']
];
const I = LANGS.findIndex(x => x[0] === lang);
const MAP = new Map(W.map(r => [r[0], r]));
export function t(s) { const r = MAP.get(s); return r ? r[I] || s : s; }
// keep these elements in the chosen language as the walkthrough changes their words
export function watch(...els) {
  if (!I) return;
  for (const el of els) { if (!el) continue;
    const fix = () => { const s = el.textContent, v = t(s); if (v !== s) el.textContent = v; };
    new MutationObserver(fix).observe(el, { childList: true, characterData: true, subtree: true }); fix(); }
}
// the language button, top right: a flag and the language code, as on thesantatree.com (5 Dec evening)
const FLAG = {
  en: '<rect width="24" height="16" fill="#012169"/><path d="M0 0L24 16M24 0L0 16" stroke="#fff" stroke-width="3.2"/><path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" stroke-width="1.1"/><path d="M12 0V16M0 8H24" stroke="#fff" stroke-width="5.4"/><path d="M12 0V16M0 8H24" stroke="#C8102E" stroke-width="3.2"/>',
  sv: '<rect width="24" height="16" fill="#006AA7"/><path d="M8.5 0V16M0 8H24" stroke="#FECC00" stroke-width="3"/>',
  de: '<rect width="24" height="5.4" fill="#000"/><rect y="5.3" width="24" height="5.4" fill="#DD0000"/><rect y="10.6" width="24" height="5.4" fill="#FFCE00"/>',
  fi: '<rect width="24" height="16" fill="#fff"/><path d="M8.2 0V16M0 8H24" stroke="#003580" stroke-width="3.4"/>',
  nb: '<rect width="24" height="16" fill="#BA0C2F"/><path d="M8.5 0V16M0 8H24" stroke="#fff" stroke-width="4.6"/><path d="M8.5 0V16M0 8H24" stroke="#00205B" stroke-width="2.2"/>',
  da: '<rect width="24" height="16" fill="#C8102E"/><path d="M8.5 0V16M0 8H24" stroke="#fff" stroke-width="2.6"/>',
  es: '<rect width="24" height="16" fill="#AA151B"/><rect y="4" width="24" height="8" fill="#F1BF00"/>',
  pt: '<rect width="24" height="16" fill="#FF0000"/><rect width="9.6" height="16" fill="#006600"/><circle cx="9.6" cy="8" r="3" fill="#FFE000" stroke="#FF0000" stroke-width=".6"/>'
};
const flag = l => `<span class="flag"><svg viewBox="0 0 24 16" preserveAspectRatio="none" aria-hidden="true">${FLAG[l] || FLAG.en}</svg></span>`;
export function button() {
  const b = document.createElement('div'); b.className = 'lang-pick';
  b.innerHTML = `<button type="button" aria-haspopup="listbox" aria-expanded="false" title="${t('Language')}" aria-label="${t('Language')}: ${LANGS[I][1]}">${flag(lang)}<span class="code">${lang.toUpperCase().replace('NB', 'NO')}</span><svg class="chev" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2 3.5 5 6.5 8 3.5"/></svg></button><ul role="listbox" hidden>${LANGS.map(([k, n]) => `<li role="option" data-l="${k}" aria-selected="${k === lang}">${flag(k)}<span>${n}</span></li>`).join('')}</ul>`;
  const st = document.createElement('style');
  st.textContent = `.lang-pick{position:fixed;top:12px;right:12px;z-index:6;font:700 11px system-ui,sans-serif}
.lang-pick>button{display:inline-flex;align-items:center;gap:7px;height:36px;padding:0 11px 0 9px;border-radius:18px;border:1px solid rgba(227,183,91,.5);background:rgba(8,16,34,.82);color:#f6dc9a;cursor:pointer;letter-spacing:.14em}
.lang-pick>button:hover{background:rgba(30,40,64,.92)}.lang-pick>button:focus-visible{outline:2px solid #f6dc9a;outline-offset:3px}
.lang-pick .flag{width:22px;height:15px;border-radius:2.5px;overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.25);display:block;flex:none}.lang-pick .flag svg{display:block;width:100%;height:100%}
.lang-pick .chev{width:9px;height:9px;opacity:.8}
.lang-pick ul{position:absolute;right:0;top:44px;margin:0;padding:6px;list-style:none;background:rgba(7,14,32,.97);border:1px solid rgba(227,183,91,.5);border-radius:14px;box-shadow:0 14px 40px rgba(0,0,0,.55);min-width:200px}
.lang-pick li{display:flex;align-items:center;gap:11px;min-height:40px;padding:6px 12px 6px 10px;border-radius:9px;cursor:pointer;color:#f1e6c8;font:600 14px system-ui,sans-serif;letter-spacing:0}
.lang-pick li:hover{background:rgba(246,220,154,.12)}.lang-pick li[aria-selected=true]{background:rgba(246,220,154,.08);color:#f6dc9a}`;
  document.head.appendChild(st); document.body.appendChild(b);
  const btn = b.querySelector('button'), ul = b.querySelector('ul');
  btn.onclick = e => { e.stopPropagation(); ul.hidden = !ul.hidden; btn.setAttribute('aria-expanded', String(!ul.hidden)); };
  ul.onclick = e => { const li = e.target.closest('li'); if (!li) return; try { localStorage.setItem(KEY, li.dataset.l); } catch (er) {} location.reload(); };
  addEventListener('click', () => { ul.hidden = true; btn.setAttribute('aria-expanded', 'false'); });
}
