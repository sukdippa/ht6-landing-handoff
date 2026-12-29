/* Hero: the window, the ladybug, the pull-back into Union Station and the sign.
   heroLayout() draws the layers for the current width. drawIntro(t) poses them at a time in the intro. */
const wrapText = (text, font, size, space, width) => { pen.font = `${font} ${size}px "Inter Variable"`; const lines = ['']; for (const w of text.split(' ')) for (const bit of w === 'not-for-profit' ? ['not-', 'for-profit'] : [w]) {
  const now = lines[lines.length - 1], next = now + (now && !(bit === 'for-profit' && now.endsWith('not-')) ? ' ' : '') + bit; pen.measureText(next).width + next.length * space * size > width && now ? lines.push(bit) : lines[lines.length - 1] = next; } return lines; };
const BOLD = 'Hack the 6ix is the largest summer student-run, not-for-profit hackathon based in Toronto, now in its 12th iteration.';
const BODY = 'We take pride in the diversity and talent of our hackers, who help us become a key player in the Toronto tech environment. As such, we provide an outlet for students to present their ideas of the future.';
const SIGN = PIECE.sign.slice(0, PIECE.sign.indexOf('<text')).match(/<(?:path|ellipse)[^>]*>/g).map(el => {
  const d = (el.match(/ d='([^']+)'/) || [])[1]; if (!d) return {el};
  let a = 1e9, b = 1e9, c = -1e9, e = -1e9; warpPath(d, (x, y) => { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); e = Math.max(e, y); return [x, y]; }, OX, OY); return {el, d, a, b, c, e}; });
const signArt = () => {                              // the board stretches, everything hung on it keeps its shape
  const {T, lerp, V} = LAY, x0 = lerp(102, 536, T), w = lerp(560, 368, T), big = lerp(20, 19, T), small = lerp(16, 15.5, T), tx = lerp(28, 24, T), room = w - tx * 2;
  const a = wrapText(BOLD, 600, big, -.017, room), b = wrapText(BODY, 400, small, -.011, room), high = Math.max(274, 103 + 24 * (a.length - 1) + 39 + 20 * (b.length - 1) + 44);
  const foot = lerp(0, 40, T), top = 760 + foot - high, k = w / 560;
  const X = x => x0 + (x - 102) * k, Y = y => y < 560 ? y + top - 486 : y > 748 ? y + foot : lerp(560 + top - 486, 748 + foot, (y - 560) / 188);
  const art = SIGN.map(q => {
    if (!q.d) return `<ellipse cx="${X(382) + OX}" cy="${826 + foot + OY}" rx="${270 * k}" ry="12" fill="#012822" fill-opacity=".5"/>`;
    const cx = (q.a + q.c) / 2, cy = (q.b + q.e) / 2, leg = q.c - q.a < 40 && q.e > 780, board = !leg && (cy > 484 && cy < 752 && q.e - q.b > 200 || q.c - q.a > 300 || cy > 495 && cy < 750 && q.a >= 110 && q.c <= 652 && q.e - q.b > 55);
    if (board) return q.el.replace(q.d, warpPath(q.d, (x, y) => [x < 115 ? x0 + x - 102 : x > 649 ? x0 + w + x - 662 : X(x), Y(y)], OX, OY));
    const dx = cx < 212 ? x0 - 102 : cy > 760 && cx > 470 || cx > 636 ? x0 + w - 662 : X(cx) - cx, dy = cy > 752 || leg ? foot : top - 486;
    return `<g transform="translate(${dx} ${dy})">${q.el}</g>`;
  }).join('');
  const say = (lines, y, step, size, weight, color, sp) => `<text fill="${color}" font-family="Inter Variable,Inter,sans-serif" font-size="${size}" font-weight="${weight}" letter-spacing="${sp}em">${lines.map((l, i) => `<tspan x="${OX + x0 + tx}" y="${OY + y + i * step}">${l}</tspan>`).join('')}</text>`;
  return {box: [x0 - 32, top - 46, w + 80, 846 + foot - top + 46], foot, html: art + say(['About Hack the 6ix'], top + 48.3, 0, 20, 500, '#FBE4C1', -.017) + say(a, top + 103.3, 24, big, 600, '#FBE4C1', -.017) + say(b, top + 103.3 + 24 * (a.length - 1) + 38.5, 20, small, 400, '#CCD6CD', -.011)};
};
const heroLayout = () => {
  const {T, V, L, R, lerp} = LAY, wide = V > 1439.5, st = lerp(1, .78, T), S = about(st, 720, 704), move = (x, y = 0) => `translate(${x} ${y})`;
  // the camera zooms towards one window pane; on a phone that pane sits somewhere else
  HERO = {dx: 720 + (781.9 - 720) * st - 781.9, dy: 704 + (503.4 - 704) * st - 503.4, sky: lerp(1, 1.15, T), lift: lerp(0, -140, T), side: lerp(0, -36, T), clock: [lerp(0, -230, T), 0], sign: [0, lerp(0, -330, T)], bug: lerp(1, .62, T), foot: 0};
  fill('skyline', [130, 500, 1420, 760], piece('skyline'));
  if (V >= 1120) fill('headline', [190, 240, 1060, 300], wide ? piece('headline') : piece('headline').replace(/(<tspan x=')(\d+\.?\d*)/g, (m, a, x) => a + (x < 2500 ? +x + L * .85 : x - L * .85)));
  else { const top = 82 / scale + 12, f = Math.min(lerp(1.05, .74, (1120 - Math.max(416, V)) / 704), (294 - top) / 272), x = OX + L + lerp(60, 32, T), y = OY + top + 90 * f, t = (s, z, X, Y) => `<text fill="#0F4455" font-family="Work Sans Variable,Work Sans,sans-serif" font-size="${z}" font-weight="500" letter-spacing="-.055em"><tspan x="${X}" y="${Y}">${s}</tspan></text>`;
    fill('headline', [L, 60, V, 400], grp(move(-OX, -OY), t('Hack', 128 * f, x, y) + t('the 6ix', 128 * f, x, y + 120 * f) + t('Myhal Toronto, July 1, 2027', 38 * f, x + 4 * f, y + 180 * f))); }
  const full = clip([0, 0, 1440, 754]);
  fill('wall', clip([0, 0, 1440, 712]), wide ? piece('wall') : grp(S, piece('wall')));
  const pill = (list, f) => list.map(([k, ...m], i) => `<use href="#${slug(k)}" transform="${f(m, i)}"/>`).join(''), raw = m => `matrix(${m.join(' ')})`;
  const far = (m, i) => { const x = 720 + (m[4] - 720) * st, X = i ? Math.min(x, R + 10 - 60 * st) : Math.max(x, L - 10); return `translate(${X} ${704 + (m[5] - 704) * st}) scale(${m[0] * st})`; };
  const mids = (m, i) => `translate(${lerp(m[4], i ? 1000 : 425, T)} ${m[5]}) scale(${m[0]})`;
  fill('pillars', full, wide ? place('pfar') + piece('beam') + place('pmid') : pill(PLACE.pfar, far) + grp(S, piece('beam')) + pill(PLACE.pmid, mids));
  fill('floor', clip([0, 704, 1440, 196]), piece('floor'));
  fill('puddle', [482, 846, 440, 40], wide ? piece('puddle') : grp(about(1, 697, 866, 697, 866, lerp(1, .74, T)), piece('puddle')));
  const rk = lerp(1, 0, LAY.smooth(.35, .6, T)); layers.rocks.hide = layers.rock.hide = rk < .02;
  const rx = -L * .75; fill('rocks', [1078 + rx, 716, 105, 62], grp(move(rx) + about(rk, 1130, 776), piece('rocks'))); fill('rock', [956 + rx, 755, 92, 62], grp(move(rx) + about(rk, 1002, 816), piece('rock')));
  const cs = lerp(1, .75, T), cx = lerp(1289, 870, T); fill('clock', [cx - 138 * cs, 799 - 692 * cs, 276 * cs, 694 * cs], wide ? piece('clock') : grp(about(cs, 1289, 799, cx), piece('clock')));
  if (wide) fill('sign', [70, 440, 640, 410], piece('sign')); else { const q = signArt(); HERO.foot = q.foot; fill('sign', q.box, grp(move(-OX, -OY), q.html)); }
  fill('stream', [602, 860, 200, 40], piece('stream'));
  const nl = L + lerp(0, -56, T), nr = -nl; fill('nearL', [nl, 0, 92, 850], grp(move(nl), place('pnear'))); fill('nearR', [1372 + nr, 0, 68, 850], grp(move(nr), place('pnear')));
  fill('vine', [-14 + nl, 165, 119, 292], grp(move(nl), piece('vine')));
  const gs = lerp(1, .6, T); fill('grass', [R - 310 * gs, 900 - 160 * gs, 310 * gs, 160 * gs], grp(about(gs, 1440, 900, R), place('fgrass')));
};

// the ladybug is two drawings: walking (side) and flying (head-on, in separate parts)
const BUG = ['wing L', 'wing R', 'body', 'shell L', 'shell R', 'legs', 'thorax', 'head'], bugBox = [0, 0, 691.49, 518.62];
const bug = document.createElement('div'); bug.className = 'layer'; stage.append(bug);
const part = (name, inner, parent) => { const el = document.createElement('div'); el.className = 'layer'; el.innerHTML = svg(bugBox, inner); parent.append(el); return {el, last: {}}; };
const fly = document.createElement('div'); fly.className = 'layer'; bug.append(fly);
const parts = {}; for (const n of BUG) parts[n] = part(n, piece('bug ' + n), fly);
const feelers = ['283:265', '283:266'].map(n => { const g = document.createElement('div'); g.className = 'layer'; g.innerHTML = svg(bugBox, piece('bug ' + n)); parts.head.el.append(g); return g; });
const walk = part('walk', piece('bugside'), bug);
layers.bug = {el: bug, box: null, last: {}}; layers.fly = {el: fly, last: {}};

// on a phone the skyline ends up larger and higher, so it still shows above the sign
const sky = (m, k) => { const s = 1 + (HERO.sky - 1) * k; return [m[0] * s, m[1] * s, m[2] * s, m[3] * s, 720 + (m[4] - 720) * s + HERO.side * k, 704 + (m[5] - 704) * s + HERO.lift * k]; };
const skyIn = t => ease(EASE, Math.min(1, t / 1.8));
const drawIntro = t => {
  floorAt = 900;
  setMode('intro');
  const aim = (m, o = [0, 0]) => { m[4] += (HERO.dx + o[0]) * (1 - m[0]); m[5] += (HERO.dy + o[1]) * (1 - m[3]); return m; };   // the sign and clock pass beside the camera, not in front of it
  let [m, q] = from(INTRO.skyline, t); put(layers.skyline, sky(m, skyIn(t)), q.o, q.b);
  [m, q] = from(INTRO.headline, t); put(layers.headline, m, q.o, q.b);
  [m] = from(INTRO.station, t); aim(m);
  for (const n of ['wall', 'floor', 'pillars', 'puddle', 'rocks', 'rock']) put(layers[n], m);
  put(layers.clock, aim([...m], HERO.clock).map((v, i) => i === 4 ? v - HERO.dx * (1 - m[0]) : i === 5 ? v - HERO.dy * (1 - m[3]) : v), 1, pose(INTRO['Station clock'], t).b);
  [m] = from(INTRO.foreground, t); aim(m); for (const n of ['nearL', 'nearR', 'vine', 'grass']) put(layers[n], m);
  [m, q] = from(INTRO.sign, t); aim(m, HERO.sign); put(layers.sign, m, q.o, q.b);
  put(layers.stream, same, 0);
  put(layers.under, [1, 0, 0, 1, 0, 899.9], t > 2.2 ? .999 : 0);   // waiting just below the screen, so it is ready for the first scroll
  // ladybug: the flight moves both drawings, then each has its own small moves
  const F = INTRO['ladybug flight'], c = [F.box[2] / 2, F.box[3] / 2]; q = pose(F, t);
  m = matrix(q, ...c); m[4] += F.box[0]; m[5] += F.box[1];
  { const s = HERO.bug, X = LAY.lerp(1050, 815, LAY.T), Y = 712; m = [m[0] * s, m[1] * s, m[2] * s, m[3] * s, X + (m[4] - 1050) * s, Y + (m[5] - Y) * s]; }   // smaller and nearer the middle on a phone
  if (flown) q.o = 0;
  put(layers.bug, m, q.o, q.b);
  if (q.o > 0) {
    const h = pose(INTRO['ladybug head-on'], t); put(layers.fly, matrix(h, ...c), h.o);
    if (h.o > 0) for (const n of BUG) { const k = INTRO[n], w = matrix(pose(k, t), ...c); w[4] += k.box[0]; w[5] += k.box[1]; put(parts[n], w); }
    const o = at([[.46, 0, 'L'], [.6, 1, EASE]], t); feelers.forEach(f => f.style.opacity = o);
    const s = INTRO.ladybug, z = pose(s, t); put(walk, matrix(z, ...mid(s.box)), z.o);
  }
};
