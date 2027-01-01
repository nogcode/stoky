# Silencio

One paper, one ink and **one size of text**. The house speaks only about what
it lacks, and without raising its voice: a few words carry a mark, and the rest
of the page is empty.

## The three marks

| Mark             | Means                | Where                                                                           |
| ---------------- | -------------------- | ------------------------------------------------------------------------------- |
| A band           | There is none        | "Sin stock", "Nada en casa"                                                     |
| A line with gaps | Something is missing | "Queda poco", "¿Cuál de estos productos es?", "No está en tus productos"        |
| A whole line     | It cannot wait       | Expired, or three days or less ("Usar ya" in Cocina), and what a field gets wrong |
| None             | Fine                 | "Correcto"                                                                      |

The words say it first, always. A mark goes under a state and never under a
title, an amount or anything that can be pressed, so nothing else here is
underlined: what can be pressed has an edge.

**Weight and slope do the rest.** Bold is for titles and for the name of what
asks for something; a thing that is fine, in the cart or settled has its name
in the plain weight. Italics are for what can wait: where it is kept, the
brand, the best price.

**The size is 21px**, 19 on a phone under 360px wide. Cocina has its own one
size, 32px on the tablet and 24 on a phone, places included, because it is read
from further away. Ysabeau is small in the eye: at 21px its small letters are
as high as Arial's at 17, and the other two faces are set to match.

## What the emptiness is for

24px between one thing and the next, 72 between what is missing and what is
there. That gap is the only ornament, and nothing is put in it. What was taken
off the busiest screen to get there: the place of each thing in Casa (it is in
Buscar), the mark on the amounts in Compra, and every underlined link.

**Nothing changes place while somebody looks at it.** The row answers where it
is, and changes group when the screen is opened again. The one movement is a
new mark being drawn from left to right, 320 ms.

## Moving about

- **Inicio and Inventario are one place, "Casa".** Both answered "what is
  there, and what is missing". `#inicio` leads here.
- **"Buscar" is the whole house from A to Z** with place, brand, minimum,
  expiry and best price, and a field. `#inventario` leads here. It replaces the
  order menu, the two switches and the product page.
- **"Apuntar consumo" is the −**, already beside every product.
- **The foot of the phone is one line, 68px**: Casa, Compra, Tickets and the
  screen's one action. Buscar and Cuenta are at the top; Cocina is inside
  Cuenta. On a tablet and a desktop the same line is at the top with all in it.

Taps: Casa to Compra, 1. The main action, 1. Any product, 1 and typing. Cocina
from a phone, 2. Turned down: a bar of four places with a button over it
(116px), one "Ir a…" button (two taps for what is done daily) and a tablet rail.

A thin edge can be pressed or written in; a thick one is the main action or the
one chosen; a broken one cannot be pressed yet. The notice is itself the button
that undoes, and waits until it is closed. When the line that stays put would
take more than a sixth of the window, it scrolls away with the page.
[`A11Y.md`](A11Y.md) has the accessibility review.

## Sources

- Eugen Gomringer, "silencio", _Konstellationen_, 1953: the word fourteen times
  around a gap, and the gap is the poem
  ([Montfort](https://nickm.com/post/2019/07/gomringers-silencio-an-unlikely-sonnet/feed/index.html)).
  Hence one size, and the 72px.
- The [57 inch rule](https://www.apartmenttherapy.com/how-to-hang-artwork-properly-57-inches-from-the-floor-6174):
  galleries hang on a constant line. Hence one left edge, which the letters
  keep even inside a band.
- `frase`, the sibling prototype, for marking the words that matter inside the
  text. There the marks have colours and sit in sentences; here they are ink.

## Palettes: one paper, one ink

| Palette          | Day                            | Night                          | Where it comes from                                                                                                                                                    |
| ---------------- | ------------------------------ | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Constelación** | `#000000` on `#ffffff`, 21:1   | `#ececec` on `#000000`, 17.7:1 | The black on white of concrete poetry                                                                                                                                  |
| Aerograma        | `#0a2351` on `#e9f2fc`, 13.5:1 | `#d3e4f8` on `#0a1930`, 13.5:1 | The [air letter](https://en.wikipedia.org/wiki/Aerogram), one thin sheet that is also its envelope, and blue-black ink                                                 |
| Arboleda         | `#103322` on `#eef5ee`, 12.4:1 | `#d2e7d6` on `#0b1f15`, 13.2:1 | Ian Hamilton Finlay's [Grove of Silence](https://www.forestofdean-sculpture.org.uk/sculpture/grove-of-silence/): the word, in several languages, on plaques in a forest |
| Multicopista     | `#4a1590` on `#f3eefc`, 10.2:1 | `#d8c6ff` on `#1c0a38`, 11.6:1 | The aniline purple of the [spirit duplicator](https://en.wikipedia.org/wiki/Spirit_duplicator)                                                                         |

Gone: Forsitia, a whole screen of yellow, and Etiqueta roja, where every word
was red and so the whole page was an alarm.

## Typefaces

Each with its real italics, OFL, licences in `fonts/`, and downloaded only if
chosen.

- **Ysabeau** (Office cut, 79 KB): Garamond's letters
  [with the serifs taken off](https://fonts.google.com/specimen/Ysabeau/about).
  Its italics are another handwriting and not a slant, so they are told apart
  at one size. Its Q ties itself to the u with a long tail, switched off.
- Cabin (58 KB): humanist as well, larger in the eye and plainer. For tired
  eyes. It takes the place of Jost, which was there to be large.
- Newsreader (123 KB): the serif, the warmest and the heaviest. The cuts for
  large sizes are gone with the large sizes.

**The combination to choose is Constelación with Ysabeau**; Aerograma if white
is too bright.

## What it would cost

Little in the rows: `ItemRow` loses its tint, `Badge` gives way to three marks,
and `globals.css` needs two colours. The typeface and its italics, 79 KB. The
real work is the navigation: merging Inicio with Inventario and moving Productos
and Precios into Buscar undoes parts of NAVIGATION and SCREENS in
`docs/DECISIONS.md`. The marks could be tried first without it.

## Its honest weakness

Without size or colour, a thing that cannot wait weighs little: from across the
kitchen a whole line and one with gaps look much the same, and the words have
to be read. The band is the exception, and it says "there is none", not "this
is going off today". And whoever wants an application to look furnished will
find it empty.
