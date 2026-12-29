# Recetario

Typography is enough: if a page is well set, the hand and the eye find the line
by themselves. Everything in the house is a line of an index, with its name on
the left, its amount on the right and leader dots carrying the eye across.
Black is what there is; red is what somebody has to do, which is what a
_rúbrica_ has meant since the manuscripts.

## Sources

- Rubrication as articulation, not decoration
  ([Bodleian](https://blogs.bodleian.ox.ac.uk/theconveyor/rubrication-articulation-not-decoration/),
  [Rubric](https://en.wikipedia.org/wiki/Rubric)). Printers later set rubrics in
  italic to save the second pass through the press. So here a rubric is red
  _and_ italic within a sentence: it survives without its colour.
- Leaders in metal were cast at a fixed pitch, so the dots of one line stood
  under those of the line above ([PrintWiki](https://printwiki.org/Leaders)).
  `componer()` in `recetario.js` keeps that: whole dots only, on one 7px grid.
- Simone Ortega's _1080 recetas de cocina_, whose back matter is three
  alphabetical indexes
  ([sample, Alianza](https://www.alianzaeditorial.es/primer_capitulo/1080-recetas-de-cocina.pdf)).
- Cleveland's dot plot joins label and value with a dotted line
  ([Dot plot](https://en.wikipedia.org/wiki/Dot_plot_(statistics))): the price
  chart is the index line again, measured from zero.

## Palettes

Three tokens each (paper, ink, rubric), in light and dark. There is no grey: a
printer with two inks makes a thing quieter by setting it smaller.

| Palette | Where it comes from |
|---|---|
| Dos tintas | White paper, black, vermilion. At night, a soft light ink and a coral |
| Papel azul de Venecia | Aldus's 1514 _Libri de re rustica_, farming and larder, is recorded as the first edition with [copies on blue paper](https://veniceinblue2021.wp.st-andrews.ac.uk/uzielli-103/) |
| Páginas amarillas | The yellow stock that tells an index apart in the hand. From common memory: no cookbook that does it was found |
| Cardenillo | Verdigris, the green beside vermilion in [penwork initials](https://www.fitzmuseum.cam.ac.uk/illuminated/manuscript/discover/the-peterborough-psalter/material/the-penwork-initials/folio/folio-169v). Used here as paper and dark ink, not as the pigment was |

## Typefaces

| Typeface | Why |
|---|---|
| Source Serif 4 | Takes its cues from Fournier, has an optical size axis, so the title and the 16px note are different drawings, and its thin strokes hold on a cheap screen. 138 KB |
| Ysabeau | Garamond's skeleton without the serifs: the plain, contemporary voice. Small on the body, so it is set about 10% larger. 87 KB |
| Vollkorn | "Wholemeal": a sturdy, warm bread-and-butter text face. 87 KB |

Running text asks for old-style figures and amounts for lining ones. Only
Ysabeau gets both. **Google's build of Source Serif 4 leaves the old-style ones
out** (Adobe's own release has them), and Vollkorn's old-style 1 is drawn like a
capital I, so "queda 1 bolsa" cannot be read with certainty: both stay lining.

The combination to choose: Dos tintas with Source Serif 4. For a second, Papel
azul with Vollkorn.

## Decisions

- **Moving about.** The places are a table of contents: each word with the
  figure of what waits there ("Compra 5", "Tickets 2"). On a phone it is one
  line at the foot; from a tablet up it hangs in the margin as index lines, so
  the desktop has no top bar. The other idea weighed was a single foot line
  opening a full contents page: it returned 48px, but made every move two taps
  and hid the places from those who most need to see them.
  Inventario to Compra is **one tap**; the primary action is **one tap**, always
  in sight: above the places on a phone, below them in the margin elsewhere.
- **Nothing covers content.** Action and places take about 105px of a phone. The
  notice with "Deshacer" is one more line of that foot, set in the margin on
  larger screens, and it stays until it is closed, undone, replaced or the page
  is turned. When the window is short (a phone on its side, a page at 400%,
  letters at twice their size) places and action stop being fixed and open the
  page as a line of contents.
- **Units are words.** "2 litros" and "0,85 € el litro": a page made to be read
  is also read aloud.
- **A ticked line stays where it is,** struck through as on paper, and is
  written up under "En el carro" the next time the list is opened. Nothing moves
  under the finger, and a second tap by mistake takes back the same thing.
- **An index is dense.** On a phone a product is its line and one note: why it
  is red, if it is, and where it is kept. Pressing the amount opens minimum,
  expiry and the − / + in place. That is one tap more for the first change, and
  eight products in sight where there were five. With room, on a tablet and a desktop,
  everything is open; the desktop is a double page.
- **Order.** By letter, hung in the margin; or in chapters by place, expiry or
  what is missing. The shopping list is grouped by shop.
- **Shape is grammar.** What is pressed has round ends, what is written on is a
  line, what is only read has nothing round it.
- **Movement.** The dots draw out to a new figure (300 ms) and a ticked line is
  struck through left to right (250 ms). Nothing else moves; with reduced motion
  both are immediate.

## Cost to bring in

Three colour tokens replace some thirty, and `check-contrast.ts` loses most of
its pairs. `ItemRow`, `Badge` (it becomes a word), `Button`, `Input` and the
navigation change; the screens keep their data. Leader alignment needs a small
measuring step after render, and so does the height of the foot. `A11Y.md` lists
what else has to come across. Fonts: about 140 KB, self-hosted.

## Its weakness

It asks people to read. There is no picture, block of colour or shape to know a
product or a screen by, so whoever reads with difficulty gets less help here
than from others of the twelve; and when most of the house needs something, most
of the page is red and the red finds nothing. On a phone, changing an amount
costs one tap more than the visible − / + of today.
