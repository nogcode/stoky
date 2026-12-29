# Silencio

What is fine needs no words: the house speaks only about what it lacks. **The
size of a name is how much it is needed**, in four steps and no more, and
nothing else on the page raises its voice. When nothing is missing the screen
is nearly blank, and that is the reward.

## The four steps

| Step       | Why                                                   | Phone, tablet, desktop |
| ---------- | ----------------------------------------------------- | ---------------------- |
| Sin stock  | There is none                                         | 72, 112, 92 px         |
| Queda poco | Below its minimum                                     | 46, 68, 58 px          |
| Caduca     | Seven days or less, or on the list for another reason | 30, 40, 36 px          |
| Correcto   | Fine, and every other word on the page                | 19, 20, 20 px          |

The same product has the same size in Casa, Buscar and Compra; Cocina uses the
same four, enlarged to be read from a metre. In a receipt, a line still to be
decided is large and a settled one is small. The state is always in words too.

When something is bought or used, its name changes size and its neighbours make
room: 360 ms, `cubic-bezier(0.16, 1, 0.3, 1)`, transforms only. The amount and
the words answer every tap at once, but the size waits 450 ms after the last
one, or the + would leave from under the finger. The page also scrolls to hold
the button still where there is room to.

## What was taken away, and how one moves about

- **Inicio and Inventario are one place, "Casa".** Both answered "what is
  there, and what is missing". The rest of the inventory is under "Lo demás
  está bien", and `#inicio` leads here.
- **"Buscar" is the whole house from A to Z** with brand, minimum, expiry and
  best price written out, and a field. `#inventario` leads here. It replaces
  the order menu, the Existencias/Productos and Listas/Precios switches, and
  the product page.
- **"Apuntar consumo" is the −**, already beside every product.
- **The foot of the phone is one line, 68px**: Casa, Compra, Tickets and the
  screen's one action, always at the right. It only fits because there are
  three places. Buscar and Cuenta are at the top; Cocina is inside Cuenta. On
  a tablet and a desktop the same line is at the top with all of them in it.

Taps: Casa to Compra, 1. The main action, 1. Any product, 1 and typing. From
Compra to a price, 1 and typing. Cocina from a phone, 2.

Turned down: a bar of four places with a button over it (116px, a product
less in sight); one "Ir a…" button that opened the places as large words (it
was built: 68px as well, but two taps for what is done daily, and it said
nothing until opened); a tablet rail (150px taken from the names).

An edge means it can be pressed or written in; a thick edge is the main action
or the one chosen; a broken edge cannot be pressed yet; an underlined word is
a lesser action. Bold says where you are and what heads a group. There are
four icons, because everything else is said sooner with a word. The notice is
itself the button that undoes, and it waits until it is closed.

Nothing stays put in a window with no height to spare: when the line would take
more than a sixth of it (a phone on its side, a laptop at 400%, very large
letters), it opens the page and scrolls away with it. [`A11Y.md`](A11Y.md) has
the accessibility review.

## Sources

- Eugen Gomringer, "silencio", _Konstellationen_, 1953: the word fourteen times
  around a gap, and the gap is the poem
  ([Montfort](https://nickm.com/post/2019/07/gomringers-silencio-an-unlikely-sonnet/feed/index.html)).
  Hence the 72px between what is missing and what is there.
- Hansjörg Mayer, _futura_, 1965 to 1968: 26 folded sheets in one typeface
  ([Grolier Club](https://grolierclub.omeka.net/exhibits/show/after-words/experimental-typography--lette)).
  Hence one family, and Jost as the second.
- The [57 inch rule](https://www.apartmenttherapy.com/how-to-hang-artwork-properly-57-inches-from-the-floor-6174):
  galleries hang on a constant line. Hence one left edge for everything.
- Tag clouds, the interface that already used size as meaning: they get the
  large words noticed, but a particular one is found faster in a plain
  alphabetical list
  ([overview](https://en.wikipedia.org/wiki/Tag_cloud)). Hence one column, and
  Buscar in alphabetical order.

## Palettes: one paper, one ink

| Palette          | Day                            | Night                          | Where it comes from                                                                                                                                  |
| ---------------- | ------------------------------ | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Constelación** | `#000000` on `#ffffff`, 21:1   | `#ececec` on `#000000`, 17.7:1 | The black on white of concrete poetry. Black is black, not a tinted near-black                                                                       |
| Etiqueta roja    | `#a3000f` on `#ffffff`, 8.1:1  | `#ffffff` on `#5e0009`, 14.1:1 | Décio Pignatari's "beba coca cola", 1957, in the label's [red and white](https://blogs.getty.edu/iris/?p=36434); at night, the label's own way round |
| Multicopista     | `#4a1590` on `#f3eefc`, 10.2:1 | `#d8c6ff` on `#1c0a38`, 11.6:1 | The aniline purple of the [spirit duplicator](https://en.wikipedia.org/wiki/Spirit_duplicator), the one ink of school handouts                       |
| Forsitia         | `#1d1a00` on `#ffe14a`, 13.4:1 | The same two, reversed         | Mary Ellen Solt's "Forsythia", [1965](https://monoskop.org/Solt). The yellow is the flower's: how the original was printed was not confirmed         |

There is no colour for a state, so no palette can change what one means.

## Typefaces

- **Ysabeau** (Office cut, 39 KB): Garamond's letters
  [with the serifs taken off](https://fonts.google.com/specimen/Ysabeau/about),
  which is this system's idea done to a typeface. Its author warns that it is
  not made for small sizes, so nothing here goes under 18px, or 17 in
  the foot of a 320px phone. Its Q ties itself
  to the u with a long tail, charming once and noise in a list: switched off.
- Jost (27 KB): the Futura of the concrete poets. Narrower, plainer, colder.
- Newsreader (132 KB): a serif with optical sizes up to 72, so the large name
  and the small text are different drawings. The warmest and the heaviest.

All OFL, licences in `fonts/`. Only the chosen one is downloaded: the
`*-nombre.woff2` files hold just the letters of each name for the picker.
**The combination to choose is Constelación with Ysabeau.**

## What it would cost

Tokens and a typeface: little. `ItemRow` would take a step instead of a density
and lose its tint and badge. The real work is the navigation: merging Inicio
with Inventario and moving Productos and Precios into Buscar undoes parts of
NAVIGATION and SCREENS in `docs/DECISIONS.md`. The sizes could be tried first
without it.

## Its honest weakness

It takes room. A phone shows about three needs at once, so a house that lacks
fifteen things becomes a long scroll of shouting, and what expires is under
it; the line at the top ("y 5 por gastar pronto") says so, but one has to go
down. It also depends on minimums being set: with none, everything is small
except what has run out. And whoever wants an application to look furnished
will find it empty.
