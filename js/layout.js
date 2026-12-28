/* Layout rules for any window width. All numbers are Figma pixels on the 1440 desktop artboard.
   V is how many of those pixels fit across the window: 1440 on a desktop, about 416 on a phone.
   From 1440 to 1180 the walls only slide in. Below that the ledges get shorter and overlap, like a zigzag. */
function makeLayout(V) {
  const lerp = (a, b, k) => a + (b - a) * k, cl = x => Math.max(0, Math.min(1, x));
  const smooth = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const line = (keys, x) => { let i = 1; while (i < keys.length - 1 && x > keys[i][0]) i++; const [a, p] = keys[i - 1], [b, q] = keys[i]; return p + (q - p) * (x - a) / (b - a); };
  const T = cl((1440 - V) / 1024), t = cl((1180 - V) / 764), L = 720 - V / 2, R = 720 + V / 2, D = -63 * t;
  // how far things move up or down on each side: [desktop, phone]
  const LY = [[0, 0], [288, 288], [534, 480], [813, 760], [1030, 865], [1277, 1200], [1345, 1282], [1517, 1454], [2000, 1937]];
  const RY = [[0, 0], [288, 288], [380, 345], [604, 530], [826, 645], [1101, 980], [1310, 1092], [1517, 1454], [2000, 1937]];
  // how much the ledges shorten at each height
  const LX = [[0, .07], [480, .07], [640, .3], [760, .53], [1100, .53], [1230, .46], [2000, .46]], RX = [[0, .065], [330, .065], [430, .3], [560, .53], [1330, .53], [2000, .53]];
  const BX = [[-100, L - 100], [0, L], [80, L + lerp(80, 14, t)], [600, lerp(600, 576, t)], [1112, lerp(1112, 890, t)], [1350, R - lerp(90, 12, t)], [1440, R], [1540, R + 100]];
  const mapY = (x, y) => lerp(y, lerp(line(LY, y), line(RY, y), smooth(640, 915, x)), t);
  const phi = (x, y) => {
    const s = smooth(640, 915, x), l = L + x * lerp(1, line(LX, y), t), r = R - (1440 - x) * lerp(1, line(RX, y), t);
    return [lerp(lerp(l, r, s), line(BX, x), smooth(1390, 1480, y)), mapY(x, y)];
  };
  // where each thing on the ground stands: [middle, foot, side, phone distance from that side, phone size]. No phone spot: it shrinks away
  const P = {
    stat1: [1043, 604, 'r', 77, .75], stat2: [311, 813, 'l', 75, .75], stat3: [1165, 1101, 'r', 77, .75], stat4: [345, 1277, 'l', 75, .75], stat5: [865, 1518, 'c', 772, .75],
    bug: [442, 817, 'l', 232, .72], pill: [1024, 1104, 'r', 215, .72], fly: [1023, 1518, 'c', 872, .62],
    m0: [1262, 604, 'r', 178, .82], m1: [1335, 607, 'r'], m2: [1178, 619, 'r', 240, .85], m3: [150, 813, 'l'], m4: [222, 821, 'l', 158, .9], m5: [92, 785, 'l'], m6: [1335, 1101, 'r'], m7: [1278, 1097, 'r', 143, .7],
    m8: [140, 1277, 'l', 186, .62], m9: [222, 1277, 'l'], m10: [500, 1291, 'l', 250, .8], m11: [664, 1517, 'c', 634, .9]};
  const HALF = {m0: 72, m1: 58, m2: 40, m3: 72, m4: 58, m5: 40, m6: 58, m7: 40, m8: 72, m9: 58, m10: 40, m11: 40}, NEAR = {m0: 1, m1: 1, m2: 1, m3: 2, m4: 2, m5: 2, m6: 3, m7: 3, m8: 4, m9: 4, m10: 4, m11: 5};
  const WIDE = {m0: .8, m1: .85, m2: .95, m3: 1.02, m4: .72, m5: .95, m6: 1.05, m7: 1, m8: .95, m9: .8, m10: .95, m11: .95};
  const early = smooth(.08, .45, t);               // numbers move to the wall first, so the plants can settle beside them
  const spot = (id, floor) => {                    // floor(x, y) gives the ground height near y
    const [x, y, side, far, size] = P[id], show = far !== undefined, k = id[0] === 's' || id[0] === 'm' ? early : t, q = id[0] === 's' && side !== 'c' ? Math.max(far, 64 * lerp(1, .53, t) + 60 * lerp(1, size, t)) : show ? far : side === 'r' ? (1440 - x) * .6 : x * .6;
    const nx = side === 'l' ? L + lerp(x, q, k) : side === 'r' ? R - lerp(1440 - x, q, k) : lerp(x, q, t);
    const gy = lerp(y, mapY(x, y), 1), at = t ? floor(nx, gy) : null;
    return {x, y, nx, ny: at === null ? gy : at + (y - floor(x, y, true)) * (size || 1), s: fit(id, nx, show ? lerp(1, size, t) : 1 - smooth(.15, .5, t))};
  };
  // a mushroom only gets the room its number leaves; with too little it shrinks away
  const fit = (id, nx, s) => { if (id[0] !== 'm' || !t) return s; const n = spot('stat' + NEAR[id], (x, y) => y), room = Math.abs(nx - n.nx) - 60 * n.s - 4, w = HALF[id] * WIDE[id]; if (s < .02) return 0; const k = Math.min(s, room / w); const z = k < s * .55 ? Math.max(0, (k / s - .4) / .15 * .55 * s) : k; return z < .45 ? Math.max(0, (z - .35) * 4.5) : z; };   // no tiny leftovers
  return {V, T, t, L, R, D, lerp, cl, smooth, phi, mapY, spot, P};
}
// moves every point of an SVG path through f(x, y), so a shape can bend
const warpPath = (d, f, ox = 0, oy = 0) => {
  let x = 0, y = 0, out = '';
  const n = v => Math.round(v * 10) / 10, p = (a, b) => { const q = f(a - ox, b - oy); return n(q[0] + ox) + ' ' + n(q[1] + oy); };
  for (const m of d.matchAll(/([MLHVCZ])([^MLHVCZ]*)/g)) {
    const v = (m[2].match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []).map(Number), c = m[1];
    if (c === 'Z') { out += 'Z'; continue; }
    if (c === 'H') { x = v[v.length - 1]; out += 'L' + p(x, y); continue; }
    if (c === 'V') { y = v[v.length - 1]; out += 'L' + p(x, y); continue; }
    out += c; for (let i = 0; i < v.length; i += 2) { out += (i ? ' ' : '') + p(v[i], v[i + 1]); x = v[i]; y = v[i + 1]; }
  }
  return out;
};
