# Blanca

A good appliance is not noticed until it is needed, and then there is no doubt
about what to press. So a screen is the front of one appliance: a few moulded
panels that meet at a seam, in white, greys and words. **The only colour is on
the key**, which is the screen's main action and is always in the same place.

Open `index.html`. `opciones.js` declares the palettes and typefaces,
`tokens.css` holds every colour and family, `blanca.css` the layout,
`pantallas.js` the screens, `sistema.js` the specimen sheet.

## What the colour tells you

- **One colour, one meaning.** It is never a state, a link, a selection, a
  brand or a chart series. Even the app icon goes without it.
- **The key is out when there is nothing to press.** On a receipt with lines
  still to review it is a blank outline that says "Faltan 2", and goes there if
  pressed. It takes its colour when the last line is settled.
- **It follows the job.** "Escanear" in the shop becomes "Subir un ticket" once
  everything is in the trolley, because that is what comes next.
- **States are told by words and by position.** What asks for something is on
  the raised white panel, in black. What is fine is on the grey one below,
  closed, with its names in sight. A product that recovers says "Correcto" where
  it is, and goes down the next time the list is drawn. It never moves on a
  timer, so a slow second tap finds the same product.

## Moving around

The control panel is one element that holds the places, the key and nothing
else: a strip at the foot on a phone, the left-hand column on a tablet, the top
edge on a desktop. It is part of the appliance, so nothing floats over content.

On a phone the places and the key share **one row, 92px in all**. Any place is
one tap away; Cocina and the settings are two, through the account button. Below
380px wide, or with large text, the key takes a row of its own. On a phone on its
side, or a page at 400%, the panel is a strip on top that scrolls away.

Turned down:

- *A key alone at the foot, with the places in a menu.* The purest reading of
  the philosophy, and it costs a second tap on every move, one-handed.
- *A row of buttons over a bar of places.* About 45px more, half a product.
- *Panels as places, opened like doors on one long page.* Finding a product
  meant scrolling past the other jobs.

The stepper on each line already records use, so Inventario has no second
button. "Apuntar consumo" is on Inicio, and it is the key in Cocina.

On a desktop the left-hand door does work of its own: filter by place, what is
in the trolley, or the receipt's photo beside its lines.

## Palettes

| Palette | Where it comes from | Key |
|---|---|---|
| **Línea blanca** | Enamel, and the *bombona de butano* beside it. Dark: a glass hob | Butane orange |
| Verde agua, 1955 | The pastel appliances sold that year, "turquoise green" among them | Cherry red |
| Cristal negro | The glass front of an oven: title and controls black, lists white | Yellow, from the equals key of Braun's ET 66 |
| Acero | Stainless steel | Green, from Braun's rule for power buttons |

The hexes are mine, drawn after those objects and not sampled from them. The
measured ratios are on `#sistema`, read from the page in whichever palette and
theme is on.

## Typefaces

- **Golos Text**: closed, even letters and sturdy figures; it reads like the
  lettering on a machine, with no manner of its own.
- **Jost**: the geometric voice of the twenties that appliance badges kept
  using. Its lowercase is small, so it is set a step larger.
- **Rubik**: slightly rounded corners, like the panels; the warm one.

All OFL, 27 to 38 KB each, downloaded only when chosen. "Apariencia" sets each
name in itself from a subset of about 1 KB.

I would choose **Línea blanca with Golos Text**. For more character,
Cristal negro with the same face.

## Movement

The key goes down 2px and returns in 160ms, and the panel answers at once: the
figure drops into place and the line changes ground. Drawers, the view switch
and lines that change place slide in 240 to 340ms, slowing to a stop. Nothing
moves by itself. With reduced motion the line changes ground and stays put.

## Sources

- [Rams Foundation](https://rams-foundation.org/?p=7213) and
  [Braun, colour choices](https://www.braun-audio.com/en-ES/stories/design/braun-colour-choices/):
  achromatic bodies, colour assigned by function, green for power, and one
  yellow key on a calculator for the one that gives the answer.
- [Historia del butano en imágenes](https://www.libertaddigital.com/fotos/historia-butano-en-imagenes-cultura-1005865/):
  *color butano*, repainted at the bottle works; other countries had it blue.
- [Cooper Hewitt, mixing food and matching colors](https://www.cooperhewitt.org/2019/04/04/mixing-food-and-matching-colors/)
  and [Click Americana](https://clickamericana.com/topics/home-garden/transform-kitchen-wall-mounted-refrigerator-1956):
  the 1955 colours and their names.
- [A refrigerator door patent](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/12410968):
  the seam between two doors is a designed dimension, 4 to 10 mm.

These were read through search extracts, except the butane one, which I opened.
I found no source for the Spanish manufacturers' own design work, so nothing
here claims to come from it.

## Bringing it into the app

- `globals.css`: new values, a seam, a raised surface and a separate set for
  the control panel. `ok`, `warn` and `danger` would go, and `Badge` with them
  in most places. That is the expensive decision, because it is a rule today.
- `PrimaryAction` moves inside the navigation, which has to learn each screen's
  action. `ViewSwitch`, `Button` and `Disclosure` need only a new skin.
- `ItemRow` would change its grammar: state as a line of words, not a badge.
- Inventario needs grouping on the server, by "asks for something" or not.

## Its weakness

With no colour for state, something expired does not shout. It is first, in
bold and on the raised panel, but somebody who scans by colour will miss the
red. And the calm depends on discipline: the day a second thing is given the
key's colour, the system stops meaning anything.

In the prototype, "Escanear" has no camera and finds no code, the receipt's
photo is drawn from what was read, and adding a receipt does not change stock.
