# Twelve design systems: the shared brief

Written 2026-12-29. The owner wants to pick a base theme that gives Stoky a
personality of its own: colour, shape, type and design philosophy, twelve
different answers, without losing accessibility or legibility. This file is
what the twelve have in common. Each lives in its own folder here, on its own
branch, and is judged on the same data (`fixture.js`) by the same script
(`review.ts`).

They are prototypes for choosing. The five of August were too
(`docs/DESIGN_PROPOSALS.md`), and were deleted once one was chosen.

## Who it is for

A household in Spain. One person in a supermarket, standing, phone in one hand,
trolley in the other, poor signal. Anyone in the house in passing, reading an
old tablet on the kitchen counter from a metre away, often at night. Several
ages, some with little confidence with technology. It is opened many times a
day for a few seconds: a joke that is funny once is a cost every time after.

## The slot on the table

| System | The world it comes from | What it organises around | Ground and inks | Shape |
|---|---|---|---|---|
| `baraja` | The Spanish deck | Place: each has a suit and its *pinta* | White stock, Prussian blue shell, yellow, red, green | Printed frame lines |
| `taco` | The tear-off wall calendar | Time: things hang from their day | Rose paper, bottle-green ink, crimson | Leaf, staple, perforation |
| `baldosa` | The hydraulic floor tile | Quantity: stock is laid tile by tile | Blue-grey cement, petrol, ochre, oxblood | Square module, joints |
| `mercado` | The fruit stall's hand-lettered signs | Price and what to buy | White, fluorescent yellow and pink, marker blue | Cut card, ovals |
| `ambar` | Amber pressed-glass tableware | Level: you see how much is left | Honey and brown glass, night first | Thick curved glass |
| `pictos` | Seventies public signage | Recognition: symbol before word | Flat colour field per section, black | Circle, quarter, bar |
| `ultramarinos` | The old grocer's shop | Balance: each thing weighed against its minimum | Marble grey-white, garnet lacquer, old gold | Fascia, label, needle |
| `recetario` | The well-set cookbook | Reading: an index you run a finger down | White paper, black, one rubric red | Type and leader dots, no boxes |
| `silencio` | The empty shelf | Need: what is missing is large, what is fine is small | One ink on white | Type and space, nothing else |
| `blanca` | White goods, *línea blanca* | The one thing to press | Cool moulded greys, one butane-orange key | Moulded panels |
| `eje` | Contemporary data graphics | Difference: short to the left, spare to the right | Ice, cobalt, raspberry | Bars about one axis |
| `frase` | Plain language | The sentence | Pistachio, aubergine ink | Running text, marks under words |

The first six are the more figurative ones, `ultramarinos` and `recetario` the
classic pair, and the last four the modern, clean and minimal ones (asked for
by the owner on the same day).

The columns are territory. Do not drift into a neighbour's: if two of the
twelve look alike at thumbnail size, one of them is wasted. That includes the
skeleton. The first four drawn all came to the same one (title, switch, search
beside order, rows with the stepper at the right, two buttons over the bar);
where your philosophy asks for another composition, draw it.

It also includes the typeface. Before choosing, read the `opciones.js` of the
others (`../design-*/docs/mockups/design-systems/*/opciones.js` from your
worktree, read only) and do not open with a face another system opens with.

## What a world may lend

Type, palette, density, shape, and **one** signature move that carries real
information. It does not lend a costume. Buttons look like buttons, fields like
fields, and somebody who has never seen the reference can use the screen. With
the name covered it must read as a very good household app first, and as
nobody else's second.

Boldness is spent in one place. Around it, be quiet and exact.

## Movement

Each system moves in one way, and that way comes from its world: a leaf tears,
a level rises, a needle settles. Say what moves, for how long and on what
curve, and keep it as tokens beside the colours.

- It answers somebody's action and shows what changed: a unit used, a row
  ticked, a view switched. Nothing moves on its own, nothing loops, screens do
  not make an entrance.
- 150 to 250 ms; the one authored moment, the signature's, up to 400. Ease out,
  no bounce. The next tap never waits for it.
- With `prefers-reduced-motion` the change is immediate and still noticeable.
- `#sistema` has it, with something to press that plays it.

## Refused

Load `/impeccable` and `/frontend-design` for the reasons. In short:

- Cream or beige grounds, terracotta or clay accents, a high-contrast serif
  headline on either.
- Purple or blue gradients, gradient text, glows, blur as decoration, dark
  grounds with one acid accent.
- **Cards as the unit of layout.** The owner's rule is "no cards except where a
  card is concretely justified". No grid of identical rounded boxes, no soft
  grey shadow under everything, no card in a card, no coloured bar down one
  side of a box.
- A tracked uppercase label over a heading; 01 / 02 / 03; "A · B · C" strings;
  a big number with a small label as a hero; an icon in a rounded square.
- Monospace as costume. A receipt app drawn as a thermal receipt is the first
  idea everybody has.
- Emoji or Unicode glyphs as icons, an arrow inside a string. Icons are SVG,
  one family, one weight, drawn for this system.
- Inter, Roboto, Geist, Fraunces, Playfair, Space Grotesk, DM Sans, Plus
  Jakarta, Instrument, Poppins, Outfit, Syne, Bricolage.
- Hard offset shadows, unless the world truly prints that way.
- Copy that sells. Spanish, plain, sentence case, the app's own words
  (`messages/es.json`).

## Held to

- **WCAG 2.2 AAA contrast** in both themes: 7:1 for text, 4.5:1 from 24px (or
  18.66px bold), 3:1 for control edges, focus and any mark that means something.
  Text over a pattern or a fill must pass on every colour it crosses.
- State in words, always. Colour, pattern and symbol only repeat it.
- 48×48px targets. No type under 14px; on Cocina nothing under 20px, headings
  from 40px.
- Focus visible on everything, on every ground. `prefers-reduced-motion`
  honoured. Real landmarks, one `h1`, headings in order, labels on fields.
- Nothing scrolls sideways at 320px. Long names wrap ("Aceite de oliva virgen
  extra"), they are never cut.
- Light and dark, both designed. Dark is not the light one inverted: it is the
  kitchen at night.
- Fonts are OFL and self-hosted (`fonts/`, woff2, Latin subset, with each
  licence beside it), 150 KB in total at most. The app works offline and asks
  nobody else's server for anything.

## Fixed, whatever the system

- **The places**: Inicio, Compra, Inventario, Tickets and Cocina, with those
  names and in that order, plus the account, which leads to Configuración.
- **One primary action per screen.**
- **Two views** in Inventario (Existencias, Productos) and Compra (Listas,
  Precios), and a way to switch that does not move or change size when used.
- What needs action takes space; what is fine folds away.
- Undo rather than "are you sure?".

## Yours: how one moves about, and where the action is

`docs/DECISIONS.md` (NAVIGATION) gives the phone a bar at the foot, the tablet
a rail and the desktop a top bar. For these prototypes the owner has set that
aside (2026-12-29): *"no tiene por qué ser barra, puede ser cualquier otra cosa
o ninguna; libertad total a los diseñadores, pero sin perder el foco en un buen
UX"*. A bar, something else, or nothing that stays put: what your philosophy
asks for, at each size. A bar is still a good answer when it is the best one,
and different for its own sake is not.

What good means here:

- Any of the four daily places is one tap away, two at the very most, from
  anywhere, at any scroll position, with one hand. Cocina and the account can
  be a tap further on a phone.
- It is found without being told. Places are named in words; no gesture is
  needed; if they are behind something, that something says what it opens.
- It says where you are, and it is in the same spot on every screen.
- The primary action is in the same spot on every screen that has one, and is
  there when it is needed, not only at the top of a long list.
- **Nothing covers content**: the owner's complaint about today's floating
  button. What stays put has its own space, and the less of it the better: at
  most 136px of a phone's height, all counted, and nought is allowed.
- It is a `nav` with `aria-current`, in a sensible tab order, and it survives
  320px, 200% text and the phone's own home indicator.

The README says what you chose, what you turned down, and what it costs in
taps to go from Inventario to Compra and to do the primary action.

## The prototype

`docs/mockups/design-systems/<slug>/index.html`, plain HTML, CSS and classic
scripts, no build and no framework, opening from `file://` by double click.
It reads `../fixture.js` and invents no other data. One document, one screen
visible at a time, chosen by the hash, with `document.title` and focus moving
to the `h1` on navigation.

| Hash | Screen | What has to be on it |
|---|---|---|
| `#inicio` | Inicio | Añadir stock (primary), Apuntar consumo, Subir un ticket. "Se está acabando" and "Caduca en los próximos 7 días", the expired one first, each with its way to the full list |
| `#inventario` | Inventario | The view switch, search, order, "16 productos", every product with place, amount, minimum, state and expiry, and the − / + stepper. "Añadir existencias" primary, "Apuntar consumo" secondary. The densest screen: the system stands or falls here. A real table on desktop is welcome |
| `#compra` | Compra | "Compra semanal", 2 de 7 comprados, the view switch, a tap on the row ticks it with a "Deshacer" snackbar, "En el carro" below, best price and where. "Escanear" primary |
| `#ticket` | Revisar ticket | The Mercadona ticket: one line of each outcome (confirmado, reconocido automáticamente, elegir entre dos, crear producto), a way to correct a line and to see the photo, total, "2 productos pendientes de revisión", "Añadir al inventario" |
| `#cocina` | Cocina | Read from a metre. "Usar ya" (three days or less), "Esta semana", "Se está acabando", one button each ("He usado 1 bolsa", "Añadir a la lista") with undo, "Actualizado a las 20:14" |
| `#sistema` | The specimen sheet | The philosophy in two or three sentences; palette with names, hex and measured ratios in both roles; type scale; shape, line and spacing; buttons in every state; field with label, hint and error; select, checkbox, badges, stepper, view switch, list row, snackbar, dialog, empty state, loading; the icon set; the milk price chart; a mark for the app icon |

Phone first, and each size laid out for itself: the tablet and the desktop are
not a stretched phone.

`README.md` beside it, one page: the idea in three sentences, sources looked at
(with links), palette and type with reasons, the signature move and what it
tells you, how each fixed problem above was solved, what it would cost to bring
into the app, and its honest weakness.

## Theme, palette and typeface: to be combined

Asked for by the owner on 2026-12-29: each system comes in light and dark, in
several palettes and several typefaces, and any of them can be tried with any
other. The first of each list is the system as designed.

- **Four palettes**, each drawn in light *and* dark. The three besides the
  first come from the same world (another edition of the deck, another pigment
  recipe, another glass), and are different at a glance: a different ground or
  a different dominant ink, not the same page with another accent. Colours that
  mean a state keep meaning it in all four.
- **Three typefaces or pairings**, different in voice (say: the period one, a
  plain contemporary one, a warmer or more characterful one), each as legible
  as the first and with its own sizes and line heights where it needs them.
  150 KB is per typeface; nothing is downloaded until it is chosen.
- Shape, layout and the signature move are the system. They do not change.

How, the same in all of them:

```html
<html lang="es" data-sistema="<slug>">
  <head>
    <script src="opciones.js"></script>
    <script src="../ajustes.js"></script>
```

```js
// opciones.js: also read by probador.html, so it declares and does nothing else
(window.SISTEMAS ??= {})["<slug>"] = {
  nombre: "Baraja",
  // muestra: five or six colours that tell the palette apart, light theme
  paletas: [{ id: "vitoria", nombre: "Vitoria", muestra: ["#…"] }],
  tipografias: [{ id: "ibarra", nombre: "Ibarra Real y Alegreya Sans" }],
};
```

`ajustes.js` sets `data-theme`, `data-paleta` and `data-tipografia` on `<html>`;
the CSS defines its tokens under them (colour tokens for each palette in each
theme, type tokens for each typeface) and nothing else in the stylesheet names
a colour or a family. `data-theme` is always `light` or `dark`, so there is no
`prefers-color-scheme` block to keep in step.

"Apariencia", in the account menu and at the top of `#sistema`, offers the
three choices in the system's own controls: tema (el del dispositivo, claro,
oscuro), paleta, with its colours beside its name, and tipografía, each name
set in itself. They call `Ajustes.aplicar({ paleta: "…" })` and read
`Ajustes.estado`. Palette ids and names say where the palette comes from.

`probador.html` puts every system in the checkout behind one set of controls.

## Reviewing it

```
bun install --frozen-lockfile
bash docs/mockups/design-systems/review.sh <slug>
```

It reviews every screen at three sizes in both themes, then every other palette
in both themes on a phone and a desktop, then every other typeface at the three
sizes and at 320px. `--only=inventario` keeps it short while you work, and
`--rapido` leaves the combinations out. Two reviews run at a time over all the
checkouts and the rest wait their turn, so running several of your own at once
gains nothing.

The pictures land in `.review/<slug>/` (ignored by git). **Look at them**, at
every size, in both themes and in every palette and typeface, and fix what is wrong before asking a script
whether it is right: the script cannot see an ugly screen.
