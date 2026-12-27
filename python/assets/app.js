// Python Programming: menu, theme, copy buttons and Python highlighting.
// Plain JavaScript with no libraries, so the site also works offline.
(function () {
  var body = document.body;
  var menuBtn = document.querySelector('.menu-btn');
  var scrim = document.querySelector('.scrim');

  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    if (scrim) scrim.hidden = !open;
    if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (menuBtn) menuBtn.addEventListener('click', function () {
    setMenu(!body.classList.contains('menu-open'));
  });
  if (scrim) scrim.addEventListener('click', function () { setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  // light / dark mode, remembered between visits
  var themeBtn = document.querySelector('.theme-btn');
  function label() {
    if (themeBtn) themeBtn.textContent = document.documentElement.classList.contains('dark') ? 'Light' : 'Dark';
  }
  label();
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var dark = document.documentElement.classList.toggle('dark');
    label();
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
  });

  // keep the current page visible in the menu
  var current = document.querySelector('.chapters a[aria-current="page"]');
  if (current && current.scrollIntoView) current.scrollIntoView({ block: 'center' });

  // copy buttons
  document.querySelectorAll('figure.code .copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.parentNode.querySelector('pre').innerText;
      var done = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy'; }, 1500); };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done);
      } else {                       // older browsers and file:// pages
        var ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  });

  // small Python highlighter: comments, strings, keywords, built-ins, numbers
  var KW = ('False None True and as assert async await break class continue def del elif else except ' +
            'finally for from global if import in is lambda nonlocal not or pass raise return try while ' +
            'with yield match case self').split(' ');
  var BI = ('print input len range int float str bool list dict set tuple type isinstance sum min max ' +
            'abs round sorted reversed enumerate zip map filter open super any all iter next divmod ' +
            'pow ord chr repr id help dir').split(' ');
  var kwSet = {}; KW.forEach(function (k) { kwSet[k] = true; });
  var biSet = {}; BI.forEach(function (k) { biSet[k] = true; });
  var TOKEN = /(#[^\n]*)|((?:[rRbBfF]{1,2})?(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|\b([A-Za-z_]\w*)\b|\b(\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?j?)\b/g;
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  document.querySelectorAll('figure.code.python pre code').forEach(function (code) {
    var src = code.textContent, out = '', last = 0, m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(src)) !== null) {
      out += esc(src.slice(last, m.index));
      if (m[1]) out += '<span class="tok-com">' + esc(m[1]) + '</span>';
      else if (m[2]) out += '<span class="tok-str">' + esc(m[2]) + '</span>';
      else if (m[3]) out += kwSet[m[3]] ? '<span class="tok-kw">' + m[3] + '</span>'
                          : biSet[m[3]] ? '<span class="tok-bi">' + m[3] + '</span>' : m[3];
      else out += '<span class="tok-num">' + m[4] + '</span>';
      last = TOKEN.lastIndex;
    }
    code.innerHTML = out + esc(src.slice(last));
  });
})();

// Inline formulas flow with the text. Only a formula too wide for the screen (a long
// equation on a phone) gets a horizontal scroll box, so ordinary formulas never show
// scroll arrows next to them.
(function () {
  function fit() {
    document.querySelectorAll('math:not([display="block"])').forEach(function (m) {
      m.classList.remove('wide');
      var box = m.closest('td, th, li, p, main') || document.body;
      if (m.getBoundingClientRect().width > box.clientWidth) m.classList.add('wide');
    });
  }
  fit();
  var t;
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(fit, 150); });
})();
