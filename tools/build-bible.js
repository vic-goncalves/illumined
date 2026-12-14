// Downloads the King James Version (public domain, via eBible.org) and writes one script per book
// to data/bible/, plus data/books.js. Scripts (not JSON) so the site also works opened from file://.
//   node tools/build-bible.js
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const SOURCE = 'https://ebible.org/Scriptures/eng-kjv2006_vpl.zip';
const ROOT = path.join(__dirname, '..');

const BOOKS = [
  ['GEN', 'Genesis'], ['EXO', 'Exodus'], ['LEV', 'Leviticus'], ['NUM', 'Numbers'], ['DEU', 'Deuteronomy'],
  ['JOS', 'Joshua'], ['JDG', 'Judges'], ['RUT', 'Ruth'], ['1SA', '1 Samuel'], ['2SA', '2 Samuel'],
  ['1KI', '1 Kings'], ['2KI', '2 Kings'], ['1CH', '1 Chronicles'], ['2CH', '2 Chronicles'], ['EZR', 'Ezra'],
  ['NEH', 'Nehemiah'], ['EST', 'Esther'], ['JOB', 'Job'], ['PSA', 'Psalms'], ['PRO', 'Proverbs'],
  ['ECC', 'Ecclesiastes'], ['SOL', 'Song of Solomon'], ['ISA', 'Isaiah'], ['JER', 'Jeremiah'], ['LAM', 'Lamentations'],
  ['EZE', 'Ezekiel'], ['DAN', 'Daniel'], ['HOS', 'Hosea'], ['JOE', 'Joel'], ['AMO', 'Amos'],
  ['OBA', 'Obadiah'], ['JON', 'Jonah'], ['MIC', 'Micah'], ['NAH', 'Nahum'], ['HAB', 'Habakkuk'],
  ['ZEP', 'Zephaniah'], ['HAG', 'Haggai'], ['ZEC', 'Zechariah'], ['MAL', 'Malachi'],
  ['MAT', 'Matthew'], ['MAR', 'Mark'], ['LUK', 'Luke'], ['JOH', 'John'], ['ACT', 'Acts'],
  ['ROM', 'Romans'], ['1CO', '1 Corinthians'], ['2CO', '2 Corinthians'], ['GAL', 'Galatians'], ['EPH', 'Ephesians'],
  ['PHI', 'Philippians'], ['COL', 'Colossians'], ['1TH', '1 Thessalonians'], ['2TH', '2 Thessalonians'], ['1TI', '1 Timothy'],
  ['2TI', '2 Timothy'], ['TIT', 'Titus'], ['PHM', 'Philemon'], ['HEB', 'Hebrews'], ['JAM', 'James'],
  ['1PE', '1 Peter'], ['2PE', '2 Peter'], ['1JO', '1 John'], ['2JO', '2 John'], ['3JO', '3 John'],
  ['JUD', 'Jude'], ['REV', 'Revelation'],
];

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kjv-'));
execFileSync('curl', ['-sSfL', '-o', path.join(tmp, 'kjv.zip'), SOURCE]);
execFileSync('unzip', ['-q', '-o', path.join(tmp, 'kjv.zip'), '-d', tmp]);
const lines = fs.readFileSync(path.join(tmp, 'eng-kjv2006_vpl.txt'), 'utf8').split(/\r?\n/);

const books = new Map(BOOKS.map(([code]) => [code, []]));
for (const line of lines) {
  const m = /^(\w{3}) (\d+):(\d+) (.*)$/.exec(line.replace(/^﻿/, ''));
  if (!m) continue;
  const [, code, c, v, text] = m;
  const chapters = books.get(code);
  if (!chapters) throw new Error(`unknown book ${code}`);
  const ch = (chapters[c - 1] = chapters[c - 1] || []);
  if (Number(v) !== ch.length + 1) throw new Error(`${code} ${c}:${v} out of order`);
  ch.push(text.trim());
}

const outDir = path.join(ROOT, 'data', 'bible');
fs.mkdirSync(outDir, { recursive: true });
for (const [code, chapters] of books) {
  if (!chapters.length) throw new Error(`no text for ${code}`);
  fs.writeFileSync(path.join(outDir, `${code}.js`), `Bible.add(${JSON.stringify(code)}, ${JSON.stringify(chapters)});\n`);
}
const meta = BOOKS.map(([code, name]) => ({ code, name, verses: books.get(code).map((ch) => ch.length) }));
fs.writeFileSync(path.join(ROOT, 'data', 'books.js'),
  `// King James Version (1769), public domain. Source: ${SOURCE}\n// verses[i] is the number of verses in chapter i + 1.\nBible.books = ${JSON.stringify(meta)};\n`);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`wrote ${books.size} books, ${lines.filter(Boolean).length} verses`);
