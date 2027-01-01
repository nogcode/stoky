# Baldosa

One tile, one unit. What the house has is laid, what it lacks is an empty place,
and both are counted without reading a number. Each tile carries a drawing of the
thing, so a row says "two cartons of milk out of six" by itself.

Open `index.html`. [`A11Y.md`](A11Y.md) is the accessibility review. The specimen
sheet is `#sistema`; "Apariencia" is there and behind the account button.

## Where it comes from

The glazed kitchen tile with one small figure on it, one colour over white
([azulejo](https://en.wikipedia.org/wiki/Azulejo)), and the workshop board with
the outline of each tool painted behind it: an empty hook says what is missing.

## The row

| Case | What is drawn |
| --- | --- |
| 2 of 6 litres | Six places: two tiles, four outlines with the pale shape of a carton |
| None of 2 packets | Two outlines. The shape still says which thing is gone |
| 24 eggs, minimum 12 | What exceeds the minimum is the tile in reverse, white with the drawing in colour. Never more than 12 places: here a tile is 2, and the row says so |
| 0.6 kilos | The tile is cut at 60%, and the pale shape finishes the drawing |

- **Six to a course**, so that six and twelve are seen without counting. Compra,
  where a tick must not make a row taller, keeps one line.
- **The drawing goes on every tile.** Drawn once, the first tile looks like a
  different thing from the rest, and the cut one loses it. More than 12 places are
  not counted either way, hence the scale: 1, 2, 5, 10, 20, 50…, the first that
  fits in 12.
- **A drawing only appears on a tile**, never loose beside a name. Where nothing
  is counted (Productos, Precios, a receipt line) there is one tile, and it says
  which thing it is.
- **24 drawings**, silhouettes with cuts never thinner than 2.5 of 32 units, used
  at 48, 36 and 28px: one for each product, one per category for the rest, and a
  box for a category the household invented.

The row is also the stepper, with − and + at its ends. In Compra, ticking lays
what the purchase adds, and the item stays where it is until the next visit.
The amount, the minimum and what is missing are always in words too.

One thing moves: a tile comes down into its place or lifts out of it, 260 ms, no
bounce. With reduced motion it is there or gone at once.

## Palettes and typefaces

One glaze for what there is, a darker ink of the same colour for what is pressed, a
pale one for where you are. Oxblood is "gone" and ochre "little left" in all four.

| Palette | Where it comes from |
| --- | --- |
| **Azul de cobalto** | Cobalt on white, the blue of the painted tile. As designed |
| **Verde de cobre** | Copper, the green of glazed earthenware |
| **Ciruela de manganeso** | Manganese, the purple of old tiles |
| **Ajedrez** | The chequered hall: no colour but the warnings |

| Typeface | Size | Why |
| --- | --- | --- |
| **Merriweather Sans** | 38 KB | Humanist, broad and open: read at a metre, and some warmth |
| **Mukta** | 63 KB | The narrowest: fewer names take two lines |
| **Andika** | 39 KB | Drawn for people learning to read: letters that look alike are told apart |

All OFL, self-hosted, Latin subset, licences in `fonts/`.

## Moving about

- **Phone.** One course at the foot, 61px: four places and, last, what is done
  here. The account is beside the title, with no bar of its own. Under 360px the
  action takes a course of its own.
- **Tablet**, a rail. **Desktop**, one bar.
- **Short windows** and very large text: the same pieces open the page and scroll
  away.

Every place and every action is one tap from anywhere; Cocina, on a phone, is two.
Cocina's action is "Apuntar consumo". Turned down: a second course for the action
(110px of foot) and a single button that opens a menu (two taps for everything).

What is short comes first. A row does not change group while it is being pressed.
An undo stays until it is closed or the next change comes, never on a timer.

## Bringing it into the app

Tokens replace those in `globals.css`, plus `esmalte`, `figura` and `sombra` with
their rows in `scripts/check-contrast.ts`. The row is one component and a function
for its scale (`js/baldosas.js`); `QuantityStepper` wraps it. `ItemRow`, `Badge`
and `PrimaryAction` change their clothes, not their contract. The product work is
choosing the drawing: the prototype goes by product, and the app would need a
field to choose it in, a guess from the name, and more drawings than these.

## Its honest weakness

It explains stock and little else: a receipt or a price gets one tile and no
count. A product with no minimum has nothing to be compared with. Two bottles
with different contents look alike at 28px, and a house with many things that
have no drawing will see the same jar over and over.
