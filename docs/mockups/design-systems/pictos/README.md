# Pictos

**First you recognise it, then you read it.** Everything in the house has a
solid symbol that is found before its name is read, by a child, without
glasses or with a trolley in the other hand, and the word is always beside it.
The same drawing says how much is left: whole when there is enough, half when
little is left, only its outline when there is none. Colour says one thing
more, how much hurry there is, and a plate beside it says it in words.

Open `index.html`. Tema, paleta and tipografía are in the account menu and at
the top of `#sistema`.

## What it comes from

- Cruz Novillo's studio on its own work: geometric drawings in flat colour for
  the Fósforos del Pirineo matchboxes, and the solid black circle as "the
  greatest possible synthesis"
  ([cruznovillo.com](https://www.cruznovillo.com/?p=1997)).
- The history of Renfe's graphics: a "signage alphabet" from 1983–84, and blue
  Pantone 286 with yellow 116
  ([docutren, PDF](https://www.docutren.com/HistoriaFerroviaria/Gijon2003/pdf/ta1.pdf)).
- Lance Wyman's Mexico City metro, 1969: a symbol for every station, for people
  who might not read
  ([Creative Review](https://www.creativereview.co.uk/lance-wyman-and-the-mexico-city-metro/),
  read only through a search summary).
- Solid against hollow icons: solid ones are found slightly faster, by about a
  tenth of a second and not always
  ([Viget](https://www.viget.com/articles/are-hollow-icons-really-harder-to-recognize-a-research-study/),
  also through a summary). So hollow is not used for style, only to mean "none".

No source was found for a Spanish hospital or savings bank pictogram manual of
the seventies. The set is drawn from the principle, not copied from a manual.

## The symbol

A 64-unit grid, channels of 3, outlines of 4.5. Circle, quarter circle and bar
do most of the work; ellipses and slopes come in where recognition needs them
(an egg, a wedge of cheese, a roof).

Each piece turns 90° about one corner of its own box, clipped to its outline.
A quarter turn about a corner takes any shape out of its box, so the three
states need no second or third drawing, and any piece drawn later gets them
free (`simbolos.js`). It takes 360 ms, easing out. With reduced motion it is
immediate, and the word changes with it.

A product gets its own symbol (15 in the set, found by the start of its name),
or its category's (6), or, for a category somebody invented, its initial in a
disc made of two halves.

In Compra the symbol shows what there is at home, and turns solid when the
thing goes in the trolley.

## The sign

Each thing's symbol stands on a sign of its own at the edge of the sheet, with a
joint of the ground between one and the next, and colour says the hurry it is in:

| Colour | When | Said in words by |
|---|---|---|
| The ground's own | Nothing to do | "Correcto", or nothing |
| `--pronto` | Less than its minimum, or off within the week | "Queda poco", "Caduca en 5 días" |
| `--ya` | None left, or to be used within three days | "Sin stock", "Caducado" |

By day the hue is the sign and the symbol is ink on it. At night the sign is lit
from inside: the ground stays dark and calm and the symbol takes the hue, because
a dark yellow is olive and a dark orange, brown. The plate has the same hue at
any hour, with dark letters, so nobody has to learn a key. Sections have no
colour of their own: what changes colour has to mean something, and the
bar, the title and the symbol already say where you are. In a receipt, a line
still to be settled takes `--pronto`.

## Corners

The three shapes the symbols are made of, and no other value at any size:

- **Circle, 24px**: what is pressed or filled in. Half of the 48px floor.
- **Quarter, 40px**: a surface (sheet, dialog, notice, the piece that closes the
  strip), at the one corner it turns into the page. It is the 24 of a control
  plus the 16 that separate them, so the two share a centre.
- **Bar, 0**: what only speaks (plate, sign, chart) and any edge that meets
  another. So a plate is never taken for a button.

## Moving around

On a phone, one strip of 76px: Inicio, Compra, Inventario, Tickets, and a
piece in solid ink that closes it, which is the one thing to press on that screen. On
a tablet the same strip stands at the side, and on a desktop it runs along the
top; both add Cocina. The solid piece always closes the strip.

|                                            | Taps |
| ------------------------------------------ | ---- |
| Inventario to Compra                       | 1    |
| The primary action, at any scroll position | 1    |
| Cocina or Configuración on a phone         | 2    |

Turned down: a menu behind a button (it hides the symbols, which are the whole
idea), a floating button (covers content), and a row of buttons over the bar
(136px, a product less in sight).

**What went, and why.** The switches Existencias/Productos and Listas/Precios
are gone. Touching a product opens its sheet, with the symbol at 160px, its
minimum, brand, place, expiry, best price and, for milk, its price history. The
cost is that there is no single screen to compare every price. Categories took
the switch's place, because that is how somebody who does not read looks for
something. Only what falls short says its minimum in the list ("2 de 6 L"), and
what does not expire says nothing.

The notice with "Deshacer" lies over the list, above the strip, until it is
closed or another takes its place, and the page ends that much later. In a
window too short for a strip that stays, the strip goes to the head of the page.

`A11Y.md` says how each criterion was checked.

## Palettes

A palette is three angles of the OKLCH wheel, and the rest is calculated from
them (`tokens.css`). By day the ground and both hues have one lightness, 0.905;
at night the hues have 0.85 and the ground 0.30. White, ink and edges carry a
little of the hue that leads. `#sistema` draws the wheel from the tokens in use
and measures every pair.

| | Scheme | Leads | Running short | Hurry | Where it comes from |
|---|---|---|---|---|---|
| **Andén** | Split complementary | Blue 245° | Yellow 95° | Coral 35° | Renfe's blue and yellow on a platform |
| **Ambulatorio** | Triad | Aqua 195° | Lilac 315° | Apricot 75° | The tiled walls of a health centre |
| **Parque** | Analogous, 45° apart | Green 138° | Yellow 93° | Apricot 48° | Leaves turning |
| **Jacaranda** | Complementary | Lilac 280° | Yellow 100°, faint | Yellow 100°, full | The street tree in flower, and its yellow opposite |

Symbols measure 10.9 to 1 or more by day and 8.1 or more at night, in the four
palettes and in every state, because outline and solid are the same colour.
Letters on a plate, 10.6 or more.

## Typefaces

All OFL, one variable file each, between 24 and 42 KB.

- **Signika**: drawn for signs and wayfinding, with a tall lower case and low
  contrast ([Google Fonts](https://fonts.google.com/specimen/Signika/about),
  read through a search summary). The same trade as the symbols, and warmer than
  the other two.
- **League Spartan**: heavy and geometric, close to the Futura and Avant Garde
  lettering of the seventies.
- **Archivo**: the plain grotesque of station signs.

**I would choose Andén with Signika.** Second, Jacaranda with Signika, for whoever
wants only two colours.

## What it would cost to bring in

- Colour tokens become a ground and two hues, and say for each theme which part
  takes the hue, sign or symbol. `scripts/check-contrast.ts` needs those pairs,
  and to read `oklch()`.
- One function that answers how much hurry a product is in, from its stock and
  its date, used by every list.
- `ItemRow` gains a leading symbol that stands outside the sheet; the page
  shell gains the column it stands on.
- A symbol component, and a table from names to drawings. The table is the
  lasting cost: Spanish and English names, and new drawings as people ask.
- `docs/DECISIONS.md` (NAVIGATION) would change: the primary action goes inside
  the bar, and the two pairs of views go.

## Its weakness

It depends on the drawings. Two brands of milk look the same, a product nobody
drew looks like its category, and a household with many odd things gets a column
of initials. The set needs somebody to look after it with the same hand.

When much is urgent, much has the same colour, and it is the order of the list
that says where to begin. Running short is the faintest colour in Jacaranda,
which has only two hues: a cream, by day and at night.

The column takes 76 of a phone's 390px, so a row in Inventario needs three or
four lines, and about five fit on the first screen.
