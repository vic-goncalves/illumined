// The site as the tests open it: the real one, with the Mark 4 scene kept as an example in the paint-scene skill standing at
// Mark 4:35, whatever is painted there now. Its storm and calm are what the tests watch for. Returns the page's address.
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..'), EXAMPLE = path.join(ROOT, '.claude/skills/paint-scene/references/examples/crossing.js');

module.exports = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pixel-bible-'));
  for (const name of ['css', 'js', 'data', 'icon.svg', 'icon.png']) fs.symlinkSync(path.join(ROOT, name), path.join(dir, name));
  fs.writeFileSync(path.join(dir, 'example.js'), `${fs.readFileSync(EXAMPLE, 'utf8').replace("id: 'crossing'", "id: 'example'")}
Bible.outline.MAR.find(([start]) => start === '4:35')[3] = 'example';
const { still } = Bible;
Bible.still = (seg) => (seg && seg.scene === 'example' ? 'data/thumbs/ark.jpg' : still(seg)); // it has no still of its own\n`);
  const app = '<script src="js/app.js"></script>', html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  if (!html.includes(app)) throw new Error('index.html does not load js/app.js');
  fs.writeFileSync(path.join(dir, 'index.html'), html.replace(app, `<script src="example.js"></script>\n${app}`));
  process.on('exit', () => fs.rmSync(dir, { recursive: true, force: true }));
  return `file://${path.join(dir, 'index.html')}`;
};
