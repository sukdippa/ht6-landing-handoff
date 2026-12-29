# Hack the 6ix landing page: design handoff

A working prototype of the landing page, plus the thinking behind each scene. Use it as the reference when you build the real site: copy code from it, or rebuild it your own way and compare.

**To see it:** download the repo and open `index.html` in a browser. There is nothing to install or build. The buttons in the bottom right replay each part and measure speed. They are only for testing.

## The idea

One continuous trip through an overgrown Union Station. You never change pages, you travel.

1. **[Hero](docs/hero.md):** you're looking out a window at Toronto. When you scroll, a ladybug takes off and the camera pulls back to show you were inside the station all along.
2. **[Stats](docs/stats.md):** scrolling sinks you through the floor into a cave of old gears, with last year's numbers on the ledges.
3. **[Sponsors station](docs/station.md):** you drop through another floor into a subway station and travel sideways past the sponsors, a train full of projects, the FAQ and the team.

Then read **[Building it for the web](docs/web.md)**. It covers how each hard-looking effect works, what kept it fast, and how it fits phones.

## Where things are

| | Hero | Stats | Sponsors station |
|---|---|---|---|
| Design notes | `docs/hero.md` | `docs/stats.md` | `docs/station.md` |
| Code | `js/hero/` | `js/stats/` | `js/station/` |
| Pictures | `assets/hero/` | `assets/stats/` | `assets/station/` |
| Figma | [animated](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=282-37), [section](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=294-6467) | [the drop, animated](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=350-1018), [section](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=328-144) | [the drop, animated](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=420-15923), [the ride, animated](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=411-3251), [section](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=390-857) |

Shared code sits directly in `js/`: `page.js` (scrolling and resizing), `layout.js` (how the scene reshapes on narrow screens), `core.js` and `stage.js` (drawing).

**Colours, type, spacing and motion values** are Figma variables, on the [design system page](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=267-4116). Read exact values from there or from the code. These docs explain the intent and leave numbers out, because numbers still get tweaked. If a doc and Figma disagree, Figma wins.

## Status

**Settled:** the story, the order, the look and the motion of the hero and stats, on desktop and phone.

**Safe to build against, but may still get small art changes:** the sponsors station.

**Not final, being redesigned in Figma:** don't copy how these look here.
- The menu bar
- The "Become a sponsor" button
- The "Still have questions" contact poster, which becomes a form
- Meet the team

**Placeholder content, please don't ship:**
- All five "67 hackers" stats
- The menu links
- The projects, the FAQ, and the team photos and roles

**Not in the prototype yet:**
- The phone menu doesn't open
- The menu links don't jump, and the highlight stays on "About"
- "Become a sponsor", "View on Devpost" and the arrows on the project screen are only drawn
- A phone layout for the station, which uses the desktop strip for now
- A layout for phones held sideways
- Testing on real phones and in regular Firefox
