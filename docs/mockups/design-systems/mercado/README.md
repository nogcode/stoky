# Mercado

En un puesto de fruta español, el precio lo dice un trozo de cartón fluorescente
escrito con rotulador en diez segundos. Mercado hace lo mismo con la casa: cada
fila puede llevar un cartel, y en él va la cifra que decide. Todo lo demás es
pared blanca y texto en voz normal.

## La seña: el cartel

Es siempre lo primero de la fila, a la izquierda, y la vista baja por ellos como
quien recorre el puesto.

| Pantalla | Qué lleva el cartel |
|---|---|
| Compra | el mejor precio y dónde |
| Inventario | cuánto queda |
| Cocina | cuántos días aguanta |
| Inicio | lo que queda, o los días |
| Ticket | el importe total |

- **Amarillo** es "mira esto": queda poco, un precio. **Rosa** es "ahora": no
  queda nada, está caducado o caduca hoy. Lo que está bien lleva la misma cifra
  en el mismo sitio, sin cartón. La palabra va siempre escrita.
- El entero va grande; los decimales, arriba y subrayados; la unidad, debajo. En
  el código sigue siendo el texto `0,85 €/L`.
- El corte es recto con 1 a 3 px de desvío. Hay tres cortes fijos, por posición.
- La **pegatina**, el óvalo de la fruta, es la forma pequeña: un estado sobre
  algo que ya tiene su sitio. Las casillas son el mismo óvalo.
- El **subrayado** del rotulador señala la vista y el destino elegidos.

## Qué se ha mirado

- [Etiquetado de fruta y verdura](https://www.dsca.gob.es/sites/default/files/MinCon_Etiquetado_fruta_y_verdura.pdf)
  y [Real Decreto 2160/1993](https://www.boe.es/eli/es/rd/1993/12/10/2160): el cartel lleva
  denominación, origen y precio por kilo. De ahí sale que la unidad vaya siempre.
- [Portaprecios con números de librillo](https://www.doncarteltienda.es/producto/cartel-portaprecios-pizarra-con-ganchos/):
  la pizarra y los números impresos que se pasan. Una paleta y una tipografía.
- [The art of oxtails 4.99 a pound](https://www.chicagomag.com/chicago-magazine/february-2023/the-art-of-oxtails-4-99-a-pound)
  y [Show card writing](https://jamesgurney.substack.com/p/show-card-writing): el oficio, su
  prisa y su color.
- [Colorantes fluorescentes diurnos](https://cool.culturalheritage.org/jaic/articles/jaic44-02-002_2.html):
  devuelven luz visible, por eso parecen encendidos. De noche los carteles no se apagan.
- [Pegatinas de fruta](https://cosmosmagazine.com/health/facts-about-fruit-stickers): el óvalo
  azul de los plátanos.
- [Price Check](https://masterbundles.com/jk-design-co/price-check-a-sign-painter-display/) y otras
  tipografías de cartel de supermercado: todas son de rótulo anglosajón.

Se han consultado resúmenes de buscador de estas páginas, no un archivo de
carteles. La forma de escribir los decimales y el 7 cruzado vienen del encargo y
de la costumbre, no de una fuente citada.

## Paletas: cuatro puestos

Cada una en claro y en oscuro. `#sistema` mide sus contrastes en vivo.

| Paleta | De dónde viene |
|---|---|
| **Frutería** | Pared blanca, rotulador azul, cartón amarillo y rosa. De noche, azul de rotulador |
| **Carnicería** | Azulejo blanco y rotulador rojo, con amarillo cálido |
| **Pescadería** | Hielo, y precios a rotulador de tiza sobre pizarra. De noche la pizarra se apagaría, así que el cartón pasa a ser la tiza |
| **Aceitunas y variantes** | El verde de la salmuera, el amarillo y el rosa de los encurtidos |

## Tipografías: tres maneras de escribir el cartel

| Tipografía | Por qué | Peso |
|---|---|---|
| **Rotulador y Asap** | Mercado Cifras se ha dibujado para esto: un trazo de punta ancha, con el 7 cruzado y el 1 con visera, que no se confunden. Asap, de Omnibus-Type, es robusta y de esquina blanda | 46 KB |
| **Librillo y Sofia Sans** | La voz lisa: los números impresos y estrechos del librillo | 33 KB |
| **Pincel, Sansita y Asap** | El rotulista: el mismo esqueleto con pincel plano, y nombres en Sansita | 69 KB |

Las dos de cifras propias salen de `fonts/cifras.py` (trazos y una punta que los
barre) y llevan licencia OFL, como las demás. La combinación recomendada es la
primera: Frutería con Rotulador y Asap.

## Movimiento

Se mueve una sola cosa: el rotulador, que escribe de izquierda a derecha cuando
alguien toca. Los valores están en `temas.css`.

| Qué | Cuánto | Curva |
|---|---|---|
| Una cifra que cambia, el subrayado de una vista, la marca de lo comprado | `--escribir`, 220 ms | `cubic-bezier(0.2, 0.75, 0.25, 1)` |
| Un cartel que cambia de color: se clava otro | `--clavar`, 320 ms | la misma |

La cifra nueva ya está puesta cuando empieza, así que el siguiente toque no
espera. Con movimiento reducido, cifra, palabra y color cambian de golpe. En
`#sistema` hay un botón que lo repite.

## Cómo se resuelve lo que estaba fijado

- **El botón que tapaba contenido.** En el móvil la acción va en un muelle
  opaco, de lado a lado, pegado a la barra. En tablet y escritorio, arriba a la
  derecha, siempre en el mismo sitio.
- **Dos vistas.** Dos palabras bajo el título; solo cambia el subrayado.
- **Lo que pide acción ocupa sitio.** Las faltas van primero y con cartón. Lo
  correcto va al final, sin cartón. En el ticket, lo pendiente va delante.
- **El pulgar.** El + y el −, y la marca de comprado, están a la derecha.
- **Deshacer** en la compra, la cocina, el ticket y los formularios. El + y el −
  se deshacen el uno al otro.

## Qué costaría llevarlo a la aplicación

- Sustituir los colores de `globals.css` y añadir los pares de los carteles a
  `check-contrast.ts`.
- Un componente nuevo, `Cartel`, para la cifra, la unidad, la palabra y el tono,
  y las cifras propias en `fonts/`.
- **`ItemRow` cambia de gramática**: hoy el estado va enfrente del título y aquí
  va delante. Es una decisión para toda la aplicación.
- `Badge` pasa a óvalo, y `StockStatus` a cartel. La acción fija del móvil pasa
  a muelle.
- El inventario necesita ordenar por lo que falta, y Compra, el mejor precio y
  su tienda en cada línea.

## Su debilidad

Depende de que falten pocas cosas. Con seis carteles se ve qué comprar; en una
casa que tenga treinta productos por debajo del mínimo, la columna entera sería
amarilla y dejaría de decir nada. En Compra ya pasa un poco: todos los precios
van en amarillo, y el cartel no separa el bueno del normal. Además, el cartel a
la izquierda gasta un tercio del ancho del móvil, y en el inventario caben cuatro
filas y pico sin desplazarse.
