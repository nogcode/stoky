# Ámbar

You should be able to see through to how much is left. Every product is a dish
of pressed glass seen from the side: its minimum is a ring half way up, and the
amount is a level that rises and falls. The amount is always written beside it;
the level is there so that nobody has to read it.

Open `index.html`. `#sistema` is the sheet; "Apariencia" is there and behind
the account button.

## What the level says

| Amount | What is drawn |
|---|---|
| None | An empty glass, the cloth showing through, and the ring still there |
| Under the minimum | A level that does not reach the ring |
| The minimum | The level covers the ring, which deepens: two layers of glass |
| Twice the minimum or more | Full to the rim, and nothing drawn beyond it |
| No minimum set | A plate. There is nothing to measure against, so no level is claimed |
| Expires in seven days or less | The foot of the glass is fluted, the only fluting there is |

The two glasses are too alike for the level to be told by its colour, so the
wall tells it: solid as far up as the level, thin above, with a notch at the
ring. That ink passes 3:1 on everything it touches.

Green glass is what is kept cold, the palette's own glass is everything else.
Both are said in words too. The ring splits the text: what a thing is above it,
how much there is below, so a level under the minimum never crosses a name.

A pour takes 400 ms. The side it comes from arrives at 260 ms, so the surface
leans and then lies flat. The rest changes in 150 ms or not at all.

## Moving about

**One tray, 76px high, at the foot of the phone**: the four places in words
and, at the thumb's end, the one key of the screen (Añadir, Escanear). From
Inventario to Compra is one tap; the primary action is one tap, at any scroll
position. Cocina and Configuración are two, through the account.

Turned down: a bar of buttons over a bar of places (132px, half a row of the
list, for the same taps), and a single button that opens the places (no taller
than this, and every move costs a second tap). On the tablet the tray stays at
the foot, because a rail takes width from the two shelves. On the desktop it is
the top bar, because height is what is scarce there.

Four decisions follow from the philosophy:

- The inventory is ordered **from empty to full**. Scrolling down it, the level
  rises.
- In a window with no height (a phone on its side, a desktop at 400%) the tray
  opens the page and scrolls away with it.
- With room, it is a **cabinet**: a shelf for each place. The fridge and the
  freezer stand on the left of the tablet, all green; the desktop shows the
  sixteen products without scrolling.
- Ticking something in the shop **pours it into the glass at home**. The row
  stays where it is until somebody asks for the marked ones to be moved.

"Apuntar consumo" is on Inicio only: in the inventory each row's − does it.

## Colour

Buttons are ink, never honey: honey is what is in the glasses. That is what
keeps brown and orange from being a coffee shop. No blur, sheen, glow or
shadow. Text crosses the edge of the fill, so ink was measured on the empty
ground, on one layer and on two, for both glasses, in the eight combinations:
the lowest is over 7.1:1. The sheet measures again, live.

| Palette | Where it comes from |
|---|---|
| Ámbar | The amber that was the favourite in Spanish homes |
| Verde | Its green sister, the other colour everybody had |
| Azul marino | The "Marine" of the Picardie tumbler |
| Ahumado | The smoked French ware of the seventies |

## Type

| Typeface | Voice | Weight on the wire |
|---|---|---|
| M PLUS Rounded 1c | Period: the rounded gothic of seventies packaging, adult | 67 KB |
| Golos Text | Plain and contemporary | 38 KB |
| Solway | Characterful: a soft slab, like letters moulded under a tumbler | 86 KB |

All three are OFL, licences in `fonts/`. The names in the chooser use subsets
of 1 to 4 KB, so seeing a name does not download its face.

**The combination to choose:** Ámbar, M PLUS Rounded 1c, dark in the kitchen
and following the device elsewhere. For somebody who finds the yellow too much,
Ahumado with Golos Text.

## Sources

- Glass coloured in the mass since 1927, so that depth is thickness and not
  paint, which is why two layers deepen here:
  [Duralex, the brand](https://www.duralex.com/en/pages/la-marque-duralex%C2%AE)
- Amber, green and clear, and amber the favourite:
  [Directo al Paladar](https://www.directoalpaladar.com/actualidad-1/quiebra-duralex-auge-caida-vajilla-irrompible-que-revoluciono-nuestras-cocinas)
- The fluted Picardie of 1954:
  [Wikipedia](https://en.wikipedia.org/wiki/Duralex_Picardie_tumbler)
- Smoked glass tumblers of the seventies:
  [Vereco, 1stDibs](https://www.1stdibs.com/es/muebles/art%C3%ADculos-de-cocina-cer%C3%A1mica-plata-y-vidrio/vidrio/vereco-francia-juego-de-seis-vasos-de-vidrio-art%C3%ADstico-ahumado-1970s/id-f_40056462)
- A level that text crosses, and why the words carry the value:
  [Spectrum, meter](https://spectrum.adobe.com/page/meter)

They were read as search extracts, not page by page. No scan of a period
catalogue was found, so the colours are drawn, not sampled.

## What it would cost

`ItemRow` becomes the vessel and takes `stock` and `minimum`; the badge, button,
field and view switch only change their tokens and radii. The tokens need two
glasses of three colours each, and `scripts/check-contrast.ts` rows for ink on
all of them. The primary action moves from its own bar into the navigation. The
level is one element with a `clip-path` and two registered properties; a browser
without `@property` shows it in place, without the pour.

`A11Y.md` says how it was reviewed and what has to come across with it.

## Its honest weakness

- It is a system about minimums. A house that sets none gets a list of plates.
- A row is 105px high, so a phone shows five products at a time, not eight.
- Ordered from empty to full, what expired but has no minimum is at the end.
  Inicio and Cocina put it first, and "Por caducidad" is one choice away.
- The day theme is loud on purpose, and is the first thing somebody will reject.
- `impeccable detect` notes the repeated stripes. They are the fluting, and they
  mean "expires within a week".
