// What has been read: every range the reader has marked, kept in this browser's localStorage.
// Only an explicit mark is recorded here. Where the reader is (the saved place) is app.js's business.
(function (root) {
  'use strict';
  const KEY = 'illumined.read.v1';
  let events = []; // { id, code, chapter, from, to, at }, oldest first; from and to are inclusive verses
  try { events = JSON.parse(localStorage.getItem(KEY)) || []; } catch { events = []; }

  const persist = () => { localStorage.setItem(KEY, JSON.stringify(events)); root.dispatchEvent?.(new Event('kept')); };
  const within = (code, chapter) => events.filter((e) => e.code === code && e.chapter === chapter);

  root.Progress = {
    // Returns the new event's id, for undo. Reading a range again adds to the history, not to the coverage.
    mark(code, chapter, from, to) {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
      events.push({ id, code, chapter, from, to, at: Date.now() });
      persist();
      return id;
    },
    // Takes back the last reading of a chapter. Returns { at, undo }: when that reading was, and how to restore it.
    unread(code, chapter) {
      const before = root.Progress.times(code, chapter), marks = within(code, chapter), gone = [];
      while (marks.length && root.Progress.times(code, chapter) === before) {
        gone.push(marks.pop());
        events = events.filter((e) => !gone.includes(e));
      }
      persist();
      return { at: Math.min(...gone.map((e) => e.at)), undo: () => root.Progress.merge(gone) };
    },
    remove(id) { events = events.filter((e) => e.id !== id); persist(); },
    all: () => events,
    replace(marks) { events = []; root.Progress.merge(marks); },
    // Adds marks from an export, skipping those already here. Returns how many were added.
    merge(incoming) {
      const have = new Set(events.map((e) => e.id));
      const added = (Array.isArray(incoming) ? incoming : []).filter((e) => root.Bible.isRange(e) && typeof e.id === 'string' && e.at > 0 && !have.has(e.id));
      events = [...events, ...added].sort((a, b) => a.at - b.at);
      persist();
      return added.length;
    },
    // The last time all of from..to was covered by marks, or null if some of it never was.
    readAt(code, chapter, from, to) {
      const marks = within(code, chapter);
      let at = 0;
      for (let v = from; v <= to; v++) {
        const last = Math.max(0, ...marks.filter((e) => e.from <= v && v <= e.to).map((e) => e.at));
        if (!last) return null;
        at = Math.max(at, last);
      }
      return at;
    },
    // How many times the whole chapter has been read: as often as its least read verse.
    times(code, chapter) {
      const marks = within(code, chapter);
      if (!marks.length) return 0;
      return Math.min(...Array.from({ length: root.Bible.book(code).verses[chapter - 1] }, (_, i) => marks.filter((e) => e.from <= i + 1 && i + 1 <= e.to).length));
    },
    isRead: (code, chapter) => root.Progress.times(code, chapter) > 0,
    timesInWords: (n) => ['not read', 'read once', 'read twice'][n] || `read ${n} times`,
    chaptersRead: (book) => book.verses.filter((_, i) => root.Progress.isRead(book.code, i + 1)).length,
    total: () => ({ read: root.Bible.books.reduce((n, b) => n + root.Progress.chaptersRead(b), 0), all: root.Bible.books.reduce((n, b) => n + b.verses.length, 0) }),
    // How many different verses of the chapter have been read.
    count(code, chapter) {
      const verses = new Set();
      for (const e of within(code, chapter)) for (let v = e.from; v <= e.to; v++) verses.add(v);
      return verses.size;
    },
  };
})(globalThis);
