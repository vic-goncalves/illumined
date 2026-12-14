// The Bible: book metadata, text loading, and the story outline. data/books.js, data/outline.js
// and data/bible/*.js fill this object in; the site and tools/checklist.js both read it.
(function (B) {
  'use strict';
  B.text = B.text || {};
  B.add = (code, chapters) => { B.text[code] = chapters; };

  // Loads a book's text by adding its script tag (works from file://, unlike fetch).
  B.load = (code) => {
    if (B.text[code]) return Promise.resolve(B.text[code]);
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `data/bible/${code}.js`;
      s.onload = () => resolve(B.text[code]);
      s.onerror = () => reject(new Error(`Could not load ${code}`));
      document.head.append(s);
    });
  };

  B.book = (code) => B.books.find((b) => b.code === code);
  const parse = (ref) => ref.split(':').map(Number);
  const cmp = (a, b) => a[0] - b[0] || a[1] - b[1];
  B.parse = parse;
  B.cmp = cmp;

  // The book's story segments, each with an inclusive [chapter, verse] start and end.
  B.segments = (code) => {
    const book = B.book(code), raw = B.outline[code] || [];
    return raw.map(([start, title, summary, scene], i) => {
      const s = parse(start);
      let end;
      if (i + 1 < raw.length) {
        const [nc, nv] = parse(raw[i + 1][0]);
        end = nv > 1 ? [nc, nv - 1] : [nc - 1, book.verses[nc - 2]];
      } else end = [book.verses.length, book.verses[book.verses.length - 1]];
      return { code, index: i, start: s, end, title, summary, scene: scene || null };
    });
  };

  B.segmentAt = (code, chapter, verse) => {
    const segs = B.segments(code);
    let found = segs[0];
    for (const s of segs) if (cmp(s.start, [chapter, verse]) <= 0) found = s;
    return found;
  };

  // Every verse of a segment as "chapter:verse", in order.
  B.refs = (seg) => {
    const book = B.book(seg.code), out = [];
    for (let c = seg.start[0]; c <= seg.end[0]; c++)
      for (let v = c === seg.start[0] ? seg.start[1] : 1; v <= (c === seg.end[0] ? seg.end[1] : book.verses[c - 1]); v++) out.push(`${c}:${v}`);
    return out;
  };

  // "Genesis 1:1–2:3", or "Genesis 6–9" when a segment spans whole chapters.
  B.label = (seg) => {
    const book = B.book(seg.code);
    const [sc, sv] = seg.start, [ec, ev] = seg.end;
    const whole = sv === 1 && ev === book.verses[ec - 1];
    if (book.verses.length === 1) return `${book.name} ${sv}–${ev}`;
    if (whole) return sc === ec ? `${book.name} ${sc}` : `${book.name} ${sc}–${ec}`;
    return sc === ec ? `${book.name} ${sc}:${sv}–${ev}` : `${book.name} ${sc}:${sv}–${ec}:${ev}`;
  };
})((globalThis.Bible = globalThis.Bible || {}));
