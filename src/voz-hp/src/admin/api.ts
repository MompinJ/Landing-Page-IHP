/**
 * Acceso de administración a Supabase, sin librerías: Auth (correo y contraseña) y REST.
 *
 * Quién puede leer lo decide la base de datos, no esta página: solo una cuenta confirmada cuyo correo
 * esté en `private.voz_admins` ve respuestas (ver supabase/voz-hp.sql y la migración voz_hp_admin).
 * La sesión se guarda en sessionStorage: se pierde al cerrar la pestaña, a propósito.
 */
import { CONFIG } from '../config'

const SB = CONFIG.SUPABASE
const K_SESION = 'voz-hp-admin-sesion'

export type Sesion = { access_token: string; refresh_token: string; expires_at: number; email: string }

export type Fila = {
  id: string; fecha: string
  area: string | null; nivel: string | null; antiguedad: string | null; turno: string | null
  contrato: string | null; edad: string | null; genero: string | null
  cargo: boolean | null; clientes: boolean | null
  respuestas: Record<string, number>; abiertas: Record<string, string>
}

export type ReactivoBD = {
  id: string; modulo: 'A' | 'B' | 'C' | 'D'; dominio: string | null
  escala: 'frecuencia' | 'acuerdo' | '0-10' | '0-5' | 'abierta'; polaridad: '+' | '−' | null
  invertido: boolean; condicion: 'cargo' | 'clientes' | null; orden: number; texto: string
}

export class ErrorAdmin extends Error {}

const base = { apikey: SB.CLAVE, 'Content-Type': 'application/json' }

function guarda(s: Sesion | null) {
  try { s ? sessionStorage.setItem(K_SESION, JSON.stringify(s)) : sessionStorage.removeItem(K_SESION) } catch { /* sin almacenamiento */ }
}
export function sesionGuardada(): Sesion | null {
  try { return JSON.parse(sessionStorage.getItem(K_SESION) || 'null') } catch { return null }
}

async function pideToken(cuerpo: object, tipo: 'password' | 'refresh_token'): Promise<Sesion> {
  const r = await fetch(`${SB.URL}/auth/v1/token?grant_type=${tipo}`, { method: 'POST', headers: base, body: JSON.stringify(cuerpo) })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) {
    if (r.status === 400 || r.status === 401) throw new ErrorAdmin('Correo o contraseña incorrectos.')
    if (r.status === 429) throw new ErrorAdmin('Demasiados intentos. Espera un minuto y vuelve a intentarlo.')
    throw new ErrorAdmin('No se pudo conectar con el servidor. Revisa tu conexión.')
  }
  const s: Sesion = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at ?? Math.floor(Date.now() / 1000) + (j.expires_in ?? 3600), email: j.user?.email ?? '' }
  guarda(s)
  return s
}

export const entrar = (email: string, password: string) => pideToken({ email: email.trim().toLowerCase(), password }, 'password')

/** Token vigente; lo renueva si le queda menos de un minuto. */
async function token(): Promise<string> {
  let s = sesionGuardada()
  if (!s) throw new ErrorAdmin('Tu sesión terminó. Vuelve a entrar.')
  if (s.expires_at - 60 < Date.now() / 1000) {
    try { s = await pideToken({ refresh_token: s.refresh_token }, 'refresh_token') } catch { guarda(null); throw new ErrorAdmin('Tu sesión terminó. Vuelve a entrar.') }
  }
  return s.access_token
}

export async function salir() {
  const s = sesionGuardada()
  guarda(null)
  if (s) await fetch(`${SB.URL}/auth/v1/logout`, { method: 'POST', headers: { ...base, Authorization: `Bearer ${s.access_token}` } }).catch(() => {})
}

async function rest(ruta: string, init: RequestInit = {}, rango?: [number, number]) {
  const h: Record<string, string> = { ...base, Authorization: `Bearer ${await token()}` }
  if (rango) { h['Range-Unit'] = 'items'; h.Range = `${rango[0]}-${rango[1]}` }
  const r = await fetch(`${SB.URL}/rest/v1/${ruta}`, { ...init, headers: { ...h, ...(init.headers as Record<string, string> || {}) } })
  if (r.status === 401) { guarda(null); throw new ErrorAdmin('Tu sesión terminó. Vuelve a entrar.') }
  if (!r.ok) throw new ErrorAdmin('No se pudieron leer los datos (' + r.status + ').')
  return r.json()
}

export const soyAdmin = async (): Promise<boolean> => (await rest('rpc/voz_soy_admin', { method: 'POST', body: '{}' })) === true

export const reactivos = (): Promise<ReactivoBD[]> => rest('voz_reactivos?select=*&order=orden')

/** Todas las respuestas, de mil en mil. */
export async function respuestas(): Promise<Fila[]> {
  const todas: Fila[] = []
  for (let i = 0; ; i += 1000) {
    const parte: Fila[] = await rest('voz_respuestas?select=*&order=fecha.asc,id.asc', {}, [i, i + 999])
    todas.push(...parte)
    if (parte.length < 1000) return todas
  }
}
