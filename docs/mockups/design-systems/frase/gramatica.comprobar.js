/* The sentences, checked: `bun docs/mockups/design-systems/frase/gramatica.comprobar.js`.
   A wrong agreement is a visual bug here, and a screenshot does not show it. */
import { strict as assert } from "node:assert";
Object.assign(globalThis, { window: globalThis });
await import("../fixture.js");
await import("./gramatica.js");

const { STOKY, Gramatica: G } = globalThis;
const di = (id, cambios) =>
  G.entera({ ...STOKY.productos.find((p) => p.id === id), ...cambios });

const casos = [
  [
    di("leche"),
    "Leche entera, en la nevera quedan 2 litros y faltan 4 para tener 6. Caducan el domingo.",
  ],
  [
    di("leche", { stock: 1 }),
    "Leche entera, en la nevera queda 1 litro y faltan 5 para tener 6. Caduca el domingo.",
  ],
  [
    di("leche", { stock: 5 }),
    "Leche entera, en la nevera quedan 5 litros y falta 1 para tener 6. Caducan el domingo.",
  ],
  [
    di("leche", { stock: 6 }),
    "Leche entera, en la nevera hay 6 litros y con 6 basta. Caducan el domingo.",
  ],
  [
    di("leche", { stock: 5.5 }),
    "Leche entera, en la nevera quedan 5,5 litros y faltan 0,5 para tener 6. Caducan el domingo.",
  ],
  [
    di("leche", { stock: 0.5 }),
    "Leche entera, en la nevera quedan 0,5 litros y faltan 5,5 para tener 6. Caducan el domingo.",
  ],
  [
    di("cafe"),
    "Café molido natural, no queda nada y faltan 2 paquetes. Va en la despensa.",
  ],
  [
    di("detergente"),
    "Detergente líquido, no queda nada y falta 1 botella. Va en el trastero.",
  ],
  [
    di("aceite"),
    "Aceite de oliva virgen extra, en la despensa queda 1 litro y falta 1 para tener 2. Caduca en octubre.",
  ],
  [
    di("espinacas"),
    "Espinacas, en la nevera queda 1 bolsa y caducó anteayer. A la basura.",
  ],
  [
    di("espinacas", { stock: 2 }),
    "Espinacas, en la nevera quedan 2 bolsas y caducaron anteayer. A la basura.",
  ],
  [di("espinacas", { stock: 0 }), "Espinacas, no queda nada. Va en la nevera."],
  [
    di("pollo"),
    "Pechuga de pollo, en la nevera quedan 600 gramos y caducan hoy. No tiene mínimo.",
  ],
  [
    di("yogur"),
    "Yogur natural, en la nevera quedan 4 y caducan mañana. Con 4 basta.",
  ],
  [
    di("yogur", { stock: 3 }),
    "Yogur natural, en la nevera quedan 3 y caducan mañana. Falta 1 para tener 4.",
  ],
  [
    di("huevos"),
    "Huevos frescos, en la nevera quedan 24 y caducan el viernes. Con 12 basta.",
  ],
  [
    di("queso"),
    "Queso manchego curado, en la nevera hay 1 cuña y con 1 basta. Caduca el 19 de enero.",
  ],
  [
    di("papel"),
    "Papel higiénico, en el trastero hay 3 paquetes y con 1 basta.",
  ],
  [
    di("arroz"),
    "Arroz redondo, en la despensa hay 5 kilos y con 2 basta. Caducan en febrero de 2028.",
  ],
  [
    di("arroz", { ubicacion: "Garaje", stock: 1.5 }),
    "Arroz redondo, en «Garaje» quedan 1,5 kilos y faltan 500 gramos para tener 2 kilos. Caducan en febrero de 2028.",
  ],
];
for (const [dice, debe] of casos) assert.equal(dice, debe);
// The fixture's own state and the one worked out here have to be the same.
for (const p of STOKY.productos) assert.equal(G.estado(p), p.estado, p.id);
assert.equal(G.cantidad("6 L"), "6 litros");
assert.equal(G.cantidad("1 L"), "1 litro");
assert.equal(G.cantidad("2 paquetes"), "2 paquetes");
assert.equal(G.cantidad("Huevos frescos 12u"), "Huevos frescos 12 unidades");
assert.equal(G.precio("0,85 €/L"), "0,85\u00a0€ por\u00a0litro");
assert.equal(G.precio("7,90 €/botella"), "7,90\u00a0€ por\u00a0botella");
console.log(`✓ ${casos.length} frases`);
