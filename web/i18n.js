// Languages (5 Dec): a small language button in the top right corner. The walkthrough's own words (the buttons, the
// hints, the prompts, the welcome) are shown in the chosen language; the quotes follow it from the next visit.
// The choice is kept on this device (localStorage 'stm-manor-lang').
export const LANGS = [['en', 'English'], ['sv', 'Svenska'], ['de', 'Deutsch'], ['fi', 'Suomi'], ['nb', 'Norsk'], ['da', 'Dansk'], ['es', 'Español'], ['pt', 'Português']];
const KEY = 'stm-manor-lang';
export let lang = (() => { try { const l = localStorage.getItem(KEY); if (l && LANGS.some(x => x[0] === l)) return l; } catch (e) {}
  const n = (navigator.language || 'en').slice(0, 2).toLowerCase(); return n === 'no' ? 'nb' : LANGS.some(x => x[0] === n) ? n : 'en'; })();
// [en, sv, de, fi, nb, da, es, pt]
const W = [
  ['The Santa Tree', 'The Santa Tree', 'The Santa Tree', 'The Santa Tree', 'The Santa Tree', 'The Santa Tree', 'The Santa Tree', 'The Santa Tree'],
  ['Santa’s house up north, preparing for Christmas', 'Tomtens hus långt upp i norr, som förbereder sig för julen', 'Das Haus des Weihnachtsmanns hoch im Norden bereitet sich auf Weihnachten vor', 'Joulupukin talo kaukana pohjoisessa valmistautuu jouluun', 'Julenissens hus langt mot nord gjør seg klar til jul', 'Julemandens hus højt mod nord gør sig klar til jul', 'La casa de Papá Noel en el lejano norte se prepara para la Navidad', 'A casa do Pai Natal no extremo norte prepara-se para o Natal'],
  ['Welcome in', 'Välkommen in', 'Herzlich willkommen', 'Tervetuloa sisään', 'Velkommen inn', 'Velkommen indenfor', 'Bienvenido', 'Bem-vindo'],
  ['Click anywhere to begin', 'Klicka var som helst för att börja', 'Klicken Sie irgendwo, um zu beginnen', 'Aloita napsauttamalla mitä tahansa', 'Klikk hvor som helst for å begynne', 'Klik hvor som helst for at begynde', 'Haz clic en cualquier lugar para empezar', 'Clique em qualquer lugar para começar'],
  ['Reset', 'Börja om', 'Neu starten', 'Aloita alusta', 'Start på nytt', 'Start forfra', 'Reiniciar', 'Recomeçar'],
  ['Fast walk', 'Gå snabbt', 'Schnell gehen', 'Kävele nopeasti', 'Gå fort', 'Gå hurtigt', 'Caminar rápido', 'Andar depressa'],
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
  ['Start the helicopter (E)', 'Starta helikoptern (E)', 'Hubschrauber starten (E)', 'Käynnistä helikopteri (E)', 'Start helikopteret (E)', 'Start helikopteren (E)', 'Arrancar el helicóptero (E)', 'Ligar o helicóptero (E)'],
  ['Take the lift back up (E)', 'Ta hissen upp igen (E)', 'Mit dem Aufzug zurück nach oben (E)', 'Palaa hissillä ylös (E)', 'Ta heisen opp igjen (E)', 'Tag elevatoren op igen (E)', 'Volver a subir en ascensor (E)', 'Voltar a subir de elevador (E)'],
  ['Take the lift back down (E)', 'Ta hissen ner igen (E)', 'Mit dem Aufzug zurück nach unten (E)', 'Palaa hissillä alas (E)', 'Ta heisen ned igjen (E)', 'Tag elevatoren ned igen (E)', 'Volver a bajar en ascensor (E)', 'Voltar a descer de elevador (E)'],
  ['Go back up to the hall (E)', 'Gå upp till hallen igen (E)', 'Zurück hinauf in die Halle (E)', 'Palaa ylös halliin (E)', 'Gå opp til hallen igjen (E)', 'Gå op til hallen igen (E)', 'Volver a subir al salón (E)', 'Voltar a subir ao salão (E)'],
  ['Walk back into the hall (E)', 'Gå tillbaka in i hallen (E)', 'Zurück in die Halle (E)', 'Kävele takaisin halliin (E)', 'Gå tilbake inn i hallen (E)', 'Gå tilbage ind i hallen (E)', 'Volver al salón (E)', 'Voltar ao salão (E)'],
  ['Climb into the bed (E)', 'Kliv upp i sängen (E)', 'Ins Bett klettern (E)', 'Kiipeä sänkyyn (E)', 'Klatre opp i sengen (E)', 'Kravl op i sengen (E)', 'Subir a la cama (E)', 'Subir para a cama (E)'],
  ['Climb out of the bed (E)', 'Kliv ur sängen (E)', 'Aus dem Bett klettern (E)', 'Kiipeä pois sängystä (E)', 'Klatre ut av sengen (E)', 'Kravl ud af sengen (E)', 'Bajar de la cama (E)', 'Sair da cama (E)'],
  ['Put the flowers down here (E)', 'Ställ ner blommorna här (E)', 'Die Blumen hier abstellen (E)', 'Laske kukat tähän (E)', 'Sett blomstene ned her (E)', 'Sæt blomsterne her (E)', 'Dejar las flores aquí (E)', 'Pousar as flores aqui (E)'],
  ['Send a message', 'Skicka ett meddelande', 'Eine Nachricht senden', 'Lähetä viesti', 'Send en melding', 'Send en besked', 'Enviar un mensaje', 'Enviar uma mensagem'],
  ['The Santa Tree Hall', 'Santa Tree-hallen', 'Die Santa-Tree-Halle', 'Santa Tree -halli', 'Santa Tree-hallen', 'Santa Tree-hallen', 'El salón de Santa Tree', 'O salão Santa Tree'],
  ['The gym and the spa', 'Gymmet och spat', 'Fitnessraum und Spa', 'Kuntosali ja kylpylä', 'Treningsrommet og spaet', 'Fitnessrummet og spaen', 'El gimnasio y el spa', 'O ginásio e o spa'],
  ['The stable', 'Stallet', 'Der Stall', 'Talli', 'Stallen', 'Stalden', 'El establo', 'O estábulo'],
  ['The picture was made a little simpler so it runs smoothly', 'Bilden gjordes lite enklare så att den går mjukt', 'Das Bild wurde etwas vereinfacht, damit es flüssig läuft', 'Kuvaa yksinkertaistettiin hieman, jotta se toimii sujuvasti', 'Bildet ble gjort litt enklere så det går jevnt', 'Billedet blev gjort lidt enklere, så det kører jævnt', 'La imagen se simplificó un poco para que vaya fluida', 'A imagem foi simplificada um pouco para correr suavemente'],
  ['Spin the globe', 'Snurra på globen', 'Den Globus drehen', 'Pyöritä karttapalloa', 'Snurr globusen', 'Drej globussen', 'Girar el globo', 'Girar o globo']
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
// the language button, top right
export function button() {
  const b = document.createElement('div'); b.className = 'lang-pick';
  b.innerHTML = `<button type="button" aria-haspopup="listbox" aria-expanded="false" title="${t('Language')}">🌐 <span>${LANGS[I][1]}</span></button><ul role="listbox" hidden>${LANGS.map(([k, n]) => `<li role="option" data-l="${k}" aria-selected="${k === lang}">${n}</li>`).join('')}</ul>`;
  const st = document.createElement('style');
  st.textContent = `.lang-pick{position:fixed;top:12px;right:12px;z-index:6;font:14px system-ui,sans-serif}.lang-pick>button{min-height:40px;border-radius:20px;background:rgba(244,236,222,.92);border:1px solid #a79c8e;padding:0 14px;color:#2d241c}
.lang-pick ul{position:absolute;right:0;top:46px;margin:0;padding:6px;list-style:none;background:#f4ecde;border:1px solid #a79c8e;border-radius:10px;box-shadow:0 8px 24px #0005;min-width:150px}
.lang-pick li{padding:9px 12px;border-radius:7px;cursor:pointer;color:#2d241c}.lang-pick li:hover,.lang-pick li[aria-selected=true]{background:#e2d6c4}`;
  document.head.appendChild(st); document.body.appendChild(b);
  const btn = b.querySelector('button'), ul = b.querySelector('ul');
  btn.onclick = e => { e.stopPropagation(); ul.hidden = !ul.hidden; btn.setAttribute('aria-expanded', String(!ul.hidden)); };
  ul.onclick = e => { const li = e.target.closest('li'); if (!li) return; try { localStorage.setItem(KEY, li.dataset.l); } catch (er) {} location.reload(); };
  addEventListener('click', () => { ul.hidden = true; btn.setAttribute('aria-expanded', 'false'); });
}
