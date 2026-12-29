# Baldosa

Quantity is a floor you lay. What the house has is tiled, what it lacks is bare
cement, and how much is missing is seen before a number is read. Everything sits
on a 48px module, nothing shines, and pieces are divided by the joint between
them.

Open `index.html`. The specimen sheet is `#sistema`; "Apariencia" is there and
behind the account button.

## What was looked at

- Francisco Hernández Duque,
  [the hydraulic-tile factories of Navarre](https://dialnet.unirioja.es/descarga/articulo/3124367.pdf)
  (2009). The main source, and three decisions come from it. A photograph of
  eight tiles **of the same drawing** laid as two different floors, only by
  turning them. The _trepa_: a frame of brass strips that keeps the pastes
  apart, so colours meet edge to edge and there are no outlines. And the
  pigments, metal oxides: manganese, chromium, iron, and cobalt, so dear and
  toxic that it was pressed only to order. Geometric moulds were the common ones
  because they were cheaper to make.
- [Digital fabrication of _trepas_ at the University of La Laguna](https://www.revistas.uma.es/index.php/idiseno/article/download/19187/21186/111199):
  how a _trepa_ divides the drawing, and how each stage was a separate trade.
- [Cement tile](https://en.wikipedia.org/wiki/Cement_tile): unfired, unglazed,
  a pigment layer 3 to 4 mm thick over a grey body.
- [Truchet tiles](https://en.wikipedia.org/wiki/Truchet_tile): one asymmetric
  tile and its quarter turns. I found no interface that lays tiles as a quantity.

## The laid row, and what it tells you

| Case | What is drawn |
|---|---|
| 2 of 6 L | As many places as the minimum: two laid, four of bare cement |
| 24 eggs, minimum 12 | The minimum is patterned, **the surplus is plain tile**, as the edges of these floors were. Never more than 12 places: here a tile is 2, and the row says "Cada baldosa, 2 unidades" |
| 100, minimum 40 | A tile is 10. The scale is 1, 2, 5, 10, 20, 50…: the first that fits in 12 |
| 0.6 kg, no minimum | One tile cut to 60%. Nothing was promised, so no place is empty |
| 1.5 of 2 kg | The cut tile shows the rest of its place |
| None | All cement |

The drawing is the product's category (disc, leaf, star, diamond, arch, stair),
so it is told by shape. A tile is mirrored beside its neighbour, and what runs off
its edge closes there. The amount, the minimum and the state are always in words;
the row is `aria-hidden`. The same row says "2 de 7 comprados" and how much of a
ticket is reviewed.

**The row is also the stepper.** − and + sit at the ends of the floor, so a tile
is laid or lifted where it is pressed, and there is no separate counter.

Pattern lives in the row, one band of the shell and the empty states, and never
under text. The band is one tile for the whole house, which each section lays
turned another way.

## Movement

One thing moves: a tile. It comes down 12px into its place when something is
added, ticked or reviewed, and lifts out of it, leaving the cement, when
something is used. 260 ms on `cubic-bezier(0.16, 1, 0.3, 1)`, with no bounce, in
`--t-baldosa` and `--curva`. The next tap does not wait for it. With reduced
motion the tile is there or gone at once, and the notice says what changed.
`#sistema` has a row to press.

## Palettes

Each is an oxide and is drawn for light and dark. Oxblood is "gone" and ochre is
"little left" in all four.

| Palette | Where it comes from |
|---|---|
| **Petróleo** | The system as designed: petrol, ochre, oxblood and dusty blue on blue-grey cement; at night, basalt |
| **Verde de cromo** | Chromium oxide green, with the rose got by adding white cement to iron red |
| **Azul de cobalto** | The made-to-order one: cobalt and yellow on blue cement |
| **Negro de manganeso** | The chequered hallway: black, greys and a single iron red |

What is pressed takes the deep pigment and where you are takes the light one, so
the primary action and the current tab never merge into one block.

## Typefaces

All OFL, self-hosted, Latin subset, licences beside them in `fonts/`.

| Typeface | Size | Why |
|---|---|---|
| **Chivo** | 33 KB | Constructed, square-cut terminals, and the best figures of the fifteen compared |
| **Rokkitt y Sofia Sans** | 70 KB | The period one: a geometric slab like those of about 1930, over a plain DIN |
| **Saira** | 33 KB | Each letter squared off into its module |

## The fixed problems

- **The primary action covers nothing.** On the phone it is a course of the
  bottom bar, the full width of the screen, above the four destinations: 109px
  in all. On the
  tablet and desktop it is the last button of the page header.
- **Navigation.** The phone's top bar is the patterned band and the account
  button, so the pattern costs no height of its own. The tablet's rail has the
  five and the account at its foot; the desktop has them in one bar.
- **Two views.** Two equal halves under the title, real links. The chosen one
  changes colour, weight and underline, and neither its place nor its size.
- **What needs action takes space.** What is short comes first, in 36px tiles;
  the rest follows at 24px, soonest to expire first. A row does not change group
  while its stepper is being pressed.
- **Undo.** Every change can be taken back for ten seconds.

## Bringing it into the app

Tokens replace those in `globals.css` one for one, plus six pigments and their
rows in `scripts/check-contrast.ts`. The row is one component and a function for
its scale (`js/baldosas.js`, `reparto`). `ItemRow`, `Badge`, `ViewSwitch`,
and `PrimaryAction` change their clothes, not their contract; `QuantityStepper`
wraps the row instead of a number. The one
piece of product work is categories: in the app they are free text, so somebody
has to say which mould each takes, and an unknown one needs a default.

## Its honest weakness

It explains stock and little else. In Compra and Tickets the row is only a
progress bar, and a product with no minimum has almost nothing to show. Six moulds
are also about as many as can be told apart at 24px: a house with fifteen
categories would have to share them, and nobody learns what a mould means without
reading the word beside it a few times.
