// 9 Dec: a share button in the control panel, next to the remote (Mathilda): Facebook, X, LinkedIn, TikTok, Instagram,
// WhatsApp, SMS and e-mail. TikTok and Instagram have no web link for sharing, so for them the link is copied and the
// app (or site) opens, to paste it in. On a phone the phone's own share sheet comes first ("More…").
import * as I18n from './i18n.js';
const T = s => (I18n.t ? I18n.t(s) : s);
const URL_ = () => (/thesantatree\.com$/.test(location.hostname) ? location.origin + location.pathname : 'https://thesantatree.com/');
const TEXT = 'The Santa Tree Manor · walk through a Christmas manor in the snow';
const ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3"/><path d="M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
const CSS = `
#shareBtn{display:inline-flex;align-items:center;justify-content:center;gap:6px}
#sharePop{position:fixed;z-index:30;right:16px;bottom:calc(var(--nav-h,96px) + 22px + env(safe-area-inset-bottom));width:min(320px,calc(100vw - 32px));background:rgba(9,13,24,.96);border:1px solid rgba(227,183,91,.5);border-radius:16px;padding:14px;color:#f3e7d8;font:14px system-ui,sans-serif;box-shadow:0 12px 34px rgba(0,0,0,.5)}
#sharePop[hidden]{display:none}
#sharePop h2{margin:0 0 10px;font:600 15px Georgia,serif;color:#f6dc9a;display:flex;justify-content:space-between;align-items:center}
#sharePop h2 button{background:none;border:0;color:#f6dc9a;font-size:22px;cursor:pointer;line-height:1}
#sharePop .sg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
#sharePop .sg a,#sharePop .sg button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 2px;border-radius:12px;border:1px solid rgba(227,183,91,.25);background:rgba(255,255,255,.04);color:#f3e7d8;text-decoration:none;font:12px system-ui,sans-serif;cursor:pointer}
#sharePop .sg a:hover,#sharePop .sg button:hover{background:rgba(227,183,91,.14)}
#sharePop .sg b{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;color:#fff;font:700 15px system-ui,sans-serif}
#sharePop .sl{display:flex;gap:6px;margin-top:10px}
#sharePop .sl input{flex:1;min-width:0;border-radius:10px;border:1px solid rgba(227,183,91,.35);background:rgba(0,0,0,.3);color:#f3e7d8;padding:7px 9px;font:12px system-ui,sans-serif}
#sharePop .sl button{border-radius:10px;border:1px solid rgba(227,183,91,.5);background:rgba(227,183,91,.15);color:#f6dc9a;padding:0 10px;cursor:pointer}
#sharePop .note{min-height:16px;margin-top:8px;font-size:12px;color:#f6dc9a}`;
const NETS = [
  ['Facebook', '#1877f2', 'f', u => 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(u)],
  ['X', '#000', '𝕏', u => 'https://x.com/intent/post?url=' + encodeURIComponent(u) + '&text=' + encodeURIComponent(TEXT)],
  ['LinkedIn', '#0a66c2', 'in', u => 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(u)],
  ['WhatsApp', '#25d366', '✆', u => 'https://wa.me/?text=' + encodeURIComponent(TEXT + ' ' + u)],
  ['TikTok', '#111', '♪', null, 'https://www.tiktok.com/'],
  ['Instagram', 'linear-gradient(45deg,#f09433,#dc2743,#bc1888)', '◎', null, 'https://www.instagram.com/'],
  ['SMS', '#34c759', '✉', u => 'sms:?&body=' + encodeURIComponent(TEXT + ' ' + u)],
  ['E-mail', '#8a6d3b', '@', u => 'mailto:?subject=' + encodeURIComponent('The Santa Tree Manor') + '&body=' + encodeURIComponent(TEXT + '\n' + u)]
];
let pop = null, btn = null;
async function copy(u) { try { await navigator.clipboard.writeText(u); return true; } catch (e) { const i = pop.querySelector('.sl input'); i.select(); try { return document.execCommand('copy'); } catch (e2) { return false; } } }
export function setup() {
  const nav = document.querySelector('nav.panel'); if (!nav || document.getElementById('shareBtn')) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  btn = document.createElement('button'); btn.id = 'shareBtn'; btn.type = 'button'; btn.title = T('Share'); btn.setAttribute('aria-label', T('Share')); btn.setAttribute('aria-expanded', 'false'); btn.innerHTML = ICON;
  const rb = document.getElementById('remoteBtn'); if (rb && rb.parentNode === nav) rb.after(btn); else nav.insertBefore(btn, nav.querySelector('#jump'));
  pop = document.createElement('section'); pop.id = 'sharePop'; pop.hidden = true; pop.setAttribute('aria-label', T('Share'));
  const u = URL_();
  pop.innerHTML = `<h2>${T('Share')} <button type="button" aria-label="Close">×</button></h2><div class="sg">${NETS.map(([n, c, g, f, site], i) =>
    f ? `<a href="${f(u)}" target="_blank" rel="noopener" data-n="${i}"><b style="background:${c}">${g}</b>${n}</a>` : `<button type="button" data-copy="${site}"><b style="background:${c}">${g}</b>${n}</button>`).join('')}</div>
    <div class="sl"><input readonly value="${u}" aria-label="Link"><button type="button" class="cp">${T('Copy')}</button></div><div class="note" aria-live="polite"></div>`;
  document.body.appendChild(pop);
  const note = pop.querySelector('.note'), close = () => { pop.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  pop.querySelector('h2 button').onclick = close;
  pop.querySelector('.cp').onclick = async () => { note.textContent = (await copy(u)) ? 'The link is copied' : 'Select the link and copy it'; };
  pop.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => { const ok = await copy(u); note.textContent = ok ? `Link copied · paste it in your ${b.textContent.trim()} post, story or bio` : 'Copy the link below first'; setTimeout(() => window.open(b.dataset.copy, '_blank', 'noopener'), 700); });
  btn.addEventListener('click', async e => {
    e.stopPropagation();
    if (!pop.hidden) { close(); return; }
    pop.hidden = false; btn.setAttribute('aria-expanded', 'true'); note.textContent = '';
  });
  if (navigator.share && matchMedia('(pointer:coarse)').matches) {   // on phones: the phone's own share sheet as well
    const more = document.createElement('button'); more.type = 'button'; more.innerHTML = '<b style="background:#5a5a66">⋯</b>' + T('More');
    more.onclick = () => navigator.share({ title: 'The Santa Tree Manor', text: TEXT, url: u }).catch(() => {}); pop.querySelector('.sg').appendChild(more);
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) close(); });
  pop.addEventListener('pointerdown', e => e.stopPropagation());
}
