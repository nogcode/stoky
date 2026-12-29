# Taco

An inventory is a matter of time, so every dated thing in the house carries its
leaf from the tear-off calendar: the month over the numeral, the weekday under
it, in the ink of what it asks of you. What is late is still on the block
because nobody has torn it off, and what does not expire says so and steps back.
Using something up, or ticking it off, is tearing the leaf.

Open `index.html`. The three choices are in the account menu under "Apariencia"
and at the top of `#sistema`.

## What was looked at

- The [Taco Calendario del Corazón de Jesús](https://gcloyola.com/tacocalendario/),
  printed since 1886 and still sold
  ([a century of its publisher](https://es.catholic.net/op/articulos/56030/la-editorial-mensajero-cumple-100-aos.html)).
  Its photographs settled the anatomy: month above, numeral, weekday below, in
  expanded heavy cuts, everything else in small quiet text. Sun, moon and saint
  are its content, not ours, and stayed out.
- [The bound volumes of 1935 to 1963](https://gcloyola.com/wp-content/uploads/2024/07/taco-calendario-corazon-jesus-2.jpeg)
  in the publisher's own photograph: three of the palettes start there.
- [How a block is made](https://second.wiki/wiki/abreic39fkalender): a sheet a
  day, glued or stapled at one edge, in Germany by 1882.
- [The fat face](https://en.wikipedia.org/wiki/Fat_face), the first type made
  only to be seen from far away.
- Interfaces that already use it, such as
  [Hibi](https://apps.apple.com/app/id6762520622) and
  [PaperCal](https://apps.apple.com/us/app/papercal/id1543127868): they imitate
  the object, one page at a time. Here no page is imitated; the leaf is a cell
  in a list, and there are sixteen of them.

## The signature, and what it tells you

| The leaf                                           | Means                                             |
| -------------------------------------------------- | ------------------------------------------------- |
| Solid crimson                                      | It expired and is still here                      |
| Crimson ink                                        | It expires today                                  |
| Dark ink on its own paper                          | It expires within seven days; the weekday matters |
| Smaller, no paper, the year instead of the weekday | Later                                             |
| "No caduca"                                        | It has no day                                     |
| "Sin fecha"                                        | There is none left to have one                    |

The row always repeats it in words ("caducó hace 2 días"), and a screen reader
hears the date as it is said, "domingo 27 de diciembre", not in the order a
calendar prints it. A dotted line means
"this tears off here" and only appears where it does; staples mean "still bound".

## Movement

One thing moves: the leaf comes away by its corner, turns 4 degrees, drops 72px
and fades. It answers using up the last of something (in Inventario only the
leaf goes, because the row stays) and ticking an item in Compra.

| Token         | Value                            | For                                              |
| ------------- | -------------------------------- | ------------------------------------------------ |
| `--arranque`  | 320 ms                           | The tear, the one authored moment                |
| `--respuesta` | 150 ms                           | A button's ground under the pointer              |
| `--curva`     | `cubic-bezier(0.2, 0.7, 0.3, 1)` | Both: quick away, settling at the end, no bounce |

What falls is a copy over a page that has already changed, so the next tap never
waits for it. With `prefers-reduced-motion` nothing falls: the row or leaf is
gone at once, and the undo bar and the count say so. That bar waits to be closed
or replaced: it never leaves on a timer. Nothing loops, and the
loading placeholder is still. `#sistema`, "Movimiento", has a block to tear.

## Palettes

Each in light and dark. Crimson means late or due today in all four, and
nothing else.

| Palette                      | Ground and ink     | From                                                                                |
| ---------------------------- | ------------------ | ----------------------------------------------------------------------------------- |
| **Papel rosa** (as designed) | Rose, bottle green | The thin tinted paper of the brief                                                  |
| Tela azul de 1942            | Sky, navy          | The blue cloth binding                                                              |
| Tela morada de 1952          | Lilac, violet      | The purple cloth binding                                                            |
| Cubierta verde de 1963       | Pale green, petrol | The greenish stock and blue ink of that cover, seen in a photograph and interpreted |

The 1963 and 1957 covers are nearer to cream than to green; cream is refused by
the brief, so this one leans on the green it does have.

## Typefaces

The date face has ten glyphs and is used for days of the month only.

| Pairing                                        | Voice                                                                             | Weight |
| ---------------------------------------------- | --------------------------------------------------------------------------------- | ------ |
| **Gravitas One, Libre Franklin** (as designed) | A true wide fat face, and the jobbing gothic a printer set beside one             | 31 KB  |
| Bowlby One, Atkinson Hyperlegible Next         | Plain and contemporary; the text was drawn for low vision, hence its slashed zero | 36 KB  |
| Corben Bold, Literata                          | Warm and bookish, the closest to the calendar's own small text                    | 43 KB  |

Thirty-one faces were set side by side before choosing. Abril Fatface is
everybody's first answer and its thin strokes vanish at 28px; Gravitas is wider
and holds. All are OFL, licences in `fonts/`. The sample names in "Apariencia"
are set in themselves, so opening that menu does load the other two.

## Getting about

One strip, **the spine**, holds the four daily places and the one action of the
screen: 72px along the bottom of a phone, the rail on a tablet, the top bar on a
desktop. The place you are in is a lighter tile with a line on its edge; the
action is the only light block. It is always the last thing on the strip, it is
there however far the list has gone, and nothing lies under it. In a window too
short (a phone on its side) or with text too large to spare it, the spine lies
under the date instead and scrolls away. The undo bar opens above it. Cocina keeps the places and shows the day where the action
would be, because there every row has its own button.

| From Inventario, at any scroll position | Taps |
| --------------------------------------- | ---- |
| To Compra                               | 1    |
| To "Añadir existencias"                 | 1    |
| To change something due this week        | 1    |
| To change something due later (phone)   | 2    |

Turned down:

- **A dock of actions over a tab bar**, which is what this had. 140px of a phone
  stayed fixed, and on a tablet and a desktop the action scrolled away. The
  spine gives one more row to the list.
- **A floating button.** It covers the row under it.
- **A menu behind a button.** Every place costs two taps and none is in sight.

What it costs: the second action ("Apuntar consumo") goes to the head of the
page and scrolls with it, and with large text on a phone the places and the
action are a scroll away, at the top.

Every breakpoint counts room in letters (container queries in `rem`), so text at
twice its size gets the layout of a window half as wide.

## Compra is a pad

Nothing in a shopping list has a day, so it takes the other half of the object:
the block itself. What is missing hangs from the binding, a strip each, dotted
where it tears, and ticking one tears it off. What has run out comes first. The
one date that matters there is said in words: milk at home that expires in five
days changes how much to take.

## The fixed problems

- **Order.** Inventario opens by date, not by name, so what is late is first.
  The name is one tap away. Changing it back is one word (`orden` in `taco.js`).
- **Two views** swap in place under the title, equal halves, nothing moves. A
  tick says which is on, since dark against light says only that they differ.
- **Fine folds away.** On a phone, what expires after this week is one line that
  opens on its stepper, so what matters keeps the room; an empty day is one
  small line; a recognised ticket line
  is two; "Correcto" is plain text and only trouble gets a box.
- **"Correcto" beside something expired** read as a contradiction. There the
  badge says "Caducado" and the stock answer stays silent.
- **Abbreviations.** None: "6 litros" and "0,85 € el litro", because "L" is heard
  as a letter. "Sin stock" is "No queda", beside "Queda poco".
- **Cards.** None. Rows, a real table on desktop, and leaves.

## Bringing it into the app

- `globals.css`: the thirteen colour tokens map onto the ones there, but `ok`,
  `warn` and `danger` tints collapse into ink, outline and crimson, and
  `scripts/check-contrast.ts` needs its pairs rewritten.
- `<ItemRow>` gains a leading slot for the leaf; `StockStatus` and
  `ExpiryStatus` keep their logic. One new component, `<DayLeaf>`.
- `primary-action.tsx` and the compact bar become one component, the spine, and
  each page tells it its action.
- Inventario needs a sort by next expiry, which the server does not offer today.
- Radii go to zero across `src/components/ui/`.

What was reviewed for accessibility, and what must carry over, is in `A11Y.md`.

## Its honest weakness

Its force comes from dates, and a pantry of tins has few. There, and in Precios,
it is a quiet pink list; the pad gives Compra a body, not a leaf. Folding the
later things buys room on a phone with a second tap to change them. And rose is
a strong opinion to live with every day.
