# Última mirada del juez 2: b3, d1 y e3

**b3 está lista. A d1 y a e3 les quedan tres fallos cada una que corregir antes de enseñarlas: los que van en negrita.** Lo que pedí está arreglado en las tres, pero en e3 el arreglo rompió las filas, que antes estaban bien.

| | | Día 1 | Diario | A11y | Tema | Aguanta | Hecho | /140 | Antes |
|---|---|---|---|---|---|---|---|---|---|
| b3 | Cada cosa en su sitio | 8 | 8 | 9 | 9 | 9 | 9 | **120** | 110 |
| d1 | La ronda | 9 | 9 | 8 | 8 | 8 | 7 | **117** | 115 |
| e3 | Las jugadas | 9 | 7 | 7 | 8 | 5 | 4 | **99** | 93 |

**Cumplen las tres:** axe limpio en 252 combinaciones de página y tamaño, título y h1 en cada página, ninguna palabra partida en 17 anchos, «sal» es sal, se oye lo que hay y lo que no, Deshacer sobrevive al cambio de página sin tapar nada, el foco nunca cae en la nada y aguantan los veinte sitios.

## b3

- **Lo mejor:** mirar y apuntar sin perder el sitio. Y es la única que para un segundo toque con prisa.
- **Lo peor:** con letra grande, Deshacer puede quedar fuera de la vista.

Falla, todo leve:

1. El aviso queda fuera de la vista al 200 %, tras cambiar de página, y con un producto abierto (también a 844×390).
2. En el ticket, con «Corregir» abierto, Atrás sale de la página en vez de cerrarlo, aunque guarda lo escrito. Escape sí lo cierra.
3. Al 200 %, en la lista, el precio se separa de su €.

## d1

- **Lo mejor:** los tres momentos a la vista, con sus acciones. Al 200 % quedan a un toque, sin perder ninguna.
- **Lo peor:** el segundo toque en el mismo punto puede deshacer el primero.

Falla:

1. **Tras «Usar» o «Guardar», la página se mueve y «Deshacer» o «Añadir a la lista» queda bajo el dedo.** Al 200 %: pollo en `#/casa`, merluza en `#/vuelta`. Con letra normal, en móviles pequeños y filas cerca del pie: 360×640, `#/casa/lugar/nevera`, dos toques en «Usar» del pollo. Lo causa `d1/comun.js:137`.
2. **«Corregir» en el ticket pierde lo escrito.** Escape no lo cierra y Atrás sale de la página: en `#/vuelta/revisar`, cambiar el nombre, Atrás y volver.
3. **Deshacer dice algo falso.** Usar las espinacas y deshacer: «Deshecho: has usado 1 bolsa de «Espinacas». No queda nada», y queda 1 (`d1/comun.js:70`).
4. En el ticket, al confirmar una línea no aparece Deshacer hasta salir de la página. En el escritorio, además, el foco acaba fuera de la vista.
5. En «Precios», el € cae debajo de la cifra a 320, 1024 y 1280.
6. A 1024×768, «Congelador» se sale de su carta.

## e3

- **Lo mejor:** el primer día. Se elige por lo que uno va a hacer y se acierta.
- **Lo peor:** las filas, que están en todas las páginas.

Falla:

1. **Las filas se pisan, y es nuevo.** A 1280, en «Voy a cocinar», los botones tapan la caducidad. A 1180, la nevera se desborda de lado. A 390, la etiqueta pisa la cantidad («Florette. 1 bolsa»). Lo causan `base/tema.css:949` y `:1334`; anuladas, se ve bien a 390 y a 1280.
2. **El buscador de «Productos y precios» escribe al revés.** En `#busco/precios`, «pilas» queda en «salip» y no encuentra nada: el campo se vuelve a pintar con cada letra (`e3/comun.js:91`).
3. **«El carro está guardado» no se lee:** contraste de 1,1:1 (1,7:1 en oscuro), en `#traigo` tras guardar el carro. axe se lo salta por estar desactivado.
4. Al apuntar desde «Buscar» se oye, pero no se ve, ni hay Deshacer.
5. En la portada, un doble toque con prisa actúa: en «He gastado algo» gasta un yogur y en «Estoy comprando» echa el aceite al carro.
6. Al 200 %, el tercer toque en «Gasté 1 litro» de leche, en la nevera, da en «Traje 1 litro».
7. En el ticket, al confirmar una línea no aparece Deshacer hasta salir de la página.
8. En la tabla de precios, a 320 y 390, y en la lista al 200 %, el precio se separa de su €.

Con los tres primeros arreglados la dejaría en unos 110.

**De gusto, no fallos:** en b3, abrir el queso en el escritorio deja vacías las otras columnas; en e3, lo mismo con «Mi casa y mi cuenta».
