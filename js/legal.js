/* Privacy and Terms pages: the same theme and language as the site (saved in acp-settings),
   one language shown at a time with the switch in the header. Without JavaScript both languages show. */
(function () {
  let s = {}; try { s = JSON.parse(localStorage.getItem('acp-settings') || '{}') || {}; } catch (e) {}
  const root = document.documentElement;
  if (s.theme === 'light' || s.theme === 'dark') root.dataset.theme = s.theme;
  const q = new URLSearchParams(location.search).get('lang');
  let lang = q === 'en' || q === 'hy' ? q : (s.lang === 'en' ? 'en' : 'hy');
  function apply() {
    root.lang = lang; root.dataset.legal = lang;
    const b = document.getElementById('legalLang');
    const mt = document.getElementById('mastTools'); if (mt) mt.setAttribute('aria-label', lang === 'hy' ? 'Կայք' : 'Site');
    if (b) { b.hidden = false; b.textContent = lang === 'hy' ? 'English' : 'Հայերեն'; b.lang = lang === 'hy' ? 'en' : 'hy'; }
    const h = document.querySelector(`article[data-l="${lang}"] h1`);
    if (h) document.title = h.textContent + ' · ACT Practise';
  }
  root.dataset.legal = lang;
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    document.getElementById('legalLang').addEventListener('click', () => {
      lang = lang === 'hy' ? 'en' : 'hy'; apply();
      try { localStorage.setItem('acp-settings', JSON.stringify(Object.assign({}, s, { lang }))); s.lang = lang; } catch (e) {}
      const u = new URL(location.href); u.searchParams.set('lang', lang); history.replaceState(null, '', u);
    });
  });
})();
