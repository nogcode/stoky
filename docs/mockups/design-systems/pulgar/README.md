# Pulgar

Arriba se lee, abajo se toca.

## La idea

Quien abre Stoky lleva casi siempre el móvil en una mano y algo en la otra. Las apps ponen lo que hay que tocar por toda la pantalla y lo que hay que leer, pequeño, en medio. Pulgar separa las dos cosas y no lo incumple nunca:

- **Arriba, una sola cosa, en grande.** No hay nada que pulsar.
- **Abajo, en el color, todo lo que se pulsa.** Una tecla por producto; pulsarla cambia lo que se lee.
- **Junto a la mano, lo que se puede hacer con lo que estás leyendo**, siempre en la misma franja y con lo principal en la misma esquina.

El borde entre las dos zonas es el arco que traza un pulgar desde su esquina, y todas las teclas se cortan por ese mismo arco. No hay tarjetas: las teclas se tocan unas a otras. El arco además cuenta: un tramo por unidad que debería haber, lleno si la hay (en la compra, lo que ya está en el carro; en el ticket, las líneas claras).

En *Cuenta* se elige mano, y el arco, las teclas y las acciones se dan la vuelta.

## De dónde sale

- [How Do Users Really Hold Mobile Devices?](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php), Steven Hoober, 2013: la mitad de la gente observada usaba una mano, y de esos pulgares **uno de cada tres era el izquierdo**. Es una observación de 2013, con móviles más pequeños que los de hoy.
- Los estudios de alcance del pulgar dibujan una zona en abanico, no una franja recta.
- Los guantes de trabajo, para el color.

## Paletas y letras

Cada paleta es un guante: el color saturado es lo que toca, el pálido lo que se lee.

| Paleta | De dónde | Se toca / se lee |
|---|---|---|
| **Fregar** | Guantes de goma de la cocina | Rosa / menta helada |
| Horno | La manopla | Naranja / lila muy pálido |
| Nitrilo | Guantes de laboratorio | Vincapervinca / lima pálido |
| Jardín | Guantes de podar | Verde / rosa pálido |

| Letra | Por qué |
|---|---|
| **Gabarito** | Curvas de compás, como el arco, y cifras muy gruesas que se leen de lejos |
| Lexend | Más ancha y abierta, para quien lee con esfuerzo |
| Bitter | Una egipcia de pantalla, para quien quiera un tono más tranquilo |

Todas OFL, en `fonts/`, entre 32 y 42 kB cada una. El texto llega a 7:1 en las ocho combinaciones; `#sistema` lo mide en vivo.

## Moverse

Hoy, Inventario, Compra, Tickets y Cuenta, siempre en el mismo orden abajo. *Hoy* es `#inicio`. La cocina tiene sitio propio en la barra desde la tableta; en el móvil está en Cuenta. Productos y Precios no son sitios: son lo que se lee de un producto (*Más*, *Ver precios*).

El inventario va por lugares y en un orden fijo: nada cambia de sitio al gastarse, para que la mano aprenda dónde está la leche. *Hoy* sí ordena por urgencia. En la compra, la casilla marca de un toque y *Al carro* va marcando y pasando a lo siguiente sin mover el pulgar. Todo se deshace.

Una tableta tiene lectura más alta y tres columnas; un escritorio, seis columnas y la ficha con precios siempre a la vista.

## Lo que costaría

- `<ItemRow>` desaparece como fila en estas pantallas y nacen dos piezas: la lectura y el teclado. Es el cambio grande.
- El corte de las teclas es `clip-path` calculado con una función de quince líneas (`curva` y `corta`, en `piezas.js`) al pintar y al cambiar el ancho.
- Una preferencia más por persona: la mano.
- Los colores entran como tokens; no hace falta ninguna dependencia.

## Su debilidad

- **Leer varias cosas a fondo cuesta un toque por cada una.** Comparar dos productos es ir y venir. Con doscientos productos habrá que buscar más que recorrer.
- Cambiar una cantidad son dos toques (elegir y restar) donde hoy es uno.
- La curva gasta alto: en la compra caben unas cuatro filas en un móvil.
- En un escritorio no hay pulgar. El orden sigue sirviendo, pero la razón se queda en el móvil.
- Los otros ajustes de Cuenta solo dicen qué habría dentro.

## Lo que dice la revisión

`review.sh` solo deja un tipo de aviso: `axe target-size` en teclas que asoman unos píxeles por debajo de la franja fija de acciones con la página recién abierta. Es cualquier lista que pasa por debajo de una barra; al desplazarla la tecla está entera, y ninguna mide menos de 48 px. Con el teclado no ocurre: al recorrer las siete pantallas a cinco tamaños, lo enfocado nunca quedó tapado. No hay avisos de contraste, nombres, teclado, tamaño de letra ni ancho a 320 px.

Con el texto al 200 % en una pantalla de 320 px, el muestrario (sus tablas) se sale 42 px de ancho; en una tableta con Lexend, inventario y compra se salen uno.
