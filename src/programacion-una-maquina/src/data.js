// Problema 8 (Jacobs & Chase, 2019, p. 615). Unidades: dias.
// d negativo = la fecha prometida ya paso (el trabajo llega retrasado).
export const TRABAJOS = [
  { id: "A", p: 8, d: 12 },
  { id: "B", p: 3, d: 9 },
  { id: "C", p: 7, d: 8 },
  { id: "D", p: 1, d: 11 },
  { id: "E", p: 10, d: -10 },
  { id: "F", p: 6, d: 10 },
  { id: "G", p: 5, d: -8 },
  { id: "H", p: 4, d: 6 },
];

const byId = Object.fromEntries(TRABAJOS.map((t) => [t.id, t]));

// Programa una secuencia en una sola maquina sin tiempo ocioso
export function programar(orden) {
  let t = 0;
  const filas = orden.map((id) => {
    const { p, d } = byId[id];
    const inicio = t;
    t += p;
    return { id, p, d, inicio, fin: t, retraso: Math.max(0, t - d) };
  });
  const n = filas.length;
  const sumP = filas.reduce((s, f) => s + f.p, 0);
  const sumF = filas.reduce((s, f) => s + f.fin, 0);
  const sumT = filas.reduce((s, f) => s + f.retraso, 0);
  const tardios = filas.filter((f) => f.retraso > 0);
  return {
    orden,
    filas,
    n,
    sumP,
    sumF,
    sumT,
    cmax: t,
    flujoProm: sumF / n,
    retrasoProm: sumT / n,
    nTardios: tardios.length,
    retrasoMax: Math.max(...filas.map((f) => f.retraso)),
    utilizacion: sumP / t,
    trabajosProm: sumF / t,
  };
}

// a) TOB: de menor a mayor tiempo de procesamiento
export const ORDEN_TOB = [...TRABAJOS].sort((x, y) => x.p - y.p).map((t) => t.id);
// b) E y G fijos en 1.er y 2.o lugar; el resto lo mejor posible (TOB)
export const ORDEN_JEFE = ["E", "G", ...ORDEN_TOB.filter((id) => id !== "E" && id !== "G")];

export const TOB = programar(ORDEN_TOB);
export const JEFE = programar(ORDEN_JEFE);
// variante sugerida: los dos urgentes primero, pero el mas corto (G) antes que E
export const URG_TOB = programar(["G", "E", ...ORDEN_JEFE.slice(2)]);

// formato numerico con punto decimal
export const f2 = (x) => (Number.isInteger(x) ? String(x) : x.toFixed(2));
export const pct = (x) => `${(x * 100).toFixed(0)} %`;

export const COLORES = { tob: "#1A7FAE", jefe: "#D07A1E" };

export const REF_LIBRO = "Jacobs & Chase, 2019";
