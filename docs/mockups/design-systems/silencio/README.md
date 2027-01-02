# Silencio

One paper, one ink and **one size of text**, small and always the same. And
**two colours of contrast that only speak about what is missing and what is
about to go off**. Nothing else on the page has colour, so what matters is seen
before it is read, and the rest is empty.

## The marks

|                        | How much there is                                                                               | The date                                                                               |
| ---------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| A band, gone           | "Sin stock", "Nada en casa"                                                                     | "Caducó hace 2 días"                                                                   |
| A whole line, now      |                                                                                                 | Today to three days from now ("Usar ya" in Cocina), and what a field gets wrong        |
| A line with gaps, lacks | "Queda poco", and a ticket line to decide: "¿Cuál de estos productos es?"                      |                                                                                        |

**The colour says which of the two things it is, the shape how far it has gone,
and the words say it all**, always. Fine is "Correcto", without a mark. A mark
goes under a state and never under a name, an amount, a title or a button, so
nothing else here is underlined: what can be pressed has an edge.

One colour for everything was tried. Casa became ten red alarms, and what had
expired was one more of them; with two, red is left for the date.

**Weight and slope do the rest.** Bold is for titles and for names, all of
them, whether the thing asks for something or not. Names in two weights read as
disorder, so what asks is told by its mark alone. Italics are for what can wait:
where it is kept, the brand, the best price.

**The size is 19px**, 18 on a phone under 360px wide, which is as far down as
Ysabeau goes with ease: its small letters are then as high as Arial's at 15,
and the other two faces are set to match. Cocina has its own one size, 29px on
the tablet and 24 on a phone, places included, because it is read from further
away.

## What the emptiness is for

24px between one thing and the next, with a hairline halfway, and 72 between
what is missing and what is there. That gap is the only ornament, and nothing is
put in it. The hairline is the ink at a fifth, 1.6:1 by day and at night: it
tidies a long list for the eye, and the bold name says by itself where a thing
begins. What was taken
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
- `frase`, the sibling prototype, for colour and lines on the words that
  matter. There they mark parts of a sentence, on a soft ground for each state;
  here there are two strong colours and nothing for what is fine.

## Palettes: a paper, an ink and two contrasts

The date is always the warm one, near red; the amount, a cool one from
across the wheel, so that they are still two to somebody who does not see red or
green. By day, deep with white letters; at night,
light with dark ones. Every letter on a band is over 7:1, and every band and
line over 6:1 against its page.

| Palette          | Day: paper, ink, amount, date                | Night                                        | Where it comes from                                                                                                                                                    |
| ---------------- | -------------------------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Constelación** | `#ffffff` `#000000` `#006079` `#ad2000`      | `#000000` `#ececec` `#45d6f0` `#ff8f6b`      | The black on white of concrete poetry, with petrol blue and vermilion, opposite each other                                                                                     |
| Aerograma        | `#e9f2fc` `#0a2351` `#6b21d8` `#a62a00`      | `#0a1930` `#d3e4f8` `#b990ff` `#ffa163`      | The [air letter](https://en.wikipedia.org/wiki/Aerogram), one thin sheet that is also its envelope. Orange is opposite its blue, and violet stays clear of the navy ink |
| Arboleda         | `#eef5ee` `#103322` `#0f52bd` `#ae1d18`      | `#0b1f15` `#d2e7d6` `#82b4ff` `#ff9c8a`      | Ian Hamilton Finlay's [Grove of Silence](https://www.forestofdean-sculpture.org.uk/sculpture/grove-of-silence/): the word, on plaques in a forest. With its green, a triad |
| Multicopista     | `#f3eefc` `#4a1590` `#0058a2` `#ae1138`      | `#1c0a38` `#d8c6ff` `#6cc4ff` `#ff97a8`      | The aniline purple of the [spirit duplicator](https://en.wikipedia.org/wiki/Spirit_duplicator), which also printed in other inks                                        |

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

Little in the rows: `ItemRow` loses its tint, `Badge` gives way to the marks, and
`globals.css` needs four colours and the letters of a band. The typeface and its italics, 79 KB. The
real work is the navigation: merging Inicio with Inventario and moving Productos
and Precios into Buscar undoes parts of NAVIGATION and SCREENS in
`docs/DECISIONS.md`. The marks could be tried first without it.

## Its honest weakness

Small text that never changes size asks for good eyes or for the device's own
larger letters, which it takes well. Somebody who does not tell the two colours
apart is left with the shape and the words: they are enough, but slower. And
whoever wants an application to look furnished will find it empty.
