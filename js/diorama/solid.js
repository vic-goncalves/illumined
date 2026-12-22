// Solid things: ships, beasts, statues, furniture. Each is modelled in three dimensions out of simple forms, lit from
// one side with real shadows, and turned into pixels once, in setup. Flat rectangles and ovals cannot look solid.
//
// Units are art pixels. x runs right, y up, z toward the reader; [0, 0, 0] is the point put at `at` in the layer.
(function (D) {
  'use strict';
  const { clamp, bayer, mixc } = D;
  const len = (x, y, z) => Math.sqrt(x * x + y * y + z * z);

  // A form is { d(x, y, z): distance to its surface, c: centre, r: radius of a ball that holds all of it }.
  const form = (d, c, r) => ({ d, c, r });
  const ball = ([cx, cy, cz], [a, b, c]) => {
    const least = Math.min(a, b, c);
    return form((x, y, z) => { const px = x - cx, py = y - cy, pz = z - cz, k = len(px / a, py / b, pz / c); return k < 1e-4 ? -least : (k * (k - 1)) / len(px / (a * a), py / (b * b), pz / (c * c)); }, [cx, cy, cz], Math.max(a, b, c));
  };
  // a limb from p to q, ra thick at p and rb at q, round at both ends
  const limb = (p, q, ra, rb = ra) => {
    const [ax, ay, az] = p, bx = q[0] - ax, by = q[1] - ay, bz = q[2] - az, bb = bx * bx + by * by + bz * bz || 1;
    return form((x, y, z) => { const px = x - ax, py = y - ay, pz = z - az, h = clamp((px * bx + py * by + pz * bz) / bb, 0, 1); return len(px - bx * h, py - by * h, pz - bz * h) - (ra + (rb - ra) * h); },
      [ax + bx / 2, ay + by / 2, az + bz / 2], Math.sqrt(bb) / 2 + Math.max(ra, rb));
  };
  const box = ([cx, cy, cz], [a, b, c], round = 1) => form((x, y, z) => {
    const qx = Math.abs(x - cx) - a + round, qy = Math.abs(y - cy) - b + round, qz = Math.abs(z - cz) - c + round;
    return len(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - round;
  }, [cx, cy, cz], len(a, b, c));
  // turned on a wheel or a lathe, standing at [cx, y0, cz]: profile is [height, radius] pairs, bottom to top
  const turned = ([cx, y0, cz], profile) => {
    const top = profile[profile.length - 1][0], wide = Math.max(...profile.map((q) => q[1]));
    const at = (h) => { let i = 0; while (i < profile.length - 2 && h > profile[i + 1][0]) i++; const [h0, r0] = profile[i], [h1, r1] = profile[i + 1], u = clamp((h - h0) / (h1 - h0 || 1), 0, 1); return r0 + (r1 - r0) * u; };
    return form((x, y, z) => { const h = y - y0; return Math.max((Math.hypot(x - cx, z - cz) - at(h)) * 0.7, -h, h - top); }, [cx, y0 + top / 2, cz], Math.hypot(top / 2, wide));
  };
  const holds = (forms) => { // one ball round several
    const lo = [0, 1, 2].map((i) => Math.min(...forms.map((f) => f.c[i] - f.r))), hi = [0, 1, 2].map((i) => Math.max(...forms.map((f) => f.c[i] + f.r))), c = lo.map((v, i) => (v + hi[i]) / 2);
    return [c, Math.max(...forms.map((f) => len(f.c[0] - c[0], f.c[1] - c[1], f.c[2] - c[2]) + f.r))];
  };
  // forms that run into each other like flesh or clay; k is how far the join spreads
  const blend = (k, ...forms) => form((x, y, z) => {
    let d = 1e6;
    for (const f of forms) { if (len(x - f.c[0], y - f.c[1], z - f.c[2]) - f.r > d + k) continue; const e = f.d(x, y, z), h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * 0.25; }
    return d;
  }, ...holds(forms));
  const tube = (points, radii, k = 2) => blend(k, ...points.slice(1).map((q, i) => limb(points[i], q, radii[i], radii[i + 1])));
  const cut = (a, ...away) => form((x, y, z) => { let d = a.d(x, y, z); for (const b of away) d = Math.max(d, -b.d(x, y, z)); return d; }, a.c, a.r);
  const mirror = (a) => form((x, y, z) => a.d(x, y, Math.abs(z)), [a.c[0], a.c[1], 0], a.r + Math.abs(a.c[2])); // the same on the far side

  // o: { w, h, at: [x, y] in the layer, scale, parts, yaw, pitch (radians; pitch looks down), light: toward the light, split }
  // A part is { form, ramp: colours from lit to shaded, mark(x, y, z, nx, ny, nz), thin: casts no shadow (quicker) }. A mark returns nothing, a number to
  // darken (+) or lighten (-) by, in steps of the ramp, or a ramp to use there instead.
  // Returns a layer; with `split`, { back, front }: front holds only what is nearer than that z, to draw over people.
  D.sculpt = function (k, o) {
    const { w, h, at, parts, yaw = 0, pitch = 0.12, scale = 1 } = o, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const light = o.light || [-0.55, 0.72, 0.5], ll = len(...light), [lx, ly, lz] = light.map((v) => v / ll);
    const L = k.layer(w, h), F = o.split === undefined ? null : k.layer(w, h);
    // from the reader's axes to the model's
    const right = [cy, 0, sy], up = [sy * sp, cp, -cy * sp], out = [-sy * cp, sp, cy * cp];
    const bounds = parts.map((p) => { const [a, b, c] = p.form.c, r = p.form.r + 1; return { p, x: at[0] + (a * right[0] + b * right[1] + c * right[2]) * scale, y: at[1] - (a * up[0] + b * up[1] + c * up[2]) * scale, z: a * out[0] + b * out[1] + c * out[2], r, seen: (r * scale) ** 2 }; });
    let hit = null, near = parts;
    const casting = parts.filter((p) => !p.thin);
    const dist = (x, y, z) => { let d = 1e9; for (const p of near) { const f = p.form, b = len(x - f.c[0], y - f.c[1], z - f.c[2]) - f.r; if (b > d || b > 24) { if (b < d) d = b; continue; } const e = f.d(x, y, z); if (e < d) { d = e; hit = p; } } return d; };
    const ray = (px, py) => { const u = (px + 0.5 - at[0]) / scale, v = (at[1] - py - 0.5) / scale; return [u * right[0] + v * up[0], v * up[1], u * right[2] + v * up[2]]; };
    // First, a wide ray for each tile of 4 x 4 pixels: how far every ray in it can go before it could touch anything, or null
    const T = 4, tiles = Math.ceil(w / T), wide = 2.9 / scale, starts = [];
    for (let ty = 0; ty < h; ty += T) for (let tx = 0; tx < w; tx += T) {
      const cx = tx + 1.5, mid = ty + 1.5, over = bounds.filter((b) => (cx - b.x) ** 2 + (mid - b.y) ** 2 < (b.r * scale + 3) ** 2);
      if (!over.length) { starts.push(null); continue; }
      const [ox, oy, oz] = ray(cx, mid), end = Math.min(...over.map((b) => b.z - b.r)) - wide;
      near = over.map((b) => b.p);
      let s = Math.max(...over.map((b) => b.z + b.r)), d = 1e9;
      while (s > end) { d = dist(ox + out[0] * s, oy + out[1] * s, oz + out[2] * s); if (d < wide + 0.1) break; s -= Math.max(0.5, (d - wide) * 0.75); } // forms may overstate how far away they are
      starts.push(s > end ? s : null);
    }
    let row = bounds;
    for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
      const start = starts[Math.floor(py / T) * tiles + Math.floor(px / T)];
      if (!px) row = bounds.filter((b) => (py - b.y) ** 2 < b.seen);
      if (start === null) continue;
      const over = row.filter((b) => (px - b.x) ** 2 + (py - b.y) ** 2 < b.seen);
      if (!over.length) continue;
      const [ox, oy, oz] = ray(px, py);
      let s = start, end = Math.min(...over.map((b) => b.z - b.r)), d = 1;
      near = over.map((b) => b.p);
      for (let i = 0; i < 90 && s > end; i++) { d = dist(ox + out[0] * s, oy + out[1] * s, oz + out[2] * s); if (d < 0.08) break; s -= Math.max(0.1, d * 0.85); }
      if (d >= 0.3) continue;
      const x = ox + out[0] * s, y = oy + out[1] * s, z = oz + out[2] * s, part = hit, f = part.form, e = 0.6;
      const d1 = f.d(x + e, y - e, z - e), d2 = f.d(x - e, y - e, z + e), d3 = f.d(x - e, y + e, z - e), d4 = f.d(x + e, y + e, z + e);
      let nx = d1 - d2 - d3 + d4, ny = d3 + d4 - d1 - d2, nz = d2 + d4 - d1 - d3;
      const nl = len(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      near = casting;
      let lit = nx * lx + ny * ly + nz * lz, sun = 1;
      if (lit > 0) for (let q = 2.5; q < 70 && sun > 0.02;) { const c = dist(x + nx + lx * q, y + ny + ly * q, z + nz + lz * q); sun = Math.min(sun, clamp((c * 7) / q, 0, 1)); q += Math.max(2, c); }
      let open = 1; // corners and folds, where less of the sky reaches
      for (const q of [2, 5, 10]) open -= Math.max(0, q - dist(x + nx * q, y + ny * q, z + nz * q)) / q * 0.24;
      const facing = Math.max(0, nx * out[0] + ny * out[1] + nz * out[2]);
      let tone = Math.max(0, lit) * sun * 0.68 + (0.2 + 0.14 * ny + 0.1 * facing) * open + 0.06, ramp = part.ramp;
      const m = part.mark && part.mark(x, y, z, nx, ny, nz);
      if (typeof m === 'number') tone -= m / ramp.length; else if (m) ramp = m;
      const n = ramp.length - 1, g = clamp((1 - tone) * (n + 0.6) - 0.3, 0, n), i = Math.min(n, Math.floor(g + 0.25 + bayer(px, py) * 0.5)); // clean steps, dithered only where two meet
      L.put(px, py, ramp[i]);
      if (F && z > o.split) F.put(px, py, ramp[i]);
    }
    return F ? { back: L, front: F } : L;
  };
  // A modelled layer again, turned by `angle` about [cx, cy], mirrored, or stamped onto another: cheaper than modelling twice.
  const redraw = (k, L, from) => { const M = k.layer(L.w, L.h); for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const [u, v] = from(x, y); if (u < 0 || v < 0 || u >= L.w || v >= L.h) continue; const q = v * L.w + u; if (!L.mask[q]) continue; const p = y * L.w + x; M.mask[p] = L.mask[q]; for (let i = 0; i < 3; i++) M.alb[p * 3 + i] = L.alb[q * 3 + i]; } return M; };
  D.heel = (k, L, angle, cx, cy) => { const c = Math.cos(angle), s = Math.sin(angle); return redraw(k, L, (x, y) => [Math.round(cx + (x - cx) * c + (y - cy) * s), Math.round(cy - (x - cx) * s + (y - cy) * c)]); };
  D.flip = (k, L) => redraw(k, L, (x, y) => [L.w - 1 - x, y]);
  D.stamp = (onto, L, ox, oy) => { for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const q = y * L.w + x; if (L.mask[q]) onto.put(x + ox, y + oy, [L.alb[q * 3], L.alb[q * 3 + 1], L.alb[q * 3 + 2]]); } };
  // n colours from light to dark, by way of the middle one
  D.ramp = (light, mid, dark, n = 7) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return u < 0.5 ? mixc(light, mid, u * 2) : mixc(mid, dark, u * 2 - 1); });
  D.solid = { form, ball, limb, box, turned, blend, tube, cut, mirror };
})(globalThis.Diorama);
