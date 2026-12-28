/* Stats: the drop through the floor and the cave with the gears, waterfall and numbers.
   caveLayout() draws the cave for the current width. drawDown(t, extra) poses the drop, then slides the cave up. */
/* underground: one clipped window, with a sheet per depth so each can move on its own */
const under = document.createElement('div'); under.className = 'layer'; stage.append(under);
under.innerHTML = '<div id="under"><div id="cave"></div></div>';
layers.under = {el: under, last: {}};
const cave = $('cave'); cave.innerHTML = '<img id="gap" src="assets/stats/gap.webp" alt="" width="210" height="74"><div id="behind"><div id="deep"></div></div>';   // the cave behind the floor stops at the floor, so the hole looks up into the station
const depth = {}, all = [0, 200, 1440, 1600];
const sheet = (n, inner, style = '') => { const d = document.createElement('div'); d.className = 'depth'; d.style.cssText = style; d.innerHTML = inner; (n < 5 ? $('deep') : cave).append(d); return depth[n] = {el: d, last: {}}; };
for (const n of [1, 2]) sheet(n, '');
const TEETH = {'Clock ring': 44, Large: 32, Medium: 18, Small: 12}, gears = [];
const gearHTML = list => list.map(([k, ...m]) => { const size = k.match(/Size=([^,]+)/)[1]; gears.push({m, teeth: TEETH[size], far: /Far/.test(k), k});
  return '<div class="gear"></div>'; }).join('');
sheet(3, gearHTML(PLACE.gears3)); sheet(4, gearHTML(PLACE.gears4));
sheet(5, '');
const parted = (() => { const c = PIECE.creatures, i = c.indexOf("<g transform='matrix(0.998360"); return {bug: c.slice(0, i), pill: c.slice(i)}; })();
const STATS = PIECE.stats.match(/<text[\s\S]*?<\/text>/g), ROOTS = PIECE.roots.match(/<path[^>]*>/g), FG = PLACE.fg6;
const flat = html => { const d = html.match(/ d='([^']+)'/)[1], seg = []; let x = 0, y = 0, sx = 0, sy = 0;    // the front edge of the ground as short straight lines
  for (const m of d.matchAll(/([MLCZ])([^MLCZ]*)/g)) { const v = (m[2].match(/-?\d*\.?\d+/g) || []).map(Number); if (m[1] === 'M') { sx = x = v[0] - OX * 0; sy = y = v[1]; continue; } if (m[1] === 'Z') { seg.push([x, y, sx, sy]); continue; }
    if (m[1] === 'L') { for (let i = 0; i < v.length; i += 2) { seg.push([x, y, v[i], v[i + 1]]); x = v[i]; y = v[i + 1]; } continue; }
    for (let i = 0; i < v.length; i += 6) { let px = x, py = y; for (let k = 1; k <= 4; k++) { const u = k / 4, w = 1 - u, X = w ** 3 * x + 3 * w * w * u * v[i] + 3 * w * u * u * v[i + 2] + u ** 3 * v[i + 4], Y = w ** 3 * y + 3 * w * w * u * v[i + 1] + 3 * w * u * u * v[i + 3] + u ** 3 * v[i + 5]; seg.push([px, py, X, Y]); px = X; py = Y; } x = v[i + 4]; y = v[i + 5]; } }
  return seg; };
const edge = (seg, x, y) => { let best = null; for (const [a, b, c, d] of seg) if ((a <= x) !== (c <= x)) { const h = b + (d - b) * (x - a) / (c - a); if (best === null || Math.abs(h - y) < Math.abs(best - y)) best = h; } return best !== null && Math.abs(best - y) < 80 ? best : null; };
const inAir = (seg, x, y) => { let n = 0; for (const [a, b, c, d] of seg) if ((a <= x) !== (c <= x) && b + (d - b) * (x - a) / (c - a) < y) n++; return n % 2 === 0; };
const ground0 = flat(PIECE.ground); // every water animation counts from the same moment, so redrawing it never makes it jump
const inStep = id => $(id).getAnimations && $(id).getAnimations({subtree: true}).forEach(a => { a.startTime = 0; });
let groundNow = ground0, FALL = 0;
const waterMap = (x, y) => { const {t, lerp, cl} = LAY, k = lerp(1, .76, t * cl((y - 380) / 500)); return [697 + (x - 697) * k, y + LAY.D * cl((y - 400) / 1100)]; };
const caveLayout = () => {
  const {V, t, L, R, D, lerp, phi, mapY, smooth} = LAY, wide = V > 1439.5, all = [L - 4, 200, V + 8, 1600], bend = f => h => h.replace(/ d='([^']+)'/g, (m, d) => ` d='${warpPath(d, f, OX, OY)}'`);
  FALL = D; $('under').style.height = 1585 + D + 'px';
  depth[1].el.innerHTML = svg(all, piece('mist')); depth[2].el.innerHTML = svg([L - 4, 120, V + 8, 1600], piece('pipes'));
  const warped = n => wide ? piece(n) : piece(n).replace(/ d='([^']+)'/g, (m, d) => ` d='${warpPath(d, phi, PIECE[n].startsWith('<g') ? 0 : OX, PIECE[n].startsWith('<g') ? 0 : OY)}'`);
  const ground = warped('ground'); groundNow = wide ? ground0 : flat(ground);
  const floor = (x, y, first) => edge(first ? ground0 : groundNow, x, y) ?? (first ? y : null), at = id => { const q = LAY.spot(id, floor); return {...q, m: about(q.s, q.x, q.y, q.nx, q.ny)}; };
  const put1 = (id, html) => wide ? html : grp(at(id).m, html), unit = (x, y) => (lerp(1, .62, t));
  const hang = wide ? place('hang') : PLACE.hang.map(([k, ...m], i) => {
    const w = SIZE[k], c = m[4] + m[0] * w / 2, y = m[5] + 6, top = y < 300, side = [62, 104, 0, 0], h = {14: 34, 15: 88, 16: 312, 17: 372}[i];
    const s = top ? lerp(1, .8, t) : (y < 560 ? 1 - smooth(.2, .6, t) : unit()), q = top ? [lerp(c < 720 ? c + L * .45 : c - L * .45, L + h * V / 416, t), y] : phi(c, y);
    return s < .03 ? '' : grp(about(s, c, y, q[0], q[1]), `<use href="#${slug(k)}" transform="matrix(${m.join(' ')})"/>`); }).join('');
  let mush = 0; const plants = wide ? place('plants') : PLACE.plants.map(([k, ...m]) => {
    const u = `<use href="#${slug(k)}" transform="matrix(${m.join(' ')})"/>`; if (k.startsWith('Mush')) return grp(at('m' + mush++).m, u);
    const c = m[4] + m[0] * SIZE[k] / 2, y = m[5] + m[3] * 38, q = phi(c, y), s = unit(), e = edge(groundNow, q[0], q[1]); return grp(about(s, c, y, q[0], e === null ? q[1] : e + 8 * s), u); }).join('');
  const pebbles = wide ? place('pebbles') : PLACE.pebbles.map(([k, ...m]) => { const c = m[4] + m[0] * SIZE[k] / 2, y = m[5] + m[3] * 12, q = phi(c, y), s = unit(), e = edge(groundNow, q[0], q[1]); return grp(about(s, c, y, q[0], e === null ? q[1] : e + 8 * s), `<use href="#${slug(k)}" transform="matrix(${m.join(' ')})"/>`); }).join('');
  const rs = lerp(1, .6, t), root = (a, b, m) => grp(m, `<g transform="translate(${-OX} ${-OY})">${ROOTS.slice(a, b).join('')}</g>`);
  const roots = wide ? piece('roots') : root(0, 18, about(rs, 500, 288, lerp(500 + L * .6, L + 52 * V / 416, t), 288)) + root(18, 22, about(rs, 880, 288, lerp(880 - L * .6, R - 58 * V / 416, t), 288)) + root(22, 40, about(rs, 0, 1400, L, mapY(0, 1400))) + root(40, 46, about(rs, 1440, 1240, R, mapY(1440, 1240)));
  const slab = wide ? piece('slab') : piece('slab').replace(/<path d='([^']+)'/g, (m, d) => { let y = 1e9; warpPath(d, (a, b) => { y = Math.min(y, b); return [a, b]; }, OX, OY); return y > 1700 ? m.replace('<path', `<path transform="translate(0 ${D})"`) : m; });
  const pool = wide ? piece('pool') : grp(`translate(0 ${D})`, piece('pool').replace(/<(ellipse cx|path d)='([^']+)'/g, (m, k, v) => k[0] === 'e' ? `<ellipse cx='${L + v * V / 1440}'` : m)
    .replace(/<path d='(M(\d+)[^']*)' fill='#(2c6650|569a6b)'/g, (m, d, x, c) => `<path transform="translate(${L + x * V / 1440 - x * lerp(1, .72, t)} ${1625 * (1 - lerp(1, .72, t))}) scale(${lerp(1, .72, t)})" d='${d}' fill='#${c}'`));
  const sheets = `<svg x="0" y="288" width="1440" height="1512" viewBox="0 288 1440 1512">${piece('light')}</svg>`, fs = lerp(1, .6, t);
  const water = wide ? piece('waterfall') : piece('waterfall').replace(/ d='([^']+)'/, (m, d) => ` d='${warpPath(d, waterMap)}'`);
  const stats = wide ? piece('stats') : [0, 1, 2, 3, 4].map(i => put1('stat' + (i + 1), `<g transform="translate(${-OX} ${-OY})">${STATS[i * 2] + STATS[i * 2 + 1]}</g>`)).join('');
  const crit = wide ? piece('creatures') : ['bug', 'pill'].map(n => put1(n, `<g transform="translate(${-OX} ${-OY})">${parted[n]}</g>`)).join('');
  const fg = wide ? place('fg6') : FG.map(([k, ...m], i) => grp(about(fs, i < 2 ? 0 : 1440, 1800, i < 2 ? L : R, 1800 + D), `<use href="#${slug(k)}" transform="matrix(${m.join(' ')})"/>`)).join('');
  depth[5].el.innerHTML = svg(all, sheets) + `<div id="holebox"><div class="layer" id="holedark">${svg([596, 215, 210, 110], piece('holedark'))}</div></div><div class="layer" id="underside">${svg(clip([0, 286, 1440, 62], 4), piece('underside'))}</div><div class="layer" id="holeback">${svg([625, 215, 160, 73], piece('holeback'))}</div>`
    + svg([640, 310, 120, 1300], water) + `<div class="layer" id="watertop">${svg([655, 215, 84, 130], piece('watertop'))}</div>`
    + svg(all, pool + hang + ground + warped('ceilmoss') + roots + slab + plants + put1('fly', '<image href="assets/stats/flytrap.webp" width="249" height="342" transform="matrix(.48 0 0 .48 963.85 1353.84)"/>') + warped('ledgemoss') + pebbles + crit + stats + fg);
  for (const n of ['underside', 'holeback', 'holedark', 'watertop']) layers[n] = {el: $(n), last: {}};
  waterLayout(at('m11').m); gearLayout();
};
// falling water: [middle, top, length, width, how far it falls, seconds]
const LINES = [[671, 430, 150, 4, 330, 1.5], [704, 560, 110, 3, 400, 1.8], [724, 760, 170, 3.4, 380, 1.6], [685, 905, 130, 3, 420, 1.9], [712, 1080, 180, 4, 360, 1.55], [676, 1210, 120, 3, 300, 1.7], [727, 1300, 110, 2.6, 180, 1.3]];
// drops that pop where the water lands: [across, up, size, seconds]. All of this is plain CSS, so no script runs for it
const DROPS = [[652, -26, 44, 8, 1.1], [664, -34, 66, 6, 1.35], [682, -8, 72, 7, .95], [700, 6, 60, 5, 1.25], [716, 14, 52, 8, 1.05], [734, 30, 40, 7, 1.4], [744, 38, 26, 6, 1.2], [656, -44, 28, 5, 1.5]];
// light on the pool: [middle, down, length, seconds]
const RIPPLES = [[300, 1612, 70, 7], [480, 1630, 96, 9], [600, 1642, 60, 6.5], [700, 1630, 110, 8.5], [860, 1652, 84, 7.5], [930, 1636, 70, 8], [1060, 1652, 100, 9.5], [1170, 1614, 56, 7], [380, 1654, 64, 8]];
const box = ([x, y, w, h], inner) => `<div class="layer">${svg([x, y, w, h], inner)}</div>`;
cave.insertAdjacentHTML('beforeend', '<div id="water"></div><div id="ripples"></div><div id="drops"></div><div id="front"></div>');
const waterLayout = shroom => {
  const {V, t, L, D, lerp} = LAY, k = V / 1440, z = lerp(1, .8, t), foot = 1512 + D;
  // where ledges cross the water, the moving lines live in windows that stop above whatever stands on the ledge
  const open = []; if (t > .02) { const xs = [-.6, 0, .6].map(o => 697 + o * 49 * lerp(1, .76, t)); let a = null; for (let y = 300; y < 1500 + D; y += 6) { const ok = xs.every(x => inAir(groundNow, x, y)); if (ok && a === null) a = y; if (!ok && a !== null) { if (y - a > 130) open.push([a + 8, y - a - 98]); a = null; } } if (a !== null) open.push([a + 8, 1500 + D - a - 90]); }
  if (open.length) $('water').innerHTML = open.map(([a, h], n) => `<div class="fall" style="top:${a}px;height:${h}px">` + [0, 1].slice(0, h > 90 ? 2 : 1).map(i => `<i style="left:${[22, 60][(i + n) % 2] - 1.5}px;top:${h / 2 - 45}px;width:3px;height:90px;--d:${h / 2 + 60}px;animation-duration:${(1 + h / 400 + i * .25).toFixed(2)}s;animation-delay:${-(n * .5 + i * .8)}s"></i>`).join('') + '</div>').join('');
  else $('water').innerHTML = LINES.map(([x, y, h, w, d, s], i) => { const q = waterMap(x, y); return `<i style="left:${q[0] - w / 2}px;top:${q[1]}px;width:${w}px;height:${h}px;--d:${d / 2}px;animation-duration:${s}s;animation-delay:${-i * .67}s"></i>`; }).join('');
  $('ripples').innerHTML = RIPPLES.map(([x, y, w, s], i) => `<i style="left:${L + x * k - w * lerp(1, .6, t) / 2}px;top:${y - 1.7 + D}px;width:${w * lerp(1, .6, t)}px;animation-duration:${s}s;animation-delay:${-i * 1.7}s"></i>`).filter((q, i) => t < .5 || i % 2 === 0).join('');   // half as many on phones
  $('drops').innerHTML = DROPS.map(([x, dx, up, w, s], i) => `<b style="left:${697 + (x - 697) * lerp(1, .76, t) - w / 2}px;top:${foot}px;width:${w * z}px;height:${w * z}px;--x:${dx * z}px;--y:${-up * z}px;animation-duration:${s}s;animation-delay:${-i * .43}s"></b>`).join('');
  $('front').innerHTML = box([LAY.lerp(620, 590, t), 1440 + D, 90, 80], grp(shroom, `<use href="#${slug('Mushroom/Size=Small, Colour=Red')}" transform="matrix(-.95 0 0 .95 701.05 1450.5)"/>`));   // the red mushroom again, in front of the splash
  ['water', 'ripples', 'drops'].forEach(inStep);
};
// sparks: many places they can appear, but only four exist, evenly spaced in time so two or three are always lit. Each one glows, fades, then moves to a new place you can see
const SPOTS0 = [[590, 560], [850, 760], [545, 1010], [905, 1215], [1120, 1420], [330, 1425], [430, 640], [520, 480], [870, 480], [800, 1000], [600, 760], [560, 1200], [830, 1330], [540, 1430], [960, 930], [200, 1450], [1260, 1430], [880, 620], [780, 640]];
let SPOTS = SPOTS0;
const sparkLayout = () => { const {V, t, L, D} = LAY; if (!t) { SPOTS = SPOTS0.filter(p => p[0] > L + 60 && p[0] < L + V - 60); return; } SPOTS = []; for (let y = 430; y < 1500 + D; y += 62) for (let i = 0; i < 6; i++) { const x = L + V * (i + .5 + (y / 62 % 2 > 1 ? .25 : -.1)) / 6; if ([[0, 0], [-34, 0], [34, 0], [0, -34], [0, 34]].every(o => inAir(groundNow, x + o[0], y + o[1]))) SPOTS.push([x, y]); } };
cave.insertAdjacentHTML('beforeend', '<div id="sparks">' + [88, 66, 78, 72].map((w, i) => `<span><u style="width:${w}px;height:${w}px;margin:${-w / 2}px;animation-duration:6s;animation-delay:${-i * 1.5}s"></u></span>`).join('') + '</div>');
const sparks = [...document.querySelectorAll('#sparks span')]; let seenY = 0;
const moveSpark = el => {
  const free = SPOTS.filter(p => p[1] + seenY > 60 && p[1] + seenY < 860 && !sparks.some(s => s !== el && s.at === p) && el.at !== p), p = free[Math.floor(Math.random() * free.length)];
  if (p) { el.at = p; el.style.transform = `translate(${p[0]}px,${p[1]}px)`; }
};
$('sparks').addEventListener('animationiteration', e => moveSpark(e.target.parentNode));
const SIZE = {}; for (const k in COMP) { const n = []; COMP[k].replace(/ d='([^']+)'/g, (m, d) => warpPath(d, (x, y) => { n.push(x); return [x, y]; }, OX, OY)); SIZE[k] = n.reduce((a, b) => Math.max(a, b), 0); }
const GEAR_BOX = {44: 580, 32: 436, 18: 268, 12: 196};
const gearEls = [...document.querySelectorAll('.gear')];
gearEls.forEach((el, i) => {                       // drawn once. A resize only moves them, so they never stop turning
  const g = gears[i], size = GEAR_BOX[g.teeth]; g.el = el; g.rest = Math.atan2(g.m[1], g.m[0]); g.size = size;
  g.way = g.far && g.teeth !== 44 ? -1 : 1;       // gears that touch turn opposite ways
  el.innerHTML = `<svg width="100%" height="100%" viewBox="0 0 ${size} ${size}" fill="none"><g transform="translate(${-OX} ${-OY})">${COMP[g.k]}</g></svg>`;
});
// The four gears in the crevices stay where they are, so the walls slide over them as the window narrows.
// Only the clock shrinks to fit, and the far gear low on the right slips behind the wall
const gearLayout = () => gears.forEach((g, i) => {
  const {t, V, L, R, lerp, mapY} = LAY, m = g.m, h = g.size / 2;
  let x = m[0] * h + m[2] * h + m[4], y = m[1] * h + m[3] * h + m[5], d = g.size * Math.hypot(m[0], m[1]);
  if (t) { y = i ? mapY(x, y) : lerp(y, 905, t); if (i === 0) { x = lerp(x, L + 206 * V / 416, t); d *= lerp(1, .6, t); } if (i === 1) d *= lerp(1, .8, t); if (i === 2) x = lerp(x, R + d / 2 + 10, t); }
  g.off = x + d / 2 < L + 6 || x - d / 2 > R - 6;   // fully behind a wall: not drawn and not turned
  const c = g.el.style; c.left = x - d / 2 + 'px'; c.top = y - d / 2 + 'px'; c.width = c.height = d + 'px'; c.display = g.off ? 'none' : '';
});
const drawDown = (t, extra = 0) => {
  setMode('down');
  const y = 900 + pose(DOWN.underground, t).y - extra;
  floorAt = extra > 0 ? y : y + 73;                 // after the drop the view through the hole never changes, so a small picture stands in for the station
  $('gap').style.visibility = extra > 0 ? '' : 'hidden';
                                    // station pieces fully behind the ground are not drawn
  const go = (n, k, o) => { const [m, q] = from(DOWN[k], t); m[5] -= extra; put(layers[n], m, o === undefined ? q.o : o); };
  { const [m, q] = from(DOWN.skyline, t); const y = m[5]; m[5] = 0; const n = sky(m, 1); n[5] += y - extra; put(layers.softsky, n, q.o); } go('wall', 'wall and pillars'); go('pillars', 'wall and pillars'); go('floor', 'floor'); go('clock', 'Station clock');
  go('rocks', 'Rocks'); go('rock', 'Rock small'); { const [m, q] = from(DOWN.sign, t); m[5] = m[5] * (1 + HERO.foot * 1.978 / 735.73) - extra; put(layers.sign, m, q.o); } go('puddle', 'Puddle'); go('stream', 'stream'); go('nearL', 'Pillar near'); go('nearR', 'Pillar near'); go('grass', 'Grass');
  { const v = pose(DOWN.Vine, t).y; put(layers.vine, [1, 0, 0, 1, v * .0168, v * .99986 - extra]); }   // tilted 1 degree in Figma, so it slides along its own tilt
  put(layers.headline, same, 0); put(layers.bug, same, 0);
  // water only moves while you can see it
  for (const [id, a, b] of [['water', 260, 1500], ['drops', 1430, 1520], ['ripples', 1600, 1670], ['sparks', 420, 1500]]) { const on = !testing && y - 215 + b + FALL > 0 && y - 215 + a < 900 ? 'on' : ''; if ($(id).className !== on) { $(id).className = on; if (on && id !== 'sparks') inStep(id); if (on && id === 'sparks') { seenY = y - 215; sparks.forEach(moveSpark); } } }
  seenY = y - 215;
  floorAt = 900;
  const gone = y < -1590 - FALL; put(layers.under, [1, 0, 0, 1, 0, y], y < 900 && !gone ? 1 : 0);
  if (y >= 900 || gone) return;
  for (const [d, k] of [[2, 'depth 2 - pipes'], [3, 'depth 3 - far gears'], [4, 'depth 4 - near gears']]) {
    const a = `translateY(${pose(DOWN[k], t).y.toFixed(2)}px)`;
    if (depth[d].last.a !== a) depth[d].el.style.transform = depth[d].last.a = a;
  }
  for (const n of ['holeback', 'holedark', 'watertop']) put(layers[n], [1, 0, 0, 1, 0, pose(DOWN['back of the hole'], t).y]);   // the far edge of the hole drops as you sink past the floor
  const q = pose(DOWN['floor underside'], t); put(layers.underside, matrix(q, 720, 317), q.sy > .002 ? 1 : 0);
};
const turnGears = s => { for (const g of gears) if (!g.off && level < (g.far ? 2 : 1)) g.el.style.transform = `rotate(${(g.rest + g.way * s * 2.6 / g.teeth).toFixed(5)}rad)`; };
