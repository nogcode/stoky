# Bocado

> Una cosa entera está entera. Mordida, queda poca. Y si solo queda el rastro,
> se ha acabado.

## The idea

A product is a solid piece that comes out of the edge of the screen. **Its shape
says how much is left**: whole, bitten below its minimum, or only the crust and a
dashed trace. **Its colour says how long it will last**, in the order a fruit goes
over: _verde_ for more than a week, _maduro_ for seven days or fewer, _pasado_
for today and for what has already expired. Things that never expire are
_claro_. Words say both every time, so shape and colour are never the only
carrier.

One rule follows, on every screen: **the gap is what is missing, and the control
that fills it is inside the gap.** `+` in the milk's bite, the tick in the bite
of a thing to buy, the answer in the bite of a receipt line. Done means whole.

The bite keeps the mark of the teeth: a line of ink, 3:1 against piece and ground
in every palette, because the colours of the fruit against the ground are not.

The bite is not a gauge. It has three states on purpose: whether there is
enough is what people ask in ten seconds, and the figure beside it says the rest.

## How it was found

Ten were written down: fields seen from the air, the arc a thumb reaches, the
queue at the counter, a sticker album, a tide line, a drum machine, things that
stick out of a shelf when they want something, four verbs instead of sections,
a reading ruler, and the bite. The first two were chosen, and dropped because
another designer had claimed each of them first. Sticking out was left alone for
being close to a third claim.

It borrows from no object or period. The sources are what a hand and an eye
already know: a bitten piece of food, and fruit ripening in a bowl.

## Palettes and typefaces

Each palette is a fruit as it goes over, on a ground chosen to set off its ripe
colour. By day urgency darkens away from a pale ground. At night the scale
turns round and urgency lights up, so the thing in a hurry is always the one
furthest from the ground.

| Palette             | Ground | Ripening                        |
| ------------------- | ------ | ------------------------------- |
| `caqui` (as designed) | lilac  | green, orange, plum             |
| `platano`           | blue   | green, yellow, brown            |
| `tomate`            | aqua   | green, coral, dark red          |
| `higo`              | peach  | green, pink, violet             |

| Typeface                 | Why                                                                  |
| ------------------------ | -------------------------------------------------------------------- |
| `gabarito` (as designed) | Round and heavy like the pieces, with plain figures                  |
| `signika`                | Drawn for wayfinding: open, a little narrower, the plainest to read  |
| `piazzolla`              | A sturdy serif made for small sizes, for a household that likes print |

All three are OFL, one variable latin file each (34 to 51 KB); only the chosen
one is downloaded.

## Moving around

Five places, in words and icons: along the bottom on a phone and a tablet, down
the side on a desktop. They stay in sight where there is height for it; on a
phone on its side, or with very large letters, they open the page instead. Nothing floats over the content.

- **Inicio** answers "what now": what to eat, then what is running out.
- **Inventario** is grouped by where things are kept, in a fixed order, with `−`
  and `+` on every piece. The name opens the rest: minimum, price, list.
- **Compra** ticks in one tap anywhere on the piece. What is bought turns whole
  **where it is**: nothing jumps under the finger.
- **Tickets** asks one question per line, and the button at the end says how
  many are left or puts it all away. Every answer can be taken back, and so can
  the whole receipt after it has gone in.
- **Cocina** is _Inicio_ for a metre away.

Nothing that is used vanishes either: the piece is bitten and offers
_Deshacer_ in the same place until the screen is left, with no toast and no timer.

Light, colours and typeface are in the account button.

## Movement

A bite is three steps in a third of a second, and filling it is the same
backwards. Nothing moves that nobody touched. With reduced motion the shape
changes at once.

## What it would cost

- `ItemRow` becomes the piece: `tone` maps to the ripeness, and stock state to a
  new shape prop. `StockStatus` and `expiryTone` already hold both answers.
- The mouth is CSS masks and one registered property (`@property`), no images
  and no script. Browsers without them would show whole pieces and the words.
- New colour tokens in the light and both dark blocks, and their `PAIRS` rows in
  `scripts/check-contrast.ts`.
- The palette and typeface choice needs a place in the account settings.

## Honest weakness

- It is loud. A household with many things about to expire sees a wall of
  orange; the design relies on that being unusual.
- Colour carries expiry and shape carries stock. That has to be learned once,
  and until then the words do the work.
- A bite does not say how much is missing. Two litres of six and three tins of
  four look the same until the figure is read.
- Toilet paper and detergent get bitten too. It reads, but the metaphor is food.
- "Usar" reduces stock at once with no question. It can be undone from the same
  piece until the screen is left, and with `+` in Inventario after that.
