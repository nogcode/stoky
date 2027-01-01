# Las jugadas

**Principio:** la aplicación pregunta, respondes con una frase, reparte solo lo
que esa frase necesita, y la jugada se termina.

## Cómo funciona

- **«¿Qué vas a hacer?»** y siete cartas: Voy a cocinar, He gastado algo, Estoy
  comprando, Traigo la compra, Apuntar para comprar, Busco algo, Mi casa y mi
  cuenta. La portada sabe la hora (marca la jugada de ahora, sin moverla) y dice
  lo que quedó a medias. `?hora=13` enseña otro momento.
- **Se juega:** un toque, y lo hecho queda dicho en su fila, con Deshacer. Nada
  cambia de orden ni desaparece mientras sigues en la pantalla.
- **Se acaba:** «Ya está» cuenta lo hecho y propone lo que suele venir (tras la
  compra, guardarla).
- Al pie, **Buscar** («¿Hay en casa?», sin irte: dos toques, ida y vuelta) y
  **Apuntar**, que sigue abierto nota tras nota y apunta lo escrito tal cual.

## Por qué se entiende el primer día

No hay nombres de apartados que interpretar: son frases que se dicen en casa.
Cada pantalla pide una sola cosa y el título dice dónde estás.

## Lo que toma de la baraja

Cantar la jugada antes de jugarla, repartir y cerrar la mano. Cartas con doble
filete y su cifra en la esquina; vueltas del dorso cuando algo no espera. En
tableta y escritorio la mano se extiende sobre toda la mesa, con lo que lleva
cada carta.

## Una octava jugada

`?ocho=1` añade «Tiro algo a la basura». Cabe: en ancho ocupa el hueco y en el
móvil hay que deslizar un poco. Una novena no: la pregunta dejaría de leerse de
un vistazo y habría que juntar dos.

## Lo que hace peor

- Todo pasa por la pregunta: cambiar de jugada en el móvil son **dos toques**, y
  las diez tareas siguen costando 16. Un atajo directo la convertiría en una
  barra.
- Tras hacer algo, salir cuesta «Ya está» y otro toque (o Atrás).
- El verbo antes que la cosa es un modo: en «Traigo la compra» solo se suma.
- Para que nada se mueva, lo cogido se queda tachado en «Por comprar» y una
  línea del ticket ya confirmada deja su hueco, hasta que sales.
- La hora es una regla fija del reloj; puede no acertar con tu casa.
- En el móvil la portada no enseña el inventario.

## Medido

16 toques y 8 letras en las diez tareas; con teclado, ninguna pasa de 14
tabuladores. `medir.sh` sin nada que arreglar.

## Fuentes

- Lo escondido se usa menos y se tarda más; es el riesgo de la pregunta: NN/g,
  <https://www.nngroup.com/articles/hamburger-menus/>
- Con una mano mandan el pulgar y la parte baja; por eso los mandos van al pie:
  S. Hoober, 2013,
  <https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php>
- El coste de elegir antes el verbo (un modo): J. Raskin, _The Humane
  Interface_, cap. 3 (consultado en extractos),
  <https://www.oreilly.com/library/view/humane-interface-the/0201379376/0201379376_ch03lev1sec3.html>
