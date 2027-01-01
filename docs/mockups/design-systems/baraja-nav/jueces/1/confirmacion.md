# Confirmación del juez 1: a1, d2 y f1

Usadas otra vez con `mi-guion.ts` (`--modo=uso`, `tallas` y `confirma`): diez tareas en nueve tallas y todas las páginas, con y sin `?veinte=1`. Datos en `datos/*-confirma.json`, fotos en `fotos/<carpeta>/`; lo de antes de arreglar, en `datos/antes/` y `fotos/antes/`.

**Lo pedido está arreglado en las tres, los AA primero** (f1 ya dice lo que encuentra y lo que no); solo d2 deja uno a medias, el de la mano llena. **El suelo aguanta salvo lo que sigue.** Bien en las tres: tres toques en un punto, `title` y `h1`, Escape y Atrás al mismo punto con lo escrito, el foco tras Deshacer, Deshacer tras cambiar de página, «sal», veinte sitios, palabras enteras en tableta y escritorio; axe no encuentra nada.

| | 1.er día ×3 | Cada día ×3 | A11y ×3 | Baraja ×2 | Aguanta ×2 | Hecha ×1 | /140 | Antes |
|---|---|---|---|---|---|---|---|---|
| f1 | 9 | 9 | 8 | 7 | 8 | 9 | **117** | 111 |
| a1 | 8 | 8 | 8 | 7 | 7 | 8 | **108** | 101 |
| d2 | 7 | 8 | 7 | 9 | 7 | 8 | **106** | 91 |

## f1 · Dicho y hecho · 117

*Mejor:* nada se mueve bajo el dedo, y se apunta con el queso a la vista en las nueve tallas. *Peor:* sigue siendo una barra al pie, ahora con cara de naipe.

Falla:
1. **Deshacer queda fuera de la vista con la letra al 200 % y con el móvil tumbado.** Antes se veía. Letra al 200 %, «He usado 1 litro» en la leche: la fila cambia, pero el aviso y su Deshacer están al final de la página (`con-l200-a.png`, `con-tumbado-a.png`).

Gusto: lo guardado desde la lista sigue tachado en ella.

## a1 · Por su nombre · 108

*Mejor:* con una letra sale la carta con sus verbos (7 letras en las diez tareas; eran 17), y el teclado llega a todo en pocos pasos. *Peor:* la carta ocupa dos tercios del móvil, y en uno pequeño todo.

Falla:
1. **Apuntar tapa el queso a 320 px, con la letra al 200 % y tumbado.** Antes seguía a la vista. En el queso: casilla, «pi», «Añadir a la lista»; carta y respuestas llenan la pantalla hasta tocar Cerrar (`con-m320-g.png`, `con-l200-g.png`, `con-tumbado-g.png`).
2. **La segunda nota se pega a la primera.** Casilla, «pan», «Apuntar «pan» en la lista»; tocar la casilla y escribir «lejía»: ofrece «Apuntar «panlejía»», y eso apunta (`y-a1-segunda-nota` en los datos).
3. **Palabras partidas con la letra al 200 %:** «Queso man-chego curado» en su ficha; a 320 px, «Paracetamol» y «Bombillas» (`recorrido-l200` y `recorrido-l200m320`, en `malos`).
4. **Deshacer ha perdido su segundo nivel**, que era de lo bueno. Usar leche y yogur, Deshacer: vuelve el yogur y ya no hay botón (`x-dos-niveles`).

Gusto: Intro en la casilla no hace nada; dos toques en Cerrar vuelven a abrir la carta; en tableta y escritorio el aviso flota sobre las filas.

## d2 · Tres montones · 106

*Mejor:* una cosa sola, un toque en su fila; varias, la mano, y la pregunta sigue bien dicha. *Peor:* el pie ocupa un cuarto del móvil (36 % a 320 px), y la mitad con tres cosas en la mano.

Falla:
1. **Con la mano llena y la letra al 200 % no se llega a la compra.** Al 100 % sí: es lo más cerca de AA que queda (1.4.4). Letra al 200 %, «Coger» la leche: al pie solo hay «1 cosa en la mano», y dentro, ni montones ni compra (`y-d2-mano-l200.png`).
2. **Apuntar tapa el queso con la letra al 200 % y tumbado.** Antes seguía a la vista. En el queso: «Buscar», «pilas», «Apuntar»; queda el panel y la ficha no vuelve hasta Cerrar (`y-d2-l200-g.png`, `con-tumbado-g.png`).
3. **Palabras partidas con la letra al 200 %:** «Congelador» a 320 px; con veinte sitios, «herramientas» (`recorrido-l200m320` y `v-recorrido-l200`, en `malos`).
4. **Dos toques en «Cerrar» cambian de página.** Bajar en Inicio, escribir «pan» al pie, Cerrar dos veces: el segundo cae en el sitio que había debajo y lo escrito se pierde (`x-cerrar-boton`).

Gusto: al usar algo junto al pie, la página sube para enseñar el aviso y el botón se va del dedo; al 200 %, «Buscar» y «Montones» no dicen si están abiertos.
