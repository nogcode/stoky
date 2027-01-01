# Sixteen design systems: the shared brief

Written 2026-12-29, and opened up the same day at the owner's request: *"si hay
algo más que fijes en el brief, libéralo, y dale espacio a los expertos de
diseño y UX para crear"*.

The owner wants to pick a base theme that gives Stoky a personality of its own.
Sixteen different answers, each in its own folder here and on its own branch,
judged on the same data (`fixture.js`) by the same script (`review.ts`). They
are prototypes for choosing; the five of August were too
(`docs/DESIGN_PROPOSALS.md`), and were deleted once one was chosen.

You are the designer. This says what the owner asked for and what the test
bench needs. Everything else is your decision.

## What the owner asked for

- **Personality and originality**: in colour, shape, type and in the philosophy
  behind them.
- **Accessible and legible, without losing anything of today's**: AAA contrast
  in both themes (7:1 for text, 4.5:1 for large text, 3:1 for the edges and
  marks that mean something), 48px targets, visible focus, state in words and
  not only in colour, keyboard and screen reader, reduced motion, no sideways
  scrolling at 320px, long names never cut, type nobody has to squint at.
  In the owner's words: *"tienen que pasar todo, sin negociarlo, WCAG AA y estar
  listos para pasar AAA"*. AA is the way in: a system that fails one criterion
  cannot be chosen, however good it looks. `A11Y.md` says how each is checked.
- **Good use first.** Whatever is invented is found without being told, works
  with one hand and in a hurry, and says where you are. Nothing covers content:
  that is the owner's complaint about today's floating button.
- **None of the generated look**: not the colours, shapes and cards that every
  app made with AI has. `/impeccable` and `/frontend-design` say what those
  are. The owner's own rule is "no cards except where a card is concretely
  justified".
- **Phone first**, and a tablet and a desktop each designed for itself.
- **Light and dark, several palettes and several typefaces**, right for the
  philosophy of each design, to be tried and combined.
- **Movement** of its own, where it helps.

## Who it is for

A household in Spain. One person in a supermarket, standing, phone in one hand,
trolley in the other, poor signal. Anyone in the house in passing, reading an
old tablet on the kitchen counter from a metre away, often at night. Several
ages, some with little confidence with technology. It is opened many times a
day for a few seconds: a joke that is funny once is a cost every time after.

## What people come to do

Not a list of parts to place. How the app is organised, what goes on which
screen, in what order and how much of it is in sight, is yours.

- See what is running out and what is about to go off, and act on it.
- Find any of sixteen products and change how much there is of it; know where
  it is kept, how much there should be and when it expires.
- Shop: what to buy, how much, where it is cheapest; tick it off, take it back.
- Go through a receipt: accept what was recognised, choose between two, create
  what is new, correct a line, look at the photo, and put it in the inventory.
- In the kitchen, from a metre away: what to eat first, say it has been used,
  put it on the list.
- Move between those, look up products and prices, reach the account and its
  settings.

What the application does today is in `docs/DECISIONS.md` (SCREENS, USABILITY,
NAVIGATION), `messages/es.json` and `src/components/ui/`. It is worth knowing,
because each rule there was learned from something that went wrong, and none of
it binds a prototype.

## Where each one starts

A starting point, so that twelve people do not draw the same thing. The world
and the philosophy are the assignment; the colours, the shapes, the signature
and anything called "pinned" in your first message are a suggestion. If the
work leads somewhere better, go there and say so.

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

`ultramarinos` and `recetario` are the classic pair; the last four, the modern,
clean and minimal ones. Four more are not in the table: they were asked for
once the brief had been opened, with nothing assigned, because the owner did
not want every answer to have started from somebody else's idea. Their
designers chose their own world. The one thing to look after is the set: if two
of the sixteen look alike at thumbnail size, one of them is wasted. The others are at
`../design-*/docs/mockups/design-systems/` from your worktree, to read.

## Round two, 2027-01-01

The owner has tried the sixteen on a phone and has begun to rule out. Their
verdict is the brief now, above anything in the table before it.

| System | In the owner's words | What follows |
|---|---|---|
| `baraja` | *"de momento mejor"* | The one to beat. Nothing was asked of it |
| `recetario` | *"pasable, al menos para la funcionalidad de recetas"* | Stays as it is, for the day there are recipes |
| `pictos` | *"bueno, pero hay que ajustar border radius y contrastes de los iconos y fondos; los colores no ayudan, usa la rueda de colores para usar algunos que combinen más en armonía, sin perder A11y"* | One logic for every corner; icons that stand out from their field; palettes built on the colour wheel |
| `eje` | *"es original al menos, pero algo le falta"* | Find out what, say it in one sentence, and put it in |
| `baldosa` | *"idea original, pero las baldosas son raras; igual algo con unas baldosas con diseño simple o mejor iconos que aporten algo más de significado"* | The counted tile stays; the patterns and the pebbled cement go. A plain tile, with an icon that says something |
| `bocado` | *"la idea es pobre, solo se salvan esa paleta y tipografía"* (Plátano and Signika) | Its palette and its typeface move to others |
| `frase` | *"la idea es buena, pero los temas y tipografías muy mal, no son nada buenas"* | The sentences stay; every palette and every typeface is replaced |
| `silencio` | *"es bonito por su simplicidad y una tipografía muy bonita, Ysabeau, y solo dos colores añade paz; pero los tamaños de textos están descompensados [...] lo de cambiar tamaños no funciona, mantén todos iguales y usa los estilos de frase para destacar cosas"* | One paper, one ink, Ysabeau and one size of text. What matters is marked the way `frase` marks it |

What it says about taste, read together: calm grounds (white, a pale blue) with
one deep ink, usually navy or black; few colours, each with a job; humanist
letters that are easy and have some warmth (Commissioner, Signika, Ysabeau).
Against: acid or saturated grounds over the whole screen, decoration that does
not say anything, sizes that jump.

Nothing already won is given back: AA is still the way in and AAA the target.

## What the test bench needs

So that all of them can be tried side by side with the same controls.

- `docs/mockups/design-systems/<slug>/index.html`: plain HTML, CSS and classic
  scripts that open from `file://` by double click. The data is
  `../fixture.js`; invent no other.
- Six addresses, `#inicio`, `#inventario`, `#compra`, `#ticket`, `#cocina` and
  `#sistema`, each leading to where that job is done. If in your design two of
  them are one place, let both lead there. `#sistema` is the specimen sheet:
  the philosophy, palette with measured ratios, type, shape, movement that can
  be played, and the components in their states.
- Fonts that may be redistributed (OFL), in your `fonts/` with their licence:
  the app works offline and asks nobody else's server for anything. Keep them
  light enough for a phone with poor signal.
- At least four palettes, each in light and dark, and at least three typefaces
  or pairings, any with any. The first of each list is the system as designed.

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

Offer the three choices inside the prototype too, wherever and however they
belong in it: `Ajustes.aplicar({ paleta: "…" })` sets one and `Ajustes.estado`
says which are on. The name of a palette says where it comes from.

`probador.html` puts every system in the checkout behind one set of controls.

A `README.md` beside it, one page: the idea, sources, palettes and typefaces
with reasons, what you decided about moving around the app and why, what it
would cost to bring into the app, and its honest weakness.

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

`--a11y` measures what axe leaves out: painted contrast in every combination,
the keyboard, what each button opens, and text at 200%. Run it as well.

The pictures land in `.review/<slug>/` (ignored by git). **Look at them**, at
every size, in both themes and in every palette and typeface, and fix what is
wrong before asking a script whether it is right: the script cannot see an ugly
screen. It can also be wrong about a good one. If it reports something you
decided on purpose and can defend, leave it and say so in the README; what it
says about contrast, names, keyboard and 320px is not open to that.
