/* Sponsors station: the horizontal part after the stats.
   Scrolling first drops through the ceiling, then slides the station sideways.
   World positions are the pixels of the Figma strip (12010 x 900). "eye" is the world position at the middle of the window.

   Two things change with the eye, so the station feels deep:
   1. Floor tile lines at the train lean away from the middle: straight in the centre, slanted at the sides.
   2. The side of the wall opens as its corner moves away from the middle, and folds flat when the corner is centred. */
window.STATION = (() => {
  /* Two strips share this code: the wide one, and a phone one with smaller sponsor boards closer together, used when fewer than NARROW Figma pixels fit across.
     Everything after the boards is the same on both, only 1800 further left on the phone strip. Positions that differ are written as [wide, phone], and null means it is not on that strip. */
  const NARROW = 900, MOVE = 1800, both = x => [x, x - MOVE];
  let phone = null, WIDE = 12000, A = 5190, B = 8390;   // the wall is open from A to B, and the train stands behind
  const LEAN = .22;                                // how strong the depth is. 0 is flat
  const BEHIND = .12, FRONT = .1, GRASS = .2, VINES = .4;   // the train moves a little slower than the wall. The booth, the front grass and the hanging vines move faster, in that order
  const FALL = 1080, HOLD = 140;                   // scroll for the fall, then a short rest on the station name
  const EARTH = 240;                               // how much dark soil and grass sits on top of the station, where the stats end
  const TILE = 180, BACK = 766, BASE = 862;        // floor tile width, the platform edge, the foot of the wall
  const NAMES = ['Intellidrive', 'Intellidrive', 'Intellidrive', 'Intellidrive'];   // placeholder projects, same as Figma
  const THUMBS = [];                               // put image paths here to fill the windows

  const make = (tag, cls, html = '', parent) => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; if (parent) parent.append(e); return e; };
  const root = make('section', 'station'); root.setAttribute('aria-label', 'Sponsors station');
  const layer = name => make('div', 'st-layer st-' + name, '', root);
  const back = layer('back'), floor = layer('floor'), wall = layer('wall'), roof = layer('roof'), front = layer('front'), nearest = layer('nearest');
  const items = [];                                // everything that is only shown while it is near the window

  // Every picture is its own layer that the browser only slides, and it is only there while it is near the window. That is what keeps scrolling light.
  // It is 1px wider than its step, so no hairline shows between two of them
  const picture = (parent, src, xs, y, w, h) => {
    const e = make('img', '', '', parent); e.alt = ''; e.decoding = 'async'; e.dataset.src = src; e.width = w; e.height = h;
    e.style.cssText = `top:${y}px;display:none`; items.push({el: e, xs, w, parent, on: false}); return e;
  };
  const TOPS = {0: 0, 6: 42, 8: 55, 9: 28, 10: 776, 11: 586, 12: 655, 19: 0}, TALL = {0: 900, 1: 840, 2: 830, 3: 806, 4: 830, 5: 820, 6: 853, 7: 841, 8: 842, 9: 825, 10: 103, 11: 280, 12: 205, 13: 809, 14: 830, 15: 830, 16: 820, 17: 844, 18: 844, 19: 900};
  for (let i = 8; i < 14; i++) picture(back, `train${i}.webp`, both(i * 600), 0, 601, i < 12 ? 770 : i === 12 ? 774 : 773);
  make('div', 'st-dark', '', wall);                // the inside of the left wall, for wide windows
  for (let i = 0; i < 20; i++) picture(wall, `wall${i}.webp`, [i * 600, i > 7 && i !== 17 && i !== 18 ? i * 600 - MOVE : null], TOPS[i] ?? 56, 601, TALL[i]);
  for (const [i, tall] of [[0, 900], [1, 830], [2, 830], [3, 839], [4, 841], [14, 844], [15, 844]]) picture(wall, `phone${i}.webp`, [null, i * 600], i ? 56 : 0, 601, tall);

  /* ---------- train windows: buttons, so a project can open on the hanging screen ---------- */
  const windows = NAMES.map((name, i) => {
    const b = make('button', 'st-window', '<b></b><span></span>', back); b.firstChild.textContent = name;
    b.setAttribute('aria-label', 'Show project: ' + name); b.setAttribute('aria-expanded', 'false');
    if (THUMBS[i]) b.lastChild.style.backgroundImage = `url(${THUMBS[i]})`;
    b.onclick = () => { const again = open === i; show(again ? -1 : i); };
    items.push({el: b, xs: both(5500 + i * 380), w: 345, parent: back}); return b;
  });
  let open = -1, eyeNow = 720, wideNow = 1440;
  const screen = make('div', 'st-screen', '<img alt="">', wall);
  let swap = 0;
  const hang = () => {                             // in the middle of what you see right now
    const w = phone ? 384 : 800, k = Math.min(1, wideNow * .94 / w); screen.style.left = eyeNow - w / 2 * k + 'px'; screen.style.setProperty('--k', k); screen.at = eyeNow; screen.classList.add('isDown');
  };
  const show = i => {
    const wasOpen = open >= 0; open = i; windows.forEach((b, n) => b.setAttribute('aria-expanded', n === i));
    if (i < 0) { clearTimeout(swap); swap = 0; screen.classList.remove('isDown'); return; }
    if (swap) return; if (!wasOpen) { screen.classList.remove('isGone'); return hang(); }
    // another project while the sign is out: it fades away, then comes down again where you are now
    screen.classList.add('isGone'); screen.at = eyeNow;
    swap = setTimeout(() => { swap = 0; screen.classList.add('isReset'); screen.classList.remove('isDown', 'isGone'); screen.offsetWidth; screen.classList.remove('isReset'); hang(); }, 280);
  };
  // a click anywhere outside the sign puts it away. The windows switch it themselves
  document.addEventListener('click', e => { if (open >= 0 && !e.target.closest('.st-screen, .st-window')) show(-1); });
  addEventListener('keydown', e => { if (e.key === 'Escape') show(-1); });

  /* ---------- interface on the wall: the sponsor button and the question card ----------
     HELLO is where both lead for now. There is no server yet, so the form checks what you typed and sends nothing. Web dev: connect it in onsubmit. */
  const HELLO = 'hello@hackthe6ix.com', ARROW = '<svg width="16" height="16" fill="none" aria-hidden="true"><path d="M3 8h10m0 0L9 4m4 4-4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const onWall = (el, xs, w) => items.push({el, xs, w, parent: wall, on: true});
  const sponsor = make('a', 'btn btn-light btn-large st-sponsor', 'Become a sponsor', wall); sponsor.href = 'mailto:' + HELLO; onWall(sponsor, [4097.5, 2352.5], 295);
  const MOSS = '<img class="moss" style="left:26px;top:-8.5px" src="assets/station/mossleft.webp" alt="" width="192" height="21"><img class="moss" style="right:30px;top:-7.5px" src="assets/station/mossright.webp" alt="" width="108" height="19">';
  const card = make('form', 'st-card', `${MOSS}<h2>Contact Us</h2>
    <label for="ask-mail">Your email</label><input id="ask-mail" type="text" inputmode="email" autocomplete="email" placeholder="you@school.ca" aria-describedby="ask-mail-note"><p class="note" id="ask-mail-note" role="alert"></p>
    <label for="ask-text">Your question</label><textarea id="ask-text" placeholder="Can I come without a team?" aria-describedby="ask-text-note"></textarea><p class="note" id="ask-text-note" role="alert"></p>
    <div class="row"><button class="btn btn-light">Send ${ARROW}</button><a href="mailto:${HELLO}">${HELLO}</a></div><p class="done" role="status"></p>`, wall);
  card.noValidate = true; onWall(card, both(9313), 456);
  const field = id => card.querySelector('#' + id), wrong = (id, text) => { const f = field(id); f.toggleAttribute('data-wrong', !!text); f.setAttribute('aria-invalid', !!text); field(id + '-note').textContent = text; return text; };
  const checkMail = v => !v ? 'Add your email so we can reply' : !v.includes('@') ? 'This email is missing its @' : !/^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(v) ? 'This email is missing its ending, like .ca' : '';
  card.oninput = e => { if (e.target.hasAttribute('data-wrong')) wrong(e.target.id, ''); card.querySelector('.done').textContent = ''; };
  card.onsubmit = e => {
    e.preventDefault(); const a = wrong('ask-mail', checkMail(field('ask-mail').value.trim())), b = wrong('ask-text', field('ask-text').value.trim() ? '' : 'Type your question first');
    card.querySelector('.done').textContent = a || b ? '' : 'This is a preview, so nothing was sent.'; if (a || b) field(a ? 'ask-mail' : 'ask-text').focus({preventScroll: true});
  };

  /* ---------- wall corners, floor ---------- */
  const deep = y => 128 + (y - 96) * 638 / 766;    // where a height on the wall ends up at the back of its side
  const joints = [...Array(13)].map((_, i) => `M0 ${142 + 54 * i}L160 ${deep(142 + 54 * i).toFixed(1)}`).join('');
  const side = (cls, flip) => make('div', 'st-side ' + cls, `<svg width="160" height="900" viewBox="0 0 160 900" fill="none"><g${flip ? ' transform="translate(160 0) scale(-1 1)"' : ''}>
    <linearGradient id="g${cls}"><stop stop-color="#7d7b58"/><stop offset="1" stop-color="#3e4a3c"/></linearGradient>
    <path d="M0 84L160 118V766L0 862Z" fill="url(#g${cls})"/><path d="${joints}M88 100V808" stroke="#1f1d14" stroke-opacity=".5" stroke-width="1.5"/>
    <path d="M0 834L160 742.7V766L0 862Z" fill="#0c3a33"/><path d="M0 84L160 118V166.3L0 142Z" fill="#155a4e"/><path d="M158 118V766" stroke="#1f1d14" stroke-opacity=".6" stroke-width="4"/><path d="M0 862L160 766H250L80 862Z" fill="#151b1c" fill-opacity=".3"/></g></svg>`, root);
  const left = side('st-left'), right = side('st-right', true);
  root.insertBefore(left, wall); root.insertBefore(right, wall);
  const under = make('div', 'st-beam', '', root); root.insertBefore(under, left);
  root.prepend(make('div', 'st-bg'));
  /* The floor tiles are one flat drawing of the whole opening. A single 3D transform lays it down, so the lines lean away from the middle by themselves:
     LEAN sets how much narrower the far edge (BACK) is than the near edge (bottom of the window). */
  const DEEP = 900 - BACK, w0 = 1 / (1 - LEAN), w1 = 1 / (1 + LEAN * (900 - BASE) / (BASE - BACK)), bend = (w1 - w0) / DEEP;
  const lay = `matrix3d(1,0,0,0, 0,${w1.toFixed(5)},0,${bend.toFixed(7)}, 0,0,1,0, 0,0,0,${w0.toFixed(5)})`, flat = h => (h - BACK) * w0 / (w1 - bend * (h - BACK));
  let grid = ''; for (let x = (A + B) / 2 % TILE - A % TILE; x < B - A; x += TILE) if (x > 0) grid += `M${x} 0V${DEEP}`; for (const h of [770, 804, 848]) grid += `M0 ${flat(h).toFixed(1)}H${B - A}`;
  const tiles = make('div', 'st-tiles', `<svg width="${B - A}" height="${DEEP}" fill="none"><path d="${grid}" stroke="#2b302e" stroke-opacity=".32" stroke-width="2"/></svg>`, floor);

  /* ---------- station name and dripping water ---------- */
  const name = make('div', 'st-name', 'SPONSORS', wall);
  const title = {el: name};
  const drips = make('div', 'st-drips', [[640, 1.5, 7], [719, 1.15, 9], [806, 1.8, 7]].map(([x, t, w], i) =>
    `<i style="left:${x - w / 2}px;width:${w}px;height:${w}px;animation-duration:${t}s;animation-delay:${-i * .57}s"></i>`
    + [[-22, -32], [20, -40]].map(([dx, dy], n) => `<b style="left:${x - 3.5}px;width:${6 + n % 3}px;height:${6 + n % 3}px;--x:${dx}px;--y:${dy}px;animation-duration:${t}s;animation-delay:${-i * .57 + n * .02}s"></b>`).join('')).join(''), wall);

  /* ---------- the roof: dark ground with an uneven, leafy edge ----------
     Five pieces that fit side by side in any order, because each one starts and ends at the same height. A small letter is the same piece mirrored. */
  const PIECES = {A: 366, B: 125, C: 249, D: 316, E: 134};   // heights
  for (const n of [0, 1]) [...['CDBcdbCdBcbACdbcbDE', 'bCbBcdBcbACdbcbDE'][n]].forEach((k, i) => { const K = k.toUpperCase(), e = picture(roof, `roof${K}.webp`, n ? [null, i * 600] : [600 + i * 600, null], 0, K === 'E' ? 190 : 601, PIECES[K]); if (k !== K) e.style.transform = 'scaleX(-1)'; });
  const soil = make('img', 'st-soil', '', roof); soil.alt = ''; soil.dataset.src = 'soil.svg'; soil.width = 3000; soil.height = 236;   // only seen during the fall. The same dark carries on from the stats

  /* ---------- nearest layer: bare vines, dark grass, the phone booth ---------- */
  // [picture, [left on the wide strip, left on the phone strip], width, mirrored]. The numbers under each picture: its own width and height, and where it sits
  const SHAPE = {'vinelong.webp': [520, 311], 'vineshort.webp': [620, 161], 'tall.svg': [300, 182], 'short.svg': [240, 132], 'booth.webp': [420, 690]};
  const NEAR = [
    ...[[[60, null], 520], [[3440, null], 494], [both(4900), 416, 1], [both(7180), 546, 1], [both(10790), 351], [[null, 150], 300, 1], [[null, 2180], 300]].map(q => ['vinelong.webp', ...q]),
    ...[[[1010, null], 496], [[2472, null], 558, 1], [[4250, null], 527], [both(5480), 620], [both(8250), 620], [both(9434), 496, 1], [[null, 800], 380], [[null, 1640], 380, 1]].map(q => ['vineshort.webp', ...q]),
    ...[[-330, null], both(5010), both(8740)].map((x, i) => ['tall.svg', x, 300, i === 1]), ...[[2380, null], both(7300), both(9500)].map((x, i) => ['short.svg', x, 240, i !== 1]), ['short.svg', [null, 240], 200], ['short.svg', [null, 1100], 200, 1],
    ['booth.webp', both(9803), 420]];
  const near = NEAR.map(([src, xs, w, m]) => {
    const [W, H] = SHAPE[src], h = H * w / W, vine = src.startsWith('vine'), booth = src === 'booth.webp', y = vine ? 52 - 10 * w / W : booth ? 210 : 904 - h;
    const e = make('img', 'st-near', '', booth ? nearest : front); e.alt = ''; e.dataset.src = src; e.width = w; e.height = h; e.style.cssText = `top:${y}px;display:none`;
    return {el: e, xs, w, m: m ? ' scaleX(-1)' : '', f: vine ? VINES : booth ? FRONT : GRASS, on: false}; });
  // the rest of the page is a picture, so only the station is left open to screen readers and the keyboard
  const start = stage => { stage.removeAttribute('aria-hidden'); for (const c of stage.children) c.setAttribute('aria-hidden', 'true'); stage.append(root); };

  let loaded = false;
  const fetchAll = () => { for (const i of root.querySelectorAll('img[data-src]')) if (!i.away && i.getAttribute('src') !== 'assets/station/' + i.dataset.src) { i.src = 'assets/station/' + i.dataset.src; if (i.decode) i.decode().catch(() => {}); } };   // only the pictures of the strip in use
  const load = () => { if (loaded) return; loaded = true; fetchAll(); };
  // switch between the wide and the phone strip. The same pictures are used again, they only move
  const arrange = small => {
    if (small === phone) return; show(-1); phone = small; const n = +small;
    WIDE = n ? 10200 : 12000; A = 5190 - n * MOVE; B = 8390 - n * MOVE; lastEye = null;
    for (const it of [...items, ...near]) { it.x = it.xs[n]; it.el.away = it.x === null; if (it.x === null) seen(it, false); else if (it.parent) it.el.style.left = it.x + 'px'; }
    const pic = screen.firstChild; pic.width = n ? 384 : 800; pic.height = n ? 588 : 516; pic.dataset.src = n ? 'screenphone.webp' : 'screen.webp'; screen.classList.toggle('isPhone', small);
    drips.style.transform = n ? 'translateX(-430px)' : '';
    if (loaded) fetchAll();
  };
  const move = (el, x, more = '') => { const t = `translate3d(${x.toFixed(2)}px,0,0)${more}`; if (el.at !== t) el.style.transform = el.at = t; };
  const seen = (it, on) => { if (it.on !== on) { it.on = on; it.el.style.display = on ? '' : 'none'; } };
  const n1 = v => v.toFixed(1);
  let D = FALL, on = false, lastEye = null, lastV = 0, lastY = null, lastQ = 0, running = null;

  /* The station fits the height of the window, so nothing at the bottom is cut off when a browser bar or header takes some of it. A wide window sees more wall instead.
     q: station size next to the rest of the page. top: where the window starts, in Figma pixels of the page. */
  const fitted = view => { const q = view.q || 1, V = view.V / q; arrange(V < NARROW); return {q, top: view.top || 0, V, L: q < 1 ? 720 - V / 2 : view.L, R: q < 1 ? 720 + V / 2 : view.R}; };
  const from = v => phone ? -v.L : 0;              // the phone strip starts with its left wall at the edge of the window
  const fall = v => FALL - v.top - EARTH * (1 - v.q);   // the soil always meets the end of the stats

  // far: how many Figma pixels past the end of the stats. view: the layout (V wide, L and R edges)
  const draw = (far, page, still) => {
    const view = fitted(page); D = fall(view);
    const vis = far > -EARTH - 260; if (vis !== on) { on = vis; root.style.visibility = vis ? 'visible' : 'hidden'; lastEye = null; if (!vis) show(-1); }
    const wet = vis && !still && far > D * .45 && far < D + HOLD + (phone ? 420 : 830 - view.L);   // only while the drops can be seen
     if (wet !== running) { running = wet; drips.classList.toggle('on', wet); }
    if (!vis) return;
    const y = Math.max(0, D - far), at0 = y + view.top; if (at0 !== lastY || view.q !== lastQ) {
      lastY = at0; lastQ = view.q; root.style.transform = `translate3d(${(720 * (1 - view.q)).toFixed(2)}px,${at0.toFixed(2)}px,0) scale(${view.q.toFixed(5)})`;
      soil.style.display = y > 0 ? '' : 'none'; }
    const s = Math.max(from(view), Math.min(WIDE - view.R, far - D - HOLD + from(view))), eye = s + 720;
    if (eye === lastEye && view.V === lastV) return;
    if (view.V !== lastV) { const c = Math.min(456, view.V - 32); card.style.width = c + 'px'; card.style.marginLeft = (456 - c) / 2 + 'px'; 
      const w = Math.min(view.V, 540) - 150;       // on the phone strip the name fills the space between the left wall and the first board
      name.style.transform = phone ? `translate(${130 + w / 2 - 720}px,-64px) scale(${w / 620})` : `scale(${Math.min(1, view.V * .84 / 830)})`; }
    lastEye = eyeNow = eye; lastV = wideNow = view.V;
    const slow = (eye - (A + B) / 2) * BEHIND, L = view.L - 60, R = view.R + 60;
    move(wall, -s); move(roof, -s); move(back, slow - s);
    for (const it of items) if (it.x !== null) { const x = it.x - s + (it.parent === back ? slow : 0); let v = x < R + 500 && x + it.w > L - 500; seen(it, v); }
    for (const it of near) if (it.x !== null) { const x = it.x - s - (eye - it.x - it.w / 2) * it.f, v = x < R + 300 && x + it.w > L - 300; seen(it, v); if (v) move(it.el, x, it.m); }
    seen(title, s < 1500);
    if (open >= 0 && Math.abs(eye - screen.at) > view.V * .75) show(-1);
    // depth
    const a = A - s, b = B - s, gap = b > L && a < R;
    if (floor.on !== gap) { floor.on = gap; floor.style.visibility = under.style.visibility = back.style.visibility = gap ? 'inherit' : 'hidden'; }
    const wa = Math.max(0, (eye - A) * LEAN), wb = Math.max(0, (B - eye) * LEAN), la = gap && wa > .2 && a + wa > L, rb = gap && wb > .2 && b - wb < R;
    if (left.on !== la) { left.on = la; left.style.visibility = la ? 'inherit' : 'hidden'; } if (right.on !== rb) { right.on = rb; right.style.visibility = rb ? 'inherit' : 'hidden'; }
    if (la) left.style.transform = `translate3d(${n1(a)}px,0,0) scaleX(${(wa / 160).toFixed(4)})`;
    if (rb) right.style.transform = `translate3d(${n1(b - wb)}px,0,0) scaleX(${(wb / 160).toFixed(4)})`;
    if (!gap) return;
    under.style.transform = `translate3d(${n1(a)}px,0,0)`;
    tiles.style.transform = `translate3d(720px,0,0) ${lay} translateX(${(A - eye).toFixed(2)}px)`;
  };
  // scroll lengths, in Figma pixels
  const length = page => { const v = fitted(page); D = fall(v); return D + HOLD + WIDE - v.R - from(v); };
  // the menu: how far to scroll so a part is in the middle of the window, and which part you are looking at
  const STOPS = {Projects: 6050, FAQ: 9100, Team: 10560}, EDGES = {Projects: 5300, FAQ: 8450, Team: 10250};
  const to = (name, page) => { const v = fitted(page), eye = !STOPS[name] ? null : !phone ? STOPS[name] : name === 'FAQ' ? (v.V < 760 ? 6861 : 7055) : name === 'Team' ? 8700 : STOPS[name] - MOVE;
    return eye === null ? fall(v) + HOLD * .7 : fall(v) + HOLD + eye - 720 - from(v); };
  const part = (far, page) => { const v = fitted(page), eye = far - fall(v) - HOLD + 720 + from(v), m = phone ? MOVE : 0; return eye < EDGES.Projects - m ? 'Sponsors' : eye < EDGES.FAQ - m ? 'Projects' : eye < Math.min(EDGES.Team - m, WIDE - 100 - v.V / 2) ? 'FAQ' : 'Team'; };
  // resizing: remember what is in the middle of the window, and find it again, also when the strip changes. Boards and the button are matched one to one
  const mark = (far, page) => { const v = fitted(page), rest = far - fall(v) - HOLD; return rest <= 0 ? {rest} : {eye: rest + 720 + from(v), phone, V: v.V}; };
  const PAIRS = [[1698, 752], [2190, 1156], [2682, 1560], [3174, 1964], [4245, 2500], [4600, 2800], [12000, 10200]];
  const find = (m, page) => {
    const v = fitted(page), top = fall(v) + HOLD; if (m.rest !== undefined) return Math.max(1, top + m.rest); let eye = m.eye;
    if (m.phone !== phone) { const a = +m.phone, b = 1 - a, k = [[720, (m.phone ? m.V : v.V) / 2], ...PAIRS]; let i = 1; while (i < k.length - 1 && eye > k[i][a]) i++; eye = k[i - 1][b] + (k[i][b] - k[i - 1][b]) * (eye - k[i - 1][a]) / (k[i][a] - k[i - 1][a]); }
    return top + Math.max(0, eye - 720 - from(v)); };
  return {start, load, draw, length, to, part, mark, find, get DROP() { return D; }, HOLD, open: show};
})();
