# Baraja: la base

Lo que todas las propuestas tienen en común: el aspecto, la casa y las piezas.
No dice cómo se recorre la aplicación ni qué va junto a qué. Eso es lo tuyo.
Para verlo todo, abre [`piezas.html`](piezas.html) con doble clic.

## Una página

```html
<html lang="es" data-sistema="baraja">
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <script src="../../baraja/opciones.js"></script>
    <script src="../../ajustes.js"></script>
    <link rel="stylesheet" href="../base/tema.css" />
    <script src="../../fixture.js" defer></script>
    <script src="../base/datos.js" defer></script>
    <script src="../base/piezas.js" defer></script>
    <script src="lo-tuyo.js" defer></script>
```

Las rutas son las de una carpeta hermana de `base/`. Con eso ya funcionan
`?tema=dark&paleta=piedra&tipografia=besley`. En `lo-tuyo.js`:

```js
const B = BARAJA, P = PIEZAS;
const pintar = () => P.poner(sitio, `<ul>${B.urgentes().map((p) => P.fila(p, { verbo: "usar" })).join("")}</ul>`);
P.atender(); // una vez: desde aquí los controles de las piezas funcionan
B.alCambiar(pintar);
pintar();
```

`P.poner(elemento, html)` en lugar de `innerHTML`: conserva el foco del teclado
y lo que estaba a medio escribir.

## `BARAJA`: la casa

Lo que se lee es una copia. Lo que cambia algo se anuncia solo al lector de
pantalla, avisa a `alCambiar`, se puede deshacer y devuelve la frase que dice lo
que hizo, o `""` si no había nada que hacer.

| Leer | |
|---|---|
| `lugares`, `lugar("cajon")` | `{ id, nombre, camino, padre, palo, dibujo }`; Sin ubicación es `""` |
| `productos()`, `producto("leche")` | `{ id, nombre, marca, categoria, lugar, stock, minimo, unidad, unidades, caducaEn, mejor }` |
| `deLugar("nevera")` | sus productos, también los del cajón |
| `urgentes()`, `faltan()` | lo que caduca en una semana o ya caducó; lo que está por debajo del mínimo |
| `lista()` | `{ id, nombre, cantidad, tienda, marcado, casa, lugar, mejor }` |
| `ticket` | `.lineas`, `.pendientes`, `.guardado`, `.tienda`, `.fecha`, `.total` |
| `buscar("cafe")` | por nombre, marca, categoría o lugar, sin mirar las tildes |
| `precios()` | el litro de leche, mes a mes |
| `ultimos()` | lo hecho desde que se abrió, lo último primero: `{ que, id, nombre, texto }` |
| `cantidad(p)`, `caducidad(p)`, `situacion(p)` | "2 litros", "Caduca hoy", `"nada"`, `"poco"` o `"bien"` |
| `hogar`, `persona`, `hoy` | "Casa de Noel", `{ nombre, inicial }`, la fecha |
| `estado()` | `{ casa, lista, tema }`, para el script que mide |

| Hacer | |
|---|---|
| `usar("leche", 1)`, `guardar("leche", 6, "nevera")` | sin cantidad, 1; sin lugar, donde estaba |
| `mover("miel", "despensa")` | cambia dónde se guarda |
| `apuntar("cafe")`, `apuntar("Pan de molde")` | en la lista, por id, por nombre o a mano |
| `marcar("leche", true)` | en el carro |
| `resolver(3, "Servilletas", "trastero")`, `corregir(0, { nombre, precio })`, `guardarTicket()` | las líneas del ticket, y todo a casa cuando no queda ninguna pendiente |
| `deshacer()` | lo último; otra vez, lo anterior |
| `decir("…")` | para lo que hagas tú: se oye y no se ve |

## `PIEZAS`: el HTML

`nivel` es el del título (`h2`, `h3`…), para que encaje en el tuyo.

| Pieza | Ejemplo |
|---|---|
| Producto en una fila (`<li>`) | `fila(p, { verbo: "usar", lugar: true, nivel: 3 })`; el verbo es `usar`, `guardar`, `apuntar`, `contar` o ninguno |
| Producto entero | `ficha(p, { nivel: 2 })` |
| Contador | `paso(p)` |
| Lugar en una línea | `lugar("nevera")` |
| Lugar en carta pequeña o entera | `carta("nevera")`, `naipe("nevera", { nota: "3 por gastar", es: "button", atributos: 'type="button"' })`; varias pequeñas, en `<div class="cartas">` |
| Lugar con cosas dentro | `marco("nevera", html, { nota: "3 por gastar" })`, y dentro `sitio("cajon", html)` |
| Línea de la compra (`<li>`) | `filaCompra(i)`, con `i` de `lista()` |
| Línea del ticket (`<li>`) | `lineaTicket(l)`, con `l` de `ticket.lineas`; `resumenTicket()` |
| Estados | `deStock(p)`, `deCaducidad(p)`, `estado("Queda poco", "pronto")`; los tonos son `ya`, `pronto` y `bien` |
| Botón | `boton("Guardar", { clase: "lleno", dibujo: "hecho", dicho: "Guardar la leche" })`; `lleno` decide, `llano` casi no se usa |
| Campo | `campo("Cantidad", { name: "n", pista: "En litros." })`, `campoLugar("nevera")`, `fallo(control, "Falta el nombre.")` |
| Casillas | `casilla("Comprado")`, `redonda("Arroz", { name: "a", value: "1" })` |
| Lo que se acaba de hacer | `aviso(B.ultimos()[0]?.texto)`, con su Deshacer |
| Ajustes de apariencia | `apariencia()` |
| Precios, vacío, cargando | `precios()`, `vacio("No falta nada.")`, `cargando()` |
| Dibujos | `icono("lupa")` (los nombres, en `ICONOS`), `simbolo("nevera")`, `pinta("nevera")`, `marca()` |
| Texto | `seguro(texto)` para lo que escribe alguien, `oido("…")` para lo que solo se oye |

## Lo que el aspecto promete

- **El color solo dice un lugar**, y nunca va sin su línea. Cómo está algo lo
  dicen las palabras y el relleno.
- **El dorso** (`class="dorso"`) es la carta vuelta: lo que no puede esperar.
- Los colores y los tamaños son las variables de `tema.css`. Nada baja de 14 px,
  y lo que se toca mide 48 px o más.
- Las anchuras se cuentan en `rem`, con `@container`: quien agranda la letra
  recibe la disposición de una pantalla menor. Una columna estrecha lleva
  `class="recinto"`, y sus piezas miden la columna.
- `class="de-lejos"` agranda las piezas para leerlas a un metro.
- Movimiento: `class="corta"` en un lugar abre su línea; `class="recien"` en lo
  que acaba de llegar. Con el movimiento reducido no se mueve nada.
