# Pista

**Una sola línea.** En cada pantalla, el lado pintado tiene lo que pide algo y
el lado claro lo que está en orden. Al resolver una cosa, cruza. Cuanto más
color hay, más queda por hacer: eso se ve antes de leer una palabra, y es lo
único que hay que aprender.

Viene del suelo de un polideportivo, donde la línea no adorna: decide. El
círculo central lleva la cuenta. Y como en un suelo que comparten varios
deportes, cada color de línea es un juego: el de la pelota es el tiempo (hay
que comerlo antes), el blanco es la cantidad (falta en casa). El color nunca
va solo, siempre lleva su signo y sus palabras. Ningún texto de la aplicación
habla de deporte: quien no vea la pista ve dos lados y un número.

## Ideas descartadas

El parte del tiempo, la tabla de mareas, el plano de metro, el panel de
aeropuerto, el punto de cruz, la clasificación con zona de descenso, las
banderas de señales, el quipu, el panel de herramientas con siluetas, el foco
de teatro, el turno de la carnicería y «solo lo que ha cambiado». Las primeras
son las que tiene cualquiera. El panel de siluetas era la mejor de las otras:
enseña el hueco, pero pide un dibujo por producto y una casa tiene cientos.

## Moverse por la aplicación

- **La línea está siempre a la vista.** En el móvil se queda abajo, sobre la
  barra, mientras se está en lo pendiente, y arriba cuando se ha pasado. Dice
  cuánto queda, cuánto hay en orden, y lleva allí. No tapa nada: ocupa su sitio.
- **Deshacer sale en la línea**, no flotando encima de la lista. No tiene
  reloj: está hasta el cambio siguiente o hasta que alguien lo quita.
- **Nada se mueve bajo el dedo.** La fila cambia al momento, pero no cruza
  hasta 1,1 segundos después del último toque, 3,5 si se está contando. Con el
  teclado no cruza hasta que se sale de ella.
- **Sin sitio, nada es fijo.** Con el teléfono tumbado o la letra muy grande,
  la barra y la línea se quedan en su lugar de la página.
- **Inicio es qué hacer; Inventario, dónde está cada cosa.** El primero tiene
  un botón por fila; el segundo, buscador, cuatro sitios y el marcador − +.
- **Cuatro destinos fijos en el móvil.** La cocina está en la cuenta; en
  tableta y escritorio tiene su sitio en la barra.
- **En la tableta** los dos juegos van uno al lado del otro. **En el
  escritorio la línea se pone de pie**, y el ancho pintado es la proporción
  que queda (entre un 36 y un 66 %, y desde un 50 % en el ticket,
  para que siempre se pueda leer).

## Suelos

Todos son suelos o paredes de verdad, y cada uno tiene su noche.

| Suelo | De dónde sale |
|---|---|
| Tierra batida | Arcilla, cal, pelota y el cielo de la tarde |
| Frontón | La pared verde y el cemento claro |
| Hockey de Londres | El campo azul y rosa de 2012, con pelota amarilla |
| Parqué | Zona pintada en granate sobre arce |
| Patio de colegio | Asfalto, amarillo y pared verde agua |

El texto cumple 7 a 1 en todos; `#sistema` mide las parejas en directo. Lo
que se revisó de accesibilidad, y cómo, está en `A11Y.md`.

## Letras

- **Archivo**, ancha y pesada en los títulos, normal en el resto: una familia y
  un archivo. Es la letra que se pintaría con rodillo.
- **Sofia Sans**, muy estrecha en los títulos: un dorsal. Caben más nombres.
- **Zilla Slab y Atkinson Hyperlegible Next**: la sudadera universitaria y la
  letra hecha para quien ve poco. La mejor para leer.

Todas OFL, con su licencia en `fonts/`. La combinación elegida es Tierra
batida con Archivo.

## Llevarlo a la aplicación

Los colores son ocho por tema. Lo que cuesta es el armazón: una pieza que
reparta cualquier lista en dos lados, con la línea pegajosa y la espera antes
de cruzar; y las tres pantallas de listas dentro de ella. El cruce usa View
Transitions, y donde no existe la fila aparece al otro lado sin moverse.
Archivo pesa 103 kB, las demás entre 25 y 40 cada una.

## Su debilidad

Una casa descuidada se ve casi entera de color, y eso puede cansar o parecer
un reproche: el sistema depende de que los mínimos estén bien puestos. Además
el lado pintado es oscuro también con el tema claro, así que bajo el sol
rinde menos que tinta sobre blanco. Y un producto a dos letras de otro no está
a su lado si uno falta y el otro no: para eso está el buscador.

Un detalle del prototipo: el ticket no trae cantidades aparte, así que se leen
del propio renglón («12U» son doce).
