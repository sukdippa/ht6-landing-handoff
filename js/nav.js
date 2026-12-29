/* ---------- nav: links on a dark fade, with a glowing dot under the section you are in ---------- */
const nav = $('nav'), SECTIONS = ['About', 'Stats', 'Sponsors', 'Projects', 'FAQ', 'Team'];
nav.innerHTML = `<a class="logo" href="#top"><svg width="18" height="44" viewBox="0 0 17.5 44" aria-hidden="true"><path d="M14.3 15.9L11.9 17.4V13.2L14.3 11.2Z" fill="#11706c"/><path d="M11.9 13.2L6.9 10.2V6.7L14.3 11.2Z" fill="#65e2dd"/><path d="M14.3 15.9L17.4 17.8L15 19.4L11.9 17.4Z" fill="#25b5af"/><path d="M6.9 25L10.5 27.2L13.9 25.1L6.9 20.7Z" fill="#65e2dd"/><path d="M10.5 27.2V31L3.4 35.4V0L0 2.1V41.9L13.9 33.4V25.1Z" fill="#d6fffd"/><path d="M0 41.7L3.5 44L17.4 35.5L13.9 33.3Z" fill="#11706c"/><path d="M17.4 35.5V23.1L6.9 16.6V6.7L14.3 11.2V15.9L17.5 17.9L17.4 8.8L3.4 0V35.5L6.9 33.2V20.7L13.9 25.1V33.3Z" fill="#3cccc6"/></svg>Hack the 6ix</a>
  <div class="links">${SECTIONS.map(n => `<a href="#${n.toLowerCase()}">${n}</a>`).join('')}</div><button class="btn btn-dark" type="button">Apply</button>
  <button class="menu" type="button" aria-label="Menu" aria-expanded="false"><svg class="bars" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M4 8h16M4 16h16"/></svg><svg class="x" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 5l14 14M19 5L5 19"/></svg></button>`;
const links = [...nav.querySelectorAll('.links a')], menu = nav.querySelector('.menu');
const openMenu = on => { nav.classList.toggle('isOpen', on); menu.setAttribute('aria-expanded', on); };
menu.onclick = () => openMenu(!nav.classList.contains('isOpen'));
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('isOpen')) { openMenu(false); menu.focus(); } });
// EYES: which part of the station wall is in the middle of the window for each link, and STARTS: where the dot moves on
const EYES = {Projects: 6050, FAQ: 9100, Team: 10560}, STARTS = {Projects: 5300, FAQ: 8450, Team: 10250};
const spot = n => n === 'About' ? LEAD : n === 'Stats' ? LEAD + DROP : LEAD + DROP + REST + STATION.DROP + STATION.HOLD * .7 + (EYES[n] ? EYES[n] - 720 : 0);
let here = -1;
const markNav = y => {                              // y: Figma pixels past the intro
  const far = y - DROP - REST, eye = far - STATION.DROP - STATION.HOLD + 720;
  const n = y < DROP * .6 ? 0 : far < STATION.DROP * .6 ? 1 : eye < STARTS.Projects ? 2 : eye < STARTS.FAQ ? 3 : eye < Math.min(STARTS.Team, 11900 - LAY.V / 2) ? 4 : 5;
  if (n !== here) { here = n; links.forEach((a, i) => i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); }
};
let trip = 0; for (const e of ['wheel', 'touchstart', 'keydown']) addEventListener(e, () => { trip = 0; }, {passive: true});
const goTo = to => {                                // a steady glide. Scrolling takes over at any time
  STATION.load(); skipIntro(); const from = scrollY, end = Math.min(to * scale, document.documentElement.scrollHeight - innerHeight); if (still) return scrollTo(0, end);
  const id = trip = performance.now(), ms = Math.min(2200, 700 + Math.abs(end - from) / scale / 6), run = n => { if (trip !== id) return; const x = Math.max(0, Math.min(1, (n - id) / ms)); scrollTo(0, from + (end - from) * ease(EASE, x)); if (x < 1) requestAnimationFrame(run); };
  requestAnimationFrame(run);
};
nav.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); openMenu(false); const i = links.indexOf(a); goTo(i < 0 ? 0 : spot(SECTIONS[i])); });
