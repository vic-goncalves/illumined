// John 2. A wedding by night under one great crimson awning. The cold stone vault beneath the house, where six waterpots stand and
// the light off the water plays on the roof, and turns from blue to red. A green spur running down to the lake. The temple seen
// blazing white from the dark of its own colonnade, where the market is. Its own: the water's light on the vault changing colour.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, mixc } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const placeOf = (n) => (n >= 6 && n <= 8 ? 'vault' : n <= 11 ? 'feast' : n === 12 ? 'spur' : 'court');
  const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

  D.PEOPLE.canaGovernor = { ...D.PEOPLE.haran, cloth: [0xf4c860, 0xc88c3c, 0x885434] };
  D.PEOPLE.canaGroom = { ...D.PEOPLE.japheth, cloth: [0xfffaf0, 0xe8d8cc, 0xb49ca0] };
  D.PEOPLE.canaBride = { ...D.PEOPLE.rebekah, cloth: [0xfff4f0, 0xf0ccd0, 0xc4909c] };
  D.PEOPLE.canaServantA = { ...D.PEOPLE.jabal, cloth: [0xc8b090, 0x94785c, 0x604c40] };
  D.PEOPLE.canaServantB = { ...D.PEOPLE.jubal, cloth: [0x98a488, 0x6c7864, 0x484f48] };
  D.PEOPLE.canaSeller = { ...D.PEOPLE.laban, cloth: [0xd8945c, 0xa4643c, 0x6c4030] };
  D.PEOPLE.canaChanger = { ...D.PEOPLE.bethuel, cloth: [0x9c8cc4, 0x685c94, 0x443c68] };
  D.PEOPLE.canaRuler = { ...D.PEOPLE.haran, cloth: [0x7080b4, 0x485488, 0x30385c] };

  const SKIES = {
    night: { cols: [0x0c1030, 0x1c2050, 0x343870, 0x685c8c, 0xa88494], amb: [0.66, 0.58, 0.74] },
    vault: { cols: [0x0c1424, 0x101c30, 0x14243c, 0x182c48, 0x1c3450], amb: [0.42, 0.52, 0.68] },
    spur: { cols: [0x5078b0, 0x88a4c4, 0xc8c8c0, 0xf8d8a0, 0xffe8a8], amb: [1, 0.94, 0.84] },
    noon: { cols: [0x1c5c9c, 0x3880bc, 0x64a4cc, 0x9cc8d8, 0xd4e4dc], amb: [0.86, 0.86, 0.96] },
    dim: { cols: [0x141c3c, 0x24305c, 0x3c4c78, 0x64709a, 0x9490a8], amb: [0.5, 0.52, 0.72] },
    dawn: { cols: [0x40508c, 0x8c80a8, 0xdca4a4, 0xfccc94, 0xffeab0], amb: [0.84, 0.76, 0.8] },
    moon: { cols: [0x080e28, 0x101c44, 0x20346c, 0x385088, 0x5c709c], amb: [0.46, 0.5, 0.74] },
  };

  // ---------------------------------------------------------------- under the awning
  const POLES = [-26, 118, 262, 406, 550], RED = [0xf8a878, 0xe06c50, 0xb43c40, 0x842c40, 0x58203c, 0x381830];
  const swag = (x) => { const u = D.mod(x + 26, 144) / 144; return 44 + Math.sin(u * Math.PI) * 26; };
  function paintFeast(k) {
    const hill = k.layer(600, 90), wall = k.layer(560, 110), cloth = k.layer(560, 130), table = k.layer(300, 60);
    D.paintRange(hill, { ridge: (x) => 40 - 20 * Math.exp(-(((x - 160) / 110) ** 2)) - 26 * Math.exp(-(((x - 470) / 120) ** 2)) + Math.sin(x / 29) * 2, cols: [0x5c6094, 0x444a7c, 0x343a68, 0x282e58], grain: 30, seed: 201 });
    D.paintVillage(hill, { x0: 120, x1: 214, base: (x) => 32 + Math.abs(x - 165) * 0.14, cols: [0x9c94b4, 0x74709c, 0x545484, 0x3c3e6c], rows: 3, seed: 202, lit: 0 });
    // a low wall round the yard, and the flagged yard before it
    const ST = [0xf0c8a0, 0xc4948c, 0x906c80, 0x64506c, 0x443c5c];
    for (let y = 0; y < 110; y++) for (let x = 0; x < 560; x++) {
      if (y < 30) {
        const c = Math.floor(y / 8), xx = x + h2(c, 203) * 30;
        wall.put(x, y, y < 3 ? pick(ST, 0.3 + (x % 31 < 1 ? 1 : 0), x, y) : pick(ST, 1.5 + (h2(Math.floor(xx / 19), c + 204) - 0.5) * 1.1 + (y % 8 === 0 || xx % 19 < 1 ? 0.8 : 0) + y / 40, x, y));
      } else {
        const p = (y - 30) / 80, r = Math.floor(Math.sqrt(p) * 6), w = 30 + r * 12, xx = x + h2(r, 205) * 60;
        wall.put(x, y, pick(ST, 1.1 + p * 1.5 + (h2(Math.floor(xx / w), r + 206) - 0.5) * 1 + (xx % w < 1.3 || Math.sqrt(p) * 6 - r < 0.09 ? 0.8 : 0), x, y));
      }
    }
    // the awning: gathered to its poles, its folds falling into every swag
    for (let x = 0; x < 560; x++) {
      const sx = x - 40, u = D.mod(sx + 26, 144) / 144, low = swag(sx);
      for (let y = 0; y < low + 7; y++) {
        const q = y / low, fan = Math.abs(u - 0.5) * 2, fold = Math.sin((u - 0.5) * (34 - q * 12)) * 0.75 * (0.3 + fan);
        let tone = 3.4 - q * 1.9 + fold + fan * 0.9 + (vnoise(x / 5, y / 14, 207) - 0.5) * 0.7;
        if (y > low - 1) { if ((x + y) % 4 > 1 && y > low + 3) continue; cloth.put(x, y, y > low + 2 ? 0xe8b860 : y > low ? 0xfce49c : 0xb87c3c); continue; }
        if (y > low - 8 && y < low - 5) tone = 0.2;
        cloth.put(x, y, pick(RED, tone, x, y));
      }
    }
    // the long table under its cloth
    const LIN = [0xfff8e4, 0xf0dcc4, 0xccb0a8, 0x9c8094, 0x6c5878];
    for (let x = 0; x < 300; x++) for (let y = 0; y < 52; y++) {
      if (x < 6 && y < 4) continue;
      if (y < 7) table.put(x, y, y === 0 ? 0xfffcf0 : pick(LIN, 0.2 + y / 12, x, y));
      else { const hem = 38 + Math.sin(x / 11) * 2 + Math.sin(x / 4.3); if (y < hem) table.put(x, y, y > hem - 4 && y < hem - 1 ? 0xc85048 : pick(LIN, 1 + Math.sin(x / 5 + Math.sin(x / 17) * 2) * 0.7 + (y - 7) / 26, x, y)); else if (D.mod(x, 74) > 34 && D.mod(x, 74) < 39 && y < 50) table.put(x, y, 0x50343c); }
    }
    return { hill, wall, cloth, table };
  }
  const LAMPS = [[46, 88], [190, 88], [334, 88], [478, 88], [118, 70], [262, 70], [406, 70]];
  const TABLE = [96, 184], WEDDED = 246;
  function feast(f, s, A, t, v, n) {
    const F = A.feast, P = f.at(1), two = { scale: 2 }, cast = {}, sit = {};
    f.camera(0);
    D.drawStars(f, t, A.stars, 0.8);
    f.layer(F.hill, 0.3, { x: -40, y: 88 });
    [[92, 4], [104, 9], [118, 0], [131, 7], [146, 5], [160, 12], [84, 12]].forEach(([x, d], i) => { P.glow(x, 104 + d, [1, 0.8, 0.44], 1.3 + 0.3 * Math.sin(t * 2 + i * 2)); P.glow(x, 105 + d, [1, 0.72, 0.36], 1.2); });
    f.layer(F.wall, 1, { x: -40, y: 164 });
    for (const x of POLES) if (x > 0 && x < 480) { P.rect(x - 2, 46, 5, 176, 0x5c3c40); P.rect(x - 2, 46, 1, 176, 0xc89060); P.rect(x + 1, 46, 1, 176, 0x382838); }
    f.layer(F.cloth, 1, { x: -40, y: Math.round(Math.sin(t * 0.7)) });
    const low = s.track('wine', n >= 3 && n <= 5 ? 0.55 : n >= 9 ? 1.15 : 1, 2.4);
    LAMPS.forEach(([x, y], i) => {
      const sw = Math.round(Math.sin(t * 0.9 + i) * 1.5), top = Math.round(swag(x)) - 2, yy = y + (i < 4 ? 6 : 0);
      P.line(x, top, x + sw, yy - 5, 0x402838, 1);
      P.rect(x + sw - 4, yy - 1, 9, 3, 0xd89850); P.rect(x + sw - 3, yy + 2, 7, 2, 0x8c5438);
      D.fire(P, t + i * 3, x + sw, yy - 1, 2, 7, low);
      f.light(x + sw, yy, 92, 0.44 * low * (0.94 + 0.06 * Math.sin(t * 7 + i * 5)), 1);
    });
    f.light(240, 190, 190, 0.42 * low, 1);
    // those at the table, behind it
    const guests = [['peter', 122], ['joanna', 152], ['andrew', 182], ['nahor', 210], ['ruth', 292], ['philip', 322], ['naomi', 350], ['terah', 374]];
    guests.forEach(([who, x], i) => {
      const dir = x < WEDDED ? 1 : -1, talk = Math.floor(t / 2.6 + h2(i, 211) * 9) % 4;
      D.person(D.scaled(P, x, 214, 2), x, 214, { who, dir: talk === 1 ? -dir : dir, figure: 'crowd', look: n >= 3 && n <= 5 && i % 2 ? 'down' : 'ahead', smile: n < 3 || n > 8, hand: talk === 2 ? [7, -17] : talk === 3 ? [5, -14] : null, blink: (t + i) % 4 < 0.12 });
    });
    const called = n === 9 && v > 3.4 || n === 10;
    sit.groom = { ...two, person: 'canaGroom', x: called ? 392 : 236, y: 214, dir: 1, turban: [0xf4d070, 0xc89038], smile: true };
    sit.bride = { ...two, person: 'canaBride', x: 264, y: 214, dir: called ? 1 : -1, turban: [0xf4d070, 0xc89038], smile: true, hand: n === 1 && v > 1.6 ? [6, -15] : null };
    if (called) delete sit.groom;
    D.drawCast(f, s, A.mem, sit, { groom: 236, bride: 264 }, { fade: 0.8 });
    f.layer(F.table, 1, { x: TABLE[0], y: TABLE[1] });
    for (let i = 0; i < 9; i++) { const x = 118 + i * 32; P.ellipse(x, 187, 5, 2, 0xd89c5c); P.ellipse(x - 1, 186, 3, 1, 0xf8d090); P.rect(x + 11, 183, 4, 5, 0xc89040); P.rect(x + 11, 183, 1, 5, 0xffe098); if (n >= 9 || n < 3) P.rect(x + 12, 183, 2, 1, 0xa02c44); }
    f.light(WEDDED, 176, 70, 0.5 * low, 1);
    const cana = {};
    if (n <= 5 || n === 11) {
      const jx = n === 2 && v < 0.3 ? -20 : 74;
      cana.cjesus = { ...two, person: 'jesus', x: n === 1 ? -20 : n === 11 ? 250 : jx, y: 250, dir: n === 4 || n === 3 ? -1 : 1, look: n === 4 && v > 2 ? 'down' : 'ahead', hand: n === 4 && v > 1 ? [6, -13] : null };
      if (n === 1) delete cana.cjesus;
      cana.cmary = { ...two, person: 'mary', x: n === 5 ? 330 : n === 11 ? 210 : n === 3 ? 44 : n === 4 ? 44 : n === 1 ? (v < 0.3 ? 400 : 330) : 110, y: 246, dir: n === 5 ? 1 : n === 2 ? -1 : n === 1 ? -1 : 1, look: 'ahead', hand: n === 3 && v > 1.4 ? [8, -16] : n === 5 && v > 1.6 ? [9, -16] : null };
      if (n === 2) { cana.cjohn = { ...two, person: 'john', x: v < 0.3 ? -50 : 38, y: 244, dir: 1 }; cana.cbart = { ...two, person: 'bartholomew', x: v < 0.3 ? -84 : 10, y: 252, dir: 1 }; }
      if (n === 11) [['john', 160], ['bartholomew', 126], ['james', 290], ['peter', 324]].forEach(([w, x], i) => { cana[`cd${i}`] = { ...two, person: w, x, y: 252 - (i % 2) * 4, dir: x < 250 ? 1 : -1, look: 'ahead', pose: i % 2 && v > 1.6 ? 'kneel' : 'stand', hand: v > 1 + i * 0.4 ? [5, -15] : null }; });
      f.light(n === 11 ? 250 : cana.cjesus ? 74 : 330, 214, n === 11 ? 120 : 64, n === 11 ? 0.5 + clamp(v / 2, 0, 1) * 0.8 : 0.6, 1);
    }
    const jug = (Q, x, y) => { Q.rect(x - 3, y - 8, 7, 9, 0xb86c4c); Q.rect(x - 3, y - 8, 2, 9, 0xe8a070); Q.rect(x - 2, y - 11, 5, 3, 0x8c4c3c); Q.rect(x - 2, y - 11, 5, 1, 0xf0b888); };
    const empty = (Q, x, y) => { for (let i = 0; i < 9; i++) Q.rect(x + 1 + i, y - 6 + (i >> 2), 1, 7, i < 3 ? 0x8c4c3c : i < 5 ? 0xe8a070 : 0xb86c4c); };
    if (n >= 3 && n <= 5) {
      cana.cservA = { ...two, person: 'canaServantA', x: 404, y: 248, dir: n === 5 ? -1 : 1, look: n === 5 ? 'ahead' : 'down', held: n === 3 ? empty : undefined, hand: n === 3 ? [8, -10] : null };
      cana.cservB = { ...two, person: 'canaServantB', x: 440, y: 244, dir: -1, look: n === 5 ? 'ahead' : 'down' };
      f.light(426, 210, 60, n === 5 ? 0.8 : 0.45, 1);
    }
    if (n === 9 || n === 10) {
      const near = n === 9 && v < 0.3;
      cana.cgov = { ...two, person: 'canaGovernor', x: 420, y: 246, dir: n === 9 && v > 3 ? -1 : n === 10 ? -1 : 1, turban: [0xffffff, 0xd4c8d0], look: n === 9 && v > 1.4 && v < 2.8 ? 'up' : 'ahead', smile: true,
        held: (Q, x, y) => { Q.rect(x - 2, y - 5, 6, 5, 0xe8b850); Q.rect(x - 2, y - 5, 6, 1, 0x9c2840); Q.rect(x, y, 2, 3, 0xa87838); }, hand: n === 9 && v > 1.2 && v < 2.8 ? [4, -23] : n === 10 ? [8, -19] : [7, -14] };
      cana.cservA = { ...two, person: 'canaServantA', x: near ? 500 : 456, y: 250, dir: -1, look: 'ahead', held: jug };
      cana.cgroom = called ? { ...two, person: 'canaGroom', x: 384, y: 248, dir: 1, turban: [0xf4d070, 0xc89038], smile: true, hand: n === 10 && v > 2.4 ? [4, -15] : null } : undefined;
      if (!called) delete cana.cgroom;
      f.light(424, 206, 80, 0.7, 1);
    }
    D.drawCast(f, s, A.mem, cana, { cjesus: -20, cmary: 400, cjohn: -50, cbart: -84, cservA: 500, cservB: 440, cgov: 420, cgroom: 340, cd0: 100, cd1: 70, cd2: 340, cd3: 370 }, { fade: 0.8, walk: () => ({ pace: 42, max: 3.6 }) });
    A.cup = n === 9 || n === 10;
  }

  // ---------------------------------------------------------------- the vault under the house, and the six waterpots
  const POTS = [[70, 238, 1], [122, 226, 0.9], [176, 242, 1.04], [236, 228, 0.92], [292, 244, 1.06], [348, 230, 0.92]];
  const potH = (z) => Math.round(50 * z), potW = (z) => Math.round(21 * z);
  function paintVault(k) {
    const L = k.layer(560, 270), ST = [0x9cb4bc, 0x6c8898, 0x4c6478, 0x34485e, 0x223248, 0x162236, 0x0e1626];
    // one long barrel of stone, ribbed, with the light coming down a stair at the right
    for (let y = 0; y < 270; y++) for (let x = 0; x < 560; x++) {
      const sx = x - 40;
      if (y >= 206) { const p = (y - 206) / 64, r = Math.floor(Math.sqrt(p) * 5), w = 34 + r * 14, xx = x + h2(r, 221) * 50; L.put(x, y, pick(ST, 2.6 + clamp((330 - sx) / 330, 0, 1) * 1.3 + (h2(Math.floor(xx / w), r + 222) - 0.5) * 1 + (xx % w < 1.3 || Math.sqrt(p) * 5 - r < 0.08 ? 0.9 : 0), x, y)); continue; }
      const rib = D.mod(sx + 40, 150), arch = 150 - Math.sqrt(Math.max(0, 1 - ((rib - 75) / 75) ** 2)) * 104, inside = y > arch;
      const c = Math.floor(y / 12), xx = x + (c % 2) * 13;
      let tone = 3.1 + clamp((360 - sx) / 360, 0, 1) * 1.4 + (h2(Math.floor(xx / 26), c + 223) - 0.5) * 0.9 + (y % 12 === 0 || xx % 26 < 1 ? 0.7 : 0);
      if (!inside) { const ang = Math.atan2(150 - y, rib - 75), ring = Math.hypot((rib - 75) / 75, (y - 150) / 104); tone = ring < 1.13 ? 2 + (D.mod(ang * 9, 1) < 0.1 ? 1.2 : 0) + clamp((360 - sx) / 360, 0, 1) * 1.2 : 4.6 + (vnoise(x / 11, y / 7, 224) - 0.5) * 1.2; }
      else if (y < arch + 9) tone += 1.6;
      L.put(x, y, pick(ST, tone, x, y));
    }
    // the stair up to the feast
    const WARM = [0xffe0a0, 0xf4a870, 0xc86c58, 0x8c4450, 0x583048, 0x382440];
    for (let y = 70; y < 216; y++) for (let x = 404; x < 482; x++) { const a = y < 108 ? Math.hypot((x - 443) / 38, (y - 108) / 38) : Math.abs(x - 443) / 38; if (a >= 1.18) continue; if (a >= 1) { L.put(x + 40, y, pick([0xf0d0b0, 0xb09c98, 0x746c80], a > 1.14 ? 1.6 : 0.4 + (Math.floor(y / 11) % 2) * 0.5, x, y)); continue; }
      const st = Math.floor((y - 112) / 13), step = y >= 112; L.put(x + 40, y, step ? pick(WARM, (D.mod(y - 112, 13) < 3 ? 0.5 : 1.3) + st * 0.42 + (h2(Math.floor((x + st * 9) / 19), st) - 0.5) * 0.6, x, y) : pick(WARM, 0.4 + (112 - y) / 34 + a * 1.2, x, y)); }
    const pot = POTS.map(([, , z], i) => {
      const w = potW(z), h = potH(z), Q = k.layer(w * 2 + 8, h + 4), C = [0xfcf0dc, 0xdcccc0, 0xacA4ac, 0x7c7c94, 0x545a78, 0x363e5c];
      for (let y = 6; y < h; y++) { const u = (y - 6) / (h - 6), prof = u < 0.05 ? 0.82 : u < 0.13 ? 0.7 : u > 0.93 ? 0.56 : u > 0.88 ? 0.5 : 0.7 + 0.3 * Math.sin(clamp((u - 0.1) / 0.78, 0, 1) ** 0.72 * Math.PI) - clamp(u - 0.55, 0, 1) * 0.42, hw = prof * w;
        for (let d = -hw; d <= hw; d++) { const q = d / hw; let tone = 1.7 - q * 1.7 + Math.abs(q) ** 4 * 0.9 + (vnoise((d + 40) / 6, y / 4, 225 + i) - 0.5) * 0.8; if (u < 0.05) tone -= 0.8; else if (u < 0.13) tone += 0.9; if (Math.abs(u - 0.3) < 0.016 || Math.abs(u - 0.36) < 0.012) tone += 1.2; Q.put(w + 4 + d, y, pick(C, tone, Math.round(d) + w, y)); } }
      Q.ellipse(w + 4, 6, w * 0.82, 4, 0xfcf0dc); Q.ellipse(w + 4, 6, w * 0.7, 2.8, 0x222c44);
      return Q;
    });
    return { L, pot };
  }
  const BLUE = [0.5, 0.82, 1], RUBY = [1, 0.24, 0.3];
  function vault(f, s, A, t, v, n) {
    const V = A.vault, P = f.at(1), two = { scale: 2 }, cast = {};
    f.camera(0); D.overcast(f);
    f.layer(V.L, 1, { x: -40 });
    f.light(443, 150, 130, 0.9 + 0.06 * Math.sin(t * 5), 1); f.light(420, 226, 90, 0.4, 1);
    const wine = s.track('ruby', n === 8 && v > 0.8 ? 1 : 0, 2.6), col = [0, 1, 2].map((i) => lerp(BLUE[i], RUBY[i], wine));
    const full = POTS.map((_, i) => (n === 6 ? 0 : n === 7 ? ease((v - 0.8 - i * 0.55) / 1.1) : 1)); A.full = full; A.col = col; A.wine = wine;
    [1, 3, 5, 0, 2, 4].forEach((i) => {
      const [x, y, z] = POTS[i], w = potW(z), h = potH(z), top = y - h + 2;
      D.place(f, V.pot[i], x, y);
      if (full[i] > 0.05) { for (let a = -w * 0.66; a <= w * 0.66; a++) for (let b = -2; b <= 2; b++) if ((a / (w * 0.66)) ** 2 + (b / 2.7) ** 2 <= full[i]) { const gl = Math.sin(a * 0.7 + t * 4 + i) > 0.55 ? 1 : 0.62; P.glow(x + a, top + 1 + b, col.map((q) => q * gl), 0.95); } if (full[i] > 0.9) for (let b = 0; b < 5 + (i % 3) * 3; b++) P.glow(x - w * 0.5 + i, top + 5 + b, col, 0.6); f.warmColor = [1, 0.8, 0.52]; }
    });
    const skin = (Q, x, y) => { Q.rect(x - 5, y - 7, 11, 9, 0x8c5c48); Q.rect(x - 5, y - 7, 11, 2, 0xc48c68); Q.rect(x - 3, y + 2, 7, 2, 0x5c3c3c); Q.rect(x + 4, y - 9, 3, 3, 0x5c3c3c); };
    if (n === 6) { cast.vservA = { ...two, person: 'canaServantA', x: v < 0.3 ? 444 : 392, y: 240, dir: -1, hold: undefined }; cast.vjesus = { ...two, person: 'jesus', x: v < 0.3 ? 470 : 430, y: 248, dir: -1 }; }
    if (n >= 7) {
      cast.vjesus = { ...two, person: 'jesus', x: 430, y: 248, dir: -1, hand: n === 7 && v < 2.4 ? [9, -17] : n === 8 && v < 2.6 ? [8, -14] : null };
      const second = v > 2.9;
      cast.vservA = n === 7 ? { ...two, person: 'canaServantA', x: second ? 270 : 384, y: 238, dir: -1, held: skin, hand: [7, -27], look: 'up' }
        : { ...two, person: 'canaServantA', x: v < 3.4 ? 384 : 414, y: 240, dir: v < 3.4 ? -1 : 1, hand: v < 1 ? [9, -20] : [8, -18], look: 'down',
          held: (Q, x, y) => { Q.rect(x - 3, y - 6, 7, 8, 0xb86c4c); Q.rect(x - 3, y - 6, 2, 8, 0xe8a070); Q.rect(x - 3, y - 7, 7, 1, wine > 0.4 ? 0xb82c48 : 0x9cd0e4); } };
      cast.vservB = { ...two, person: 'canaServantB', x: n === 7 ? (second ? 212 : 106) : 212, y: 244, dir: -1, held: n === 7 ? skin : undefined, hand: n === 7 ? [7, -27] : v > 1.6 ? [5, -18] : null, look: n === 7 ? 'up' : 'down' };
      f.light(cast.vservA.x - 10, 206, 56, 0.55, 1); f.light(cast.vservB.x - 10, 206, 50, 0.4, 1);
    }
    const starts = { vservA: 444, vjesus: 470, vservB: 98 };
    D.drawCast(f, s, A.mem, cast, starts, { fade: 0.7, walk: () => ({ pace: 46, max: 1.6 }) });
    // the pour itself, from the skin to the brim
    const pour = (x, y0, y1, c) => { for (let y = y0; y <= y1; y++) for (let d = 0; d < 2; d++) P.glow(x + d + Math.round(Math.sin(y * 0.5 - t * 14) * 0.5), y, (y + 60 - Math.floor(t * 26) % 60) % 6 < 2 ? [1, 0.96, 0.96] : c, 1); };
    if (n === 7) { const on = (v > 0.8 && v < 2.7) || (v > 4.1 && v < 7); if (on) { const x2 = v > 2.9; pour(x2 ? 252 : 364, 180, x2 ? 185 : 187, BLUE); pour(x2 ? 192 : 88, 186, x2 ? 194 : 192, BLUE); } }
    if (n === 8 && v > 1 && v < 3.2) { pour(364, 178, 187, RUBY); P.rect(360, 172, 9, 5, 0xb86c4c); P.rect(360, 172, 9, 1, 0xe8a070); }
    f.light(430, 214, 60, 0.7, 1);
  }

  // ---------------------------------------------------------------- the spur going down to Capernaum
  const SPUR = (x) => 128 + 104 * ease((x - 30) / 400) - 12 * Math.exp(-(((x - 60) / 40) ** 2)) + Math.sin(x / 21) * 2;
  function paintSpur(k) {
    const far = k.layer(600, 90), land = k.layer(560, 190), lake = k.layer(560, 160);
    D.paintRange(far, { ridge: D.ridge(231, 40, 26, 130, 0.45), cols: [0xf0dcc4, 0xc4b8c4, 0x9ca0bc, 0x7c88ac], grain: 26, seed: 231, foot: 0xf4e4c4, light: 1 });
    D.paintVillage(lake, { x0: 330, x1: 420, base: (x) => 34 + Math.abs(x - 380) * 0.06, cols: [0xfff0d0, 0xdcb8a0, 0xa48c94, 0x74708c], rows: 2, seed: 232, lit: 0.1 });
    for (let x = 300; x < 560; x++) for (let y = 32; y < 46; y++) if (y < 40 + Math.sin(x / 30) * 3 && y > 33 + Math.abs(x - 380) * 0.05) lake.put(x, y, pick([0xc8d488, 0x90ac68, 0x5c8060], (y - 32) / 5, x, y));
    D.paintLand(land, { top: 80, line: (x) => SPUR(x - 40), bottom: 272, seed: 233, swell: 1.4, cols: (x, y) => (vnoise(x / 50, y / 16, 234) > 0.7 ? [0xf0dca8, 0xc8ac80, 0x988068, 0x6c5c5c] : [0xe4e48c, 0xacc060, 0x749850, 0x4c7448, 0x305444]), marks: [['grass', 13, [0xf4f0a0, 0x9cb458, 0x4c7448]], ['stone', 1.4, [0xfcf4e0, 0xc4b8ac, 0x7c7478]]], over: (x, y) => D.trail(x, y, SPUR(x - 40) + 13 + Math.sin(x / 34) * 3, 5, [0xf8e4b4, 0xd4b488], 235) });
    return { far, land, lake, tree: D.paintPlant(k, 'oak', 236, 1.1, [0xf0e88c, 0xb4c060, 0x7c944c, 0x506c44, 0x34503c]) };
  }
  function spur(f, s, A, t, v) {
    const G = A.spur;
    f.camera(0);
    D.shine(f, 330, 88, { r: 11, halo: 170 });
    f.layer(G.far, 0.2, { x: -40, y: 64 });
    D.drawSea(f, t, 132, [0xfff0c0, 0x84b4c8, 0x4c88b0, 0x306494], 0.1);
    f.layer(G.lake, 0.5, { x: -20, y: 104 });
    f.layer(G.land, 1, { x: -40, y: 80 });
    const P = f.at(1);
    D.place(f, G.tree, 58, SPUR(58) + 8);
    D.windGrass(P, t, [0, 480, 140, 268], [0xf8f4b0, 0xa4bc60], { count: 110, seed: 237, on: (x, y) => y > SPUR(x) + 20 });
    D.flock(P, t, 5, 80, 0x606c8c);
    const go = clamp(v / 9, 0, 1), who = ['jesus', 'mary', 'james', 'peter', 'jared', 'andrew', 'john'];
    who.forEach((w, i) => { const x = Math.round(lerp(210, 330, go) - i * 17 - (i > 1 ? 8 : 0) - (i > 4 ? 10 : 0)); D.person(P, x, Math.round(SPUR(x) + 14 + (i % 2) * 2), { who: w, dir: 1, pose: v < 9 ? 'walk' : 'stand', frame: t * 5 + i, hold: i === 3 ? 'staff' : undefined }); });
    f.light(lerp(200, 320, go), 190, 50, 0.3, 1);
  }

  // ---------------------------------------------------------------- the temple, from the dark of its colonnade
  const FRONT = 243;
  function paintCourt(k) {
    const T = k.layer(260, 190), yard = k.layer(560, 60), dark = k.layer(560, 270), WH = [0xffffff, 0xf4ecdc, 0xd8ccc4, 0xacA4b4, 0x7c7c9c], GD = [0xfff4b0, 0xf4c858, 0xcc9038, 0x8c5c34];
    const bx = (x0, x1, y0, y1, base) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = Math.floor((y - y0) / 9), xx = x + (c % 2) * 9; T.put(x, y, pick(WH, base + (x - x0) / (x1 - x0) * 0.9 + (h2(Math.floor(xx / 18), c + y0) - 0.5) * 0.5 + ((y - y0) % 9 === 8 || xx % 18 < 1 ? 0.5 : 0) + (y - y0 < 3 ? -0.6 : 0), x, y)); } };
    bx(70, 190, 30, 168, 1); bx(34, 226, 84, 168, 0.7); bx(46, 214, 12, 30, 0.2);
    bx(46, 214, 30, 120, 0.4);
    for (let x = 46; x < 214; x++) { for (let y = 10; y < 16; y++) T.put(x, y, pick(GD, (y - 10) / 2.4 + (x % 6 < 1 ? 0.8 : 0), x, y)); for (let y = 31; y < 35; y++) T.put(x, y, pick(GD, (y - 31) / 1.6, x, y)); if (x % 9 === 4) for (let y = 3; y < 10; y++) T.put(x, y, y < 5 ? 0xfff4b0 : 0xcc9038); }
    for (const cx of [62, 92, 168, 198]) { for (let y = 40; y < 156; y++) for (let d = -5; d <= 5; d++) T.put(cx + d, y, pick(WH, 0.3 + (d + 5) / 5 + (Math.abs(d) % 3 === 1 ? 0.5 : 0), cx + d, y)); for (let d = -8; d <= 8; d++) for (let y = 0; y < 6; y++) { T.put(cx + d, 36 + y, pick(GD, y / 2.5 + (d + 8) / 14, cx, y)); T.put(cx + d, 152 + y, pick(WH, 0.4 + y / 3, cx, y)); } }
    for (let y = 60; y < 162; y++) for (let x = 106; x < 154; x++) { const a = Math.min(x - 106, 153 - x, y - 60); if (a < 4) T.put(x, y, pick(GD, a / 1.5 + (y + x) % 7 / 7, x, y)); else { const f0 = Math.sin(x * 0.9) * 0.6; T.put(x, y, pick([0xd87c9c, 0x9c4c84, 0x5c3c7c, 0x343064], 1.4 + f0 + (y - 60) / 90 + ((y % 22 < 3) ? -0.8 : 0), x, y)); } }
    for (let i = 0; i < 9; i++) { const x0 = 34 - i * 3, x1 = 226 + i * 3; for (let x = Math.max(0, x0); x < Math.min(260, x1); x++) for (let y = 0; y < 3; y++) T.put(x, 162 + i * 3 + y, y === 0 ? 0xffffff : pick(WH, 1.4 + i * 0.12, x, y)); }
    for (let y = 0; y < 60; y++) for (let x = 0; x < 560; x++) { const p = y / 60, r = Math.floor(Math.sqrt(p) * 6), w = 26 + r * 9, xx = (x - 283) / (0.6 + p) + 900; yard.put(x, y, pick([0xfff8e4, 0xe8dcc8, 0xc4b4b0, 0x988c9c], 0.6 + (h2(Math.floor(xx / 26), r + 241) - 0.5) * 1 + (xx % 26 < 1.2 || Math.sqrt(p) * 6 - r < 0.08 ? 0.9 : 0), x, y)); }
    const stoa = k.layer(560, 60);
    D.paintRange(stoa, { ridge: (x) => 22 - 16 * Math.exp(-(((x - 440) / 120) ** 2)) - 10 * Math.exp(-(((x - 90) / 90) ** 2)) + Math.sin(x / 17), cols: [0xb4c8a0, 0x8cac94, 0x709488, 0x5c8080], grain: 30, seed: 244 });
    for (let y = 26; y < 60; y++) for (let x = 0; x < 560; x++) { const post = D.mod(x, 13); stoa.put(x, y, y < 29 ? pick(GD, 0.6 + (y - 26) / 2, x, y) : y < 33 ? pick(WH, 0.6, x, y) : post < 5 ? pick(WH, 0.3 + post / 3, x, y) : pick([0x8c88a8, 0x6c6890, 0x54507c], (y - 33) / 14, x, y)); }
    // the colonnade itself: beams overhead, four great pillars, a floor with the sun lying between them
    const SH = [0xe8b890, 0xac8088, 0x745c7c, 0x4c4468, 0x343054, 0x222040, 0x16162e];
    for (let x = 0; x < 560; x++) { for (let y = 0; y < 46; y++) dark.put(x, y, y > 42 ? pick(SH, 1.4, x, y) : y > 36 ? 0x222040 : pick(SH, 4.2 + (x % 46 < 14 ? -0.9 : 0.8) + (y % 18 < 2 ? 0.6 : 0) + (vnoise(x / 8, y / 4, 242) - 0.5) * 0.8, x, y)); }
    for (let y = 206; y < 270; y++) for (let x = 0; x < 560; x++) { const p = (y - 206) / 64, sx = x - 40, r = Math.floor(Math.sqrt(p) * 5), w = 40, xx = (sx - FRONT) / (0.7 + p * 0.8) + 900; let lit = 9; for (const cx of [-46, 84, 243, 402, 540]) lit = Math.min(lit, Math.abs(sx - cx - (cx - FRONT) * p * 0.7) / (54 + p * 40)); const sun = lit < 1; dark.put(x, y, pick(sun ? [0xffecc0, 0xf0cca0, 0xc89c8c, 0x946c78] : SH, (sun ? 0.5 + p * 0.8 + clamp(lit - 0.8, 0, 1) * 6 : 3.1 + p) + (h2(Math.floor(xx / w), r + 243) - 0.5) * 0.7 + (xx % w < 1 || Math.sqrt(p) * 5 - r < 0.07 ? 0.7 : 0), x, y)); }
    for (const cx of [4, 164, 322, 480]) for (let y = 36; y < 220; y++) { const b = 220 - y, cap = y - 36, hw = 15 + (b < 7 ? 6 : b < 12 ? 3 : 0) + (cap < 6 ? 9 - cap * 0.4 : cap < 20 ? (20 - cap) * 0.42 : 0); for (let d = -hw; d <= hw; d++) { const u = d / hw, side = cx < FRONT ? u : -u; let tone = 3.8 - Math.max(0, side) ** 3 * 3.6 + (b >= 12 && cap > 20 ? Math.cos(u * Math.PI * 4.5) * 0.45 : 0); if (cap >= 6 && cap < 20) tone += Math.sin(d * 0.9) * 0.5 - 0.4; if (cap === 6 || cap === 20 || b === 12) tone += 1; dark.put(cx + 40 + d, y, pick(SH, tone, x0(cx, d), y)); } }
    return { T, yard, dark, stoa };
  }
  const x0 = (a, b) => Math.round(a + b);
  function table(P, x, y, tip, coins) {
    // a changer's board on trestles; tip 0 stands, 1 lies thrown over
    const a = tip * 1.25, c = Math.cos(a), sn = Math.sin(a), at = (u, w) => [x + u * c - w * sn, y + u * sn * 0.62 + w * c * 0.9 - tip * 2], W = [0xdca070, 0xa06c50, 0x6c4840, 0x402c38];
    const Q = P.as('table');
    for (let u = -26; u <= 26; u += 0.5) for (let w = -25; w < -20; w += 0.5) { const [px, py] = at(u, w); Q.put(px, py, W[w < -24 ? 0 : w < -21.5 ? 1 : 2]); }
    for (const l of [-20, 18]) for (let w = -20; w < 0; w += 0.5) for (let d = 0; d < 3; d++) { const [px, py] = at(l + d + (w + 20) * (l < 0 ? -0.15 : 0.15), w); Q.put(px, py, W[d < 1 ? 1 : 3]); }
    if (coins > 0) for (let i = 0; i < 6; i++) for (let j = 0; j < 2 + (i % 3); j++) { P.glow(x - 18 + i * 7, y - 24 - j, [1, 0.8, 0.34], 0.95 * coins); P.glow(x - 17 + i * 7, y - 24 - j, [0.86, 0.6, 0.24], 0.95 * coins); }
  }
  function court(f, s, A, t, v, n) {
    const C = A.court, P = f.at(1), two = { scale: 2 }, cast = {}, crowd = n >= 23;
    f.camera(s.track('ccam', n <= 14 ? 0 : 0, 3));
    if (crowd) { D.drawStars(f, t, A.stars, 0.9); D.moon(f, 100, 74, 1, 11); } else if (n === 22) D.shine(f, 116, 150, { r: 12, halo: 180 }); else D.shine(f, 396, 72, { r: 9, halo: 120 });
    f.layer(A.cloud, 0.2, { x: -60 - Math.round(t * 1.2), y: 58, tint: crowd ? [0.5, 0.5, 0.7] : undefined });
    f.layer(C.stoa, 0.5, { x: -40, y: 118 });
    f.layer(C.yard, 0.8, { x: -40, y: 172 });
    const fall = n === 19 ? ease((v - 1) / 1.4) * (1 - ease((v - 5.4) / 1.8)) : 0;
    f.layer(C.T, 0.8, { x: FRONT - 130 + 0, y: 18, reveal: 1 - fall * 0.92, seed: 12 });
    A.fall = fall; A.dusk = n === 19 ? clamp((v - 2.2) / 3.2, 0, 1) : 0;
    // the altar's fire, small and far, beside the steps
    const zeal = s.track('zeal', n === 17 ? 1 : 0.35, 1.6), Q = f.at(0.8);
    Q.rect(338, 176, 26, 14, 0xc4b4b0); Q.rect(338, 176, 26, 2, 0xffffff); Q.rect(358, 178, 6, 12, 0x988c9c);
    D.fire(Q, t, 350, 176, 8 + zeal * 3, 8 + zeal * 34, 1); f.light(350, 164, 50 + zeal * 120, 0.25 + zeal * 0.45, 0.8);
    f.layer(C.dark, 1, { x: -40 });
    if (crowd) { for (const x of [84, 402]) { P.rect(x - 1, 170, 3, 44, 0x54404c); P.rect(x - 6, 167, 13, 4, 0xd89850); D.fire(P, t + x, x, 167, 4, 14, 1); f.light(x, 160, 120, 0.8, 1); } }
    else { f.light(FRONT, 226, 110, 0.35, 1); }
    // the market
    const gone = n > 15 ? 1 : 0, drive = n === 15 ? clamp((v - 1.2) / 5, 0, 1) : gone, tip = n === 15 ? ease((v - 4) / 0.7) : n > 15 && n < 22 ? 1 : 0;
    if (n <= 15 && drive < 1) {
      const run = (x, i) => Math.round(x - (drive > 0 ? 420 * Math.max(0, drive - i * 0.05) ** 1.3 : 0)), moving = drive > 0, bob = (i) => (moving ? Math.round(Math.abs(Math.sin(t * 9 + i)) * -3) : 0);
      [[104, 226, 0], [26, 240, 1]].forEach(([x, y, i]) => D.drawBeast(f, A.ox, run(x, i), y + bob(i), { dir: moving ? -1 : 1, pose: moving ? D.gait(t * 2, true) : 'stand', name: 'ox' }));
      [[124, 246], [146, 252], [102, 256], [168, 246], [62, 258], [186, 256], [28, 262]].forEach(([x, y], i) => D.drawBeast(f, A.lamb, run(x, i * 0.6), y + bob(i + 3), { dir: !moving && i % 3 ? 1 : -1, pose: moving ? D.gait(t * 2 + i, true) : i % 3 === 1 && Math.sin(t * 0.6 + i) > 0 ? 'graze' : 'stand' }));
    }
    if (n <= 21) {
      const tb = [[330, 240], [402, 250]];
      tb.forEach(([x, y], i) => table(P, x + tip * (i ? 10 : -6), y, tip, n < 15 ? 1 : 1 - tip));
      if (tip > 0) for (let i = 0; i < 60; i++) { const g = n === 15 ? clamp((v - 4.2 - h2(i, 251) * 0.5) / 0.9, 0, 1) : 1, sx = 326 + (i % 2) * 76, x = sx + (h2(i, 252) - 0.35) * 96 * g, y = 222 + g * g * (22 + h2(i, 253) * 24) - Math.sin(g * 3.1) * 16 * h2(i, 254); if (g > 0 && x < 478) { const gl = Math.sin(t * 3 + i * 7) > 0.3 ? 1 : 0.7; P.glow(x, y, [gl, 0.78 * gl, 0.3], 0.95); P.glow(x + 1, y, [0.84 * gl, 0.56 * gl, 0.2], 0.9); } }
      if (n <= 16) [[446, 246], [456, 232]].forEach(([x, y], i) => { const up = n === 16 ? clamp((v - 1.6 - i * 0.5) / 2.4, 0, 1) : 0; if (up >= 1) return; const X = x + Math.round(up * 60); for (let a = -11; a <= 11; a++) for (let b = 0; b < 15; b++) if (a % 4 === 0 || b === 0 || b === 14 || b === 7) P.put(X + a, y - b, b === 14 ? 0xe8b878 : a < 0 ? 0xa8784c : 0x74503c); for (const [a, b] of [[-6, 3], [4, 4], [0, 10]]) { P.ellipse(X + a, y - b, 3, 2, 0xf4f0f4); P.put(X + a + 3, y - b - 1, 0x5c5068); } });
    }
    const dovesUp = n === 16 ? v - 1 : 0; if (dovesUp > 0 && dovesUp < 6) for (let i = 0; i < 7; i++) { const u = dovesUp - i * 0.25; if (u < 0) continue; const x = 446 - u * (34 + i * 6), y = 226 - u * (30 + i * 4) + Math.sin(u * 3 + i) * 4, w = Math.floor(t * 9 + i) % 2; P.ellipse(x, y, 4, 2, 0xffffff); P.rect(x - 5, y - 1, 2, 1, 0xd88050); for (let j = 0; j < 6; j++) P.rect(x + 1 + j * 0.4, y - 1 + (w ? -j : j * 0.7), 3, 1, 0xf0ecf8); }
    const lash = (Q2, x, y, d) => { const sw = Math.sin(t * 7) * 0.9; for (let c = 0; c < 4; c++) for (let j = 0; j < 22; j++) Q2.put(x + d * Math.sin(sw + c * 0.16) * j, y - Math.cos(sw + c * 0.16) * j * 0.9 + (j / 9) ** 2, j < 6 ? 0x4c2c30 : c % 2 ? 0x8c5c40 : 0x6c4438); };
    if (n <= 13) cast.tjesus = { ...two, person: 'jesus', x: v < 0.3 ? 250 : 243, y: 236, dir: 1, look: v > 2 ? 'up' : 'ahead' };
    if (n === 14) cast.tjesus = { ...two, person: 'jesus', x: 243, y: 238, dir: v < 2 ? -1 : 1, look: v > 3 ? 'down' : 'ahead' };
    if (n === 15) cast.tjesus = { ...two, person: 'jesus', x: v < 0.4 ? 243 : v < 2.8 ? 206 : 282, y: 240, dir: v < 2.8 ? -1 : 1, held: lash, hand: [6, -20] };
    if (n === 16) cast.tjesus = { ...two, person: 'jesus', x: 360, y: 238, dir: 1, hand: v < 3 ? [9, -18] : null };
    if (n >= 17 && n <= 21) cast.tjesus = { ...two, person: 'jesus', x: 243, y: 238, dir: n === 18 || n === 20 ? 1 : n === 21 ? 1 : 1, look: n === 17 ? 'up' : 'ahead', hand: n === 19 && v < 3 ? [4, -16] : n === 21 ? [4, -15] : null };
    if (n <= 16) {
      const flee = n === 15 && v > 3.6;
      cast.tch1 = { ...two, person: 'canaChanger', x: flee ? 420 : 330, y: 232, dir: flee ? -1 : 1, turban: [0xf0e4d8, 0xb8a8b4], look: n < 15 ? 'down' : 'ahead', pose: n < 15 ? 'stand' : 'stand', hand: n === 14 ? [6, -12] : flee ? [5, -21] : null };
      cast.tch2 = { ...two, person: 'canaSeller', x: flee ? 452 : 408, y: 242, dir: -1, look: n < 15 ? 'down' : 'ahead', hand: n === 14 ? [6, -12] : flee ? [7, -19] : null };
      if (n >= 15) { delete cast.tch1; if (n === 16) { delete cast.tch2; cast.tdove = { ...two, person: 'canaSeller', x: v > 1.4 ? 452 : 424, y: 250, dir: v > 1.4 ? 1 : -1, look: 'down' }; } else cast.tch1 = { ...two, person: 'canaChanger', x: 440, y: 236, dir: -1, turban: [0xf0e4d8, 0xb8a8b4], hand: [6, -20] }; }
      if (n <= 14) cast.tsell = { ...two, person: 'laban', x: 172, y: 224, dir: -1, hand: v > 1 && Math.sin(t * 1.5) > 0 ? [8, -16] : null };
    }
    if (n === 16 || n === 17 || n === 21) { [['peter', 150, 244], ['john', 116, 238], ['philip', 82, 246]].forEach(([w, x, y], i) => { cast[`tdisc${i}`] = { ...two, person: w, x: n === 16 && v < 0.3 ? x - 160 : x, y, dir: 1, look: n === 17 && i ? 'up' : 'ahead', hand: n === 17 && v > 1.4 + i ? [5, -15] : null }; }); }
    if (n >= 18 && n <= 20) [['canaRuler', 330, 240], ['canaRuler', 366, 246], ['canaChanger', 398, 236]].forEach(([w, x, y], i) => { cast[`trul${i}`] = { ...two, person: w, x: n === 18 && v < 0.3 ? x + 160 : x, y, dir: n === 20 && i === 1 && v > 1.5 ? -1 : -1, turban: [0xffffff, 0xd0c8d8], look: n === 20 && i !== 0 ? 'up' : 'ahead', hand: n === 18 && i === 0 && v > 2.4 ? [9, -15] : n === 20 && i < 2 && v > 0.8 + i * 0.8 ? [9, -22] : null }; });
    if (n === 21) f.light(243, 200, 120, 0.2 + clamp(v / 3, 0, 1) * 0.7, 1);
    if (n === 22) {
      [['peter', 214, 240, 1], ['john', 250, 244, -1], ['james', 288, 238, -1], ['andrew', 180, 246, 1]].forEach(([w, x, y, d], i) => { cast[`trem${i}`] = { ...two, person: w, x, y, dir: d, look: i === 0 ? 'down' : i === 1 && v > 2 ? 'up' : 'ahead', held: i === 0 ? (Q2, a, b) => { Q2.rect(a - 6, b - 4, 14, 8, 0xf8e8c4); Q2.rect(a - 6, b - 4, 2, 8, 0xb48c64); Q2.rect(a + 6, b - 4, 2, 8, 0xb48c64); Q2.rect(a - 3, b - 2, 8, 1, 0x9c8068); Q2.rect(a - 3, b, 7, 1, 0x9c8068); } : undefined, hand: i === 1 && v > 2 ? [8, -20] : i === 0 ? [8, -13] : null }; });
      f.light(232, 210, 80, 0.5, 1);
    }
    if (crowd) {
      const J = n === 23 ? 243 : n === 24 ? (v < 1 ? 243 : 120) : 243;
      const KN = [40, 74, 122, 156, 196, 290, 330, 362, 416, 448];
      KN.forEach((x, i) => {
        const y = 232 + (i * 7) % 22, px = n === 24 && Math.abs(x - 120) < 30 ? x + (x < 120 ? -14 : 40) : x, look = D.idle(t, i, x < J ? 1 : -1);
        cast[`tmany${i}`] = { ...two, person: ['nahor', 'ruth', 'cainan', 'abel', 'hagar', 'jared', 'naomi', 'enos', 'lamech', 'zillah'][i], figure: 'crowd', x: px, y, ...look, dir: px < J ? 1 : -1, hand: n === 23 && v > 0.8 + i * 0.25 ? [8, -20] : null };
        // what is in each of them: a light, or a dark
        if (n === 25) { const g = clamp((v - 0.8 - Math.abs(x - 243) / 90) / 1.2, 0, 1), warm = h2(i, 261) > 0.5; const c = warm ? [1, 0.8, 0.4] : [0.36, 0.5, 0.95]; f.light(px, y - 34, 26, warm ? g * 0.9 : g * 0.25, 1); A.hearts = A.hearts || []; A.hearts[i] = [px, y - 32, g, c]; }
      });
      cast.njesus = { ...two, person: 'jesus', x: J, y: n === 25 ? 250 : 246, dir: n === 24 ? -1 : Math.sin(t * 0.5) > 0 ? 1 : -1, look: 'ahead', z: 1e9 };
      f.light(J, 210, 70, 0.8, 1);
    }
    if (cast.tjesus) f.light(cast.tjesus.x, 206, 60, 0.5, 1);
    const starts = { tjesus: 196, tch1: 330, tch2: 408, tsell: 172, tdove: 424, tdisc0: -10, tdisc1: -44, tdisc2: -78, trul0: 490, trul1: 526, trul2: 558, trem0: 214, trem1: 250, trem2: 288, trem3: 180, njesus: 243, ...Object.fromEntries([40, 74, 122, 156, 196, 290, 330, 362, 416, 448].map((x, i) => [`tmany${i}`, x])) };
    D.drawCast(f, s, A.mem, cast, starts, { fade: 0.8, walk: () => ({ pace: 52, max: 3 }) });
    if (n === 25 && A.hearts) A.hearts.forEach(([x, y, g, c]) => { if (g > 0.1) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.abs(a) + Math.abs(b) < 1 + g * 2.4) P.glow(x + a, y + b, c, 1.1 * g); });
  }

  D.scene({
    id: 'cana',
    textArea: 'top',
    verses: {
      '2:1': 'A wedding by night in Cana, under a great crimson awning hung with lamps. Mary moves among the guests.',
      '2:2': 'Jesus comes in from the dark with his disciples, and she goes to meet him.',
      '2:3': 'The lamps burn low. A servant tips up an empty jug, and Mary says it quietly: they have no wine.',
      '2:4': 'Jesus looks down. His hour is not yet come.',
      '2:5': 'Mary crosses the yard to the servants: whatever he says to you, do it.',
      '2:6': 'Under the house, in a cold vault, stand six great waterpots of stone.',
      '2:7': 'They pour in the water, pot after pot, up to the brim, and its light plays blue upon the vault.',
      '2:8': 'They draw it out again, and it runs red, and all the light on the stone turns to ruby.',
      '2:9': 'The governor of the feast lifts his cup, tastes, and calls for the bridegroom.',
      '2:10': 'He holds the cup out to him: thou hast kept the good wine until now.',
      '2:11': 'Light stands about Jesus in the middle of the feast, and his disciples believe on him.',
      '2:12': 'Down a long green hill toward the lake go Jesus, his mother, his brethren and his friends.',
      '2:13': 'He comes up to Jerusalem, and looks from the dark of the colonnade at the white and gold of the temple.',
      '2:14': 'Between the pillars stand oxen and sheep, and men bent over tables of money.',
      '2:15': 'With a whip of cords he drives them out. The herd runs, the tables go over, and the coins pour away.',
      '2:16': 'He sends off the seller of doves, and loose birds beat up into the light.',
      '2:17': 'The altar fire leaps up behind him, and his disciples remember what was written.',
      '2:18': 'The rulers come up in a body and ask him for a sign.',
      '2:19': 'He lays a hand on his breast. The temple melts away behind him; darkness passes over, three times; and it stands.',
      '2:20': 'They point up at the walls: forty and six years!',
      '2:21': 'He stands in its doorway of light. He was speaking of his own body.',
      '2:22': 'Another morning, after: his friends stand here with the scripture open, and remember.',
      '2:23': 'Passover night. By moon and torchlight people hold up their hands to him from every side.',
      '2:24': 'He goes quietly through them, and does not trust himself to them.',
      '2:25': 'He looks at them, and what is in each one shows: here a warm light, there a cold.',
    },
    setup(k) {
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 271, [0xffffff, 0xf4f8fc, 0xd4e4f0, 0xa8c8e0], 0.4);
      return { mem: {}, feast: paintFeast(k), vault: paintVault(k), spur: paintSpur(k), court: paintCourt(k), cloud, stars: D.makeStars(150, 520, 130),
        ox: D.beasts(k, 'cow', [0xe8b080, 0xb87850, 0x8c5440, 0x5c3838, 0x3c2830], 2), lamb: D.beasts(k, 'sheep', [0xfffaf0, 0xe8dcd4, 0xbcacb0, 0x847888, 0x4c4458], 1) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where + (n === 22 ? 'after' : n >= 23 ? 'night' : ''));
      const dim = n === 19 && v > 2.2 && v < 5.4 && Math.sin((v - 2.2) / 3.2 * Math.PI * 6 - 1.57) > 0;
      const sky = where === 'feast' ? 'night' : where === 'vault' ? 'vault' : where === 'spur' ? 'spur' : n === 22 ? 'dawn' : n >= 23 ? 'moon' : dim ? 'dim' : 'noon';
      D.daylight(f, s, SKIES, sky, { feast: 150, vault: 200, spur: 132, court: 186 }[where], n === 19 ? 0.45 : 2);
      f.haze = 0.09; f.wash = 0.5;
      ({ feast, vault, spur, court })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, n = A.n;
      if (A.where === 'vault') {
        // the light off the water, moving on the ribs and the wall
        const k = A.full.reduce((a, b) => a + b, 0) / 6;
        if (k > 0.02) for (let y = 34; y < 176; y++) for (let x = 0; x < 410; x++) {
          const a = Math.sin(x * 0.09 + Math.sin(y * 0.06 + t * 0.9) * 2 + t * 0.7), b = Math.sin(y * 0.15 - x * 0.04 + Math.sin(x * 0.05 - t * 0.8) * 2.2);
          const w = 1 - Math.abs(a + b) * 2.7, g = w * k * (0.3 + 0.7 * Math.sin(clamp((y - 30) / 150, 0, 1) * 3.14)) * clamp((410 - x) / 70, 0, 1);
          if (g > bayer(x, y) * 0.75) f.add(x, y, A.col[0] * (0.3 + A.wine * 0.22), A.col[1] * 0.3, A.col[2] * 0.3);
        }
        D.shaft(f, t, 420, 236, 0.45, { spread: 46, lean: -40, color: 0xffc890 });
      }
      if (A.where === 'court' && n < 22) for (const x of [84, 243, 402]) D.shaft(f, t, x, 250, 0.3 * (1 - (A.dusk || 0) * 0.6), { spread: 46, lean: 40, color: 0xfff0cc });
      if (n === 15 && v > 1.2) D.particles(t, 0.05, 1.5, (i, age, u) => f.puff(h2(i, 281) * 480, 252 - age * 14, 3 + u * 9, 0.5 * (1 - u), 0xe8d0b0));
      if (n === 19 && A.fall > 0.05) for (let i = 0; i < 140; i++) { const u = D.mod(h2(i, 282) + t * 0.2, 1), x = 120 + h2(i, 283) * 250 + Math.sin(t + i) * 6, y = 176 - u * 150 * h2(i, 284); f.add(x, y, 0.9 * A.fall, 0.74 * A.fall, 0.4 * A.fall); }
      if (A.where === 'feast') D.particles(t, 0.25, 4, (i, age, u) => f.add(h2(i, 285) * 480, 170 - age * 12, 0.5 * (1 - u), 0.32 * (1 - u), 0.14 * (1 - u)));
    },
  });
})(globalThis.Diorama);
