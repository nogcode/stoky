# Campos

**La casa entera de un vistazo, como los campos desde la ventanilla de un
avión.** Nadie lee un paisaje: se ve de golpe qué está verde, qué amarillea y
qué está sin sembrar. Cada producto es una parcela irregular, pegada a la de al
lado, siempre en el mismo sitio de su nevera, congelador, despensa o trastero.

| Campo | Quiere decir | Siempre con |
|---|---|---|
| Verde, en surcos | Bien | «bien» |
| Amarillo en flor | Comer ya: caduca en 3 días o menos | «caduca mañana» |
| Tierra arada | Queda menos del mínimo | «faltan 4» y un olivo por unidad |
| Yermo oscuro | No queda | «no queda» |
| Amapola | Caducado | «caducó hace 2 días» |

Comprar es sembrar: al tachar algo en la tienda, la tierra se pone verde bajo
el dedo.

## Las otras ideas

Notas en la nevera, plano de metro, panel de salidas, parte del tiempo, plano
de la casa, clasificación de liga con zona de descenso, carta de maduración,
papel plegado, envases de verdad en una balda y una lámpara que cambia con el
estado de la casa. La más cercana era la balda: enseña lo que hay, pero obliga
a dibujar cada producto y no enseña lo que corre prisa. La maduración sí, pero
nada dice de lo que falta. El campo dice las dos cosas con un solo color.

## Fuentes

El parcelario de la meseta visto desde el aire: lindes torcidas, caminos
blancos, colza junto a barbecho, el olivar como puntos en fila. No hay ninguna
imagen: las parcelas se dibujan con SVG a partir de dónde cae el texto.

## Paisajes y letras

Cambia el paisaje, no el significado.

| Paisaje | Bien | Comer ya | Falta |
|---|---|---|---|
| **Tierra de Campos, abril** | trigo verde | colza | arcilla |
| Brihuega, julio | lavanda | cebada | caliza parda |
| La Albufera, mayo | arrozal inundado | brote de arroz | fango |
| La Geria, agosto | ceniza volcánica | parra | tierra roja |

- **B612**, la de siempre: la encargó Airbus para leerse de un vistazo en las
  pantallas de la cabina. Dos pesos, 34 kB.
- **Andada Pro**, con remates, para quien prefiere leer como en un libro.
- **Overpass**, de la familia de las señales de carretera.

Todas OFL, con su licencia en `fonts/`.

## Moverse por la aplicación

- **Inicio e Inventario son el mismo sitio**, «Casa». Si la casa cabe en una
  pantalla (en un móvil de 390×844, los dieciséis productos, sin desplazar),
  un resumen aparte sería enseñar lo mismo dos veces.
- **Arriba se mira y abajo se toca.** Las parcelas no llevan botones. Al tocar
  una, sus mandos salen abajo, grandes y junto al pulgar. Son dos toques para
  sumar uno, y a cambio no hay treinta y dos botones pequeños en la pantalla.
- **La leyenda es el resumen y también el filtro**: «6 Falta, 3 Comer ya…».
- **Nada cambia de sitio al cambiar de estado.** Solo se corre la linde con la
  parcela vecina, para que valga la memoria de dónde está cada cosa.
- **Buscar y añadir son un campo**: lo que no se encuentra, se añade.
- Tableta: la casa en dos mitades. Escritorio: el paisaje llena la ventana y
  los mandos quedan fijos a la derecha.
- Cocina: solo lo que corre prisa, de más a menos, con el botón en la parcela,
  porque ahí se toca una vez y de lejos.

## Accesibilidad

El texto es HTML corriente; el dibujo va debajo y está oculto al lector de
pantalla. axe no sabe medir texto sobre SVG, así que `#sistema` mide cada
pareja por su cuenta, también contra el dibujo del cultivo que pasa por debajo
del texto, en el paisaje y el tema que se están viendo. Al elegir una parcela el
foco va a sus mandos y Escape lo devuelve. Con movimiento reducido no hay
animación.

Los avisos con «Deshacer» no caducan: se cierran o los sustituye el siguiente
cambio. Las unidades se escriben enteras («litros», «kilos»). El botón «?»
explica los colores y cada tarea desde cualquier pantalla. En un móvil tumbado
los mandos pasan al lado, y con la letra muy grande o la ventana muy baja dejan
de estar fijos. Todo lo comprobado, y cómo, está en `A11Y.md`.

## Qué costaría llevarlo

`mapa.js` (unas 200 líneas, sin dependencias) pasa a ser un componente cliente
que envuelve la lista. `ItemRow` dejaría de ser la pieza de Inventario y
Compra; habría que revisar esa regla del sistema actual. Los colores son 26
variables por tema, con sus filas en `check-contrast.ts`. Inicio desaparece
como pantalla.

## Su debilidad

**Está pensado para verse entero, y una casa de verdad puede tener ochenta
productos.** Entonces hay que desplazar la pantalla y se pierde la mitad de la
gracia. La salida sería juntar lo que está bien en una sola parcela por lugar
(«y 34 más, bien») que se abre al tocarla; no está dibujada, porque los datos
de la prueba son dieciséis. Además es un diseño de color intenso: quien quiera
una aplicación callada, que no elija este, o que pruebe La Geria.
