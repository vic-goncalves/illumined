// Arrow keys on any screen: moves the focus to the nearest button in that direction.
(function (root) {
  'use strict';
  const ARROWS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
  // The distance between two spans on one axis; 0 where they overlap.
  const gap = (a0, a1, b0, b1) => Math.max(0, b0 - a1, a0 - b1);

  // Handles an arrow key within `box`. Returns whether it moved.
  function move(box, e) {
    const dir = ARROWS[e.key], from = document.activeElement;
    if (!dir) return false;
    const across = dir === 'left' || dir === 'right';
    if (from.matches('select, textarea') || (from.matches('input') && across)) return false; // the field's own keys
    const all = [...box.querySelectorAll('button, input:not([type="file"]), select, summary')].filter((el) => !el.disabled && el.getClientRects().length);
    const to = box.contains(from) && all.includes(from) ? nearest(all, from, dir, across) : all[0];
    if (!to) return false;
    e.preventDefault();
    to.focus();
    to.scrollIntoView({ block: 'nearest' });
    return true;
  }

  function nearest(all, from, dir, across) {
    const a = from.getBoundingClientRect();
    let best = null, least = Infinity;
    for (const el of all) {
      const b = el.getBoundingClientRect();
      const ahead = { up: a.top - b.bottom, down: b.top - a.bottom, left: a.left - b.right, right: b.left - a.right }[dir];
      const aside = across ? gap(a.top, a.bottom, b.top, b.bottom) : gap(a.left, a.right, b.left, b.right);
      if (el === from || ahead < -2 || (across && aside > 0)) continue;
      // straight ahead wins within a grid, but a button at the far end of the next line comes before one two lines on
      const score = ahead + (aside && 15 + aside / 10);
      if (score < least) { best = el; least = score; }
    }
    // off the end of a row: on to the next one, as reading goes
    return best || (across ? all[all.indexOf(from) + (dir === 'right' ? 1 : -1)] : null);
  }

  root.Keys = { move, isArrow: (e) => e.key in ARROWS };
})(window);
