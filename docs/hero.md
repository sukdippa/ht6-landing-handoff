# Hero

![At the window, the ladybug taking off, and the finished view](img/hero.webp)

**The idea:** you think you're looking at a flat picture of Toronto. Then the camera pulls back and you find out you were standing in Union Station.

## What happens

1. **At the window.** The skyline, the headline and a ladybug on the sill. Nothing hints at the station yet.
2. **Take-off.** The ladybug crouches, takes off, turns to face you, and flies out past the camera.
3. **Pulling back.** The window shrinks and the station appears around it. The city and the headline lose focus and fall away.
4. **At rest.** The sign, the clock and the station all settle at the same moment, then stop.

## When it plays

- **The page waits on the first frame.** Nothing moves until the visitor scrolls, so they get to take in the skyline and the ladybug.
- **The first scroll sets it off.** It plays once, at its own pace, however hard they scroll. Scrolling is held for that short moment, then handed back.
- **Scrolling back up plays it backwards,** all the way to the first frame, at whatever speed they scroll. **The ladybug isn't there anymore,** because it already flew away.
- **Scrolling down again** just follows the scrollbar. The ladybug only comes back when the page is reloaded.
- **Opening the page further down** skips it.

## Keep

- **There is one camera.** Everything moves because the camera moves. Nothing slides in on its own.
- **Near things travel far, far things barely move.** That's where all the depth comes from. There is no 3D.
- **The headline belongs to the view.** It drifts away with the city and fades before it gets too small to read.
- **The sign is the closest thing to the camera.** We pull back past it, so it starts huge and blurred at the edge, then sharpens as it lands.
- **Focus shifts with the move.** The city softens as it recedes, the clock sharpens as it arrives, and the ladybug blurs as it passes.
- **The ladybug is the only character.** It's quick and playful, and the rest of the scene is calm.
- **The menu bar isn't part of the scene.** It never moves with the camera.
- **Reduced motion:** nothing plays. The first frame is still, and scrolling swaps it for the final view.

## How the prototype does it

- The scene is a stack of flat layers. Each frame, every layer gets a position, a size and sometimes a blur, read from the Figma keyframes in `js/hero/motion.js`.
- The intro owns a stretch of scroll at the top of the page. While it plays the first time, a clock drives it. When it ends, the page jumps to the end of that stretch, which looks the same, and from then on the scroll position drives it. `js/page.js` has both parts, right at the top.
- The ladybug is two drawings, one from the side and one head-on. A quick fade swaps them mid-turn. The head-on one is in separate parts, so the wings and shell can open.
- The sign's text is real text and rewraps to fit. In the real site, also put the copy in the HTML for screen readers and search, as `index.html` does.

**Figma:** [animated](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=282-37) · [three stills with notes](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=294-6467) · [phone](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=384-839)
