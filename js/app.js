// The reader: shows a chapter, keeps the diorama on the verse being read, and handles notes.
(function () {
  'use strict';
  const B = window.Bible, D = window.Diorama, Notes = window.Notes;
  const $ = (id) => document.getElementById(id);
  const PLACE_KEY = 'illumined.place';
  const scenes = new Map(D.scenes.map((s) => [s.id, s]));

  const state = { code: 'GEN', chapter: 1, verse: 1, seg: null, def: null, verseEls: [] };

  // ------------------------------------------------------------ the diorama
  const canvas = $('scene'), ctx = canvas.getContext('2d');
  const img = ctx.createImageData(D.W, D.H);
  const stage = new D.Stage();
  const now = () => performance.now() / 1000;

  function fitCanvas() {
    const frame = $('frame');
    const full = document.fullscreenElement === frame;
    const dpr = window.devicePixelRatio || 1;
    // measure the scene column (sized by the page layout), never the frame or its wrapper, which this
    // function sizes itself; and leave everything alone while the column is hidden
    const column = $('stage').clientWidth;
    if (!full && !column) return;
    const availW = (full ? innerWidth : column) * dpr, availH = (full ? innerHeight : Infinity) * dpr;
    const fit = Math.min(availW / D.W, availH / D.H);
    // whole-number scaling keeps art pixels perfectly even; use it when it barely shrinks the scene
    const k = Math.floor(fit);
    const w = ((k >= 1 && (full || k / fit > 0.9) ? k : fit) * D.W) / dpr;
    // the frame hugs the canvas, so no dark edges show around the scene
    frame.style.width = full ? '' : `${w}px`;
    frame.parentElement.style.width = full ? '' : `${w}px`; // the caption is as wide as the picture
    frame.style.minHeight = full ? '' : `${(w * D.H) / D.W}px`;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${(w * D.H) / D.W}px`;
  }
  new ResizeObserver(fitCanvas).observe($('stage'));
  addEventListener('resize', fitCanvas);
  document.addEventListener('fullscreenchange', fitCanvas);

  function loop() {
    if (stage.def && state.def) {
      stage.render(now(), img.data);
      ctx.putImageData(img, 0, 0);
    }
    requestAnimationFrame(loop);
  }

  // ------------------------------------------------------------ text
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // KJV marks words the translators supplied in [brackets]; printed Bibles set them in italics.
  const verseHtml = (s) => esc(s.replace(/¶\s*/g, '')).replace(/\[([^\]]+)\]/g, '<i>$1</i>');

  async function openChapter(code, chapter, verse) {
    const book = B.book(code);
    chapter = Math.max(1, Math.min(book.verses.length, chapter));
    const text = await B.load(code);
    closeTools(); // the tools live inside the text that is about to be replaced
    Object.assign(state, { code, chapter, verse: verse || 1 });
    localStorage.setItem(PLACE_KEY, JSON.stringify({ code, chapter }));
    history.replaceState(null, '', `#${code}.${chapter}${verse ? '.' + verse : ''}`);

    $('book-name').textContent = book.name;
    $('running-chapter').textContent = book.verses.length > 1 ? `Chapter ${chapter}` : '';
    $('chapter-num').textContent = book.verses.length > 1 ? `${book.name} ${chapter}` : book.name;
    $('passage-label').textContent = book.verses.length > 1 ? `${book.name} ${chapter}` : book.name;
    document.title = `${book.name} ${chapter} · Illumined`;

    // one verse per paragraph, as printed KJVs set it; a ¶ starts a new section with more space
    $('text').innerHTML = text[chapter - 1]
      // the first verse opens with a large initial letter instead of its number
      .map((t, i) => `<p class="v${i > 0 && t.startsWith('¶') ? ' para' : ''}${i === 0 ? ' first' : ''}" data-v="${i + 1}" tabindex="0">${i === 0 ? '' : `<span class="vn">${i + 1}</span>`}${verseHtml(t)}<button class="v-add" tabindex="-1" aria-label="Highlight or note verse ${i + 1}" title="Highlight or add a note"><svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true"><path d="M5 1v8M1 5h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button></p>`)
      .join('');
    state.verseEls = [...$('text').querySelectorAll('.v')];
    paintNotes();

    const prev = neighbour(-1), next = neighbour(1);
    $('prev').hidden = !prev; $('next').hidden = !next;
    if (prev) $('prev-label').textContent = chapterName(prev);
    if (next) $('next-label').textContent = chapterName(next);

    // show or hide the scene for where we're landing first: it decides where the reading line is
    const landing = B.segmentAt(code, chapter, verse || 1);
    state.def = (landing && scenes.get(landing.scene)) || null;
    document.body.classList.toggle('no-scene', !state.def);
    if (state.def) fitCanvas();
    centerVerse(verse || 1, false);
    syncScene(true);
  }

  function chapterName([code, ch]) {
    const b = B.book(code);
    return b.verses.length > 1 ? `${b.name} ${ch}` : b.name;
  }

  function neighbour(dir) {
    const i = B.books.findIndex((b) => b.code === state.code);
    const ch = state.chapter + dir;
    if (ch >= 1 && ch <= B.books[i].verses.length) return [state.code, ch];
    const b = B.books[i + dir];
    return b ? [b.code, dir > 0 ? 1 : b.verses.length] : null;
  }

  // ------------------------------------------------------------ scene follows the reading
  // The verse being read is the one nearest the middle of the reading area: level with the
  // middle of the scene on a wide screen, the middle of the space below it on a narrow one.
  const narrow = matchMedia('(max-width: 899px)');
  // The middle of the picture (or, on a narrow screen, of the space below it).
  function sceneLine() {
    if (!state.def) return ($('bar').getBoundingClientRect().bottom + innerHeight) / 2;
    if (narrow.matches) return ($('stage').getBoundingClientRect().bottom + innerHeight) / 2;
    const f = $('frame').getBoundingClientRect();
    return (f.top + f.bottom) / 2;
  }
  // The reading line at scroll position s, in window coordinates. It stays level with the scene,
  // except at the very top and bottom of a chapter, where it slides to the first or last verse so
  // they can be read without empty space around the page.
  function lineAt(s) {
    const L = sceneLine(), els = state.verseEls;
    if (!els.length) return L;
    const max = document.documentElement.scrollHeight - innerHeight;
    const mid = (el) => { const r = el.getBoundingClientRect(); return (r.top + r.bottom) / 2 + scrollY; };
    const first = mid(els[0]), last = mid(els[els.length - 1]) - max; // where each sits at the top / bottom of the scroll
    if (first < L && s < L - first) return first + (L - first) * (s / (L - first));
    if (last > L && s > max - (last - L)) return L + (last - L) * (1 - (max - s) / (last - L));
    return L;
  }
  function currentVerse() {
    const line = lineAt(scrollY);
    let best = 1, bestD = Infinity;
    for (const el of state.verseEls) {
      const r = el.getBoundingClientRect(), d = Math.abs((r.top + r.bottom) / 2 - line);
      if (d < bestD) { bestD = d; best = Number(el.dataset.v); }
      else if (r.top > line) break;
    }
    return best;
  }
  // Scrolls so verse v sits on the reading line (searching, since the line itself moves near the ends).
  function centerVerse(v, smooth) {
    const el = state.verseEls[v - 1];
    if (!el) return;
    const r = el.getBoundingClientRect(), c = (r.top + r.bottom) / 2 + scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    let best = 0, bestD = Infinity;
    for (let i = 0; i <= 400; i++) {
      const s = (max * i) / 400, d = Math.abs(c - s - lineAt(s));
      if (d < bestD) { bestD = d; best = s; }
    }
    scrollTo({ top: best, behavior: smooth ? 'smooth' : 'auto' });
  }

  function syncScene(force) {
    const v = currentVerse();
    if (!force && v === state.verse && state.seg) return;
    state.verse = v;
    const seg = B.segmentAt(state.code, state.chapter, v);
    const def = (seg && scenes.get(seg.scene)) || null;
    state.verseEls.forEach((el) => el.classList.toggle('reading', Number(el.dataset.v) === v));
    // stories without a painted scene are just the page, on its own
    const hadScene = !!state.def, prevSeg = state.seg;
    document.body.classList.toggle('no-scene', !def);
    Object.assign(state, { seg, def });
    if (!def) return;
    if (!hadScene) fitCanvas();
    const ref = `${state.chapter}:${v}`;
    const refs = B.refs(seg);
    const index = refs.indexOf(ref);
    stage.show(def, refs, index, now());
    if (seg !== prevSeg || force || !hadScene) renderCaption(seg, refs);
    showVerse(ref, def.verses[ref]);
    // what the scene is showing right now, in plain words, and where this verse sits in the story
    $('moment').textContent = def.verses[ref];
    $('seg-ref').textContent = `${B.book(state.code).name} ${ref} · ${index + 1} of ${refs.length}`;
    [...$('progress').children].forEach((dot, i) => {
      dot.classList.toggle('past', i < index);
      dot.classList.toggle('current', i === index);
      dot.setAttribute('aria-current', i === index ? 'step' : 'false');
    });
  }

  function renderCaption(seg, refs) {
    $('seg-title').textContent = seg.title;
    const bar = $('progress');
    bar.innerHTML = '';
    for (const r of refs) {
      const dot = document.createElement('button');
      dot.className = 'dot';
      dot.title = `${B.book(state.code).name} ${r}`;
      dot.dataset.ref = r;
      dot.setAttribute('aria-label', dot.title);
      dot.onclick = () => { const [c, v] = B.parse(r); goTo(state.code, c, v); };
      bar.append(dot);
    }
    paintDots();
  }

  // The verse being read, set in the scene's clear space, fading in line by line.
  let shownRef = null;
  function showVerse(ref, description) {
    const overlay = $('overlay');
    overlay.hidden = !ref;
    canvas.setAttribute('aria-label', description || 'A lamp beside a road at dusk');
    if (!ref || ref === shownRef) return;
    shownRef = ref;
    const [c, v] = B.parse(ref);
    $('vo-ref').textContent = `${B.book(state.code).name} ${ref}`;
    $('vo-text').innerHTML = verseHtml(B.text[state.code][c - 1][v - 1]);
    overlay.dataset.area = (state.def && state.def.textArea) || 'top';
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      $('vo-text').animate([{ opacity: 0, transform: 'translateY(6px)', filter: 'blur(2px)' }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: 1100, easing: 'cubic-bezier(.2,.7,.2,1)' });
  }

  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; syncScene(false); placeSelbar(); $('bar').classList.toggle('scrolled', scrollY > 4); });
  }, { passive: true });

  async function goTo(code, chapter, verse) {
    if (code === state.code && chapter === state.chapter && verse) { centerVerse(verse, true); return; }
    await openChapter(code, chapter, verse);
  }

  // ------------------------------------------------------------ highlights and notes
  // Notes are written into the page beneath their verse. Opening a verse's tools puts a writing
  // box under it, focused and ready, with the highlight colours beside it. Everything saves as you go.
  const TIP_KEY = 'illumined.tip';
  const keyOf = (v) => Notes.key(state.code, state.chapter, v);
  const blank = { color: '', note: '' };
  let selEl = null, statusTimer = 0;

  function paintNotes() {
    $('text').querySelectorAll('.note-inline').forEach((n) => n.remove());
    for (const el of state.verseEls) {
      const n = Notes.get(keyOf(el.dataset.v));
      for (const c of Notes.COLORS) el.classList.toggle(`hl-${c}`, !!n && n.color === c);
      const text = n && n.note.trim();
      el.classList.toggle('has-note', !!text);
      if (!text || selEl === el) continue; // the note being edited shows in its writing box instead
      const note = document.createElement('button');
      note.className = 'note-inline';
      note.dataset.v = el.dataset.v;
      note.title = 'Edit note';
      note.textContent = n.note.trim();
      el.after(note);
    }
    const count = Object.keys(Notes.all()).length;
    $('notes-count').hidden = !count;
    $('notes-count').textContent = count;
    $('note-tip').hidden = count > 0 || localStorage.getItem(TIP_KEY) === 'done';
    paintDots();
  }

  // The story dots under the scene show which verses carry a note or a highlight.
  function paintDots() {
    for (const dot of $('progress').children) {
      const n = Notes.get(`${state.code}.${dot.dataset.ref.replace(':', '.')}`);
      dot.dataset.mark = !n ? '' : n.note.trim() ? 'note' : n.color;
    }
  }

  function openTools(el) {
    if (selEl && selEl !== el) closeTools();
    hideSelbar();
    selEl = el;
    const n = Notes.get(keyOf(el.dataset.v)) || blank;
    markSwatch(n.color);
    const ta = $('tool-text');
    ta.value = n.note;
    $('tool-delete').hidden = !n.color && !n.note.trim();
    $('tool-status').textContent = '';
    el.classList.add('selected');
    paintNotes();
    el.after($('tools'));
    $('tools').hidden = false;
    autosize(ta);
    ta.focus({ preventScroll: true });
    ta.setSelectionRange(ta.value.length, ta.value.length);
  }
  function closeTools() {
    if (!selEl) return;
    const el = selEl;
    selEl = null;
    $('tools').hidden = true;
    el.classList.remove('selected');
    document.body.append($('tools'));
    paintNotes();
  }
  function markSwatch(color) {
    for (const b of $('tools').querySelectorAll('[data-color]')) b.setAttribute('aria-pressed', String(b.dataset.color === color));
  }
  function autosize(ta) { ta.style.height = 'auto'; ta.style.height = `${ta.scrollHeight + 2}px`; }

  function saveVerse(v, patch) {
    const key = keyOf(v);
    Notes.set(key, Object.assign({}, Notes.get(key) || blank, patch));
  }
  function saveSelected(patch) {
    saveVerse(selEl.dataset.v, patch);
    const n = Notes.get(keyOf(selEl.dataset.v));
    for (const c of Notes.COLORS) selEl.classList.toggle(`hl-${c}`, !!n && n.color === c);
    $('tool-delete').hidden = !n;
    $('tool-status').textContent = 'Saved';
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => { $('tool-status').textContent = ''; }, 1400);
    const count = Object.keys(Notes.all()).length;
    $('notes-count').hidden = !count;
    $('notes-count').textContent = count;
    paintDots();
  }

  // Deleting is one click, and undoable for a few seconds.
  let toastTimer = 0, undo = null;
  function toast(text, onUndo) {
    $('toast-text').textContent = text;
    $('toast-undo').hidden = !onUndo;
    undo = onUndo;
    $('toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('toast').hidden = true; undo = null; }, 5000);
  }
  $('toast-undo').onclick = () => { if (undo) undo(); $('toast').hidden = true; undo = null; };
  $('tool-delete').onclick = () => {
    const key = keyOf(selEl.dataset.v), before = Notes.get(key);
    Notes.set(key, blank);
    closeTools();
    toast(before.note.trim() ? 'Note deleted' : 'Highlight removed', () => { Notes.set(key, before); paintNotes(); });
  };

  $('text').addEventListener('click', (e) => {
    if (e.target.closest('#tools')) return;
    const note = e.target.closest('.note-inline');
    if (note) { openTools(state.verseEls[note.dataset.v - 1]); return; }
    const add = e.target.closest('.v-add');
    if (add) { const el = add.closest('.v'); if (selEl === el) closeTools(); else openTools(el); return; }
    // clicking a verse makes it the one being read: it moves to the reading line, and the scene follows
    const el = e.target.closest('.v');
    if (!el || String(getSelection())) return;
    closeTools();
    centerVerse(Number(el.dataset.v), true);
  });
  $('text').addEventListener('keydown', (e) => {
    const el = e.target.closest('.v');
    if (el && e.key === 'Enter') { e.preventDefault(); centerVerse(Number(el.dataset.v), true); }
  });
  $('tools').addEventListener('click', (e) => {
    const sw = e.target.closest('[data-color]');
    if (sw) { markSwatch(sw.dataset.color); saveSelected({ color: sw.dataset.color }); $('tool-text').focus({ preventScroll: true }); }
  });
  $('tool-text').addEventListener('input', (e) => { autosize(e.target); saveSelected({ note: e.target.value }); });
  $('tool-text').addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || (e.key === 'Enter' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); const el = selEl; closeTools(); el.focus({ preventScroll: true }); }
  });
  $('tool-done').onclick = closeTools;
  document.addEventListener('pointerdown', (e) => {
    if (selEl && !e.target.closest('#tools, .v, .note-inline, #toast')) closeTools();
  });
  $('tip-close').onclick = () => { localStorage.setItem(TIP_KEY, 'done'); $('note-tip').hidden = true; };

  // Select words (across verses if you like): a small bar offers highlight colours and a note.
  function versesInSelection() {
    const sel = getSelection();
    if (!sel.rangeCount || sel.isCollapsed || selEl) return [];
    const range = sel.getRangeAt(0);
    if (!$('text').contains(range.commonAncestorContainer)) return [];
    return state.verseEls.filter((el) => range.intersectsNode(el));
  }
  function hideSelbar() { $('selbar').hidden = true; }
  function placeSelbar() {
    const verses = versesInSelection(), bar = $('selbar');
    if (!verses.length) { hideSelbar(); return; }
    const r = getSelection().getRangeAt(0).getBoundingClientRect();
    bar.hidden = false;
    const w = bar.offsetWidth, top = r.top - bar.offsetHeight - 10;
    bar.style.left = `${Math.min(Math.max(8, r.left + r.width / 2 - w / 2), innerWidth - w - 8)}px`;
    bar.style.top = `${top > 72 ? top : r.bottom + 10}px`;
  }
  document.addEventListener('selectionchange', () => requestAnimationFrame(placeSelbar));
  $('selbar').addEventListener('pointerdown', (e) => e.preventDefault()); // keep the selection while clicking
  $('selbar').addEventListener('click', (e) => {
    const verses = versesInSelection();
    if (!verses.length) return;
    const sw = e.target.closest('[data-color]');
    getSelection().removeAllRanges();
    hideSelbar();
    if (sw) { for (const el of verses) saveVerse(el.dataset.v, { color: sw.dataset.color }); paintNotes(); }
    else if (e.target.closest('#sel-note')) openTools(verses[0]);
  });

  // ------------------------------------------------------------ drawers: story map and notes
  function openDrawer(kind) {
    closeTools();
    const body = $('drawer-body');
    body.innerHTML = '';
    if (kind === 'story') renderStory(body); else renderNotes(body);
    $('drawer-title').textContent = kind === 'story' ? 'The Story' : 'Notes';
    $('drawer').hidden = false;
    $('drawer').dataset.kind = kind;
    $('drawer-close').focus();
  }
  const closeDrawer = () => { $('drawer').hidden = true; };

  function renderStory(body) {
    const all = B.books.flatMap((b) => B.segments(b.code));
    const done = all.filter((s) => s.scene).length;
    const intro = document.createElement('p');
    intro.className = 'drawer-intro';
    intro.textContent = `${done} of ${all.length} stories painted. Pick any story to read it.`;
    body.append(intro);
    for (const book of B.books) {
      const det = document.createElement('details');
      det.open = book.code === state.code;
      const segs = B.segments(book.code);
      const painted = segs.filter((s) => s.scene).length;
      det.innerHTML = `<summary><span></span><small></small></summary><ol class="story-list"></ol>`;
      det.querySelector('summary span').textContent = book.name;
      det.querySelector('summary small').textContent = painted ? `${painted}/${segs.length}` : '';
      for (const s of segs) {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.className = 'story-item' + (s.scene ? ' painted' : '') + (s === state.seg || (state.seg && s.code === state.seg.code && s.index === state.seg.index) ? ' here' : '');
        btn.innerHTML = '<span class="mark" aria-hidden="true"></span><span class="story-text"><strong></strong><small></small><span></span></span>';
        btn.querySelector('strong').textContent = s.title;
        btn.querySelector('small').textContent = B.label(s) + (s.scene ? ' · painted' : '');
        btn.querySelector('.story-text > span').textContent = s.summary;
        btn.onclick = () => { closeDrawer(); goTo(s.code, s.start[0], s.start[1]); };
        li.append(btn);
        det.querySelector('ol').append(li);
      }
      body.append(det);
    }
    const here = body.querySelector('.here');
    if (here) here.scrollIntoView({ block: 'center' });
  }

  async function renderNotes(body) {
    const order = new Map(B.books.map((b, i) => [b.code, i]));
    const entries = Object.entries(Notes.all()).map(([key, n]) => {
      const [code, c, v] = key.split('.');
      return { key, code, c: Number(c), v: Number(v), n };
    }).sort((a, b) => order.get(a.code) - order.get(b.code) || a.c - b.c || a.v - b.v);
    await Promise.all([...new Set(entries.map((e) => e.code))].map((code) => B.load(code)));

    if (!entries.length) {
      body.innerHTML = `<div class="notes-empty"><p>No notes yet.</p><p>Click <b>+</b> beside a verse, select words to highlight them, or press <kbd>N</kbd> to write about the verse you’re reading.</p></div>`;
    } else {
      const search = document.createElement('input');
      search.type = 'search';
      search.className = 'notes-search';
      search.placeholder = `Search ${entries.length} note${entries.length === 1 ? '' : 's'}`;
      search.setAttribute('aria-label', 'Search notes');
      body.append(search);
      const list = document.createElement('div');
      body.append(list);
      const render = () => {
        const q = search.value.trim().toLowerCase();
        list.innerHTML = '';
        let group = '';
        for (const e of entries) {
          const verse = B.text[e.code][e.c - 1][e.v - 1].replace(/[¶[\]]/g, '').trim();
          const book = B.book(e.code).name;
          if (q && !`${book} ${e.c}:${e.v} ${e.n.note} ${verse}`.toLowerCase().includes(q)) continue;
          const g = `${book} ${e.c}`;
          if (g !== group) { group = g; const h = document.createElement('h3'); h.className = 'note-group'; h.textContent = g; list.append(h); }
          const btn = document.createElement('button');
          btn.className = `note-item${e.n.color ? ' hl-' + e.n.color : ''}`;
          btn.innerHTML = '<span class="note-ref"></span><span class="note-verse"></span><span class="note-text"></span>';
          btn.querySelector('.note-ref').textContent = `${e.c}:${e.v} · ${new Date(e.n.updated).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
          btn.querySelector('.note-verse').textContent = verse.length > 150 ? `${verse.slice(0, 150)}…` : verse;
          const t = btn.querySelector('.note-text');
          if (e.n.note.trim()) t.textContent = e.n.note.trim(); else t.remove();
          btn.onclick = async () => {
            closeDrawer();
            await goTo(e.code, e.c, e.v);
            if (e.n.note.trim()) openTools(state.verseEls[e.v - 1]);
          };
          list.append(btn);
        }
        if (!list.children.length) list.innerHTML = '<p class="drawer-intro">Nothing matches.</p>';
      };
      search.oninput = render;
      render();
    }

    const foot = document.createElement('div');
    foot.className = 'notes-foot';
    foot.innerHTML = '<p>Notes are kept in this browser.</p><div><button class="btn outline small" id="notes-export">Export</button><label class="btn outline small">Import<input type="file" accept="application/json" hidden></label></div>';
    body.append(foot);
    foot.querySelector('#notes-export').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([Notes.exportJson()], { type: 'application/json' }));
      a.download = `illumined-notes-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
    };
    foot.querySelector('input').onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const n = Notes.importJson(await file.text());
        toast(`Imported ${n} note${n === 1 ? '' : 's'}`);
        paintNotes();
        openDrawer('notes');
      } catch (err) { toast(`Could not import: ${err.message}`); }
    };
  }

  // ------------------------------------------------------------ passage picker
  const picker = $('picker');
  function showBooks() {
    $('picker-title').textContent = 'Books';
    $('picker-back').hidden = true;
    const body = $('picker-body');
    body.innerHTML = '';
    for (const [title, from, to] of [['Old Testament', 0, 39], ['New Testament', 39, 66]]) {
      const h = document.createElement('h3');
      h.textContent = title;
      const grid = document.createElement('div');
      grid.className = 'book-grid';
      for (const b of B.books.slice(from, to)) {
        const btn = document.createElement('button');
        btn.textContent = b.name;
        if (b.code === state.code) btn.className = 'current';
        btn.onclick = () => (b.verses.length === 1 ? pick(b.code, 1) : showChapters(b));
        grid.append(btn);
      }
      body.append(h, grid);
    }
  }
  function showChapters(b) {
    $('picker-title').textContent = b.name;
    $('picker-back').hidden = false;
    const body = $('picker-body');
    body.innerHTML = '';
    const grid = document.createElement('div');
    grid.className = 'chapter-grid';
    b.verses.forEach((_, i) => {
      const btn = document.createElement('button');
      btn.textContent = i + 1;
      if (b.code === state.code && i + 1 === state.chapter) btn.className = 'current';
      btn.onclick = () => pick(b.code, i + 1);
      grid.append(btn);
    });
    body.append(grid);
  }
  function pick(code, ch) { picker.close(); openChapter(code, ch); }

  // ------------------------------------------------------------ wiring
  $('open-picker').onclick = () => { closeTools(); showBooks(); picker.showModal(); };
  $('picker-close').onclick = () => picker.close();
  $('picker-back').onclick = showBooks;
  picker.addEventListener('click', (e) => { if (e.target === picker) picker.close(); });
  $('open-story').onclick = () => openDrawer('story');
  $('open-notes').onclick = () => openDrawer('notes');
  $('drawer-close').onclick = closeDrawer;
  $('prev').onclick = () => openChapter(...neighbour(-1));
  $('next').onclick = () => openChapter(...neighbour(1));
  const toggleFull = () => (document.fullscreenElement ? document.exitFullscreen() : $('frame').requestFullscreen());
  $('expand').onclick = toggleFull;

  addEventListener('keydown', (e) => {
    if (e.target.closest('textarea, input') || picker.open) return;
    if (e.key === 'Escape') { closeTools(); closeDrawer(); hideSelbar(); }
    else if (e.key === 'n' || e.key === 'N') { e.preventDefault(); openTools(state.verseEls[state.verse - 1]); }
    // H cycles the highlight colour of the verse being read
    else if (e.key === 'h' || e.key === 'H') {
      const n = Notes.get(keyOf(state.verse)) || blank, cycle = ['', ...Notes.COLORS];
      saveVerse(state.verse, { color: cycle[(cycle.indexOf(n.color) + 1) % cycle.length] });
      paintNotes();
    }
    // ↑ ↓ step through the story one verse at a time
    else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !e.altKey && !e.metaKey) {
      e.preventDefault();
      const v = Math.max(1, Math.min(state.verseEls.length, state.verse + (e.key === 'ArrowDown' ? 1 : -1)));
      centerVerse(v, true);
    }
    else if (e.key === 'ArrowLeft' && neighbour(-1)) openChapter(...neighbour(-1));
    else if (e.key === 'ArrowRight' && neighbour(1)) openChapter(...neighbour(1));
    else if (e.key === 'f' || e.key === 'F') toggleFull();
  });

  function initialPlace() {
    const m = /^#([1-3A-Z]{3})\.(\d+)(?:\.(\d+))?$/.exec(location.hash);
    if (m && B.book(m[1])) return [m[1], Number(m[2]), m[3] ? Number(m[3]) : 0];
    try {
      const p = JSON.parse(localStorage.getItem(PLACE_KEY));
      if (p && B.book(p.code)) return [p.code, p.chapter, 0];
    } catch { /* fall through to Genesis */ }
    return ['GEN', 1, 0];
  }

  addEventListener('hashchange', () => openChapter(...initialPlace()));
  openChapter(...initialPlace());
  fitCanvas();
  requestAnimationFrame(loop);
})();
