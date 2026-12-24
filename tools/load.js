// Loads the browser scripts into Node, in the same order as index.html.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

function loadScenes() {
  require(path.join(ROOT, 'js/diorama/engine.js'));
  require(path.join(ROOT, 'js/diorama/camera.js'));
  require(path.join(ROOT, 'js/diorama/characters.js'));
  require(path.join(ROOT, 'js/diorama/nature.js'));
  require(path.join(ROOT, 'js/diorama/materials.js'));
  require(path.join(ROOT, 'js/diorama/land.js'));
  require(path.join(ROOT, 'js/diorama/objects.js'));
  const dir = path.join(ROOT, 'js/diorama/scenes');
  for (const f of fs.readdirSync(dir).sort()) {
    if (!f.endsWith('.js')) continue;
    const before = globalThis.Diorama.scenes.length;
    require(path.join(dir, f));
    // the file each scene came from, so tools can tell when one has changed
    for (const def of globalThis.Diorama.scenes.slice(before)) Object.defineProperty(def, 'file', { value: path.join(dir, f) });
  }
  return globalThis.Diorama;
}

function loadOutline() {
  require(path.join(ROOT, 'js/bible.js'));
  require(path.join(ROOT, 'data/books.js'));
  require(path.join(ROOT, 'data/outline.js'));
  return globalThis.Bible;
}

module.exports = { ROOT, loadScenes, loadOutline };
