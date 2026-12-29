/* Puts poses on screen, skips what is hidden, and keeps the layer order. */
const WIDE_NAV = svg([180, 14, 1080, 64], piece('nav')), SMALL_NAV = '<div class="small"><b>Hack the 6ix</b><span class="apply">Apply</span><span class="menu"><i></i><i></i><i></i></span></div>';

/* ---------- putting a pose on screen ---------- */
let floorAt = 900;
const put = (L, m, o = 1, blur = 0) => {
  const p = L.last, z = L.zoom ? STEPS.find(v => v >= m[0] - .001) || 27 : 1;
  const a = css(z === 1 ? m : [m[0] / z, m[1] / z, m[2] / z, m[3] / z, m[4], m[5]]), f = blur > .05 ? `blur(${+(blur * BLUR / Math.abs(m[0]) * z).toFixed(3)}px)` : '';
  let show = o > .001;
  if (L.hide) show = false;
  if (show && L.box) {                            // skip anything that is fully off screen
    const [x, y, w, h] = L.box, pad = blur * 3;
    show = m[0] * (x + w) + m[4] > -pad && m[0] * x + m[4] < 1440 + pad && m[3] * (y + h) + m[5] > -pad && m[3] * y + m[5] < Math.min(900, floorAt) + pad;
  }
  if (p.show !== show) { L.el.style.visibility = show ? '' : 'hidden'; p.show = show; }
  if (!show) return;
  if (L.zoom && p.z !== z) { redraw(L, z); p.z = z; }
  if (p.a !== a) L.el.style.transform = p.a = a;
  if (p.o !== o) L.el.style.opacity = p.o = o;
  if (p.f !== f) L.el.style.filter = p.f = f;
};
const BLUR = .5;                                  // a Figma layer blur of 8 looks like blur(4px); it stays that size on screen while the layer zooms
const same = [1, 0, 0, 1, 0, 0];
const mid = b => [b[0] + b[2] / 2, b[1] + b[3] / 2];
const from = (track, t) => { const q = pose(track, t); return [matrix(q, ...mid(track.box)), q]; };

let testing = false, flown = false;               // flown: the ladybug has left. It does not come back when you scroll up
const ORDER = {
  intro: ['skyline', 'headline', 'wall', 'floor', 'pillars', 'puddle', 'rocks', 'rock', 'clock', 'nearL', 'nearR', 'vine', 'grass', 'bug', 'sign', 'stream', 'under'],
  down: ['softsky', 'headline', 'wall', 'pillars', 'floor', 'clock', 'rocks', 'rock', 'sign', 'puddle', 'stream', 'nearL', 'nearR', 'vine', 'grass', 'under', 'bug']};
for (const n in layers) if (!['fly', 'bug'].includes(n)) layers[n].el.style.willChange = 'transform';
for (const d of [2, 3, 4]) depth[d].el.style.willChange = 'transform';
for (const n of ['skyline', 'headline', 'wall', 'floor', 'pillars', 'puddle', 'rocks', 'rock', 'clock', 'nearL', 'nearR', 'vine', 'grass', 'sign']) layers[n].zoom = true;
let mode = '';
const setMode = m => { if (mode === m) return; mode = m; if (m !== 'down') $('water').className = $('ripples').className = $('drops').className = $('sparks').className = ''; ORDER[m].forEach((n, i) => layers[n].el.style.zIndex = i);
  layers[m === 'down' ? 'skyline' : 'softsky'].el.style.display = 'none'; layers[m === 'down' ? 'softsky' : 'skyline'].el.style.display = '';

};
