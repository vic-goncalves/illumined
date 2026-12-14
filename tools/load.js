// Loads the browser scripts into Node, in the same order as index.html.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

function loadScenes() {
  require(path.join(ROOT, 'js/diorama/engine.js'));
  require(path.join(ROOT, 'js/diorama/characters.js'));
  require(path.join(ROOT, 'js/diorama/nature.js'));
  require(path.join(ROOT, 'js/diorama/materials.js'));
  const dir = path.join(ROOT, 'js/diorama/scenes');
  for (const f of fs.readdirSync(dir).sort()) if (f.endsWith('.js')) require(path.join(dir, f));
  return globalThis.Diorama;
}

function loadOutline() {
  require(path.join(ROOT, 'js/bible.js'));
  require(path.join(ROOT, 'data/books.js'));
  require(path.join(ROOT, 'data/outline.js'));
  return globalThis.Bible;
}

module.exports = { ROOT, loadScenes, loadOutline };
