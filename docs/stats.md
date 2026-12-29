# Stats

![Sinking through the floor, the top of the cave, and further down](img/stats.webp)

**The idea:** the station has a secret underneath it. You sink through the floor and find old clock gears, a waterfall and bugs living among the numbers. The mood is Hollow Knight: Silksong, a 2D cutaway of somewhere underground.

## What happens

1. **The drop.** Scrolling lowers the camera. The floor gets thinner as it rises, becomes a flat line at the middle of the screen, then opens the other way so you see its underside.
2. **The water connects both rooms.** The puddle in the station spills through a crack and becomes the waterfall you follow down.
3. **The cave.** Gears turn, water falls, and a few sparks glow and fade. The numbers sit on the ledges as you scroll past.
4. **The way out.** The pool at the bottom gives way to dark grass and solid ground, and the station is underneath.

The scroll drives all the camera movement, forwards and backwards. Gears, water and sparks run on their own.

## Keep

- **Eye level is the middle of the screen.** Below it you see the top of a floor, above it you see the underside, and exactly on it the floor is a line. This is the detail that sells the drop.
- **The camera only goes down.** Nothing zooms or grows. Depth comes from layers moving at different speeds.
- **Everything touches something.** Plants grow from behind the moss, vines hang from rock, and bugs stand on ledges. Nothing floats.
- **The numbers stand on the ground,** at every screen size.
- **Flat, matte colour.** Layers read as deep because the colours are well chosen. There are no outlines or highlights. This section sets the style for the rest of the page.
- **A little motion, never a lot.** Only two or three sparks are lit at once. Gears turn slowly.
- **No mouse parallax.** It was tried and removed.
- **Reduced motion:** gears, water and sparks hold still. Scrolling still works.

## How the prototype does it

- The floor is one flat picture being squashed, plus a second picture for the underside. There is no 3D.
- Each gear is its own element and only rotates.
- Water, splashes, ripples and sparks are plain CSS animations. They only run while they're on screen.
- The sparks are soft gradients, not blurs. There are only four, and they move to a new spot each time they fade out.

**Figma:** [the drop, animated](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=350-1018) · [three stills of the drop](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=346-340) · [the whole cave](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=337-2756) · [gears, mushrooms and grass](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=336-146) · [phone](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=383-729)
