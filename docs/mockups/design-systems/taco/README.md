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

| The leaf | Means |
|---|---|
| Solid crimson | It expired and is still here |
| Crimson ink | It expires today |
| Dark ink on its own paper | It expires within seven days; the weekday matters |
| Smaller, no paper, the year instead of the weekday | Later |
| "No caduca" | It has no day |
| "Sin fecha" | There is none left to have one |

The row always repeats it in words ("caducó hace 2 días"). A dotted line means
"this tears off here" and only appears where it does; staples mean "still bound".

## Movement

One thing moves: the leaf comes away by its corner, turns 4 degrees, drops 72px
and fades. It answers using up the last of something (in Inventario only the
leaf goes, because the row stays) and ticking an item in Compra.

| Token | Value | For |
|---|---|---|
| `--arranque` | 320 ms | The tear, the one authored moment |
| `--respuesta` | 150 ms | A button's ground under the pointer |
| `--curva` | `cubic-bezier(0.2, 0.7, 0.3, 1)` | Both: quick away, settling at the end, no bounce |

What falls is a copy over a page that has already changed, so the next tap never
waits for it. With `prefers-reduced-motion` nothing falls: the row or leaf is
gone at once, and the undo bar and the count say so. Nothing loops, and the
loading placeholder is still. `#sistema`, "Movimiento", has a block to tear.

## Palettes

Each in light and dark. Crimson means late or due today in all four, and
nothing else.

| Palette | Ground and ink | From |
|---|---|---|
| **Papel rosa** (as designed) | Rose, bottle green | The thin tinted paper of the brief |
| Tela azul de 1942 | Sky, navy | The blue cloth binding |
| Tela morada de 1952 | Lilac, violet | The purple cloth binding |
| Cubierta verde de 1963 | Pale green, petrol | The greenish stock and blue ink of that cover, seen in a photograph and interpreted |

The 1963 and 1957 covers are nearer to cream than to green; cream is refused by
the brief, so this one leans on the green it does have.

## Typefaces

The date face has ten glyphs and is used for days of the month only.

| Pairing | Voice | Weight |
|---|---|---|
| **Gravitas One, Libre Franklin** (as designed) | A true wide fat face, and the jobbing gothic a printer set beside one | 31 KB |
| Bowlby One, Atkinson Hyperlegible Next | Plain and contemporary; the text was drawn for low vision, hence its slashed zero | 36 KB |
| Corben Bold, Literata | Warm and bookish, the closest to the calendar's own small text | 43 KB |

Thirty-one faces were set side by side before choosing. Abril Fatface is
everybody's first answer and its thin strokes vanish at 28px; Gravitas is wider
and holds. All are OFL, licences in `fonts/`. The sample names in "Apariencia"
are set in themselves, so opening that menu does load the other two.

## The fixed problems

- **The button that covers content.** On a phone the actions live in a dock as
  wide as the screen, attached to the bar; content ends above it. Primary on
  the right always; on the left the second action, or the count or total. The
  undo bar opens above the dock, so it never hides the next tap.
- **Order.** Inventario opens by date, not by name, so what is late is first.
  The name is one tap away. Changing it back is one word (`orden` in `taco.js`).
- **Two views** swap in place under the title, equal halves, nothing moves.
- **Fine folds away.** An empty day is one small line; a recognised ticket line
  is two; "Correcto" is plain text and only trouble gets a box.
- **"Correcto" beside something expired** read as a contradiction. There the
  badge says "Caducado" and the stock answer stays silent.
- **Cards.** None. Rows, a real table on desktop, and leaves.

## Bringing it into the app

- `globals.css`: the thirteen colour tokens map onto the ones there, but `ok`,
  `warn` and `danger` tints collapse into ink, outline and crimson, and
  `scripts/check-contrast.ts` needs its pairs rewritten.
- `<ItemRow>` gains a leading slot for the leaf; `StockStatus` and
  `ExpiryStatus` keep their logic. One new component, `<DayLeaf>`.
- `primary-action.tsx` changes from a floating button to a dock.
- Inventario needs a sort by next expiry, which the server does not offer today.
- Radii go to zero across `src/components/ui/`.

## Its honest weakness

It is a system about dates. In a pantry of tins, or in Compra, where nothing
has one, most of the personality is gone and what remains is a clean pink list.
Each row is also tall: a phone shows three products and a bit, where a plain
list would show five. And rose is a strong opinion to live with every day.
