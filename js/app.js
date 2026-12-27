// The reader: shows a chapter, keeps the diorama on the verse being read, and handles notes.
// Three modes share one place in the text: 'immersive' shows a verse at a time under the scene and moves only
// when told to, 'read' scrolls the chapter beside the scene, 'study' sets the chapter beside its notes.
(function () {
  'use strict';
  const B = window.Bible, D = window.Diorama, Notes = window.Notes, Progress = window.Progress, Plans = window.Plans, Home = window.Home, Library = window.Library, Flags = window.Flags;
  const $ = (id) => document.getElementById(id);
  const PLACE_KEY = 'illumined.place', MODE_KEY = 'illumined.mode', RECENT_KEY = 'illumined.recent', HINT_KEY = 'illumined.wide-hint';
  const MODES = ['immersive', 'read', 'study'];
  const scenes = new Map(D.scenes.map((s) => [s.id, s]));

  const state = { code: 'GEN', chapter: 1, verse: 1, seg: null, def: null, verseEls: [], mode: 'read' };

  // ------------------------------------------------------------ the diorama
  const canvas = $('scene'), ctx = canvas.getContext('2d');
  const img = ctx.createImageData(D.W, D.H);
  const stage = new D.Stage();
  // The scene has its own clock, which stops while the reader has paused it, prefers reduced motion, or is writing.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let clock = 0, lastTick = 0, paused = false;
  const still = () => paused || reduced.matches || !!selEl;
  const camera = new D.Camera(stage);
  let columns = D.W, rows = D.H, zoom = 1; // the frame can be a window onto the scene: how much of it shows, and the size of its pixels on screen
  function paint() {
    stage.render(clock, img.data);
    ctx.putImageData(img, 0, 0);
    const dpr = window.devicePixelRatio || 1;
    if (columns >= D.W && rows >= D.H) { canvas.style.transform = ''; return; }
    const x = camera.follow(columns, still(), rows), px = (v) => -Math.round(v * zoom * dpr) / dpr;
    canvas.style.transform = `translate(${px(x)}px, ${px(rows < D.H ? camera.y : 0)}px)`;
  }
  // Jumps to how the verse looks once everything in it has happened. Two steps, because a scene may start
  // a movement some seconds into its verse, and that movement needs time to finish as well.
  function settle() {
    stage.render(clock, img.data);
    clock += 8; stage.render(clock, img.data);
    clock += 8; paint();
  }

  function fitCanvas() {
    const frame = $('frame');
    const full = document.fullscreenElement === frame;
    frame.classList.toggle('window', small() && !full && !isWide());
    if (isWide()) { fitWide(); return; }
    if (full) { frame.style.width = frame.style.height = frame.style.minHeight = frame.parentElement.style.width = ''; fill(innerWidth, innerHeight); return; }
    frame.style.height = '';
    canvas.style.margin = '';
    const dpr = window.devicePixelRatio || 1;
    // measure the scene column (sized by the page layout), never the frame or its wrapper, which this
    // function sizes itself; and leave everything alone while the column is hidden
    const { paddingLeft, paddingRight } = getComputedStyle($('stage'));
    const column = $('stage').clientWidth && $('stage').clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
    if (!column) return;
    if (small()) { fitWindow(column); return; }
    columns = D.W; rows = D.H;
    const fit = (column * dpr) / D.W;
    // whole-number scaling keeps art pixels perfectly even; use it when it barely shrinks the scene
    const k = Math.floor(fit);
    const w = ((k >= 1 && k / fit > 0.9 ? k : fit) * D.W) / dpr;
    // the frame hugs the canvas, so no dark edges show around the scene
    frame.style.width = `${w}px`;
    frame.parentElement.style.width = `${w}px`; // the caption is as wide as the picture
    frame.style.minHeight = `${(w * D.H) / D.W}px`;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${(w * D.H) / D.W}px`;
  }
  // On a phone: the scene at its full height through a window that follows whoever the verse is about. A verse at a time,
  // it is as wide as the page and up to a square; it gives up height, never below the whole scene, so that a long verse
  // (or the note being written on it) is all in sight. With the whole chapter below, the window is lower.
  function fitWindow(column) {
    const frame = $('frame'), room = $('ruler').clientHeight || innerHeight; // the ruler doesn't change as the browser's bars come and go
    const immersive = state.mode === 'immersive', aside = sideways.matches, el = state.verseEls[state.verse - 1];
    if (immersive && !aside && el) { easeWindow(column, Math.round(Math.max((column * D.H) / D.W, Math.min(column, room - around(el))))); return; }
    cancelAnimationFrame(easing); easing = 0; aim = '';
    const h = Math.round(Math.min(column, Math.max(180, aside ? room - $('bar').offsetHeight - 44 : room * 0.4)));
    setWindow(immersive ? h : Math.min(column, (h * D.W) / D.H), h);
  }
  // Everything on the screen that isn't the picture. A short verse counts as three lines, so the picture stays
  // square and still from one to the next.
  function around(el) {
    const line = parseFloat(getComputedStyle(el).lineHeight), note = $('text').querySelector('.note-inline.near'), writing = !!selEl;
    const words = Math.max(el.offsetHeight, writing ? 0 : line * 3 + 10) + (note && !writing ? Math.min(note.offsetHeight, 64) + 12 : 0);
    return $('bar').offsetHeight + 8 + $('stage').querySelector('.caption').offsetHeight + 6 + words + (writing ? $('tools').offsetHeight + 40 : document.querySelector('.stepper').offsetHeight + 10);
  }
  let easing = 0, aim = '';
  function easeWindow(w, h) {
    const to = `${w} ${h}`, frame = $('frame'), h0 = frame.offsetHeight;
    if (to === aim) { if (!easing) setWindow(w, h); return; }
    const calm = !aim || reduced.matches || !!selEl || Math.abs(frame.offsetWidth - w) > 1;
    aim = to;
    cancelAnimationFrame(easing); easing = 0;
    if (calm) { setWindow(w, h); return; }
    const start = performance.now();
    easing = requestAnimationFrame(function turn(now) {
      const k = Math.min(1, Math.max(0, (now - start) / 380)), e = 1 - (1 - k) ** 3;
      setWindow(w, h0 + (h - h0) * e);
      easing = k < 1 ? requestAnimationFrame(turn) : 0;
    });
  }
  function setWindow(w, h) {
    const frame = $('frame');
    zoom = h / D.H;
    rows = D.H;
    columns = w / zoom;
    frame.parentElement.style.width = '';
    Object.assign(frame.style, { width: `${w}px`, height: `${h}px`, minHeight: '' });
    Object.assign(canvas.style, { width: `${D.W * zoom}px`, height: `${h}px` });
    if (stage.def) paint();
  }

  // ---- the whole scene, filling a phone held sideways. The iPhone has no full screen for a page to ask for, and many
  // people keep the screen from turning, so while the phone is upright the picture itself lies on its side.
  const narrow = matchMedia('(max-width: 899px)');
  const sideways = matchMedia('(orientation: landscape) and (max-height: 500px) and (pointer: coarse)');
  const small = () => narrow.matches || sideways.matches;
  const isWide = () => document.body.classList.contains('wide');
  const lying = () => isWide() && innerHeight > innerWidth; // drawn on its side
  function fitWide() {
    const frame = $('frame'), long = Math.max(innerWidth, innerHeight), short = Math.min(innerWidth, innerHeight);
    frame.classList.toggle('lying', lying());
    frame.parentElement.style.width = '';
    Object.assign(frame.style, { width: `${long}px`, height: `${short}px`, minHeight: '' });
    fill(long, short);
  }
  // The scene over a whole screen, edge to edge. Few screens have its shape, so a little of it falls outside and the
  // camera keeps the people in; only a screen far from its shape (an upright tablet) still shows a margin.
  function fill(w, h) {
    zoom = Math.min(Math.max(w / D.W, h / D.H), w / D.H, h / 190);
    columns = Math.min(D.W, w / zoom); rows = Math.min(D.H, h / zoom);
    Object.assign(canvas.style, { width: `${D.W * zoom}px`, height: `${D.H * zoom}px`, marginLeft: `${Math.max(0, w - D.W * zoom) / 2}px`, marginTop: `${Math.max(0, h - D.H * zoom) / 2}px` });
    if (stage.def) paint();
  }
  // The buttons leave the picture alone after a moment, and come back at a touch or when the mouse moves.
  let idleTimer = 0;
  function awake() {
    document.body.classList.remove('idle');
    clearTimeout(idleTimer);
    if (isWide() || document.fullscreenElement) idleTimer = setTimeout(() => document.body.classList.add('idle'), 3000);
  }
  for (const type of ['pointerdown', 'pointermove', 'keydown']) addEventListener(type, awake, { passive: true });
  // What the phone draws around the page (the clock, a browser's bars) goes black with the picture, else takes the page's colour.
  const tint = () => { document.querySelector('meta[name="theme-color"]').content = isWide() ? '#000000' : getComputedStyle(document.body).backgroundColor; };
  let ownScreen = false; // whether the browser gave the page the whole screen (Android does)
  async function openWide() {
    if (isWide() || !state.def || atHome()) return;
    closeTools(); closeView();
    document.body.classList.add('wide');
    for (const el of [$('bar'), $('reader'), $('notebook')]) el.inert = true;
    $('expand').setAttribute('aria-label', 'Close full screen');
    $('hint').hidden = !!localStorage.getItem(HINT_KEY);
    // Safari on an iPhone keeps its bars whatever a page does; opened from the Home Screen there are none
    $('hint-home').hidden = !(/iPhone/.test(navigator.userAgent) && !navigator.standalone && window.top === window);
    fitCanvas(); awake(); tint();
    if (!document.documentElement.requestFullscreen) return;
    try {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      ownScreen = true;
      if (!isWide()) { closeWide(); return; }
      await screen.orientation.lock('landscape');
    } catch { /* not allowed here: the picture on its side does as well */ }
  }
  function closeWide() {
    if (ownScreen && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    ownScreen = false;
    if (!isWide()) return;
    document.body.classList.remove('wide');
    for (const el of [$('bar'), $('reader'), $('notebook')]) el.inert = false;
    $('frame').classList.remove('lying');
    $('expand').setAttribute('aria-label', 'Full screen scene');
    fitCanvas(); awake(); tint();
    if (state.mode !== 'immersive' && !atHome()) centerVerse(state.verse, false);
  }
  // Turning the phone on its side while reading opens the picture; turning it back closes it.
  sideways.addEventListener('change', () => {
    fitCanvas();
    if (!sideways.matches) closeWide();
    else if (state.mode !== 'study' && !selEl && !$('picker').open && $('drawer').hidden) openWide();
  });
  document.addEventListener('fullscreenchange', () => { if (ownScreen && !document.fullscreenElement) closeWide(); });

  // A swipe across the picture turns to the next verse or the one before. Filling the screen, a tap does too: on the
  // left third back, elsewhere on.
  function turnVerse(dir) {
    const v = state.verse + dir;
    if (isWide()) { localStorage.setItem(HINT_KEY, '1'); $('hint').hidden = true; }
    if (v >= 1 && v <= state.verseEls.length) keyVerse(v); else step(dir);
  }
  let from = null;
  let turning = null; // where a finger went down on the words
  const along = (e) => (lying() ? [e.clientY, -e.clientX] : [e.clientX, e.clientY]); // as the reader sees it
  $('frame').addEventListener('pointerdown', (e) => { from = small() || isWide() ? (e.isPrimary && !e.target.closest('button') ? along(e) : null) : null; });
  $('frame').addEventListener('pointerup', (e) => {
    if (!from) return;
    const [x, y] = along(e), dx = x - from[0], dy = y - from[1];
    from = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) turnVerse(dx < 0 ? 1 : -1);
    else if (isWide() && Math.hypot(dx, dy) < 12) turnVerse(x < Math.max(innerWidth, innerHeight) / 3 ? -1 : 1);
  });
  $('frame').addEventListener('pointercancel', () => { from = null; });
  // the words turn the same way, a verse at a time
  $('reader').addEventListener('pointerdown', (e) => { turning = small() && state.mode === 'immersive' && !selEl && e.isPrimary && e.pointerType !== 'mouse' && !e.target.closest('button') ? [e.clientX, e.clientY] : null; });
  $('reader').addEventListener('pointerup', (e) => {
    if (!turning) return;
    const dx = e.clientX - turning[0], dy = e.clientY - turning[1];
    turning = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5 && !String(getSelection())) turnVerse(dx < 0 ? 1 : -1);
  });
  $('reader').addEventListener('pointercancel', () => { turning = null; });

  new ResizeObserver(fitCanvas).observe($('stage'));
  addEventListener('resize', fitCanvas);
  document.addEventListener('fullscreenchange', () => { fitCanvas(); awake(); });

  function loop(ms) {
    requestAnimationFrame(loop); // first, so that one bad frame doesn't stop every frame after it
    if (stage.def && state.def && !atHome() && state.mode !== 'study' && !still()) {
      clock += Math.min(1, (ms - lastTick) / 1000);
      lastTick = ms;
      paint();
    }
    lastTick = ms;
  }

  // ------------------------------------------------------------ text
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // KJV marks words the translators supplied in [brackets]; printed Bibles set them in italics.
  const verseHtml = (s) => esc(s.replace(/¶\s*/g, '')).replace(/\[([^\]]+)\]/g, '<i>$1</i>');

  // Looking a passage up (a sermon, a reference, a search) leaves the reader's place alone: Home still continues from there.
  // The place follows only reading: continuing, turning pages, the plan's readings, and finishing a chapter.
  function isVisit(code, chapter) {
    const place = forHome.place(), here = (r) => r.code === code && r.chapter === chapter;
    return !!place && !here(place) && !Plans.due(today()).some(here);
  }
  async function openChapter(code, chapter, verse, visiting) {
    flushPlace(); // whether this is a visit depends on it
    visiting = visiting ?? isVisit(code, chapter);
    const book = B.book(code);
    chapter = Math.max(1, Math.min(book.verses.length, chapter));
    const text = await B.load(code);
    closeTools(); // the tools live inside the text that is about to be replaced
    if (atHome()) {
      document.body.classList.remove('at-home');
      markTab(null);
      if (/^#[a-z]/.test(location.hash)) history.pushState(null, '', `#${code}.${chapter}.${verse || 1}`); // so Back returns to Home or the plan
    }
    Object.assign(state, { code, chapter, verse: verse || 1, visiting });

    $('book-name').textContent = book.name;
    $('running-chapter').textContent = book.verses.length > 1 ? `Chapter ${chapter}` : '';
    $('chapter-num').textContent = book.verses.length > 1 ? `${book.name} ${chapter}` : book.name;
    $('passage-label').textContent = book.verses.length > 1 ? `${book.name} ${chapter}` : book.name;
    document.title = `${book.name} ${chapter} · Pixel Bible`;

    // one verse per paragraph, as printed KJVs set it; a ¶ starts a new section with more space
    $('text').innerHTML = text[chapter - 1]
      // the first verse opens with a large initial letter instead of its number
      .map((t, i) => `<p class="v${i > 0 && t.startsWith('¶') ? ' para' : ''}${i === 0 ? ' first' : ''}" data-v="${i + 1}" tabindex="0">${i === 0 ? '' : `<span class="vn">${i + 1}</span>`}${verseHtml(t)}<button class="v-add" tabindex="-1" aria-label="Highlight or note verse ${i + 1}" title="Note or highlight"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 13l.7-3L10.5 3.2a1.4 1.4 0 0 1 2 0l.3.3a1.4 1.4 0 0 1 0 2L6 12.3z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg></button></p>`)
      .join('');
    state.verseEls = [...$('text').querySelectorAll('.v')];
    paintNotes();

    const prev = neighbour(-1);
    $('prev').hidden = !prev;
    if (prev) $('prev-label').textContent = B.chapterName(...prev);

    // show or hide the scene for where we're landing first: it decides where the reading line is
    const landing = B.segmentAt(code, chapter, verse || 1);
    state.def = (landing && scenes.get(landing.scene)) || null;
    document.body.classList.toggle('no-scene', !state.def);
    if (state.def) fitCanvas();
    if (state.mode === 'immersive') scrollTo(0, 0); else centerVerse(verse || 1, false);
    syncScene(true);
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
  // The middle of the picture (or, on a narrow screen, of the space below it).
  function sceneLine() {
    if (!$('stage').clientWidth) return ($('bar').getBoundingClientRect().bottom + innerHeight) / 2;
    if (narrow.matches && !sideways.matches) return ($('stage').getBoundingClientRect().bottom + innerHeight) / 2;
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
    if (state.mode === 'immersive') return state.verse; // scrolling never turns the page there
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
    if (v === 1) { scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' }); return; } // with the chapter's title in view
    const r = el.getBoundingClientRect(), c = (r.top + r.bottom) / 2 + scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    let best = 0, bestD = Infinity;
    for (let i = 0; i <= 400; i++) {
      const s = (max * i) / 400, d = Math.abs(c - s - lineAt(s));
      if (d < bestD) { bestD = d; best = s; }
    }
    scrollTo({ top: best, behavior: smooth ? 'smooth' : 'auto' });
  }

  // Moving by keyboard, the verse leads and the page follows: every press moves one line, however short the page.
  // Scrolling by hand gives the lead back to the page.
  const byKeys = (on) => document.body.classList.toggle('by-keys', on);
  const led = () => document.body.classList.contains('by-keys');
  function keyVerse(v) {
    byKeys(true);
    syncScene(false, v);
    if (state.mode !== 'immersive') centerVerse(v, true);
  }
  for (const type of ['wheel', 'touchmove', 'pointerdown']) addEventListener(type, () => { if (!isWide()) byKeys(false); }, { passive: true });

  function goVerse(v, smooth) {
    if (state.mode === 'immersive') syncScene(false, v); else centerVerse(v, smooth);
  }

  // The place is saved a moment after the reader settles on a verse: Safari limits how often the address may change.
  let placeTimer = 0;
  function flushPlace() { if (placeTimer) savePlace(); }
  function savePlace() {
    clearTimeout(placeTimer);
    placeTimer = 0;
    if (atHome() || !state.seg) return;
    const { code, chapter, verse } = state;
    if (!state.visiting) localStorage.setItem(PLACE_KEY, JSON.stringify({ code, chapter, verse }));
    const others = stored(RECENT_KEY, []).filter((r) => r.code !== code || r.chapter !== chapter);
    localStorage.setItem(RECENT_KEY, JSON.stringify([{ code, chapter, verse, at: Date.now() }, ...others].slice(0, 12)));
    history.replaceState(null, '', `#${code}.${chapter}.${verse}`);
  }

  function syncScene(force, v = currentVerse()) {
    if (!force && v === state.verse && state.seg) return;
    if (v !== state.verse && state.mode === 'immersive' && small()) scrollTo(0, 0); // a long verse was scrolled; the next starts at its top
    state.verse = v;
    clearTimeout(placeTimer);
    placeTimer = setTimeout(savePlace, 250);
    const seg = B.segmentAt(state.code, state.chapter, v);
    const def = (seg && scenes.get(seg.scene)) || null;
    state.verseEls.forEach((el) => el.classList.toggle('reading', Number(el.dataset.v) === v));
    state.verseEls.forEach((el) => { if (Number(el.dataset.v) !== v) el.classList.remove('picked'); });
    // stories without a painted scene are just the page, on its own
    const hadScene = !!state.def, prevSeg = state.seg;
    document.body.classList.toggle('no-scene', !def);
    Object.assign(state, { seg, def });
    renderReadStatus();
    renderNotebook();
    markNear();
    renderFlag();
    $('step-back').disabled = v === 1 && !neighbour(-1);
    if (!def) { closeWide(); return; }
    if (!hadScene || (small() && state.mode === 'immersive')) fitCanvas(); // the picture makes room for the verse
    const ref = `${state.chapter}:${v}`;
    const refs = B.refs(seg);
    const index = refs.indexOf(ref);
    clock += 0.001; // a skip settles whatever was last drawn before it, so it has to come after the last frame
    stage.show(def, refs, index, clock);
    if (still()) settle();
    if (seg !== prevSeg || force || !hadScene) renderCaption(seg, refs);
    showVerse(ref, def.verses[ref]);
    // what the scene is showing right now, in plain words, and where this verse sits in the story
    $('moment').textContent = def.verses[ref];
    $('seg-ref').innerHTML = `<span class="where">${B.book(state.code).name} ${ref} · </span>${index + 1} of ${refs.length}`;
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
    overlay.classList.toggle('long', $('vo-text').textContent.length > 240);
    overlay.dataset.area = (state.def && state.def.textArea) || 'top';
    if (!reduced.matches)
      $('vo-text').animate([{ opacity: 0, transform: 'translateY(6px)', filter: 'blur(2px)' }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: 1100, easing: 'cubic-bezier(.2,.7,.2,1)' });
  }

  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; if (!atHome()) { if (!led()) syncScene(false); placeSelbar(); } $('bar').classList.toggle('scrolled', scrollY > 4); });
  }, { passive: true });

  async function goTo(code, chapter, verse, visiting) {
    if (!atHome() && code === state.code && chapter === state.chapter && verse) { goVerse(verse, true); return; }
    await openChapter(code, chapter, verse, visiting);
  }
  // The next or previous chapter: still a visit, unless that is what it was a visit from.
  function turnTo([code, chapter], verse) { return openChapter(code, chapter, verse, state.visiting && isVisit(code, chapter)); }

  // One verse on or back, over the edge of the chapter if need be.
  function step(dir) {
    closeTools();
    const v = state.verse + dir;
    if (v >= 1 && v <= state.verseEls.length) { goVerse(v, true); return; }
    if (dir > 0) { finish(); return; }
    const to = neighbour(-1);
    if (to) turnTo(to, B.book(to[0]).verses[to[1] - 1]);
  }

  function setMode(mode) {
    closeTools();
    const v = state.verse;
    state.mode = mode;
    document.body.dataset.mode = mode;
    localStorage.setItem(MODE_KEY, mode);
    if (!state.verseEls.length || atHome()) return;
    fitCanvas();
    if (mode === 'immersive') scrollTo(0, 0); else centerVerse(v, false);
    syncScene(true, v);
  }

  function setPaused(on) {
    paused = on;
    $('pause').setAttribute('aria-pressed', String(on));
    $('pause').setAttribute('aria-label', on ? 'Play the scene' : 'Pause the scene');
    $('pause').title = on ? 'Play (P)' : 'Pause (P)';
  }

  // ------------------------------------------------------------ what has been read
  const today = () => Plans.dayOf(Date.now());
  // Reading is counted in whole chapters, so a chapter is either read or not.
  const inPlan = () => { const plan = Plans.current(); return plan && plan.items.some((i) => !i.doneAt && i.code === state.code && i.chapter === state.chapter) ? plan : null; };
  function renderReadStatus() {
    if (!state.seg) return; // still at home
    const { code, chapter } = state, last = state.verseEls.length, at = Progress.readAt(code, chapter, 1, last), plan = inPlan(), name = B.chapterName(code, chapter);
    const finishing = plan || !readToday(), next = neighbour(1);
    const times = Progress.times(code, chapter), on = new Date(at).toLocaleDateString(undefined, { month: 'long', day: 'numeric' });
    $('read-status').textContent = plan ? `For ${plan.name}` : !at ? '' : times > 1 ? `✓ You’ve read this ${times === 2 ? 'twice' : `${times} times`}, last on ${on}` : `✓ You read ${name} on ${on}`;
    $('mark-unread').hidden = !at || (finishing && times > 1); // beside Finish, it would be unclear which reading it meant
    $('mark-unread').textContent = times > 1 ? 'Undo last reading' : 'Mark as unread';
    $('open-picker').classList.toggle('is-read', !!at);
    document.body.classList.toggle('at-end', state.verse === last); // where immersive mode offers to mark it
    // the last Next of a chapter finishes it
    $('step-on').textContent = finishing && state.verse === last ? 'Finish chapter' : 'Next →';
    $('next').textContent = finishing ? 'Finish chapter' : `${next ? B.chapterName(...next) : 'Home'} →`;
    $('next').className = finishing ? 'btn primary' : 'ghost';
  }
  const readToday = () => { const at = Progress.readAt(state.code, state.chapter, 1, state.verseEls.length); return !!at && Plans.dayOf(at) === today(); };
  // One press: the chapter counts as read, at most once a day, and the next thing to read opens. That is the plan's
  // next reading for today; or Home, when that was the last of them; or without a plan, the next chapter.
  async function finish() {
    const { code, chapter } = state, last = state.verseEls.length, name = B.chapterName(code, chapter), plan = inPlan(), to = neighbour(1);
    const id = !readToday() && Progress.mark(code, chapter, 1, last), undoPlan = Plans.complete(code, chapter, Date.now());
    const due = plan && Plans.due(today())[0], place = forHome.place(), { visiting } = state;
    state.visiting = false; // finishing a chapter is reading, wherever it began
    if (due) await forHome.read(due);
    else if (to && !plan) await turnTo(to, 1);
    else showPage('home');
    if (id || plan) toast(plan && !due ? `${name} finished. Done for today` : `${name} finished`, () => { if (id) Progress.remove(id); undoPlan(); flushPlace(); localStorage.setItem(PLACE_KEY, JSON.stringify(place)); goTo(code, chapter, last, visiting); });
  }
  function markUnread() {
    const { code, chapter } = state, { at, undo } = Progress.unread(code, chapter);
    planChanged(`${B.chapterName(code, chapter)}: ${Progress.timesInWords(Progress.times(code, chapter))}`, both(undo, Plans.reopen(code, chapter, at)));
  }
  const both = (a, b) => () => { a(); b(); };
  // Every change to a plan says what it did and can be undone.
  function planChanged(message, undo) {
    const refresh = () => { renderReadStatus(); forHome.redraw(); };
    refresh();
    toast(message, () => { undo(); refresh(); });
  }

  // ------------------------------------------------------------ home
  const atHome = () => document.body.classList.contains('at-home');
  const stored = (key, otherwise) => { try { return JSON.parse(localStorage.getItem(key)) || otherwise; } catch { return otherwise; } };
  let page = 'home'; // which page shows outside the reader: home, plan or new-plan
  function markTab(id) {
    for (const tab of ['open-home', 'open-plan', 'open-scenes', 'open-settings']) if (tab === id) $(tab).setAttribute('aria-current', 'page'); else $(tab).removeAttribute('aria-current');
  }
  function showPage(name) {
    closeWide();
    closeView();
    page = name;
    if (state.seg && !atHome()) savePlace();
    closeTools();
    closeDrawer();
    document.body.classList.add('at-home');
    if (location.hash !== `#${name}`) history.pushState(null, '', `#${name}`);
    document.title = 'Pixel Bible';
    $('passage-label').textContent = 'Find a passage';
    $('open-picker').classList.remove('is-read');
    markTab({ home: 'open-home', plan: 'open-plan', 'new-plan': 'open-plan', scenes: 'open-scenes', settings: 'open-settings' }[name]);
    Home.opened();
    Home.render($('home-page'), forHome, page);
    scrollTo(0, 0);
  }
  function setPlace(place) {
    if (place && B.book(place.code)) localStorage.setItem(PLACE_KEY, JSON.stringify(place));
    else { localStorage.removeItem(PLACE_KEY); localStorage.removeItem(RECENT_KEY); }
  }
  // Shows what is kept, after it changed as a whole.
  function refresh() { paintNotes(); renderReadStatus(); renderNotebook(); forHome.redraw(); }
  const forHome = {
    today,
    changed: planChanged,
    redraw() {
      if (!atHome()) return;
      const focused = document.activeElement.getAttribute('aria-label'); // a ticked circle is drawn anew: keep the keyboard on it
      Home.render($('home-page'), forHome, page);
      const again = focused && [...$('home-page').querySelectorAll('[aria-label]')].find((el) => el.getAttribute('aria-label') === focused);
      if (again) again.focus({ preventScroll: true });
    },
    place: () => stored(PLACE_KEY, null),
    recents: () => stored(RECENT_KEY, []),
    open: (name) => showPage(name),
    openBible: (on) => Library.open({ on }),
    go: (code, chapter, verse) => goTo(code, chapter, verse),
    // where to pick a passage up: the saved place if that is inside it, else its start
    verseIn(range) {
      const p = forHome.place();
      return p && p.code === range.code && p.chapter === range.chapter && p.verse > range.from && p.verse <= range.to ? p.verse : range.from;
    },
    read: (range) => goTo(range.code, range.chapter, forHome.verseIn(range), false),
    look, closeSettings,
    setDebug(on) { Flags.turn(on); renderFlag(); forHome.redraw(); },
    async copyFlags() {
      try { await navigator.clipboard.writeText(Flags.text()); toast('Copied the flagged scenes'); } catch { toast('The browser would not copy'); }
    },
    view: () => view,
    modes: () => MODES.map((m) => [m, ...((small() && MODE_ABOUT_SMALL[m]) || MODE_ABOUT[m])]),
    mode: () => state.mode,
    setMode,
    saveCopy() {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'illumined', version: 2, notes: Notes.all(), reading: Progress.all(), plan: Plans.current() }, null, 2)], { type: 'application/json' }));
      a.download = `pixel-bible-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
    },
    async loadCopy(file) {
      try {
        const data = JSON.parse(await file.text());
        const n = Notes.merge(data && data.notes), read = Progress.merge(data.reading), plans = Plans.merge(data.plan);
        toast(`Imported ${n} note${n === 1 ? '' : 's'}, ${read} reading${read === 1 ? '' : 's'}, ${plans} plan${plans === 1 ? '' : 's'}`);
        refresh();
      } catch (err) { toast(`Could not import: ${err.message}`); }
    },
    deleteAll() {
      if (!confirm(`Delete all your notes, your plan and your reading history${Account.email() ? ', here and in your account' : ''}? This cannot be undone.`)) return;
      Notes.replace({});
      Progress.replace([]);
      Plans.replace(null);
      setPlace(null);
      refresh();
      toast('Everything is deleted');
    },
    signIn: () => Account.signIn(),
    signOut: () => Account.signOut().then((done) => toast(done ? 'Signed out. Everything is saved in your account' : 'Not signed out: your latest changes are not saved yet. Check your connection')),
  };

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
      note.dataset.to = n.to || el.dataset.v;
      note.dataset.label = n.to ? `Note · ${versesOf(el.dataset.v, n)}` : 'Note';
      note.title = 'Edit note';
      note.textContent = n.note.trim();
      // below the last verse it is about, after any other note that ends there
      let last = state.verseEls[note.dataset.to - 1];
      while (last.nextElementSibling && last.nextElementSibling.matches('.note-inline')) last = last.nextElementSibling;
      last.after(note);
    }
    markNear();
    const count = Object.keys(Notes.all()).length;
    $('notes-count').hidden = !count;
    $('notes-count').textContent = count;
    $('note-tip').hidden = count > 0 || localStorage.getItem(TIP_KEY) === 'done';
    paintDots();
    renderNotebook();
  }

  const versesOf = (v, n) => (n.to ? `Verses ${v}–${n.to}` : `Verse ${v}`);
  // The notes about the verse being read: the only ones immersive mode shows.
  function markNear() {
    for (const n of $('text').querySelectorAll('.note-inline')) n.classList.toggle('near', Number(n.dataset.v) <= state.verse && state.verse <= Number(n.dataset.to));
  }

  // Study mode's side panel: this chapter's notes in verse order, and a way to add one where the reader is.
  function renderNotebook() {
    $('notebook-title').textContent = `Notes on ${B.chapterName(state.code, state.chapter)}`;
    $('notebook-add').textContent = `Add a note on verse ${state.verse}`;
    const items = [];
    for (const el of state.verseEls) {
      const n = Notes.get(keyOf(el.dataset.v));
      if (!n || !n.note.trim()) continue;
      const btn = document.createElement('button');
      btn.className = 'notebook-item' + (Number(el.dataset.v) === state.verse ? ' here' : '');
      btn.innerHTML = '<span class="note-ref"></span><span class="note-text"></span>';
      btn.querySelector('.note-ref').textContent = versesOf(el.dataset.v, n);
      btn.querySelector('.note-text').textContent = n.note.trim();
      btn.onclick = () => { goVerse(Number(el.dataset.v), false); openTools(el); };
      items.push(btn);
    }
    $('notebook-list').replaceChildren(...items);
    if (!items.length) $('notebook-list').textContent = 'Nothing written here yet.';
  }

  // The story dots under the scene show which verses carry a note or a highlight.
  function paintDots() {
    for (const dot of $('progress').children) {
      const n = Notes.get(`${state.code}.${dot.dataset.ref.replace(':', '.')}`);
      dot.dataset.mark = !n ? '' : n.note.trim() ? 'note' : n.color;
    }
  }

  // through: the last verse of a new note's range, if it is longer than the one verse
  function openTools(el, through) {
    if (selEl && selEl !== el) closeTools();
    hideSelbar();
    selEl = el;
    const n = Notes.get(keyOf(el.dataset.v)) || blank;
    markSwatch(n.color);
    const ta = $('tool-text');
    ta.value = n.note;
    const from = Number(el.dataset.v);
    $('tool-to').replaceChildren(...state.verseEls.slice(from - 1).map((_, i) => new Option(from + i, from + i)));
    $('tool-to').value = through || n.to || from;
    $('tool-from').textContent = `Verse ${from}`;
    $('tool-delete').hidden = !n.color && !n.note.trim();
    $('tool-status').textContent = '';
    el.classList.add('selected');
    paintNotes();
    el.after($('tools'));
    $('tools').hidden = false;
    autosize(ta);
    ta.focus({ preventScroll: true });
    ta.setSelectionRange(ta.value.length, ta.value.length);
    if (small()) { if (state.def) fitCanvas(); $('tools').scrollIntoView({ block: 'nearest' }); }
  }
  // the keyboard has come up over the page: keep what is being written above it
  if (window.visualViewport) visualViewport.addEventListener('resize', () => {
    if (!selEl || !small()) return;
    const under = $('tools').getBoundingClientRect().bottom + 8 - visualViewport.offsetTop - visualViewport.height;
    if (under > 0) scrollBy(0, under);
  });
  function closeTools() {
    if (!selEl) return;
    const el = selEl;
    selEl = null;
    $('tools').hidden = true;
    el.classList.remove('selected');
    document.body.append($('tools'));
    paintNotes();
    if (small() && state.mode === 'immersive') { scrollTo(0, 0); if (state.def) fitCanvas(); }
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
  let toastTimer = 0;
  function toast(text, undo) {
    $('toast-text').textContent = text;
    $('toast-undo').hidden = !undo;
    $('toast-undo').onclick = () => { $('toast').hidden = true; undo(); };
    $('toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('toast').hidden = true; }, 6000);
  }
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
    goVerse(Number(el.dataset.v), true);
    for (const v of state.verseEls) v.classList.toggle('picked', v === el); // on a phone, this brings its pencil
  });
  $('text').addEventListener('keydown', (e) => {
    const el = e.target.closest('.v');
    if (el && e.key === 'Enter') { e.preventDefault(); goVerse(Number(el.dataset.v), true); }
  });
  $('tools').addEventListener('click', (e) => {
    const sw = e.target.closest('[data-color]');
    if (sw) { markSwatch(sw.dataset.color); saveSelected({ color: sw.dataset.color }); $('tool-text').focus({ preventScroll: true }); }
  });
  $('tool-text').addEventListener('input', (e) => { autosize(e.target); saveSelected({ note: e.target.value, to: Number($('tool-to').value) }); });
  $('tool-to').onchange = () => saveSelected({ to: Number($('tool-to').value) });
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
    else if (e.target.closest('#sel-note')) openTools(verses[0], verses.length > 1 ? Number(verses[verses.length - 1].dataset.v) : 0);
  });

  // ------------------------------------------------------------ the notes drawer
  function openDrawer() {
    closeTools();
    closeView();
    $('drawer-body').replaceChildren();
    renderNotes($('drawer-body'));
    $('drawer').hidden = $('scrim').hidden = false;
    $('drawer-close').focus();
  }
  const closeDrawer = () => {
    if ($('drawer').contains(document.activeElement)) $('open-notes').focus();
    $('drawer').hidden = $('scrim').hidden = true;
  };

  // ------------------------------------------------------------ view: how the page looks and turns
  const VIEW_KEY = 'illumined.view';
  const MODE_ABOUT = { immersive: ['Immersive', 'One verse at a time, under its scene'], read: ['Read', 'Scroll the whole chapter beside the scene'], study: ['Study', 'The chapter beside your notes'] };
  const MODE_ABOUT_SMALL = { read: ['Read', 'The whole chapter, under its scene'], study: ['Study', 'The chapter and your notes, without the scene'] };
  const view = Object.assign({ size: 100, dark: false }, stored(VIEW_KEY, {}));
  function applyView() {
    document.documentElement.style.setProperty('--text-scale', view.size / 100);
    document.documentElement.dataset.theme = view.dark ? 'dark' : 'light';
    tint();
    localStorage.setItem(VIEW_KEY, JSON.stringify(view));
    if (state.seg && !atHome() && state.mode !== 'immersive') centerVerse(state.verse, false);
  }
  function look(patch) { Object.assign(view, patch); applyView(); }
  // A small menu under its button, so each change can be seen on the page behind it.
  function openView() {
    closeTools();
    const panel = $('view-panel');
    const { cards, about, sizes } = Home.readingControls(forHome);
    sizes.prepend('Text size');
    panel.replaceChildren(cards, about, sizes);
    panel.hidden = false;
    const at = $('open-view').getBoundingClientRect(), middle = at.left + at.width / 2 - panel.offsetWidth / 2;
    panel.style.left = `${Math.max(16, Math.min(innerWidth - panel.offsetWidth - 16, middle))}px`;
    $('open-view').setAttribute('aria-expanded', 'true');
    $('modes').querySelector('[aria-pressed="true"]').focus();
  }
  function closeView() {
    if ($('view-panel').contains(document.activeElement)) $('open-view').focus();
    $('view-panel').hidden = true;
    $('view-panel').replaceChildren(); // settings has the same controls
    $('open-view').setAttribute('aria-expanded', 'false');
  }
  document.addEventListener('pointerdown', (e) => { if (!$('view-panel').hidden && !e.target.closest('#view-panel, #open-view')) closeView(); });
  // Settings opens over whatever you were doing, and closing it goes back there.
  let cameFrom = false;
  const inSettings = () => atHome() && page === 'settings';
  function openSettings() { cameFrom = true; showPage('settings'); }
  function closeSettings() { if (cameFrom) history.back(); else showPage('home'); cameFrom = false; }

  // ------------------------------------------------------------ the notes panel
  async function renderNotes(body) {
    const order = new Map(B.books.map((b, i) => [b.code, i]));
    const entries = Object.entries(Notes.all()).map(([key, n]) => {
      const [code, c, v] = key.split('.');
      return { key, code, c: Number(c), v: Number(v), n };
    }).sort((a, b) => order.get(a.code) - order.get(b.code) || a.c - b.c || a.v - b.v);
    await Promise.all([...new Set(entries.map((e) => e.code))].map((code) => B.load(code)));

    if (!entries.length) {
      body.innerHTML = `<div class="notes-empty"><p>No notes yet.</p><p>Tap a verse and then the pencil beside it, or select words to highlight them. Your notes gather here.</p></div>`;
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
          btn.querySelector('.note-ref').textContent = `${e.c}:${e.v}${e.n.to ? `–${e.n.to}` : ''} · ${new Date(e.n.updated).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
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
  }

  // ------------------------------------------------------------ wiring
  Library.start({ here: () => (atHome() ? null : state), go: forHome.go, actions });
  $('open-picker').onclick = () => { closeTools(); closeDrawer(); Library.open(); };
  $('open-home').onclick = $('brand').onclick = () => showPage('home');
  $('open-plan').onclick = () => showPage('plan');
  $('open-scenes').onclick = () => showPage('scenes');
  $('open-view').onclick = () => ($('view-panel').hidden ? openView() : closeView());
  $('open-settings').onclick = () => (inSettings() ? closeSettings() : openSettings());
  $('scrim').onclick = closeDrawer;
  $('open-notes').onclick = openDrawer;
  $('drawer-close').onclick = closeDrawer;
  $('prev').onclick = () => turnTo(neighbour(-1));

  $('next').onclick = finish;
  const toggleFull = () => (isWide() ? closeWide() : small() ? openWide() : document.fullscreenElement ? document.exitFullscreen() : $('frame').requestFullscreen());
  $('expand').onclick = toggleFull;
  $('pause').onclick = () => setPaused(!paused);
  $('step-back').onclick = () => step(-1);
  $('step-on').onclick = () => step(1);
  $('step-note').onclick = () => openTools(state.verseEls[state.verse - 1]);
  $('notebook-add').onclick = () => openTools(state.verseEls[state.verse - 1]);
  $('mark-unread').onclick = markUnread;
  addEventListener('pagehide', savePlace);

  // ------------------------------------------------------------ debug: flagging scenes to redesign
  function renderFlag() {
    const on = Flags.on() && !!state.def, flagged = on && Flags.has(state.def.id);
    $('flag').hidden = !on;
    $('flag').textContent = flagged ? 'Flagged for redesign' : 'Flag scene';
    $('flag').setAttribute('aria-pressed', String(flagged));
  }
  function flagScene() {
    Flags.toggle(state.def.id, `${B.label(state.seg)}, ${state.seg.title}`);
    renderFlag();
  }
  $('flag').onclick = flagScene;

  // Everything there is to do from here, and its key. The box in the header lists these; the keys run them.
  function actions() {
    const shown = (change) => () => { change(); if (inSettings()) forHome.redraw(); if (!$('view-panel').hidden) openView(); };
    const n = !atHome() && (Notes.get(keyOf(state.verse)) || blank), plan = Plans.current();
    return [
      ...(atHome() ? [] : [
        { label: 'Finish chapter', also: 'mark as read done', key: 'd', run: finish },
        { label: 'Reading view and text size', also: 'layout mode bigger smaller', key: 'a', run: openView },
        { label: 'Write a note', also: 'add', key: 'n', run: () => openTools(state.verseEls[state.verse - 1]) },
        { label: 'Highlight this verse', also: 'colour color', key: 'h', run() { // each press takes the next colour, then none
          const cycle = ['', ...Notes.COLORS];
          saveVerse(state.verse, { color: cycle[(cycle.indexOf(n.color) + 1) % cycle.length] });
          paintNotes();
        } },
        neighbour(1) && { label: 'Next chapter', key: ']', run: () => turnTo(neighbour(1)) },
        neighbour(-1) && { label: 'Previous chapter', key: '[', run: () => turnTo(neighbour(-1)) },
        !$('mark-unread').hidden && { label: $('mark-unread').textContent, also: 'chapter', run: markUnread },
        state.def && state.mode !== 'study' && { label: paused ? 'Play the scene' : 'Pause the scene', also: 'stop animation', key: 'p', run: () => setPaused(!paused) },
        Flags.on() && state.def && { label: Flags.has(state.def.id) ? 'Unflag this scene' : 'Flag this scene', also: 'debug redesign', key: 'x', run: flagScene },
        state.def && state.mode !== 'study' && { label: 'Full screen', key: 'f', run: toggleFull },
      ]),
      !(atHome() && page === 'home') && { label: 'Home', also: 'go', key: 'g', run: () => showPage('home') },
      { label: 'Unread chapters', also: 'left progress see', key: 'u', run: () => Library.open({ on: 'unread' }) },
      { label: 'What you’ve read', also: 'progress chapters whole bible see', key: 'r', run: () => Library.open({ on: 'read' }) },
      { label: 'All scenes', also: 'painted pictures stories gallery see', key: 'e', run: () => showPage('scenes') },
      { label: 'History', also: 'calendar days read past log', key: 'c', run: () => showPage('history') },
      { label: plan ? 'Your plan' : 'Choose a plan', also: 'reading see today start new', key: 'y', run: () => showPage('plan') },
      plan && { label: 'Change plan', also: 'reading start new', run: () => showPage('new-plan') },
      { label: 'All your notes', also: 'list see search', key: 'l', run: openDrawer },
      Account.ready() && (Account.email() ? { label: 'Sign out', also: 'account google log', run: forHome.signOut } : { label: 'Sign in with Google', also: 'account log login sync', run: forHome.signIn }),
      { label: 'Settings', also: 'account profile reading view text size colours save load copy export import backup delete', key: 's', run: () => (inSettings() ? closeSettings() : openSettings()) },
      ...MODES.map((m, i) => ({ label: `${MODE_ABOUT[m][0]} view`, also: 'mode how to', key: String(i + 1), run: shown(() => setMode(m)) })),
      { label: view.dark ? 'Light colours' : 'Dark colours', also: 'mode theme night', key: 't', run: shown(() => look({ dark: !view.dark })) },
      view.size < 180 && { label: 'Larger text', also: 'bigger size', key: '+', run: shown(() => look({ size: view.size + 10 })) },
      view.size > 80 && { label: 'Smaller text', also: 'size', key: '-', run: shown(() => look({ size: view.size - 10 })) },
    ].filter(Boolean);
  }

  addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if ($('picker').open) $('picker').close(); else $('open-picker').click();
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey || $('picker').open || e.target.closest('textarea')) return;
    if ([' ', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key)) byKeys(false); // the browser scrolls
    const reading = !atHome() && $('drawer').hidden && $('view-panel').hidden;
    if (e.key === 'Escape' && isWide()) { closeWide(); return; }
    if (e.key === 'Escape') { if (inSettings() && $('drawer').hidden) closeSettings(); closeTools(); closeDrawer(); closeView(); hideSelbar(); return; }
    if (Keys.isArrow(e) && !reading) { Keys.move(!$('view-panel').hidden ? $('view-panel') : !$('drawer').hidden ? $('drawer') : $('home-page'), e); return; }
    if (e.target.closest('input, select')) return;
    if (e.key === '/' || e.key === '?') { e.preventDefault(); closeTools(); closeDrawer(); closeView(); Library.open({ query: e.key === '?' ? '?' : '' }); return; }
    if (!$('drawer').hidden) return;
    if (e.key === 'Enter' && e.target === document.body && atHome() && $('continue')) { e.preventDefault(); $('continue').click(); return; }
    // up and down go verse by verse; left and right turn the page, which in immersive mode is a verse
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      keyVerse(Math.max(1, Math.min(state.verseEls.length, state.verse + (e.key === 'ArrowDown' ? 1 : -1))));
      return;
    }
    const turn = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (turn && state.mode === 'immersive') { step(turn); return; }
    if (turn) { if (neighbour(turn)) turnTo(neighbour(turn)); return; }
    const key = e.key === '=' ? '+' : e.key.toLowerCase(), action = actions().find((a) => a.key === key);
    if (action) { e.preventDefault(); action.run(); }
  });

  // The address says where we are: a passage (#MAR.4.35), or home.
  // The address as it was asked for: by the time the event comes, saving the place may have written over it.
  function route(e) {
    const hash = e ? new URL(e.newURL).hash : location.hash;
    const m = /^#([1-3A-Z]{3})\.(\d+)(?:\.(\d+))?$/.exec(hash);
    if (m && B.book(m[1])) openChapter(m[1], Number(m[2]), m[3] ? Number(m[3]) : 0);
    else showPage(['#plan', '#new-plan', '#history', '#scenes', '#settings'].includes(hash) ? hash.slice(1) : 'home');
  }
  addEventListener('hashchange', route);
  applyView();
  setMode(MODES.includes(localStorage.getItem(MODE_KEY)) ? localStorage.getItem(MODE_KEY) : 'immersive');
  if (!location.hash) history.replaceState(null, '', '#home');
  paintNotes(); // the count in the header
  route();
  requestAnimationFrame(loop);
  Account.start({ place: forHome.place, setPlace, refresh, toast, redraw: forHome.redraw });
})();
