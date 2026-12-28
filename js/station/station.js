/* Sponsors station: the horizontal part after the stats.
   Scrolling first drops through the ceiling, then slides the station sideways.
   World positions are the pixels of the Figma strip (12010 x 900). "eye" is the world position at the middle of the window.

   Three things change with the eye, so the station feels deep:
   1. Floor tile lines at the train lean away from the middle: straight in the centre, slanted at the sides.
   2. The side of the wall opens as its corner moves away from the middle, and folds flat when the corner is centred.
   3. The bottom of the floor above opens once that floor has risen past the middle of the window, like the Union Station floor. */
window.STATION = (() => {
  const WIDE = 12000, A = 5190, B = 8390;          // the wall is open from A to B, and the train stands behind
  const LEAN = .22;                                // how strong the depth is. 0 is flat
  const BEHIND = .12, FRONT = .1;                  // the train moves a little slower than the wall, the hanging vines a little faster
  const FALL = 1080, HOLD = 140;                   // scroll for the fall, then a short rest on the station name
  const EARTH = 240;                               // how much dark soil and grass sits on top of the station, where the stats end
  const TILE = 180, BACK = 766, BASE = 862;        // floor tile width, the platform edge, the foot of the wall
  const NAMES = ['Intellidrive', 'Intellidrive', 'Intellidrive', 'Intellidrive'];   // placeholder projects, same as Figma
  const THUMBS = [];                               // put image paths here to fill the windows

  const make = (tag, cls, html = '', parent) => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; if (parent) parent.append(e); return e; };
  const root = make('section', 'station'); root.setAttribute('aria-label', 'Sponsors station');
  const layer = name => make('div', 'st-layer st-' + name, '', root);
  const back = layer('back'), floor = layer('floor'), wall = layer('wall'), front = layer('front');
  const items = [];                                // everything that is only shown while it is near the window

  // every picture is 1px wider than its step, so no hairline shows between two of them
  const picture = (parent, src, x, y, w, h, extra) => {
    const e = make('img', '', '', parent); e.alt = ''; e.decoding = 'async'; e.dataset.src = src; e.width = w; e.height = h;
    e.style.cssText = `left:${x}px;top:${y}px;` + (extra || ''); items.push({el: e, x, w, parent}); return e;
  };
  const TOPS = {8: 77, 9: 80, 10: 776, 11: 586, 12: 655, 19: 0}, TALL = {'-1': 800, 0: 804, 1: 812, 2: 802, 3: 800, 4: 811, 5: 812, 6: 813, 7: 802, 8: 803, 9: 773, 10: 103, 11: 280, 12: 205, 13: 816, 14: 814, 15: 802, 16: 799, 17: 816, 18: 816, 19: 900};
  const beam = (x, w) => { const e = make('div', 'st-green', '', wall); e.style.cssText = `left:${x}px;width:${w}px`; };
  beam(-600, A + 600); beam(B, 11500 - B);         // the green beam reaches up to the floor above, and shows until the bottom of that floor opens
  for (let i = 8; i < 14; i++) picture(back, `train${i}.webp`, i * 600, 0, 601, i < 12 ? 770 : i === 12 ? 774 : 773);
  for (let i = -1; i < 20; i++) picture(wall, `wall${i < 0 ? 'start' : i}.webp`, i * 600, TOPS[i] ?? 84, 601, TALL[i]);

  /* ---------- train windows: buttons, so a project can open on the hanging screen ---------- */
  const windows = NAMES.map((name, i) => {
    const b = make('button', 'st-window', '<b></b><span></span>', back); b.firstChild.textContent = name; b.style.left = 5500 + i * 380 + 'px';
    b.setAttribute('aria-label', 'Show project: ' + name); b.setAttribute('aria-expanded', 'false');
    if (THUMBS[i]) b.lastChild.style.backgroundImage = `url(${THUMBS[i]})`;
    b.onclick = () => { const again = open === i; show(again ? -1 : i); };
    items.push({el: b, x: 5500 + i * 380, w: 345, parent: back}); return b;
  });
  let open = -1, eyeNow = 720, wideNow = 1440;
  const screen = make('div', 'st-screen', '<img alt="" width="800" height="516" data-src="screen.webp">', wall);
  const show = i => {
    open = i; windows.forEach((b, n) => b.setAttribute('aria-expanded', n === i));
    if (i >= 0) { const k = Math.min(1, wideNow * .94 / 800); screen.style.left = eyeNow - 400 * k + 'px'; screen.style.setProperty('--k', k); screen.at = eyeNow; }
    screen.classList.toggle('isDown', i >= 0);
  };
  // a click anywhere outside the sign puts it away. The windows switch it themselves
  document.addEventListener('click', e => { if (open >= 0 && !e.target.closest('.st-screen, .st-window')) show(-1); });
  addEventListener('keydown', e => { if (e.key === 'Escape') show(-1); });

  /* ---------- wall corners, floor ---------- */
  const deep = y => 128 + (y - 96) * 638 / 766;    // where a height on the wall ends up at the back of its side
  const joints = [...Array(13)].map((_, i) => `M0 ${142 + 54 * i}L160 ${deep(142 + 54 * i).toFixed(1)}`).join('');
  const side = (cls, flip) => make('div', 'st-side ' + cls, `<svg width="160" height="900" viewBox="0 0 160 900" fill="none"><g${flip ? ' transform="translate(160 0) scale(-1 1)"' : ''}>
    <linearGradient id="g${cls}"><stop stop-color="#8c8260"/><stop offset="1" stop-color="#5b5540"/></linearGradient>
    <path d="M0 84L160 118V766L0 862Z" fill="url(#g${cls})"/><path d="${joints}M88 100V808" stroke="#1f1d14" stroke-opacity=".5" stroke-width="1.5"/>
    <path d="M0 834L160 742.7V766L0 862Z" fill="#0c3a33"/><path d="M0 84L160 118V166.3L0 142Z" fill="#155a4e"/><path d="M158 118V766" stroke="#1f1d14" stroke-opacity=".6" stroke-width="4"/></g></svg>`, root);
  const left = side('st-left'), right = side('st-right', true);
  root.insertBefore(left, wall); root.insertBefore(right, wall);
  const under = make('div', 'st-beam', '', root); root.insertBefore(under, left);
  root.prepend(make('div', 'st-bg'));
  floor.innerHTML = '<svg width="2640" height="134" viewBox="-600 766 2640 134" fill="none"><path class="shade" fill="#151b1c" fill-opacity=".3"/><path class="lines" stroke="#2b302e" stroke-opacity=".32" stroke-width="2"/></svg>';
  const shade = floor.querySelector('.shade'), lines = floor.querySelector('.lines');

  /* ---------- station name and dripping water ---------- */
  const name = make('div', 'st-name', 'SPONSORS', wall);
  const title = {el: name};
  const drips = make('div', 'st-drips', [[640, 1.5, 7], [719, 1.15, 9], [806, 1.8, 7]].map(([x, s, w], i) =>
    `<i style="left:${x - w / 2}px;width:${w}px;height:${w}px;animation-duration:${s}s;animation-delay:${-i * .57}s"></i>`
    + [[-26, -30], [-12, -44], [6, -36], [20, -46], [32, -26]].map(([dx, dy], n) => `<b style="left:${x - 3.5}px;width:${6 + n % 3}px;height:${6 + n % 3}px;--x:${dx}px;--y:${dy}px;animation-duration:${s}s;animation-delay:${-i * .57 + n * .02}s"></b>`).join('')).join(''), wall);

  /* ---------- nearest layer: the floor above with its soil, bare vines, dark grass ---------- */
  const below = make('div', 'st-below', '<svg width="2640" height="42" viewBox="-600 56 2640 42" fill="none"><path class="slab" fill="#082320"/><path class="lines" stroke="#14463d" stroke-width="2.5"/><path class="edge" fill="#041815"/></svg>', root);
  root.insertBefore(below, front);
  const slab = below.querySelector('.slab'), edge = below.querySelector('.edge'), ribs = below.querySelector('.lines');
  const roofs = make('div', 'st-layer st-roof', '', root);
  const soil = [0, 1, 2].map(i => picture(roofs, `earth${i}.webp`, i * 1000 - 600, -560, i < 2 ? 1001 : 1000, 640));   // only seen during the fall
  for (let i = 0; i < 11; i++) picture(roofs, `roof${i}.webp`, i * 1200 - 600, -30, i < 10 ? 1201 : 160, 190);
  picture(roofs, 'leak.webp', 580, -4, 280, 420);
  const fore = layer('front');                     // the dark grass is the nearest thing. The vines hang from behind the edge of the floor above
  // [picture, left, top, width, height, mirrored]
  const NEAR = [...[[-120, 520], [3190, 494], [4900, 416, 1], [7180, 546, 1], [10790, 351]].map(([x, w, m]) => ['vinelong', x, 66 - 10 * w / 520, w, w * 311 / 520, m]),
    ...[[1010, 496], [2472, 558, 1], [4250, 527], [5480, 620], [8250, 620], [9434, 496, 1]].map(([x, w, m]) => ['vineshort', x, 66 - 10 * w / 620, w, w * 161 / 620, m]),
    // long dark grass: [left, size, which clump, mirrored]
    ...[[-190, 1, 0], [1140, 1, 1], [1990, .72, 1, 1], [2560, .8, 2], [3330, 1, 0, 1], [4300, .7, 1], [4930, .95, 0], [6250, 1, 1], [7235, .9, 1], [8190, 1.05, 0, 1], [9180, .7, 1], [9900, .95, 2]].map(([x, k, n, m]) => { const [w, h, up] = [[560, 290, 270], [420, 210, 190], [680, 250, 230]][n]; return ['grass' + n, x, 900 - up * k, w * k, h * k, m]; })];
  const near = NEAR.map(([src, x, y, w, h, m]) => { const e = make('div', 'st-near', '', src[0] === 'g' ? fore : front), i = make('img', '', '', e); i.alt = ''; i.dataset.src = src + '.webp'; i.width = w; i.height = h; i.style.setProperty('--m', m ? -1 : 1); if (src[0] === 'g') { e.classList.add('sway'); i.style.animationDelay = -(x % 7) + 's'; } e.style.top = y + 'px'; return {el: e, x, w, last: ''}; });
  // the rest of the page is a picture, so only the station is left open to screen readers and the keyboard
  const start = stage => { stage.removeAttribute('aria-hidden'); for (const c of stage.children) c.setAttribute('aria-hidden', 'true'); stage.append(root); };

  let loaded = false;
  const load = () => { if (loaded) return; loaded = true; for (const i of root.querySelectorAll('img[data-src]')) { i.src = 'assets/station/' + i.dataset.src; if (i.decode) i.decode().catch(() => {}); } };
  const move = (el, x) => { const t = `translate3d(${x.toFixed(2)}px,0,0)`; if (el.at !== t) el.style.transform = el.at = t; };
  const seen = (it, on) => { if (it.on !== on) { it.on = on; it.el.style.visibility = on ? 'visible' : 'hidden'; } };
  const n1 = v => v.toFixed(1);
  let D = FALL, on = false, lastEye = null, lastV = 0, lastY = null, lastQ = 0, running = null;

  /* The station fits the height of the window, so nothing at the bottom is cut off when a browser bar or header takes some of it. A wide window sees more wall instead.
     q: station size next to the rest of the page. top: where the window starts, in Figma pixels of the page. */
  const fitted = view => { const q = view.q || 1, V = view.V / q; return {q, top: view.top || 0, V, L: q < 1 ? 720 - V / 2 : view.L, R: q < 1 ? 720 + V / 2 : view.R}; };
  const fall = v => FALL - v.top - EARTH * (1 - v.q);   // the soil always meets the end of the stats

  // far: how many Figma pixels past the end of the stats. view: the layout (V wide, L and R edges)
  const draw = (far, page, still) => {
    const view = fitted(page); D = fall(view);
    const vis = far > -EARTH - 260; if (vis !== on) { on = vis; root.style.visibility = vis ? 'visible' : 'hidden'; lastEye = null; if (!vis) show(-1); }
    const wet = vis && !still && far > 200 && far < D + 1700; if (wet !== running) { running = wet; drips.classList.toggle('on', wet); }
    if (!vis) return;
    const y = Math.max(0, D - far), at0 = y + view.top; if (at0 !== lastY || view.q !== lastQ) {
      lastY = at0; lastQ = view.q; root.style.transform = `translate3d(${(720 * (1 - view.q)).toFixed(2)}px,${at0.toFixed(2)}px,0) scale(${view.q.toFixed(5)})`;
      const open = Math.max(0, Math.min(1, 1 - y / view.q / 450)); below.style.transform = `scaleY(${open.toFixed(4)})`; below.style.visibility = open > .01 ? 'inherit' : 'hidden';
      for (const e of soil) e.style.display = y > 0 ? '' : 'none'; }
    const s = Math.max(0, Math.min(WIDE - view.R, far - D - HOLD)), eye = s + 720;
    if (eye === lastEye && view.V === lastV) return;
    if (view.V !== lastV) { const k = Math.min(1, view.V * .84 / 830); name.style.transform = `scale(${k})`; }
    lastEye = eyeNow = eye; lastV = wideNow = view.V;
    const slow = (eye - (A + B) / 2) * BEHIND, L = view.L - 60, R = view.R + 60;
    move(wall, -s); move(roofs, -s); move(back, slow - s);
    for (const it of items) { const x = it.x - s + (it.parent === back ? slow : 0); let v = x < R + 240 && x + it.w > L - 240; if (it.parent === back) v = v && B - s > L && A - s < R; seen(it, v); }
    for (const it of near) { const x = it.x - s - (eye - it.x - it.w / 2) * FRONT, v = x < R + 200 && x + it.w > L - 200; seen(it, v); if (v) move(it.el, x); }
    seen(title, s < 1500);
    if (open >= 0 && Math.abs(eye - screen.at) > view.V * .75) show(-1);
    // the bottom of the floor above: its joints lean toward the middle
    { const e = Math.min(R, 11556 - s); let d = ''; for (let i = Math.floor((s + L - 60 - 200) / 118); i * 118 + 60 - s < e + 200; i++) { const p = i * 118 + 60 - s, q = p + (eye - s - p) * .12; if (Math.min(p, q) < e) d += `M${n1(p)} 56L${n1(q)} 98`; }
      slab.setAttribute('d', `M${n1(L)} 56H${n1(e)}V98H${n1(L)}Z`); edge.setAttribute('d', `M${n1(L)} 92H${n1(e)}V98H${n1(L)}Z`); ribs.setAttribute('d', d); }
    // depth
    const a = A - s, b = B - s, gap = b > L && a < R;
    if (floor.on !== gap) { floor.on = gap; floor.style.visibility = under.style.visibility = back.style.visibility = gap ? 'inherit' : 'hidden'; }
    const wa = Math.max(0, (eye - A) * LEAN), wb = Math.max(0, (B - eye) * LEAN), la = gap && wa > .2 && a + wa > L, rb = gap && wb > .2 && b - wb < R;
    if (left.on !== la) { left.on = la; left.style.visibility = la ? 'inherit' : 'hidden'; } if (right.on !== rb) { right.on = rb; right.style.visibility = rb ? 'inherit' : 'hidden'; }
    if (la) left.style.transform = `translate3d(${n1(a)}px,0,0) scaleX(${(wa / 160).toFixed(4)})`;
    if (rb) right.style.transform = `translate3d(${n1(b - wb)}px,0,0) scaleX(${(wb / 160).toFixed(4)})`;
    if (!gap) return;
    under.style.transform = `translate3d(${n1(a)}px,0,0)`;
    const at = (x, h) => x - s + (eye - x) * LEAN * (BASE - h) / (BASE - BACK), x0 = Math.max(a, L), x1 = Math.min(b, R);
    let d = ''; for (const h of [770, 804, 848]) d += `M${n1(x0)} ${h}H${n1(x1)}`;
    for (let x = (A + B) / 2 - 8 * TILE; x < B; x += TILE) { const p = at(x, BACK), q = at(x, 900); if (Math.max(p, q) > L && Math.min(p, q) < R) d += `M${n1(p)} ${BACK}L${n1(q)} 900`; }
    lines.setAttribute('d', d);
    const ka = wa / 160, kb = wb / 160;
    shade.setAttribute('d', `M${n1(a)} 862L${n1(a + wa)} 766H${n1(a + wa + 90 * ka)}L${n1(a + 80 * ka)} 862ZM${n1(b)} 862L${n1(b - wb)} 766H${n1(b - wb - 90 * kb)}L${n1(b - 80 * kb)} 862Z`);
  };
  // scroll lengths, in Figma pixels
  const length = page => { const v = fitted(page); D = fall(v); return D + HOLD + WIDE - v.R; };
  return {start, load, draw, length, get DROP() { return D; }, HOLD, A, B, open: show};
})();
