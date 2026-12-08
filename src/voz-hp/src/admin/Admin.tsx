/**
 * Administración de VOZ HP: entrar con cuenta de Supabase y ver la lista de personas (anónimas, por folio)
 * con lo que contestó cada una. Cada respuesta, o todas, salen en PDF.
 *
 * Los PDF salen de la impresión del navegador («Guardar como PDF»): texto real y nítido, sin librerías.
 * Lo que se imprime es la hoja `.hoja-impresion`; el resto de la página se oculta al imprimir.
 * Iconos: lucide-react, los mismos del Gateway.
 */
import { ChevronLeft, ChevronRight, Download, LogOut, Search } from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import logoColor from '../assets/img/hutchison-ports-color.svg'
import * as api from './api'
import type { Fila, ReactivoBD } from './api'
import { aplica, CAMPOS, folio, fmtFecha, textoRespuesta, valorCampo } from './calculo'
import './admin.css'

const TRAZO = 2.2
const MOD_NOMBRE = { A: 'Módulo A · Factores de riesgo psicosocial', B: 'Módulo B · Entorno organizacional', C: 'Módulo C · Clima laboral' }

export default function Admin() {
  const [sesion, setSesion] = useState(api.sesionGuardada())
  const [estado, setEstado] = useState<'cargando' | 'listo' | 'sin-permiso' | 'error'>('cargando')
  const [error, setError] = useState('')
  const [filas, setFilas] = useState<Fila[]>([])
  const [cat, setCat] = useState<ReactivoBD[]>([])
  const [detalle, setDetalle] = useState<string | null>(null)
  const [imprimir, setImprimir] = useState<string[] | null>(null)

  async function cargar() {
    setEstado('cargando'); setError('')
    try {
      if (!(await api.soyAdmin())) { setEstado('sin-permiso'); return }
      const [rs, fs] = await Promise.all([api.reactivos(), api.respuestas()])
      setCat(rs); setFilas(fs); setEstado('listo')
    } catch (e) {
      if (!api.sesionGuardada()) { setSesion(null); return }
      setError((e as Error).message); setEstado('error')
    }
  }
  useEffect(() => { if (sesion) cargar() }, [sesion])
  useEffect(() => { document.title = 'VOZ HP · Administración' }, [])

  // Imprimir: monta la hoja, pone el título que el navegador usa como nombre del PDF y abre el diálogo.
  useEffect(() => {
    if (!imprimir) return
    const antes = document.title
    const una = imprimir.length === 1 ? filas.find(f => f.id === imprimir[0]) : null
    document.title = una ? `VOZ HP - Respuesta ${folio(una)}` : `VOZ HP - ${imprimir.length} respuestas ${new Date().toISOString().slice(0, 10)}`
    const fin = () => { setImprimir(null); document.title = antes }
    addEventListener('afterprint', fin, { once: true })
    const t = setTimeout(() => print(), 150)
    return () => { clearTimeout(t); removeEventListener('afterprint', fin) }
  }, [imprimir])

  if (!sesion) return <Entrar alEntrar={setSesion} />

  const salir = async () => { await api.salir(); setSesion(null); setFilas([]); setCat([]) }

  let cuerpo: ReactNode
  if (estado === 'cargando') cuerpo = <p className="adm-estado">Cargando respuestas…</p>
  else if (estado === 'sin-permiso') cuerpo = (
    <div className="adm-estado">
      <h1>Tu cuenta no tiene acceso</h1>
      <p>Entraste como {sesion.email}, pero ese correo no está en la lista de administración de VOZ HP. Pide a quien administra el proyecto que lo agregue.</p>
    </div>
  )
  else if (estado === 'error') cuerpo = (
    <div className="adm-estado"><h1>No se pudieron cargar los datos</h1><p>{error}</p><button className="btn btn-prim" type="button" onClick={cargar}>Reintentar</button></div>
  )
  else {
    const f = detalle ? filas.find(x => x.id === detalle) : null
    cuerpo = f
      ? <Detalle f={f} cat={cat} volver={() => { setDetalle(null); scrollTo(0, 0) }} alPdf={() => setImprimir([f.id])} />
      : <Lista filas={filas} cat={cat} ver={id => { setDetalle(id); scrollTo(0, 0) }} alPdf={setImprimir} />
  }

  return (
    <div className="adm">
      <header className="cab adm-cab">
        <div className="cab-barra">
          <img src={logoColor} alt="Hutchison Ports" /><span className="sep" />
          <span className="nom">VOZ HP</span><span className="adm-et">Administración</span>
          <span className="der">{sesion.email}</span>
          <button className="btn btn-sec btn-chico" type="button" onClick={salir} aria-label="Salir"><LogOut size={16} strokeWidth={TRAZO} aria-hidden="true" /><span className="txt-salir">Salir</span></button>
        </div>
        <div className="cab-linea" />
      </header>
      <main className="pagina adm-pagina">{cuerpo}</main>
      {imprimir && createPortal(
        <div className="hoja-impresion">
          {imprimir.map(id => { const f = filas.find(x => x.id === id)!; return <div className="hoja" key={id}><Detalle f={f} cat={cat} impreso /></div> })}
        </div>, document.body)}
    </div>
  )
}

// ---------- entrar ----------
function Entrar({ alEntrar }: { alEntrar: (s: api.Sesion) => void }) {
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [msg, setMsg] = useState('')
  const [ocupado, setOcupado] = useState(false)
  useEffect(() => { document.title = 'VOZ HP · Administración' }, [])
  async function enviar(e: FormEvent) {
    e.preventDefault(); setMsg(''); setOcupado(true)
    try { alEntrar(await api.entrar(correo, clave)) } catch (err) { setMsg((err as Error).message) } finally { setOcupado(false) }
  }
  return (
    <main className="bienvenida menu">
      <section className="lado">
        <img className="logo" src={logoColor} alt="Hutchison Ports" />
        <div className="centro">
          <h1 className="h1-adm">Administración</h1><h2>VOZ HP</h2><div className="regla" />
          <p className="sub">Solo para RH y el Comité VOZ HP. Entra con la cuenta que te dieron de alta.</p>
          <form className="adm-login" onSubmit={enviar}>
            <label className="campo-texto"><span>Correo</span>
              <input type="email" autoComplete="username" required value={correo} onChange={e => setCorreo(e.target.value)} /></label>
            <label className="campo-texto"><span>Contraseña</span>
              <input type="password" autoComplete="current-password" required value={clave} onChange={e => setClave(e.target.value)} /></label>
            {msg && <p className="adm-error" role="alert">{msg}</p>}
            <div className="acciones-bien">
              <button className="btn btn-prim" type="submit" disabled={ocupado}>{ocupado ? 'Entrando…' : 'Entrar'}</button>
              <a className="link" href="#">Volver al inicio</a>
            </div>
          </form>
        </div>
        <p className="pie-bien">Hutchison Ports  ·  Recursos Humanos  ·  Comité VOZ HP</p>
      </section>
      <div className="foto" role="img" aria-label="Grúa de muelle de Hutchison Ports al anochecer" />
    </main>
  )
}

/** Cuántos de los reactivos que le tocaban contestó (las abiertas aparte). */
function contestadas(f: Fila, cat: ReactivoBD[]) {
  const suyas = cat.filter(q => q.modulo !== 'D' && aplica(q, f))
  return { si: suyas.filter(q => f.respuestas[q.id] !== undefined).length, de: suyas.length }
}

// ---------- lista ----------
function Lista({ filas, cat, ver, alPdf }: { filas: Fila[]; cat: ReactivoBD[]; ver: (id: string) => void; alPdf: (ids: string[]) => void }) {
  const [buscar, setBuscar] = useState('')
  const todas = useMemo(() => [...filas].reverse(), [filas])
  const vis = todas.filter(f => !buscar || folio(f).includes(buscar.trim().toUpperCase()))
  return (
    <div>
      <div className="adm-titulo">
        <div>
          <h1>Respuestas</h1>
          <p className="intro">{filas.length} {filas.length === 1 ? 'persona respondió' : 'personas respondieron'}. Cada una tiene un folio al azar; no hay nombre ni nada que la identifique.</p>
        </div>
        <button className="btn btn-prim" type="button" disabled={!vis.length} onClick={() => alPdf(vis.map(f => f.id))}>
          <Download size={18} strokeWidth={TRAZO} aria-hidden="true" />
          {vis.length === filas.length ? 'Descargar todas en PDF' : `Descargar ${vis.length} en PDF`}
        </button>
      </div>
      <label className="campo-texto buscar"><span>Buscar folio</span>
        <span className="con-icono"><Search size={18} strokeWidth={TRAZO} aria-hidden="true" /><input value={buscar} onChange={e => setBuscar(e.target.value)} placeholder="Ej. 3F9A12BC" /></span>
      </label>
      {vis.length === 0 ? <p className="adm-vacio">{filas.length ? 'Ningún folio coincide.' : 'Aún no hay respuestas.'}</p> : (
        <div className="tabla-scroll">
          <table className="tabla-res tabla-lista">
            <thead><tr><th>Folio</th><th>Fecha</th><th>Nivel del puesto</th><th>Antigüedad</th><th>Turno</th><th>Género</th><th className="num">Contestadas</th><th><span className="oculto">Abrir</span></th></tr></thead>
            <tbody>{vis.map(f => {
              const c = contestadas(f, cat)
              return (
                <tr key={f.id} onClick={() => ver(f.id)}>
                  <td className="folio">{folio(f)}</td><td>{fmtFecha(f.fecha)}</td><td>{f.nivel ?? '—'}</td><td>{f.antiguedad ?? '—'}</td><td>{f.turno ?? '—'}</td><td>{f.genero ?? '—'}</td>
                  <td className="num">{c.si} de {c.de}</td>
                  <td className="abrir"><button type="button" aria-label={`Ver respuesta ${folio(f)}`} onClick={e => { e.stopPropagation(); ver(f.id) }}><ChevronRight size={18} strokeWidth={TRAZO} /></button></td>
                </tr>
              )
            })}</tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ---------- una respuesta ----------
function Detalle({ f, cat, volver, alPdf, impreso }: { f: Fila; cat: ReactivoBD[]; volver?: () => void; alPdf?: () => void; impreso?: boolean }) {
  const porModulo = (m: 'A' | 'B' | 'C') => {
    const grupos: { dominio: string; items: ReactivoBD[] }[] = []
    for (const q of cat) {
      if (q.modulo !== m || !aplica(q, f)) continue
      const d = q.dominio || 'Global'
      let g = grupos.find(x => x.dominio === d)
      if (!g) grupos.push(g = { dominio: d, items: [] })
      g.items.push(q)
    }
    return grupos
  }
  const abiertas = cat.filter(q => q.modulo === 'D')
  return (
    <article className="detalle">
      {impreso && <div className="impreso-cab"><img src={logoColor} alt="Hutchison Ports" /><span>VOZ HP · Respuesta individual · Uso confidencial</span></div>}
      {!impreso && <button className="link volver" type="button" onClick={volver}><ChevronLeft size={18} strokeWidth={TRAZO} aria-hidden="true" />Volver a la lista</button>}
      <div className="adm-titulo">
        <div>
          <h1>Folio {folio(f)}</h1>
          <p className="intro">Enviada el {fmtFecha(f.fecha)} · instrumento VOZ HP rev1</p>
        </div>
        {!impreso && <button className="btn btn-prim" type="button" onClick={alPdf}><Download size={18} strokeWidth={TRAZO} aria-hidden="true" />Descargar PDF</button>}
      </div>

      <dl className="clasif">
        {CAMPOS.map(c => <div key={c.clave}><dt>{c.nombre}</dt><dd>{valorCampo(f, c.clave)}</dd></div>)}
      </dl>

      {(['A', 'B', 'C'] as const).map(m => (
        <section className="det-modulo" key={m}>
          <h2>{MOD_NOMBRE[m]}</h2>
          {porModulo(m).map(g => (
            <div className="det-dominio" key={g.dominio}>
              <h3>{g.dominio}</h3>
              <table className="tabla-det">
                <tbody>{g.items.map(q => {
                  const v = f.respuestas[q.id]
                  return (
                    <tr key={q.id} className={v === undefined ? 'sin' : ''}>
                      <td className="id">{q.id}</td>
                      <td className="txt">{q.texto.replace(/^\(R\)\s*/, '')}</td>
                      <td className="resp">{textoRespuesta(q, v)}</td>
                    </tr>
                  )
                })}</tbody>
              </table>
            </div>
          ))}
        </section>
      ))}

      <section className="det-modulo">
        <h2>Preguntas abiertas</h2>
        {abiertas.map((q, k) => (
          <div className="det-abierta" key={q.id}>
            <h3>{k + 1}. {q.texto}</h3>
            <p className={f.abiertas[q.id] ? '' : 'sin'}>{f.abiertas[q.id] || 'Sin respuesta'}</p>
          </div>
        ))}
      </section>
    </article>
  )
}
