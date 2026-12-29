# Ultramarinos

**Cada cosa en su fiel.** El tendero sabe lo que necesita cada casa: cada producto
tiene una cantidad justa, y la tienda dice sin alboroto cuáles se han ido de ella.
La aguja de la balanza es la única rareza; alrededor, todo es una aplicación normal.

Open `index.html` by double click. Everything it draws comes from `../fixture.js`.

## The needle

| Amount | Needle | Word |
|---|---|---|
| Zero | On its left stop, 60° over, red | No queda nada |
| Short of the minimum | Left, by the fraction that is missing: a quarter short is a quarter of the way | Queda poco |
| At the minimum | Upright, under the fixed index | Correcto |
| Above it | Right, by the fraction to spare, thinner and in quiet ink | Correcto |
| Twice the minimum or more | On its right stop; from there the amount speaks | Correcto |
| No minimum | No needle: with nothing on the other side there is nothing to weigh | (by expiry) |

Its place is **between − and +**: less leans it one way, more the other. It is hidden from screen
readers, because the amount, the minimum and the word are always beside it. It
travels to its new value in 380 ms, easing out, with no bounce; everything else
changes in 160 ms, and with reduced motion the change is immediate.

An expired or urgent product says *Caducado* or *Usar ya*, never *Correcto*: a
right amount is no comfort if it went off two days ago.

How it does for people who hear it, do not tell red from green, or use a keyboard or
large letters is in [`A11Y.md`](A11Y.md).

## What was decided about moving around

- **Phone: one counter, 64px.** Three places (Inicio, Compra, Inventario) and one
  gold key, always at the right thumb. It says *Añadir*, and *Escanear* in Compra.
- **Tablet and desktop: the places are painted on the fascia**, with Cocina among
  them, and the open one is cut out of the lacquer. A rail took 104px from the
  kitchen screen to say four words, so it went.
- **Reviewing a ticket is a task, not a place.** On the phone its action takes the
  counter's place, with the way back at the top.
- **No view switches.** Productos and Precios live in the product's own sheet:
  tap a name for its minimum, brand, place and best price.
- **Drawers.** On the phone each category shows what is short or about to go off,
  and closes over the rest, whose names and needles stay on its front. On larger
  screens the wall of drawers shows every needle of the house and filters.

Turned down: the bar of four with a bar of actions over it (the first build,
116px: it cost the list most of a row), and a shop with no fixed foot at all
(cleaner, but the way to Compra would be out of the thumb's reach).

Taps: a place, one. Use or add one unit from Inventario, one. Añadir existencias or
Apuntar consumo, two and the form (one before). A ticket, two from anywhere, or one
from the note in Inicio while there is something to review. Cocina on the phone, two.

## Palettes

Each in light and dark; the state colours keep their meaning in all four.

- **Laca granate**, the first: marble grey, garnet lacquer, old gold as a flat fill.
- **Papel de azúcar**: the blue of the paper sugar was wrapped in, navy and white.
- **Verde carruaje**: the green of painted woodwork, with the same gold.
- **Vidrio negro**: white ground, black glass and silver, the shop of the thirties.

The dark theme is the shop with the shutters down: the shell almost black and the
lettering lit. The colours are drawn, not sampled. I found no source that documents
the garnet, the green or the sugar paper in Spanish shops, and for opal glass only a
patent, so read the names as where each idea comes from, not as history.

## Typefaces

All OFL, self-hosted, Latin subset, loaded only when chosen.

- **Inria Serif and Cabin** (50 KB), the first: wedge serifs that keep their cut in
  flat gold, over a humanist sans of open figures.
- **Hanken Grotesk** (35 KB): the plain contemporary one.
- **Amarante and Rosario** (58 KB): the 1900 one, with the most character.

My choice: Laca granate with Inria Serif and Cabin; for a quieter house, Vidrio
negro with Hanken Grotesk.

## Sources

- [RAE, *fiel*](https://dle.rae.es/fiel): the needle that stands upright when the weights are equal, and *en fiel*.
- [Rotulación castiza en Madrid](https://vivirediciones.es/madrid/la-rotulacion-castiza-y-artesanal-en-madrid-planta-cara-a-la-ciudad-estandarizada/): before the war, shop signs were engraved glass, gold leaf and enamel.
- [Ultramarinos, Eating Asturias](https://eatingasturias.com/wiki/Ultramarinos): what they sold and where the name comes from.
- [Patent ES 0121659, 1931](https://consultas2.oepm.es/pdf/ES/0000/000/00/12/16/ES-0121659_A1.pdf): decorated opal glass, Barcelona.
- [Apple HIG, gauges](https://developer.apple.com/design/human-interface-guidelines/gauges.md): the usual gauge fills from one end. I found no inventory interface with a balance needle.

## What it would cost to bring into the app

- Tokens: about twenty per theme map onto `globals.css`, with new rows in
  `check-contrast.ts`; two font families.
- `ItemRow`, `QuantityStepper` and `StockStatus` change; one new component, the needle.
- Navigation is the expensive part: Tickets stops being a place and the two view
  switches go, which reopens `docs/DECISIONS.md` NAVIGATION and touches every route.
- *Usar ya* and *Caducado* become stock states, today a separate thing.

## Its honest weakness

- The needle is worth what the minimums are worth. In a house that sets none,
  this is a sober list with a handsome shopfront.
- It measures proportion, not urgency: one bottle of two leans more than three tins of four.
- Leaning right means *de sobra*, which nobody has to act on, and still has to be learned.
- Rows on the phone are tall, about 95px: five to a screen in Inventario.
- Garnet and gold is a serious look. Somebody wanting a cheerful kitchen will find it formal.
