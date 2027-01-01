# Baraja: how to get about, proposals

Every folder `<letra><número>/` is one way of getting about the application and
of doing the quick things, touchable, with the same look and the same house.
`base/` is that look and that house (`base/LEEME.md`). `medir.sh` is the same
ruler for all of them:

    bash docs/mockups/design-systems/baraja-nav/medir.sh a1 a2 a3 [--rapido]

Each folder has `index.html` (with its own `.css` and `.js`), `idea.md`, one page
at most, in Spanish, and `tareas.json`:

```json
{
  "nombre": "El nombre de la idea",
  "alQueso": ["steps from the start to the sheet of the cheese"],
  "a": ["step", "step"], "b": [], "…": [], "j": []
}
```

A step is a Playwright selector to press (the first visible one counts), or
`type:lec` to write, or `key:Enter`. Opening the application is not a step.
Every task starts from the start, just opened; `g` and `h` start at the cheese.

| | Task | Done when |
|---|---|---|
| a | You have just used a litre of milk | `BARAJA.estado()` has less milk |
| b | In the shop you pick up the coffee | the coffee is ticked |
| c | What has to be eaten now | `data-fin="comer"`, around spinach and chicken, is in sight |
| d | You come home with a receipt | `data-fin="ticket"`, the photograph or file of the receipt, is in sight |
| e | Where the detergent is and how much is left | `data-fin="detergente"` is in sight |
| f | Change to dark | the theme is dark |
| g | Note "pilas" while you look at the cheese | they are in the list, and `data-fin="queso"` is still in sight |
| h | From the cheese to the shopping list | `data-fin="compra"` is in sight |
| i | You bring milk and put it away, without a receipt | there is more milk |
| j | What there is in the bathroom | `data-fin="bano"` is in sight |
