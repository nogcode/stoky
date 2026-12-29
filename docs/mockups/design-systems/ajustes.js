/**
 * Theme, palette and typeface of one prototype, chosen on its own.
 *
 * Loaded in <head>, after the system's own `opciones.js`, so the page never
 * paints in the wrong colours. It only writes three attributes on <html>, and
 * the system's CSS answers to them:
 *
 *   data-theme="light | dark"      always set: the device's choice, resolved
 *   data-paleta="<id>"             data-tipografia="<id>"
 *
 * Set by the query (`?tema=dark&paleta=x&tipografia=y`), by the prototype's own
 * "Apariencia" controls through `Ajustes.aplicar({ paleta: "x" })`, or by
 * `probador.html`, which cannot reach into a `file://` frame and so sends a
 * message. An "ajustes" event on `document` says something changed.
 */
(() => {
  const root = document.documentElement;
  const sistema = window.SISTEMAS[root.dataset.sistema];
  const validos = {
    tema: ["sistema", "light", "dark"],
    paleta: sistema.paletas.map((p) => p.id),
    tipografia: sistema.tipografias.map((t) => t.id),
  };
  const clave = `stoky-prototipo-${root.dataset.sistema}`;
  const noche = matchMedia("(prefers-color-scheme: dark)");
  const estado = {
    tema: "sistema",
    paleta: validos.paleta[0],
    tipografia: validos.tipografia[0],
  };

  function aplicar(cambios) {
    for (const [que, ids] of Object.entries(validos)) {
      if (ids.includes(cambios?.[que])) estado[que] = cambios[que];
    }
    const oscuro =
      estado.tema === "sistema" ? noche.matches : estado.tema === "dark";
    root.dataset.theme = oscuro ? "dark" : "light";
    root.dataset.paleta = estado.paleta;
    root.dataset.tipografia = estado.tipografia;
    document.dispatchEvent(new CustomEvent("ajustes", { detail: estado }));
  }

  // Storage can be switched off, and then the choice lasts as long as the page.
  let guardado = null;
  try {
    guardado = JSON.parse(localStorage.getItem(clave));
  } catch {}
  aplicar(guardado);
  aplicar(Object.fromEntries(new URLSearchParams(location.search)));

  document.addEventListener("ajustes", () => {
    try {
      localStorage.setItem(clave, JSON.stringify(estado));
    } catch {}
  });
  noche.addEventListener("change", () => aplicar());
  window.addEventListener("message", (event) => aplicar(event.data));
  window.Ajustes = { estado, sistema, aplicar };
})();
