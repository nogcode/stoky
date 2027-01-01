# Eje

## La idea

Lo que importa no es cuánto hay, sino a qué distancia está de ser bastante.
Una línea baja por el centro de la pantalla y es el mínimo. A su izquierda
cuelga lo que falta; a su derecha, lo que sobra, **pieza a pieza**: cuatro
botellas huecas son los cuatro litros que no están. Las palabras ocupan el lado
que las piezas dejan libre. No hay más gráfico que la propia lista, y la lista
entera es la balanza de la casa.

## Qué le faltaba

El dueño dijo que era original pero que algo le faltaba. En una frase: **se veía
la falta, pero no la casa**: ni cuánto falta, ni de qué, ni lo que sí hay.

Se dibujaron tres respuestas con Inicio e Inventario en el teléfono:

1. **El estante.** Un sitio para cada unidad del mínimo, lleno o vacío. Se
   cuenta, pero lo que hay pesa más que lo que falta y la línea queda cortada.
2. **La balanza.** La de ahora.
3. **El horizonte.** La línea tumbada, con la casa en columnas encima y debajo.
   Se ve de un vistazo, pero el gráfico va por un lado y la lista por otro.

Se eligió la segunda: es la única donde la lista sigue siendo el gráfico, los
dos lados se usan y la línea no se rompe.

## Las piezas

- **Una pieza es una unidad**: un litro, una lata, un huevo, un día de
  caducidad, un céntimo de precio. Su dibujo dice cómo se vende.
- **Hueca es que no está; llena, que está de más.** No depende del color.
- **Un punto sobre la línea** es lo justo. **La línea a trozos**, sin mínimo.
- **De seis en seis**, como los huevos. Con más de doce se dibujan cinco y tres
  puntos. Lo que va al peso se corta por donde llega.
- Al lado hay siempre una frase: «Hay 2, faltan 4 litros».

## De dónde sale

- [Isotype, de Neurath y Arntz](https://nightingaledvs.com/exploring-isotype-charts-our-private-lives-lessons-of-isotype-part-2/):
  más cantidad son más signos, no signos más grandes, a los dos lados de un eje.
- [Playfair, 1786](https://en.wikipedia.org/wiki/William_Playfair): la balanza
  comercial, dibujar la diferencia y no los dos totales.
- [Constantes en Apple Watch](https://support.apple.com/120142): medir contra lo
  habitual de cada cual, no contra una cifra absoluta.

## Paletas

Fondos tranquilos y tres tintas, cada una con un trabajo: lo que falta, lo que
sobra, y todo lo demás (palabras, línea y acción).

| Paleta | De dónde viene |
|---|---|
| **Hielo** | La del sistema: azul muy pálido, marino, frambuesa y cobalto |
| **Naranja y morado (PuOr)** | Esquema divergente de ColorBrewer, de Cynthia Brewer |
| **Ocre y verdeazul (BrBG)** | Otro divergente de ColorBrewer |
| **Rojo y negro, Viena** | Las tintas planas de los gráficos de Viena, sobre blanco |

Las de ColorBrewer están ajustadas para llegar a AAA. Las razones medidas de la
paleta puesta están en `#sistema`.

## Tipografías

La letra no compite con el dibujo: dos pesos, y el fuerte es para cómo se llama
cada cosa.

| Tipografía | Por qué |
|---|---|
| **Merriweather Sans** (38 KB) | Humanista, abierta y firme en pequeño: la voz cálida |
| **Anek Latin** (104 KB) | Más estrecha: va algo mayor y caben los nombres largos |
| **Encode Sans** (45 KB) | Clara y neutra |

Yo elegiría **Hielo con Merriweather Sans**.

## Moverse por la aplicación

Una sola tira. La línea baja hasta ella y donde cae está la acción de la
pantalla; los sitios, a los lados. En el escritorio, desde 1200 px, la tira sube
y la línea nace de la acción.

- **Inicio es la casa entera**: seis cosas que faltan frente a seis que sobran,
  lo justo debajo y después lo que caduca. En el escritorio, los dos ejes juntos.
- De un sitio a otro, **un toque**. La acción principal, **un toque**, a
  cualquier altura. Cocina en el teléfono, dos, por la cuenta.
- **Cambiar cuánto hay en el teléfono cuesta dos toques**, y antes uno: la fila
  se abre y enseña menos y más, a cada lado de la línea. A cambio se ve la casa
  y no treinta y dos botones. En tableta y escritorio están siempre a la vista.
- Desde Inicio, tocar una cosa abre su ficha, con precios y el paso al
  inventario.
- En Compra, al marcar algo se ve cómo quedará la casa: los huecos se llenan.

La tira está fija mientras deje leer: con la ventana baja o la letra muy grande
sube a la cabeza de la página y se va con ella. Los anchos se cuentan en letras
y no en píxeles: un teléfono con el texto al 200 % pasa a una sola columna, y
la línea es una marca entre los dos lados, siempre en el mismo sitio.

## Movimiento

Lo que llega sale de la línea, pieza a pieza, en 300 ms. Al ordenar, las filas
se deslizan. Con movimiento reducido el cambio es inmediato y la frase se marca
casi un segundo.

## Lo que costaría llevarlo a la aplicación

- `ItemRow` ganaría una variante con eje: es el grueso, porque las palabras
  cambian de lado. Dibujar las piezas son unas quince líneas.
- Un dibujo por unidad de venta. «Unidad» no dice la forma: aquí el huevo y el
  vaso de yogur están puestos a mano; en la aplicación haría falta un campo, o
  se vería un cuadrado.
- La navegación y `PrimaryAction` pasarían a ser una sola pieza.
- Productos y Precios tendrían que caber en la ficha, o conservar su ruta.

Lo que se comprobó de accesibilidad, y lo que no se puede perder al llevarlo,
está en `A11Y.md`.

## Su debilidad

Sin mínimos no hay dibujo: una casa que no los ponga verá una lista correcta y
una línea a trozos. Contar piezas no dice la gravedad: que falte el único
detergente ocupa menos que cuatro litros de leche; lo dicen el orden y «No
queda». Y los nombres cambian de lado, así que buscar por nombre de un vistazo
es algo más lento que en una lista con un solo margen.
