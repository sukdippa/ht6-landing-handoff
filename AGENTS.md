# For coding agents

Read `README.md`, then `docs/web.md`, then the doc for the section you're working on.

- This repo is a design reference, not an app. The production site may use any framework. The behaviour and the look must carry over, the file structure doesn't have to.
- The rules under "Keep" in each section doc are design decisions. Don't trade them away for easier code. If one looks impossible, first read how the prototype does it.
- Get exact values from Figma through the Figma MCP (links in `README.md`) or from this code. Don't guess them from screenshots.
- `js/*/art.js` and `js/*/motion.js` are data exported from Figma. They're large, so search them by layer name and don't read them whole. Don't redraw the artwork.
- Content listed as placeholder in `README.md` must not ship.
- To compare your version with the prototype, freeze it from the browser console: `poseAt('intro', seconds)`, `poseAt('down', seconds, extraScroll)` or `stationAt(scrollPastStats)`. Reload to unfreeze.
