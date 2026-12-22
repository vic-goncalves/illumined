// Debug: marks scenes that need to be redesigned. Turned on in Settings, and stays on until turned off there.
(function (root) {
  'use strict';
  const KEY = 'illumined.flags';
  let kept = { on: false, scenes: {} }; // scenes: id -> the story's name
  try { kept = Object.assign(kept, JSON.parse(localStorage.getItem(KEY))); } catch { /* a damaged list starts again */ }
  const persist = () => localStorage.setItem(KEY, JSON.stringify(kept));

  root.Flags = {
    on: () => kept.on,
    turn(on) { kept.on = on; persist(); },
    has: (id) => id in kept.scenes,
    toggle(id, name) { if (id in kept.scenes) delete kept.scenes[id]; else kept.scenes[id] = name; persist(); },
    count: () => Object.keys(kept.scenes).length,
    text: () => ['Scenes to redesign:', ...Object.entries(kept.scenes).map(([id, name]) => `- ${id}: ${name}`)].join('\n'),
  };
})(window);
