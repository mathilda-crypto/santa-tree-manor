// The green velvet book "Hope · Whispers" (7 Dec), from Mathilda's Green-Velvet-Whispers.html: the third book on the hall's
// sofa table, between the blue prayer book and the pink Invisible Power. Click it and it opens here: the velvet cover, then
// one line of hope from a poet on each page (10), each with the poet, the poem and a link to the text.
// Goldsmith's line follows The Captivity as printed in his Complete Poetical Works (Gutenberg #3545): "cheers our way".
export const ENTRIES = [
  ["Hope\nSmiles from the threshold of the year to come\nWhispering ‘It will be happier’", "Alfred, Lord Tennyson", "The Foresters",
    "https://www.telelib.com/authors/T/TennysonAlfred/play/foresters/foresters0103.html"],
  ["Hope is the thing with feathers\nThat perches in the soul", "Emily Dickinson", "Hope",
    "https://www.gutenberg.org/cache/epub/2679/pg2679.html"],
  ["If Winter comes, can Spring be far behind?", "Percy Bysshe Shelley", "Ode to the West Wind",
    "https://en.wikisource.org/wiki/Page:Oxford_Book_of_English_Verse_1250-1918.djvu%2F758"],
  ["Hope, like the gleaming taper’s light,\nAdorns and cheers our way", "Oliver Goldsmith", "The Captivity",
    "https://www.gutenberg.org/files/3545/3545-h/3545-h.htm"],
  ["Sweet Hope, ethereal balm upon me shed,\nAnd wave thy silver pinions o’er my head.", "John Keats", "To Hope",
    "https://en.wikisource.org/wiki/The_complete_poetical_works_and_letters_of_John_Keats/To_Hope"],
  ["For hope grew round me, like the twining vine.", "Samuel Taylor Coleridge", "Dejection: An Ode",
    "https://www.poetryfoundation.org/poems/43973/dejection-an-ode"],
  ["Behind the clouds is the sun still shining", "Henry Wadsworth Longfellow", "The Rainy Day",
    "https://www.gutenberg.org/files/78406/78406-h/78406-h.htm"],
  ["Some blessed Hope, whereof he knew\nAnd I was unaware.", "Thomas Hardy", "The Darkling Thrush",
    "https://www.victorianweb.org/victorian/authors/hardy/poems/thrush.html"],
  ["Hope springs eternal in the human breast", "Alexander Pope", "An Essay on Man",
    "https://www.gutenberg.org/files/9413/9413-h/9413-h.htm"],
  ["Grow old along with me!\nThe best is yet to be", "Robert Browning", "Rabbi Ben Ezra",
    "https://www.gutenberg.org/files/28041/28041-h/28041-h.htm"]
];
const RAW = `<svg viewBox="0 0 1160 905" aria-hidden="true" focusable="false">
<defs>
  <path id="front" d="M56 534 697 39 Q718 20 742 31 L1129 236 Q1153 250 1137 265 L582 816 Q565 834 542 825 L61 589 Q31 573 56 534Z"/>
  <clipPath id="velvet-cut"><use href="#front"/></clipPath>
  <linearGradient id="velvet" x2="86%" y2="100%" gradientUnits="objectBoundingBox">
    <stop stop-color="#48895b"/><stop offset=".52" stop-color="#2b6943"/><stop offset="1" stop-color="#17462e"/>
  </linearGradient>
  <linearGradient id="gilt" x2="28%" y2="100%">
    <stop stop-color="#947044"/><stop offset=".35" stop-color="#d8ae6d"/><stop offset=".62" stop-color="#ffdc99"/><stop offset="1" stop-color="#a37442"/>
  </linearGradient>
  <linearGradient id="satin" x2="22%" y2="100%">
    <stop stop-color="#10371f"/><stop offset=".23" stop-color="#73a977"/><stop offset=".37" stop-color="#337748"/><stop offset=".60" stop-color="#1c4d2e"/><stop offset=".83" stop-color="#2c6e43"/><stop offset="1" stop-color="#102e20"/>
  </linearGradient>
  <filter id="folds" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".009 .013" numOctaves="5" seed="23"/>
    <feColorMatrix type="matrix" values="0 0 0 0 .47  0 0 0 0 .73  0 0 0 0 .47  .7 .2 .1 0 0" result="height"/>
    <feComponentTransfer in="height" result="shadow">
      <feFuncR type="linear" slope="0" intercept=".026"/>
      <feFuncG type="linear" slope="0" intercept=".15"/>
      <feFuncB type="linear" slope="0" intercept=".065"/>
      <feFuncA type="table" tableValues="1 1 .98 .93 .56 .04 0 0 0 0 0"/>
    </feComponentTransfer>
    <feComponentTransfer in="height" result="sheen">
      <feFuncA type="table" tableValues="0 0 0 0 0 .02 .32 .57 .72 .82 .88"/>
    </feComponentTransfer>
    <feMerge><feMergeNode in="shadow"/><feMergeNode in="sheen"/></feMerge>
  </filter>
  <filter id="pile" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".24 .53" numOctaves="3" seed="8" result="fibers"/>
    <feTurbulence type="fractalNoise" baseFrequency=".014 .019" numOctaves="3" seed="15" result="flow"/>
    <feDisplacementMap in="fibers" in2="flow" scale="11" xChannelSelector="R" yChannelSelector="G"/>
    <feColorMatrix type="saturate" values="0"/>
    <feComponentTransfer>
      <feFuncR type="linear" slope="2.45" intercept="-.72"/>
      <feFuncG type="linear" slope="2.45" intercept="-.72"/>
      <feFuncB type="linear" slope="2.45" intercept="-.72"/>
    </feComponentTransfer>
  </filter>
  <filter id="book-shadow" x="-14%" y="-20%" width="135%" height="155%">
    <feDropShadow dx="3" dy="20" stdDeviation="17" flood-color="#09160e" flood-opacity=".72"/>
  </filter>
  <path id="paper-edge" d="M50 570 553 811 Q565 817 578 807 L1136 247 1134 305 589 855 Q569 873 544 863 L62 625 Q49 618 50 570Z"/>
  <clipPath id="paper-cut"><use href="#paper-edge"/></clipPath>
  <path id="ribbon-type" d="M108 758 Q140 790 300 825"/>
</defs>
<g filter="url(#book-shadow)">
  <use href="#front" transform="translate(-2 65)" fill="#143824" stroke="#1c5034" stroke-width="8"/>
  <use href="#paper-edge" fill="url(#gilt)"/>
  <g clip-path="url(#paper-cut)" fill="none" stroke="#7b4b2b" stroke-width="1.3" opacity=".36">
    <path d="M53 581 558 829 Q569 835 584 822 L1136 274" id="paper-line"/>
    <use href="#paper-line" y="-8"/><use href="#paper-line" y="6"/><use href="#paper-line" y="11"/><use href="#paper-line" y="16"/><use href="#paper-line" y="23"/><use href="#paper-line" y="29"/>
  </g>
  <use href="#front" fill="url(#velvet)"/>
  <g clip-path="url(#velvet-cut)">
    <rect x="34" y="25" width="1115" height="812" filter="url(#folds)"/>
    <rect x="34" y="25" width="1115" height="812" filter="url(#pile)" style="mix-blend-mode:soft-light" opacity=".90"/>
    <use href="#front" fill="none" stroke="#091e12" stroke-width="10" opacity=".32"/>
    <use href="#front" fill="none" stroke="#86ba83" stroke-width="3" opacity=".36"/>
  </g>
  <g fill="#f3d396" text-anchor="middle" transform="matrix(.92 .34 -.45 .55 657 330)">
    <text y="-15" font-size="54">✦</text>
    <text y="23" font-size="35" letter-spacing="6">HOPE</text>
  </g>
  <path d="M90 615 C43 663 48 724 95 762 C153 807 254 810 350 866 L316 828 344 819 C237 789 148 778 111 744 C75 711 88 673 127 631Z" fill="url(#satin)" stroke="#1c5034" stroke-width="1.6"/>
  <path d="M92 620 C48 667 53 729 101 762 C153 798 249 810 331 852" fill="none" stroke="#a9cfa3" stroke-opacity=".44" stroke-width="1.3"/>
  <text fill="#f7d998" font-size="35" font-style="italic"><textPath href="#ribbon-type" startOffset="23%">Whispers</textPath></text>
</g>
</svg>`;
/* the SVG's ids must be unique in the page: the dialog and the book chooser each get their own prefix */
function prefixIds(svg, p) {
  const ids = [...svg.matchAll(/ id="([\w-]+)"/g)].map(m => m[1]);
  for (const id of ids) svg = svg.split(' id="' + id + '"').join(' id="' + p + id + '"').split('#' + id + '"').join('#' + p + id + '"').split('#' + id + ')').join('#' + p + id + ')');
  return svg;
}
export const COVER = prefixIds(RAW, 'hbc-');   // for the book chooser in furniture.js
const css = document.createElement('style');
css.textContent = `
.hb-wrap{position:fixed;inset:0;z-index:8;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 20%,#263b30e6,#141e1af0 75%);font-family:Georgia,serif;color:#263229}
.hb-wrap[hidden],.hb-wrap [hidden]{display:none!important}
.hb-main{text-align:center;width:min(97vw,1000px);padding:16px;position:relative}
.hb-x{position:absolute;top:0;right:8px;z-index:5;background:#fbefd6;border:1px solid #c8a576;border-radius:99px;width:44px;height:44px;font-size:20px;cursor:pointer;color:#263229}
.hb-stage{display:grid;place-items:center;min-height:min(65svh,740px);perspective:1050px}
.hb-wrap button{cursor:pointer;font:inherit}.hb-wrap button:disabled{opacity:.42;cursor:default}.hb-wrap button:focus-visible{outline:3px solid #ffc889;outline-offset:4px}
.hb-cover{position:relative;width:min(100%,108svh);padding:0;border:0;background:none;color:#f5d490;min-height:0}
.hb-cover:hover{background:none}
.hb-cover svg{display:block;width:100%;height:auto;overflow:visible}.hb-cover text{font-family:Georgia,serif}
.hb-spread{width:min(100%,700px);min-height:min(55svh,430px);display:grid;grid-template-columns:1fr 1.17fr;background:linear-gradient(90deg,#f9edce,#fff5df 40%,#d1b68c 46%,#fff5df 50%,#f8e9c6);border:7px solid #1b5137;border-radius:12px;box-shadow:0 5px #c09961,0 10px #143e2a,0 23px 42px #0008;animation:hbopen .34s ease-out}
@keyframes hbopen{from{transform:rotateY(-38deg) scale(.91);opacity:.35}to{transform:none;opacity:1}}
.hb-spread>div{display:grid;place-content:center;justify-items:center;gap:13px;padding:clamp(14px,4vw,42px)}
.hb-spread h1,.hb-spread p,.hb-spread figure,.hb-spread blockquote{margin:0}.hb-spread h1{font-size:clamp(17px,3vw,30px);font-variant:small-caps}
.hb-reading{font-size:clamp(16px,2.7vw,23px);line-height:1.55;white-space:pre-line;font-style:italic;text-wrap:pretty}.hb-count,.hb-spread .hb-star{color:#526449}
.hb-spread figcaption{display:grid;gap:4px;margin-top:18px;font-size:clamp(13px,2vw,16px);line-height:1.35}
.hb-spread figcaption a{color:#315940;text-underline-offset:3px}
.hb-page{transform-origin:left center}
.hb-nav{display:flex;justify-content:center;flex-wrap:wrap;gap:9px;margin-top:27px}
.hb-nav button{background:#fbefd6;color:#263229;border:1px solid #c8a576;border-radius:999px;padding:10px 17px;min-height:44px}
@media(max-width:480px){.hb-spread{grid-template-columns:1fr}.hb-spread>div:first-child{padding-bottom:0}.hb-spread .hb-star{display:none}}
@media(prefers-reduced-motion:reduce){.hb-spread{animation:none}}`;
document.head.appendChild(css);
const wrap = document.createElement('div'); wrap.className = 'hb-wrap'; wrap.hidden = true;
wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', 'Hope, Whispers');
wrap.innerHTML = `<div class="hb-main"><button class="hb-x" aria-label="Put the book down">×</button><div class="hb-stage">
  <button class="hb-cover" aria-label="Open Hope">${prefixIds(RAW, 'hb-')}</button>
  <article class="hb-spread" hidden aria-label="Open book"><div><span class="hb-star" aria-hidden="true">✦</span><h1>Hope</h1><p><i>Whispers</i></p></div>
  <div class="hb-page" aria-live="polite" aria-atomic="true"><p class="hb-count"></p><figure><blockquote class="hb-reading"></blockquote>
  <figcaption><span class="hb-author"></span><cite><a class="hb-source" target="_blank" rel="noopener noreferrer"></a></cite></figcaption></figure></div></article></div>
  <nav class="hb-nav" aria-label="Book controls"><button class="hb-prev" disabled>Previous</button><button class="hb-next">Open book</button><button class="hb-close" disabled>Close book</button></nav></div>`;
document.body.appendChild(wrap);
const q = s => wrap.querySelector(s);
const cover = q('.hb-cover'), spread = q('.hb-spread'), prev = q('.hb-prev'), next = q('.hb-next'), close = q('.hb-close'), count = q('.hb-count'),
  reading = q('.hb-reading'), author = q('.hb-author'), source = q('.hb-source'), pageEl = q('.hb-page');
let isOpen = false, page = 0, ctx = null, lastFocus = null, anim = null;
const allowMotion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function render() {
  cover.hidden = isOpen; spread.hidden = !isOpen;
  prev.disabled = !isOpen || page === 0; next.disabled = isOpen && page === ENTRIES.length - 1; close.disabled = !isOpen;
  next.textContent = isOpen ? 'Next' : 'Open book';
  if (isOpen) { count.textContent = (page + 1) + ' / ' + ENTRIES.length; const [qt, name, title, url] = ENTRIES[page];
    reading.textContent = qt; author.textContent = name; source.textContent = title; source.href = url; }
}
function turn(d) {
  page = Math.max(0, Math.min(ENTRIES.length - 1, page + d)); render();
  if (allowMotion && pageEl.animate) { anim && anim.cancel(); anim = pageEl.animate([{ transform: `perspective(850px) rotateY(${d * -18}deg)`, opacity: 0.3 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' }); }
}
const openPages = () => { isOpen = true; render(); (next.disabled ? prev : next).focus(); };
const closePages = () => { isOpen = false; render(); cover.focus(); };
cover.onclick = openPages; close.onclick = closePages;
next.onclick = () => { if (!isOpen) { openPages(); return; } turn(1); if (next.disabled) prev.focus(); };
prev.onclick = () => { turn(-1); if (prev.disabled) next.focus(); };
q('.hb-x').onclick = () => hide();
wrap.addEventListener('click', e => { if (e.target === wrap) hide(); });
wrap.addEventListener('keydown', e => {
  e.stopPropagation();
  if (e.key === 'Escape') { if (isOpen) closePages(); else hide(); }
  if (!isOpen || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'ArrowRight') next.click(); if (e.key === 'ArrowLeft') prev.click();
});
wrap.addEventListener('keyup', e => e.stopPropagation());
export function show(c) { ctx = c; isOpen = false; page = 0; render(); lastFocus = document.activeElement; wrap.hidden = false; ctx && ctx.onModal && ctx.onModal(true); cover.focus(); }
function hide() { wrap.hidden = true; ctx && ctx.onModal && ctx.onModal(false); lastFocus && lastFocus.focus && lastFocus.focus(); }
