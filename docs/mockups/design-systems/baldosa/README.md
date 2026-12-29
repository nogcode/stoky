# Baldosa

Quantity is a floor you lay. What the house has is tiled, what it lacks is bare
cement, and how much is missing is seen before a number is read. Everything sits
on a 48px module, nothing shines, and pieces are divided by the joint between
them.

Open `index.html`. [`A11Y.md`](A11Y.md) is the accessibility review. The
specimen sheet is `#sistema`; "Apariencia" is there and behind the account
button.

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

| Case                | What is drawn                                                                                                                                                                        |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2 of 6 L            | As many places as the minimum: two laid, four of bare cement                                                                                                                         |
| 24 eggs, minimum 12 | The minimum is patterned, **the surplus is plain tile**, as the edges of these floors were. Never more than 12 places: here a tile is 2, and the row says "Cada baldosa, 2 unidades" |
| 100, minimum 40     | A tile is 10. The scale is 1, 2, 5, 10, 20, 50…: the first that fits in 12                                                                                                           |
| 0.6 kg, no minimum  | One tile cut to 60%. Nothing was promised, so no place is empty                                                                                                                      |
| 1.5 of 2 kg         | The cut tile shows the rest of its place                                                                                                                                             |
| None                | All cement                                                                                                                                                                           |

The drawing is the product's category (disc, leaf, star, diamond, arch, stair),
so it is told by shape. A tile is mirrored beside its neighbour, and what runs
off its edge closes there. The amount, the minimum, what is missing and the
state are always in words, with units in full; the drawing is `aria-hidden` and
its stepper says the same thing.

**In Compra each thing shows its own floor at home**, and ticking it lays what
this purchase adds: six litres on top of two make eight, and the two plain tiles
say that is more than the minimum before it is paid for. What is ticked stays
where it is until the next visit, so the row under the thumb never changes; then
it is in "En el carro". Before, one row at the top counted "2 de 7". The heading
says that now, and Tickets lost its row too, which only repeated "Pendientes 2".

**The row is also the stepper.** − and + sit at the ends of the floor, so a tile
is laid or lifted where it is pressed, and there is no separate counter.

Pattern lives in the row, one band of the shell and the empty states, and never
under text. The band is one tile for the whole house, which each section lays
turned another way.

## Movement

One thing moves: a tile. It comes down 12px into its place when something is
added, or several one after another when a purchase is ticked, and lifts out of it, leaving the cement, when
something is used. 260 ms on `cubic-bezier(0.16, 1, 0.3, 1)`, with no bounce, in
`--t-baldosa` and `--curva`. The next tap does not wait for it. With reduced
motion the tile is there or gone at once, and the notice says what changed.
`#sistema` has a row to press.

## Palettes

Each is an oxide and is drawn for light and dark. Oxblood is "gone" and ochre is
"little left" in all four.

| Palette                | Where it comes from                                                                                 |
| ---------------------- | --------------------------------------------------------------------------------------------------- |
| **Petróleo**           | The system as designed: petrol, ochre, oxblood and dusty blue on blue-grey cement; at night, basalt |
| **Verde de cromo**     | Chromium oxide green, with the rose got by adding white cement to iron red                          |
| **Azul de cobalto**    | The made-to-order one: cobalt and yellow on blue cement                                             |
| **Negro de manganeso** | The chequered hallway: black, greys and a single iron red                                           |

What is pressed takes the deep pigment and where you are takes the light one, so
the primary action and the current tab never merge into one block.

## Typefaces

All OFL, self-hosted, Latin subset, licences beside them in `fonts/`.

| Typeface                 | Size  | Why                                                                             |
| ------------------------ | ----- | ------------------------------------------------------------------------------- |
| **Chivo**                | 33 KB | Constructed, square-cut terminals, and the best figures of the fifteen compared |
| **Rokkitt y Sofia Sans** | 70 KB | The period one: a geometric slab like those of about 1930, over a plain DIN     |
| **Saira**                | 33 KB | Each letter squared off into its module                                         |

## The fixed problems

- **Two views.** Two equal halves under the title, real links. The chosen one
  changes colour, weight and underline, and neither its place nor its size.
- **What needs action takes space.** What is short comes first, in 36px tiles;
  the rest follows at 24px, soonest to expire first. A row does not change group
  while its stepper is being pressed.
- **Undo.** The notice stays until it is closed or the next change comes, never on
  a timer. Each press can be taken back in turn, also with Control + Z.

## Moving about, and the action

The shell is a floor too. The places, what is done here and the account are its
tiles, and where there is no tile the pattern goes on.

- **Phone.** One course at the foot, 61px: Inicio, Compra, Inventario, Tickets
  and, last and in the deep pigment, the action, 97 × 60 in the corner nearest a
  right thumb. The account is top right, with Cocina and Configuración inside.
  In Cocina, which has no action, that corner is pattern and the places do not
  move. Under 360px the action takes a course of its own (110px in all).
- **Tablet.** A rail, with the action half a module below the places.
- **Desktop.** One bar, with the action beside the account.
- **Short windows** (a phone on its side, a laptop at 400%) and text too large
  for a bar. The same tiles open the page and scroll away. With height to spare
  they stay put at every size.

From Inventario to Compra is one tap from anywhere; so is the action.

Turned down: two courses, action over places, which is what this had first. It
was a bigger button but took 110px, and beside this one it cost Compra an item.
On the tablet and desktop the action was in the page header and scrolled away.
Also a single tile that opens the plan of the house: nothing else stays put, but
every move costs two taps, and moving is what is done most.

What it costs: a left thumb reaches further for the action, and "Apuntar consumo"
in Inventario goes to the top of the page. − does the same on every row.

## Bringing it into the app

Tokens replace those in `globals.css` one for one, plus six pigments and their
rows in `scripts/check-contrast.ts`. The row is one component and a function for
its scale (`js/baldosas.js`, `reparto`). `ItemRow`, `Badge`, `ViewSwitch`,
and `PrimaryAction` change their clothes, not their contract; `QuantityStepper`
wraps the row instead of a number. The one
piece of product work is categories: in the app they are free text, so somebody
has to say which mould each takes, and an unknown one needs a default.

## Its honest weakness

It explains stock and little else. A ticket has no tile in it, since its
lines do not say how many of each came, and a product with no minimum has almost
nothing to show. Six moulds are also about as many as can be told apart at 24px: a house with fifteen
categories would have to share them, and nobody learns what a mould means without
reading the word beside it a few times.
