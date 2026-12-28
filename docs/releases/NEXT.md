# Stoky vNEXT

> [!WARNING]
> **La base de datos y los tickets pasan de volúmenes de Docker a `data/`, en
> la carpeta de la instalación.** Con el `docker-compose.yml` de esta versión,
> una instalación anterior no encuentra sus datos: `docker compose up` se para
> con `bind source path does not exist` hasta que `install.sh` crea `data/`, y
> entonces arranca vacía. Sus volúmenes siguen intactos. Instala esta versión
> en una carpeta nueva.

## Destacado

* La carpeta de la instalación lo guarda todo
* Copias automáticas de la base de datos
* Cuatro sitios fijos en la barra del móvil
* Productos y Precios, dentro de Inventario y de Compra
* Lo principal de cada pantalla, siempre en el mismo sitio
* Configuración, ordenada por lo que vienes a hacer
* Llaves de acceso para una aplicación de móvil
* Tickets, compra y existencias, más fiables

### La carpeta de la instalación lo guarda todo

La base de datos y las fotos de los tickets ya no viven en volúmenes de
Docker, lejos de la instalación: están en `data/`, junto a
`docker-compose.yml`, y las copias de seguridad de la guía se guardan en
`backups/`, en la misma carpeta. Esa carpeta es la instalación: para llevarla
a otro disco o a otro equipo se para y se copia entera, y
`docker compose down -v` ya no puede borrar la base de datos. `install.sh`
crea los directorios con el dueño que necesita cada contenedor y, si no lo
ejecutas como root, lo pide con `sudo`. Ningún otro usuario del equipo puede
leerlos. La caché sigue en un volumen de Docker: no guarda nada que haga falta
copiar.

### Copias automáticas de la base de datos

Stoky copia él solo la base de datos una vez al día, en `data/backups`, y
guarda las 14 copias más recientes; reiniciarlo no adelanta la siguiente ni
borra las anteriores. Cada copia es un archivo
completo y coherente aunque Stoky esté en marcha: copiar `data/` basta para
llevarse una base de datos que se puede restaurar. Cada cuánto se copia y
cuántas copias se guardan se cambia en `.env`, con
`STOKY_BACKUP_INTERVAL_HOURS` (`0` las desactiva) y `STOKY_BACKUP_KEEP`. Son
solo la base de datos: las fotos de los tickets siguen necesitando la copia
completa de la guía. Llevan los datos de todas las cuentas, así que cífralas
antes de sacarlas del servidor; la guía explica cómo copiarlas y cómo
restaurar una.

### Cuatro sitios fijos en la barra del móvil

La barra del móvil tiene siempre los mismos cuatro botones, en el mismo
orden: **Inicio**, **Compra**, **Inventario** y **Tickets**. Ya no cambia
según lo que hayas abierto antes, y desaparece «Más». Configuración y la
pantalla de cocina están en tu cuenta, el círculo de arriba a la derecha,
junto a cerrar sesión. En la tableta, la barra de la izquierda tiene los
mismos cuatro y la **Cocina**, y tu cuenta al pie. En el ordenador, la barra
de arriba pasa de ocho enlaces a esos cinco, y Configuración está en el
círculo de tu cuenta. «Panel» se llama ahora **Inicio**.

### Productos y Precios, dentro de Inventario y de Compra

Inventario tiene dos vistas, **Existencias** y **Productos**, y Compra otras
dos, **Listas** y **Precios**, una al lado de la otra bajo el título. Lo que
guardas en casa y el catálogo de lo que compras quedan en el mismo sitio, y
pasar de una vista a otra es un toque. Las direcciones no cambian: un enlace
guardado a `/products` o a `/prices` sigue llevando a donde llevaba.

### Lo principal de cada pantalla, siempre en el mismo sitio

En el móvil y en la tableta, lo que más se hace en cada pantalla es un botón
grande abajo a la derecha, junto al pulgar y siempre en el mismo punto:
**Añadir a la lista** en Compra, **Añadir existencias** en Inventario,
**Crear un producto** en Productos y **Subir un ticket** en Tickets. Si solo
tienes una lista de la compra, «Añadir a la lista» te lleva a ella; si tienes
varias o ninguna, a tus listas. En el ordenador el botón sigue arriba, junto
al título. En Compra, **Escanear** sigue arriba del todo, ahora con borde.

### Configuración, ordenada por lo que vienes a hacer

Configuración tiene los mismos ajustes de siempre, agrupados por tarea:
**Organizar la casa**, **Cómo se ve y cómo avisa**, **Seguridad** y **Tus
datos**. Arriba hay un buscador: escribe una palabra y quedan solo los
ajustes que la llevan en su nombre, en su explicación o en el nombre de su
grupo, con o sin tildes.
Cerrar sesión ya no está aquí, sino en tu cuenta, desde cualquier pantalla.

### Llaves de acceso para una aplicación de móvil

Si tu hogar usa una aplicación propia para iOS o Android, `STOKY_IOS_APPS` y
`STOKY_ANDROID_APPS`, en `.env`, dicen cuáles pueden usar las llaves de acceso
de tu servidor. Sin definir, ninguna, y en el navegador nada cambia. La guía
explica qué poner y qué necesita cada una.

### Tickets, compra y existencias, más fiables

* La lista de tickets llega hasta el primero: **Cargar tickets anteriores**
  trae los que había antes de los 50 últimos.
* Los tickets que se suben juntos se leen uno detrás de otro, sin saturar el
  servidor, y uno que no se puede leer queda como fallido en vez de quedarse
  procesando.
* Al revisar un ticket, sus líneas conservan el orden del papel, y sus precios
  llevan la fecha de la compra y no la del día en que lo subiste.
* «Añadir lo que se está acabando» hace una sola lista aunque lo pulsen dos
  personas a la vez, y no suma kilos a una línea escrita en gramos.
* Sin conexión, un cambio que no se puede guardar lo dice en vez de quedarse
  esperando, y un código de barras que ya tiene otro producto se explica.
* Lo que cambias en un producto, una lista o un ticket se ve enseguida en
  todas las pantallas.
* Con el disco lleno se puede seguir iniciando sesión.

## Cambios incompatibles

1. **La base de datos y los tickets se leen de `data/`, no de volúmenes.** Con
   el `docker-compose.yml` de esta versión, una instalación anterior no
   arranca hasta que existen `data/postgres` y `data/uploads`, y entonces
   arranca vacía. Sus volúmenes, `stoky-release_postgres_data` y
   `stoky-release_uploads`, siguen ahí sin tocar hasta que los borres.

## Cómo actualizar

No hay camino de actualización mientras Stoky sea alpha: instala esta versión
en una carpeta nueva, como dice [Instalación](#instalación).

Una base de datos creada con una imagen de `master` anterior tampoco sirve: la
migración inicial ha cambiado, y hay que empezar con una vacía.

Si ya preparaste la carpeta con un `install.sh` de `master` anterior a las
copias automáticas, crea `data/backups` antes de `docker compose up`; sin él,
`up` se para con `bind source path does not exist`. En la carpeta de la
instalación:

```bash
sudo install -d -m 00700 -o 70 -g 70 data/backups
```

o, una vez sustituidos `docker-compose.yml`, `example.env` y `SHA256SUMS` por
los de esta versión, como en la actualización de la guía, vuelve a ejecutar
su `install.sh`, que además añade a `.env` `STOKY_BACKUP_INTERVAL_HOURS` y
`STOKY_BACKUP_KEEP`. Con los archivos anteriores en la carpeta, `install.sh`
se para sin cambiar nada.

## Instalación

Lee la [guía de instalación de esta versión](https://github.com/nogcode/stoky/blob/vNEXT/docs/INSTALL.md).
En una carpeta vacía:

```bash
STOKY_RELEASE=vNEXT
for asset in install.sh SHA256SUMS; do
  curl --proto '=https' --proto-redir '=https' --tlsv1.2 --fail --location \
    --output "$asset" \
    "https://github.com/nogcode/stoky/releases/download/${STOKY_RELEASE}/${asset}"
done
grep -E '  install\.sh$' SHA256SUMS | sha256sum -c
less install.sh
bash install.sh
```

Después rellena `DOMAIN` en `.env`, revísalo y arranca:

```bash
docker compose config --quiet
docker compose pull
docker compose up -d --wait --wait-timeout 180
```

Pon tu proxy con TLS delante del puerto 3000 y nómbralo en
`STOKY_TRUSTED_PROXIES` («Your proxy», en la guía). **Regístrate en cuanto
arranque**: la primera cuenta es la única que se puede crear desde
`/register`, y pone nombre al hogar.

Imagen: `ghcr.io/nogcode/stoky:vNEXT` (**Linux amd64**), que el Compose de
esta versión fija por digest.

## Límites conocidos

* No se puede actualizar desde una alpha anterior.
* Solo hay imágenes para Linux amd64.
* No hay recuperación de contraseña por correo: la restablece quien administra
  el hogar.
* Las llaves de acceso solo funcionan en la primera dirección de `STOKY_URLS`.
* Los dueños de `data/` son los que ve Docker ejecutado como root. Con Docker
  sin root, con `userns-remap` o con SELinux activo no se ha probado.
* Una copia automática fallida solo se ve en `docker compose logs backup`, y
  con el disco lleno no se borra ninguna copia hasta que otra salga bien.
* Siguen pendientes las comprobaciones humanas con lector de pantalla, con
  Safari en iOS y en la tableta de cocina.

Consulta [estado](https://github.com/nogcode/stoky/blob/vNEXT/docs/STATUS.md)
y [seguridad](https://github.com/nogcode/stoky/blob/vNEXT/SECURITY.md).
Comunica los errores en [Issues](https://github.com/nogcode/stoky/issues), sin
secretos ni tickets con datos personales, y las vulnerabilidades por el
[formulario privado](https://github.com/nogcode/stoky/security/advisories/new).

## Verificación

La carpeta de la instalación se probó desde cero, con la imagen publicada de
`v0.2.0-alpha.1` (la aplicación no cambia en esto) y en un proyecto de Compose
aparte: `install.sh` sin root, con `sudo` rechazado, los dos comandos que
imprime ejecutados como root y una segunda ejecución que no cambió nada; los
tres contenedores sanos; un ticket subido que apareció en `data/uploads`; una
copia hecha con los comandos de la guía y restaurada en otra carpeta, con la
foto idéntica byte a byte; la carpeta parada, copiada como root a otro sitio y
arrancada allí con sus datos; y `docker compose down -v`, que solo borró el
volumen de la caché.

Las copias automáticas se probaron con Compose, en un proyecto aparte con
solo la base de datos y el servicio de copias: `docker compose up -d --wait`
terminó bien con una copia hecha; reiniciar el servicio no hizo otra copia;
arrancado antes que PostgreSQL, esperó a que aceptara conexiones y copió;
`docker stop` lo paró en 0,25 s; y con `STOKY_BACKUP_KEEP=0`,
`docker compose up --wait` falló a los 16 s con el contenedor sin
reiniciarse, marcado como no sano y con un error que nombra el ajuste en su
registro. Sin Compose, con la imagen de PostgreSQL de esta versión y las
mismas opciones que el servicio (usuario 70, sin capacidades, sistema de
archivos de solo lectura), una base de datos con las migraciones y algunas
filas se copió (45 016 bytes), dos reinicios no hicieron copias nuevas, y la
copia, restaurada con `pg_restore` en otra instancia, dio las mismas filas en
sus 19 tablas.

El inicio de sesión con el disco lleno se probó con la imagen de Valkey de
esta versión: cuando no puede guardar su copia en disco, rechazaba toda
escritura; con la opción que ahora lleva el Compose, las acepta.

## Qué ha cambiado

## English

> [!WARNING]
> **The database and the receipts move from Docker volumes to `data/`, in
> the installation's folder.** Under this release's `docker-compose.yml` an
> earlier installation does not find its data: `docker compose up` stops
> with `bind source path does not exist` until `install.sh` creates `data/`,
> and then it starts empty. Its volumes stay untouched. Install this release
> in a new folder.

### The installation's folder holds everything

The database and the receipts' photographs no longer live in Docker volumes,
away from the installation: they are in `data/`, beside `docker-compose.yml`,
and the guide's backups go to `backups/`, in the same folder. That folder is
the installation: to move it to another disk or host, stop it and copy it
whole, and `docker compose down -v` can no longer delete the database.
`install.sh` creates the directories with the owner each container needs and,
when not run as root, asks for it with `sudo`. No other user of the machine
can read them. The cache stays in a Docker volume: nothing in it needs
copying.

### Automatic database dumps

Stoky now dumps its database by itself once a day, into `data/backups`,
and keeps the newest 14; a restart neither brings the next dump forward nor
deletes older ones. Each dump is a whole,
consistent file even with Stoky running: copying `data/` is enough to carry
off a database that can be restored. How often and how many are set in
`.env`, with `STOKY_BACKUP_INTERVAL_HOURS` (`0` turns them off) and
`STOKY_BACKUP_KEEP`. They are the database alone: the receipts' photographs
still need the guide's full backup. They hold every account's data, so
encrypt them before they leave the server; the guide explains how to copy
them off and how to restore one. A folder prepared with a `master`
`install.sh` from before this needs
`sudo install -d -m 00700 -o 70 -g 70 data/backups` before
`docker compose up`, or this release's `install.sh` run again once
`docker-compose.yml`, `example.env` and `SHA256SUMS` have been replaced with
this release's, as the guide's upgrade does: with the earlier ones in the
folder it stops and changes nothing.

### Four fixed places in the phone's bar

The phone's bar always has the same four buttons in the same order:
**Home**, **Shopping**, **Inventory** and **Receipts**. It no longer changes
with what you opened before, and "More" is gone. Settings and the kitchen
screen are in your account, the circle at the top right, beside signing out.
On a tablet the bar on the left has the same four and the **Kitchen**, with
your account at its foot. On a computer the top bar goes from eight links to
those five, and Settings is in your account's circle. "Dashboard" is now
called **Home**.

### Products and Prices, inside Inventory and Shopping

Inventory has two views, **Stock** and **Products**, and Shopping two more,
**Lists** and **Prices**, side by side under the title. What you keep at home
and the catalogue of what you buy are in one place, and moving from one view
to the other is one tap. The addresses do not change: a saved link to
`/products` or `/prices` still goes where it went.

### Each screen's main action, always in the same place

On a phone and a tablet, what is done most on each screen is a large button
at the bottom right, by the thumb and always in the same spot: **Add to the
list** in Shopping, **Add stock** in Inventory, **Create a product** in
Products and **Upload a receipt** in Receipts. With one shopping list, "Add
to the list" takes you to it; with several or none, to your lists. On a
computer the button stays at the top, beside the title. In Shopping,
**Scan** stays at the very top, now outlined.

### Settings, ordered by what you came to do

Settings has the same settings as ever, grouped by task: **Organise the
house**, **How it looks and how it tells you**, **Security** and **Your
data**. Above them is a search: type a word and only the settings with it
in their name, their explanation or their group's name remain, accents or
not. Signing out is no longer here but in your account, from any screen.

### Passkeys for a phone app

If your household runs its own iOS or Android app, `STOKY_IOS_APPS` and
`STOKY_ANDROID_APPS`, in `.env`, say which may use your server's passkeys.
Unset, none may, and nothing changes in the browser. The guide explains what
to put there and what each needs.

### Receipts, shopping and stock, more reliable

* The list of receipts reaches the first one: **Load earlier receipts** brings
  those before the latest 50.
* Receipts uploaded together are read one after another, without swamping the
  server, and one that cannot be read is marked as failed instead of staying
  in progress.
* A receipt's lines keep the paper's order while you review them, and its
  prices are dated by the day of the purchase, not of the upload.
* "Add what is running low" makes a single list even when two people press it
  at once, and does not add kilos to a line written in grams.
* With no connection, a change that cannot be saved says so instead of
  waiting, and a barcode another product already has is explained.
* What you change in a product, a list or a receipt shows on every screen at
  once.
* Signing in still works when the disk is full.

A database created by an earlier `master` image cannot be used: the initial
migration has changed, so start with an empty one.

### Breaking changes

* **The database and the receipts are read from `data/`, not from volumes.**
  Under this release's `docker-compose.yml` an earlier installation does not
  start until `data/postgres` and `data/uploads` exist, and then starts
  empty. Its volumes, `stoky-release_postgres_data` and
  `stoky-release_uploads`, stay untouched until you delete them. While Stoky
  is an alpha there is no upgrade path: install this release in a new folder.

### Known limits and what was tested

No upgrade from an earlier alpha; Linux amd64 only; no password recovery by
email; passkeys only at the first `STOKY_URLS` address; `data/`'s owners are
those Docker run as root sees, and rootless Docker, `userns-remap` or an
enforcing SELinux is not tested; a failed automatic dump shows only in
`docker compose logs backup`, and a full disk frees no dump until one
succeeds. The human checks with a screen reader, Safari
on iOS and the kitchen tablet are still outstanding. The installation folder
was tested from scratch with `v0.2.0-alpha.1`'s published image in a separate
Compose project: `install.sh` without root, three healthy containers, an
uploaded receipt in `data/uploads`, a backup restored into another folder with
the photograph byte for byte, the folder moved and started again, and
`down -v` removing only the cache's volume. The automatic dumps were tested
under Compose, in a separate project with only the database and the dump
service: `up -d --wait` succeeded with a dump made, a restart made no new
one, started before PostgreSQL it waited for connections and dumped,
`docker stop` took 0.25 s, and with `STOKY_BACKUP_KEEP=0` `up --wait` failed
after 16 s on the container marked unhealthy, not restarting, its log naming
the setting. Without Compose, on this release's PostgreSQL image with the
service's own options, a migrated database dumped (45,016 bytes), two
restarts made no new dump, and the dump restored with `pg_restore` into
another instance with the same rows in all 19 tables.
