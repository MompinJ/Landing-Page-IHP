/**
 * Desplegable — el dropdown personalizado del Gateway (EditorialSelect de Comunidad,
 * FrontendGateway/apps/web/src/features/comunidad/shared/components/editorial/FormControls.tsx)
 * adaptado a VOZ HP: misma pinta (Montserrat, navy/sky, hairlines, sin radio, sombra navy
 * translúcida, elegida con barra sky + negrita + palomita), sin motion; iconos de lucide como el Gateway. Teclado: flechas, Inicio/Fin, Enter/Espacio y Escape.
 */
import { Check, ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'

type Props = {
  id: string
  etiquetaId: string
  valor: string
  opciones: string[]
  alCambiar: (v: string) => void
  placeholder?: string
}

const ALTO_MENU = 340

export default function Desplegable({ id, etiquetaId, valor, opciones, alCambiar, placeholder = 'Selecciona una opción' }: Props) {
  const [abierto, setAbierto] = useState(false)
  const [arriba, setArriba] = useState(false)
  const [activo, setActivo] = useState(0)
  const disparador = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)

  // abre hacia arriba si abajo no cabe; cierra al hacer clic fuera
  useEffect(() => {
    if (!abierto) return
    const r = disparador.current?.getBoundingClientRect()
    if (r) setArriba(innerHeight - r.bottom < ALTO_MENU && r.top > ALTO_MENU)
    const fuera = (e: MouseEvent) => {
      const t = e.target as Node
      if (disparador.current?.contains(t) || menu.current?.contains(t)) return
      setAbierto(false)
    }
    document.addEventListener('mousedown', fuera)
    return () => document.removeEventListener('mousedown', fuera)
  }, [abierto])

  // la opción activa siempre a la vista
  useEffect(() => {
    if (abierto) menu.current?.querySelector<HTMLElement>(`[data-i="${activo}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [abierto, activo])

  // como en el Gateway, la primera fila (vacía) deja el dato sin responder: todos son opcionales
  const todas = ['', ...opciones]
  const abrir = () => { setActivo(Math.max(0, todas.indexOf(valor))); setAbierto(true) }
  const elegir = (v: string) => { alCambiar(v); setAbierto(false); disparador.current?.focus() }

  const teclas = (e: KeyboardEvent) => {
    if (!abierto) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); abrir() }
      return
    }
    if (e.key === 'Escape' || e.key === 'Tab') { setAbierto(false); return }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActivo(a => Math.min(todas.length - 1, a + 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActivo(a => Math.max(0, a - 1)) }
    else if (e.key === 'Home') { e.preventDefault(); setActivo(0) }
    else if (e.key === 'End') { e.preventDefault(); setActivo(todas.length - 1) }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); elegir(todas[activo]) }
  }

  const tiene = opciones.includes(valor)
  return (
    <div className={'desp' + (abierto ? ' abierto' : '')}>
      <button
        ref={disparador} id={id} type="button" className="desp-boton"
        aria-haspopup="listbox" aria-expanded={abierto} aria-labelledby={etiquetaId + ' ' + id}
        aria-controls={id + '-lista'}
        aria-activedescendant={abierto ? `${id}-op-${activo}` : undefined}
        onClick={() => (abierto ? setAbierto(false) : abrir())} onKeyDown={teclas}
      >
        <span className={tiene ? 'valor' : 'vacio'}>{tiene ? valor : placeholder}</span>
        <ChevronDown className="flecha" size={16} strokeWidth={2.4} aria-hidden="true" />
      </button>
      {abierto && (
        <div ref={menu} className={'desp-menu' + (arriba ? ' arriba' : '')}>
          <div role="listbox" id={id + '-lista'} aria-labelledby={etiquetaId}>
            {todas.map((o, i) => {
              const sel = o === valor && o !== ''
              return (
                <div
                  key={o || '_'} id={`${id}-op-${i}`} data-i={i} role="option" aria-selected={sel}
                  className={'desp-op' + (sel ? ' sel' : '') + (i === activo ? ' activo' : '')}
                  onMouseDown={e => e.preventDefault()} onMouseEnter={() => setActivo(i)} onClick={() => elegir(o)}
                >
                  <span className={o ? '' : 'vacio'}>{o || placeholder}</span>
                  {sel && (
                    <Check size={15} strokeWidth={2.8} aria-hidden="true" />
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
