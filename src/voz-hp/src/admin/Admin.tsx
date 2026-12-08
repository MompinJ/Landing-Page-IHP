/**
 * Administración de VOZ HP: entrar con cuenta de Supabase, ver resultados calificados como dice el
 * instrumento, revisar cada respuesta anónima por folio y sacar PDFs (resumen y por respuesta).
 *
 * Los PDF salen de la impresión del navegador («Guardar como PDF»): texto real y nítido, sin librerías.
 * Lo que se imprime es la hoja `.hoja-impresion`; el resto de la página se oculta al imprimir.
 */
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import logoColor from '../assets/img/hutchison-ports-color.svg'
import Desplegable from '../Desplegable'
import * as api from './api'
import type { Fila, ReactivoBD } from './api'
import {
  aplica, CAMPOS, catalogo, clima, folio, fmt, fmtFecha, fortalezas, individual, MINIMO_GRUPO, nivelClima,
  nivelRiesgo, prioridades, resultado, riesgo, textoRespuesta, valorCampo, type Catalogo, type Estado, type Resultado,
} from './calculo'
import './admin.css'

type Vista = 'resumen' | 'respuestas' | 'comentarios'
type Imprimir = { tipo: 'resumen' } | { tipo: 'respuestas'; ids: string[] } | null

const MOD_NOMBRE = { A: 'Módulo A · Factores de riesgo psicosocial', B: 'Módulo B · Entorno organizacional', C: 'Módulo C · Clima laboral' }

export default function Admin() {
  const [sesion, setSesion] = useState(api.sesionGuardada())
  const [estado, setEstado] = useState<'cargando' | 'listo' | 'sin-permiso' | 'error'>('cargando')
  const [error, setError] = useState('')
  const [filas, setFilas] = useState<Fila[]>([])
  const [cat, setCat] = useState<Catalogo | null>(null)
  const [vista, setVista] = useState<Vista>('resumen')
  const [detalle, setDetalle] = useState<string | null>(null)
  const [imprimir, setImprimir] = useState<Imprimir>(null)

  async function cargar() {
    setEstado('cargando'); setError('')
    try {
      if (!(await api.soyAdmin())) { setEstado('sin-permiso'); return }
      const [rs, fs] = await Promise.all([api.reactivos(), api.respuestas()])
      setCat(catalogo(rs)); setFilas(fs); setEstado('listo')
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
    document.title = imprimir.tipo === 'resumen' ? `VOZ HP - Resultados ${hoy()}`
      : imprimir.ids.length === 1 ? `VOZ HP - Respuesta ${filas.find(f => f.id === imprimir.ids[0]) ? folio(filas.find(f => f.id === imprimir.ids[0])!) : ''}`
      : `VOZ HP - ${imprimir.ids.length} respuestas ${hoy()}`
    const fin = () => { setImprimir(null); document.title = antes }
    addEventListener('afterprint', fin, { once: true })
    const t = setTimeout(() => print(), 150)
    return () => { clearTimeout(t); removeEventListener('afterprint', fin) }
  }, [imprimir])

  if (!sesion) return <Entrar alEntrar={setSesion} />

  const salir = async () => { await api.salir(); setSesion(null); setFilas([]); setCat(null) }
  const cabecera = (
    <header className="cab adm-cab">
      <div className="cab-barra">
        <img src={logoColor} alt="Hutchison Ports" /><span className="sep" />
        <span className="nom">VOZ HP</span><span className="adm-et">Administración</span>
        <span className="der">{sesion.email}</span>
        <button className="btn btn-sec btn-chico" type="button" onClick={salir}>Salir</button>
      </div>
      <div className="cab-linea" />
      {estado === 'listo' && (
        <nav className="adm-tabs" aria-label="Secciones">
          {(['resumen', 'respuestas', 'comentarios'] as Vista[]).map(v => (
            <button key={v} type="button" className={vista === v ? 'activa' : ''} aria-current={vista === v ? 'page' : undefined}
              onClick={() => { setVista(v); setDetalle(null); scrollTo(0, 0) }}>
              {{ resumen: 'Resultados', respuestas: `Respuestas (${filas.length})`, comentarios: 'Comentarios' }[v]}
            </button>
          ))}
        </nav>
      )}
    </header>
  )

  let cuerpo: ReactNode
  if (estado === 'cargando') cuerpo = <p className="adm-estado">Cargando respuestas…</p>
  else if (estado === 'sin-permiso') cuerpo = (
    <div className="adm-estado">
      <h1>Tu cuenta no tiene acceso</h1>
      <p>Entraste como {sesion.email}, pero ese correo no está en la lista de administración de VOZ HP. Pide a quien administra el proyecto que lo agregue.</p>
    </div>
  )
  else if (estado === 'error' || !cat) cuerpo = (
    <div className="adm-estado"><h1>No se pudieron cargar los datos</h1><p>{error}</p><button className="btn btn-prim" type="button" onClick={cargar}>Reintentar</button></div>
  )
  else if (vista === 'resumen') cuerpo = <Resumen filas={filas} cat={cat} alPdf={() => setImprimir({ tipo: 'resumen' })} />
  else if (vista === 'respuestas') {
    const f = detalle ? filas.find(x => x.id === detalle) : null
    cuerpo = f
      ? <Detalle f={f} cat={cat} volver={() => setDetalle(null)} alPdf={() => setImprimir({ tipo: 'respuestas', ids: [f.id] })} />
      : <Lista filas={filas} cat={cat} ver={id => { setDetalle(id); scrollTo(0, 0) }} alPdf={ids => setImprimir({ tipo: 'respuestas', ids })} />
  }
  else cuerpo = <Comentarios filas={filas} cat={cat} />

  return (
    <div className="adm">
      {cabecera}
      <main className="pagina adm-pagina">{cuerpo}</main>
      {imprimir && cat && createPortal(
        <div className="hoja-impresion">
          {imprimir.tipo === 'resumen'
            ? <Resumen filas={filas} cat={cat} impreso />
            : imprimir.ids.map(id => { const f = filas.find(x => x.id === id)!; return <div className="hoja" key={id}><Detalle f={f} cat={cat} impreso /></div> })}
        </div>, document.body)}
    </div>
  )
}

const hoy = () => new Date().toISOString().slice(0, 10)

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

// ---------- piezas ----------
function Nivel({ nombre, estado }: { nombre: string; estado: Estado }) {
  const icono = { bien: '✓', aviso: '!', serio: '!', critico: '!!' }[estado]
  return <span className={'nivel n-' + estado}><i aria-hidden="true">{icono}</i>{nombre}</span>
}
function Barra({ valor, titulo }: { valor: number; titulo: string }) {
  return <span className="barra" title={titulo}><span style={{ width: Math.max(0, Math.min(100, valor)) + '%' }} /></span>
}

// ---------- resultados ----------
function Resumen({ filas, cat, alPdf, impreso }: { filas: Fila[]; cat: Catalogo; alPdf?: () => void; impreso?: boolean }) {
  const r = useMemo(() => resultado(filas, cat), [filas, cat])
  const prio = prioridades(r), fort = fortalezas(r)
  return (
    <div className="resumen">
      <div className="adm-titulo">
        <div>
          <h1>Resultados</h1>
          <p className="intro">{r.n} {r.n === 1 ? 'respuesta' : 'respuestas'}{r.n ? ` · del ${fmtFecha(r.desde)} al ${fmtFecha(r.hasta)}` : ''}{impreso ? ` · informe generado el ${fmtFecha(hoy())}` : ''}</p>
        </div>
        {!impreso && <button className="btn btn-prim" type="button" onClick={alPdf} disabled={!r.n}>Descargar PDF</button>}
      </div>
      {r.n === 0 ? <p className="adm-vacio">Aún no hay respuestas.</p> : <>
        {r.n < MINIMO_GRUPO && <p className="aviso">Hay {r.n} {r.n === 1 ? 'respuesta' : 'respuestas'}. El instrumento pide al menos {MINIMO_GRUPO} para reportar el resultado de un grupo: estos números son preliminares.</p>}

        <dl className="cifras">
          <div><dt>Respuestas</dt><dd>{r.n}</dd></div>
          <div><dt>Índice de riesgo · Módulo A</dt><dd>{fmt(r.moduloA)}</dd>{r.moduloA != null && <Nivel {...nivelRiesgo(r.moduloA)} />}</div>
          <div><dt>Índice de riesgo · Módulo B</dt><dd>{fmt(r.moduloB)}</dd>{r.moduloB != null && <Nivel {...nivelRiesgo(r.moduloB)} />}</div>
          <div><dt>Clima · Módulo C</dt><dd>{fmt(r.favC)}<small>% favorable</small></dd>{r.favC != null && <Nivel {...nivelClima(r.favC)} />}</div>
          <div><dt>eNPS (C43)</dt><dd>{r.enps == null ? '—' : (r.enps > 0 ? '+' : '') + fmt(r.enps)}</dd><span className="nota">de −100 a +100 · {r.nEnps} respuestas</span></div>
        </dl>

        {(r.alertaA42A43 > 0 || (r.n >= MINIMO_GRUPO && (r.violenciaPct ?? 0) >= 10)) && (
          <section className="alertas">
            {r.alertaA42A43 > 0 && <p className="alerta"><Nivel nombre="Alerta" estado="critico" />{r.alertaA42A43} {r.alertaA42A43 === 1 ? 'persona marcó' : 'personas marcaron'} algo distinto de «Nunca» en acoso (A42) o amenazas (A43). El comité revisa el caso con el canal de atención y verifica que el protocolo esté activo.</p>}
            {r.n >= MINIMO_GRUPO && (r.violenciaPct ?? 0) >= 10 && <p className="alerta"><Nivel nombre="Plan inmediato" estado="critico" />El {fmt(r.violenciaPct)} % marcó algo distinto de «Nunca» en violencia laboral (A41–A44). Con 10 % o más el área entra a plan de acción inmediato.</p>}
          </section>
        )}

        <div className="dos-col">
          <section>
            <h2>Prioridades</h2>
            <p className="nota">Riesgo Alto o Muy alto en A o B; menos de 60 % favorable en C.</p>
            {prio.length ? <ol className="lista-hl">{prio.map(p => (
              <li key={p.modulo + p.dominio}><span className="mod">{p.modulo}</span><span className="dom">{p.dominio}</span><span className="val">{fmt(p.valor)}{p.modulo === 'C' ? ' %' : ''}</span><Nivel nombre={p.nivel} estado={p.estado} /></li>
            ))}</ol> : <p className="adm-vacio">Ninguna dimensión cumple los criterios.</p>}
          </section>
          <section>
            <h2>Fortalezas</h2>
            <p className="nota">Dimensiones de clima con 70 % favorable o más.</p>
            {fort.length ? <ol className="lista-hl">{fort.map(d => (
              <li key={d.dominio}><span className="mod">C</span><span className="dom">{d.dominio}</span><span className="val">{fmt(d.fav)} %</span><Nivel {...nivelClima(d.fav)} /></li>
            ))}</ol> : <p className="adm-vacio">Ninguna dimensión llega a 70 % favorable.</p>}
          </section>
        </div>

        {(['A', 'B'] as const).map(m => (
          <section className="modulo-res" key={m}>
            <h2>{MOD_NOMBRE[m]}</h2>
            <p className="nota">Índice de riesgo 0–100 por dominio (más alto = más riesgo). Nulo &lt; 25 · Bajo &lt; 40 · Medio &lt; 50 · Alto &lt; 65 · Muy alto 65 o más.</p>
            <div className="tabla-scroll"><table className="tabla-res">
              <thead><tr><th>Dominio</th><th className="col-barra">Índice</th><th>Nivel</th><th className="num">Respuestas</th></tr></thead>
              <tbody>{r.dominioAB[m].map(d => (
                <tr key={d.dominio}>
                  <td>{d.dominio}</td>
                  <td className="col-barra">{d.indice == null ? '—' : <div className="celda-barra"><Barra valor={d.indice} titulo={`${d.dominio}: ${fmt(d.indice, 1)}`} /><b>{fmt(d.indice)}</b></div>}</td>
                  <td>{d.indice != null && <Nivel {...nivelRiesgo(d.indice)} />}</td>
                  <td className="num">{d.n}</td>
                </tr>
              ))}</tbody>
            </table></div>
          </section>
        ))}

        <section className="modulo-res">
          <h2>{MOD_NOMBRE.C}</h2>
          <p className="nota">Porcentaje de respuestas favorables (4 o 5), neutrales (3) y desfavorables (1 o 2) por dimensión.</p>
          <ul className="leyenda" aria-hidden="true"><li><i className="c-fav" />Favorable</li><li><i className="c-neu" />Neutral</li><li><i className="c-desf" />Desfavorable</li></ul>
          <div className="tabla-scroll"><table className="tabla-res">
            <thead><tr><th>Dimensión</th><th className="col-barra">Distribución</th><th className="num">% favorable</th><th>Nivel</th></tr></thead>
            <tbody>{r.dimC.map(d => (
              <tr key={d.dominio}>
                <td>{d.dominio}</td>
                <td className="col-barra">{d.n ? (
                  <span className="apilada" title={`Favorable ${fmt(d.fav)} % · Neutral ${fmt(d.neu)} % · Desfavorable ${fmt(d.desf)} %`}>
                    {d.fav > 0 && <span className="c-fav" style={{ width: d.fav + '%' }} />}
                    {d.neu > 0 && <span className="c-neu" style={{ width: d.neu + '%' }} />}
                    {d.desf > 0 && <span className="c-desf" style={{ width: d.desf + '%' }} />}
                  </span>) : '—'}</td>
                <td className="num"><b>{d.n ? fmt(d.fav) : '—'}</b></td>
                <td>{d.n > 0 && <Nivel {...nivelClima(d.fav)} />}</td>
              </tr>
            ))}</tbody>
          </table></div>
        </section>

        <Grupos filas={filas} cat={cat} total={r} impreso={impreso} />
      </>}
    </div>
  )
}

function Grupos({ filas, cat, total, impreso }: { filas: Fila[]; cat: Catalogo; total: Resultado; impreso?: boolean }) {
  const [campo, setCampo] = useState('Nivel del puesto')
  const c = CAMPOS.find(x => x.nombre === campo) ?? CAMPOS[1]
  const grupos = useMemo(() => {
    const m = new Map<string, Fila[]>()
    for (const f of filas) { const k = valorCampo(f, c.clave); m.set(k, [...(m.get(k) || []), f]) }
    return [...m.entries()].sort((a, b) => b[1].length - a[1].length).map(([k, fs]) => ({ k, n: fs.length, r: fs.length >= MINIMO_GRUPO ? resultado(fs, cat) : null }))
  }, [filas, cat, c.clave])
  const brecha = (v: number | null, t: number | null) => (v != null && t != null && Math.abs(v - t) >= 10 ? ' brecha' : '')
  return (
    <section className="modulo-res">
      <div className="adm-titulo">
        <div>
          <h2>Comparación por grupo</h2>
          <p className="nota">Grupos con menos de {MINIMO_GRUPO} respuestas no se muestran, para cuidar el anonimato. En azul, diferencias de 10 puntos o más contra el total.</p>
        </div>
        {!impreso && <div className="campo sel-grupo"><span className="lab" id="lab-grupo">Comparar por</span>
          <Desplegable id="grupo" etiquetaId="lab-grupo" valor={campo} opciones={CAMPOS.map(x => x.nombre)} alCambiar={v => v && setCampo(v)} /></div>}
      </div>
      <div className="tabla-scroll"><table className="tabla-res tabla-grupos">
        <thead><tr><th>{c.nombre}</th><th className="num">Respuestas</th><th className="num">Riesgo A</th><th className="num">Riesgo B</th><th className="num">% favorable C</th><th className="num">eNPS</th></tr></thead>
        <tbody>
          <tr className="total"><td>Total HP</td><td className="num">{total.n}</td><td className="num">{fmt(total.moduloA)}</td><td className="num">{fmt(total.moduloB)}</td><td className="num">{fmt(total.favC)}</td><td className="num">{fmt(total.enps)}</td></tr>
          {grupos.map(g => g.r ? (
            <tr key={g.k}><td>{g.k}</td><td className="num">{g.n}</td>
              <td className={'num' + brecha(g.r.moduloA, total.moduloA)}>{fmt(g.r.moduloA)}</td>
              <td className={'num' + brecha(g.r.moduloB, total.moduloB)}>{fmt(g.r.moduloB)}</td>
              <td className={'num' + brecha(g.r.favC, total.favC)}>{fmt(g.r.favC)}</td>
              <td className="num">{fmt(g.r.enps)}</td></tr>
          ) : (
            <tr key={g.k} className="suprimido"><td>{g.k}</td><td className="num">{g.n}</td><td colSpan={4}>Menos de {MINIMO_GRUPO} respuestas: no se muestra</td></tr>
          ))}
        </tbody>
      </table></div>
    </section>
  )
}

// ---------- respuestas ----------
function Lista({ filas, cat, ver, alPdf }: { filas: Fila[]; cat: Catalogo; ver: (id: string) => void; alPdf: (ids: string[]) => void }) {
  const [buscar, setBuscar] = useState('')
  const filas2 = useMemo(() => [...filas].reverse().map(f => ({ f, i: individual(f, cat) })), [filas, cat])
  const vis = filas2.filter(({ f }) => !buscar || folio(f).includes(buscar.trim().toUpperCase()))
  return (
    <div>
      <div className="adm-titulo">
        <div>
          <h1>Respuestas</h1>
          <p className="intro">Cada encuesta enviada, con un folio al azar. No hay nombre ni nada que identifique a la persona.</p>
        </div>
        <button className="btn btn-prim" type="button" disabled={!vis.length} onClick={() => alPdf(vis.map(x => x.f.id))}>
          {vis.length === filas.length ? 'Descargar todas en PDF' : `Descargar ${vis.length} en PDF`}
        </button>
      </div>
      <p className="aviso">Uso confidencial. Con grupos pequeños, los datos de clasificación de una respuesta pueden bastar para saber quién la escribió: no compartas respuestas individuales fuera del Comité VOZ HP.</p>
      <label className="campo-texto buscar"><span>Buscar folio</span><input value={buscar} onChange={e => setBuscar(e.target.value)} placeholder="Ej. 3F9A12BC" /></label>
      {vis.length === 0 ? <p className="adm-vacio">{filas.length ? 'Ningún folio coincide.' : 'Aún no hay respuestas.'}</p> : (
        <div className="tabla-scroll">
          <table className="tabla-res tabla-lista">
            <thead><tr><th>Folio</th><th>Fecha</th><th>Nivel</th><th>Antigüedad</th><th>Turno</th><th className="num">Riesgo A</th><th className="num">Riesgo B</th><th className="num">% fav. C</th><th className="num">eNPS</th><th><span className="oculto">Abrir</span></th></tr></thead>
            <tbody>{vis.map(({ f, i }) => (
              <tr key={f.id} onClick={() => ver(f.id)}>
                <td className="folio">{folio(f)}</td><td>{fmtFecha(f.fecha)}</td><td>{f.nivel ?? '—'}</td><td>{f.antiguedad ?? '—'}</td><td>{f.turno ?? '—'}</td>
                <td className="num">{fmt(i.moduloA)}</td><td className="num">{fmt(i.moduloB)}</td><td className="num">{fmt(i.favC)}</td><td className="num">{fmt(i.enps)}</td>
                <td><button className="link" type="button" onClick={e => { e.stopPropagation(); ver(f.id) }}>Ver</button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function Detalle({ f, cat, volver, alPdf, impreso }: { f: Fila; cat: Catalogo; volver?: () => void; alPdf?: () => void; impreso?: boolean }) {
  const i = individual(f, cat)
  const porModulo = (m: 'A' | 'B' | 'C') => {
    const grupos: { dominio: string; items: ReactivoBD[] }[] = []
    for (const q of cat.todos) {
      if (q.modulo !== m || !aplica(q, f)) continue
      const d = q.dominio || 'Global'
      let g = grupos.find(x => x.dominio === d)
      if (!g) grupos.push(g = { dominio: d, items: [] })
      g.items.push(q)
    }
    return grupos
  }
  const abiertas = cat.todos.filter(q => q.modulo === 'D')
  return (
    <article className="detalle">
      {impreso && <div className="impreso-cab"><img src={logoColor} alt="Hutchison Ports" /><span>VOZ HP · Respuesta individual · Uso confidencial</span></div>}
      {!impreso && <button className="link volver" type="button" onClick={volver}>← Volver a respuestas</button>}
      <div className="adm-titulo">
        <div>
          <h1>Folio {folio(f)}</h1>
          <p className="intro">Enviada el {fmtFecha(f.fecha)} · instrumento VOZ HP rev1</p>
        </div>
        {!impreso && <button className="btn btn-prim" type="button" onClick={alPdf}>Descargar PDF</button>}
      </div>

      <dl className="clasif">
        {CAMPOS.map(c => <div key={c.clave}><dt>{c.nombre}</dt><dd>{valorCampo(f, c.clave)}</dd></div>)}
      </dl>

      <dl className="cifras cifras-ind">
        <div><dt>Riesgo · Módulo A</dt><dd>{fmt(i.moduloA)}</dd>{i.moduloA != null && <Nivel {...nivelRiesgo(i.moduloA)} />}</div>
        <div><dt>Riesgo · Módulo B</dt><dd>{fmt(i.moduloB)}</dd>{i.moduloB != null && <Nivel {...nivelRiesgo(i.moduloB)} />}</div>
        <div><dt>Clima · Módulo C</dt><dd>{fmt(i.favC)}<small>% favorable</small></dd>{i.favC != null && <Nivel {...nivelClima(i.favC)} />}</div>
        <div><dt>Recomendaría HP (C43)</dt><dd>{i.enps ?? '—'}<small>de 10</small></dd></div>
      </dl>

      {(['A', 'B', 'C'] as const).map(m => (
        <section className="det-modulo" key={m}>
          <h2>{MOD_NOMBRE[m]}</h2>
          {porModulo(m).map(g => {
            const idx = i.dominio[g.dominio]
            return (
              <div className="det-dominio" key={g.dominio}>
                <h3>{g.dominio}
                  {idx != null && <span className="det-idx">{m === 'C' ? `${fmt(idx)} % favorable` : `índice ${fmt(idx)}`} <Nivel {...(m === 'C' ? nivelClima(idx) : nivelRiesgo(idx))} /></span>}
                </h3>
                <table className="tabla-det">
                  <tbody>{g.items.map(q => {
                    const v = f.respuestas[q.id]
                    const p = m === 'C' ? clima(q, v) : riesgo(q, v)
                    return (
                      <tr key={q.id} className={v === undefined ? 'sin' : ''}>
                        <td className="id">{q.id}</td>
                        <td className="txt">{q.texto.replace(/^\(R\)\s*/, '')}</td>
                        <td className="resp">{textoRespuesta(q, v)}</td>
                        <td className="pts" title={m === 'C' ? 'Clima 1–5 (5 = favorable)' : 'Riesgo 0–4 (4 = más riesgo)'}>{q.escala === '0-10' ? '' : p ?? ''}</td>
                      </tr>
                    )
                  })}</tbody>
                </table>
              </div>
            )
          })}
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
      <p className="nota pie-det">Riesgo por reactivo de 0 a 4 (4 = más riesgo) en A y B; clima de 1 a 5 (5 = favorable) en C. Calificado según la sección 6 del instrumento VOZ HP rev1.</p>
    </article>
  )
}

// ---------- comentarios ----------
function Comentarios({ filas, cat }: { filas: Fila[]; cat: Catalogo }) {
  const abiertas = cat.todos.filter(q => q.modulo === 'D')
  return (
    <div>
      <div className="adm-titulo"><div>
        <h1>Comentarios</h1>
        <p className="intro">Las respuestas a las preguntas abiertas, sin folio. El instrumento pide agruparlas por temas y reportar 2 o 3 citas por tema.</p>
      </div></div>
      {abiertas.map((q, k) => {
        const ts = filas.map(f => f.abiertas[q.id]).filter(Boolean)
        return (
          <section className="modulo-res" key={q.id}>
            <h2>{k + 1}. {q.texto}</h2>
            <p className="nota">{ts.length} {ts.length === 1 ? 'comentario' : 'comentarios'}</p>
            {ts.length ? <ul className="citas">{ts.map((t, j) => <li key={j}>{t}</li>)}</ul> : <p className="adm-vacio">Sin comentarios.</p>}
          </section>
        )
      })}
    </div>
  )
}
