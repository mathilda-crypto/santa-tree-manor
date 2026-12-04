/* The Santa Tree – decoration catalogue.
   kind: 'hang'  = hangs on a tracked branch spot (turns with the tree)
         'chain' = garland / light string draped around the tree
         'fx'    = effect on the whole tree
         'floor' = stands on the floor in front of the tree
         'santa' = the walking Santa
   Every SVG is drawn in the house colours: gold #e3b75b/#f6dc9a, cream #fbf5e8, red #a3142a. */
(function(){
const IMG=window.DECO_IMG||{};
const CFG=window.SANTA_CONFIG||{};   // photo-real decorations (deco-img.js)
const C={ // light, base, dark
  gold:['#fff1c4','#e3b75b','#7a4f14'], red:['#ff7d8c','#b3122e','#4a0410'], silver:['#ffffff','#bcc4cf','#59626f'],
  blue:['#a9c8ff','#2f63de','#0d1f5c'], green:['#9be8b4','#1f8a4c','#0b3a1f'], purple:['#e0b8ff','#7b3fc4','#2e1052'],
  pink:['#ffd0e2','#e0558f','#6d1438'], teal:['#b4fff4','#1fa99a','#09443e'], white:['#ffffff','#efe9dc','#a59a86'],
  straw:['#fff0b8','#d9b25c','#8a6424'] };
const NAME={clear:'Clear',orange:'Orange',gold:'Gold',red:'Red',silver:'Silver',blue:'Blue',green:'Green',purple:'Purple',pink:'Pink',teal:'Teal',white:'White',straw:'Straw'};
let uid=0; const U=()=>'d'+(++uid);
const thread=(y=9)=>`<line x1="20" y1="0" x2="20" y2="${y}" stroke="#f6dc9a" stroke-width=".8" opacity=".9"/>`;

/* ---------- hanging ornaments (viewBox 40 wide, hang point at 20,0) ---------- */
const HANG={
 bauble(c){ const [l,b,d]=C[c], g=U(); return `<svg viewBox="0 0 40 58"><defs><radialGradient id="${g}" cx=".36" cy=".32" r=".78">
  <stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".16" stop-color="${l}"/><stop offset=".62" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></radialGradient></defs>
  ${thread()}<rect x="15.5" y="8" width="9" height="6.5" rx="1.6" fill="#d8b25e" stroke="#7a5a1c" stroke-width=".6"/>
  <path d="M16 10h8M16 12h8" stroke="#7a5a1c" stroke-width=".4"/>
  <circle cx="20" cy="35" r="19" fill="url(#${g})"/>
  <path d="M20 16 L9 30 L20 54 L31 30Z M1.5 33 L39 33" fill="none" stroke="#fff" stroke-width=".5" opacity=".28"/>
  <ellipse cx="12.5" cy="25" rx="5" ry="3.2" fill="#fff" opacity=".6" transform="rotate(-32 12.5 25)"/>
  <path d="M32 44 A15 15 0 0 1 22 51" stroke="#fff" stroke-width="1.2" fill="none" opacity=".35" stroke-linecap="round"/></svg>`; },
 glass(c){ const t={clear:'#dfe9f5',pink:'#ff5fb0',teal:'#3fe6d2',purple:'#b06bff',orange:'#ff9a3c',blue:'#4d8dff',green:'#6bff8a'}[c]||'#dfe9f5', g=U(), glow=c!=='clear';
  return `<svg viewBox="0 0 40 58" overflow="visible"><defs>
  <radialGradient id="${g}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${t}" stop-opacity="${glow?.18:.04}"/><stop offset=".72" stop-color="${t}" stop-opacity="${glow?.32:.1}"/><stop offset=".93" stop-color="${t}" stop-opacity="${glow?.85:.55}"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></radialGradient>
  <radialGradient id="${g}g" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="${t}" stop-opacity=".45"/><stop offset="1" stop-color="${t}" stop-opacity="0"/></radialGradient></defs>
  ${glow?`<circle cx="20" cy="35" r="27" fill="url(#${g}g)"/>`:''}
  ${thread()}<rect x="16" y="8.5" width="8" height="5.5" rx="1.4" fill="#d9dde3" stroke="#7d8794" stroke-width=".5"/>
  <circle cx="20" cy="35" r="18.5" fill="url(#${g})"/>
  <path d="M7 27 A15 15 0 0 1 20 18.5" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".85"/>
  <ellipse cx="12.5" cy="25.5" rx="2.6" ry="1.6" fill="#fff" opacity=".95" transform="rotate(-35 12.5 25.5)"/>
  <path d="M29 47 A14 14 0 0 1 21 51" stroke="#fff" stroke-width="1.2" fill="none" opacity=".55" stroke-linecap="round"/>
  <ellipse cx="24" cy="41" rx="7" ry="3.5" fill="${t}" opacity="${glow?.35:.15}"/></svg>`; },
 bell(c){ const [l,b,d]=C[c], g=U(); return `<svg viewBox="0 0 40 58"><defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="${d}"/><stop offset=".36" stop-color="${l}"/><stop offset=".62" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs>
  ${thread(8)}<circle cx="20" cy="9.5" r="2.6" fill="none" stroke="#e3b75b" stroke-width="1.4"/>
  <path d="M20 11 C11 11 10 20 9.5 30 C9 38 6 42 3 45 L37 45 C34 42 31 38 30.5 30 C30 20 29 11 20 11Z" fill="url(#${g})"/>
  <rect x="2" y="43.5" width="36" height="4" rx="2" fill="#e3b75b"/><circle cx="20" cy="51" r="3.4" fill="#f6dc9a"/>
  <path d="M15 16 C13 22 13 30 12.5 37" stroke="#fff" stroke-width="1.6" fill="none" opacity=".4" stroke-linecap="round"/>
  <path d="M12 41 C12 36 16 34 20 36 C24 34 28 36 28 41" fill="#1f6b3d"/><circle cx="18" cy="39" r="1.6" fill="#d11a33"/><circle cx="21.5" cy="38.5" r="1.6" fill="#d11a33"/></svg>`; },
 /* the real candy cane (27 Nov): a photo of a Swedish polkagris hanging by its hook; the drawn one is kept as caneOld */
 cane(c){ const P=window.DECO_PHOTO&&DECO_PHOTO.cane; if(!P||!P[c]) return HANG.caneOld(c); const h=(40*P.ar).toFixed(1), x=(22-40*P.loopX).toFixed(2);
   return `<svg viewBox="0 0 44 ${h}" overflow="visible"><image href="${P[c]}" x="${x}" y="0" width="40" height="${h}"/></svg>`; },
 caneOld(c){ const s=C[c][1]; return `<svg viewBox="0 0 40 58">
  <path d="M25 56 V15 A7.5 7.5 0 0 0 10 15 V19" fill="none" stroke="#fbf5e8" stroke-width="6.4" stroke-linecap="round"/>
  <path d="M25 56 V15 A7.5 7.5 0 0 0 10 15 V19" fill="none" stroke="${s}" stroke-width="6.4" stroke-dasharray="3.2 3.2"/>
  <path d="M23.3 55 V15.5 A5.6 5.6 0 0 0 12.4 13" fill="none" stroke="#fff" stroke-width="1.2" opacity=".55"/>
  <path d="M19 26 l6 3 6-3 -2 5 2 3 -6-2 -6 2 2-3z" fill="#a3142a"/><circle cx="25" cy="29" r="1.8" fill="#7a0b1d"/></svg>`; },
 star(c){ const [l,b,d]=C[c], g=U(); return `<svg viewBox="0 0 40 58"><defs><radialGradient id="${g}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="${l}"/><stop offset=".75" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></radialGradient></defs>
  ${thread(12)}<path d="M20 12 L25 25 L39 26 L28 35 L32 49 L20 41 L8 49 L12 35 L1 26 L15 25Z" fill="url(#${g})" stroke="${d}" stroke-width=".6" stroke-linejoin="round"/>
  <path d="M20 12 L20 41 M1 26 L28 35 M39 26 L12 35" stroke="#fff" stroke-width=".5" opacity=".35"/></svg>`; },
 strawstar(){ let p=''; for(let i=0;i<8;i++){ const a=i*Math.PI/4; p+=`<line x1="${20-Math.cos(a)*17}" y1="${30-Math.sin(a)*17}" x2="${20+Math.cos(a)*17}" y2="${30+Math.sin(a)*17}"/>`; }
  return `<svg viewBox="0 0 40 58">${thread(13)}<g stroke="#e2c27a" stroke-width="2.2" stroke-linecap="round">${p}</g><g stroke="#fff3c9" stroke-width=".6" opacity=".7">${p}</g>
  <circle cx="20" cy="30" r="5" fill="none" stroke="#c8102e" stroke-width="1.6"/><circle cx="20" cy="30" r="10" fill="none" stroke="#c8102e" stroke-width="1" stroke-dasharray="1.5 6"/></svg>`; },
 heart(c){ if(c==='straw') return `<svg viewBox="0 0 40 58">${thread(12)}<path d="M20 52 C6 40 2 32 4 24 C6 16 16 14 20 22 C24 14 34 16 36 24 C38 32 34 40 20 52Z" fill="#e7c879" stroke="#a87e2e" stroke-width="1"/>
  <g stroke="#a87e2e" stroke-width=".7" opacity=".8"><path d="M8 20 L28 46 M14 17 L33 41 M5 28 L22 50 M32 18 L12 46 M26 16 L7 40 M36 27 L18 50"/></g><path d="M18 12 q2 4 4 0" stroke="#c8102e" stroke-width="1.6" fill="none"/></svg>`;
  return `<svg viewBox="0 0 40 58">${thread(12)}<path d="M20 52 C6 40 2 32 4 24 C6 16 16 14 20 22 C24 14 34 16 36 24 C38 32 34 40 20 52Z" fill="#b3122e"/>
  <path d="M20 47 C9 38 7 32 8 26 C9 21 16 19 20 26 C24 19 31 21 32 26 C33 32 31 38 20 47Z" fill="none" stroke="#fbf5e8" stroke-width=".9" stroke-dasharray="1.6 1.8"/>
  <ellipse cx="11" cy="25" rx="3" ry="2" fill="#fff" opacity=".25"/><circle cx="20" cy="34" r="2.6" fill="#e3b75b"/></svg>`; },
 bow(c){ const [l,b,d]=C[c==='gold'?'gold':c==='green'?'green':'red'], g=U(); return `<svg viewBox="0 0 40 58"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${l}" stop-opacity=".85"/><stop offset=".35" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs>
  <path d="M18 16 C10 6 1 8 2 16 C3 24 12 22 18 20Z M22 16 C30 6 39 8 38 16 C37 24 28 22 22 20Z" fill="url(#${g})"/>
  <path d="M18 19 C14 28 10 40 6 54 L12 51 L14 56 C17 42 19 30 20 21Z M22 19 C26 28 30 40 34 54 L28 51 L26 56 C23 42 21 30 20 21Z" fill="url(#${g})"/>
  <rect x="16.5" y="13.5" width="7" height="8" rx="2.5" fill="${b}" stroke="${d}" stroke-width=".6"/>
  <path d="M5 13 C8 10 13 11 16 15 M35 13 C32 10 27 11 24 15" stroke="#fff" stroke-width=".8" fill="none" opacity=".3"/></svg>`; },
 /* the real candle (27 Nov): photo of a candle in a pewter clip holder; the flame moves on its own. Colour: the visitor's choice in the Tree menu
    (S.candleCol = white / antique / red) or, if not chosen, the decoration's own colour. The older drawn candle is kept below as candleOld. */
 candle(c){ const P=window.DECO_PHOTO; if(!P) return HANG.candleOld(c); let k=c==='red'?'red':'white'; try{ if(S&&S.candleCol&&P.candle[S.candleCol]) k=S.candleCol; }catch(e){}
   const G=P.geom, q=40/G.w, H=(G.h*q).toFixed(1), fx=(G.fx*q).toFixed(2), fy=(G.fy*q).toFixed(2), fw=(G.fw*q).toFixed(2), fh=(G.fh*q).toFixed(2), cx=(G.fx*q+G.fw*q/2).toFixed(2), cy=(G.fy*q+G.fh*q*.62).toFixed(2), g=U(), d=(Math.random()*1.4).toFixed(2);
   return `<svg viewBox="0 0 40 ${H}" overflow="visible" class="rcandle"><defs><radialGradient id="${g}"><stop offset="0" stop-color="#fff3c4" stop-opacity=".95"/><stop offset=".3" stop-color="#ffc861" stop-opacity=".45"/><stop offset="1" stop-color="#ff9a2a" stop-opacity="0"/></radialGradient></defs>
  <circle class="chalo" style="animation-delay:-${d}s" cx="${cx}" cy="${cy}" r="11" fill="url(#${g})"/>
  <image href="${P.candle[k]}" x="0" y="0" width="40" height="${H}"/>
  <g class="cflame" style="animation-delay:-${d}s"><image href="${P.candle.flame}" x="${fx}" y="${fy}" width="${fw}" height="${fh}"/></g></svg>`; },
 /* photo ornaments (27 Nov): the picture hangs from its own loop, which sits exactly on the branch point */
 photoOrn(k,loopK){ const O=window.DECO_PHOTO&&DECO_PHOTO.orn[k]; if(!O) return ''; const h=40*O.ar, x=22-40*O.loopX;
   if(!loopK||!O.loopH) return `<svg viewBox="0 0 44 ${h.toFixed(1)}" overflow="visible"><image href="${O.src}" x="${x.toFixed(2)}" y="0" width="40" height="${h.toFixed(1)}"/></svg>`;
   /* a shorter hanging loop (loopK = its size, e.g. .6): the loop (top loopH of the picture) is drawn smaller, the ornament moves up to meet it */
   const L=h*O.loopH, Lk=L*loopK, H=h-L+Lk, lx=x+40*O.loopX*(1-loopK), f=n=>n.toFixed(2);
   return `<svg viewBox="0 0 44 ${f(H)}" overflow="visible">`
     +`<svg x="${f(lx)}" y="0" width="${f(40*loopK)}" height="${f(Lk)}" viewBox="0 0 40 ${f(L)}" preserveAspectRatio="none" overflow="hidden"><image href="${O.src}" x="0" y="0" width="40" height="${f(h)}"/></svg>`
     +`<svg x="${f(x)}" y="${f(Lk)}" width="40" height="${f(h-L)}" viewBox="0 ${f(L)} 40 ${f(h-L)}" preserveAspectRatio="none" overflow="hidden"><image href="${O.src}" x="0" y="0" width="40" height="${f(h)}"/></svg></svg>`; },
 crystalsnowman(){ return window.DECO_PHOTO?HANG.photoOrn('topsnowman',.6):HANG.crystalsnowmanOld(); },   // 27 Nov: the loop 40 % shorter
 lanternsnowman(){ return HANG.photoOrn('lanternsnowman'); },
 frosttree(){ return HANG.photoOrn('frosttree'); },
 goldsanta(){ return HANG.photoOrn('goldsanta'); },
 climbsanta(){ return HANG.photoOrn('climbsanta'); },
 candleOld(c){ const body=c==='red'?['#e04a5a','#a3142a']:['#fffdf6','#e9e0cc']; const g=U(); return `<svg viewBox="0 0 40 58"><defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="${body[1]}"/><stop offset=".45" stop-color="${body[0]}"/><stop offset="1" stop-color="${body[1]}"/></linearGradient>
  <radialGradient id="${g}f" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#ffe7a0"/><stop offset="1" stop-color="#ff9a2a" stop-opacity="0"/></radialGradient></defs>
  <circle class="halo" cx="20" cy="12" r="12" fill="url(#${g}f)" opacity=".55"/>
  <path class="flame" d="M20 3 C23 8 24 12 20 16 C16 12 17 8 20 3Z" fill="#ffd36b"/><path class="flame" d="M20 7 C21.5 10 21.5 12.5 20 14.5 C18.5 12.5 18.5 10 20 7Z" fill="#fff8e0"/>
  <line x1="20" y1="15" x2="20" y2="19" stroke="#3a2a1a" stroke-width="1"/>
  <rect x="16" y="18" width="8" height="26" rx="1.5" fill="url(#${g})"/><path d="M16.5 19 q2 3 0 6" stroke="${body[0]}" stroke-width="1.6" fill="none"/>
  <path d="M11 44 h18 l-2 4 h-14z" fill="#d8b25e" stroke="#7a5a1c" stroke-width=".6"/><path d="M14 48 C12 53 16 56 20 52 C24 56 28 53 26 48" fill="none" stroke="#b89140" stroke-width="1.6"/></svg>`; },
 crystalsnowmanOld(){ const g=U(); return `<svg viewBox="0 0 40 62"><defs><radialGradient id="${g}" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e6f0fb"/><stop offset="1" stop-color="#a9bccf"/></radialGradient></defs>
  ${thread(4)}<rect x="12" y="4" width="16" height="10" rx="1" fill="#6d7480"/><rect x="12" y="4" width="5" height="10" fill="#9aa1ad"/><rect x="8" y="13" width="24" height="3" rx="1.5" fill="#4d535d"/>
  <circle cx="20" cy="23" r="8" fill="url(#${g})"/><circle cx="20" cy="43" r="13" fill="url(#${g})"/>
  <path d="M20 30 L11 38 L14 52 L26 52 L29 38Z M7 43 H33 M20 30 V56" stroke="#fff" stroke-width=".6" fill="none" opacity=".7"/>
  <path d="M15.5 21.5 q1.2 -1.4 2.4 0 M22.2 21.5 q1.2 -1.4 2.4 0" stroke="#2a2a2a" stroke-width=".9" fill="none"/><path d="M15 25.5 q5 4 10 0" stroke="#2a2a2a" stroke-width=".9" fill="none"/>
  <path d="M19.6 23.5 l5 1.4 -5 .9z" fill="#e6862e"/>
  <path d="M12 29.5 C16 32 24 32 28 29.5 L29 32.5 C24 35 16 35 11 32.5Z" fill="#c8102e"/><path d="M26 32 l3 9 3-1 -2-8z" fill="#a3142a"/>
  <circle cx="20" cy="38" r="1.3" fill="#1f8a4c"/><circle cx="20" cy="43" r="1.3" fill="#1f8a4c"/><circle cx="20" cy="48" r="1.3" fill="#1f8a4c"/>
  <line x1="7" y1="24" x2="7" y2="50" stroke="#fff" stroke-width="1.4"/><circle cx="7" cy="20" r="5" fill="#fff" stroke="#c8102e" stroke-width=".8"/>
  <path d="M7 20 L7 15 A5 5 0 0 1 11.5 18Z M7 20 L11 23 A5 5 0 0 1 4 24.5Z M7 20 L2.2 18.5 A5 5 0 0 1 5 15.4Z" fill="#c8102e"/><circle cx="7" cy="40" r="2.3" fill="#1f8a4c"/></svg>`; },
 mouse(){ return window.DECO_PHOTO?HANG.photoOrn('cheesemouse'):HANG.mouseOld(); },
 mouseOld(){ let spots=''; [[13,47],[18,51],[24,48],[29,52],[15,54],[22,55],[27,46]].forEach(([x,y])=>spots+=`<ellipse cx="${x}" cy="${y}" rx="1.7" ry="1.2" fill="#3a1d0c"/>`);
  return `<svg viewBox="0 0 40 66">${thread(6)}<circle cx="11" cy="11" r="6" fill="#efe8dc"/><circle cx="29" cy="11" r="6" fill="#efe8dc"/><circle cx="11" cy="11" r="3.6" fill="#f3c2c6"/><circle cx="29" cy="11" r="3.6" fill="#f3c2c6"/>
  <ellipse cx="20" cy="21" rx="8" ry="9" fill="#f7f2ea"/><circle cx="16.8" cy="19.5" r="1.1" fill="#222"/><circle cx="23.2" cy="19.5" r="1.1" fill="#222"/><circle cx="20" cy="24" r="1.3" fill="#d98a92"/>
  <path d="M17 26 q3 2 6 0" stroke="#7a5a50" stroke-width=".6" fill="none"/>
  <path d="M12 30 C12 28 28 28 28 30 L29 42 H11Z" fill="#f2ece2"/><path d="M13 31 q7 5 14 0" fill="none" stroke="#f0d27a" stroke-width="1.6" stroke-dasharray=".1 2" stroke-linecap="round"/>
  <path d="M10.5 42 H29.5 L33 58 H7Z" fill="#d9822b"/>${spots}<rect x="10" y="40.5" width="20" height="2.4" fill="#2a1a10"/>
  <path d="M30 56 C36 58 38 63 34 64" stroke="#d9b7b0" stroke-width="1.1" fill="none"/>
  <rect x="2" y="31" width="11" height="10" rx="1" fill="#c79a3a"/><rect x="2" y="31" width="11" height="10" rx="1" fill="url(#glit)"/>
  <path d="M7.5 31 V41 M2 36 H13" stroke="#f6dc9a" stroke-width="1"/><path d="M7.5 31 c-3 -4 -5 -1 0 0 c3 -4 5 -1 0 0" fill="none" stroke="#f6dc9a" stroke-width="1"/>
  <defs><pattern id="glit" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".5" fill="#fff6c8" opacity=".9"/><circle cx="2.4" cy="2.2" r=".4" fill="#8a6420"/></pattern></defs>
  <ellipse cx="12" cy="36" rx="2" ry="2.4" fill="#f7f2ea"/><ellipse cx="29" cy="35" rx="2" ry="2.4" fill="#f7f2ea"/></svg>`; },
 ginger(){ return `<svg viewBox="0 0 40 58">${thread(6)}<g fill="#b56a2c"><circle cx="20" cy="13" r="7.5"/><path d="M13 21 H27 L35 27 C37 29 35 32 33 31 L27 28 L28 38 L33 50 C34 53 30 55 29 52 L20 42 L11 52 C10 55 6 53 7 50 L12 38 L13 28 L7 31 C5 32 3 29 5 27Z"/></g>
  <g fill="none" stroke="#fbf5e8" stroke-width="1" stroke-linecap="round"><path d="M16 16.5 q4 3 8 0"/><path d="M30 27 l2 2 M8 29 l2 -2 M29 48 l2 2 M9 50 l2 -2" stroke-dasharray="1 1.4"/></g>
  <circle cx="17.3" cy="11.5" r="1.1" fill="#fbf5e8"/><circle cx="22.7" cy="11.5" r="1.1" fill="#fbf5e8"/><circle cx="20" cy="27" r="1.5" fill="#c8102e"/><circle cx="20" cy="32" r="1.5" fill="#1f8a4c"/><circle cx="20" cy="37" r="1.5" fill="#c8102e"/>
  <path d="M15 22 l5 2 5 -2 -1 3 1 3 -5 -2 -5 2 1 -3z" fill="#1f8a4c"/></svg>`; },
 angel(c){ const robe=c==='gold'?['#fff2c8','#e3b75b']:c==='pink'?['#ffe6ea','#e8b4bd']:['#ffffff','#e4dccb']; const g=U(); return `<svg viewBox="0 0 40 62"><defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="${robe[1]}"/><stop offset=".45" stop-color="${robe[0]}"/><stop offset="1" stop-color="${robe[1]}"/></linearGradient></defs>
  ${thread(5)}<ellipse cx="20" cy="6.5" rx="5.5" ry="1.8" fill="none" stroke="#f6dc9a" stroke-width="1.3"/>
  <path d="M18 22 C8 14 2 18 3 28 C4 36 10 40 16 36Z M22 22 C32 14 38 18 37 28 C36 36 30 40 24 36Z" fill="#f6e7bf" stroke="#c9a24f" stroke-width=".6"/>
  <path d="M6 24 q5 2 10 6 M5 29 q5 2 10 5 M34 24 q-5 2 -10 6 M35 29 q-5 2 -10 5" stroke="#c9a24f" stroke-width=".5" fill="none"/>
  <path d="M20 18 C14 18 13 26 12 34 L8 58 H32 L28 34 C27 26 26 18 20 18Z" fill="url(#${g})"/>
  <path d="M8 58 H32" stroke="#e3b75b" stroke-width="1.6"/><path d="M14 30 l12 0" stroke="#e3b75b" stroke-width="1"/>
  <path d="M16 16 C14 8 26 8 24 16 C25 20 23 22 20 22 C17 22 15 20 16 16Z" fill="#8a5a2b"/><circle cx="20" cy="15.5" r="4.6" fill="#f3d6bd"/>
  <path d="M18 14.8 q1 .8 1.6 0 M20.6 14.8 q1 .8 1.6 0" stroke="#5a3a22" stroke-width=".5" fill="none"/>
  <path d="M17 30 C18 26 22 26 23 30 L21 33 L19 33Z" fill="${robe[0]}" stroke="${robe[1]}" stroke-width=".5"/></svg>`; },
 pinecone(){ let s=''; for(let r=0;r<6;r++) for(let k=0;k<4-Math.floor(r/3);k++){ const y=16+r*5.4, x=11+k*6+(r%2)*3-(r>3?(r-3)*1.5:0); s+=`<path d="M${x} ${y} q3 6 6 0 q-3 -2 -6 0z" fill="#7a4a24" stroke="#4a2a12" stroke-width=".5"/><path d="M${x+1} ${y+1.6} q2 3.2 4 0" stroke="#f6dc9a" stroke-width=".9" fill="none"/>`; }
  return `<svg viewBox="0 0 40 58">${thread(10)}<path d="M20 10 C30 14 31 34 20 52 C9 34 10 14 20 10Z" fill="#5a3418"/>${s}
  <path d="M14 10 c-4 -5 -7 0 6 0 c-4 -5 -7 0 0 0 M26 10 c4 -5 7 0 -6 0" stroke="#a3142a" stroke-width="2" fill="none"/><circle cx="20" cy="10" r="2" fill="#a3142a"/></svg>`; },
 icicle(){ const g=U(); return `<svg viewBox="0 0 40 66"><defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="#9fb8d6"/><stop offset=".45" stop-color="#ffffff"/><stop offset="1" stop-color="#b6cbe3"/></linearGradient></defs>
  ${thread(6)}<rect x="17" y="5.5" width="6" height="4" rx="1" fill="#c9d0da"/><path d="M14 10 H26 L21 64 H19Z" fill="url(#${g})" opacity=".92"/>
  <path d="M14.5 14 L25 18 M15.2 22 L24.2 26 M16 30 L23.4 34 M16.8 38 L22.6 42 M17.6 46 L21.8 50 M18.4 54 L21 57" stroke="#fff" stroke-width=".8" opacity=".85"/></svg>`; },
 bird(){ return `<svg viewBox="0 0 44 40"><path d="M8 28 C4 20 10 10 20 10 C24 4 32 4 34 10 L40 12 L34 15 C34 24 28 30 18 30 L4 34Z" fill="#c8102e"/>
  <path d="M14 18 C18 26 26 26 30 20 C26 22 20 22 14 18Z" fill="#8f0a1f"/><path d="M27 8 l-3 -5 l5 3z" fill="#c8102e"/><circle cx="30" cy="10.5" r="1.3" fill="#111"/><path d="M27 12 q4 3 7 0 l-3 4z" fill="#2a0a0a" opacity=".7"/>
  <path d="M34 10 L40 12 L34 14Z" fill="#e3b75b"/><path d="M8 34 C14 38 24 38 30 34" stroke="#d8b25e" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`; },
 stocking(c){ const b=C[c][1]; return `<svg viewBox="0 0 40 58">${thread(6)}<path d="M13 15 H29 V36 C29 42 26 46 20 50 L10 55 C5 57 2 52 6 49 L13 43Z" fill="${b}"/>
  <rect x="11" y="9" width="20" height="8" rx="3" fill="#fbf5e8"/><circle cx="14" cy="13" r="1" fill="#e9e0cc"/><circle cx="22" cy="12" r="1" fill="#e9e0cc"/><circle cx="27" cy="14" r="1" fill="#e9e0cc"/>
  <path d="M6 49 C2 52 5 57 10 55 L14 53 C11 52 9 50 9 47Z" fill="#fbf5e8"/><path d="M29 36 C29 42 26 46 20 50 L23 47 C26 44 27 41 27 38Z" fill="#fbf5e8" opacity=".9"/>
  <path d="M18 24 l3 -3 3 3 -3 3z M22 30 l3 -3 3 3 -3 3z M16 32 l3 -3 3 3 -3 3z" fill="#fbf5e8" opacity=".55"/></svg>`; },
 snowflake(){ let a=''; for(let i=0;i<6;i++){ a+=`<g transform="rotate(${i*60} 20 30)"><line x1="20" y1="30" x2="20" y2="13"/><line x1="20" y1="18" x2="16" y2="14"/><line x1="20" y1="18" x2="24" y2="14"/><line x1="20" y1="23" x2="17" y2="20"/><line x1="20" y1="23" x2="23" y2="20"/></g>`; }
  return `<svg viewBox="0 0 40 58">${thread(13)}<g stroke="#eef3fa" stroke-width="1.8" stroke-linecap="round">${a}</g><g stroke="#9fb2c9" stroke-width=".5" opacity=".7">${a}</g><circle cx="20" cy="30" r="2.6" fill="#fff"/></svg>`; },
 crystaldeer(){ return `<svg viewBox="0 0 40 90.1" overflow="visible"><image href="${IMG.crystaldeer}" x="-1.87" width="40" height="90.1"/><g class="glint"><path d="M22 52 l1 -4 1 4 4 1 -4 1 -1 4 -1 -4 -4 -1z" fill="#fff"/></g></svg>`; },
 horseshoe(){ return `<svg viewBox="0 0 40 51" overflow="visible"><path d="M20 0 L32 8.3 M20 0 L8.6 9.4" stroke="#f6dc9a" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".95"/><circle cx="8.6" cy="9.9" r=".95" fill="none" stroke="#f6dc9a" stroke-width=".55"/><image href="${IMG.horseshoe}" x="0" y="8" width="40" height="42.56"/><g class="glint"><path d="M12.5 33 l.9 -3.4 .9 3.4 3.4 .9 -3.4 .9 -.9 3.4 -.9 -3.4 -3.4 -.9z" fill="#fff"/></g></svg>`; },
 cottage(){ return `<svg viewBox="0 0 40 70.00" overflow="visible"><image href="${IMG.cottage}" x="-1.04" y="0" width="40" height="70.00"/><circle class="halo" cx="25.6" cy="42.00" r="4.6" fill="#ffd98a" opacity=".35"/><g class="glint"><path d="M13 25.20 l.8 -3 .8 3 3 .8 -3 .8 -.8 3 -.8 -3 -3 -.8z" fill="#fff"/></g></svg>`; },
 gingertown(){ return `<svg viewBox="0 0 40 54.2" overflow="visible"><image href="${IMG.gingertown}" x="0.6" width="40" height="54.2"/></svg>`; },
 globe(){ const g=U(); return `<svg viewBox="0 0 46 53.5"><defs><radialGradient id="${g}"><stop offset="0" stop-color="#fff6d8" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd98a" stop-opacity=".5"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs>
  <image href="${IMG.globe}" width="46" height="53.5"/><circle class="halo" cx="23.2" cy="18.2" r="7.5" fill="url(#${g})"/></svg>`; },
 jay(){ return `<svg viewBox="0 0 46 31.8" overflow="visible"><image href="${IMG.jay}" width="46" height="31.8"/></svg>`; },
 goat(){ return `<svg viewBox="0 0 44 62" overflow="visible"><path d="M22 0 L26.3 9.6" stroke="#f6dc9a" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".95"/><circle cx="26.3" cy="10" r=".95" fill="none" stroke="#f6dc9a" stroke-width=".55"/><image href="${IMG.goat}" x="3" y="9.5" width="38" height="51.7"/></svg>`; },
};

/* ---------- floor pieces (anchor bottom-centre) ---------- */
const FLOOR={
 dog(){ return `<svg viewBox="0 0 100 92"><ellipse cx="50" cy="89" rx="34" ry="3.5" fill="#000" opacity=".35"/>
  <g class="wag" style="transform-origin:72px 70px"><path d="M72 72 C84 68 92 56 90 44 C89 40 86 42 86 46 C86 56 80 62 70 66Z" fill="#c98a3c"/><path d="M88 46 C87 44 89 42 90 44" stroke="#e8b46a" stroke-width="2" fill="none"/></g>
  <path d="M30 88 C26 70 30 52 44 46 C56 42 70 48 74 62 C78 74 76 84 72 88Z" fill="#d79a48"/>
  <path d="M40 88 C40 78 44 70 48 66 C46 76 48 84 52 88Z" fill="#f3d39a"/>
  <ellipse cx="38" cy="86" rx="8" ry="4" fill="#e3aa5a"/><ellipse cx="60" cy="86" rx="8" ry="4" fill="#e3aa5a"/>
  <path d="M28 42 C26 26 36 16 50 16 C64 16 72 26 70 42 C68 54 58 58 49 58 C40 58 30 54 28 42Z" fill="#dfa452"/>
  <path d="M30 26 C20 24 16 38 22 48 C26 52 30 48 30 40Z M68 26 C78 24 82 38 76 48 C72 52 68 48 68 40Z" fill="#b5762e"/>
  <ellipse cx="49" cy="44" rx="13" ry="10" fill="#f3d39a"/><ellipse cx="49" cy="37" rx="5" ry="3.6" fill="#2a1a12"/><ellipse cx="47.5" cy="36" rx="1.6" ry="1" fill="#fff" opacity=".6"/>
  <path d="M41 44 C44 49 54 49 57 44" stroke="#2a1a12" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path class="tongue" d="M46 46 C46 54 52 56 53 47Z" fill="#e8617a"/>
  <path d="M38 30 q3 -4 6 0 M54 30 q3 -4 6 0" stroke="#2a1a12" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M33 56 C40 61 58 61 66 56 L66 61 C58 66 40 66 33 61Z" fill="#a3142a"/><circle cx="49.5" cy="65" r="3.2" fill="#e3b75b"/><circle cx="49.5" cy="66" r=".9" fill="#7a4f14"/></svg>`; },
 logdeer(){ return `<svg viewBox="0 0 80 124"><ellipse cx="40" cy="121" rx="26" ry="3" fill="#000" opacity=".35"/>
  <g stroke="#6b4a2e" stroke-width="4.2" stroke-linecap="round"><line x1="22" y1="80" x2="16" y2="119"/><line x1="30" y1="80" x2="33" y2="119"/><line x1="54" y1="78" x2="52" y2="119"/><line x1="60" y1="78" x2="66" y2="119"/></g>
  <g stroke="#8a6a4a" stroke-width="1.2" opacity=".6"><line x1="22" y1="86" x2="18" y2="112"/><line x1="54" y1="86" x2="53" y2="112"/></g>
  <path d="M18 66 H64 C70 66 70 84 64 84 H18 C12 84 12 66 18 66Z" fill="#7b5a3a"/><ellipse cx="65" cy="75" rx="5" ry="9" fill="#e5c79a" stroke="#a5835a"/><ellipse cx="65" cy="75" rx="2.5" ry="5" fill="none" stroke="#b8956a" stroke-width=".7"/>
  <path d="M20 70 H58 M22 79 H56" stroke="#5a3e24" stroke-width=".8" opacity=".6"/><path d="M20 66 C30 63 44 63 60 66" stroke="#fff" stroke-width="2" opacity=".55" fill="none"/>
  <path d="M18 70 L24 40 H34 L32 70Z" fill="#7b5a3a"/>
  <path d="M14 26 H36 C40 26 40 42 36 42 H14 C10 42 10 26 14 26Z" fill="#7b5a3a"/><ellipse cx="13" cy="34" rx="5.5" ry="8" fill="#e5c79a" stroke="#a5835a"/>
  <circle cx="10" cy="35" r="4" fill="#c8102e"/><circle cx="8.8" cy="33.8" r="1.2" fill="#fff" opacity=".7"/>
  <circle cx="23" cy="30" r="3.6" fill="#fff"/><circle cx="30" cy="30" r="3.6" fill="#fff"/><circle cx="23.6" cy="30.6" r="1.8" fill="#111"/><circle cx="29.4" cy="30.6" r="1.8" fill="#111"/>
  <path d="M34 26 C40 20 46 22 44 28 C42 30 38 30 34 28Z" fill="#e5c79a" stroke="#a5835a" stroke-width=".7"/>
  <g stroke="#6b4a2e" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M24 26 C20 14 16 8 10 2 M18 14 L10 12 M16 9 L18 2"/><path d="M32 26 C36 14 42 8 50 4 M40 13 L46 16 M44 9 L44 2"/></g>
  <path d="M20 46 C14 42 10 48 16 52 L24 48 L30 54 C34 50 32 44 26 46 Z M24 48 L18 66 M25 48 L32 64" fill="#c8102e" stroke="#a3142a" stroke-width="2.2" stroke-linejoin="round"/></svg>`; },
 lightdeer(){ const body='M24 58 C34 48 58 44 76 47 C80 40 83 33 86 27 L84 20 L89 24 L97 25 C100 26 101 29 98 31 L92 32 C90 40 89 47 88 54 C94 56 101 57 108 55 L109 59 C100 63 92 63 85 61 C80 65 72 67 64 66 C56 70 46 74 34 80 L14 90 L12 86 L28 74 C22 72 20 66 22 60 L10 56 L12 53 Z M64 66 L50 82 L36 94 L34 91 L46 80 L56 66Z';
  const pts=[]; for(let i=0;i<34;i++){ const t=i/34; pts.push(t); }
  return `<svg viewBox="0 0 120 120" class="glow"><line x1="58" y1="66" x2="58" y2="118" stroke="#b8913c" stroke-width="2"/>
  <path d="${body}" fill="rgba(255,238,190,.5)" stroke="#f6dc9a" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="${body}" fill="none" stroke="#fff8e0" stroke-width="2.4" stroke-dasharray=".1 5.2" stroke-linecap="round" class="twinkle2"/>
  <g fill="none" stroke="#f6dc9a" stroke-width="1.8" stroke-linecap="round"><path d="M86 22 C82 14 76 9 68 6 M80 13 L76 4 M74 9 L66 10"/><path d="M89 22 C92 13 98 8 106 6 M96 12 L98 3 M101 8 L110 10"/></g>
  <path d="M80 44 C74 40 70 46 76 50 L82 47 L86 54 C91 50 88 43 84 45Z" fill="#c8102e" stroke="#a3142a" stroke-width="1.2"/></svg>`; },
 velvetdeer(){ const g=U(); return `<svg viewBox="0 0 90 140"><defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="#5e0a18"/><stop offset=".45" stop-color="#a3142a"/><stop offset="1" stop-color="#6a0b1b"/></linearGradient></defs>
  <ellipse cx="44" cy="137" rx="32" ry="3" fill="#000" opacity=".4"/>
  <g fill="url(#${g})"><path d="M22 86 L18 134 H24 L30 92Z M30 88 L32 134 H38 L38 92Z M58 86 L62 134 H68 L66 90Z M66 84 L76 132 H82 L74 86Z"/>
  <path d="M20 70 C24 62 44 60 62 62 C72 62 78 70 76 80 C74 90 66 94 56 92 L30 92 C22 92 16 82 20 70Z"/><path d="M76 72 C80 70 84 74 82 78 L78 80Z"/>
  <path d="M22 72 C18 60 18 46 22 36 L32 38 C30 50 32 60 36 66Z"/><path d="M18 40 C16 30 18 26 24 24 C30 24 34 28 34 34 L32 40 C26 42 20 42 18 40Z"/><path d="M14 34 L19 28 L22 38Z"/>
  <path d="M28 25 L34 18 L35 24 L30 28Z"/></g>
  <circle cx="26.5" cy="31" r="1.2" fill="#2a0408"/>
  <g stroke="#a3142a" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M24 24 C22 14 24 8 30 2 M24 15 L16 10 M26 10 L22 3 M28 6 L34 4"/><path d="M28 24 C32 16 38 12 46 10 M34 16 L38 8 M40 12 L46 4 M42 11 L50 12"/></g>
  <path d="M30 40 C40 44 44 56 42 70" stroke="#fff" stroke-width="1.4" opacity=".15" fill="none"/></svg>`; },
 feltdeer(){ return `<svg viewBox="0 0 80 126"><ellipse cx="40" cy="123" rx="26" ry="3" fill="#000" opacity=".35"/>
  <g fill="#b08850"><path d="M22 76 L18 120 H24 L28 82Z M30 78 L32 120 H37 L36 82Z M54 76 L56 120 H61 L60 80Z M60 74 L66 120 H71 L66 76Z"/>
  <path d="M18 64 C22 56 44 54 60 56 C70 56 72 66 70 74 C68 82 60 84 52 82 L30 82 C20 82 14 74 18 64Z"/><path d="M22 66 C20 56 20 46 24 38 L34 40 C32 50 32 58 34 62Z"/>
  <path d="M20 42 C18 32 20 28 26 26 C32 26 36 30 36 36 L34 42 C28 44 22 44 20 42Z"/><path d="M14 36 L22 32 L22 40Z"/></g>
  <g fill="#fff" opacity=".18">${Array.from({length:40},(_,i)=>`<circle cx="${18+(i*37)%52}" cy="${30+(i*23)%54}" r=".6"/>`).join('')}</g>
  <circle cx="28" cy="34" r="1.4" fill="#1a0e06"/><circle cx="15" cy="36" r="1.6" fill="#2a1a10"/>
  <g stroke="#9a7444" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M26 27 C24 18 26 12 32 8 M27 18 L20 14"/><path d="M31 27 C36 20 42 18 48 18 M40 18 L42 11"/></g>
  <path d="M22 28 C24 16 34 10 44 14 C46 20 40 22 36 24Z" fill="#c8102e"/><path d="M22 28 C28 24 34 23 38 25" stroke="#fbf5e8" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="45" cy="13" r="3.2" fill="#fbf5e8"/>
  <path d="M22 46 C26 50 34 50 36 44 L36 48 C32 54 26 54 22 50Z" fill="#c8102e"/><path d="M33 49 L36 74 L40 73 L36 48Z" fill="#c8102e"/>
  <path d="M50 58 C56 52 64 56 62 62 C58 64 52 64 50 58Z" fill="#7a3a2a"/><path d="M52 58 C56 54 60 56 60 60" stroke="#c8102e" stroke-width="2" fill="none"/></svg>`; },
 snowman(){ return `<svg viewBox="0 0 100 128"><ellipse cx="50" cy="125" rx="34" ry="3.5" fill="#000" opacity=".3"/>
  <circle cx="50" cy="96" r="30" fill="#f8fbff"/><circle cx="50" cy="56" r="22" fill="#f8fbff"/><path d="M28 98 A30 30 0 0 0 76 116" stroke="#cdd9e8" stroke-width="5" fill="none" opacity=".6"/>
  <path d="M44 70 C30 56 22 44 16 34 M56 70 C70 56 78 44 84 34" stroke="#f8fbff" stroke-width="9" stroke-linecap="round"/>
  <circle cx="15" cy="31" r="6" fill="#c8102e"/><circle cx="85" cy="31" r="6" fill="#c8102e"/><path d="M14 41 L18 37 M86 41 L82 37" stroke="#2e8a5a" stroke-width="5"/>
  <path d="M10 40 V6 A7 7 0 0 1 24 6 V10" fill="none" stroke="#fff" stroke-width="5.2" stroke-linecap="round"/><path d="M10 40 V6 A7 7 0 0 1 24 6 V10" fill="none" stroke="#c8102e" stroke-width="5.2" stroke-dasharray="2.6 2.6"/>
  <rect x="31" y="31" width="38" height="5" rx="2" fill="#1a1a22"/><rect x="36" y="6" width="28" height="27" rx="2" fill="#1a1a22"/><rect x="36" y="26" width="28" height="4" fill="#c8102e"/>
  <path d="M36 8 C40 3 46 9 50 5 C54 9 60 3 64 8 V11 H36Z" fill="#fff"/>
  <circle cx="43" cy="52" r="2.2" fill="#1a1a22"/><circle cx="57" cy="52" r="2.2" fill="#1a1a22"/><circle cx="38" cy="59" r="3" fill="#f2a4b4" opacity=".7"/><circle cx="62" cy="59" r="3" fill="#f2a4b4" opacity=".7"/>
  <path d="M50 55 l4 3 -4 1.4z" fill="#e6862e"/><path d="M43 63 q7 5 14 0" stroke="#1a1a22" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path d="M32 70 C40 76 60 76 68 70 L70 76 C60 82 40 82 30 76Z" fill="#c8102e"/><path d="M30 76 C40 80 46 80 46 80" stroke="#2e8a5a" stroke-width="3" fill="none"/>
  <path d="M60 76 L64 96 L70 95 L66 76Z" fill="#c8102e"/><path d="M61 82 L67 81 M62 88 L68 87" stroke="#2e8a5a" stroke-width="2.2"/>
  <circle cx="50" cy="88" r="3.3" fill="#1a1a22"/><circle cx="50" cy="100" r="3.3" fill="#1a1a22"/><circle cx="50" cy="112" r="3.3" fill="#1a1a22"/>
  <g fill="#dfe9f5" opacity=".9"><path d="M34 100 l2 -4 2 4 -2 4z"/><path d="M64 106 l2 -4 2 4 -2 4z"/></g></svg>`; },
 dolls(){ return `<svg viewBox="0 0 100 109.4" style="overflow:visible"><image href="${IMG.dolls}" width="100" height="109.4" style="filter:drop-shadow(0 0 1.6px #d6f3dc) drop-shadow(0 0 5px rgba(168,226,186,.85)) drop-shadow(0 0 11px rgba(150,215,175,.45))"/></svg>`; },
 penguin(){ return `<svg viewBox="0 0 54 70"><ellipse cx="27" cy="68" rx="18" ry="2.4" fill="#000" opacity=".3"/>
  <path d="M10 64 C4 44 10 22 27 22 C44 22 50 44 44 64Z" fill="#1d2230"/><path d="M15 62 C12 46 18 32 27 32 C36 32 42 46 39 62Z" fill="#fbf7ef"/>
  <path d="M10 42 C4 46 2 54 6 56 C8 52 10 48 13 46Z M44 40 C52 36 54 30 52 28 C48 30 44 34 41 38Z" fill="#1d2230"/>
  <circle cx="22" cy="30" r="2.2" fill="#fff"/><circle cx="32" cy="30" r="2.2" fill="#fff"/><circle cx="22.4" cy="30.4" r="1.2" fill="#111"/><circle cx="31.6" cy="30.4" r="1.2" fill="#111"/>
  <path d="M24 34 L30 34 L27 38Z" fill="#f2a33a"/><circle cx="18" cy="35" r="2" fill="#f2a4b4" opacity=".7"/><circle cx="36" cy="35" r="2" fill="#f2a4b4" opacity=".7"/>
  <path d="M12 26 C14 10 40 10 42 26Z" fill="#c8102e"/><rect x="10" y="22" width="34" height="6" rx="3" fill="#fbf5e8"/><circle cx="27" cy="8" r="4" fill="#fbf5e8"/>
  <path d="M14 40 C20 44 34 44 40 40 L40 45 C34 49 20 49 14 45Z" fill="#c8102e"/><path d="M33 45 L36 58 L40 56 L37 45Z" fill="#c8102e"/>
  <path d="M16 64 C14 66 22 67 24 65Z M30 65 C32 67 40 66 38 64Z" fill="#f2a33a"/></svg>`; },
 gingerhouse(){ return `<svg viewBox="0 0 110 104"><ellipse cx="55" cy="101" rx="46" ry="3" fill="#000" opacity=".35"/>
  <rect x="72" y="6" width="12" height="20" fill="#a8622c"/><rect x="70" y="4" width="16" height="5" rx="2" fill="#fbf5e8"/>
  <path d="M14 46 L55 12 L96 46 V98 H14Z" fill="#c17a3a"/>
  <path d="M6 52 L55 8 L104 52" fill="none" stroke="#fbf5e8" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
  <path d="M10 54 C13 60 16 54 19 60 C22 54 25 60 28 54 M82 54 C85 60 88 54 91 60 C94 54 97 60 100 54" stroke="#fbf5e8" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M30 34 q4 4 8 0 q4 4 8 0 M64 34 q4 4 8 0 q4 4 8 0" stroke="#fbf5e8" stroke-width="1.6" fill="none"/>
  <g class="win"><path d="M44 30 a11 11 0 0 1 22 0 V44 H44Z" fill="#ffd77a"/><path d="M22 62 a8 8 0 0 1 16 0 V78 H22Z M72 62 a8 8 0 0 1 16 0 V78 H72Z" fill="#ffd77a"/></g>
  <g stroke="#fbf5e8" stroke-width="1.6" fill="none"><path d="M55 20 V44 M44 34 H66 M30 54 V78 M22 68 H38 M80 54 V78 M72 68 H88"/><path d="M44 30 a11 11 0 0 1 22 0 V44 H44Z M22 62 a8 8 0 0 1 16 0 V78 H22Z M72 62 a8 8 0 0 1 16 0 V78 H72Z"/></g>
  <path d="M46 98 V70 a9 9 0 0 1 18 0 V98Z" fill="#fbf5e8"/><circle cx="55" cy="76" r="5" fill="none" stroke="#2e8a5a" stroke-width="3"/><circle cx="55" cy="71" r="1.4" fill="#c8102e"/>
  <g stroke-width="4" stroke-dasharray="3 3"><line x1="16" y1="50" x2="16" y2="96" stroke="#fbf5e8"/><line x1="94" y1="50" x2="94" y2="96" stroke="#fbf5e8"/><line x1="16" y1="53" x2="16" y2="96" stroke="#2e8a5a"/><line x1="94" y1="53" x2="94" y2="96" stroke="#2e8a5a"/></g>
  <path d="M10 98 C14 92 20 100 26 94 C32 100 38 92 44 98 M66 98 C72 92 78 100 84 94 C90 100 96 92 100 98" stroke="#fbf5e8" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <g fill="#fbf5e8"><circle cx="40" cy="88" r="1.2"/><circle cx="70" cy="88" r="1.2"/><circle cx="28" cy="86" r="1.2"/><circle cx="82" cy="86" r="1.2"/></g></svg>`; },
 lucia(){ const fig=(x,s,kind)=>{ const h=`<g transform="translate(${x} 0) scale(${s})" style="transform-origin:${x}px 90px">`;
   let top='';
   if(kind==='lucia') top=`<path d="M-9 22 H9" stroke="#2e8a5a" stroke-width="3"/>`+[-8,-4,0,4,8].map(c=>`<rect x="${c-1}" y="11" width="2" height="9" fill="#fffdf6"/><path class="flame" d="M${c} 5 c2 3 2 5 0 6 c-2 -1 -2 -3 0 -6z" fill="#ffd36b"/>`).join('');
   else if(kind==='star') top=`<path d="M-8 24 L0 2 L8 24Z" fill="#fbf5e8" stroke="#d8cdb6" stroke-width=".6"/><path d="M-3 16 l1 -2 1 2 -2 -1h2z M1 9 l1 -2 1 2 -2 -1h2z" fill="#e3b75b"/>`;
   const hand = kind==='star' ? `<line x1="10" y1="46" x2="16" y2="12" stroke="#c9a24f" stroke-width="1.4"/><path d="M16 4 l2 5 5 0 -4 3 2 5 -5 -3 -5 3 2 -5 -4 -3 5 0z" fill="#e3b75b"/>`
     : `<rect x="-2" y="40" width="4" height="12" fill="#fffdf6"/><path class="flame" d="M0 33 c2.5 3 2.5 5.5 0 7 c-2.5 -1.5 -2.5 -4 0 -7z" fill="#ffd36b"/><circle class="halo" cx="0" cy="37" r="7" fill="#ffe7a0" opacity=".35"/>`;
   return h+`<path d="M-11 90 C-11 60 -8 38 0 34 C8 38 11 60 11 90Z" fill="#fbf7ee"/><path d="M-11 90 C-11 60 -8 38 0 34 C2 36 -2 60 -2 90Z" fill="#e6ddca"/>
   ${kind==='lucia'?'<path d="M-9 60 H9" stroke="#c8102e" stroke-width="2.4"/>':''}<circle cx="0" cy="30" r="7" fill="#f3d6bd"/><path d="M-7 29 C-7 22 7 22 7 29 C5 26 -5 26 -7 29Z" fill="#e0b36a"/>${top}${hand}</g>`; };
  return `<svg viewBox="0 0 170 96"><ellipse cx="85" cy="93" rx="80" ry="3" fill="#000" opacity=".35"/>${fig(22,.85,'maid')}${fig(52,.92,'star')}${fig(85,1.05,'lucia')}${fig(118,.92,'maid')}${fig(148,.85,'star')}</svg>`; },
 tomte(){ return `<svg viewBox="0 0 56 80"><ellipse cx="28" cy="78" rx="20" ry="2.4" fill="#000" opacity=".3"/>
  <path d="M10 76 C8 58 14 46 28 46 C42 46 48 58 46 76Z" fill="#8a7d6a"/><path d="M12 76 C12 66 18 60 28 60 C38 60 44 66 44 76Z" fill="#6b5f50"/>
  <path d="M8 44 C10 20 20 4 40 2 C34 10 32 20 36 30 L46 44Z" fill="#c8102e"/><path d="M8 44 C10 20 20 4 40 2" stroke="#fff" stroke-width="1" opacity=".2" fill="none"/>
  <rect x="6" y="40" width="42" height="7" rx="3.5" fill="#fbf5e8"/><circle cx="40" cy="3" r="3.6" fill="#fbf5e8"/>
  <path d="M14 46 C14 64 22 70 28 72 C34 70 42 64 42 46Z" fill="#f3efe6"/><path d="M18 50 q3 10 4 16 M26 50 q1 10 2 18 M34 50 q-1 10 -4 16" stroke="#d9d2c2" stroke-width="1" fill="none"/>
  <ellipse cx="28" cy="48" rx="4" ry="3.4" fill="#e8a58c"/>
  <rect x="34" y="58" width="16" height="14" rx="1.5" fill="#2e8a5a"/><path d="M42 58 V72 M34 65 H50" stroke="#e3b75b" stroke-width="2"/><path d="M42 58 c-4 -5 -7 -1 0 0 c4 -5 7 -1 0 0" fill="none" stroke="#e3b75b" stroke-width="1.6"/></svg>`; },
 angels(){ const a=(x,s,robe)=>`<g transform="translate(${x} 0) scale(${s})" style="transform-origin:${x}px 96px">
   <path d="M-2 40 C-16 28 -26 34 -24 50 C-22 62 -12 66 -4 60Z M2 40 C16 28 26 34 24 50 C22 62 12 66 4 60Z" fill="#f4e6c2" stroke="#c9a24f" stroke-width=".7"/>
   <path d="M-20 42 q8 4 16 12 M-21 50 q8 3 16 9 M20 42 q-8 4 -16 12 M21 50 q-8 3 -16 9" stroke="#c9a24f" stroke-width=".6" fill="none"/>
   <path d="M0 36 C-10 36 -12 50 -13 62 L-18 96 H18 L13 62 C12 50 10 36 0 36Z" fill="${robe}"/><path d="M-18 96 H18" stroke="#e3b75b" stroke-width="2"/>
   <path d="M-6 52 C-2 48 2 48 6 52 L3 58 H-3Z" fill="#f3d6bd"/><path d="M-12 70 C-4 74 4 74 12 70" stroke="#e3b75b" stroke-width="1" fill="none" opacity=".8"/>
   <path d="M-6 30 C-8 18 8 18 6 30 C7 38 4 40 0 40 C-4 40 -7 38 -6 30Z" fill="#b0783a"/><circle cx="0" cy="30" r="6" fill="#f3d6bd"/><path d="M-6 28 C-6 20 6 20 6 28 C4 24 -4 24 -6 28Z" fill="#b0783a"/>
   <ellipse cx="0" cy="20" rx="6" ry="1.8" fill="none" stroke="#f6dc9a" stroke-width="1.2"/></g>`;
  return `<svg viewBox="0 0 120 100"><ellipse cx="60" cy="97" rx="54" ry="3" fill="#000" opacity=".3"/>${a(26,.82,'#f1e9da')}${a(94,.82,'#efd6d9')}${a(60,1,'#fbf6ea')}</svg>`; },
};

const SANTA_ICON=`<svg viewBox="0 0 40 58"><circle cx="20" cy="16" r="9" fill="#f3d6bd"/><path d="M10 14 C12 2 30 0 34 10 L38 16 L30 12 C26 8 16 8 12 14Z" fill="#c8102e"/><circle cx="38" cy="17" r="3" fill="#fff"/><rect x="9" y="12" width="22" height="4" rx="2" fill="#fff"/>
 <path d="M11 20 C12 32 28 32 29 20 C26 24 14 24 11 20Z" fill="#fff"/><path d="M8 56 C6 40 10 30 20 30 C30 30 34 40 32 56Z" fill="#c8102e"/><rect x="8" y="42" width="24" height="4" fill="#1a1a1a"/><rect x="18" y="41.5" width="5" height="5" fill="none" stroke="#e3b75b" stroke-width="1.2"/>
 <circle cx="16.5" cy="15" r="1" fill="#222"/><circle cx="23.5" cy="15" r="1" fill="#222"/></svg>`;

/* chain + effect icons (for the tray) */
function chainIcon(k){ const s=CHAINS[k]; let beads='';
  for(let i=0;i<9;i++){ const x=4+i*4, y=26+Math.sin(i/8*Math.PI)*12; beads+= s.type==='lights'
    ? `<circle cx="${x}" cy="${y+2}" r="2.2" fill="${s.cols[i%s.cols.length]}"/><circle cx="${x}" cy="${y+2}" r="4" fill="${s.cols[i%s.cols.length]}" opacity=".3"/>`
    : s.type==='tinsel' ? '' : `<circle cx="${x}" cy="${y}" r="${s.r>2?2.4:1.8}" fill="${s.cols[i%s.cols.length]}"/>`; }
  const path=`<path d="M4 26 Q20 50 36 26" fill="none" stroke="${s.type==='tinsel'?s.cols[0]:s.type==='lights'?'#2b3a2b':s.cols[0]}" stroke-width="${s.type==='tinsel'?6:.8}" ${s.type==='tinsel'?'stroke-dasharray="1 .6" stroke-linecap="round"':''}/>`;
  const fuzz=s.type==='tinsel'?`<path d="M4 26 Q20 50 36 26" fill="none" stroke="${s.cols[1]}" stroke-width="9" stroke-dasharray=".5 1.2" opacity=".8"/>`:'';
  return `<svg viewBox="0 0 40 58">${fuzz}${path}${beads}</svg>`; }
const FX_ICON={
 glitter:`<svg viewBox="0 0 40 58">${[[12,18,5],[28,26,7],[16,38,4],[26,46,3],[8,30,3],[32,12,3]].map(([x,y,r])=>`<path d="M${x} ${y-r*1.6} L${x+r*.35} ${y-r*.35} L${x+r*1.6} ${y} L${x+r*.35} ${y+r*.35} L${x} ${y+r*1.6} L${x-r*.35} ${y+r*.35} L${x-r*1.6} ${y} L${x-r*.35} ${y-r*.35}Z" fill="#fff6d6"/>`).join('')}</svg>`,
 starglow:`<svg viewBox="0 0 40 58"><g stroke="#f6dc9a" stroke-width="1.4" opacity=".8">${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<line x1="${20+Math.cos(a)*9}" y1="${26+Math.sin(a)*9}" x2="${20+Math.cos(a)*(i%2?14:19)}" y2="${26+Math.sin(a)*(i%2?14:19)}"/>`}).join('')}</g>
  <path d="M20 16 L23 23 L30 24 L25 29 L27 36 L20 32 L13 36 L15 29 L10 24 L17 23Z" fill="#f6dc9a"/></svg>`,
};

/* ---------- chains (garlands, light strings) ---------- */
const CHAINS={
 'lights-warm':  {name:'Fairy lights',   type:'lights', cols:['#fff1c4','#ffd77a','#ffe9a8'], r:2},
 'lights-colour':{name:'Coloured lights',type:'lights', cols:['#ff4d5e','#ffd23f','#3fd0ff','#4dff88','#ff7be0'], r:2},
 'lights-white': {name:'Cool white lights',type:'lights', cols:['#ffffff','#dff1ff','#bfe3ff'], r:2},
 'tinsel-gold':  {name:'Gold tinsel',    type:'tinsel', cols:['#e3b75b','#fff1c4','#9a6a1c'], r:3},
 'tinsel-silver':{name:'Silver tinsel',  type:'tinsel', cols:['#cfd6df','#ffffff','#7d8794'], r:3},
 'pearls':       {name:'Pearl garland',  type:'beads',  cols:['#fbf6ec'], r:2.2, shine:true},
 'beads-red':    {name:'Red bead garland',type:'beads', cols:['#c8102e','#e3b75b'], r:1.9, shine:true},
 'beads-gold':   {name:'Gold bead garland',type:'beads',cols:['#e3b75b'], r:1.9, shine:true},
};

/* ---------- living decorations: short films with a transparent background (colour on top, alpha below) ---------- */
const LIVE={ puppy:{n:'Labrador puppy',ar:212/320,w:15}, kitten:{n:'Kitten',ar:556/300,w:27}, bichon:{n:'Little white dog',ar:654/300,w:25},
  stove:{n:'Wood stove',ar:296/560,w:21}, snowglobe:{n:'Nativity snow globe',ar:264/322,w:13},
  /* Mrs Claus knitting in her rocking chair (25 Nov): about the size of the puppy; only a few places on the left (at = fixed places [x %, foot line %] in index.html) */
  mrs:{n:'Mrs Claus in her rocking chair',ar:280/388,w:32,at:[[12,100.5],[40,100.5]]},
  /* the skating bunny with the guitar (25 Nov): from Mathilda's video, 8 s loop, about the size of the dogs */
  bunny:{n:'Skating bunny with guitar',ar:400/540,w:17},
  /* the moose at the window (25 Nov): a WALL piece, it has one place only (slot 16 = the wall place on the right) */
  moose:{n:'Moose at the window',ar:432/484,w:19.55,at:[[83.73,49.33]]},   // 1 Dec: follows the larger window (was w:17 at 85,47)
  /* the two horses at the hay (26 Nov, Day 3): from Mathilda's video. They stand BEHIND the sideboard (z-index below it), the hay lies ON it. The film plays once (the chestnut walks away), then the pale horse stays and swishes her tail (loops from loopFrom, in seconds). at:'sideboard' + spot = [x %, foot line %] in the sideboard's own % */
  horses:{n:'Horses at the hay',ar:640/360,w:62,at:'sideboard',spot:[[38,12]],behind:true,loopFrom:6.9167,loopRate:.3,wallR:true,up:10} };   // 2 Dec: they come straight out of the right wall, 15 % higher

/* the more advanced decorations: one new one a day, from Day 1 on. They are shown first in the day's choices. */
const ADV=new Set(['hotair','lucia','globe','crystaldeer','gingertown','snowglobe','dolls','horseshoe','cottage','mrs','bunny','moose','flowers','elf','horses']);
/* floor pieces that may only stand in the front row, in front of the presents */
const FRONT_ONLY=new Set(['puppy','kitten','bichon','dolls']);
/* special on one day only: on 24 December Santa himself comes out, always offered (even if you already have him) */
const ADV_DAY={24:['santa']};

/* ---------- build the item list ---------- */
const NAMES={glass:'glass bubble',bauble:'bauble',bell:'bell',cane:'candy cane',star:'star',bow:'velvet bow',candle:'candle',stocking:'stocking',heart:'heart',angel:'angel'};
function item0(key){
  const [t,c]=key.split(':');
  /* the tree rug (Day 1, free): not placed, it just lies under the tree while it is on */
  /* 28 Nov: Santa's hot-air balloon – a delight that floats round the room (hotair.js); tap it in the tray to send it up, tap again to land it */
  if(t==='hotair') return {key,kind:'fx',name:'Santa in a hot-air balloon',fx:'hotair',adv:true,svg:()=>`<img src="room/deco/hotair-still.webp" alt="" draggable="false">`};
  if(t==='rug') return {key,kind:'fx',name:'Tree rug',fx:'rug',svg:()=>`<img src="room/rug.webp" alt="" draggable="false">`};
  /* flowers on the sideboard (Day 10): a floor piece with ONE place (slot 17, on the sideboard); it grows one step a day for 7 days (pictures room/fl/s1..s7) */
  if(t==='flowers') return {key,kind:'floor',name:'Flowers on the sideboard',adv:true,at:'sideboard',w:50,svg:()=>`<img src="room/fl/icon.webp" alt="" draggable="false">`,svgAt:n=>`<img src="room/fl/s${n}.webp" alt="" draggable="false">`};
  /* the cheeky little elf (26 Nov): animated floor decoration, Day 11 */
  if(t==='elf') return {key,kind:'floor',name:'Cheeky little elf',adv:true,svg:()=>`<img src="live/elf.webp" alt="" draggable="false">`,w:6};
  /* decorations added through config.js (SANTA_CONFIG.newDecorations): key 'x:<id>'. See CHANGE-GUIDE.md */
  if(t==='x'){ const D=(CFG.newDecorations||[]).find(q=>q.id===c); if(D){ const nmEn=(D.name&&D.name.en)||D.id;
    if(D.kind==='floor') return {key,kind:'floor',name:nmEn,names:D.name,adv:!!D.adv,front:!!D.front,free:!!D.free,ar:D.ar,svg:()=>`<img src="${D.src}" alt="" draggable="false">`,w:D.w||14};
    const ar=D.ar||1.36;   // picture height / width
    return {key,kind:'hang',name:nmEn,names:D.name,adv:!!D.adv,w:D.w||1.2,svg:()=>`<svg viewBox="0 0 44 ${(9.5+38*ar).toFixed(1)}" overflow="visible"><path d="M22 0 L26.3 9.6" stroke="#f6dc9a" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".95"/><circle cx="26.3" cy="10" r=".95" fill="none" stroke="#f6dc9a" stroke-width=".55"/><image href="${D.src}" x="3" y="9.5" width="38" height="${(38*ar).toFixed(1)}"/></svg>`}; } }
  if(t==='goat') return {key,kind:'floor',name:'Straw goat',adv:ADV.has(t),svg:()=>`<img src="${IMG.goat}" alt="" draggable="false">`,w:14};   // stands on the floor (was a hanging ornament)
  /* 2 Dec: the gingerbread town has no hanger any more – a free piece, placed anywhere in the room */
  if(t==='gingertown') return {key,kind:'floor',free:true,name:'Gingerbread town',adv:true,ar:197/200,w:10,svg:()=>`<img src="${IMG.gingertown}" alt="" draggable="false">`};
  if(HANG[t]){ const nm={strawstar:'Straw star',crystalsnowman:'Snowman with a red bird',lanternsnowman:'Nordic snowman with a lantern',frosttree:'Frosted Christmas tree',goldsanta:'Golden Nordic Santa',climbsanta:'Santa climbing the gold beads',mouse:'Mouse on golden cheese',ginger:'Gingerbread man',pinecone:'Pine cone',icicle:'Glass icicle',bird:'Little red bird',snowflake:'Snowflake',goat:'Straw goat',jay:'Jay',globe:'Winter scene in a glass ball',crystaldeer:'Crystal reindeer',gingertown:'Gingerbread town',horseshoe:'Gold horseshoe',cottage:'Glittering gingerbread cottage'}[t]
      || (c==='straw'&&t==='heart' ? 'Straw heart' : t==='candle' ? (c==='red'?'Red candle':'Real candle') : t==='angel' ? (c==='white'?'Angel':NAME[c]+' angel') : NAME[c]+' '+NAMES[t]);
    return {key,kind:'hang',name:nm,adv:ADV.has(t),svg:()=>HANG[t](c),w:({cottage:2,horseshoe:1.7,crystaldeer:.8,gingertown:1.75,globe:1.9,mouse:1.4,crystalsnowman:1.35,cane:.6,lanternsnowman:1.45,frosttree:1.55,goldsanta:1.6,climbsanta:1.5,candle:.92,angel:1.06,icicle:.9,bird:1.1,goat:1.25,jay:2.1,glass:1.05}[t]||1)}; }
  if(t==='chain') return {key,kind:'chain',name:CHAINS[c].name,chain:c,svg:()=>chainIcon(c)};
  if(t==='fx') return {key,kind:'fx',name:{glitter:'Glitter',starglow:'Star on top'}[c],fx:c,svg:()=>FX_ICON[c]};
  if(t==='santa') return {key,kind:'santa',name:'Walking Santa',svg:()=>SANTA_ICON};
  if(LIVE[t]){ const L=LIVE[t]; return {key,kind:t==='stove'?'stove':'floor',name:L.n,adv:ADV.has(t),front:FRONT_ONLY.has(t),live:'live/'+t+'.mp4',ar:L.ar,w:L.w,at:L.at,spot:L.spot,behind:L.behind,loopFrom:L.loopFrom,loopRate:L.loopRate,hay:L.hay,hayDy:L.hayDy,wallR:L.wallR,up:L.up,
      svg:()=>`<img src="live/${t}.webp" alt="" draggable="false">`}; }
  /* the Lucia procession (Day 13): a film that walks across the stage in front of the tree; goes straight on like Santa, no spot needed */
  if(t==='lucia') return {key,kind:'lucia',name:'Lucia procession',adv:true,live:'live/lucia.mp4',ar:1068/798,svg:()=>`<img src="live/lucia.webp" alt="" draggable="false">`};
  if(FLOOR[t]) return {key,kind:'floor',name:{dog:'Happy dog',logdeer:'Log reindeer',lightdeer:'Light reindeer',velvetdeer:'Big velvet reindeer',feltdeer:'Felt reindeer',snowman:'Snowman',penguin:'Penguin',gingerhouse:'Gingerbread house',lucia:'Lucia procession',tomte:'Tomte',angels:'Angel choir',snowglobe:'Nativity snow globe',dolls:'Angel nesting dolls'}[t],
      svg:()=>FLOOR[t](), w:{dog:17,logdeer:12,lightdeer:19,velvetdeer:16,feltdeer:13,snowman:17,penguin:9.5,gingerhouse:18,lucia:30,tomte:9.5,angels:20,snowglobe:13,dolls:10}[t], sbw:({dolls:24})[t], adv:ADV.has(t), front:FRONT_ONLY.has(t)};
  throw new Error('unknown '+key);
}

/* Five choices a day (a sixth where the day has an advanced decoration; new ones are added at the END of a day's list, so saved trees keep their pieces). Unique things (garlands, floor pieces, effects, Santa) are swapped
   for an ornament if you already have them. Recurring ornaments come back in new colours. */
const PLAN=[
 /* 1*/['bauble:gold','cane:red','chain:lights-warm','puppy','fx:glitter','globe','bunny'],   // 28 Nov: the rug is its own side menu now; the bunny (a delight, also on day 2) takes its place
 /* 2*/['x:redbow','x:goldstar','candle:red','goat','bauble:red','crystaldeer','bunny'],   // 28 Nov: a red candle instead of the gold tinsel
 /* 3*/['candle:white','crystalsnowman','gingertown','jay','horses'],   // 2 Dec 21:10: seven a day – the snowflake (back on day 8) and the clear glass bauble (day 25) gave way to the balloons and the balloon dog (config.js)   // 2 Dec: the white light garland gave way to the seafoam glass balloon dog (config.js x:balloondog)
   // 28 Nov: a frost snowflake instead of the pearl garland (pearls come on day 4)
 /* 4*/['mouse','santa','kitten','chain:lights-colour','snowglobe','hotair','chain:pearls'],   // 28 Nov: the pearl garland moved here from day 3   // 28 Nov: Santa's hot-air balloon (a delight)   // 2 Dec 21:10: seven a day – the gold star left (it comes on days 13, 21 and 24)
 /* 5*/['angel:white','heart:red','velvetdeer','chain:beads-red','dolls'],
 /* 6*/['ginger','glass:pink','fx:starglow','bell:gold','bichon','horseshoe','chain:tinsel-gold'],   // 28 Nov: the gold tinsel moved here from day 2
 /* 7*/['bird','dog','tomte','stocking:red','chain:tinsel-silver','cottage'],
 /* 8*/['goat','icicle','lightdeer','bow:gold','snowflake','mrs'],
 /* 9*/['glass:purple','cane:gold','feltdeer','stove','chain:beads-gold','moose'],
 /*10*/['candle:red','star:silver','snowman','bauble:green','angel:gold','flowers'],
 /*11*/['bauble:pink','ginger','bow:green','cane:blue','x:goldstar','elf'],
 /*12*/['angels','glass:teal','icicle','frosttree','mouse'],   // 27 Nov: the frosted tree instead of the pine cone
 /*13*/['lucia','candle:white','x:goldstar','angel:white','star:gold'],
 /*14*/['bell:red','stocking:green','lanternsnowman','bauble:gold','dog'],   // 27 Nov: the Nordic lantern snowman
 /*15*/['heart:red','cane:red','bird','bauble:red','logdeer'],
 /*16*/['goat','glass:orange','x:redbow','star:red','gingerhouse'],
 /*17*/['bauble:silver','angel:pink','candle:white','cane:green','velvetdeer'],
 /*18*/['mouse','bell:gold','pinecone','bauble:blue','penguin'],
 /*19*/['x:goldstar','ginger','glass:blue','bow:gold','goldsanta'],   // 27 Nov: the golden Santa on the tree instead of the drawn tomte (the tomte stays on day 7)
 /*20*/['bauble:green','heart:straw','crystalsnowman','cane:gold','snowman'],
 /*21*/['candle:red','star:gold','bird','stove','feltdeer'],
 /*22*/['angel:gold','stocking:red','glass:green','climbsanta','lightdeer'],   // 27 Nov: the climbing Santa instead of a plain gold bauble
 /*23*/['x:redbow','bell:silver','goat','cane:red','angels'],
 /*24*/['star:gold','angel:white','candle:white','bauble:red','santa'],
 /*25*/['angel:gold','glass:clear','bow:gold','star:silver','fx:starglow'],
];
const FALLBACK=['bauble:gold','bauble:red','cane:red','x:redbow','bell:gold','star:silver','bauble:silver','candle:white','cane:green','heart:red','bauble:blue','x:goldstar'];
const EXTRA=['glass:clear','bauble:teal','glass:pink','cane:blue','bow:green','star:red','bell:red','bauble:pink','heart:straw','candle:red','stocking:green','angel:pink','bauble:purple','cane:gold',
  'snowflake','icicle','pinecone','bird','ginger','mouse','x:goldstar','goat','crystalsnowman','angel:gold','bow:gold','glass:teal','bauble:silver','glass:purple','star:silver','bell:silver','cane:green','heart:red'];
/* "delights" = what the season pass unlocks from Day 4 (see SANTA_CONFIG.delightKinds): ✦ pieces, living pieces, walking Santa */
const DK=CFG.delightKinds||{adv:true,live:true,santa:true};
function item(key){ const it=item0(key); it.delight=!!((DK.adv&&it.adv)||(DK.live&&it.live)||(DK.santa&&it.kind==='santa')); return it; }
/* new decorations from config.js: appended at the END of their day's list, so trees that are already saved keep their pieces */
(CFG.newDecorations||[]).forEach(D=>{ if(!D||D.hide||!D.id||!D.src||!(D.day>=1&&D.day<=PLAN.length)) return; const k='x:'+D.id; if(!PLAN[D.day-1].includes(k)) PLAN[D.day-1].push(k); if(D.adv) ADV.add(k); });
window.DECO={ADV_DAY,LIVE,item,PLAN,FALLBACK,EXTRA,CHAINS,FLOOR,HANG};
})();
