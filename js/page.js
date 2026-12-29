/* ---------- page ----------
   The page waits on the first frame. The first scroll plays the intro once at its own pace, and scrolling is held until it ends.
   After that the scrollbar drives everything: scrolling up plays the intro backwards, without the ladybug, down to the first frame. */
const LEAD = 900, INTRO_S = 2.3;                    // Figma pixels of scroll that belong to the intro, and how many seconds the first play takes
let started = false, playing = false;
const back = p => p < .92 ? 1.85 * p / .92 : 1.85 + (p - .92) / .08 * .4;   // the last bit of scroll only switches the sign light
const holdStill = e => { if (e.cancelable) e.preventDefault(); };
const hold = on => { for (const n of ['wheel', 'touchmove']) (on ? addEventListener : removeEventListener)(n, holdStill, {passive: false}); };
const playIntro = now => { started = playing = true; flown = false; introAt = now; hold(true); };
const skipIntro = () => { started = flown = true; if (playing) { playing = false; hold(false); } };
const DROP = 890, REST0 = 695; let REST = REST0;                     // Figma pixels: the transition, then the rest of the stats scene
let lastRest = -1, turned = 0, scale = 1, introAt = 0;
let was = LAY;
const layAll = () => { heroLayout(); caveLayout(); sparkLayout(); sparks.forEach(el => {
    if (!el.at) return; const x = LAY.L + (el.at[0] - was.L) * LAY.V / was.V, y = el.at[1];
    el.at = SPOTS.reduce((a, b) => Math.hypot(b[0] - x, b[1] - y) < Math.hypot(a[0] - x, a[1] - y) ? b : a, SPOTS[0]); el.style.transform = `translate(${el.at[0]}px,${el.at[1]}px)`; }); was = LAY; REST = REST0 + LAY.D; mode = ''; lastRest = -1; };
let touchW = 0;
const fit = force => {
  const w = document.documentElement.clientWidth || innerWidth, h = $('view').clientHeight; if (w === fit.w && h === fit.h && force !== true) return; fit.w = w; fit.h = h;
  const past = scrollY / scale - LEAD - DROP - REST, mark = past > 0 && STATION.mark(past, LAY);      // in the station, resizing keeps you at the same spot on the wall
  scale = Math.max(w / 1440, h / 900);
  const V = Math.max(396, Math.min(1440, w / scale));
  if (force === true || Math.abs(V - LAY.V) > .5) { LAY = makeLayout(V > 1439 ? 1440 : V); layAll(); if (testing) return; }
  // a short window (a browser bar or header above the page) loses the same at the top and the bottom, so nothing looks shifted
  const cut = Math.max(0, 900 - h / scale), top = cut / 2;
  stage.style.transform = `translate(${(w - 1440 * scale) / 2}px,${-top * scale}px) scale(${scale})`;
  LAY.q = Math.min(1, h / 900 / scale); LAY.top = top;
  const small = w < 1000, n = small ? 1 : Math.max(.9, Math.min(1.6, w / 1440));
  nav.classList.toggle('isSmall', small); if (!small) openMenu(false);
  nav.style.width = w / n + 'px'; nav.style.transform = n === 1 ? '' : `scale(${n})`; nav.style.setProperty('--edge', Math.min(80, Math.max(32, w / n - 1160)) + 'px');
  $('track').style.height = (LEAD + DROP + REST + STATION.length(LAY)) * scale + h + 'px'; slow.n = 0; slow.from = performance.now() + 1200;
  if (mark) scrollTo(0, (LEAD + DROP + REST + STATION.find(mark, LAY)) * scale);
};
// Motion level. Every device starts with everything moving. If the page keeps missing frames, the least noticed motion stops first
let level = 0; const slow = {n: 0, sum: 0, bad: 0, last: 0, from: 0};
const LEVELS = ['full motion', 'big front gears paused', 'gears and sparks paused'];
const setLevel = n => { level = n; document.documentElement.dataset.level = n; };
const judge = now => {
  const gap = now - slow.last; slow.last = now; if (now < slow.from || gap > 250) return;
  slow.n++; slow.sum += gap; if (slow.n < 90) return;
  const ms = slow.sum / slow.n; slow.n = slow.sum = 0;
  slow.bad = ms > 23 ? slow.bad + 1 : 0;           // under about 43 frames a second
  slow.good = ms < 19 ? (slow.good || 0) + 1 : 0;
  if (slow.bad > 2 && level < 2) { slow.bad = 0; slow.need = Math.min(40, (slow.need || 2) * 2); setLevel(level + 1); }
  else if (level && slow.good >= (slow.need || 2)) { slow.good = 0; setLevel(level - 1); }   // smooth again: bring the motion back, and wait longer each time it did not last
};
const frame = now => {
  if (testing) return;
  if (relay) { relay = false; fit(); }
  const at = Math.max(0, scrollY) / scale, y = at - LEAD;
  if (!started && at > 1) { if (still || at > LEAD * 1.5) skipIntro(); else playIntro(now); }   // a page that opens further down has no intro to play
  if (playing && (now - introAt) / 1000 >= INTRO_S) { skipIntro(); scrollTo(0, Math.ceil(LEAD * scale)); requestAnimationFrame(frame); return; }
  judge(now); markNav(y); if (y < 0) STATION.draw(-1e4, LAY, still);
  if (playing) { drawIntro((now - introAt) / 1000); lastRest = -1; }
  else if (y < 0) { if (mode !== 'intro' || lastRest !== at) { drawIntro(still ? (at > LEAD / 2 ? 2.6 : 0) : back(at / LEAD)); lastRest = at; } }
  else {
    const far = y - DROP - REST;                      // past the stats: the cave slides up and the station follows it
    drawDown(.5 + 2.6 * unease(Math.min(1, y / DROP)), Math.min(Math.max(0, y - DROP), REST + STATION.DROP + 10));
    if (y > DROP * .6) STATION.load();
    STATION.draw(far, LAY, still);
    if (!still && far < STATION.DROP && now - turned > 30) { turned = now; turnGears(now / 1000); }
  }
  meter(now); requestAnimationFrame(frame);
};
let ticks = [];
const meter = now => {
  ticks.push(now); while (ticks[0] < now - 1000) ticks.shift();
  if (now - (meter.at || 0) < 400 || ticks.length < 3) return; meter.at = now;
  let worst = 0; for (let i = 1; i < ticks.length; i++) worst = Math.max(worst, ticks[i] - ticks[i - 1]);
  $('fps').textContent = `${ticks.length - 1} fps, slowest frame ${Math.round(worst)} ms, ${LEVELS[level]}`;
};
// speed report: plays each part once and says how smooth it was on this machine
const wait = ms => new Promise(f => setTimeout(f, ms));
const watch = async ms => { const g = []; let l = performance.now(), on = true; const f = n => { g.push(n - l); l = n; if (on) requestAnimationFrame(f); }; requestAnimationFrame(f); await wait(ms); on = false;
  const a = g.slice(2), sum = a.reduce((x, y) => x + y, 0); return `${Math.round(1000 * a.length / sum)} fps, slowest frame ${Math.round(Math.max(...a))} ms`; };
const gpu = () => { try { const g = document.createElement('canvas').getContext('webgl'), e = g.getExtension('WEBGL_debug_renderer_info'); return String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); } catch { return 'graphics acceleration looks off'; } };
$('test').onclick = async () => {
  $('test').disabled = true; $('report').hidden = false; $('report').textContent = 'Testing, about 14 seconds. Leave the page alone.';
  $('replay').click(); const a = await watch(2600); await wait(300); $('play').click(); const b = await watch(2700);
  const y0 = scrollY; const t0 = performance.now(), down = n => { const x = Math.min(1, (n - t0) / 2200); scrollTo(0, y0 + x * REST * scale); if (x < 1) requestAnimationFrame(down); }; requestAnimationFrame(down); const c = await watch(2300), d = await watch(1500);
  STATION.load(); scrollTo(0, (LEAD + DROP + REST + STATION.DROP + STATION.HOLD + 3700) * scale); await wait(500);
  const y1 = scrollY, t1 = performance.now(), across = n => { const x = Math.min(1, (n - t1) / 3000); scrollTo(0, y1 + x * 3600 * scale); if (x < 1) requestAnimationFrame(across); }; requestAnimationFrame(across); const e = await watch(3000);
  const ua = navigator.userAgent, br = /Firefox/.test(ua) ? 'Firefox' : /Claude|Electron/.test(ua) ? 'Claude app' : /Edg/.test(ua) ? 'Edge' : /Chrome/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'Other';
  $('report').textContent = `Intro: ${a}\nDrop: ${b}\nStats, scrolling: ${c}\nStats, still: ${d}\nStation, scrolling: ${e}\nMotion: ${LEVELS[level]}\nWindow: ${innerWidth} x ${innerHeight} at ${+devicePixelRatio.toFixed(2)}x\nBrowser: ${br}\nGraphics: ${gpu()}`;
  $('test').disabled = false;
};
let relay = false; addEventListener('resize', () => { relay = true; });      // at most one new layout per frame while dragging
// the whole station at a steady pace, about 12 seconds. Scrolling or touching the page stops it
let ride = 0; const stopRide = () => { ride = 0; };
for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, stopRide, {passive: true});
$('ride').onclick = () => {
  const id = ride = performance.now(), from = LEAD + DROP + REST, len = STATION.length(LAY); STATION.load(); skipIntro();
  const run = n => { if (ride !== id) return; const x = Math.max(0, Math.min(1, (n - id) / 13000)); scrollTo(0, (from + (x < .1 ? ease(EASE, x / .1) * STATION.DROP : STATION.DROP + (x - .1) / .9 * (len - STATION.DROP))) * scale); if (x < 1) requestAnimationFrame(run); };
  requestAnimationFrame(run);
};
$('replay').onclick = () => { scrollTo(0, 0); playIntro(performance.now()); };
$('play').onclick = () => {                       // same length and curve as the Figma timeline
  skipIntro(); const t0 = performance.now(), run = n => { const x = Math.min(1, (n - t0) / 2600); scrollTo(0, (LEAD + ease(EASE, x) * DROP) * scale); if (x < 1) requestAnimationFrame(run); };
  requestAnimationFrame(run);
};
// for tests: freeze on an exact Figma time
window.LAYOUT = {time: () => { const a = performance.now(); layAll(); return performance.now() - a; }, level: n => n === undefined ? level : setLevel(n), hold: () => { slow.from = Infinity; }, v: () => LAY.V};
window.stationAt = far => { testing = true; STATION.load(); drawDown(3.1, REST + Math.min(Math.max(0, far), STATION.DROP + 10)); STATION.draw(far, LAY, true); };
window.poseAt = (which, t, extra) => { testing = true; $('water').className = $('ripples').className = $('drops').className = $('sparks').className = ''; turnGears(0); which === 'intro' ? drawIntro(t) : drawDown(t, extra); };
window.MOTION_TEST = {pose, INTRO, DOWN};
STATION.start(stage); fit(true); turnGears(0); drawIntro(0);
Promise.all(['500 20px "Inter Variable"', '400 16px "Inter Variable"', '500 29px "Work Sans Variable"'].map(f => document.fonts.load(f))).then(() => document.fonts.ready).then(() => { if (LAY.V < 1440) fit(true); requestAnimationFrame(frame); });
