# The design exploration: where it stands

Updated: 2027-01-02

The owner is choosing the base theme of the application, and with it how people
get about in it. **Nothing of this is in the application.** It is prototypes, on
branches of their own, for choosing, and one thing is chosen so far: how people
get about in Baraja, the theme that is ahead. This
document is for whoever picks it up: what was asked, what there is, what has
been ruled out and by whom, and what comes next.

What the application does today stays as `DECISIONS.md` and `DESIGN_AUDIT.md`
say until the owner chooses.

---

## In one minute

- **Seven themes** are in the running, out of sixteen drawn. **Baraja**, the
  Spanish deck of cards, is ahead: *"de momento mejor"*.
- **Baraja's navigation is chosen** (2027-01-02): «La baraja vuelta», which is
  Reparto with the colours and shapes of Baraja's first bar. It is the only
  Baraja left in the tester. Somebody who did not design it has reviewed its
  accessibility: twelve faults found and mended.
- Everything can be tried on one page, `probador.html`, on
  [`feat/design-gallery-2026-12-29`](https://github.com/nogcode/stoky/tree/feat/design-gallery-2026-12-29/docs/mockups/design-systems).

```bash
git switch feat/design-gallery-2026-12-29
# then open docs/mockups/design-systems/probador.html with a double click
```

---

## What the owner has asked for

These bind every proposal. The words are theirs.

| Requirement | In their words |
|---|---|
| Personality, without losing anything of today's | *"añadirle más personalidad y originalidad a la app, sin perder nada de su A11Y, legibilidad"* |
| WCAG AA whole, ready for AAA | *"tienen que pasar todo, sin negociarlo, WCAG AA y estar listos para pasar AAA; la A11Y NO es negociable"* |
| None of the generated look | *"evita todo el IA slop y los mismos colores, formas, componentes cards que usan todas las apps y webs creadas con IA"* |
| Phone first, with desktop and tablet | *"mobile first, con desktop y tablet"* |
| The tablet lying down counts as much | *"tablet tumbada es importante, en cocina es como más se usará"* (2027-01-01) |
| Light and dark, several palettes and typefaces, to combine | *"que se puedan elegir para poder probar y combinar"* |
| Navigation is free | *"no tiene por qué ser una barra, todo es libre, pero que siga el tema y mantenga a11y y sea intuitivo"* |
| The experts decide the how | *"no sesgues a los subagentes, no les pases ejemplos o ideas tuyas, deja que ellos como expertos lo gestionen"* |

The last one is about **how to brief**: a brief holds the owner's words, the
requirements above, and the facts needed to work (folders, scripts, what not to
touch). It holds no solution, example or limit that the owner did not give, and
neither does a brief to a judge.

---

## Branches

All of them are on GitHub. None is meant to be merged into `master` as it is,
and there is no pull request open for any.

| Branch | What it holds |
|---|---|
| `feat/design-gallery-2026-12-29` | **Start here.** Everything together: the seven themes, Baraja with its chosen navigation, the tester, and `A11Y.md`, which says what was found in each theme and what is left |
| `feat/design-lab-2026-12-29` | What they share: `BRIEF.md` (the brief, and the owner's verdicts in full under *Round two*), `probador.html`, the measuring scripts, the data |
| `feat/design-baraja-nav-2027-01-01` | The chosen navigation, in `baraja-nav/r3/`, and what it stands on, `baraja-nav/base/`. Cut from `feat/design-baraja-2026-12-29` |
| `feat/design-baraja-reparto-1-2027-01-02`, not chosen | Dorso, in `baraja-nav/r1/`, with the nineteen navigations and the judges' notes as they were. Kept as a backup |
| `feat/design-baraja-reparto-2-2027-01-02`, not chosen | La carta sacada, in `baraja-nav/r2/`, with the same nineteen and the same notes. Kept as a backup |
| `feat/design-baraja-reparto-3-2027-01-02` | Where the chosen one was drawn. Already in the navigation branch |
| `feat/design-<theme>-2026-12-29` | One theme each: `baraja`, `baldosa`, `pictos`, `recetario`, `silencio`, `eje`, `frase` |
| `feat/design-<theme>-2026-12-29`, ruled out | `ambar`, `blanca`, `bocado`, `campos`, `mercado`, `pista`, `pulgar`, `taco`, `ultramarinos`. Kept as a backup. Their folders are gone from the gallery |

A change is made on the branch that owns it and then merged into the gallery.
All paths below are inside `docs/mockups/design-systems/` on the gallery branch.

---

## The themes

Each folder has a `README.md` (the idea, its sources, what it would cost to
bring into the application, its weakness) and an `A11Y.md` (its accessibility
review).

| Theme | The idea | The owner's verdict |
|---|---|---|
| **Baraja** | Each place of the house is a card of the Spanish deck, known by its ink, by the cuts in its printed line and by its drawing | *"de momento mejor"* |
| Pictos | A symbol is recognised before its word is read | *"bueno"*; corners, contrast and palettes redone at their request |
| Recetario | A well-set index: name, leader dots, amount, one red | *"pasable, al menos para la funcionalidad de recetas"* |
| Eje | A line down the middle is the minimum; what lacks hangs on one side and what is spare on the other | *"original al menos, pero algo le falta"*; redone since |
| Baldosa | One tile, one unit: what is missing is an empty place | *"idea original, pero las baldosas son raras"*; redone with plain tiles and drawings |
| Frase | The house told in sentences | *"la idea es buena"*; palettes and typefaces replaced at their request |
| Silencio | One paper, one ink, one size of text, marks where something matters | *"bonito por su simplicidad"*; at their request, sizes made even, and since 2027-01-02 every name in bold and a hairline between products |

The owner has not given a verdict on Pictos, Eje, Baldosa and Frase since they
were redrawn on 2027-01-01. Nobody but their own designers has gone through
those four or Silencio by hand since. Both scripts find nothing.

**Ruled out:** the nine branches above. From `bocado` the owner saved only its
palette, Plátano, and its typeface, Signika.

---

## Getting about in Baraja

Baraja has ten places and one inside another, and holds with twenty
(`?veinte=1`).

### The chosen one: «La baraja vuelta»

`baraja-nav/r3/`. Three piles, closed: press one and it deals its cards, choose
one and only that is in front of you. The bar is the deck seen from its back,
navy with its lattice, and the open pile is a white card joined to the page. On
a phone the bar is at the bottom; on a tablet upright it makes an L with the
header; on a tablet lying down and on a desktop both share one band at the top.

How it was arrived at, in the owner's words:

- *"Me quedo con Reparto para Baraja, pero con los colores y formas de la barra
  de navegación inicial, pero la funcionalidad de la nueva. Muéstrame 3
  iteraciones de subagentes distintos [...] y elijo una finalista"*
  (2027-01-02). Three designers made a version each without seeing the others.
- *"Nos quedamos con Reparto 3, La baraja vuelta; quita el resto de opciones de
  Baraja"* (2027-01-02).

| Version | What set it apart | What it did worse |
|---|---|---|
| `r1` Dorso | The edges of each pile peek out from behind the phone's bar | On a tablet lying down and a desktop the piles look like tabs |
| `r2` La carta sacada | On a tablet lying down every card fits in one column, its name on one line | Searching there costs one more tap; on a desktop the bar stands at the side |
| **`r3` La baraja vuelta** | On a big screen it is the closest to the first bar | A closed pile looks like an ordinary tab; what cannot wait stands out less, for the header shares its navy; at 1024×768 the last urgent row is cut |

The three cost the same taps as Reparto in the ten tasks. No judge has used
them.

`baraja-nav/r3/A11Y.md` is the accessibility review of the chosen one
(2027-01-02), criterion by criterion, in every palette and typeface: 4 faults at
A, 5 at AA and 3 at AAA, all mended, though the scripts had passed it. Two gaps
at AAA are left for people and for the application: reading level, and undoing
more than the last thing. Everyday screens look the same as before it.

`baraja/` holds the palettes and typefaces the chosen one reads, and the
theme's first version, with its specimen sheet; the tester no longer offers it.

### How the first nineteen were made

1. One agent made a common ground, `baraja-nav/base/`: look, data and pieces,
   without showing any navigation.
2. Six fresh agents made three ideas each, without seeing each other or what
   existed: two on Fable 5.2, two on Opus 5.6, two on Sonnet 5.6.
3. `medir.sh` measured the eighteen alike: ten tasks by finger and by keyboard,
   ten sizes, axe up to AAA.
4. Two judges (Fable 5.2 and Opus 5.6) used them, not knowing who had made
   which, and scored over 140. They agreed on four alone, and on a fifth after
   reading each other. The sixth, Las jugadas, was settled by adding both
   scores.
5. The authors mended what the judges found, and a judge used each one again.
6. The seventh, Reparto, came after from the owner's idea, made by the author
   of Tres montones and seen by one judge.

### The seven that were compared

They are in the two backup branches, in `baraja-nav/`. Points are judge 1 / judge 2 at first, and then the one judge that used it
again. The second figure is before the last round of mending.

| Folder | Name | How one gets about | Points | Best | Worst |
|---|---|---|---|---|---|
| `d1` | La ronda | Three moments, always in place: at home, in the shop, back from it. Each with its quick actions | 103 / 115, then 117 | Understood at once, few taps | It is a mode; its foot takes a quarter of the phone |
| `b3` | Cada cosa en su sitio | The application is the house: a column of cards, each opens where it is | 107 / 110, then 120 | The most of the deck; nothing changes order | Two phone screens when closed; at 200% text, noting something takes you away from what you were looking at |
| `f1` | Dicho y hecho | Five verbs as a hand of cards: use, put away, note, buy, find | 111 / 102, then 117 | The least to learn | Still a bar; a place is two taps away |
| `a1` | Por su nombre | Write a letter and the card of the thing turns up with its actions | 101 / 106, then 108 | Twenty places change nothing | One has to write; the card covers half the phone |
| `e3` | Las jugadas | Asks what you are going to do and deals only that | 104 / 93, then 99 | A front page that explains itself | Changing task is two taps on a phone |
| `d2` | Tres montones | Three piles; take several things and say once what happened | 91 / 101, then 106 | A whole dinner noted at once | Two controls in every row |
| `d4` | **Reparto** | The same three piles, closed: press one and it deals its cards, choose one and only that is in front of you | 112 (judge 1 only) | One sees only what was chosen; the deal never makes one wait | 19 taps for the ten tasks, the most of all; the pile has to be guessed |

### What the owner has said of Reparto

- The idea: *"que sea 3 montones, pero que al pulsar uno se abran con una
  animación de repartir o abrir una baraja, más cartas para elegir lugar u
  otras opciones"*, *"para dividir lo que Tres montones mostraba a la vez"*.
- **The selected card is the only one that stands in from the rest.** Done. A
  place inside another is still right under it, with its ink, and a screen
  reader hears which place it is in.
- **The tablet lying down.** Done on 2027-01-01 by its designer: letters to be
  read from a metre, and what is about to go off in sight without scrolling from
  1180px wide.

### Left out

They stay as they reached the judges, unmended, in the two backup branches, and
open from `baraja-nav/index.html` there.

| Folder | Name | The idea | Points |
|---|---|---|---|
| `f2` | De fuera adentro | In, place by place; the way out is always below | 108 / 100 |
| `a2` | El verbo manda | Use, put away, buy, find | 99 / 99 |
| `c1` | De palabra | Telling does not move you, asking takes you | 104 / 91 |
| `f3` | Dilo | One line that finds and notes | 106 / 87 |
| `b2` | Coger y dejar | Empty hands go; full hands leave | 88 / 94 |
| `c3` | La cascada | Each card shows its edge with its answer | 82 / 91 |
| `e1` | La mano, con jugadas | Take the things and say what you did | 88 / 84 |
| `e2` | El abanico | Five cards, one edge of each in sight | 84 / 88 |
| `d3` | El abecedario | Touch the letter and there it is | 76 / 92 |
| `a3` | En la mano | What you touch goes with you, with its actions | 70 / 96 |
| `b1` | La frase | Change a word and you change place | 73 / 91 |
| `c2` | La mano | First the thing, then what happened | 83 / 79 |

The reasons are in `baraja-nav/jueces/1/` and `jueces/2/`, in the same branches.

---

## Still to be decided, by the owner

1. Which themes go on. Baraja is ahead, not chosen.
2. Its palette and its typeface.
3. Whether the families of places convince them: the freezer shares its ink with
   the bathroom and the laundry, and the fridge with the medicine cabinet. Asked
   and not answered yet.
4. Two things the review of `r3` leaves to them. The name of a product opens it
   and nothing shows it can be pressed. And the Nevera card says 5 while its page
   says 7 products, for only the page counts the drawer inside it.
5. Whether whoever uses the application can choose between several themes, each
   with its structure and its pieces, or only the palette and the typeface of
   one. They asked how feasible it is on 2027-01-01 and have not decided.
   **What they have said:** colour matters as much as the rest, and the
   application will not carry every palette and typeface of every theme. Both
   lists are to be cut down.

---

## Carrying on

**Changing a prototype.** The measuring scripts need Docker, `bun install` in
the checkout, and the browser image that `scripts/e2e-in-image.sh` builds.

```bash
# a theme: every screen, size, palette and typeface; then what axe leaves out
bash docs/mockups/design-systems/review.sh baraja
bash docs/mockups/design-systems/review.sh baraja --a11y
# a navigation: the ten tasks, the ten sizes, axe (--rapido while working)
bash docs/mockups/design-systems/baraja-nav/medir.sh r3
```

Only two reviews run at a time on one machine; the rest wait. Sixteen agents at
once ran a 32 GB laptop out of memory.

**What a clean measure does not say.** The judges found faults in proposals the
script passed: results nobody announced, a button that changed under the finger,
a lost focus, rows one over another. So whoever draws does not approve: somebody
else uses it before the owner sees it. `baraja-nav/LEEME.md` explains the tasks
and the `idea.md` of each folder says what it does worse.

**From here:**

1. Once the owner settles theme, palette and typeface, that exact combination
   reviewed again, whole and by somebody who did not design it: keyboard, 200%
   text, 320px, tablet lying down, desktop, light and dark. This was promised to
   them.
2. Try it with a real screen reader (`SCREEN_READER_PASS.md`) and with people
   before saying it conforms.
3. Write the decision in `DECISIONS.md`: it would replace NAVIGATION and touch
   SCREENS. Only then plan how it enters the application. The colours go through
   `src/app/globals.css` and the pairs of `scripts/check-contrast.ts`.
4. Close this document the way `DESIGN_PROPOSALS.md` closed the previous
   exercise, and delete the prototypes.

---

## What nobody has checked

- No real screen reader, no real phone or tablet in a test, nobody from outside.
  The owner has opened them on their own phone. Passing axe is not conforming
  to WCAG.
- Chromium only.
- The repository's `lint`, `typecheck`, `check:format`, `check:links` and
  `check:unused` pass on the gallery (2027-01-02). Its unit, integration, build
  and browser suites were not run there: the branch changes no application code.
