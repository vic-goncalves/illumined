// Highlights and notes, kept in this browser's localStorage. Keys look like "GEN.1.3".
// shortcut: localStorage only; clearing site data loses notes unless exported. Add sync if needed across devices.
(function (root) {
  'use strict';
  const KEY = 'illumined.notes.v1';
  const COLORS = ['gold', 'rose', 'sage', 'sky'];
  let all = {};
  try { all = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { all = {}; }

  function persist() { localStorage.setItem(KEY, JSON.stringify(all)); }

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
      else all[key] = { color, note, updated: Date.now() };
      persist();
    },
    exportJson: () => JSON.stringify({ app: 'illumined', version: 1, notes: all }, null, 2),
    // Merges an export into the current notes; the newer copy of a verse wins. Returns the count imported.
    importJson(text) {
      const data = JSON.parse(text);
      const incoming = data && data.notes;
      if (!incoming || typeof incoming !== 'object') throw new Error('This file is not an Illumined notes export.');
      let n = 0;
      for (const [key, e] of Object.entries(incoming)) {
        if (!/^[1-3A-Z]{3}\.\d+\.\d+$/.test(key) || !e || typeof e !== 'object') continue;
        if (all[key] && all[key].updated >= (e.updated || 0)) continue;
        all[key] = { color: COLORS.includes(e.color) ? e.color : '', note: String(e.note || '').slice(0, 20000), updated: Number(e.updated) || Date.now() };
        n++;
      }
      persist();
      return n;
    },
  };
  root.Notes = Notes;
})(window);
