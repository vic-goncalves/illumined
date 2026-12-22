// Brings two copies of what the reader has kept together. Knows nothing of accounts or the network.
// A copy is { notes: { key: entry }, reading: { id: event }, plan, place }.
(function (root) {
  'use strict';
  const EMPTY = { notes: {}, reading: {}, plan: null, place: null };
  // the order of an object's keys means nothing
  const text = (v) => JSON.stringify(v ?? null, (_, o) => (o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1))) : o));
  const same = (a, b) => text(a) === text(b);

  // base: the copy both began from. Whichever side changed wins; clash settles it when both did.
  const pick = (base, mine, theirs, clash) => (same(mine, base) ? theirs : same(theirs, base) || same(mine, theirs) ? mine : clash(mine, theirs));
  // An entry missing from one side was removed there, unless the other side has changed it since.
  function entries(base, mine, theirs, clash) {
    const out = {};
    for (const key of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
      const value = pick(base[key], mine[key], theirs[key], (a, b) => (a && b ? clash(a, b) : a || b));
      if (value) out[key] = value;
    }
    return out;
  }

  // base is null the first time a device meets an account: everything on both sides is kept.
  function merge(base, mine, theirs) {
    const from = base || EMPTY;
    const plan = pick(from.plan, mine.plan, theirs.plan, (a, b) => {
      if (!a || !b) return a || b;
      if (a.items[0].id !== b.items[0].id) return base ? a : b; // two different plans: the account's, if this is the first meeting
      const was = from.plan || { items: [] };
      return { ...a, perDay: pick(was.perDay, a.perDay, b.perDay, (x) => x), items: a.items.map((item, i) => pick(was.items[i], item, b.items[i], (x, y) => (x.doneAt ? x : y))) };
    });
    return {
      notes: entries(from.notes, mine.notes, theirs.notes, (a, b) => (a.updated >= b.updated ? a : b)),
      reading: entries(from.reading, mine.reading, theirs.reading, (a) => a),
      plan,
      place: pick(from.place, mine.place, theirs.place, (a, b) => (base ? a : b)),
    };
  }

  root.Sync = { EMPTY, same, merge };
})(globalThis);
