# Eje

## La idea

Lo que importa no es cuánto hay, sino a qué distancia está de ser bastante.
Una línea vertical baja por la pantalla, a un tercio del ancho, y es el mínimo:
lo que falta crece a su izquierda y lo que sobra, a su derecha. No hay más
gráfico que la propia lista; nombres y cifras cuelgan de la línea, y el estado
está siempre escrito en la mitad que la barra deja libre.

## La escala

- **Cada producto se mide con su mínimo**, así que 6 L de leche y 24 huevos
  caben en el mismo eje. Un tercio de la pantalla es un mínimo. Por eso la
  línea no está en el centro: a la izquierda solo cabe que falte todo.
- **Cero** es una barra que toca el borde izquierdo. **Justo el mínimo** es un
  bloque sobre la línea. **Sin mínimo**, la línea se vuelve discontinua.
- **Saturación**: por encima de tres veces el mínimo la barra se corta en dos
  tajos. La cifra real está al lado.
- **Caducidad** usa el mismo eje: la línea es hoy y un tercio es una semana.
  **Precio** también: la línea es la media y un tercio son 15 céntimos.

## De dónde sale

- [Isotype y la Viena de Neurath y Arntz](https://nightingaledvs.com/exploring-isotype-charts-our-private-lives-lessons-of-isotype-part-2/):
  el eje central que hace visible la diferencia, y en 1936 girado a vertical
  para que las filas se lean en horizontal.
- [Playfair, 1786](https://en.wikipedia.org/wiki/William_Playfair): la balanza
  comercial, dibujar la diferencia y no los dos totales.
- [Bullet graph, de Stephen Few](https://en.wikipedia.org/wiki/Bullet_graph):
  la meta como una raya fina y oscura.
- [Barras divergentes, según Datawrapper](https://www.datawrapper.de/blog/divergingbars):
  solo se comparan bien las que comparten línea base. Aquí todas la comparten.
- [Constantes en Apple Watch](https://support.apple.com/120142): medir contra lo
  habitual de cada cual, no contra una cifra absoluta.

## Paletas

Falta y sobra se distinguen por el lado, por la palabra y también en gris: una
es siempre bastante más clara que la otra.

| Paleta | De dónde viene |
|---|---|
| **Hielo** | La del sistema: hielo pálido, frambuesa y cobalto |
| **Naranja y morado (PuOr)** | Esquema divergente de ColorBrewer, de Cynthia Brewer |
| **Ocre y verdeazul (BrBG)** | Otro divergente de ColorBrewer |
| **Rojo y negro, Viena** | Las tintas planas de los gráficos de Viena |

Las de ColorBrewer parten de sus extremos y están ajustadas para llegar a AAA.
Las razones medidas de la paleta puesta están en `#sistema`.

## Tipografías

El eje de anchura trabaja: ancha para títulos y cifras, normal para nombres,
estrecha para lo que acompaña.

| Tipografía | Por qué |
|---|---|
| **Anybody** (57 KB) | De 50 a 150 de ancho, cifras de marcador y texto claro |
| **Anek Latin** (104 KB) | La tranquila: humanista, abierta, la más fácil de leer |
| **Science Gothic y Encode Sans** (141 KB) | La de época: nace de Bank Gothic, y Encode Sans lleva el texto |

Yo elegiría **Hielo con Anybody**. Para una casa con vista cansada, Hielo con
Anek Latin.

## Moverse por la aplicación

La línea sigue hasta el pie y parte en dos una única tira de 72 px: a su
izquierda, la acción de la pantalla; a su derecha, los sitios. En la tableta es
la misma tira con Cocina; en el escritorio,
desde 1200 px, sube arriba y la línea nace de ella. Una tableta tumbada sigue
siendo tableta.

La tira está fija mientras deje leer. Con la ventana baja (un teléfono
tumbado, un portátil al 400 %) o con la letra muy grande sube a la cabeza de la
página y se va con ella. Los anchos se cuentan en letras y no en píxeles: un
teléfono con el texto al 200 % pasa a una sola columna, y la línea, que ya no
puede correr por detrás de las palabras, es una marca que cruza cada barra
siempre en el mismo sitio.

- De Inventario a Compra, **un toque**. La acción principal, **un toque**, a
  cualquier altura de la lista. Cocina en el teléfono, dos, por la cuenta.
- Descartado: un botón flotante sobre la línea (tapa filas), un gesto lateral
  (hay que adivinarlo) y un menú (un toque más, todos los días).
- La acción queda a la izquierda: para el pulgar derecho está algo más lejos
  que los sitios, que se usan más.

Con la libertad del segundo encargo cambiaron tres cosas:

- **No hay vistas Productos y Precios.** Tocar un nombre abre su ficha, con
  marca, categoría y precio.
- **Quitar está a la izquierda de la fila y añadir a la derecha**, hacia donde
  se mueve la barra. «Apuntar consumo» deja de ocupar sitio en Inventario.
- **Las filas de Compra y del ticket enseñan cómo quedará la casa**: al marcar
  la leche, su barra cruza la línea.

«Cómo se lee la línea» está al final de todas las pantallas, en el mismo sitio:
la idea dicha con palabras. El aviso con «Deshacer» no se va solo.

## Movimiento

La barra cruza la línea en 380 ms: se vacía un lado y se llena el otro, y se
puede interrumpir. Al ordenar o cambiar de medida las filas se deslizan con la
misma curva. Con movimiento reducido el cambio es inmediato y la cifra se marca
casi un segundo.

## Lo que costaría llevarlo a la aplicación

- `ItemRow` ganaría una variante con eje: es el grueso, porque título, cifra y
  acciones cambian de sitio. La barra son unas veinte líneas de CSS.
- `globals.css`: `falta` y `sobra`, cada una para dibujar y para escribir.
- La navegación y `PrimaryAction` pasarían a ser una sola pieza.
- Productos y Precios tendrían que caber en la ficha, o conservar su ruta.

Lo que se comprobó de accesibilidad, y lo que no se puede perder al llevarlo,
está en `A11Y.md`.

## Su debilidad

Sin mínimos no hay dibujo: una casa que no los ponga verá una lista correcta y
una línea discontinua. El tercio izquierdo es estrecho en el teléfono, y a
320 px las unidades largas van muy justas. Y una barra larga a la derecha
puede leerse como un logro cuando a veces es comida de más.

El detector de `impeccable` avisa de un degradado de rayas: es la línea
discontinua de lo que no tiene mínimo, y significa eso.
