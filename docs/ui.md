# Interface

![The sponsor button, the question form with errors, and the open phone menu](img/ui.webp)

**The idea:** everything you can click has to look clickable. The scenes are illustrated, so the interface stays plain and consistent, and never looks like part of the scenery. Moss on the signs and the form ties the two together.

## Menu

- **No bar.** The links sit on a dark fade at the top, so the scene runs underneath.
- **A small glowing dot, like a firefly, marks the section you're in.** It follows along as you scroll.
- **Clicking a link glides you there** through the scenes, rather than jumping. Scrolling at any point takes over.
- **On a phone** the links fold into a full-screen menu. Choosing a link closes it and starts the glide. Escape closes it too.

## Buttons

- **Two versions of one button.** Dark teal on light surfaces, like the cream wall and the form. Pale blue on dark ones, like the menu.
- **Soft glow, no outline.** The glow grows on hover. Inside the form there's no glow, so it stays calm.
- **Keyboard focus** gets the hover colour and an underline.
- **Avoid** yellow buttons, outlined buttons and vines on the interface.

## Question form

- **It's a paper card with moss along the top,** hung beside the FAQ.
- **Fields fade between states.** Selected and error outlines ease in, and nothing in the form shifts.
- **Errors are specific and kind.** They say what's missing and how to fix it, right under the field, and clear as soon as you type. The first problem gets the cursor.
- **The email address is always there** for people who'd rather write directly.

## Signs

"Meet the team", "Design" and "Operations" are blue station signs with a lighter top edge and moss, like the About sign in the hero. The project screen has the same moss, and its arrows have no outline. They're signs, not buttons.

## Type

Work Sans for headings and signs, Inter for everything else. Letters sit slightly tight everywhere, signs included, and weights stay light.

## How the prototype does it

- The styles are in `css/ui.css`. The menu is `js/nav.js`. The sponsor button and the form are built in `js/station/station.js`.
- The station slides under the button and the form, but they are real HTML, so typing, tabbing and autofill work.
- The menu needs to know where each section starts. Those positions are near the top of the nav code.

## For you to connect

- **Question form:** it checks the fields, then sends nothing. Connect it in `card.onsubmit` in `js/station/station.js`. It also needs "sending", "sent" and "couldn't send" messages.
- **Become a sponsor:** opens an email for now.
- **Apply:** does nothing yet.
- **Project screen:** still one picture, so "View on Devpost" and the arrows don't work yet.

**Figma:** [components](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=451-428) · [colours and type](https://www.figma.com/design/1oqMdWhAOGEV5mDF2Is2Kv/Landing?node-id=287-10)
