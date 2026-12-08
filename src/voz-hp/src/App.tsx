/* VOZ HP — encuesta en línea (React). Guarda el borrador en el dispositivo y envía en anónimo. */
import { Fragment, useEffect, useState, type ReactNode } from 'react'
import { CONFIG as CFG } from './config'
import Desplegable from './Desplegable'
import { ChevronLeft, ChevronRight, List, Zap } from 'lucide-react'
import REACTIVOS from './reactivos.json'
import logoColor from './assets/img/hutchison-ports-color.svg'
import fotoA from './assets/img/pausa-A.jpg'
import fotoB from './assets/img/pausa-B.jpg'
import fotoC from './assets/img/pausa-C.jpg'
import fotoD from './assets/img/pausa-D.jpg'

const FOTO_PAUSA = { A: fotoA, B: fotoB, C: fotoC, D: fotoD }

type Reactivo = { id: string; texto: string; dominio: string; pol: string }
type Mod = 'A' | 'B' | 'C' | 'D'
/** Pasos: 'bienvenida' · 'datos' · 'A:intro' (pausa) · 'A:0'…'A:n' (un bloque por pantalla) · … · 'D:intro' · 'D' · 'cierre' */
type Paso = string
type Estado = {
  paso: Paso; consentimiento: boolean; datos: Record<string, string>
  resp: Record<string, string>; abiertas: Record<string, string>; ultimo?: Paso
  /** Modo rápido: una pregunta por pantalla, avanza sola al contestar. */
  rapido?: boolean
}

// La marca (R) de C37 es para calificar, no para quien responde (instrumento, sección 3).
const Q = (REACTIVOS as Reactivo[]).map(q => ({ ...q, texto: q.texto.replace(/^\(R\)\s*/, '') }))
const CLAVE = 'voz-hp-borrador-v1'
const FREC = ['Siempre', 'Casi siempre', 'Algunas veces', 'Casi nunca', 'Nunca']
const ACU = ['Totalmente de acuerdo', 'De acuerdo', 'Ni de acuerdo ni en desacuerdo', 'En desacuerdo', 'Totalmente en desacuerdo']
const NA = 'No aplica'
const NOMBRES: Record<string, string> = {
  'Condiciones en el ambiente': 'Condiciones en el ambiente de trabajo',
  'Pertenencia e inestabilidad': 'Sentido de pertenencia e inestabilidad',
  Global: 'Satisfacción, recomendación y permanencia',
}
const MOD: Record<Mod, { nombre: string; intro: string }> = {
  A: { nombre: 'Factores de riesgo psicosocial', intro: 'Elige la opción que mejor describa tu experiencia en los últimos 12 meses. Si una pregunta no aplica a tu puesto, marca «No aplica».' },
  B: { nombre: 'Entorno organizacional', intro: 'Elige la opción que mejor describa tu experiencia en los últimos 12 meses.' },
  C: { nombre: 'Clima laboral', intro: 'Indica qué tan de acuerdo estás con cada afirmación. En la pregunta C43 elige un número del 0 al 10.' },
  D: { nombre: 'Preguntas abiertas', intro: 'Son opcionales y no se califican. Por favor, no escribas nombres de personas.' },
}
const NUEVO: Estado = { paso: 'bienvenida', consentimiento: false, datos: {}, resp: {}, abiertas: {} }

function cargar(): Estado | null { try { return JSON.parse(localStorage.getItem(CLAVE) || 'null') } catch { return null } }
function guardar(e: Estado) { try { localStorage.setItem(CLAVE, JSON.stringify(e)) } catch { /* sin almacenamiento */ } }
function borrar() { try { localStorage.removeItem(CLAVE) } catch { /* sin almacenamiento */ } }

// ---------- reactivos visibles ----------
function delModulo(m: string, datos: Record<string, string>) {
  return Q.filter(q => {
    if (m === 'A' && /^AS\d/.test(q.id)) return datos.cargo === 'Sí'
    if (m === 'A' && /^AC\d/.test(q.id)) return datos.clientes === 'Sí'
    return new RegExp('^' + m + '\\d+$').test(q.id)
  })
}
type Grupo = { nombre: string; cond: boolean; items: Reactivo[] }
function grupos(m: string, datos: Record<string, string>) {
  const gs: Grupo[] = []
  delModulo(m, datos).forEach(q => {
    const cond = /^A[SC]\d/.test(q.id)
    const nombre = cond
      ? (q.id.startsWith('AS') ? 'Si tienes personal a tu cargo' : 'Si atiendes a clientes o usuarios')
      : (NOMBRES[(q.dominio || '').replace('Global eNPS o Índice neto de Recomendación del Empleado.', 'Global')] || q.dominio)
    if (!gs.length || gs[gs.length - 1].nombre !== nombre) gs.push({ nombre, cond, items: [] })
    gs[gs.length - 1].items.push(q)
  })
  return gs
}
const abiertasQ = () => Q.filter(q => /^D\d$/.test(q.id))

/** Secuencia completa de pantallas; depende de los datos (bloques condicionales del módulo A). */
function secuencia(datos: Record<string, string>): Paso[] {
  const s: Paso[] = ['bienvenida', 'datos']
  for (const m of ['A', 'B', 'C'] as const) {
    s.push(m + ':intro')
    grupos(m, datos).forEach((_, i) => s.push(m + ':' + i))
  }
  s.push('D:intro', 'D', 'cierre')
  return s
}
/** Lleva un paso guardado (también de la versión anterior, «A», «B»…) a uno que exista. */
function normaliza(p: string | undefined, datos: Record<string, string>): Paso {
  const seq = secuencia(datos)
  if (!p) return 'bienvenida'
  if (seq.includes(p)) return p
  if (/^[ABC]$/.test(p)) return p + ':intro'
  const m = /^([ABC]):\d+$/.exec(p)
  if (m) return m[1] + ':intro'
  return 'bienvenida'
}

function inicial(): Estado {
  const e = { ...NUEVO, ...(cargar() || {}) }
  // vista previa: #paso=A:2 abre directo esa pantalla (solo para revisar el diseño)
  const pv = /paso=([\w:]+)/.exec(location.hash)
  if (pv) e.paso = pv[1]
  e.paso = normaliza(e.paso, e.datos)
  if (e.ultimo) e.ultimo = normaliza(e.ultimo, e.datos)
  return e
}

// ---------- diálogo ----------
type Dialogo = { titulo: string; texto: string; ok: string; cancelar?: string; alOk?: () => void; alCancelar?: () => void }
function Modal({ d, cerrar }: { d: Dialogo; cerrar: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { cerrar(); d.alCancelar?.() } }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [d, cerrar])
  return (
    <div className="dialogo-fondo" role="presentation">
      <div className="dialogo" role="dialog" aria-modal="true" aria-labelledby="dlg-t">
        <h2 id="dlg-t">{d.titulo}</h2>
        <p>{d.texto}</p>
        <div className="acciones">
          {d.cancelar && <button className="btn btn-sec" type="button" onClick={() => { cerrar(); d.alCancelar?.() }}>{d.cancelar}</button>}
          <button className="btn btn-prim" type="button" autoFocus onClick={() => { cerrar(); d.alOk?.() }}>{d.ok}</button>
        </div>
      </div>
    </div>
  )
}

/**
 * Una encuesta como fila de `public.voz_respuestas` (ver supabase/voz-hp.sql).
 * Se guarda la POSICIÓN de la opción: 1 = Siempre / Totalmente de acuerdo … 5 = Nunca /
 * Totalmente en desacuerdo, 0 = No aplica; C43 de 0 a 10. Lo no contestado no viaja.
 * Sin hora, nombre ni nada que identifique: la fecha la pone el servidor.
 */
function filaSupabase(d: Record<string, string>, resp: Record<string, string>, abiertas: Record<string, string>) {
  const respuestas: Record<string, number> = {}
  for (const [id, v] of Object.entries(resp)) {
    if (v === undefined || v === '') continue
    if (id === 'C43') { respuestas[id] = Number(v); continue }
    if (v === NA) { respuestas[id] = 0; continue }
    const k = (id[0] === 'C' ? ACU : FREC).indexOf(v)
    if (k >= 0) respuestas[id] = k + 1
  }
  const ab: Record<string, string> = {}
  for (const [id, t] of Object.entries(abiertas)) { const x = (t || '').trim().slice(0, 2000); if (x) ab[id] = x }
  const sino = (v?: string) => (v === 'Sí' ? true : v === 'No' ? false : null)
  return {
    area: d.area ?? null, nivel: d.nivel ?? null, antiguedad: d.antiguedad ?? null, turno: d.turno ?? null,
    contrato: d.contrato ?? null, edad: d.edad ?? null, genero: d.genero ?? null,
    cargo: sino(d.cargo), clientes: sino(d.clientes),
    respuestas, abiertas: ab,
  }
}

export default function App() {
  const [estado, setEstado] = useState<Estado>(inicial)
  const [dialogo, setDialogo] = useState<Dialogo | null>(null)
  const [msg, setMsg] = useState('')
  // pregunta actual del modo rápido dentro del bloque (-1 = la primera sin contestar)
  const [qi, setQi] = useState(-1)

  const { datos, resp, abiertas, paso } = estado
  const seq = secuencia(datos)
  const idx = Math.max(0, seq.indexOf(paso))
  const [pm, pr] = paso.split(':') as [string, string | undefined]
  const hechas = Object.keys(resp).filter(k => resp[k] !== undefined && resp[k] !== '').length

  useEffect(() => { if (paso !== 'cierre' || hechas) guardar(estado) }, [estado, paso, hechas])
  useEffect(() => {
    const t = paso === 'bienvenida' ? 'Bienvenida' : paso === 'datos' ? 'Antes de empezar' : paso === 'cierre' ? 'Gracias' : pm === 'D' ? 'Preguntas abiertas' : 'Módulo ' + pm
    document.title = 'VOZ HP · ' + t
  }, [paso, pm])
  // alto real de la cabecera fija, para que el encabezado de cada bloque se pegue justo debajo
  useEffect(() => {
    const cab = document.querySelector<HTMLElement>('.cab')
    if (!cab) return
    const fija = () => document.documentElement.style.setProperty('--cab-h', cab.offsetHeight + 'px')
    fija()
    const ro = new ResizeObserver(fija); ro.observe(cab)
    return () => ro.disconnect()
  }, [paso])

  const cambia = (f: (e: Estado) => Estado) => setEstado(e => f(e))
  const ir = (p: Paso) => {
    cambia(e => ({ ...e, paso: p, ultimo: p !== 'bienvenida' && p !== 'cierre' ? p : e.ultimo }))
    setMsg(''); setQi(-1); window.scrollTo(0, 0)
  }
  const responde = (id: string, v: string) => { cambia(e => ({ ...e, resp: { ...e.resp, [id]: v } })) }
  const dato = (id: string, v: string) => cambia(e => ({ ...e, datos: { ...e.datos, [id]: v } }))
  const sigPaso = () => seq[Math.min(seq.length - 1, idx + 1)]

  // ---------- modo rápido ----------
  const enBloque = (pm === 'A' || pm === 'B' || pm === 'C') && pr !== undefined && pr !== 'intro'
  const gAct = enBloque ? grupos(pm as 'A' | 'B' | 'C', datos)[Number(pr)] : undefined
  const opsDe = (id: string) => id === 'C43' ? Array.from({ length: 11 }, (_, n) => String(n)) : (id[0] === 'C' ? ACU : FREC).concat([NA])
  const qiAct = (() => {
    if (!gAct) return 0
    if (qi >= 0) return Math.min(qi, gAct.items.length - 1)
    const k = gAct.items.findIndex(q => resp[q.id] === undefined)
    return k < 0 ? 0 : k
  })()
  /** Contesta en modo rápido y pasa a la siguiente sin contestar; al cerrar el bloque, al siguiente paso. */
  function eligeRapido(id: string, v: string) {
    responde(id, v)
    if (!gAct) return
    const items = gAct.items
    const k = items.findIndex(q => q.id === id)
    const falta = (j: number) => j !== k && resp[items[j].id] === undefined
    let sig = -1
    for (let j = k + 1; j < items.length; j++) if (falta(j)) { sig = j; break }
    if (sig < 0) for (let j = 0; j < k; j++) if (falta(j)) { sig = j; break }
    setTimeout(() => { if (sig >= 0) setQi(sig); else ir(sigPaso()) }, 260)
  }
  useEffect(() => {
    if (!estado.rapido || !gAct || dialogo) return
    const q = gAct.items[qiAct]
    const k = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const ops = opsDe(q.id)
      if (/^[0-9]$/.test(e.key)) {
        const n = Number(e.key)
        const v = q.id === 'C43' ? String(n) : n >= 1 && n <= ops.length ? ops[n - 1] : null
        if (v !== null) { e.preventDefault(); eligeRapido(q.id, v) }
      } else if (e.key === 'ArrowLeft' && qiAct > 0) setQi(qiAct - 1)
      else if (e.key === 'ArrowRight' && qiAct < gAct.items.length - 1) setQi(qiAct + 1)
    }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  })

  function siguiente() {
    if ((pm === 'A' || pm === 'B' || pm === 'C') && pr !== undefined && pr !== 'intro') {
      const g = grupos(pm, datos)[Number(pr)]
      const f = (g ? g.items : []).filter(q => resp[q.id] === undefined).map(q => q.id)
      if (f.length) {
        const primero = () => document.getElementById('f-' + f[0])?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        setDialogo({
          titulo: 'Te faltan ' + f.length + (f.length === 1 ? ' pregunta' : ' preguntas'),
          texto: 'Aún no respondes todas las preguntas de este bloque. ¿Quieres continuar de todos modos?',
          ok: 'Continuar', cancelar: 'Revisar', alOk: () => ir(sigPaso()), alCancelar: primero,
        })
        return
      }
    }
    if (paso === 'D') return enviar()
    ir(sigPaso())
  }

  function enviar() {
    const d: Record<string, string> = {}
    Object.keys(datos).forEach(k => { if (datos[k]) d[k] = datos[k] })
    const listo = () => { borrar(); setEstado({ ...NUEVO, paso: 'cierre' }); setMsg(''); window.scrollTo(0, 0) }
    const sb = CFG.SUPABASE
    if (!sb.ACTIVO) {
      // modo prueba: descarga la fila tal cual se mandaría a Supabase
      const fila = filaSupabase(d, resp, abiertas)
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([JSON.stringify(fila, null, 2)], { type: 'application/json' }))
      a.download = 'voz-hp-respuesta-prueba.json'; document.body.appendChild(a); a.click(); a.remove()
      return listo()
    }
    setMsg('Enviando…')
    fetch(`${sb.URL}/rest/v1/${sb.TABLA}`, {
      method: 'POST',
      headers: { apikey: sb.CLAVE, Authorization: `Bearer ${sb.CLAVE}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(filaSupabase(d, resp, abiertas)),
    })
      .then(r => { if (!r.ok) throw new Error(String(r.status)); listo() })
      .catch(() => setMsg('No se pudo enviar. Revisa tu conexión e inténtalo de nuevo; tus respuestas siguen guardadas.'))
  }

  // ---------- piezas comunes ----------
  const cabecera = (etiqueta: string) => (
    <header className="cab">
      <div className="cab-barra">
        <img src={logoColor} alt="Hutchison Ports" /><span className="sep" />
        <span className="nom">VOZ HP</span><span className="der">Encuesta anónima y confidencial</span>
      </div>
      <div className="cab-linea" />
      <div className="avance">
        <span className="et">{etiqueta}</span>
      </div>
    </header>
  )
  const nav = (sig?: string, extra?: ReactNode) => (
    <nav className="nav">
      <button className="btn btn-sec" type="button" onClick={() => ir(seq[Math.max(0, idx - 1)])}>Atrás</button>
      <span className="guardado">Tus respuestas se guardan automáticamente en este dispositivo.</span>
      {extra}
      <button className="btn btn-prim der" type="button" onClick={siguiente}>{sig || 'Siguiente'}</button>
    </nav>
  )

  // ---------- pantallas ----------
  function Bienvenida() {
    return (
      <main className="bienvenida">
        <section className="lado">
          <img className="logo" src={logoColor} alt="Hutchison Ports" />
          <div className="centro">
            <h1>VOZ HP</h1><h2>Tu experiencia cuenta</h2><div className="regla" />
            <p className="lead">Una encuesta anónima y confidencial para conocer cómo es trabajar en Hutchison Ports. No hay respuestas buenas ni malas: piensa en tu experiencia de los últimos 12 meses.</p>
            <p className="sub">Nadie en HP verá tus respuestas individuales. Responder es voluntario, pero tu opinión ayuda a mejorar las condiciones de trabajo de todas y todos.</p>
            <label className="consent">
              <input className="oculto" type="checkbox" checked={estado.consentimiento} onChange={e => cambia(s => ({ ...s, consentimiento: e.target.checked }))} />
              <span className="casilla" />
              <span>He leído el aviso de privacidad y acepto participar de forma voluntaria.</span>
            </label>
            <div className="acciones-bien">
              <button className="btn btn-prim" type="button" disabled={!estado.consentimiento} onClick={() => ir(hechas ? (estado.ultimo || 'datos') : 'datos')}>{hechas ? 'Continuar' : 'Comenzar'}</button>
              <a className="link" href="#aviso" onClick={e => { e.preventDefault(); setDialogo({ titulo: 'Aviso de privacidad', texto: CFG.AVISO_PRIVACIDAD, ok: 'Entendido' }) }}>Leer aviso de privacidad</a>
              <a className="link" href="#">Volver al inicio</a>
            </div>
          </div>
          <p className="pie-bien">Hutchison Ports  ·  Recursos Humanos  ·  Comité VOZ HP</p>
        </section>
        <div className="foto" role="img" aria-label="Grúa de muelle de Hutchison Ports al anochecer" />
      </main>
    )
  }

  function Datos() {
    const sel = (id: string, lab: string, ops: string[]) => (
      <div className="campo">
        <span className="lab" id={'l-' + id}>{lab}</span>
        <Desplegable id={id} etiquetaId={'l-' + id} valor={datos[id] || ''} opciones={ops} alCambiar={v => dato(id, v)} />
      </div>
    )
    const seg = (id: string, lab: string) => (
      <div className="campo">
        <span className="lab" id={'l-' + id}>{lab}</span>
        <div className="segmento" role="radiogroup" aria-labelledby={'l-' + id}>
          {['Sí', 'No'].map(o => (
            <label key={o}><input className="oculto" type="radio" name={id} value={o} checked={datos[id] === o} onChange={() => dato(id, o)} /><span>{o}</span></label>
          ))}
        </div>
      </div>
    )
    const areas = CFG.AREAS.length ? CFG.AREAS : ['Lista de áreas pendiente']
    return (
      <>
        {cabecera("Antes de empezar")}
        <main className="pagina">
          <h1>Antes de empezar</h1>
          <p className="intro">Todos los datos son opcionales y se agrupan en rangos amplios para que nadie sea identificable. Solo sirven para comparar grupos.</p>
          <div className="campos">
            {sel('area', 'Área o dirección', areas)}
            {sel('nivel', 'Nivel del puesto', ['Operativo', 'Administrativo', 'Supervisión o coordinación', 'Gerencia o dirección'])}
            {sel('antiguedad', 'Antigüedad', ['Menos de 1 año', '1 a 3 años', '4 a 9 años', '10 años o más'])}
            {sel('turno', 'Turno', ['Matutino', 'Vespertino', 'Nocturno', 'Mixto o rotativo'])}
            {sel('contrato', 'Tipo de contratación', ['Por tiempo indeterminado', 'Por tiempo determinado u obra'])}
            {sel('edad', 'Grupo de edad', ['18–29', '30–44', '45–59', '60 o más'])}
            {sel('genero', 'Género', ['Mujer', 'Hombre', 'Otro', 'Prefiero no decirlo'])}
            {seg('cargo', '¿Tienes personal a tu cargo?')}
            {seg('clientes', '¿Atiendes a clientes o usuarios?')}
          </div>
          <p className="aviso">Si respondes «Sí» en personal a cargo o en atención a clientes, aparecerán algunas preguntas adicionales sobre esas tareas.</p>
        </main>
        {nav("Empezar")}
      </>
    )
  }

  /** Pausa entre módulos: qué se terminó, qué sigue, cuánto toma y con qué escala se responde. */
  /** Pausa antes de cada módulo: foto a pantalla completa, sin barras; los botones van con el texto. */
  function Pausa({ m }: { m: Mod }) {
    const gs = m === 'D' ? [] : grupos(m, datos)
    const escala = m === 'A' || m === 'B' ? FREC : m === 'C' ? ACU : null
    return (
      <main className="pausa" style={{ backgroundImage: `url(${FOTO_PAUSA[m]})` }}>
        <div className="pausa-marca">
          <img src={logoColor} alt="Hutchison Ports" /><span className="sep" /><span className="nom">VOZ HP</span>
        </div>
        <div className="pausa-dentro">
          <div>
            <h1>{m === 'D' ? 'Para cerrar' : 'Módulo ' + m}</h1>
            <h2>{MOD[m].nombre}</h2>
            <div className="regla" />
            <p className="lead">{MOD[m].intro}</p>
            {m === 'C' && <p className="cambio"><b>Cambia la escala.</b> Hasta ahora respondiste con qué frecuencia te pasa algo; en este módulo indicarás qué tan de acuerdo estás con cada afirmación.</p>}
            {escala && <p className="escala-muestra" aria-label="Opciones de respuesta">{escala.map(o => <span key={o}>{o}</span>)}</p>}
            <div className="pausa-acciones">
              <button className="btn btn-blanco" type="button" onClick={siguiente}>{m === 'D' ? 'Continuar' : 'Empezar módulo ' + m}</button>
              <button className="btn btn-linea" type="button" onClick={() => ir(seq[Math.max(0, idx - 1)])}>Atrás</button>
            </div>
          </div>
          <ol className="indice">
            {m === 'D'
              ? abiertasQ().map((q, i) => <li key={q.id}><span className="num">{String(i + 1).padStart(2, '0')}</span><span>{q.texto}</span></li>)
              : gs.map((g, i) => <li key={g.nombre}><span className="num">{String(i + 1).padStart(2, '0')}</span><span>{g.nombre}</span></li>)}
          </ol>
        </div>
      </main>
    )
  }

  /** Un bloque (dominio) del módulo por pantalla: en lista, o una pregunta a la vez en modo rápido. */
  function Bloque({ m, i }: { m: 'A' | 'B' | 'C'; i: number }) {
    const gs = grupos(m, datos)
    const g = gs[i]
    if (!g) return null
    const ultimo = i === gs.length - 1
    const rapido = !!estado.rapido
    const vista = (
      <div className="vista" role="radiogroup" aria-label="Cómo quieres responder">
        <button type="button" role="radio" aria-checked={!rapido} className={!rapido ? 'sel' : ''} onClick={() => cambia(e => ({ ...e, rapido: false }))}>
          <List size={16} strokeWidth={2.4} aria-hidden="true" />Lista
        </button>
        <button type="button" role="radio" aria-checked={rapido} className={rapido ? 'sel' : ''} onClick={() => { setQi(-1); cambia(e => ({ ...e, rapido: true })) }}>
          <Zap size={16} strokeWidth={2.4} aria-hidden="true" />Modo rápido
        </button>
      </div>
    )
    const opcion = (q: Reactivo, o: string, k: number, clase: string) => (
      <label className={clase + (o === NA ? ' na' : '')} key={o}>
        <input className="oculto" type="radio" name={q.id} value={o} checked={resp[q.id] === o} onChange={() => rapido ? eligeRapido(q.id, o) : responde(q.id, o)} />
        <span>{clase === 'rap-op' && <kbd>{q.id === 'C43' ? o : k + 1}</kbd>}<b>{o}</b></span>
      </label>
    )
    let cuerpo: ReactNode
    if (rapido) {
      const q = g.items[qiAct]
      const n10 = q.id === 'C43'
      cuerpo = (
        <section className="rapido">
          <h2 className="rap-bloque">{g.nombre}</h2>
          <div className="rap-puntos" aria-label={'Pregunta ' + (qiAct + 1) + ' de ' + g.items.length}>
            {g.items.map((x, k) => (
              <button type="button" key={x.id} className={(k === qiAct ? 'actual ' : '') + (resp[x.id] !== undefined ? 'hecha' : '')} onClick={() => setQi(k)} aria-label={'Ir a la pregunta ' + (k + 1)} />
            ))}
          </div>
          <div className="rap-tarjeta" key={q.id}>
            <p className="rap-num">Pregunta {qiAct + 1} de {g.items.length}<span>{q.id}</span></p>
            <h2 className="rap-txt" id={'t-' + q.id}>{q.texto}</h2>
            <div className={'rap-ops' + (n10 ? ' diez' : '')} role="radiogroup" aria-labelledby={'t-' + q.id}>
              {opsDe(q.id).map((o, k) => opcion(q, o, k, 'rap-op'))}
            </div>
            {n10 && <div className="escala10-pie"><span>0 = nada probable</span><span>10 = muy probable</span></div>}
            <div className="rap-pie">
              <button type="button" className="link-ic" disabled={qiAct === 0} onClick={() => setQi(qiAct - 1)}><ChevronLeft size={18} strokeWidth={2.4} aria-hidden="true" />Anterior</button>
              <span className="rap-ayuda">{n10 ? 'Elige un número del 0 al 10' : 'También puedes usar las teclas 1 a ' + opsDe(q.id).length}</span>
              <button type="button" className="link-ic" disabled={qiAct === g.items.length - 1} onClick={() => setQi(qiAct + 1)}>Saltar<ChevronRight size={18} strokeWidth={2.4} aria-hidden="true" /></button>
            </div>
          </div>
        </section>
      )
    } else {
      cuerpo = (
        <section className="bloque">
          <div className="bloque-cab">
            <h2>{g.nombre}</h2>
            {g.cond && <p className="nota">Aparece porque respondiste «Sí» en los datos de clasificación.</p>}
          </div>
          {g.items.map(q => (
            <div className={'fila' + (q.id === 'C43' ? ' enps' : '')} id={'f-' + q.id} key={q.id}>
              <span className="id">{q.id}</span><span className="txt" id={'t-' + q.id}>{q.texto}</span>
              {q.id === 'C43'
                ? <div className="escala10-wrap">
                    <div className="escala10" role="radiogroup" aria-labelledby={'t-' + q.id}>{opsDe(q.id).map((o, k) => opcion(q, o, k, 'op'))}</div>
                    <div className="escala10-pie"><span>0 = nada probable</span><span>10 = muy probable</span></div>
                  </div>
                : <div className="ops" role="radiogroup" aria-labelledby={'t-' + q.id}>{opsDe(q.id).map((o, k) => opcion(q, o, k, 'op'))}</div>}
            </div>
          ))}
        </section>
      )
    }
    return (
      <>
        {cabecera('Módulo ' + m + '  ·  ' + MOD[m].nombre + '  ·  Bloque ' + (i + 1) + ' de ' + gs.length)}
        <main className="pagina">
          <div className="bloque-top">
            <div>
              <div className="tramos" aria-label={'Bloque ' + (i + 1) + ' de ' + gs.length}>
                {gs.map((x, k) => <span key={x.nombre} className={k < i ? 'hecho' : k === i ? 'actual' : ''} title={x.nombre} />)}
              </div>
              <p className="intro">{MOD[m].intro}</p>
            </div>
            {vista}
          </div>
          {cuerpo}
        </main>
        {nav(ultimo ? 'Terminar módulo ' + m : 'Siguiente bloque')}
      </>
    )
  }

  function Abiertas() {
    const qs = abiertasQ()
    return (
      <>
        {cabecera("Para cerrar  ·  Preguntas abiertas")}
        <main className="pagina">
          <h1>En tus palabras</h1>
          <p className="intro">Son opcionales y no se califican. Por favor, no escribas nombres de personas.</p>
          <div className="abiertas">
            {qs.map((q, i) => {
              const v = abiertas[q.id] || ''
              return (
                <div key={q.id}>
                  <label htmlFor={q.id}>{i + 1}.  {q.texto}</label>
                  <textarea id={q.id} maxLength={1000} placeholder="Escribe aquí…" value={v}
                    onChange={e => { const t = e.target.value; cambia(s => ({ ...s, abiertas: { ...s.abiertas, [q.id]: t } })) }} />
                  <p className="cuenta"><span>{v.length}</span> / 1 000 caracteres</p>
                </div>
              )
            })}
          </div>
        </main>
        {nav("Enviar respuestas", msg ? <span className="mensaje">{msg}</span> : null)}
      </>
    )
  }

  function Cierre() {
    return (
      <main className="cierre">
        <div className="foto" role="img" aria-label="Grúa de muelle de Hutchison Ports al anochecer" />
        <section className="lado">
          <img className="logo" src={logoColor} alt="Hutchison Ports" />
          <div className="centro">
            <h1>¡Gracias por tu voz!</h1>
            <div className="regla" />
            <p className="lead">Tus respuestas son anónimas. Compartiremos contigo los resultados.</p>
          </div>
          <p className="pie-bien">Hutchison Ports  ·  Recursos Humanos  ·  Comité VOZ HP</p>
        </section>
      </main>
    )
  }

  // Las pantallas se llaman como funciones (no como <Componente/>) para que React no las desmonte
  // en cada tecla: así el foco de los textarea y selects no se pierde.
  const pantalla = paso === 'bienvenida' ? Bienvenida()
    : paso === 'datos' ? Datos()
    : pr === 'intro' ? Pausa({ m: pm as Mod })
    : (pm === 'A' || pm === 'B' || pm === 'C') && pr !== undefined ? Bloque({ m: pm, i: Number(pr) })
    : paso === 'D' ? Abiertas()
    : Cierre()

  return <Fragment>{pantalla}{dialogo && <Modal d={dialogo} cerrar={() => setDialogo(null)} />}</Fragment>
}
