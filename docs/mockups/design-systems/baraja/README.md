# Baraja

Cada cosa de la casa tiene su sitio, y cada sitio es una carta de la baraja
española. El sistema se ordena por lugar: el palo da la tinta y los cortes de la
línea, y el dibujo dice qué lugar es. La casa se aprende una vez y luego se lee
por el canto.

## La seña: la pinta

En la baraja española la línea del marco se corta por arriba y por abajo:
ninguna vez en oros, una en copas, dos en espadas y tres en bastos. Quien
tiene las cartas en abanico reconoce el palo sin ver la cara.

| Palo | Pinta | Qué guarda | Lugares, con su dibujo |
|---|---|---|---|
| Oros | línea entera | comida que aguanta | Despensa (la galleta María, donde iba la moneda), Armario de la cocina, Bodega |
| Copas | 1 corte | lo delicado | Nevera (la jarra), Botiquín |
| Espadas | 2 cortes | hielo y agua | Congelador (seis hojas de hielo), Baño, Lavadero |
| Bastos | 3 cortes | trastos y fuera | Trastero (la escoba), Garaje, Terraza |
| Comodín | línea picada | cualquier otro | dos iniciales: "Casa del pueblo" es CP |
| Carta en blanco | sin línea | lo que no tiene sitio | un recuadro discontinuo |

Siempre con el nombre escrito. El icono de la aplicación son las cuatro pintas,
una debajo de otra.

### Cómo crece

**Un lugar era un palo y ahora es una carta.** Diez cortes no se cuentan de un
vistazo y diez tintas no se distinguen, y menos sin color. Cuatro familias sí.

- **Sigue siendo verdad** que Despensa, Nevera, Congelador y Trastero son 0, 1, 2
  y 3, con la tinta y el dibujo de siempre. Son la primera carta de su palo.
- **Cambia lo que dice el canto.** Antes decía el lugar y ahora dice la familia:
  quedan dos o tres candidatos y el dibujo decide. En gris, los once se
  distinguen por dibujo y nombre.
- **Un lugar inventado recibe su carta del nombre**, sin que nadie la dibuje.
  "Terraza de arriba" es una maceta de bastos; "Nevera del garaje" es una
  nevera, porque las cosas mandan sobre las habitaciones. Si el nombre no dice
  nada conocido, es un comodín con sus iniciales, y con una letra más si otro ya
  las tiene: CP y CPe. La casa puede pasarlo a otro palo. Se prueba en `#sistema`.
- **Un lugar dentro de otro es de esa carta**: mismo palo y mismo dibujo. Se
  nombra de fuera adentro, "Nevera, cajón de la verdura", y en Inventario es un
  apartado dentro del marco de la nevera, con la línea más fina.
- **"Sin ubicación" es una carta en blanco** y va la última, con "Elegir lugar"
  en cada producto.

Los lugares, sus cartas y los productos que Baraja añade a la casa de prueba
están en `js/lugares.js`. `../fixture.js` no se toca.

**El color solo dice el lugar.** Los cuatro palos ya usan amarillo, rojo, azul
y verde, que son también los colores habituales de aviso, error y correcto. Por
eso el estado se dice con palabras y con relleno: recuadro lleno si no puede
esperar ("Caducó hace 2 días", "Sin stock"), recuadro vacío si conviene mirarlo
y texto normal si está bien. Lo que caduca hoy o ya ha caducado va más allá:
en Inicio y en Cocina la fila entera se da la vuelta y enseña el dorso.

## Movimiento

Una carta se desliza: 180 ms, `cubic-bezier(0.2, 0.8, 0.2, 1)`, sin rebote. Lo
hacen la del abanico al elegirla, las filas que pasan al carro, la pestaña y la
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

## Moverse por la aplicación

**En el móvil, el abanico va en la mano.** Abajo hay una sola fila de 62 px: los
cuatro destinos con su nombre y, a la derecha, lo único que se viene a hacer en
esa pantalla ("Añadir stock", "Escanear"). En Inventario se apoya encima
un abanico con tres lugares y "Otros 8", metido por detrás de la fila, al alcance del
pulgar: 134 px en total. Nada tapa contenido, porque la página acaba encima de
lo que la fila mida de verdad.

Los tres lugares del abanico los elige la casa y no cambian solos. "Otros 8" abre
todos, en dos columnas, con su canto y cuántos productos tienen. Con cuatro
lugares o menos caben todos y el botón desaparece. En escritorio están siempre
los once en una columna, que se desplaza sola si no cabe.

En una ventana baja (un teléfono tumbado, o un portátil ampliado al 400 %) nada
se queda fijo: la fila abre la página y se va con ella.

A 320 px, o con la letra al doble, el abanico deja de ir fijo y se queda encima
de la lista: el pie se queda en 62 px, y en 160 px con la letra al doble.

**En tablet y escritorio la idea es la misma**: destinos, acción y cuenta viven
en el dorso, que no se va al bajar. En la tablet es una columna y en escritorio
una barra. El destino activo es la carta que sale del mazo.

| Desde Inventario | Toques |
|---|---|
| Ir a Compra | 1 |
| Añadir stock | 1 |
| Saltar a un lugar del abanico | 1 |
| Saltar a cualquier otro | 2 |

Se descartó:

- La primera versión: un muelle de botones encima de la barra y el abanico fijo
  arriba. Entre los tres ocupaban 208 px y dejaban ver media fila menos.
- El botón flotante, porque tapa filas, y el menú escondido, porque hay que
  saber que está.
- Usar los lugares como navegación principal: Compra y Tickets no son un
  sitio de la casa.

## La composición

- **Inicio tiene dos partes.** Lo que caduca se resuelve en el sitio, así que va
  en el marco de su lugar, el más urgente primero y dos marcos como mucho. Lo que
  falta se resuelve en la tienda, así que es una sola lista y cada fila dice su
  lugar. Los lugares sin nada que mirar se quedan en una frase. Cada fila lleva
  su acción.
- **Cocina sigue por tiempo** (Usar ya, Esta semana, Se está acabando): delante
  de la nevera la pregunta es qué comer primero. Por eso solo saca comida: ni
  medicinas ni detergente.
- **El marco es de un lugar** y dentro hay filas lisas, o una tabla de verdad
  desde 700 px. Compra, Ticket y Cocina no llevan marcos.
- En el ticket, lo pendiente va primero y abierto. En el carro, cada producto
  dice en qué lugar se guarda, y en el ticket, cada línea leída. Un producto nuevo
  pregunta dónde va.
- **La ficha del producto** se abre desde Productos y es donde se cambia de lugar.
- Lo que se marca en la compra se queda en su sitio, tachado, hasta que se pide
  "Pasar lo marcado al carro" o se vuelve a abrir la pantalla: así la lista no se
  mueve bajo el dedo.
- Cada cambio de cantidad, compra y ticket se puede deshacer, y el aviso que lo
  ofrece no se va solo.

La revisión de accesibilidad, con sus pruebas, está en [`A11Y.md`](A11Y.md).

## Qué costaría llevarlo a la aplicación

- Sustituir los tokens de `globals.css`, añadir los cuatro de lugar y sus pares
  en `check-contrast.ts`.
- Un componente nuevo para la pinta y el nombre del lugar, y agrupar el
  inventario por ubicación, que hoy es una lista paginada.
- `Badge` pasaría de tonos a relleno, que cambia el significado de `ok`, `warn`
  y `danger` en toda la aplicación.
- **Dos campos opcionales en `StorageLocation`**: el palo que la casa haya
  elegido y si va en el abanico. Lo demás sale del nombre y de `parentId`.
- El diccionario de nombres en cada idioma: hoy está solo en español.
- Decidir también un producto repartido entre dos lugares: saldría en los dos.

## Su debilidad

Por el canto ya no se sabe el lugar, solo la familia: Nevera y Botiquín tienen la
misma línea roja con un corte. Las familias son nuestras y alguna se puede
discutir, porque "hielo y agua" junta el congelador con el baño. Una casa con
muchos nombres propios tendría muchos comodines, que solo se distinguen por las
iniciales y el nombre. El primer día manda el nombre escrito. Y quien espere un
semáforo tendrá que aprender que aquí el rojo es la nevera: por eso lo urgente se
da la vuelta en vez de cambiar de color.
