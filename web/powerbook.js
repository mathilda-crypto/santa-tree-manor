// The pink velvet book "Invisible Power · Whispers" (5 Dec), from Mathilda's Invisible-Power-Whispers.html: a choice for the
// book on the sofa table instead of the blue prayer book. Click it on the table and it opens here: the velvet cover, then
// one whisper on each page (25), with Previous, Next and Close.
export const ENTRIES = [
  [
    "Courage",
    "Take the first step, even if your knees are still shaking."
  ],
  [
    "Being yourself",
    "Let the part of you that comes alive when you’re alone come along when you’re with others."
  ],
  [
    "Self-trust",
    "Before you ask what everyone else thinks, give yourself a moment to hear what you think."
  ],
  [
    "Hope",
    "Leave a little room in your plans for things to turn out better than you imagined."
  ],
  [
    "Wisdom",
    "When the whole path is covered in snow, look for the next place to put your foot."
  ],
  [
    "Kindness",
    "On a hard day, speak to yourself in the voice you’d use with someone you love."
  ],
  [
    "Fairness",
    "When you’re making room for what everyone needs, count yourself in."
  ],
  [
    "Patience",
    "Give yourself time to get good at something you love."
  ],
  [
    "Boundaries",
    "You can close a door gently and still keep it closed."
  ],
  [
    "Imagination",
    "Picture the life you’d try if you could take it one afternoon at a time."
  ],
  [
    "Temperance",
    "You’re allowed to stop while there’s still a little fire left in you."
  ],
  [
    "Persistence",
    "On the days you feel lost, one small act can bring you back to what matters."
  ],
  [
    "Honesty",
    "Say the true thing to yourself first, even if you only whisper it."
  ],
  [
    "Wonder",
    "Let something small delight you so much that you forget to check the time."
  ],
  [
    "Self-forgiveness",
    "Give the person you were yesterday permission to learn alongside you."
  ],
  [
    "Curiosity",
    "Ask what might happen if you gave your idea a real chance."
  ],
  [
    "Discernment",
    "A door can be beautiful and you can still choose the one that leads where you want to go."
  ],
  [
    "Playfulness",
    "Try something simply because it sounds like fun to you."
  ],
  [
    "Asking for help",
    "When your lantern burns low, you can borrow a flame."
  ],
  [
    "Freedom",
    "You can change your mind about a future you chose years ago."
  ],
  [
    "Confidence",
    "Let your voice take up the space it needs to finish the sentence."
  ],
  [
    "Ambition",
    "Say what you want out loud, then do one thing that brings it a little closer."
  ],
  [
    "Letting go",
    "Set down one thing you’ve carried for so long that you forgot you could."
  ],
  [
    "Belonging",
    "Spend time with people who make it easy to laugh in your own laugh."
  ],
  [
    "Everyday magic",
    "Take a wish you’ve kept quiet and give it a place in your day."
  ]
];
export const COVER = `<svg viewBox="0 0 1160 905" aria-hidden="true" focusable="false">
<defs>
  <path id="front" d="M56 534 697 39 Q718 20 742 31 L1129 236 Q1153 250 1137 265 L582 816 Q565 834 542 825 L61 589 Q31 573 56 534Z"/>
  <clipPath id="velvet-cut"><use href="#front"/></clipPath>
  <linearGradient id="velvet" x2="86%" y2="100%" gradientUnits="objectBoundingBox">
    <stop stop-color="#b23c73"/><stop offset=".52" stop-color="#95285d"/><stop offset="1" stop-color="#761444"/>
  </linearGradient>
  <linearGradient id="gilt" x2="28%" y2="100%">
    <stop stop-color="#947044"/><stop offset=".35" stop-color="#d8ae6d"/><stop offset=".62" stop-color="#ffdc99"/><stop offset="1" stop-color="#a37442"/>
  </linearGradient>
  <linearGradient id="satin" x2="22%" y2="100%">
    <stop stop-color="#091226"/><stop offset=".23" stop-color="#30466f"/><stop offset=".37" stop-color="#172745"/><stop offset=".60" stop-color="#0b1427"/><stop offset=".83" stop-color="#172542"/><stop offset="1" stop-color="#0a1120"/>
  </linearGradient>
  <filter id="folds" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency=".009 .013" numOctaves="5" seed="23"/>
    <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 .45  0 0 0 0 .72  .7 .2 .1 0 0" result="height"/>
    <feComponentTransfer in="height" result="shadow">
      <feFuncR type="linear" slope="0" intercept=".10"/>
      <feFuncG type="linear" slope="0" intercept=".009"/>
      <feFuncB type="linear" slope="0" intercept=".054"/>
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
    <feDropShadow dx="3" dy="20" stdDeviation="17" flood-color="#100813" flood-opacity=".72"/>
  </filter>
  <path id="paper-edge" d="M50 570 553 811 Q565 817 578 807 L1136 247 1134 305 589 855 Q569 873 544 863 L62 625 Q49 618 50 570Z"/>
  <clipPath id="paper-cut"><use href="#paper-edge"/></clipPath>
  <path id="ribbon-type" d="M108 758 Q140 790 300 825"/>
</defs>
<g filter="url(#book-shadow)">
  <use href="#front" transform="translate(-2 65)" fill="#470e2b" stroke="#682145" stroke-width="8"/>
  <use href="#paper-edge" fill="url(#gilt)"/>
  <g clip-path="url(#paper-cut)" fill="none" stroke="#7b4b2b" stroke-width="1.3" opacity=".36">
    <path d="M53 581 558 829 Q569 835 584 822 L1136 274" id="paper-line"/>
    <use href="#paper-line" y="-8"/><use href="#paper-line" y="6"/><use href="#paper-line" y="11"/><use href="#paper-line" y="16"/><use href="#paper-line" y="23"/><use href="#paper-line" y="29"/>
  </g>
  <use href="#front" fill="url(#velvet)"/>
  <g clip-path="url(#velvet-cut)">
    <rect x="34" y="25" width="1115" height="812" filter="url(#folds)"/>
    <rect x="34" y="25" width="1115" height="812" filter="url(#pile)" style="mix-blend-mode:soft-light" opacity=".90"/>
    <use href="#front" fill="none" stroke="#300c20" stroke-width="10" opacity=".32"/>
    <use href="#front" fill="none" stroke="#da6294" stroke-width="3" opacity=".36"/>
  </g>
  <g fill="#f3d396" text-anchor="middle" transform="matrix(.92 .34 -.45 .55 657 330)">
    <text y="-15" font-size="54">✦</text>
    <text y="23" font-size="35" letter-spacing="3.1">INVISIBLE POWER</text>
  </g>
  <path d="M90 615 C43 663 48 724 95 762 C153 807 254 810 350 866 L316 828 344 819 C237 789 148 778 111 744 C75 711 88 673 127 631Z" fill="url(#satin)" stroke="#233253" stroke-width="1.6"/>
  <path d="M92 620 C48 667 53 729 101 762 C153 798 249 810 331 852" fill="none" stroke="#6882a9" stroke-opacity=".44" stroke-width="1.3"/>
  <text fill="#f7d998" font-size="35" font-style="italic"><textPath href="#ribbon-type" startOffset="23%">Whispers</textPath></text>
</g>
</svg>`;
const css = document.createElement('style');
css.textContent = `
.ip-wrap{position:fixed;inset:0;z-index:8;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 20%,#3a3540e6,#211e25f0 75%);font-family:Georgia,serif;color:#382430}
.ip-wrap[hidden],.ip-wrap [hidden]{display:none!important}
.ip-main{text-align:center;width:min(97vw,1000px);padding:16px;position:relative}
.ip-x{position:absolute;top:0;right:8px;z-index:5;background:#fbefd6;border:1px solid #c8a576;border-radius:99px;width:44px;height:44px;font-size:20px;cursor:pointer;color:#352637}
.ip-stage{display:grid;place-items:center;min-height:min(65svh,740px);perspective:1050px}
.ip-wrap button{cursor:pointer;font:inherit}.ip-wrap button:disabled{opacity:.42;cursor:default}.ip-wrap button:focus-visible{outline:3px solid #ffc889;outline-offset:4px}
.ip-cover{position:relative;width:min(100%,108svh);padding:0;border:0;background:none;color:#f5d490;min-height:0}
.ip-cover:hover{background:none}
.ip-cover svg{display:block;width:100%;height:auto;overflow:visible}.ip-cover text{font-family:Georgia,serif}
.ip-spread{width:min(100%,700px);min-height:min(55svh,430px);display:grid;grid-template-columns:1fr 1.17fr;background:linear-gradient(90deg,#f9edce,#fff5df 40%,#d1b68c 46%,#fff5df 50%,#f8e9c6);border:7px solid #741440;border-radius:12px;box-shadow:0 5px #c09961,0 10px #5e1236,0 23px 42px #0008;animation:ipopen .34s ease-out}
@keyframes ipopen{from{transform:rotateY(-38deg) scale(.91);opacity:.35}to{transform:none;opacity:1}}
.ip-spread>div{display:grid;place-content:center;justify-items:center;gap:13px;padding:clamp(14px,4vw,42px)}
.ip-spread h1,.ip-spread h2,.ip-spread p{margin:0}.ip-spread h1{font-size:clamp(17px,3vw,30px);font-variant:small-caps}.ip-spread h2{font-size:clamp(17px,3vw,26px);color:#781b48}
.ip-spread .ip-ai{margin-top:18px;font-size:clamp(12px,1.8vw,15px);font-style:italic;color:#7b4a57}   /* 7 Dec */
.ip-reading{font-size:clamp(16px,2.7vw,23px);line-height:1.55}.ip-count,.ip-spread .ip-star{color:#7b4a57}
.ip-nav{display:flex;justify-content:center;flex-wrap:wrap;gap:9px;margin-top:27px}
.ip-nav button{background:#fbefd6;color:#352637;border:1px solid #c8a576;border-radius:999px;padding:10px 17px;min-height:44px}
@media(max-width:480px){.ip-spread{grid-template-columns:1fr}.ip-spread>div:first-child{padding-bottom:0}.ip-spread .ip-star{display:none}}
@media(prefers-reduced-motion:reduce){.ip-spread{animation:none}}`;
document.head.appendChild(css);
const wrap = document.createElement('div'); wrap.className = 'ip-wrap'; wrap.hidden = true;
wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', 'Invisible Power, Whispers');
wrap.innerHTML = `<div class="ip-main"><button class="ip-x" aria-label="Put the book down">×</button><div class="ip-stage">
  <button class="ip-cover" aria-label="Open Invisible Power">${COVER}</button>
  <article class="ip-spread" hidden aria-label="Open book"><div><span class="ip-star" aria-hidden="true">✦</span><h1>Invisible Power</h1><p><i>Whispers</i></p><p class="ip-ai">Written with AI</p></div>
  <div aria-live="polite" aria-atomic="true"><p class="ip-count"></p><h2 class="ip-power"></h2><p class="ip-reading"></p></div></article></div>
  <nav class="ip-nav" aria-label="Book controls"><button class="ip-prev" disabled>Previous</button><button class="ip-next">Open book</button><button class="ip-close" disabled>Close book</button></nav></div>`;
document.body.appendChild(wrap);
// the SVG's ids must be unique in the page
wrap.querySelectorAll('[id]').forEach(el => { const o = el.id, n = 'ip-' + o; el.id = n; wrap.querySelectorAll('*').forEach(x => { for (const a of ['href', 'clip-path', 'filter', 'fill', 'stroke']) { const v = x.getAttribute(a); if (v && v.includes('#' + o)) x.setAttribute(a, v.split('#' + o + ')').join('#' + n + ')').split('#' + o + '"').join('#' + n + '"').replace(new RegExp('^#' + o + '$'), '#' + n)); } }); });
const q = s => wrap.querySelector(s);
const cover = q('.ip-cover'), spread = q('.ip-spread'), prev = q('.ip-prev'), next = q('.ip-next'), close = q('.ip-close'), count = q('.ip-count'), power = q('.ip-power'), reading = q('.ip-reading');
let isOpen = false, page = 0, ctx = null, lastFocus = null;
function render() {
  cover.hidden = isOpen; spread.hidden = !isOpen;
  prev.disabled = !isOpen || page === 0; next.disabled = isOpen && page === ENTRIES.length - 1; close.disabled = !isOpen;
  next.textContent = isOpen ? 'Next' : 'Open book';
  if (isOpen) { count.textContent = (page + 1) + ' / ' + ENTRIES.length; [power.textContent, reading.textContent] = ENTRIES[page]; }
}
const openPages = () => { isOpen = true; render(); (next.disabled ? prev : next).focus(); };
const closePages = () => { isOpen = false; render(); cover.focus(); };
cover.onclick = openPages; close.onclick = closePages;
next.onclick = () => { if (!isOpen) { openPages(); return; } page = Math.min(page + 1, ENTRIES.length - 1); render(); if (next.disabled) prev.focus(); };
prev.onclick = () => { page = Math.max(0, page - 1); render(); if (prev.disabled) next.focus(); };
q('.ip-x').onclick = () => hide();
wrap.addEventListener('click', e => { if (e.target === wrap) hide(); });
wrap.addEventListener('keydown', e => {
  e.stopPropagation();
  if (e.key === 'Escape') { if (isOpen) closePages(); else hide(); }
  if (!isOpen) return;
  if (e.key === 'ArrowRight') next.click(); if (e.key === 'ArrowLeft') prev.click();
});
wrap.addEventListener('keyup', e => e.stopPropagation());
export function show(c) { ctx = c; isOpen = false; page = 0; render(); lastFocus = document.activeElement; wrap.hidden = false; ctx && ctx.onModal && ctx.onModal(true); cover.focus(); }
function hide() { wrap.hidden = true; ctx && ctx.onModal && ctx.onModal(false); lastFocus && lastFocus.focus && lastFocus.focus(); }
