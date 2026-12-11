/**
 * Cómo leer una fila de `voz_respuestas` (ver supabase/voz-hp.sql).
 *
 * Valores guardados: 1 = Siempre / Totalmente de acuerdo … 5 = Nunca / Totalmente en desacuerdo,
 * 0 = No aplica, C43 de 0 a 5. Lo no contestado no viene.
 * La calificación del instrumento (sección 6) vive en la vista `voz_respuestas_largo` de Supabase.
 */
import type { Fila, ReactivoBD } from './api'

export const FREC = ['Siempre', 'Casi siempre', 'Algunas veces', 'Casi nunca', 'Nunca']
export const ACU = ['Totalmente de acuerdo', 'De acuerdo', 'Ni de acuerdo ni en desacuerdo', 'En desacuerdo', 'Totalmente en desacuerdo']

/** Texto de la opción elegida, tal como la vio quien respondió. */
export function textoRespuesta(q: ReactivoBD, v: number | undefined): string {
  if (v === undefined) return 'Sin respuesta'
  if (q.escala === '0-10' || q.escala === '0-5') return `${v} de 5`  // C43 en 0 a 5 desde la rev2 (2026-12-11)
  if (v === 0) return 'No aplica'
  return (q.escala === 'acuerdo' ? ACU : FREC)[v - 1] ?? String(v)
}

/** ¿Le tocaba este reactivo a esta persona? Los de jefatura y atención a clientes son condicionales. */
export function aplica(q: ReactivoBD, f: Fila) {
  return q.condicion === 'cargo' ? f.cargo === true : q.condicion === 'clientes' ? f.clientes === true : true
}

export const folio = (f: Fila) => f.id.slice(0, 8).toUpperCase()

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

export const fmtFecha = (s: string | null) => {
  if (!s) return '—'
  const [a, m, d] = s.split('-').map(Number)
  return `${d} ${['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][m - 1]} ${a}`
}
