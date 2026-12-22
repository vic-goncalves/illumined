// The home page: the one thing to read now, the reading plan, and where the reader has been.
// Also the plan's two pages, choosing one and the one being followed, and the history of what was read when.
// app is what they need from the reader; see `forHome` in app.js.
(function (root) {
  'use strict';
  const B = root.Bible, Plans = root.Plans, Progress = root.Progress, Account = root.Account, Flags = root.Flags;
  // what there is to choose from: name, its books (first and last), and a comfortable number of chapters a day
  const CHOICES = [['The Gospel of Mark', 'MAR', 'MAR', 1], ['The four Gospels', 'MAT', 'JOH', 2], ['Psalms', 'PSA', 'PSA', 2], ['The New Testament', 'MAT', 'REV', 3], ['The whole Bible', 'GEN', 'REV', 4]];

  function h(tag, props, ...children) {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...children.filter(Boolean));
    return el;
  }
  const button = (text, onclick, className = 'btn outline', props) => h('button', { type: 'button', textContent: text, onclick, className, ...props });
  const show = (day, options) => new Date(`${day}T12:00:00`).toLocaleDateString(undefined, options);
  const plural = (n, word) => `${n.toLocaleString()} ${word}${n === 1 ? '' : 's'}`;
  const date = (day, today) => show(day, { weekday: 'long', month: 'long', day: 'numeric', year: day.slice(0, 4) === today.slice(0, 4) ? undefined : 'numeric' });
  const readCount = (plan) => plan.items.filter((i) => i.doneAt).length;

  // A picture of the passage: its scene, or for a story without one, the book's name set large.
  function art(code, chapter, verse) {
    const still = B.still(B.segmentAt(code, chapter, verse));
    return still ? h('img', { src: still, alt: '', width: 480, height: 270 }) : h('span', { className: 'no-art', ariaHidden: 'true', textContent: B.book(code).name });
  }
  const tile = (r, onclick) => h('button', { className: 'tile', onclick }, art(r.code, r.chapter, r.verse), h('strong', { textContent: B.chapterName(r.code, r.chapter) }), h('small', { textContent: Progress.isRead(r.code, r.chapter) ? '✓ Read' : `Verse ${r.verse}` }));

  // ------------------------------------------------------------ the page
  // name: 'home', 'plan', 'new-plan', 'history', 'scenes', or 'settings'
  function render(page, app, name) {
    if (name === 'home') { renderHome(page, app); return; }
    const body = h('div', {}), title = { plan: renderCurrent, 'new-plan': renderChoose, history: renderHistory, scenes: renderScenes, settings: renderSettings }[name](body, app);
    page.replaceChildren(h('div', { className: ['history', 'scenes', 'settings'].includes(name) || (name === 'plan' && Plans.current()) ? 'narrow wide' : 'narrow' }, name === 'settings' && button('Done', app.closeSettings, 'btn primary', { id: 'close-settings' }), name === 'history' && button('← Home', () => app.open('home'), 'btn ghost back'), name === 'new-plan' && Plans.current() && button('← Plan', () => app.open('plan'), 'btn ghost back'), h('h1', { textContent: title }), body));
  }

  function renderHome(page, app) {
    const today = app.today(), plan = Plans.current(), place = app.place(), now = nextUp(plan, place, today);
    const recent = app.recents().filter((r) => r.code !== now.code || r.chapter !== now.chapter).slice(0, 4);
    page.replaceChildren(hero(app, now), homePlan(app, plan));
    const { read, all } = Progress.total();
    if (read) page.append(row('The whole Bible', `${read.toLocaleString()} of ${all.toLocaleString()} chapters read`, read / all, button('See progress', () => app.openBible('read'), 'btn outline', { id: 'see-bible' })));
    if (recent.length || read) page.append(h('section', { className: 'home-section', id: 'recents' }, h('div', { className: 'section-head' }, h('h2', { textContent: recent.length ? 'Jump back in' : 'What you’ve read' }), read > 0 && button('History', () => app.open('history'), 'btn outline', { id: 'see-history' })), h('div', { className: 'tiles' }, ...recent.map((r) => tile(r, () => app.go(r.code, r.chapter, r.verse))))));
    if (Account.ready() && !Account.email()) page.append(accountRow(app)); // an invitation only, as with the plan
  }

  const GOOGLE = '<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.2 5.5-4.8 7.2l7.7 6C44.4 38 47 31.8 47 24.6z"/><path fill="#FBBC05" d="M10.5 28.6a14.5 14.5 0 0 1 0-9.2l-8-6.2a24 24 0 0 0 0 21.6l8-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-8 6.2C6.5 42.6 14.6 48 24 48z"/></svg>';
  function accountRow(app) {
    if (Account.email()) return row('Signed in', `${Account.email()} · ${Account.saved() ? '✓ Saved' : 'Not saved yet'}`, null, button('Sign out', app.signOut, 'btn outline', { id: 'sign-out' }));
    const signIn = button('Sign in with Google', app.signIn, 'btn outline google', { id: 'sign-in' });
    signIn.insertAdjacentHTML('afterbegin', GOOGLE);
    return row('Read on any device', 'Your place, plan and notes will follow you.', null, signIn);
  }

  // What to read now: today's reading, else the next one if today's is done, else the last place, else the beginning.
  function nextUp(plan, place, today) {
    const due = Plans.due(today), item = plan && (due[0] || plan.items.find((i) => !i.doneAt));
    if (item) return { ...item, plan, eyebrow: due.length > 1 ? `Today’s reading · ${due.length} chapters left` : due.length ? 'Today’s reading' : 'Done for today. Next up', button: due.length ? 'Read' : 'Read ahead' };
    if (place) return { code: place.code, chapter: place.chapter, verse: place.verse, eyebrow: 'Where you left off', button: 'Continue' };
    return { code: 'GEN', chapter: 1, verse: 1, eyebrow: 'Start here', button: 'Start reading' };
  }

  function hero(app, now) {
    const verse = now.plan ? app.verseIn(now) : now.verse, begun = now.plan && verse > now.from;
    const title = now.plan ? B.rangeLabel(now) : `${B.chapterName(now.code, now.chapter)}${verse > 1 ? `:${verse}` : ''}`;
    const still = B.still(B.segmentAt(now.code, now.chapter, verse));
    return h('section', { className: `hero${still ? '' : ' plain'}` }, still && h('img', { src: still, alt: '' }), h('div', { className: 'hero-text' },
      h('small', { textContent: now.eyebrow }), h('h1', { textContent: title }), h('p', { textContent: B.segmentAt(now.code, now.chapter, verse).title }),
      button(begun ? 'Continue' : now.button, () => (now.plan ? app.read(now) : app.go(now.code, now.chapter, verse)), 'btn primary large', { id: 'continue' })));
  }

  // One line: what it is, how far along, and where it leads.
  function row(title, detail, share, action) {
    const fill = h('span', { className: 'bar-fill' });
    fill.style.width = `${share * 100}%`;
    return h('section', { className: 'plan-row' }, h('div', {}, h('strong', { textContent: title }), h('small', { textContent: detail }), share !== null && h('span', { className: 'bar-track' }, fill)), action);
  }

  // ------------------------------------------------------------ choosing a plan: what, how much, start
  // One of several, as a row of buttons. options: [value, label]. Returns the row; `pick` marks one.
  function pills(options, onpick, label) {
    const row = h('div', { className: 'pills', role: 'group', ariaLabel: label }, ...options.map(([value, text]) => button(text, () => { row.pick(value); onpick(value); }, 'pill', { value })));
    row.pick = (value) => { for (const b of row.children) b.setAttribute('aria-pressed', String(b.value === String(value))); };
    return row;
  }
  const paceRow = (perDay, onpick) => { const row = pills([1, 2, 3, 4, 5].map((n) => [n, n]), onpick, 'Chapters a day'); row.pick(perDay); return row; };
  const chapters = (books) => books.flatMap((b) => b.verses.map((to, i) => ({ code: b.code, chapter: i + 1, from: 1, to })));
  const between = (first, last) => B.books.slice(B.books.indexOf(B.book(first)), B.books.indexOf(B.book(last)) + 1);

  function renderChoose(body, app) {
    let books = [], name = '', perDay = 1;
    const mine = new Set(), today = app.today(), sum = h('p', { id: 'plan-sum', ariaLive: 'polite' }), start = button('Start', begin, 'btn primary large', { id: 'start-plan' });
    const pace = paceRow(1, (n) => { perDay = Number(n); update(); });
    const own = h('div', { className: 'book-chips', hidden: true }, ...B.books.map((b) => button(b.name, (e) => {
      if (!mine.delete(b)) mine.add(b);
      e.target.setAttribute('aria-pressed', String(mine.has(b)));
      choose(null);
    }, 'pill', { ariaPressed: 'false' })));
    const list = h('div', { className: 'choices', role: 'group', ariaLabel: 'What to read' }, ...CHOICES.map((c) => choice(c[0], plural(chapters(between(c[1], c[2])).length, 'chapter'), () => choose(c))), choice('Choose books', 'Pick any you like', () => choose(null)));
    function choice(title, detail, onclick) { return h('button', { type: 'button', className: 'choice', onclick }, h('strong', { textContent: title }), h('small', { textContent: detail })); }
    // c: one of CHOICES, or null for the reader's own books
    function choose(c) {
      [...list.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === (c ? CHOICES.indexOf(c) : CHOICES.length))));
      own.hidden = !!c;
      books = c ? between(c[1], c[2]) : B.books.filter((b) => mine.has(b));
      name = c ? c[0] : books.length > 3 ? `${books[0].name} and ${books.length - 1} more` : books.map((b) => b.name).join(', ');
      if (c) { perDay = c[3]; pace.pick(perDay); }
      update();
    }
    function update() {
      const n = chapters(books).length;
      start.disabled = !n;
      sum.textContent = n ? `You’ll finish on ${show(Plans.addDays(today, Math.ceil(n / perDay) - 1), { month: 'long', day: 'numeric', year: 'numeric' })}. Miss a day? It waits for you.` : 'Tap the books you want to read.';
    }
    function begin() {
      const undo = Plans.start(name, perDay, chapters(books));
      app.open('plan');
      app.changed(`${name} started`, undo);
    }
    body.append(h('h3', { textContent: 'What would you like to read?' }), list, own, h('h3', { textContent: 'Chapters a day' }), pace, h('div', { className: 'plan-start' }, sum, start));
    choose(CHOICES[0]);
    return 'Choose a plan';
  }

  // ------------------------------------------------------------ the plan's chapters, to tick: on Home for today, on the plan for every day
  function tick(app, item) {
    const label = B.rangeLabel(item);
    if (item.doneAt) {
      const reading = Progress.isRead(item.code, item.chapter) && Progress.unread(item.code, item.chapter), undo = Plans.reopen(item.code, item.chapter);
      app.changed(`${label} is unticked`, () => { undo(); if (reading) reading.undo(); });
      return;
    }
    const id = Progress.mark(item.code, item.chapter, item.from, item.to), undo = Plans.complete(item.code, item.chapter, Date.now());
    app.changed(`${label} done`, () => { Progress.remove(id); undo(); });
  }
  const list = (app, items) => h('ul', { className: 'checklist' }, ...items.map((item) => {
    const label = B.rangeLabel(item);
    return h('li', { className: item.doneAt ? 'done' : '' }, h('button', { className: 'tick', role: 'checkbox', ariaChecked: String(!!item.doneAt), ariaLabel: `${label} read`, onclick: () => tick(app, item) }),
      h('button', { className: 'item', onclick: () => app.read(item) }, h('span', { textContent: label })));
  }));
  // What was read today stays under today, ticked.
  function todays(plan, today) {
    const days = Plans.schedule(today);
    return plan.items.filter((i) => (i.doneAt ? Plans.dayOf(i.doneAt) : days.get(i.id)) === today);
  }
  // A row with its chapters under it. The same card on Home and on the plan, for today; other days are plain.
  function dayCard(app, items, title, detail, share = null, action = null) {
    const card = row(title, detail, share, action);
    if (items.length) card.append(list(app, items));
    return card;
  }
  function plainDay(...args) {
    const card = dayCard(...args);
    card.classList.add('plain');
    return card;
  }
  // On Home: today's part, and the way to the rest.
  function homePlan(app, plan) {
    if (!plan) return row('Read a little every day', 'Choose what to read. Each day’s part will be waiting here.', null, button('Choose a plan', () => app.open('plan'), 'btn outline', { id: 'choose-plan' }));
    const items = todays(plan, app.today()), done = readCount(plan), total = plan.items.length;
    const title = items.some((i) => !i.doneAt) ? 'Today' : done === total ? 'Plan finished' : 'Done for today';
    return dayCard(app, items, title, `${plan.name} · ${done} of ${total} read`, done / total, button('See plan', () => app.open('plan'), 'btn outline', { id: 'see-plan' }));
  }

  // ------------------------------------------------------------ the plan being followed: today, then the days after it, each a list to tick
  let showAll = false;
  function renderCurrent(body, app) {
    const plan = Plans.current();
    if (!plan) return renderChoose(body, app);
    const today = app.today(), days = Plans.schedule(today), done = readCount(plan), total = plan.items.length, last = [...days.values()].filter(Boolean).sort().pop();
    const now = todays(plan, today), before = plan.items.filter((i) => i.doneAt && !now.includes(i));
    const next = now.find((i) => !i.doneAt), later = new Map(); // later: day -> its passages
    for (const i of plan.items) if (!i.doneAt && !now.includes(i)) later.set(days.get(i.id), [...(later.get(days.get(i.id)) || []), i]);
    const left = now.filter((i) => !i.doneAt).length, tomorrow = Plans.addDays(today, 1);
    body.append(h('p', { className: 'quiet', textContent: `${done === total ? '✓ Finished · ' : ''}${done} of ${total} read${last ? ` · finishes ${show(last, { month: 'long', day: 'numeric', year: 'numeric' })}` : ''}` }));
    if (now.length) body.append(dayCard(app, now, 'Today', `${date(today, today)} · ${left ? `${plural(left, 'chapter')} to read` : '✓ Done'}`, null, next && button('Read', () => app.read(next), 'btn primary', { id: 'read-today', ariaLabel: `Read ${B.rangeLabel(next)}` })));
    for (const [day, items] of [...later].slice(0, showAll ? later.size : 3)) body.append(day === tomorrow ? plainDay(app, items, 'Tomorrow', date(day, today)) : plainDay(app, items, date(day, today), ''));
    if (showAll && before.length) body.append(plainDay(app, before, 'Already read', plural(before.length, 'chapter')));
    if (!showAll && (later.size > 3 || before.length)) body.append(button(`Show all ${total}`, () => { showAll = true; app.redraw(); }, 'btn ghost more'));
    body.append(row('Chapters a day', 'Change it whenever you like', null, paceRow(plan.perDay, (n) => app.changed(`${plural(Number(n), 'chapter')} a day from now on`, Plans.setPace(Number(n))))),
      h('div', { className: 'plan-foot' }, button(done === total ? 'Choose another' : 'Change plan', () => app.open('new-plan')),
        button('Stop plan', () => { const undo = Plans.stop(); app.open('home'); app.changed('Plan stopped. What you’ve read is kept', undo); }, 'btn danger')));
    return plan.name;
  }

  // ------------------------------------------------------------ the history: the past year at a glance, then day by day
  function renderHistory(body, app) {
    const today = app.today(), yesterday = Plans.addDays(today, -1), days = new Map(); // day -> its chapters, each once
    for (const r of Progress.all().sort((a, b) => b.at - a.at)) {
      const day = Plans.dayOf(r.at), items = days.get(day) || days.set(day, []).get(day);
      if (!items.some((i) => i.code === r.code && i.chapter === r.chapter)) items.unshift(r);
    }
    if (!days.size) { body.append(h('p', { className: 'quiet', textContent: 'Chapters you finish will show here, day by day.' })); return 'History'; }
    body.append(year(days, today));
    for (const [day, items] of [...days].slice(0, showAll ? days.size : 14)) {
      const known = day === today ? 'Today' : day === yesterday ? 'Yesterday' : '', count = plural(items.length, 'chapter');
      body.append(h('section', { className: 'plan-row plain past' }, h('div', {}, h('strong', { textContent: known || date(day, today) }), h('small', { textContent: known ? `${date(day, today)} · ${count}` : count })),
        h('div', { className: 'pills' }, ...items.map((r) => button(B.chapterName(r.code, r.chapter), () => app.go(r.code, r.chapter, 1), 'pill')))));
    }
    if (!showAll && days.size > 14) body.append(button(`Show all ${days.size} days`, () => { showAll = true; app.redraw(); }, 'btn ghost more'));
    return 'History';
  }
  // A square a day, a column a week, ending with this one. The more was read, the deeper the colour.
  function year(days, today) {
    const weekday = new Date(`${today}T12:00:00`).getDay(), first = Plans.addDays(today, -(52 * 7 + weekday)), squares = [], months = [];
    let read = 0;
    for (let i = 0; i <= 52 * 7 + weekday; i++) {
      const day = Plans.addDays(first, i), n = (days.get(day) || []).length, s = h('i', { title: `${date(day, today)}: ${n ? plural(n, 'chapter') : 'nothing read'}` });
      if (n) { s.dataset.times = n > 3 ? 3 : n > 1 ? 2 : 1; read++; }
      squares.push(s);
      // named over the first full week of each month
      if (i % 7 === 0) months.push(h('span', { textContent: Number(day.slice(8)) <= 7 ? show(day, { month: 'short' }) : '' }));
    }
    return h('section', { className: 'plan-row year' }, h('div', {}, h('strong', { textContent: 'The past year' }), h('small', { textContent: `You read on ${plural(read, 'day')}` })),
      h('div', { className: 'weeks', ariaHidden: 'true' }, h('div', { className: 'months' }, ...months), h('div', { className: 'map-squares' }, ...squares)));
  }

  // ------------------------------------------------------------ settings: the account, the colours, and what is kept
  // How to read and how large, for settings and for the menu beside a chapter's name.
  function readingControls(app) {
    const cards = h('div', { className: 'mode-cards', id: 'modes', role: 'group', ariaLabel: 'Reading view' }, ...app.modes().map(([mode, name]) => {
      const card = button('', () => { app.setMode(mode); update(); }, '');
      card.dataset.mode = mode;
      card.append(h('span', { className: `mode-art ${mode}`, ariaHidden: 'true' }, h('i', {}), h('i', {})), name);
      return card;
    }));
    const resize = (by) => { app.look({ size: app.view().size + by }); update(); };
    const about = h('p', {}), size = h('output', { id: 'size' }), smaller = button('A', () => resize(-10), 'btn outline', { id: 'smaller', ariaLabel: 'Smaller text' }), larger = button('A', () => resize(10), 'btn outline', { id: 'larger', ariaLabel: 'Larger text' });
    function update() {
      for (const card of cards.children) card.setAttribute('aria-pressed', String(card.dataset.mode === app.mode()));
      about.textContent = app.modes().find(([mode]) => mode === app.mode())[2];
      size.textContent = `${app.view().size}%`;
      smaller.disabled = app.view().size <= 80; larger.disabled = app.view().size >= 180;
    }
    update();
    return { cards, about, sizes: h('div', { className: 'sizes' }, smaller, size, larger) };
  }
  // ------------------------------------------------------------ how much of the Bible is painted: every book, story by story
  const SHOWN = { all: 'All books', started: 'In progress', done: 'Finished', none: 'Not started' };
  let shownBooks = 'all';
  const openBooks = new Set(); // which books are open, for as long as the page is
  const tracked = () => B.books.map((book) => {
    const stories = B.segments(book.code).map((seg) => ({ seg, verses: B.refs(seg).length })), painted = stories.filter(({ seg }) => seg.scene);
    return { book, stories, painted, verses: sum(stories), done: sum(painted), state: painted.length === stories.length ? 'done' : painted.length ? 'started' : 'none' };
  });
  const sum = (stories) => stories.reduce((n, { verses }) => n + verses, 0);
  const share = (part, all) => (part && part / all < 0.01 ? 'under 1%' : `${Math.floor((part / all) * 100)}%`);

  function renderScenes(body, app) {
    const books = tracked(), total = (key) => books.reduce((n, b) => n + b[key], 0), stories = books.flatMap((b) => b.stories), painted = books.flatMap((b) => b.painted);
    const verses = total('verses'), done = total('done'), flagged = painted.filter(({ seg }) => Flags.has(seg.scene)).length;
    body.append(row(`${share(done, verses)} of the Bible painted`, `${done.toLocaleString()} of ${verses.toLocaleString()} verses · ${painted.length} of ${stories.length} stories · ${plural(books.filter((b) => b.state === 'done').length, 'book')} finished${flagged ? ` · ${flagged} flagged` : ''}`, done / verses, null));
    const choose = pills(Object.entries(SHOWN).map(([value, label]) => [value, `${label} ${value === 'all' ? books.length : books.filter((b) => b.state === value).length}`]), (value) => { shownBooks = value; app.redraw(); }, 'Which books');
    choose.pick(shownBooks);
    body.append(choose);
    for (const [name, part] of [['Old Testament', books.slice(0, 39)], ['New Testament', books.slice(39)]]) {
      const listed = part.filter((b) => shownBooks === 'all' || b.state === shownBooks);
      if (listed.length) body.append(h('section', { className: 'home-section' }, h('div', { className: 'section-head' }, h('h2', { textContent: name }), h('small', { textContent: share(sum(part.flatMap((b) => b.painted)), sum(part.flatMap((b) => b.stories))) })), ...listed.map((b) => trackedBook(b, app))));
    }
    return 'Scenes';
  }

  // A book: its name, a strip with a block for each story (as wide as the story is long), and how far along it is. It opens to the stories.
  function trackedBook({ book, stories, painted, verses, done, state }, app) {
    const look = ({ seg }) => (!seg.scene ? '' : Flags.has(seg.scene) ? 'flagged' : 'painted');
    const strip = h('span', { className: 'strip', ariaHidden: 'true' }, ...stories.map((story) => {
      const block = h('i', { className: look(story), title: `${B.label(story.seg)}: ${story.seg.title}` });
      block.style.flexGrow = story.verses;
      return block;
    }));
    const count = state === 'done' ? '✓ Finished' : state === 'none' ? 'Not started' : `${painted.length} of ${stories.length} · ${share(done, verses)}`;
    const el = h('details', { className: `track ${state}`, open: openBooks.has(book.code) }, h('summary', {}, h('strong', { textContent: book.name }), strip, h('small', { textContent: count })));
    const fill = () => {
      if (el.open) openBooks.add(book.code); else openBooks.delete(book.code);
      if (el.open && el.children.length === 1) el.append(h('div', { className: 'tiles' }, ...stories.map((story) => trackedStory(book, story, app))));
    };
    el.addEventListener('toggle', fill);
    fill();
    return el;
  }
  function trackedStory(book, { seg, verses }, app) {
    const [chapter, verse] = B.parse(B.refs(seg)[0]), flagged = seg.scene && Flags.has(seg.scene);
    return h('button', { className: `tile ${seg.scene ? '' : 'unpainted'}`, onclick: () => app.go(book.code, chapter, verse) },
      seg.scene ? h('img', { src: B.still(seg), alt: '', width: 480, height: 270, loading: 'lazy' }) : h('span', { className: 'no-art', textContent: 'Not painted yet' }),
      h('strong', { textContent: seg.title }), h('small', { textContent: `${B.label(seg)} · ${plural(verses, 'verse')}${flagged ? ' · Flagged for redesign' : ''}` }));
  }

  function renderSettings(body, app) {
    const file = h('input', { type: 'file', accept: 'application/json', hidden: true, id: 'load-file', onchange: () => { if (file.files[0]) app.loadCopy(file.files[0]); } });
    const colours = pills([['light', 'Light'], ['dark', 'Dark']], (value) => app.look({ dark: value === 'dark' }), 'Colours');
    colours.pick(app.view().dark ? 'dark' : 'light');
    if (Account.ready()) body.append(accountRow(app));
    const { cards, about, sizes } = readingControls(app), reading = row('Reading view', '', null, cards), text = row('Text size', 'For the words you read.', null, sizes);
    reading.querySelector('small').replaceChildren(about);
    text.append(h('p', { className: 'sample', textContent: 'The Lord is my shepherd; I shall not want.' }));
    body.append(reading, text, row('Colours', 'For the whole app.', null, colours),
      row('Backup', 'Everything you have kept, as a file. Loading one adds to what is here.', null, h('div', { className: 'pair' }, button('Save', app.saveCopy, 'btn outline', { id: 'save-copy', ariaLabel: 'Save a backup' }), button('Load', () => file.click(), 'btn outline', { id: 'load-copy', ariaLabel: 'Load a backup' }))), file,
      row('Delete everything', `Your notes, plan and reading history, ${Account.email() ? 'here and in your account' : 'on this device'}.`, null, button('Delete', app.deleteAll, 'btn danger', { id: 'delete-all' })));
    const debug = pills([['on', 'On'], ['off', 'Off']], (value) => app.setDebug(value === 'on'), 'Debug'), flagged = Flags.count();
    debug.pick(Flags.on() ? 'on' : 'off');
    body.append(row('Debug', 'Shows a button on every scene to flag it for redesign.', null, debug));
    if (Flags.on() && flagged) body.append(row(`${plural(flagged, 'scene')} flagged`, 'Paste the list to Claude to have them redrawn.', null, button('Copy', app.copyFlags, 'btn outline', { id: 'copy-flags', ariaLabel: 'Copy the flagged scenes' })));
    return 'Settings';
  }

  root.Home = { render, readingControls, opened() { showAll = false; } };
})(window);
