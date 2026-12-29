# Building it for the web

Everything in the design already runs in a browser, in this repo, with plain HTML, CSS and JavaScript. There are no libraries, no video, no 3D engine and no canvas scene.

## "How would we even do that?"

| Effect | What it really is | Where |
|---|---|---|
| Intro that starts on the first scroll and rewinds | A clock drives it once, then the scroll position does | `playIntro` and `frame` in `js/page.js` |
| Camera pull-back | Flat layers moving and shrinking at different rates | `drawIntro` in `js/hero/hero.js` |
| Floor tipping as you sink | One picture squashed to a line, then a second one opening | `drawDown` in `js/stats/stats.js` |
| Down, then sideways | A tall page with a fixed scene. Scroll position is the timeline | `frame` in `js/page.js` |
| Perspective in the station | One flat floor drawing laid down with a CSS 3D transform, and one stretched wall side | `draw` in `js/station/station.js` |
| Cave closing in on phones | The outlines of the rock are bent to fit the width | `js/layout.js` |
| Turning gears | One rotation per gear | `turnGears` in `js/stats/stats.js` |
| Water, drips and sparks | CSS animations | `css/stats.css`, `css/station.css` |

You can swap the hand-written parts for GSAP ScrollTrigger, Motion or similar. The approach stays the same: **scroll position in, layer positions out.**

## Scrolling

- The page scrolls natively, so the wheel, scrollbar, keyboard and touch all work. The one exception is the intro's first play: scrolling is held until it ends, about two seconds. Don't hold it anywhere else.
- Every pose is worked out from the scroll position alone. Scrolling back up plays everything in reverse, except that the ladybug stays gone. Jumping to any point works.
- Menu links glide the scroll to a position, so you travel through the scenes on the way. `goTo` in `js/nav.js` does it. The section lengths are the constants near the top of `js/page.js`.

## What kept it fast

These came from measuring, so try them before cutting any of the design.

1. **Only move, scale and fade.** Avoid animating anything that makes the browser lay out the page again.
2. **Never blur live while scrolling.** The blurred skyline was the biggest cost in the drop. It's now a picture that's already blurred.
3. **Don't redraw detailed vectors at every zoom step.** During the intro each layer is drawn at a few sizes, and the browser scales in between.
4. **Skip what can't be seen.** Station layers hidden behind the ground, off-screen strips and covered gears aren't drawn.
5. **Crop layers to the screen.** Oversized layers used so much graphics memory that large windows stuttered.
6. **Turn the gears 30 times a second.** Each step is under a pixel, so it looks the same.
7. **Keep turning through a resize.** Move the gears, don't rebuild them, or they flicker.
8. **Drop the least noticed motion first.** If frames keep running late, the big front gears pause, then the rest and the sparks. Everyone starts with full motion, and paused parts come back once the page runs smoothly again.

**What has been tested:** the hero and stats scroll smoothly in Chrome and Safari on a laptop, with about one dropped frame in Chrome's intro. Zen, which is based on Firefox, lagged slightly. The station lagged in Safari, so its artwork was simplified and its pictures halved in size. It measures faster now, but it hasn't been rechecked in Safari itself. Real phones haven't been tested. "Test speed" gives you numbers for any device.

## Fitting the screen

![Phone: title, sign, and two views of the cave](img/phone.webp)

- **Same scene, narrower.** Text stays on the sign and numbers stay on the ground. Nothing gets restacked into a list.
- **The walls close in.** As the window narrows the cave walls slide inwards, then the ledges shorten and zigzag around the waterfall.
- **Plants give way to numbers.** A mushroom shrinks away when there's no room beside a stat.
- **Gears stay put,** and the walls slide over them.
- **Hero:** the sign gets narrower and its text rewraps, and the clock peeks over it.
- **Station:** a shorter strip with smaller boards, one per screen. See [the station's phone layout](station.md#on-a-phone).
- **Menu:** it becomes the logo, Apply and a menu button that opens a full-screen list.
- **Short windows:** the hero and stats lose the same amount at the top and the bottom, so nothing looks shifted. The "Union Station" lettering sits low enough to stay clear of the menu.

Drag the prototype's window narrower to watch it happen.

## Accessibility

- With reduced motion on, the intro doesn't play. The first frame swaps to the finished hero as you scroll, and the ambient motion stops.
- The copy also exists as normal HTML in `index.html`, because the scene itself is a picture to a screen reader.
- The menu, the sponsor button, the train windows and the question form are real, labelled HTML. The sponsor boards, FAQ and team still need to be.
