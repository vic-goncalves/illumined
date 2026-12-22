// Highlights and notes, kept in this browser's localStorage. Keys look like "GEN.1.3".
// An entry may have `to`, the last verse its note is about (the colour is always the one verse's own).
// account.js copies them to the reader's account, if they have signed in.
(function (root) {
  'use strict';
  const KEY = 'illumined.notes.v1';
  const COLORS = ['gold', 'rose', 'sage', 'sky'];
  let all = {};
  try { all = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { all = {}; }

  function persist() { localStorage.setItem(KEY, JSON.stringify(all)); root.dispatchEvent?.(new Event('kept')); }

  // Keeps `to` only where it makes the note longer than its own verse and stays in the chapter.
  function tidy(key, { to, ...entry }) {
    const [code, chapter, from] = key.split('.');
    return entry.note.trim() && to > Number(from) && root.Bible.isRange({ code, chapter: Number(chapter), from: Number(from), to }) ? { ...entry, to } : entry;
  }

  const Notes = {
    COLORS,
    key: (code, c, v) => `${code}.${c}.${v}`,
    get: (key) => all[key] || null,
    all: () => all,
    // Saves a verse's highlight and note; an entry with neither is removed.
    set(key, entry) {
      const color = COLORS.includes(entry.color) ? entry.color : '';
      const note = String(entry.note || '').slice(0, 20000);
      if (!color && !note.trim()) delete all[key];
      else all[key] = tidy(key, { color, note, to: entry.to, updated: Date.now() });
      persist();
    },
    replace(notes) { all = {}; Notes.merge(notes); },
    // Merges an export's notes into the current notes; the newer copy of a verse wins. Returns the count imported.
    merge(incoming) {
      if (!incoming || typeof incoming !== 'object') throw new Error('This file is not a Pixel Bible notes export.');
      let n = 0;
      for (const [key, e] of Object.entries(incoming)) {
        if (!/^[1-3A-Z]{3}\.\d+\.\d+$/.test(key) || !e || typeof e !== 'object') continue;
        if (all[key] && all[key].updated >= (e.updated || 0)) continue;
        all[key] = tidy(key, { color: COLORS.includes(e.color) ? e.color : '', note: String(e.note || '').slice(0, 20000), to: e.to, updated: Number(e.updated) || Date.now() });
        n++;
      }
      persist();
      return n;
    },
  };
  root.Notes = Notes;
})(window);
