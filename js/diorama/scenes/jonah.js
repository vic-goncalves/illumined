// Jonah 1-2. The LORD sends Jonah to Nineveh, and he takes ship the other way. A great storm comes. The sailors
// throw the cargo out, wake him, and cast lots, and the lot falls on him: throw me into the sea, he says, and it will
// be calm. They row, and cannot reach land, and throw him in. A great fish swallows him; three days inside it he
// prays, and it puts him out on dry land.
// Its own: going down. A round-bellied merchant ship cut open so that the hold is seen under the deck, heeling on
// black-green water; then one tall sea with the camera sinking through it, from the undersides of the waves to the
// roots of the mountains; then the inside of the fish, a dark hall of ribs with a man praying in it.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, bayer } = D;
  const num = (ref) => { const [c, v] = ref.split(':').map(Number); return (c - 1) * 17 + v; }; // 1:1 is 1, 2:1 is 18, 2:10 is 27
  const placeOf = (n) => (n <= 2 ? 'hill' : n === 3 ? 'joppa' : n <= 16 ? 'ship' : n === 17 || (n >= 20 && n <= 23) ? 'deep' : n <= 26 ? 'belly' : 'shore');
  const SKIES = {
    call: { cols: [0x5c88b8, 0x90acc4, 0xc8ccc0, 0xf0dcb0, 0xfce8b8], amb: [1.0, 0.96, 0.88] },
    port: { cols: [0x4890c4, 0x80b4d0, 0xb8d4d4, 0xe8e4cc, 0xf8ecd0], amb: [1.06, 1.02, 0.94] },
    storm: { cols: [0x141c28, 0x20303c, 0x34484e, 0x4c6260, 0x64786c], amb: [0.6, 0.68, 0.72] },
    worst: { cols: [0x0e141e, 0x1a2630, 0x2a3a42, 0x3e5052, 0x52645c], amb: [0.52, 0.6, 0.66] },
    calm: { cols: [0x4c6c98, 0x8098a8, 0xc4b8a4, 0xf4d094, 0xffe4a0], amb: [1.0, 0.92, 0.8] },
    under: { cols: [0x0c3448, 0x0c3448, 0x0c3448, 0x0c3448, 0x0c3448], amb: [0.62, 0.84, 0.92] },
    dark: { cols: [0x180c1c, 0x180c1c, 0x180c1c, 0x180c1c, 0x180c1c], amb: [0.42, 0.36, 0.46] },
    land: { cols: [0x6c84b0, 0xa8a8bc, 0xe0c0b0, 0xfcd8a4, 0xffecb8], amb: [0.98, 0.9, 0.84] },
  };
  const skyOf = (n) => (n <= 2 ? 'call' : n === 3 ? 'port' : n <= 10 ? 'storm' : n <= 15 ? 'worst' : n === 16 ? 'calm' : placeOf(n) === 'deep' ? 'under' : n <= 26 ? 'dark' : 'land');

  // ================================================================ the word comes to him; the harbour at Joppa (1:1-3)
  function paintHill(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 130 + Math.sin(x / 70) * 14 + vnoise(x / 24, 0, 4401) * 10, cols: [0xc8d0b0, 0xaab898, 0x8c9c84, 0x748474], foot: 0xe0dcc0, grain: 26, light: -1, seed: 4402 });
    D.paintLand(L, { top: 0, line: (x) => 214 - Math.exp(-(((x - 210) / 130) ** 2)) * 30, seed: 4403, cols: [0xd0d094, 0xb8ba7c, 0x9ca066, 0x808654, 0x686e46], marks: [['grass', 14, [0xe4e4a8, 0xa4a86c, 0x606844]], ['stone', 6, [0xf4ecdc, 0xb8ae9c, 0x78706a]]] });
    return L;
  }
  function hill(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 96, 40, { r: 13, halo: 120 }); f.layer(A.hill, 1, { x: -40 }); D.place(f, A.fig, 70, 224);
    const city = s.track('city', n === 2 ? 1 : 0, 2); // Nineveh, far to the east, tower above tower (1:2)
    if (city > 0.02) { const V = f.at(1, { reveal: city * 0.8, shadow: false }).as('vision'); for (let i = 0; i < 15; i++) { const x = 276 + i * 13, h = 26 + Math.round(h2(i, 3) * 20) + (i === 7 ? 34 : 0) + (i === 6 || i === 8 ? 18 : 0); V.rect(x, 146 - h, 13, h, i % 2 ? 0xa86c70 : 0x8c5868); V.rect(x, 146 - h, 13, 2, 0xe0a890); for (let j = 0; j < 3; j++) V.rect(x + j * 5, 143 - h, 3, 3, 0xc08880); V.rect(x + 5, 154 - h, 3, 5, 0x4c3044); } f.light(370, 120, 120, 0.5 * city, 1); }
    f.light(176, 130, 110, 0.6, 1);
    D.drawCast(f, s, A.mem, { jonah: { x: 176, y: 212, scale: 4, dir: n === 2 && v > 2.4 ? -1 : 1, look: n === 1 ? 'up' : 'ahead', hold: 'staff' } }, { jonah: 176 }, { wind: 0.4 });
  }
  function paintJoppa(k) {
    const L = k.layer(560, 270);
    for (let y = 132; y < 270; y++) for (let x = 0; x < 560; x++) { const p = (y - 132) / 90, st = vnoise(x / (12 + p * 30), y / 2.2, 4405); L.put(x, y, st > 0.72 ? 0xb4e0dc : mixc(0x78bcc8, 0x2c7c98, clamp(p + (st - 0.5) * 0.4, 0, 1))); }
    for (let r = 0; r < 5; r++) for (let i = 0; i < 10 - r; i++) { const x = -14 + i * 23 + r * 6, y = 196 - r * 21, w = 20 + Math.floor(h2(i, r) * 10), h = 21 + Math.floor(h2(r, i) * 9); if (x > 214 - r * 30) continue; L.rect(x, y - h, w, h + 6, 0xe8d4b0); L.rect(x, y - h, w, 2, 0xfff4d8); L.rect(x + w - 6, y - h + 2, 6, h + 4, 0xb8a088); L.rect(x + 5, y - h + 7, 3, 5, 0x5c4c50); }
    for (let y = 196; y < 270; y++) for (let x = 0; x < 300 - (y - 196) * 0.35; x++) L.put(x, y, y < 199 ? 0xfcecd0 : y > 236 && x > 0 ? mixc(0xb8a48c, 0x7c6c68, (y - 236) / 34 + ((y % 12 < 1 || (x + Math.floor(y / 12) * 13) % 26 < 1) ? 0.5 : 0)) : mixc(0xe0ccaa, 0xc0a88c, (y - 199) / 40 + (vnoise(x / 9, y / 4, 4406) - 0.5) * 0.4));
    return L;
  }
  function joppa(f, s, A, t, v) {
    f.camera(0); D.shine(f, 400, 30, { r: 12, halo: 100 }); f.layer(A.joppa, 1, { x: -40 }); f.water(236, 234, 480, 270, 234, 1);
    f.layer(A.ship[3], 1, { x: 200, y: 44 + Math.round(Math.sin(t * 0.9)) }); // moored: the same ship
    const P = f.at(1); P.poly([[216, 214], [292, 186], [298, 189], [224, 221]], 0x9c7450);
    D.drawCast(f, s, A.mem, { jonah: { x: v > 2.4 ? 232 : 196, y: 226, scale: 3, dir: 1, hold: 'sack', hand: null }, master: { person: 'phichol', x: 268, y: 226, scale: 3, dir: -1, hand: v < 2.4 ? [7, -12] : null } }, { jonah: 90, master: 268 }, { walk: () => ({ pace: 60, max: 2 }), wind: 0.5 });
    D.drawCrowd(f, s, A.mem, 'port', 6, (i) => ({ x: 18 + i * 22, y: 214 + (i % 2) * 14, scale: 2, dir: i % 2 ? 1 : -1, hold: i % 3 === 0 ? 'sack' : i % 3 === 1 ? 'jar' : null }));
  }

  // ================================================================ the ship, its side cut away (1:4-16)
  // Painted level into a buffer, then turned to seven angles of heel. DECK is the row people stand on.
  const SW = 400, SH = 236, PX = 200, DECK = 134, HOLD = 176, ANG = 7, tilt = (a) => (a - 3) * 0.055;
  function paintShip(k) {
    const buf = new Int32Array(SW * SH).fill(-1), S = D.shapes({ put(x, y, c) { x = Math.round(x); y = Math.round(y); if (typeof c === 'function') c = c(x, y); if (Array.isArray(c)) c = (Math.round(c[0] * 255) << 16) | (Math.round(c[1] * 255) << 8) | Math.round(c[2] * 255); if (c !== null && c !== undefined && x >= 0 && y >= 0 && x < SW && y < SH) buf[y * SW + x] = c; } });
    const W = [0xc8935c, 0xa06c44, 0x7c5038, 0x54362c];
    const keel = (x) => { const u = (x - PX) / 158; return DECK + 62 * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 3)); }, rail = (x) => DECK - 8 - 46 * Math.abs((x - PX) / 158) ** 4;
    for (let x = 42; x <= 358; x++) for (let y = Math.round(rail(x)); y <= keel(x); y++) { const d = keel(x) - y, open = y > DECK + 5 && d > 6 && x > 78 && x < 322; S.put(x, y, open ? mixc(0x8c6448, 0x4c3434, clamp((y - DECK) / 60 + (vnoise(x / 9, y / 5, 4410) - 0.5) * 0.4 + ((x % 34) < 3 ? -0.5 : 0), 0, 1)) : (y - Math.round(rail(x))) % 7 < 1 ? W[3] : d < 3 ? W[3] : y < rail(x) + 3 ? W[0] : W[1 + (h2(x >> 3, Math.floor((y - rail(x)) / 7)) > 0.6 ? 1 : 0)]); }
    for (let x = 80; x < 320; x++) { for (let y = DECK; y < DECK + 6; y++) S.put(x, y, y < DECK + 2 ? 0xd8a870 : (x % 26 < 7 ? W[1] : W[3])); if (keel(x) > HOLD + 3) for (let y = HOLD; y < HOLD + 4; y++) S.put(x, y, y < HOLD + 1 ? 0xb88458 : W[2]); }
    for (const [x, d] of [[42, -1], [358, 1]]) for (let j = 0; j < 40; j++) S.rect(x + d * Math.sin(j / 22) * 9 - 4, DECK - 50 - j * 0.6, 8, 3, j % 2 ? W[1] : W[2]); // stem and stern posts
    S.rect(PX - 4, 8, 8, DECK - 8, W[2]); S.rect(PX - 4, 8, 2, DECK - 8, W[0]); S.rect(PX - 86, 17, 172, 5, W[1]); S.rect(PX - 86, 17, 172, 1, W[0]);
    for (let x = PX - 84; x < PX + 84; x++) for (let y = 22; y < 31 + Math.abs(Math.sin((x - PX) / 13)) * 5; y++) S.put(x, y, y > 28 ? 0xb0a08c : 0xe4d4b8); // the sail, furled
    for (const [a, b] of [[PX, 60], [PX, 340], [PX - 84, 110], [PX + 84, 290]]) S.line(a, a === PX ? 10 : 20, b, DECK - 10, 0x8c7860, 1);
    for (const [i, x] of [104, 120, 136, 268, 284, 300].entries()) { S.ellipse(x, HOLD - 9, 7, 10, (px) => (px < x - 2 ? 0xc88458 : px < x + 3 ? 0xa0603f : 0x74443a)); S.rect(x - 3, HOLD - 23, 6, 5, 0xb87450); if (i % 2) S.ellipse(x - 8, HOLD - 26, 6, 8, 0x8c5840); }
    return Array.from({ length: ANG }, (_, a) => { const L = k.layer(SW, SH), c = Math.cos(tilt(a)), q = Math.sin(tilt(a)); for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) { const dx = x - PX, dy = y - 170, sx = Math.round(PX + dx * c + dy * q), sy = Math.round(170 - dx * q + dy * c); if (sx >= 0 && sy >= 0 && sx < SW && sy < SH && buf[sy * SW + sx] >= 0) L.put(x, y, buf[sy * SW + sx]); } return L; });
  }
  function swell(P, t, base, amp, seed, cols, x0, x1) { // one row of heaving water, crest to the bottom of the frame
    for (let x = x0; x < x1; x++) { const y0 = Math.round(base + Math.sin(x / 58 + t * 1.1 + seed) * amp + Math.sin(x / 23 - t * 1.7 + seed * 2) * amp * 0.4); for (let y = y0; y < 270; y++) { const d = y - y0; P.put(x, y, d < 2 && amp > 3 ? cols[0] : d < 5 && amp > 3 && h2(x >> 1, Math.floor(t * 4) + d) > 0.5 ? cols[0] : mixc(cols[1], cols[2], clamp(d / 46 + (bayer(x, y) - 0.5) * 0.16 + (Math.sin((x + d * 3) / 15 + t) > 0.86 ? -0.25 : 0), 0, 1))); } }
  }
  function ship(f, s, A, t, v, n) {
    const cast = n === 15 && v > 1.6, rough = s.track('rough', n === 16 || (n === 15 && v > 3) ? 0 : n >= 11 ? 1.15 : 1, n >= 15 ? 2 : 3);
    f.camera(0); if (n === 16) D.shine(f, 380, 92, { r: 15, halo: 140 }); else D.overcast(f);
    D.drift(f, t, A.storm, 0.1, 8 + rough * 10, { y: -6, reveal: clamp(rough, 0, 1) });
    const P = f.at(1), sea = [0xd4e8dc, 0x4c7c78, 0x14343c].map((c, i) => mixc([0xffecc0, 0x90b0a8, 0x3c7088][i], c, clamp(rough, 0, 1)));
    swell(P, t * 0.7, 150, 3 + rough * 9, 1, sea.map((c) => mixc(c, 0x8c9c98, 0.3)), 0, 480);
    const roll = Math.sin(t * 0.85) * rough, a = clamp(Math.round(3 + roll * 3), 0, 6), bob = Math.round(Math.sin(t * 1.1 + 1) * (1 + rough * 6)), sx = 40, sy = 34 + bob;
    f.layer(A.ship[a], 1, { x: sx, y: sy });
    const cx = sx + PX, on = (x, row) => { const dx = x - cx; return Math.round(sy + 170 + (row - 170) + dx * Math.tan(tilt(a))); };
    // the hold: Jonah asleep under the deck (1:5-6); a lamp swings there
    const lx = cx - 6 + Math.round(roll * 5), ly = on(cx, DECK) + 15; P.line(cx - 6, ly - 9, lx, ly, 0x8c7860, 1); D.fire(P.as('lamp'), t, lx, ly + 3, 1, 5, 1); f.light(lx, ly + 10, 96, 1.05, 1); f.light(cx, on(cx, DECK) - 30, 170, 0.75, 1);
    const c = {}, deck = (x, o) => ({ x, y: on(x, DECK), scale: 2, ...o }), hold = (x, o) => ({ x, y: on(x, HOLD), scale: 2, ...o }), J = n >= 7;
    if (n <= 6) c.jonah = hold(cx + 24, { dir: -1, pose: n === 6 && v > 1.8 ? 'sit' : 'lie', blink: !(n === 6 && v > 1.8) });
    else if (n <= 15) c.djonah = { person: 'jonah', ...deck(n === 15 ? cx + 96 : cx + 26, { dir: n === 9 || n >= 12 ? 1 : -1, look: n === 9 ? 'up' : n === 7 || n === 10 || n === 14 ? 'down' : 'ahead', pose: n === 13 ? 'sit' : 'stand', hand: { 8: [4, -9], 9: [6, -21], 12: [10, -13] }[n] || null }) };
    if (n === 6) c.master = { person: 'phichol', ...hold(cx - 14, { dir: 1, hand: [9, -12] }) };
    if (cast) { delete c.djonah; const u = clamp((v - 1.6) / 1.3, 0, 1), x = cx + 104 + u * 62, y = on(cx + 96, DECK) - Math.sin(u * Math.PI * 0.8) * 34 + u * u * 92; if (u < 1) D.person(D.scaled(P, x, y, 2), x, y, { who: 'jonah', dir: 1, hand: [8, -22], frame: t }); else if (v < 5) for (let i = 0; i < 26; i++) { const g = (v - 2.9) * 1.6, dx = (h2(i, 7) - 0.5) * 60 * g; P.glow(x + dx, 214 - Math.sin(clamp(g / 2, 0, 1) * Math.PI) * (12 + h2(i, 8) * 26), 0xe8fcf4, 0.95); } }
    const M = ['lot', 'japheth', 'jabal', 'cainan', 'shem', 'nahor'];
    for (let i = 0; i < 6; i++) { if (n === 6 && i === 5) continue; const x0 = cx + [-108, -76, -46, 56, 84, 112][i], toss = n === 5 && i % 2 === 0, row = n === 13;
      c[`m${i}`] = { person: M[i], ...deck(n === 7 ? cx + [-60, -36, -12, 56, 80, 104][i] : n === 15 ? cx + [-108, -76, -46, 62, 82, 44][i] : x0, { dir: n === 5 || n === 13 ? (i < 3 ? -1 : 1) : x0 < cx + 26 ? 1 : -1, pose: row ? 'sit' : n === 14 || n === 16 ? 'kneel' : (n === 7 && i % 2) || (n === 4 && i % 3 === 1) ? 'kneel' : 'stand', look: n === 14 || n === 16 || (n === 5 && !toss) ? 'up' : n === 7 ? 'down' : 'ahead', hand: toss ? [9, (t + i) % 1.6 < 0.7 ? -20 : -12] : n === 5 ? [5, -21] : row ? [9 + Math.round(Math.sin(t * 2.2) * 3), -8] : n === 14 || n === 16 ? [6, -19] : n === 15 && i > 2 ? [9, -15] : n === 4 ? [8, -14] : n === 10 && i % 2 ? [3, -19] : n === 8 || n === 11 ? (i % 2 ? [9, -13] : null) : null }) }; }
    if (n === 7 && c.djonah) c.djonah.x += 4;
    const start = { jonah: cx + 24, djonah: cx + 26, master: cx - 60 }; for (let i = 0; i < 6; i++) start[`m${i}`] = cx + [-108, -76, -46, 56, 84, 112][i];
    D.drawCast(f, s, A.mem, c, start, { walk: () => ({ pace: 70, max: 1.6 }), fade: 0.7, wind: 0.3 + rough * 0.3 });
    if (n === 5) for (let i = 0; i < 4; i++) { const u = (t * 0.55 + i / 4) % 1, side = i % 2 ? 1 : -1, x = cx + side * (120 + u * 78), y = on(cx + side * 120, DECK) - 44 - Math.sin(u * 2.6) * 34 + u * u * 118; P.ellipse(x, y, 7, 8, (px) => (px < x ? 0xc88458 : 0x7c4c3c)); }
    if (n === 7) { const x = cx + 20; for (let i = 0; i < 3; i++) P.rect(x - 12 + i * 6, on(cx + 14, DECK) - 3, 4, 3, i === 1 && v > 1.6 ? 0xffe890 : 0xf0e4d0); if (v > 1.6) f.light(cx + 30, on(cx + 26, DECK) - 30, 60, 0.8, 1); }
    const oars = s.track('oars', n === 13 ? 1 : 0, 0.8); if (oars > 0.02) { const O = f.at(1, { reveal: oars }), g = Math.sin(t * 2.2) * 12; for (let i = 0; i < 6; i++) { const x = cx + [-108, -76, -46, 56, 84, 112][i]; O.line(x, on(x, DECK) - 8, x - 26 + g, 236, 0xc89868, 2); O.rect(x - 30 + g, 230, 8, 12, 0xa87850); } }
    if (n === 16) { D.fire(P.as('altar'), t, cx + 24, on(cx + 24, DECK) - 6, 6, 13, 1); P.rect(cx + 14, on(cx + 24, DECK) - 7, 20, 7, 0xb8a898); f.light(cx + 24, on(cx, DECK) - 14, 70, 0.8, 1); }
    swell(P, t, 226, 2 + rough * 8, 4, sea, 0, 480);
    A.rough = rough;
  }

  // ================================================================ down through the sea (1:17, 2:3-6)
  const DEEP = 640;
  function paintDeep(k) {
    const L = k.layer(520, DEEP);
    for (let y = 0; y < DEEP; y++) for (let x = 0; x < 520; x++) { const p = y / DEEP, st = vnoise(x / 60, y / 16, 4420); L.put(x, y, y < 14 + Math.sin(x / 22) * 5 + Math.sin(x / 9) * 2 ? 0xe0fcf0 : mixc(p < 0.35 ? mixc(0x7cd0c4, 0x2c8898, p / 0.35) : mixc(0x2c8898, 0x0c2440, (p - 0.35) / 0.65), 0x0c1c30, clamp((st - 0.62) * 0.5, 0, 0.3) + (bayer(x, y) - 0.5) * 0.05)); }
    // the roots of the mountains: great buttresses of rock coming down into the dark (2:6)
    for (let x = 0; x < 520; x++) { const top = 396 + Math.abs(x - 260) * -0.62 + 74 + vnoise(x / 22, 0, 4421) * 46 + (Math.abs(x - 260) < 70 ? 60 : 0); for (let y = Math.floor(top); y < DEEP; y++) { const m = vnoise(x / 11, y / 50, 4422) + (x < 260 ? 0.12 : -0.12) * 1.5; L.put(x, y, mixc(m > 0.62 ? 0x7c9c9c : m > 0.42 ? 0x4c6c78 : 0x2c4456, 0x0c1828, clamp((y - top) / 260 + (bayer(x, y) - 0.5) * 0.1, 0, 0.85))); } }
    for (let i = 0; i < 90; i++) { const x = h2(i, 41) * 520, y = DEEP - 8 - h2(i, 42) * 30, r = 5 + h2(i, 43) * 9; L.ellipse(x, y, r * 1.5, r, (px, py) => (py < y - r * 0.4 ? 0x6c8c90 : 0x243c50)); }
    return L;
  }
  function fish(L, w, h) { // the great fish, facing left, its mouth open
    for (let x = 0; x < w * 0.86; x++) { const u = x / (w * 0.86), half = h * 0.47 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.14)) ** 0.62 * (1 - u * u * 0.35), cy = h * 0.5 + Math.sin(u * 3) * 4; for (let d = -half; d < half; d++) { const y = cy + d, m = d / half, jaw = u < 0.27 && Math.abs(d - h * 0.05) < (0.27 - u) * h * 0.98; if (jaw) { if (u > 0.09) L.put(x, y, mixc(0x20101c, 0x7c3444, clamp((u - 0.09) * 2 + (bayer(x, Math.round(y)) - 0.5) * 0.1, 0, 0.5))); continue; } const spot = h2(x >> 2, Math.round(y) >> 2) > 0.93; L.put(x, y, m < -0.72 ? 0x90bcc0 : m < 0.24 ? (spot ? 0x90b8bc : mixc(0x4c7c90, 0x28485c, clamp((m + 0.72) * 0.9 + (vnoise(x / 13, y / 5, 4430) - 0.5) * 0.7, 0, 1))) : Math.floor(y) % 6 < 1 ? 0x7c9c9c : mixc(0xb8d0c4, 0x6c8c94, clamp((m - 0.24) * 1.1, 0, 1))); } }
    for (let i = 0; i < 9; i++) { const x = w * (0.02 + i * 0.025); for (const s of [-1, 1]) L.poly([[x, h * 0.55 + s * (0.27 - x / (w * 0.86)) * h * 0.94], [x + 5, h * 0.55 + s * (0.27 - x / (w * 0.86)) * h * 0.94], [x + 2, h * 0.55 + s * ((0.27 - x / (w * 0.86)) * h * 0.94 - 6)]], 0xf4f0dc); }
    L.ellipse(w * 0.235, h * 0.27, 7, 6, 0xf0e4b0); L.ellipse(w * 0.23, h * 0.27, 3, 4, 0x141820); for (let g = 0; g < 4; g++) for (let a = -1; a < 1; a += 0.04) L.put(w * (0.35 + g * 0.022) + Math.cos(a) * 9, h * 0.52 + Math.sin(a) * h * 0.24, 0x1c3448);
    L.poly([[w * 0.8, h * 0.5], [w - 1, h * 0.04], [w * 0.93, h * 0.5], [w - 1, h * 0.96]], (x, y) => (Math.floor((x + Math.abs(y - h / 2)) / 5) % 2 ? 0x3c6478 : 0x2c4c60)); L.poly([[w * 0.44, h * 0.09], [w * 0.62, -2], [w * 0.68, h * 0.14]], 0x34586c); L.poly([[w * 0.42, h * 0.66], [w * 0.58, h * 0.98], [w * 0.5, h * 0.62]], 0x54849a);
    return L;
  }
  function deep(f, s, A, t, v, n) {
    const cy = s.track('sink', { 17: 90, 20: 0, 21: 120, 22: 236, 23: 366 }[n] ?? 90, 3.4); f.camera(0, cy); D.overcast(f); f.layer(A.deep, 1, { x: -20, y: 0 });
    const P = f.at(1), x = 226, y = Math.round(cy + (n === 23 ? 214 : 196) + Math.sin(t * 0.9) * 4);
    // fronds: far ones behind him, and those wrapped about his head (2:5)
    for (let i = 0; i < 15; i++) { const bx = 14 + i * 33, len = 70 + h2(i, 44) * 90; for (let j = 0; j < len; j++) P.rect(bx + Math.sin(j / 17 + t * 0.9 + i) * (3 + j / 16), 500 - Math.abs(bx - 240) * 0.3 - j, 3, 1, j % 9 < 4 ? 0x3c7c5c : 0x2c5c4c); }
    const taken = n === 17 && v > 4.4;
    if (!taken || v < 4.9) D.person(D.scaled(f.at(1, { reveal: n === 17 ? clamp((4.9 - v) * 2, 0, 1) : 1 }), x, y, 3), x, y, { who: 'jonah', dir: n === 17 ? 1 : -1, look: n === 21 || n === 23 ? 'up' : 'down', wind: Math.sin(t) * 0.5, hand: n === 21 ? [6, -25] : n === 20 ? [9, -18] : n === 22 ? [4, -22] : [7, -21], blink: n === 22 });
    f.light(x, y - 40, 110, n === 23 ? 0.9 : 0.6, 1);
    const weed = s.track('weed', n === 22 || n === 23 ? 1 : 0, 2.5); if (weed > 0.02) { const Q = f.at(1, { reveal: weed }).as('weeds'); for (let w = 0; w < 3; w++) for (let j = 0; j < 96; j++) { const a = j / 8 + w * 2, loose = Math.max(0, j - 46); Q.rect(x + Math.sin(loose ? 46 / 8 + w * 2 + Math.sin(loose / 13 + t) * 0.4 : a) * (13 + loose * 0.5), y - 72 + (loose ? 24 - loose * 0.9 + w * 4 : j * 0.5) + Math.cos(a) * 2, 3, 2, Math.cos(a) > -0.2 ? (j % 8 < 4 ? 0x7cb074 : 0x4c8458) : 0x2c5444); } }
    if (n === 17) { const u = clamp((v - 0.5) / 4, 0, 1), fx = Math.round(520 - (1 - (1 - u) ** 2) * 372 + (v > 5 ? 0 : 0)); f.layer(A.fish, 1, { x: fx, y: Math.round(cy + 82 + Math.sin(t * 0.8) * 3) }); f.at(1).as('fish'); f.light(fx + 90, cy + 130, 150, 0.7, 1); }
    if (n === 21) f.light(240, cy + 10, 220, 0.9, 1);
    A.cy = cy; A.deepN = n;
  }

  // ================================================================ in the belly of the fish (2:1-2, 7-9)
  function paintBelly(k) {
    const L = k.layer(520, 270), cx = 260, cy = 150;
    for (let y = 0; y < 270; y++) for (let x = 0; x < 520; x++) { const ang = Math.atan2(y - cy, x - cx), r = Math.hypot((x - cx) / 1.7, (y - cy) * 1.15) * (0.86 + vnoise(Math.cos(ang) * 2 + 5, Math.sin(ang) * 2 + 5, 4442) * 0.3) * (1 + Math.abs(Math.cos(ang)) * 0.12), depth = clamp(r / 175, 0, 1), rib = Math.sin(Math.log(Math.max(r, 3) / 6) * 11), fold = vnoise(Math.cos(ang) * 6 + 9, Math.sin(ang) * 6 + 9 + Math.log(r + 4) * 5, 4440); let c = mixc(0x241020, 0x9c4c5c, depth ** 1.3 * (0.55 + fold * 0.7)); const arch = 0.72 + 0.2 * clamp((y - cy) / 70, 0, 1); if (rib > arch && r > 20) c = mixc(rib > 0.9 ? 0xf0ccb8 : 0xb87c80, 0x3c1c30, 1 - clamp(depth * 1.15 + 0.12, 0, 1)); L.put(x, y, c); }
    for (let y = 0; y < cy - 20; y++) { const w = 3 + (cy - y) * 0.07; for (let d = -w; d < w; d++) if (y % 13 < 9) L.put(cx + d + Math.sin(y / 9) * 2, y, mixc(d < 0 ? 0xe0b4a4 : 0x9c6470, 0x3c1c30, 0.3 + (y / cy) * 0.6)); } // the backbone over him
    for (let y = 214; y < 270; y++) for (let x = 0; x < 520; x++) { const e = Math.abs(x - cx) < 110 + (y - 214) * 3.4; if (e) L.put(x, y, vnoise(x / 24, y / 2, 4441) > 0.7 ? 0x9cb0b0 : mixc(0x5c5c70, 0x2c3048, (y - 214) / 56 + (bayer(x, y) - 0.5) * 0.15)); }
    return L;
  }
  function belly(f, s, A, t, v, n) {
    f.camera(Math.round(Math.sin(t * 0.5) * 3), Math.round(Math.sin(t * 0.8) * 2)); D.overcast(f); f.layer(A.belly, 1, { x: -20, y: 0 }); f.water(20, 216, 460, 270, 216, 1);
    const hope = s.track('hope', n === 24 ? 0.5 : n === 25 ? 0.7 : n === 26 ? 1 : n === 19 ? 0.2 : 0, 3); f.light(240, 120, 190, 0.75 + Math.sin(t * 1.1) * 0.06 + hope * 0.6, 1);
    const P = f.at(1); if (n !== 25) for (let i = 0; i < 8; i++) P.rect(200 + i * 4, 244 + (i % 3) * 2, 12, 2, i % 2 ? 0x4c8458 : 0x2c5c44);
    D.drawCast(f, s, A.mem, { jonah: { x: 240, y: 246, scale: 4, dir: n === 18 || n === 24 ? -1 : 1, pose: n === 26 ? 'stand' : 'kneel', look: n === 18 || n === 25 ? 'down' : 'up', hand: { 18: [5, -12], 19: [6, -21], 24: [3, -14], 25: [9, -6], 26: [7, -24] }[n] || null } }, { jonah: 240 }, { wind: 0 });
    f.light(240, 200, 90, 0.7, 1); A.hope = hope;
  }

  // ================================================================ on dry land (2:10)
  function paintShore(k) {
    const L = k.layer(560, 270);
    for (let y = 132; y < 270; y++) for (let x = 0; x < 560; x++) { const p = (y - 132) / 100, st = vnoise(x / (14 + p * 30), y / 2.2, 4450); L.put(x, y, st > 0.72 ? 0xfce4c0 : mixc(0xb0b8bc, 0x3c7488, clamp(p + (st - 0.5) * 0.4, 0, 1))); }
    D.paintLand(L, { top: 0, line: (x) => 268 - clamp((x - 214) / 150, 0, 1) ** 0.7 * 76, seed: 4451, cols: [0xf8e4b8, 0xecd0a0, 0xd8b88c, 0xc0a078, 0xa48868], marks: [['ripple', 5, [0xfff4d4, 0xd0b088, 0x9c8068]], ['stone', 2, [0xf4e8d8, 0xb8a898, 0x7c7068]]] });
    return L;
  }
  function shore(f, s, A, t, v) {
    f.camera(0); D.shine(f, 392, 70, { r: 15, halo: 140 }); f.layer(A.shore, 1, { x: -40 });
    const out = v > 1.2; f.layer(A.fishR, 1, { x: Math.round(-146 - (v > 3.4 ? Math.min(150, (v - 3.4) * 18) : 0)), y: 104 + Math.round(Math.sin(t * 0.9) * 2) }); const P = f.at(1);
    for (let x = 0; x < 260; x++) { const y0 = 226 + Math.sin(x / 19 + t * 1.6) * 3 + (x > 150 ? (x - 150) * 0.42 : 0); for (let y = Math.round(y0); y < 262; y++) P.put(x, y, y < y0 + 2 ? 0xfff8e4 : mixc(0x8cb0b4, 0x3c7488, (y - y0) / 30 + (bayer(x, y) - 0.5) * 0.2)); }
    if (out && v < 4) for (let i = 0; i < 40; i++) { const u = (v - 1.2) * 0.7 - h2(i, 46) * 0.5; if (u > 0 && u < 1) P.glow(212 + u * 120 * (0.6 + h2(i, 47) * 0.6), 176 - Math.sin(u * Math.PI) * 30 + u * 56 + h2(i, 48) * 16, 0xe8fcf4, 0.9); }
    if (out) D.drawCast(f, s, A.mem, { sjonah: { person: 'jonah', x: 344, y: 246, scale: 4, dir: 1, pose: v < 3 ? 'lie' : 'kneel', look: v < 3 ? 'down' : 'up', hand: v < 3 ? null : [7, -17], fade: 0.5 } }, { sjonah: 344 }, { wind: 0.4 });
  }

  D.PEOPLE.jonah = { ...D.PEOPLE.lot, cloth: [0xe4dcc4, 0xb8a88c, 0x7c6c5c] };
  D.scene({
    id: 'jonah',
    textArea: 'top',
    verses: {
      '1:1': 'On a hill in Galilee the word of the LORD comes to Jonah.',
      '1:2': 'Far to the east the towers of Nineveh rise: go to that great city, and cry against it.',
      '1:3': 'He goes down to Joppa instead, pays his fare, and boards a ship for Tarshish, away from the LORD.',
      '1:4': 'A great wind falls on the sea, and the ship heels in the waves as if it would break.',
      '1:5': 'The sailors cry to their gods and throw the cargo over the side; below them in the hold Jonah is asleep.',
      '1:6': 'The shipmaster bends over him: how can you sleep? Get up, call on your God.',
      '1:7': 'They cast lots on the deck, and the lot falls on Jonah.',
      '1:8': 'They crowd round him: what have you done? Where do you come from?',
      '1:9': 'He points up: I am a Hebrew, and I fear the LORD, the God of heaven, who made the sea and the dry land.',
      '1:10': 'The men are terrified, for they know he is running from him: why have you done this?',
      '1:11': 'The waves climb higher. What shall we do to you, so that the sea will be calm?',
      '1:12': 'He points at the water: pick me up and throw me in, for this storm is because of me.',
      '1:13': 'They take the oars instead and row hard for land, but the sea is against them.',
      '1:14': 'They kneel and cry to the LORD: do not let us die for this man’s life.',
      '1:15': 'They throw Jonah into the sea, and the sea stops raging.',
      '1:16': 'On still gold water the sailors kneel by a small fire, and make their vows to the LORD.',
      '1:17': 'Under the waves a great fish comes out of the dark with its mouth open, and swallows Jonah.',
      '2:1': 'Among the ribs of the fish he kneels in the dark and prays.',
      '2:2': 'He lifts his hand: out of the belly of the grave I cried, and you heard my voice.',
      '2:3': 'He remembers going under, with all your waves and billows passing over him.',
      '2:4': 'Sinking, he looks back up at the light: yet I will look again toward your holy temple.',
      '2:5': 'The deep closes round him, and weeds wrap about his head.',
      '2:6': 'Down at the roots of the mountains, the bars of the earth behind him: yet you brought my life up.',
      '2:7': 'When my soul fainted I remembered the LORD; and a little light comes into the dark.',
      '2:8': 'He pushes the weeds away: those who hold to empty idols leave their own mercy.',
      '2:9': 'He stands and gives thanks: I will pay what I have vowed. Salvation is of the LORD.',
      '2:10': 'The LORD speaks to the fish, and it puts Jonah out on dry land.',
    },
    setup(k) {
      const storm = k.layer(620, 96), fl = k.layer(330, 170), fr = k.layer(330, 170); D.paintCloud(storm, 'bars', 4460, [0x6c7c80, 0x4c5c64, 0x303e48], 1); fish(fl, 330, 170);
      fish(D.shapes({ put: (x, y, c) => fr.put(329 - Math.round(x), Math.round(y), typeof c === 'function' ? c(Math.round(x), Math.round(y)) : c) }), 330, 170);
      return { mem: {}, hill: paintHill(k), joppa: paintJoppa(k), ship: paintShip(k), deep: paintDeep(k), belly: paintBelly(k), shore: paintShore(k), storm, fish: fl, fishR: fr, fig: D.paintPlant(k, 'oak', 4461, 0.9) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { hill: 150, joppa: 132, ship: 150, deep: 260, belly: 260, shore: 132 }[where], n === 16 ? 3 : 2);
      f.haze = 0.08; f.wash = 0.4; A.rough = A.hope = 0;
      ({ hill, joppa, ship, deep, belly, shore })[where](f, s, A, t, v, n);
      A.where = where; A.n = n;
    },
    post(f, s, A) {
      const t = s.now;
      if (A.where === 'ship' && A.rough > 0.1) for (let i = 0; i < 170 * Math.min(1, A.rough); i++) { const sp = 260 + h2(i, 51) * 140, y = (h2(i, 52) * 290 + t * sp) % 290 - 10, x = (h2(i, 53) * 640 + y * 0.55 + t * 30) % 560 - 40; for (let j = 0; j < 8; j++) f.blend(x + j * 0.5, y + j, 0xc4dcdc, 0.26); }
      if (A.where === 'deep') { if (A.cy < 260) for (const x of [90, 200, 300, 400]) D.shaft(f, t, x, 262, 0.42 * (1 - A.cy / 260), { spread: 16, lean: 30, color: 0xd4fff0 }); D.particles(t, 0.12, 6, (i, age, u) => { const a = Math.sin(u * Math.PI) * 0.5; f.add((h2(i, 54) * 480 + Math.sin(age + i) * 6) % 480, 270 - age * 34 - h2(i, 55) * 60, a * 0.7, a, a); }); }
      if (A.hope > 0.05) D.shaft(f, t, 250, 250, 0.55 * A.hope, { spread: 34, lean: 0, color: 0xffe8c8 });
    },
  });
})(globalThis.Diorama);
