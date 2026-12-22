// The verses of the story that holds a verse, to read before painting it.   node tools/verses.js LEV 2 1
const { loadOutline, ROOT } = require('./load');

const [code, chapter, verse = 1] = process.argv.slice(2), B = loadOutline();
require(`${ROOT}/data/bible/${code}.js`);
const seg = B.segmentAt(code, Number(chapter), Number(verse)), refs = B.refs(seg);
console.log(`${B.label(seg)}: ${seg.title} (${refs.length} verses${seg.scene ? `, scene ${seg.scene}` : ''})`);
for (const ref of refs) { const [c, v] = ref.split(':'); console.log(ref, B.text[code][c - 1][v - 1]); }
