// The reading plan, kept in this browser's localStorage. There is one at a time: a list of passages and how many to
// read a day. Nothing in it is dated, so a missed day just waits. Days are local, written 'YYYY-MM-DD'.
(function (root) {
  'use strict';
  const KEY = 'illumined.plan.v2';
  const read = (key) => { try { return JSON.parse(root.localStorage.getItem(key)); } catch { return null; } };
  // { name, perDay, items: [{ id, code, chapter, from, to, doneAt? }] }, or null
  let plan = root.localStorage.getItem(KEY) === null ? (read('illumined.plans.v1') || [])[0] || null : read(KEY); // v1 kept a list

  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  const persist = () => { root.localStorage.setItem(KEY, JSON.stringify(plan)); root.dispatchEvent?.(new Event('kept')); };
  const dayOf = (time) => { const d = new Date(time); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  // counted in UTC, so a clock change never skips or repeats a day
  const addDays = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
  // Every change goes through here. Returns a function that undoes it.
  function change(fn) {
    const before = JSON.stringify(plan);
    fn();
    persist();
    return () => { plan = JSON.parse(before); persist(); };
  }
  const edit = (code, chapter, fn) => change(() => { if (plan) plan.items.filter((i) => i.code === code && i.chapter === chapter).forEach(fn); });

  const Plans = {
    dayOf, addDays,
    current: () => plan,
    // Takes the place of any plan already there.
    start: (name, perDay, ranges) => change(() => { plan = { name, perDay, items: ranges.map((r) => ({ id: newId(), ...r })) }; }),
    stop: () => change(() => { plan = null; }),
    setPace: (perDay) => change(() => { plan.perDay = perDay; }),
    // by chapter, whether or not the plan has it
    complete: (code, chapter, at) => edit(code, chapter, (item) => { item.doneAt = item.doneAt || at; }),
    // since: only if it was finished then or later, so taking back a rereading leaves the plan alone
    reopen: (code, chapter, since = 0) => edit(code, chapter, (item) => { if (item.doneAt >= since) delete item.doneAt; }),

    // When each unread passage falls: Map of item id -> day. What was read today uses up today's share.
    schedule(today) {
      if (!plan) return new Map();
      const used = Math.min(plan.perDay, plan.items.filter((i) => i.doneAt && dayOf(i.doneAt) === today).length);
      return new Map(plan.items.filter((i) => !i.doneAt).map((i, n) => [i.id, addDays(today, Math.floor((n + used) / plan.perDay))]));
    },
    // Today's unread passages.
    due(today) {
      const days = Plans.schedule(today);
      return plan ? plan.items.filter((i) => days.get(i.id) === today) : [];
    },

    replace(other) { Plans.stop(); Plans.merge(other); },
    // Takes the plan from an export if there is none here. Returns how many were added.
    merge(incoming) {
      const ok = !plan && incoming && typeof incoming.name === 'string' && incoming.perDay > 0 && Array.isArray(incoming.items) && incoming.items.every((i) => root.Bible.isRange(i) && typeof i.id === 'string');
      if (ok) change(() => { plan = incoming; });
      return ok ? 1 : 0;
    },
  };
  root.Plans = Plans;
})(globalThis);
