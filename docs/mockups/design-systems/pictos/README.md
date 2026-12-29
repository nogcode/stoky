# Pictos

**First you recognise it, then you read it.** Everything in the house has a
solid symbol that is found before its name is read, by a child, without
glasses or with a trolley in the other hand, and the word is always beside it.
The same drawing says how much is left: whole when there is enough, half when
little is left, only its outline when there is none. The colour of the field
says which part of the app you are in.

Open `index.html`. Tema, paleta and tipografía are in the account menu and at
the top of `#sistema`.

## What it comes from

- Cruz Novillo's studio on its own work: the Fósforos del Pirineo matchboxes,
  dozens of geometric drawings in flat colour, as the origin of the style, and
  the solid black circle as "the greatest possible synthesis"
  ([cruznovillo.com](https://www.cruznovillo.com/?p=1997)). Matchbox and
  synthesis are the two ideas used here.
- The history of Renfe's graphics: a "signage alphabet" from 1983–84, blue
  Pantone 286 with yellow 116, and lettering based on Folio Medium
  ([docutren, PDF](https://www.docutren.com/HistoriaFerroviaria/Gijon2003/pdf/ta1.pdf)).
- Lance Wyman's Mexico City metro, 1969: a symbol for every station and a
  colour for every line, for people who might not read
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

What is drawn for a product, in order: its own symbol (12 in the set, matched
by the start of the name), its category's (6), and for a category somebody
invented, its initial in a disc made of two halves.

In Compra the symbol shows what there is at home, and turns solid when the
thing goes in the trolley.

## Moving around

On a phone, one strip of 76px: Inicio, Compra, Inventario, Tickets, and a
black piece that closes it, which is the one thing to press on that screen. On
a tablet the same strip stands at the side, and on a desktop it runs along the
top; both add Cocina. The black piece always closes the strip.

|                                            | Taps |
| ------------------------------------------ | ---- |
| Inventario to Compra                       | 1    |
| The primary action, at any scroll position | 1    |
| Cocina or Configuración on a phone         | 2    |

Turned down: a menu behind a button (it hides the symbols, which are the whole
idea), a floating button (covers content), and a row of buttons over the bar
(136px, a product less in sight). A strip with each place in its own colour was
considered and not drawn: with five colours always on screen, none says where
you are.

**What went, and why.** The switches Existencias/Productos and Listas/Precios
are gone. Touching a product opens its sheet, with the symbol at 160px, its
minimum, brand, place, expiry, best price and, for milk, its price history. The
cost is that there is no single screen to compare every price. Categories took
the switch's place, because that is how somebody who does not read looks for
something. Only what falls short says its minimum in the list ("2 de 6 L"), and
what does not expire says nothing.

The notice with "Deshacer" does lie over the list, above the strip, and stays
until it is closed or another takes its place. The page ends that much later, so
nothing stays under it. Control+Z does the same from wherever the hands are.

In a window too short for a strip that stays (a phone on its side, a laptop at
400%, very large text) the strip goes to the head of the page and leaves with it.
What fits is counted in the reader's own `rem`, so text at twice its size gets
the layout of a window half as wide.

`A11Y.md` says how each criterion was checked.

## Palettes

Light and dark each. No colour means a state in any of them: what cannot wait
is a plate in reversed ink, with its word.

|                        | Where it comes from                                                                       | At night                            |
| ---------------------- | ----------------------------------------------------------------------------------------- | ----------------------------------- |
| **Tinta gastada**      | Poster ink after years in the window: sky, tangerine, lilac, olive, pink, under black     | Black, with the same colours as ink |
| **Caja de fósforos**   | Matchbox printing: bright flat inks, and the brown of the striking strip instead of black | The striking strip                  |
| **Libreta de ahorros** | The savings book: pale safety paper, everything in one navy ink                           | Navy cover                          |
| **Esmalte de andén**   | Station enamel: deep fields, white symbols, and Renfe's yellow for what is pressed        | The platform with the lights down   |

`#sistema` measures every pair in the browser, in whichever palette is on.

## Typefaces

All OFL, one variable file each, between 24 and 39 KB.

- **League Spartan**: heavy and geometric, close to the Futura and Avant Garde
  lettering of the period. Set a size larger than the others because it is small
  for its size, with its vertical metrics corrected.
- **Archivo**: the plain grotesque, for what Folio was to Renfe. The one to
  choose if the round `a` of the other gets in somebody's way.
- **Nunito**: rounded ends, like the lettering on vans and shop fronts at the
  end of the decade.

**I would choose Tinta gastada with League Spartan.** Second, Esmalte de andén
with Archivo, which is the most sober.

## What it would cost to bring in

- Colour tokens gain a field and its ink per section, set from the route.
  `scripts/check-contrast.ts` needs those pairs.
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

The column takes 76 of a phone's 390px, so a row in Inventario needs three or
four lines, and about five fit on the first screen.
