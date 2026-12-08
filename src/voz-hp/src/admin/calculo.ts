/**
 * Calificación de VOZ HP, tal cual la sección 6 del instrumento rev1.
 *
 * Valores guardados (ver supabase/voz-hp.sql): 1 = Siempre / Totalmente de acuerdo … 5 = Nunca /
 * Totalmente en desacuerdo, 0 = No aplica, C43 de 0 a 10. Lo no contestado no viene.
 *
 *  · A y B, riesgo por reactivo 0–4: en (+) Siempre = 4 … Nunca = 0; en (−) al revés.
 *    Índice = suma / (4 × reactivos contestados) × 100. «No aplica» y vacíos se excluyen.
 *    Resultado de un grupo = promedio de los índices individuales, solo con 8 respuestas o más.
 *  · C, clima por reactivo 1–5: Totalmente de acuerdo = 5; C37 invertido.
 *    % favorable = respuestas 4 o 5 entre todas las de la dimensión.
 *  · eNPS (C43): % de 9–10 menos % de 0–6.
 */
import type { Fila, ReactivoBD } from './api'

export const MINIMO_GRUPO = 8

export const FREC = ['Siempre', 'Casi siempre', 'Algunas veces', 'Casi nunca', 'Nunca']
export const ACU = ['Totalmente de acuerdo', 'De acuerdo', 'Ni de acuerdo ni en desacuerdo', 'En desacuerdo', 'Totalmente en desacuerdo']

export type Estado = 'bien' | 'aviso' | 'serio' | 'critico'

export function nivelRiesgo(i: number): { nombre: string; estado: Estado } {
  if (i < 25) return { nombre: 'Nulo', estado: 'bien' }
  if (i < 40) return { nombre: 'Bajo', estado: 'bien' }
  if (i < 50) return { nombre: 'Medio', estado: 'aviso' }
  if (i < 65) return { nombre: 'Alto', estado: 'serio' }
  return { nombre: 'Muy alto', estado: 'critico' }
}
export function nivelClima(p: number): { nombre: string; estado: Estado } {
  if (p >= 80) return { nombre: 'Fortaleza', estado: 'bien' }
  if (p >= 70) return { nombre: 'Satisfactorio', estado: 'bien' }
  if (p >= 60) return { nombre: 'Atención', estado: 'aviso' }
  if (p >= 50) return { nombre: 'Área de oportunidad', estado: 'serio' }
  return { nombre: 'Crítico', estado: 'critico' }
}

/** Texto de la opción elegida, tal como la vio quien respondió. */
export function textoRespuesta(q: ReactivoBD, v: number | undefined): string {
  if (v === undefined) return 'Sin respuesta'
  if (q.escala === '0-10') return String(v)
  if (v === 0) return 'No aplica'
  return (q.escala === 'acuerdo' ? ACU : FREC)[v - 1] ?? String(v)
}
export function riesgo(q: ReactivoBD, v: number | undefined): number | null {
  if (v === undefined || v < 1 || v > 5 || (q.modulo !== 'A' && q.modulo !== 'B')) return null
  return q.polaridad === '+' ? 5 - v : q.polaridad === '−' ? v - 1 : null
}
export function clima(q: ReactivoBD, v: number | undefined): number | null {
  if (v === undefined || v < 1 || v > 5 || q.escala !== 'acuerdo') return null
  return q.invertido ? v : 6 - v
}
/** ¿Le tocaba este reactivo a esta persona? Los de jefatura y atención a clientes son condicionales. */
export function aplica(q: ReactivoBD, f: Fila) {
  return q.condicion === 'cargo' ? f.cargo === true : q.condicion === 'clientes' ? f.clientes === true : true
}

export const folio = (f: Fila) => f.id.slice(0, 8).toUpperCase()

export type Catalogo = { todos: ReactivoBD[]; porId: Map<string, ReactivoBD>; dominios: Record<'A' | 'B' | 'C', string[]> }
export function catalogo(rs: ReactivoBD[]): Catalogo {
  const dominios = { A: [] as string[], B: [] as string[], C: [] as string[] }
  for (const q of rs) {
    if (q.modulo === 'D' || !q.dominio || q.escala === '0-10') continue
    const l = dominios[q.modulo]
    if (!l.includes(q.dominio)) l.push(q.dominio)
  }
  return { todos: rs, porId: new Map(rs.map(q => [q.id, q])), dominios }
}

const prom = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null)

/** Índices de UNA persona. */
export type Individual = {
  dominio: Record<string, number | null>        // A y B: índice 0–100; C: % favorable
  moduloA: number | null; moduloB: number | null; favC: number | null; enps: number | null
}
export function individual(f: Fila, cat: Catalogo): Individual {
  const sumas: Record<string, [number, number]> = {}
  const mod = { A: [0, 0], B: [0, 0], C: [0, 0] } as Record<'A' | 'B' | 'C', [number, number]>
  for (const [id, v] of Object.entries(f.respuestas)) {
    const q = cat.porId.get(id)
    if (!q || q.modulo === 'D' || !q.dominio) continue
    const r = riesgo(q, v), c = clima(q, v)
    const s = (sumas[q.dominio] ??= [0, 0])
    if (r !== null) { s[0] += r; s[1] += 4; mod[q.modulo as 'A' | 'B'][0] += r; mod[q.modulo as 'A' | 'B'][1] += 4 }
    if (c !== null) { s[0] += c >= 4 ? 1 : 0; s[1] += 1; mod.C[0] += c >= 4 ? 1 : 0; mod.C[1] += 1 }
  }
  const dominio: Record<string, number | null> = {}
  for (const [d, [a, b]] of Object.entries(sumas)) dominio[d] = b ? (a / b) * 100 : null
  const pct = ([a, b]: [number, number]) => (b ? (a / b) * 100 : null)
  const e = f.respuestas.C43
  return { dominio, moduloA: pct(mod.A), moduloB: pct(mod.B), favC: pct(mod.C), enps: e === undefined ? null : e }
}

export type DimC = { dominio: string; fav: number; neu: number; desf: number; n: number }
export type Resultado = {
  n: number; desde: string | null; hasta: string | null
  dominioAB: Record<'A' | 'B', { dominio: string; indice: number | null; n: number }[]>
  moduloA: number | null; moduloB: number | null
  dimC: DimC[]; favC: number | null
  enps: number | null; nEnps: number
  alertaA42A43: number            // personas con algo distinto de «Nunca» en A42 o A43
  violenciaPct: number | null     // % con algo distinto de «Nunca» en A41–A44
}

export function resultado(filas: Fila[], cat: Catalogo): Resultado {
  const ind = filas.map(f => individual(f, cat))
  const dominioAB = { A: [], B: [] } as Resultado['dominioAB']
  for (const m of ['A', 'B'] as const) for (const d of cat.dominios[m]) {
    const xs = ind.map(i => i.dominio[d]).filter((x): x is number => x != null)
    dominioAB[m].push({ dominio: d, indice: prom(xs), n: xs.length })
  }
  const dimC: DimC[] = cat.dominios.C.map(d => {
    let fav = 0, neu = 0, desf = 0
    for (const f of filas) for (const [id, v] of Object.entries(f.respuestas)) {
      const q = cat.porId.get(id)
      if (!q || q.dominio !== d) continue
      const c = clima(q, v)
      if (c === null) continue
      if (c >= 4) fav++; else if (c === 3) neu++; else desf++
    }
    const n = fav + neu + desf
    return { dominio: d, n, fav: n ? (fav / n) * 100 : 0, neu: n ? (neu / n) * 100 : 0, desf: n ? (desf / n) * 100 : 0 }
  })
  let cFav = 0, cN = 0
  for (const x of dimC) { cFav += (x.fav / 100) * x.n; cN += x.n }
  const e = filas.map(f => f.respuestas.C43).filter((x): x is number => x !== undefined)
  const enps = e.length ? ((e.filter(x => x >= 9).length - e.filter(x => x <= 6).length) / e.length) * 100 : null
  const noNunca = (f: Fila, id: string) => { const v = f.respuestas[id]; return v !== undefined && v >= 1 && v <= 4 }
  const conViol = filas.filter(f => ['A41', 'A42', 'A43', 'A44'].some(id => noNunca(f, id))).length
  const fechas = filas.map(f => f.fecha).sort()
  return {
    n: filas.length, desde: fechas[0] ?? null, hasta: fechas[fechas.length - 1] ?? null,
    dominioAB,
    moduloA: prom(ind.map(i => i.moduloA).filter((x): x is number => x != null)),
    moduloB: prom(ind.map(i => i.moduloB).filter((x): x is number => x != null)),
    dimC, favC: cN ? (cFav / cN) * 100 : null,
    enps, nEnps: e.length,
    alertaA42A43: filas.filter(f => noNunca(f, 'A42') || noNunca(f, 'A43')).length,
    violenciaPct: filas.length ? (conViol / filas.length) * 100 : null,
  }
}

export type Prioridad = { modulo: 'A' | 'B' | 'C'; dominio: string; valor: number; nivel: string; estado: Estado }
/** Criterios de priorización del instrumento: Alto o Muy alto en A/B; menos de 60 % favorable en C. */
export function prioridades(r: Resultado): Prioridad[] {
  const p: Prioridad[] = []
  for (const m of ['A', 'B'] as const) for (const d of r.dominioAB[m]) if (d.indice != null && d.indice >= 50) p.push({ modulo: m, dominio: d.dominio, valor: d.indice, ...nivelRiesgoN(d.indice) })
  for (const d of r.dimC) if (d.n && d.fav < 60) p.push({ modulo: 'C', dominio: d.dominio, valor: d.fav, ...nivelClimaN(d.fav) })
  const gravedad = (x: Prioridad) => ({ critico: 3, serio: 2, aviso: 1, bien: 0 })[x.estado]
  return p.sort((a, b) => gravedad(b) - gravedad(a))
}
export function fortalezas(r: Resultado): DimC[] {
  return [...r.dimC].filter(d => d.n && d.fav >= 70).sort((a, b) => b.fav - a.fav).slice(0, 5)
}
const nivelRiesgoN = (i: number) => { const n = nivelRiesgo(i); return { nivel: n.nombre, estado: n.estado } }
const nivelClimaN = (p: number) => { const n = nivelClima(p); return { nivel: n.nombre, estado: n.estado } }

export const CAMPOS: { clave: keyof Fila; nombre: string }[] = [
  { clave: 'area', nombre: 'Área o dirección' }, { clave: 'nivel', nombre: 'Nivel del puesto' },
  { clave: 'antiguedad', nombre: 'Antigüedad' }, { clave: 'turno', nombre: 'Turno' },
  { clave: 'contrato', nombre: 'Tipo de contratación' }, { clave: 'edad', nombre: 'Grupo de edad' },
  { clave: 'genero', nombre: 'Género' }, { clave: 'cargo', nombre: 'Personal a cargo' }, { clave: 'clientes', nombre: 'Atiende clientes' },
]
export function valorCampo(f: Fila, c: keyof Fila): string {
  const v = f[c]
  if (v === true) return 'Sí'
  if (v === false) return 'No'
  return (v as string | null) || 'Sin dato'
}

export const fmt = (x: number | null | undefined, dec = 0) => (x == null ? '—' : x.toFixed(dec))
export const fmtFecha = (s: string | null) => {
  if (!s) return '—'
  const [a, m, d] = s.split('-').map(Number)
  return `${d} ${['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][m - 1]} ${a}`
}
