# Frase

The house is told in sentences, the way somebody at home would say it to
whoever is at the shop: "Leche entera, en la nevera quedan 2 litros y faltan 4
para tener 6. Caducan el domingo." There are no field names to decode, so a sighted
person and a screen reader get the same screen. The figure in the sentence is
the control: − and + beside it, or press it and type.

## What the sentence does

- **The name goes first**, as a topic, which is how it is said aloud ("Café no
  hay"). It solves two things at once: the eye runs down one edge of bold names,
  and nothing has to agree with a name somebody typed.
- **Everything agrees with the figure**: one is singular, the rest plural, and
  the units are a short closed list, in whole words, because a screen reader
  says "2 L" as "dos ele". 0.6 kg is said "600 gramos"; 24 eggs, "24".
- **The line always breaks before the figure**, so sixteen figures stand in one
  column on a phone without there being a table. On a tablet the sentence is in
  three breaths on one row; on a desktop, one line with each breath in its
  column. That is as scannable as a table, so there is no table.
- **What matters today is said second**, right after the figure. What can wait
  is last, in a second voice.
- **Four marks hold all the colour there is.** Behind what is missing, a pale
  band over a line with gaps; behind what cannot wait, a strong one over a solid
  line; what has expired is a dark block; what is fine or done, a green band and
  no line. Each has its own shape, and the words already say it. A row of the
  inventory has one at most, so the eye runs down the marks.
- **It rewrites itself.** Only the words that change are written in (360 ms),
  and stay inked for a moment (1.6 s). The row does not change group under the
  finger; that waits until the screen is opened again, and so does what is
  ticked in Compra.
- **What has been done can be undone, without hurry.** The notice that says it
  has no clock: it stays until it is closed, undone or something else is done.

`gramatica.js` writes the sentences. `bun gramatica.comprobar.js` checks twenty.

## Sources

- Bret Victor, [Magic Ink](https://worrydream.com/MagicInk/): "an excellent
  graphical element is simply a concise sentence", and a sentence that "always
  represents the current configuration". His widget sat in a speech bubble;
  this has none. [Tangle](https://worrydream.com/Tangle/), figures changed
  inside running text.
- Adrian Roselli, [Sentence forms](https://adrianroselli.com/2021/08/sentence-forms-not-mad-libs.html):
  tested with people, fields inside sentences annoyed screen magnifier users
  and most dyslexic ones. So the forms here are ordinary labelled fields: only
  what is read is a sentence.
- [Dislocation in Spanish syntax](https://u-pad.unimc.it/retrieve/de3e5026-5878-83cd-e053-3a05fe0a1d44/La%20dislocaci%c3%b3n%20en%20la%20sintaxis.pdf),
  on the *tema vinculante*, the name for a topic put in front.
- [Consumer](https://www.consumer.es/?p=12246), on the pad on the fridge door.

## Colour and type

A white or very quiet page, one deep ink, and the colour only in the marks.
Whatever can be pressed has a face lighter than the page (at night, a step above
it) and an edge; the one key of the screen is the ink itself. Nothing else is
tinted, so a colour always means something.

| Palette | Page, ink, and its marks | Why |
|---|---|---|
| Plátano | Pale blue, navy; blue, ripe yellow, brown, green | The system as designed. A banana says it all: yellow is today, brown is late |
| Sal | White, black; sky, amber, crimson, green | The plainest paper |
| Acelga | White with a breath of green, bottle green; pink, yellow, burgundy, green | The fresh one. Pink against green tells "falta" apart at a glance |
| Ciruela | White with a breath of violet, plum; cyan, apricot, plum, lime | The warm one |

| Typeface | Why |
|---|---|
| Signika | Drawn for signs: open, sturdy, short, so a sentence fits. It has no italic, so the second voice is its light weight |
| Ysabeau | Garamond's proportions without the serifs: the finest letter, set at 450 because its regular is thin. The Office cut, for its lining figures |
| Literata | Drawn for reading books on a screen: the one for somebody who wants a page. Its italic is the liveliest second voice |

Thirteen were set side by side in the phone's Inventario. Cabin, Afacad,
Commissioner and Rosario say there what Signika says; Faustina, Andada, Petrona,
Brygada, Vollkorn and Alegreya are a paler Literata, or their figures jump. Three
sizes: title, group and text, and the name is the text in bold. All are OFL
(`fonts/`), 200 KB together, fetched only when used. I would choose **Plátano
with Signika**.

## Moving about

One line of words, without icons; the name of a product is underlined, finely,
because it opens something. On a phone it is at the foot, under the
screen's two actions: 48 px of places and 105 in all. On a tablet and a desktop it
is at the head, with the primary action at its right end, always in sight. Which
of the three it is depends on how many of the reader's own letters fit, not on
pixels: a desktop with the text at 200% gets the phone's order. A bar that would
take a quarter of the window goes with the page instead of staying put. The
account is top right and holds Cocina and the appearance on a phone.

From Inventario to Compra, one tap. To add stock, one tap to open the form; to
add one of something in sight, one tap on its +.

Turned down: a single strip saying "Estás en Inventario" that opens the places,
which gives the list 48 px more and costs a second tap every time; places
inside a running sentence, slow to hit; and icons, which would only repeat the
words. The tablet's rail went too, because a sentence wants the width.

## What it would cost

- The sentences move into `messages/*.json` as ICU plurals, one set per
  language. English needs its own order, not a translation of this one.
- Places need their article: "en la nevera". A place typed by the household
  falls back to "en «Garaje»" unless the form asks.
- `A11Y.md` lists what must carry over for it to stay accessible.
- Units are free text today. They would have to be a closed list, or keep a
  singular and a plural each.
- `ItemRow` gains a sentence layout, `Badge` gives way to the mark, and
  `globals.css` takes twelve colour tokens.

## Its honest weakness

It takes more room: four products and a half on the phone's first screen, where a
tight list shows seven. It is only as good as its grammar, in
every language it is translated to. Somebody who only compares figures will
still read one word more than they need.
