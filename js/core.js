/* Shared by every section: reads the Figma keyframes, poses a layer, draws it. */
const {p: PIECE, c: COMP, i: PLACE} = ART, INTRO = MOTION.intro, DOWN = MOTION.down;
const OX = 2000, OY = 1000;                       // the export used this offset for every piece
const $ = id => document.getElementById(id), stage = $('stage'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- timing: the same curves Figma uses ---------- */
const EASE = [.42, 0, .58, 1];
const bez = (a, b, u) => 3 * (1 - u) ** 2 * u * a + 3 * (1 - u) * u * u * b + u ** 3;
const solve = (a, b, x) => { let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; bez(a, b, m) < x ? lo = m : hi = m; } return (lo + hi) / 2; };
const ease = (e, x) => e === 'L' ? x : e === 'H' ? (x < 1 ? 0 : 1) : bez(e[1], e[3], solve(e[0], e[2], x));
const unease = y => bez(EASE[0], EASE[2], solve(EASE[1], EASE[3], y));
const mix = (a, b, k) => typeof a === 'number' ? a + (b - a) * k : {x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k};
const at = (keys, t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) {
    const a = keys[i - 1], b = keys[i];
    return mix(a[1], b[1], ease(b[2], (t - a[0]) / (b[0] - a[0])));
  }
  return keys[keys.length - 1][1];
};
// one Figma layer at time t: where it is, how big, how turned, how see-through, how blurred
const pose = (track, t) => {
  const k = track.k, g = f => k[f] && at(k[f], t), xy = g('TRANSLATION_XY') || {x: 0, y: 0}, s = g('SCALE_XY') || {x: 1, y: 1};
  return {x: xy.x + (g('TRANSLATION_X') || 0), y: xy.y + (g('TRANSLATION_Y') || 0),
    sx: s.x * (g('SCALE_X') ?? 1), sy: s.y * (g('SCALE_Y') ?? 1), r: g('ROTATION') || 0, o: g('OPACITY') ?? 1, b: g('fxRADIUS') || 0};
};
// Figma scales and turns a layer around the middle of its box
const matrix = (q, cx, cy) => {
  const a = -q.r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), A = c * q.sx, B = s * q.sx, C = -s * q.sy, D = c * q.sy;
  return [A, B, C, D, cx + q.x - A * cx - C * cy, cy + q.y - B * cx - D * cy];
};
// While a layer zooms, redrawing it every frame is the slow part. So it is drawn once a little too large,
// the browser shrinks that picture, and it is only redrawn when the zoom passes the next step.
const STEPS = [1, 1.45, 2.1, 3, 4.4, 6.3, 9, 13, 19, 27];
const redraw = (L, z) => {
  const [x, y, w, h] = L.box, e = L.el.firstElementChild;
  e.style.left = x * z + 'px'; e.style.top = y * z + 'px'; e.setAttribute('width', w * z); e.setAttribute('height', h * z);
};
const css = m => `matrix(${m.map(v => +v.toFixed(5)).join()})`;

/* ---------- drawing the layers ---------- */
const slug = s => 'c-' + s.replace(/[^a-z0-9]+/gi, '-');
const defs = names => names.map(n => `<g id="${slug(n)}"><g transform="translate(${-OX} ${-OY})">${COMP[n]}</g></g>`).join('');
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" fill="none" aria-hidden="true">${defs(Object.keys(COMP).filter(n => !n.startsWith('Gear')))}</svg>`);
const piece = n => `<g transform="translate(${-OX} ${-OY})">${PIECE[n]}</g>`;
const place = n => PLACE[n].map(([k, ...m]) => `<use href="#${slug(k)}" transform="matrix(${m.join(' ')})"/>`).join('');
const svg = ([x, y, w, h], inner) => `<svg style="left:${x}px;top:${y}px" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}" fill="none">${inner}</svg>`;
const layers = {};
const layer = (name, box, inner) => {                  // each svg is cropped to its box, so nothing off stage takes memory
  const el = document.createElement('div');
  el.className = 'layer'; el.innerHTML = svg(box, inner);
  stage.append(el);
  return layers[name] = {el, box, last: {}};
};
for (const n of ['skyline', 'softsky', 'headline', 'wall', 'pillars', 'floor', 'puddle', 'rocks', 'rock', 'clock', 'sign', 'stream', 'nearL', 'nearR', 'vine', 'grass']) layer(n, [0, 0, 1, 1], '');
layers.softsky.box = [130, 500, 1420, 760]; layers.softsky.el.innerHTML = '<img src="assets/hero/skyline.webp" alt="" width="1460" height="800" style="position:absolute;left:110px;top:480px;max-width:none">';   // ready-blurred, so the browser never blurs while it moves
let LAY = makeLayout(1440), HERO = {};
const about = (s, x, y, X = x, Y = y, sx = s) => `matrix(${sx} 0 0 ${s} ${X - x * sx} ${Y - y * s})`;
const grp = (m, inner) => `<g transform="${m}">${inner}</g>`;
const fill = (name, box, inner) => { const l = layers[name]; l.box = box; l.el.innerHTML = svg(box, inner); l.last = {}; };
const clip = ([x, y, w, h], pad = 24) => { const a = Math.max(x, LAY.L - pad), b = Math.min(x + w, LAY.R + pad); return [a, y, Math.max(1, b - a), h]; };   // only draw what the window can show
const pen = document.createElement('canvas').getContext('2d');
