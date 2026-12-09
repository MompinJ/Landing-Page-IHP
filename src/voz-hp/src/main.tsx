import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import Admin from './admin/Admin'
import Menu from './Menu'
import './estilos.css'

type Modo = 'menu' | 'encuesta' | 'admin'
const modoDeHash = (): Modo => {
  const h = location.hash
  if (h.startsWith('#admin')) return 'admin'
  if (h.startsWith('#encuesta') || /paso=/.test(h)) return 'encuesta'
  return 'menu'
}
const enCurso = () => {
  try { const b = JSON.parse(localStorage.getItem('voz-hp-borrador-v1') || 'null'); return !!b && Object.keys(b.resp || {}).length > 0 } catch { return false }
}

/** Menú → encuesta (anónima) o administración. Cada modo vive en su hash: #encuesta, #admin. */
function Raiz() {
  const [modo, setModo] = useState<Modo>(modoDeHash)
  useEffect(() => {
    const f = () => { setModo(modoDeHash()); window.scrollTo(0, 0) }
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  useEffect(() => { if (modo === 'menu') document.title = 'VOZ HP' }, [modo])
  if (modo === 'encuesta') return <App />
  if (modo === 'admin') return <Admin />
  return <Menu enCurso={enCurso()} />
}

/**
 * Pantallas grandes: la página se diseñó a 1440 px. Arriba de eso crece en proporción (zoom) en lugar de
 * quedarse chica en medio; --z deja que las alturas de pantalla completa (100vh) se corrijan.
 * Al imprimir se quita, para que los PDF salgan a tamaño real.
 */
const BASE = 1440
function escala(z = Math.min(2, Math.max(1, innerWidth / BASE))) {
  const r = document.documentElement
  r.style.setProperty('zoom', String(z)); r.style.setProperty('--z', String(z))
  // los botones crecen poco: como máximo 1.15 veces su tamaño de 1440 px
  r.style.setProperty('--zb', String(Math.min(z, 1.15) / z))
}
escala()
addEventListener('resize', () => escala())
addEventListener('beforeprint', () => escala(1))
addEventListener('afterprint', () => escala())

createRoot(document.getElementById('app')!).render(<Raiz />)
