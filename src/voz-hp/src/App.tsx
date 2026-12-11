/* VOZ HP — encuesta en línea (React). Guarda el borrador en el dispositivo y envía en anónimo. */
import { Fragment, useEffect, useState, type ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { CONFIG as CFG } from './config'
import Desplegable from './Desplegable'
import REACTIVOS from './reactivos.json'
import logoColor from './assets/img/hutchison-ports-color.svg'

type Reactivo = { id: string; texto: string; dominio: string; pol: string }
type Mod = 'A' | 'B' | 'C' | 'D'
/** Pasos: 'bienvenida' · 'datos' · 'A:intro' (pausa) · 'A:0'…'A:n' (un bloque por pantalla) · … · 'D:intro' · 'D' · 'cierre' */
type Paso = string
type Estado = {
  paso: Paso; consentimiento: boolean; datos: Record<string, string>
  resp: Record<string, string>; abiertas: Record<string, string>; ultimo?: Paso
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
  C: { nombre: 'Clima laboral', intro: 'Indica qué tan de acuerdo estás con cada afirmación. En la pregunta C43 elige un número del 0 al 5.' },
  D: { nombre: 'Preguntas abiertas', intro: 'Las preguntas de este apartado no tienen una calificación especifica y sus respuestas no representan una valoración cuantitativa. Sin embargo, son de gran importancia para conocer y comprender la percepción individual de cada colaborador respecto al clima laboral, el entorno de trabajo y el orgullo de pertenencia a Hutchison Ports.' },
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
type Dialogo = { titulo: string; texto: string | string[]; ok: string; cancelar?: string; alOk?: () => void; alCancelar?: () => void }
function Modal({ d, cerrar }: { d: Dialogo; cerrar: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { cerrar(); d.alCancelar?.() } }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [d, cerrar])
  return (
    <div className="dialogo-fondo" role="presentation">
      <div className="dialogo" role="dialog" aria-modal="true" aria-labelledby="dlg-t">
        <h2 id="dlg-t">{d.titulo}</h2>
        {Array.isArray(d.texto)
          ? <div className="dialogo-largo">{d.texto.map((t, i) => /^\d+\.\s/.test(t) || i === 0 ? <h3 key={i}>{t}</h3> : <p key={i}>{t}</p>)}</div>
          : <p>{d.texto}</p>}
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
 * Totalmente en desacuerdo, 0 = No aplica; C43 de 0 a 5. Lo no contestado no viaja.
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
  // pregunta que contestan las teclas (null = la primera sin responder del bloque)
  const [fila, setFila] = useState<string | null>(null)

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
    setMsg(''); setFila(null); window.scrollTo(0, 0)
  }
  const responde = (id: string, v: string) => { cambia(e => ({ ...e, resp: { ...e.resp, [id]: v } })) }
  const dato = (id: string, v: string) => cambia(e => ({ ...e, datos: { ...e.datos, [id]: v } }))
  const sigPaso = () => seq[Math.min(seq.length - 1, idx + 1)]

  // ---------- teclado: 1 a 6 contestan la primera pregunta sin responder del bloque (C43: 0 a 5) ----------
  const enBloque = (pm === 'A' || pm === 'B' || pm === 'C') && pr !== undefined && pr !== 'intro'
  const gAct = enBloque ? grupos(pm as 'A' | 'B' | 'C', datos)[Number(pr)] : undefined
  const opsDe = (id: string) => id === 'C43' ? Array.from({ length: 6 }, (_, n) => String(n)) : (id[0] === 'C' ? ACU : FREC).concat([NA])
  const activa = !gAct ? undefined
    : (fila && gAct.items.some(q => q.id === fila) ? fila : (gAct.items.find(q => resp[q.id] === undefined) ?? gAct.items[0]).id)
  /** Contesta y pasa las teclas a la pregunta siguiente del bloque. */
  function contesta(id: string, v: string, bajar: boolean) {
    responde(id, v)
    if (!gAct) return
    const items = gAct.items, i = items.findIndex(q => q.id === id)
    const sig = items[i + 1]
    setFila(sig ? sig.id : id)
    if (sig && bajar) requestAnimationFrame(() => document.getElementById('f-' + sig.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
  }
  useEffect(() => {
    if (dialogo) return
    const k = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement
      if (t && (t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && (t as HTMLInputElement).type === 'text'))) return
      // Enter: pasa a la siguiente pantalla (en bloques avisa si faltan preguntas). No si el foco está en un botón o enlace.
      if (e.key === 'Enter') {
        if (t && (t.tagName === 'BUTTON' || t.tagName === 'A')) return
        if (gAct || pr === 'intro') { e.preventDefault(); siguiente() }
        return
      }
      if (!gAct || !activa) return
      const items = gAct.items, i = items.findIndex(q => q.id === activa)
      // ← →: cambia la respuesta de la pregunta actual sin pasar a la siguiente
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const ops = opsDe(activa), k0 = ops.indexOf(resp[activa] ?? '')
        const j = k0 < 0 ? (e.key === 'ArrowRight' ? 0 : ops.length - 1) : Math.max(0, Math.min(ops.length - 1, k0 + (e.key === 'ArrowRight' ? 1 : -1)))
        e.preventDefault(); responde(activa, ops[j])
        return
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const j = Math.max(0, Math.min(items.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))
        e.preventDefault(); setFila(items[j].id)
        document.getElementById('f-' + items[j].id)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        return
      }
      if (!/^[0-9]$/.test(e.key)) return
      const n = Number(e.key), ops = opsDe(activa)
      const v = activa === 'C43' ? (n <= 5 ? String(n) : null) : n >= 1 && n <= ops.length ? ops[n - 1] : null
      if (v === null) return
      e.preventDefault()
      contesta(activa, v, true)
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
  const cabecera = (etiqueta: string, acciones?: ReactNode) => (
    <header className="cab">
      <div className="cab-barra">
        <img src={logoColor} alt="Hutchison Ports" /><span className="sep" />
        <span className="nom">VOZ HP</span><span className="der">Encuesta anónima y confidencial</span>
      </div>
      <div className="cab-linea" />
      <div className="avance">
        <span className="et">{etiqueta}</span>
        {acciones}
      </div>
    </header>
  )
  const nav = (sig?: string, extra?: ReactNode) => (
    <nav className="nav">
      {extra}
      <button className="btn btn-sec" type="button" onClick={() => ir(seq[Math.max(0, idx - 1)])}>Atrás</button>
      <button className="btn btn-prim" type="button" onClick={siguiente}>{sig || 'Siguiente'}</button>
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
            <p className="sub">Nadie en Hutchison Ports verá tus respuestas individuales. Responder es voluntario, pero tu opinión ayuda a mejorar las condiciones de trabajo de todas y todos.</p>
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
        {cabecera("Antes de empezar", nav("Empezar"))}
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
      </>
    )
  }

  /** Pausa entre módulos: qué se terminó, qué sigue, cuánto toma y con qué escala se responde. */
  /** Pausa antes de cada módulo: cabecera arriba, fondo blanco sin foto; sin barra inferior, los botones van con el texto. */
  function Pausa({ m }: { m: Mod }) {
    const gs = m === 'D' ? [] : grupos(m, datos)
    const escala = m === 'A' || m === 'B' ? FREC : m === 'C' ? ACU : null
    return (
      <>
      {cabecera(m === 'D' ? 'Para cerrar  ·  Preguntas abiertas' : 'Módulo ' + m + '  ·  ' + MOD[m].nombre)}
      <main className="pausa">
        <div className="pausa-dentro">
          <div>
            <h1>{m === 'D' ? 'Para cerrar' : 'Módulo ' + m}</h1>
            <h2>{MOD[m].nombre}</h2>
            <div className="regla" />
            <p className="lead">{MOD[m].intro}</p>
            {m === 'D' && <>
              <p className="sub">Se invita a responder con honestidad, apertura y libertad, tomando como referencia la experiencia personal de cada uno. Es importante que las respuestas reflejen el sentir y las vivencias propias, evitando hacer referencia a otras personas o emitir juicios sobre sus experiencias.</p>
              <p className="sub">La finalidad es dar voz a cada colaborador y obtener una perspectiva auténtica que contribuya a identificar áreas de oportunidad y fortalecer el entorno laboral.</p>
            </>}
            {m === 'C' && <p className="cambio"><b>Cambia la escala.</b> Hasta ahora respondiste con qué frecuencia te pasa algo; en este módulo indicarás qué tan de acuerdo estás con cada afirmación.</p>}
            {escala && <p className="escala-muestra" aria-label="Opciones de respuesta">{escala.map(o => <span key={o}>{o}</span>)}</p>}
            <div className="pausa-acciones">
              <button className="btn btn-prim" type="button" onClick={siguiente}>{m === 'D' ? 'Continuar' : 'Empezar módulo ' + m}</button>
              <button className="btn btn-sec" type="button" onClick={() => ir(seq[Math.max(0, idx - 1)])}>Atrás</button>
            </div>
          </div>
          <ol className="indice">
            {m === 'D'
              ? abiertasQ().map((q, i) => <li key={q.id}><span className="num">{String(i + 1).padStart(2, '0')}</span><span>{q.texto}</span></li>)
              : gs.map((g, i) => <li key={g.nombre}><span className="num">{String(i + 1).padStart(2, '0')}</span><span>{g.nombre}</span></li>)}
          </ol>
        </div>
      </main>
      </>
    )
  }

  /** Un bloque (dominio) del módulo por pantalla. La pregunta que contestan las teclas muestra sus números. */
  function Bloque({ m, i }: { m: 'A' | 'B' | 'C'; i: number }) {
    const gs = grupos(m, datos)
    const g = gs[i]
    if (!g) return null
    const ultimo = i === gs.length - 1
    const opcion = (q: Reactivo, o: string, k: number) => (
      <label className={'op' + (o === NA ? ' na' : '')} key={o}>
        <input className="oculto" type="radio" name={q.id} value={o} checked={resp[q.id] === o} onChange={() => contesta(q.id, o, false)} />
        <span>{q.id !== 'C43' && <kbd aria-hidden="true">{k + 1}</kbd>}<b>{o}</b></span>
      </label>
    )
    return (
      <>
        {cabecera('Módulo ' + m + '  ·  ' + MOD[m].nombre + '  ·  Bloque ' + (i + 1) + ' de ' + gs.length, nav(ultimo ? 'Terminar módulo ' + m : 'Siguiente bloque'))}
        <main className="pagina">
          <div className="tramos" aria-label={'Bloque ' + (i + 1) + ' de ' + gs.length}>
            {gs.map((x, k) => <span key={x.nombre} className={k < i ? 'hecho' : k === i ? 'actual' : ''} title={x.nombre} />)}
          </div>
          <p className="intro">{MOD[m].intro} <span className="teclas">Con el teclado: 1 a 6 para contestar{m === 'C' ? ' (en C43, del 0 al 5)' : ''}, ← → para cambiar la respuesta, ↑ ↓ para cambiar de pregunta y Enter para continuar.</span></p>
          <section className="bloque">
            <div className="bloque-cab">
              <h2>{g.nombre}</h2>
              {g.cond && <p className="nota">Aparece porque respondiste «Sí» en los datos de clasificación.</p>}
            </div>
            {g.items.map(q => (
              <div className={'fila' + (q.id === 'C43' ? ' enps' : '') + (q.id === activa ? ' activa' : '')} id={'f-' + q.id} key={q.id}>
                <span className="id">{q.id}</span><span className="txt" id={'t-' + q.id}>{q.texto}</span>
                {q.id === 'C43'
                  ? <div className="escala10-wrap">
                      <div className="escala10" role="radiogroup" aria-labelledby={'t-' + q.id}>{opsDe(q.id).map((o, k) => opcion(q, o, k))}</div>
                      <div className="escala10-pie"><span>0 = nada probable</span><span>5 = muy probable</span></div>
                    </div>
                  : <div className="ops" role="radiogroup" aria-labelledby={'t-' + q.id}>{opsDe(q.id).map((o, k) => opcion(q, o, k))}</div>}
              </div>
            ))}
          </section>
        </main>
      </>
    )
  }

  function Abiertas() {
    const qs = abiertasQ()
    return (
      <>
        {cabecera("Para cerrar  ·  Preguntas abiertas", nav("Enviar respuestas", msg ? <span className="mensaje">{msg}</span> : null))}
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
            <h1>¡Gracias por participar en VOZ HP!</h1>
            <div className="regla" />
            <p className="lead">Agradecemos tu tiempo, honestidad y disposición para compartir tu experiencia y percepción sobre el entorno laboral en Hutchison Ports.</p>
            <p className="sub">Tu participación es fundamental para conocer el sentir de nuestros colaboradores, identificar áreas de oportunidad y fortalecer un ambiente de trabajo positivo, saludable y alineado con nuestros valores institucionales.</p>
            <h2>¿Qué sigue?</h2>
            <p className="sub">Los resultados de este ejercicio serán integrados y analizados de manera general. La presentación de resultados está prevista para {CFG.RESULTADOS_FECHA}, a través de los canales institucionales correspondientes.</p>
            <h2>Estamos para escucharte.</h2>
            <p className="sub">Si necesitas orientación, acompañamiento o deseas compartir alguna situación que requiera atención, puedes comunicarte a través de los siguientes canales:</p>
            <p className="sub"><b>Línea de apoyo HP:</b> {CFG.APOYO_TELEFONO}<br /><b>Canal de atención:</b> {CFG.APOYO_CORREO}</p>
            <p className="sub">Gracias por contribuir a construir un mejor entorno laboral.</p>
            <p className="firma">VOZ HP  |  Tu experiencia cuenta, tu voz transforma.</p>
            <div className="pausa-acciones">
              <button type="button" className="btn btn-prim" onClick={() => { borrar(); setEstado({ ...NUEVO }); location.hash = '' }}>
                <ArrowLeft size={18} strokeWidth={2.2} aria-hidden="true" />Volver al inicio
              </button>
            </div>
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
