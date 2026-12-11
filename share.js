/* X-47: Unbound: the Share button of the site pages (tools/site/share.js in the game repo; the studio's share.js from the
   Dan's Depot site with this game's colours and typefaces, logic unchanged). Owner, Dec 7: a Share button in every web demo and site.
   One tap opens the device's own share sheet (navigator.share). Where there is none (most desktops) the same button copies the link and shows a small
   "Link copied" note; if copying fails too, the link is shown in a box to copy by hand. Never a browser alert; a cancelled share is not an error.
   It shares the site's root address with ?utm_source=share_<where>&utm_medium=share, so the landing page's preview picture shows in Messages.
   Settings (window.SITE, config.js): GAME_SLUG, SITE_HOST, GAME_NAME, APPSTORE_URL (picks the wording), SHARE_TEXT_PRE, SHARE_TEXT_LIVE.
   Events through DemoStack when it is there: share_clicked {from}, share_done {how: native|copy}. Buttons: any element with data-share="<where>" (bind()), or button(where). */
(function (w) {
  'use strict';
  var D = document, C = {}, note = null, timer = 0;
  var ICON = '<svg class="cs-shico" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false"><path d="M4 9v8h12V9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="miter"/><path d="M10 2v10M6 6l4-4 4 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg>';
  function cfg() { return w.SITE || {}; }
  function track(n, p) { try { if (w.DemoStack) w.DemoStack.track(n, p || {}); } catch (e) {} }
  function link(from) { var c = cfg(); return 'https://' + (c.SITE_HOST || ((c.GAME_SLUG || 'game') + '.thecullenstudios.com')) + '/?utm_source=share_' + encodeURIComponent(from) + '&utm_medium=share'; }
  function words() { var c = cfg(); return { title: c.GAME_NAME || 'Game', text: (c.APPSTORE_URL ? c.SHARE_TEXT_LIVE : c.SHARE_TEXT_PRE) || '' }; }
  function ensureStyle() {
    if (D.getElementById('cs-share-style')) return;
    var s = D.createElement('style'); s.id = 'cs-share-style';
    s.textContent = '.cs-shico{flex:none;vertical-align:-3px;margin-right:8px;shape-rendering:geometricPrecision}'
      + '.cs-snote{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:99999;max-width:min(92vw,440px);box-sizing:border-box;'
      + 'background:#1b1e21;color:#f1efe7;border:2px solid #39c9f3;border-radius:8px;box-shadow:0 10px 40px rgba(0,0,0,.6);'
      + 'padding:12px 18px;font:600 16px/1.35 "Open Sans",system-ui,sans-serif;text-align:center}'
      + '.cs-snote b{font-family:"Oxanium","Open Sans",system-ui,sans-serif;font-weight:700;text-transform:uppercase;letter-spacing:.12em;color:#39c9f3;font-size:15px}'
      + '.cs-snote input{display:block;width:100%;margin:10px 0;min-height:44px;padding:8px 10px;box-sizing:border-box;font:400 16px/1.2 ui-monospace,Menlo,monospace;color:#25292c;background:#f1efe7;border:2px solid #7e888d;border-radius:6px;-webkit-user-select:text;user-select:text}'
      + '.cs-snote button{min-height:44px;padding:8px 20px;font:700 14px "Oxanium","Open Sans",system-ui,sans-serif;text-transform:uppercase;letter-spacing:.12em;color:#25292c;background:#39c9f3;border:0;border-radius:6px;cursor:pointer}';
    D.head.appendChild(s);
  }
  function hide() { clearTimeout(timer); if (note && note.parentNode) note.parentNode.removeChild(note); note = null; }
  function show(html, ms, box) {
    ensureStyle(); hide();
    note = D.createElement('div'); note.className = 'cs-snote'; note.setAttribute('role', 'status'); note.innerHTML = html;
    D.body.appendChild(note);
    if (ms) timer = setTimeout(hide, ms);
    return note;
  }
  function manual(url) {   // copying failed too: the link in a box to copy by hand
    var n = show('<b>Copy this link</b><input type="text" readonly aria-label="Link to share"><button type="button">Done</button>', 0);
    var i = n.querySelector('input'); i.value = url; n.querySelector('button').addEventListener('click', hide);
    try { i.focus(); i.select(); i.scrollLeft = 0; } catch (e) {}
  }
  function copy(url) {
    function ok() { show('<b>Link copied</b>', 2600); track('share_done', { how: 'copy' }); }
    try { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(url).then(ok, function () { manual(url); }); } catch (e) {}
    manual(url); return Promise.resolve();
  }
  function share(from) {
    track('share_clicked', { from: from });
    var u = link(from), x = words(), d = { title: x.title, text: x.text, url: u };
    try {
      if (navigator.share) return navigator.share(d).then(function () { track('share_done', { how: 'native' }); }, function (e) { if (e && e.name === 'AbortError') return; return copy(u); });
    } catch (e) {}
    return copy(u);
  }
  function button(from, cls, label) { var b = D.createElement('button'); b.type = 'button'; b.className = cls || ''; b.setAttribute('data-share', from); b.innerHTML = ICON + '<span>' + (label || 'Share') + '</span>'; return b; }
  function bind() { D.addEventListener('click', function (e) { var t = e.target && e.target.closest ? e.target.closest('[data-share]') : null; if (t) { e.preventDefault(); share(t.getAttribute('data-share')); } }); }
  w.CSShare = { share: share, button: button, bind: bind, icon: ICON, link: link, words: words, hide: hide };
})(window);
