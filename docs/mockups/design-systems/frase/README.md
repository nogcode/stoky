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
  is last, in italics.
- **Two marks, and no other ornament.** Under what is missing, a line with
  gaps; under what cannot wait, a solid one. The words already say it.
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
- [Stabilo](https://www.stabilo.com/uk/products/highlighting) highlighters, for
  a band that covers the lower part of the word.

## Colour and type

Four pairs out of one fridge, the page one colour and the ink the other.
Violet is always "falta" and orange to red always "corre prisa".

| Palette | Page and ink | Why |
|---|---|---|
| Pistacho y berenjena | `#cfefae`, `#2b0830` | The system as designed; at night, the reverse |
| Limón y lombarda | `#fbee74`, `#22104f` | The loudest, for bright kitchens |
| Arándano y granada | `#cdd6ff`, `#45061f` | The cool, quiet one |
| Mandarina y acelga | `#ffc582`, `#04301f` | The warm one |

| Typeface | Why |
|---|---|
| Familjen Grotesk | A soft grotesque, narrow enough for a sentence on a phone, with an italic that sounds different |
| Radio Canada | Drawn for a public broadcaster: the plainest, and the one for tired eyes |
| Epunda Slab | A slab with some of the typed letter in it: the warm one |

All three come from Google Fonts under the OFL (`fonts/`), 140 KB together,
fetched only when used. I would choose **Pistacho y berenjena with Familjen
Grotesk**; Radio Canada if the house has older eyes.

## Moving about

The name of a product is underlined, finely, because it opens something.

One line of words, without icons. On a phone it is at the foot, under the
screen's two actions: 48 px of places and 106 in all. On a tablet and a desktop it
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
  `globals.css` takes nine colour tokens.

## Its honest weakness

It takes more room: five products on the phone's first screen, where a
tight list shows seven. It is only as good as its grammar, in
every language it is translated to. Somebody who only compares figures will
still read one word more than they need.
