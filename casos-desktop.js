(function(){
  var wrap = document.querySelector('.wrap');
  if (!wrap) return;

  function makeBtn(dir, label, path) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'desk-nav desk-' + dir;
    b.setAttribute('aria-label', label);
    b.innerHTML = '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="' + path + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    b.addEventListener('click', function () {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: dir === 'prev' ? 'ArrowLeft' : 'ArrowRight' }));
    });
    return b;
  }

  var lang = 'en';
  try {
    var saved = localStorage.getItem('pith-lang');
    if (saved === 'pt' || saved === 'en' || saved === 'es') lang = saved;
  } catch (e) {}

  var L = {
    en: { prev: 'Previous screen', next: 'Next screen', hint: '<kbd>←</kbd> <kbd>→</kbd> navigate · <kbd>Esc</kbd> back' },
    pt: { prev: 'Tela anterior', next: 'Próxima tela', hint: '<kbd>←</kbd> <kbd>→</kbd> navegar · <kbd>Esc</kbd> voltar' },
    es: { prev: 'Pantalla anterior', next: 'Siguiente pantalla', hint: '<kbd>←</kbd> <kbd>→</kbd> navegar · <kbd>Esc</kbd> volver' }
  }[lang];

  var prev = makeBtn('prev', L.prev, 'M12.5 5l-5 5 5 5');
  var next = makeBtn('next', L.next, 'M7.5 5l5 5-5 5');
  wrap.parentNode.insertBefore(prev, wrap);
  wrap.parentNode.insertBefore(next, wrap.nextSibling);

  var hint = document.createElement('p');
  hint.className = 'desk-hint';
  hint.innerHTML = L.hint;
  document.body.appendChild(hint);

  function sync() {
    prev.disabled = wrap.classList.contains('first');
    next.disabled = wrap.classList.contains('last');
  }
  sync();
  new MutationObserver(sync).observe(wrap, { attributes: true, attributeFilter: ['class'] });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var close = document.querySelector('.x');
      if (close && close.getAttribute('href')) location.href = close.getAttribute('href');
    } else if (e.key === ' ' && !e.target.closest('button,a,input,textarea')) {
      e.preventDefault();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    }
  });
})();
