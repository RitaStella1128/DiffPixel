/* 言語の切り替え、最初の画面、手順、1pxずつの操作 */
(() => {
  'use strict';
  const root = document.documentElement;
  const meta = document.querySelector('meta[name=description]');
  const body = document.body.dataset;
  const setLang = (lang, keep) => {
    root.lang = lang;
    document.title = body[lang === 'ja' ? 'titleJa' : 'titleEn'];
    meta.content = body[lang === 'ja' ? 'descJa' : 'descEn'];
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    document.querySelectorAll('a[data-page]').forEach(a => { a.href = a.dataset.page + (lang === 'ja' ? '#ja' : '#en'); });
    if (keep) history.replaceState(null, '', '#' + lang);
  };
  setLang(root.lang, false);
  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
    const sections = () => [...document.querySelectorAll('main section')].filter(s => s.offsetParent !== null);
    const index = sections().findLastIndex(s => s.getBoundingClientRect().top <= 120);
    setLang(b.dataset.lang, true);
    if (index > 0) sections()[index]?.scrollIntoView({ block: 'start' });
  }));
  if (location.hash.length > 3) document.getElementById(location.hash.slice(1))?.scrollIntoView();

  document.querySelectorAll('.seg').forEach(seg => seg.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    document.getElementById(seg.dataset.for).dataset.v = b.value;
    seg.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  }));

  document.querySelectorAll('[role=tablist]').forEach(list => {
    const tabs = [...list.children];
    const pick = (tab, focus) => {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    };
    list.addEventListener('click', e => { const t = e.target.closest('button'); if (t) pick(t); });
    list.addEventListener('keydown', e => {
      const i = tabs.indexOf(document.activeElement), n = tabs.length;
      const to = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault(); pick(tabs[to], true);
    });
  });

  document.querySelectorAll('.nudge').forEach(box => {
    const frames = [...document.getElementById(box.dataset.for).children];
    const [left, right] = box.querySelectorAll('button'), out = box.querySelector('output');
    let x = -4;
    const move = d => {
      x = Math.max(-4, Math.min(0, x + d));
      frames.forEach((f, i) => f.classList.toggle('on', i === x + 4));
      out.textContent = 'X ' + String(x).replace('-', '−') + 'px';
      left.setAttribute('aria-disabled', String(x === -4)); right.setAttribute('aria-disabled', String(x === 0));
    };
    left.addEventListener('click', () => move(-1)); right.addEventListener('click', () => move(1));
    box.addEventListener('keydown', e => {
      const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return;
      e.preventDefault(); move(d);
    });
  });
})();
