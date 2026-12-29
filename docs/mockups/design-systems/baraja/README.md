# Baraja

Cada cosa de la casa tiene su sitio, y cada sitio es un palo de la baraja
española. El sistema se ordena por lugar: Despensa, Nevera, Congelador y
Trastero tienen símbolo, tinta y pinta propios. La casa se aprende una vez y
luego se lee por el canto.

## La seña: la pinta

En la baraja española la línea del marco se corta por arriba y por abajo:
ninguna vez en oros, una en copas, dos en espadas y tres en bastos. Quien
tiene las cartas en abanico reconoce el palo sin ver la cara.

| Lugar | Palo | Pinta | Símbolo |
|---|---|---|---|
| Despensa | oros | línea entera | la galleta María, donde iba la moneda |
| Nevera | copas | 1 corte | la jarra |
| Congelador | espadas | 2 cortes | seis hojas de hielo |
| Trastero | bastos | 3 cortes | la escoba |

Aparece en el marco de cada lugar, en el selector (un abanico de cuatro cantos)
y junto al nombre del lugar en cada fila. Siempre con el nombre escrito. Los
lugares van en el orden del código, 0, 1, 2 y 3, para que se aprenda solo. El
icono de la aplicación son las cuatro pintas, una debajo de otra.

**El color solo dice el lugar.** Los cuatro palos ya usan amarillo, rojo, azul
y verde, que son también los colores habituales de aviso, error y correcto. Por
eso el estado se dice con palabras y con relleno: recuadro lleno si no puede
esperar ("Caducó hace 2 días", "Sin stock"), recuadro vacío si conviene mirarlo
y texto normal si está bien.

## Movimiento

Una carta se desliza: 180 ms, `cubic-bezier(0.2, 0.8, 0.2, 1)`, sin rebote. Lo
hacen la del abanico al elegirla, la fila que pasa al carro, la pestaña y la
cantidad, que llega del lado hacia el que cambia. El momento propio es de la
pinta: al saltar a un lugar la línea aparece entera y se corta en 360 ms. Nada
se mueve solo ni se repite. Con movimiento reducido el cambio es inmediato y la
cantidad que cambió queda marcada.

## Fuentes consultadas

- [Spanish-suited playing cards](https://en.wikipedia.org/wiki/Spanish-suited_playing_cards):
  el código de los cortes, su aparición hacia mediados del XVII y el dicho "le
  conocí por la pinta".
- [Fotografía de una baraja de Fournier](https://commons.wikimedia.org/wiki/File:Spanish_deck_Fournier.jpg):
  el canto de la carta es redondo, pero la línea impresa va recta por dentro;
  los cortes son anchos; el rótulo de Vitoria es una egipcia. De ahí salen el
  marco y la segunda tipografía. No se ha copiado ninguna figura.
- [El universo del naipe en un palacio alavés](https://www.noticiasdenavarra.com/viajes/2026/05/17/xilografia-tarot-universo-naipes-palacio-alaves-11078965.html),
  leído solo en el extracto del buscador: la baraja de 1870 en cromolitografía,
  una piedra por color en pasadas sucesivas. De ahí las tintas planas y la línea
  aparte.
- [New Spanish Playing Cards](https://www.booooooom.com/submissions/new-spanish-playing-cards/):
  un rediseño actual que reduce los palos a módulos. Aquí se evitó ese camino,
  porque el símbolo tiene que decir "nevera" y no "copa".

No se encontró ninguna interfaz que use la pinta como código.

## Paletas

Cada una en claro y en oscuro. Las proporciones de contraste se miden en vivo
en `#sistema`.

| Paleta | De dónde viene | Fondo y dorso, en claro |
|---|---|---|
| **Vitoria** | La carta blanca y el dorso azul de Prusia. En oscuro, el azul de noche del dorso | `#ffffff`, `#0c3257` |
| **Dorso rojo** | La baraja gemela de la caja, la que se distingue por el dorso. Los botones y estados van en negro para que el rojo no parezca un aviso | `#ffffff`, `#8a1626` |
| **Piedra litográfica** | La piedra gris y la tinta grasa negra con que se dibuja la línea, antes del color | `#e3e7e6`, `#1d2123` |
| **Anilina** | Los tintes sintéticos violetas del XIX, contemporáneos de la baraja litografiada | `#f6f1fb`, `#4a2069` |

Las tres últimas son interpretaciones del oficio, no ediciones documentadas.

## Tipografías

Todas OFL, servidas desde `fonts/` con su licencia.

| Tipografía | Por qué | Peso |
|---|---|---|
| **Commissioner** | Una sola familia con eje de remate: los títulos abren el final de los trazos, como cortados a mano, y el resto va liso. Da carácter sin una serif grabada | 57 KB |
| **Besley y Libre Franklin** | La voz de época: una egipcia como la del rótulo de Vitoria y una grotesca | 66 KB |
| **Alegreya Sans** | La más cálida, de trazo caligráfico. Va un paso más grande porque su altura de x es menor | 72 KB |

Se eligen en "Apariencia", en el menú de la cuenta y en `#sistema`. La
combinación recomendada es la primera de cada lista.

## Cómo se resuelve lo que estaba fijado

- **El botón que tapaba contenido.** En el móvil la acción principal va en un
  muelle opaco, de lado a lado, encima de la barra. Ninguna fila queda detrás de
  un botón flotante y la página termina por encima. Muelle y barra suman 130 px. En tablet y escritorio va
  arriba a la derecha, siempre en el mismo sitio.
- **Dos vistas.** Son dos pestañas pegadas al título. La activa es del color de
  la página y se une a ella; ninguna cambia de sitio ni de tamaño.
- **Navegación.** El destino activo es la carta que sale del mazo: el mismo
  gesto en la barra del móvil, la columna de la tablet y la barra de escritorio.
- **Nada de cartas.** El marco es de un lugar y dentro hay filas lisas, o una
  tabla de verdad desde 700 px. Inicio, Compra, Ticket y Cocina no llevan marcos.
- **Lo que pide acción ocupa sitio.** En el ticket, las líneas pendientes van
  primero y abiertas. En el carro, cada producto dice en qué lugar se guarda.
- **Deshacer** en cada cambio de cantidad, compra y ticket.

## Qué costaría llevarlo a la aplicación

- Sustituir los tokens de `globals.css`, añadir los cuatro de lugar y sus pares
  en `check-contrast.ts`.
- Un componente nuevo para la pinta y el nombre del lugar, y agrupar el
  inventario por ubicación, que hoy es una lista paginada.
- `Badge` pasaría de tonos a relleno, que cambia el significado de `ok`, `warn`
  y `danger` en toda la aplicación.
- **Decidir qué pasa con las ubicaciones propias.** Un hogar puede crear las que
  quiera y el código solo tiene cuatro palos. Haría falta que cada ubicación
  eligiera palo, y que de la quinta en adelante lo compartieran o fueran sin él.
- Decidir también un producto repartido entre dos lugares: saldría en los dos.

## Su debilidad

La urgencia grita menos que en otras aplicaciones: "Caducó hace 2 días" no es
rojo. Se apoya en que el recuadro lleno sea lo más oscuro de la página, y quien
espere un semáforo tardará unos días en fiarse. Además, la pinta es un atajo
para quien usa la casa a diario; el primer día manda el nombre escrito. Y con
más de cuatro lugares el código se queda corto.
