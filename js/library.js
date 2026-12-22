// The whole Bible in one place, three ways: the books, to go somewhere; what has been read; and what is left. Above them,
// one box that takes a reference, any words, or the name of something to do.
// app: { here() -> { code, chapter, verse } or null, go(code, chapter, verse) }
(function (root) {
  'use strict';
  const B = root.Bible, Progress = root.Progress;
  const $ = (id) => document.getElementById(id);
  const MOST = 40; // verses listed for a search
  let app = null, searchTimer = 0;
  let tab = 'books', shown = null; // shown: the book whose chapters are listed, if one is

  function h(tag, props, ...children) {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...children.filter(Boolean));
    return el;
  }
  // back on the page, the keys are for reading, not for the button that opened this
  const close = () => { $('picker').close(); document.activeElement.blur(); };
  const go = (code, chapter, verse) => { close(); app.go(code, chapter, verse); };
  const escape = (word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const plain = (text) => text.replace(/[¶[\]]/g, '').trim();

  const TABS = { books: [books, '← All books'], read: [progress, '← Read'], unread: [unread, '← Unread'] };
  function open(which) {
    tab = which;
    shown = null;
    show(TABS[tab][0]());
  }
  function show(content, tabs = true) {
    $('picker-tabs').hidden = !tabs;
    for (const b of $('picker-tabs').children) b.setAttribute('aria-pressed', String(b.dataset.tab === tab));
    const body = $('picker-body'), from = document.activeElement;
    const pressed = $('picker').open && (from === document.body || body.contains(from));
    body.replaceChildren(...content);
    body.scrollTop = 0;
    // the button just pressed is gone: the arrows carry on from what replaced it
    const next = pressed && (body.querySelector('.current') || body.querySelector('button:not(#picker-back)'));
    if (next) next.focus({ focusVisible: true });
  }

  const square = (times) => { const s = h('i'); if (times) s.dataset.times = Math.min(times, 3); return s; };
  // What the colours mean. The more often a chapter has been read the deeper it is, so a second time through spreads
  // over the first; until something has been read twice there is only read and not read.
  function key(most) {
    const item = (times, text) => h('span', {}, square(times), text);
    return h('p', { className: 'map-key', ariaHidden: 'true' }, item(0, 'Not read'), ...(most < 2 ? [item(1, 'Read')] : [item(1, 'Once'), item(2, 'Twice')]), most > 2 && item(3, '3 or more'));
  }
  const sum = (read, all) => h('p', { className: 'read-sum', textContent: `${read.toLocaleString()} of ${all.toLocaleString()} chapters read` });

  const TESTAMENTS = [['Old Testament', 0, 39], ['New Testament', 39, 66]];
  const pick = (b) => (b.verses.length === 1 ? go(b.code, 1) : show(chapters(b)));
  const isHere = (b) => { const here = app.here(); return !!here && here.code === b.code; };

  // Only names, all on one screen: the quick way to a chapter.
  function books() {
    return TESTAMENTS.flatMap(([title, from, to]) => [h('h3', { textContent: title }), h('div', { className: 'book-grid' }, ...B.books.slice(from, to).map((b) => h('button', { textContent: b.name, className: isHere(b) ? 'current' : '', onclick: () => pick(b) })))]);
  }

  // A begun book's unread chapters. A long book shows the next few, so it doesn't bury the books after it.
  function remaining(b, left) {
    const grid = h('div', { className: 'chapter-grid' }), button = (c) => h('button', { textContent: c, ariaLabel: `${b.name} ${c}, not read`, onclick: () => go(b.code, c) });
    const few = left.length > 30 ? left.slice(0, 24) : left;
    const all = few !== left && h('button', { className: 'ghost show-all', textContent: `Show all ${left.length}`, onclick() { grid.replaceChildren(...left.map(button)); grid.children[few.length].focus(); all.remove(); } });
    grid.append(...few.map(button));
    return h('section', { className: 'left' }, h('h4', {}, b.name, h('small', { textContent: `${left.length} left` })), grid, all);
  }

  // Only what is left: chapter by chapter in the books already begun, then the books not begun. Finished books are gone.
  function unread() {
    const left = B.books.map((b) => [b, b.verses.map((_, i) => i + 1).filter((c) => !Progress.isRead(b.code, c))]).filter(([, c]) => c.length);
    const begun = left.filter(([b, c]) => c.length < b.verses.length), fresh = left.filter(([b, c]) => c.length === b.verses.length), n = left.reduce((sum, [, c]) => sum + c.length, 0);
    if (!n) return [h('p', { className: 'read-sum', textContent: 'You’ve read the whole Bible.' })];
    return [h('p', { className: 'read-sum', textContent: `${n.toLocaleString()} chapter${n === 1 ? '' : 's'} left to read` }),
      ...(begun.length ? [h('h3', { textContent: 'Books you’ve started' }), ...begun.map(([b, c]) => remaining(b, c))] : []),
      ...(fresh.length ? [h('h3', { textContent: 'Not started' }), h('div', { className: 'book-grid' }, ...fresh.map(([b]) => h('button', { ariaLabel: `${b.name}, not started`, onclick: () => pick(b) }, h('span', { textContent: b.name }), h('small', { textContent: b.verses.length }))))] : [])];
  }

  // Everything at a glance: a square for every chapter.
  function progress() {
    const { read, all } = Progress.total();
    let most = 0;
    const button = (b) => {
      const times = b.verses.map((_, i) => Progress.times(b.code, i + 1)), n = times.filter(Boolean).length, whole = n === times.length;
      most = Math.max(most, ...times);
      return h('button', { className: `map-book${isHere(b) ? ' current' : ''}`, ariaLabel: `${b.name}, ${whole ? 'read' : n ? `${n} of ${times.length} chapters read` : 'not read'}`, onclick: () => pick(b) },
        h('span', { className: 'map-name' }, h('span', { textContent: b.name }), n > 0 && h('small', { textContent: whole ? '✓' : `${n}/${times.length}` })), h('span', { className: 'map-squares' }, ...times.map(square)));
    };
    const parts = TESTAMENTS.flatMap(([title, from, to]) => [h('h3', { textContent: title }), h('div', { className: 'map' }, ...B.books.slice(from, to).map(button))]);
    return [h('div', { className: 'map-head' }, sum(read, all), key(most)), ...parts];
  }

  function chapters(b) {
    shown = b;
    const here = app.here();
    const grid = h('div', { className: 'chapter-grid' }, ...b.verses.map((_, i) => {
      const times = Progress.times(b.code, i + 1), current = here && here.code === b.code && here.chapter === i + 1;
      const btn = h('button', { textContent: i + 1, className: `${current ? 'current' : ''}${times ? ' read' : ''}`, ariaLabel: `Chapter ${i + 1}, ${Progress.timesInWords(times)}`, onclick: () => go(b.code, i + 1) });
      if (times) { btn.dataset.times = Math.min(times, 3); btn.dataset.mark = times > 1 ? `${times}×` : '✓'; }
      return btn;
    }));
    return [h('div', { className: 'chapters-head' }, h('button', { className: 'ghost', id: 'picker-back', textContent: TABS[tab][1], onclick: () => open(tab) }), h('h2', { textContent: b.name })),
      h('div', { className: 'map-head' }, sum(Progress.chaptersRead(b), b.verses.length), key(Math.max(...b.verses.map((_, n) => Progress.times(b.code, n + 1))))), grid];
  }

  // ------------------------------------------------------------ search
  // What can be done from here, by any words in its name. The reader's keys for them are shown beside.
  function doing(words) {
    return app.actions().filter((a) => words.every((w) => `${a.label} ${a.also || ''}`.toLowerCase().split(' ').some((part) => part.startsWith(w))))
      .map((a) => h('button', { className: 'found act', onclick: () => { close(); a.run(); } }, h('span', { textContent: a.label }), a.key && h('kbd', { textContent: a.key.toUpperCase() })));
  }
  const start = () => (shown ? show(chapters(shown)) : open(tab));

  async function search(q) {
    if (q === '?') { show([h('h3', { textContent: 'Actions' }), ...doing([])], false); return; }
    $('picker-tabs').hidden = true;
    const words = q.toLowerCase().split(/\s+/).filter(Boolean), body = $('picker-body'), out = [], 
      // in a book, a number is enough: "8", or "8:28"
      book = shown || (app.here() && B.book(app.here().code)), place = B.findPassage(/^\d+(\s*[:.].*)?$/.test(q) && book ? `${book.name} ${q}` : q);
    if (place) {
      const [first] = place, whole = place.length > 1 ? B.book(first.code).name : B.rangeLabel(first);
      out.push(h('button', { className: 'found go', onclick: () => go(first.code, first.chapter, first.from > 1 ? first.from : 0) }, h('small', { textContent: 'Go to' }), h('strong', { textContent: whole })));
    }
    const todo = doing(words);
    if (todo.length) out.push(h('h3', { textContent: 'Actions' }), ...todo);
    const verses = h('div', { id: 'found-verses' });
    body.replaceChildren(...out, verses);
    body.scrollTop = 0;
    if (q.length < 3 || /\d/.test(q)) { if (!out.length) verses.append(h('p', { className: 'quiet', textContent: 'Keep typing: a passage like “Mark 4:35”, any words, or something to do.' })); return; }
    if (B.books.some((b) => !B.text[b.code])) verses.append(h('p', { className: 'quiet', textContent: 'Searching…' }));
    await Promise.all(B.books.map((b) => B.load(b.code)));
    if ($('find').value.trim() !== q) return; // typed on while the text was loading
    // each word from its start ("still" finds "stilled" but "be" doesn't find "number"); the exact phrase comes first
    const bare = (t) => t.toLowerCase().replace(/[^a-z0-9’' ]/g, '').replace(/\s+/g, ' '), phrase = bare(q);
    const tests = words.map((w) => new RegExp(`\\b${escape(w)}`, 'i')), exact = [], found = [];
    for (const b of B.books) B.text[b.code].forEach((chapter, c) => chapter.forEach((raw, v) => {
      const text = plain(raw);
      if (tests.every((re) => re.test(text))) (words.length > 1 && bare(text).includes(phrase) ? exact : found).push([b, c + 1, v + 1, text]);
    }));
    const count = exact.length + found.length;
    verses.replaceChildren(h('h3', { textContent: count > MOST ? `Verses (first ${MOST} of ${count.toLocaleString()})` : `Verses (${count})` }),
      ...[...exact, ...found].slice(0, MOST).map(([b, c, v, text]) => h('button', { className: 'found', onclick: () => go(b.code, c, v) }, h('small', { textContent: `${b.name} ${c}:${v}` }), h('span', {}, ...marked(text, words)))));
    if (!count) verses.replaceChildren(h('p', { className: 'quiet', textContent: out.length ? 'No verses with those words.' : 'Nothing found. Try fewer words, or King James spelling.' }));
  }
  // The text with the searched words marked.
  function marked(text, words) {
    const re = new RegExp(`(\\b(?:${words.map(escape).join('|')}))`, 'gi');
    return text.split(re).map((part, i) => (i % 2 ? h('mark', { textContent: part }) : part));
  }

  root.Library = {
    start(reader) {
      app = reader;
      $('find').oninput = () => { clearTimeout(searchTimer); const q = $('find').value.trim(); if (!q) start(); else searchTimer = setTimeout(() => search(q), 180); };
      $('find-form').onsubmit = (e) => { e.preventDefault(); const first = $('picker-body').querySelector('.found'); if ($('find').value.trim() && first) first.click(); };
      $('picker-tabs').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (b) open(b.dataset.tab); };
      $('all-actions').onclick = () => { $('find').value = '?'; search('?'); };
      // on the document, since a click on a bare part of the box leaves the focus outside it
      document.addEventListener('keydown', (e) => {
        if (!$('picker').open || e.metaKey || e.ctrlKey || e.altKey) return;
        const find = $('find'), typing = e.target === find;
        if (e.key === 'Escape') { e.preventDefault(); close(); return; } // a search field would only clear itself
        if (root.Keys.move($('picker'), e)) return;
        if (e.key === 'Backspace' && !find.value && shown) { e.preventDefault(); open(tab); find.focus(); }
        else if (!typing && (e.key === 'Backspace' || (e.key.length === 1 && e.key !== ' '))) find.focus(); // typing goes to the box from anywhere
      }, true);
      $('picker-close').onclick = () => $('picker').close();
      $('picker').addEventListener('click', (e) => { if (e.target === $('picker')) $('picker').close(); });
    },
    // On a tab, if one is asked for; else on the book being read, or the books. query: what to have typed already.
    open({ query = '', on } = {}) {
      const here = app.here(), book = here && B.book(here.code);
      $('find').value = query;
      open(on || 'books');
      if (!on && book && book.verses.length > 1) show(chapters(book));
      if (query) search(query);
      $('picker').showModal();
      if (matchMedia('(hover: hover)').matches) $('find').focus(); // on a phone the keyboard would hide the books
    },
  };
})(window);
