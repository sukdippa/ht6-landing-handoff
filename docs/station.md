# Sponsors station

![The station name, the sponsor boards, the Become a sponsor button, the train, the FAQ and question form before the phone booth, and the team escalator](img/station.webp)

**The idea:** you drop through one more floor into a TTC subway station called "Sponsors". The ads on the wall are the sponsors. Where the wall ends there's a train, and each window is a project.

## What happens

1. **Arriving.** You sink through solid dark ground, come out under its mossy edge, hung with vines, and land on the station name. Water drips from the pool above.
2. **Turning sideways.** The visitor keeps scrolling down as normal, and the station moves sideways.
3. **The sponsors.** One lightbox ad per tier, close together and in order: Titanium, Gold, Silver, Bronze. "Become a sponsor" comes after them, on its own, above a bench.
4. **The train.** The wall ends and you see the platform and the train behind it. Each window is a project.
5. **FAQ and contact.** Answers on posters taped to the next wall, then a question form, then a phone booth. The booth comes last as a small joke: still stuck, give us a call. The section is called "FAQ", not "Questions".
6. **The team.** Under a hanging station sign, they ride an escalator up and out, so the page ends by leaving the station.

## Interactions

- **Click a train window:** a screen lowers from the ceiling with that project. Clicking anywhere outside it, pressing Escape, or scrolling away puts it back.
- **Click another window while the screen is out:** it fades away, then comes down again in front of you. It never jumps to the new spot.
- **On the screen:** a link to the project's Devpost and arrows to the previous and next project (drawn, not working yet).
- **Hover a train window:** it lightens with a soft fade. It never snaps.
- **Ask a question:** see [Interface](ui.md) for the form, the buttons and the menu.
- **Hover a teammate:** their name shows above the photo (planned, not in the prototype). It needs a tap and keyboard version too.

## Keep

- **The visitor never has to scroll sideways.** Normal scrolling drives it, with a mouse, trackpad, touch or keyboard.
- **You see the station name first,** the moment you land.
- **It looks like the TTC.** Cream wall, big blue lettering, green band, silver train. The wall turns slightly green near the roof and stays clean cream lower down. Keep that fade subtle, or the wall looks washed out.
- **Perspective follows you.** Floor lines are straight in the middle of the screen and lean outwards at the sides. The end of the wall has thickness, and opens or folds as you pass it. Floor lines only show at the train.
- **The roof is one mass of dark ground.** It's the darkest green on the page, with an uneven, mossy lower edge and thin vines hanging from it. It has no tiles and no underside, so it carries straight on from the bottom of the stats.
- **Flat, matte and calm, like the stats.** A few well-chosen colours in layers. No outlines, shine or cracks on the bricks.
- **It reads as one scene, not placed assets.** Plants are sparse and always grow out of rock, ground or the roof, so nothing floats. The dark areas balance the bright wall. The moss, loose leaves, mushrooms and roof pieces are [components in Figma](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=390-858), so reuse them.
- **The station starts at an overgrown side wall.** It's one steep edge with no steps, covered in round patches of moss with only a few loose leaves. Mushrooms and grass grow sideways out of it.
- **No light from above.** There's only soil and water up there.
- **Bare dark vines hang closest to the viewer,** and clearly move faster than the wall, which is where the depth comes from. The grass in front moves a little faster too. Their ends stay hidden in the roof.
- **The phone booth is right at the front too.** It's large, and the bottom of the screen cuts it off, so you never see its foot.
- **Nothing else at the bottom gets cut off** in a short window. The station shrinks to fit the height.
- **Sponsor logos stay readable.** Boards are cream because most logos are dark. White logos get a dark plate.

## On a phone

![Phone: the station name, a sponsor board, the project screen, the question form and the team sign](img/station-phone.webp)

- **Same ride, shorter strip.** You still scroll down and move sideways past everything in the same order. It isn't restacked into a list.
- **One sponsor board fills the screen at a time,** with the edge of the next one showing.
- **The mossy side wall stays in view** at the start, with the station name fitted beside it.
- **The project screen is taller and narrower,** so its text stays readable.
- **From the "Become a sponsor" button on,** it's the desktop strip, with a smaller team sign.
- **Resizing keeps your place.** What was in the middle of the screen stays there, even when the strips swap.

## How the prototype does it

- The page is one tall, normal page. The scene is fixed in place, and the scroll position decides how far along the station you are.
- The floor is one flat drawing of tiles, laid down with a single CSS 3D transform. Slide it and the lines lean by themselves. The side of the wall is one drawing that stretches. The comments in `js/station/station.js` explain both.
- The artwork is cut into strips. Each strip is its own layer that only slides, and it's only there while it's near the window. That is what keeps the ride light.
- The roof is five pictures that fit side by side in any order, mirrored or not. One string of letters in `js/station/station.js` sets the order.
- There are two sets of positions, one wide and one for phones. Below a certain visible width the prototype switches sets. Most pictures are shared, and only the ones in use are loaded.
- The strips only start loading once you begin the drop into the stats.
- The train windows, the sponsor button and the form are real HTML on top of the pictures, so they work with a keyboard.

## Do this differently in the real site

The boards, FAQ posters, project screen and team are flattened into the pictures here, which was quicker for a prototype. Build them as **real HTML on top of a plain wall**, so sponsors and answers can be edited, links work, and screen readers can read them. Each one is a separate component [in Figma](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=390-858).

**Figma:** [the full strip](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=393-863) · [the drop, animated](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=420-15923) · [the ride, animated](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=411-3251) · [how the perspective shifts](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=402-17608) · [phone](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=470-9403) · [the original by our teammate](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=195-14071)
