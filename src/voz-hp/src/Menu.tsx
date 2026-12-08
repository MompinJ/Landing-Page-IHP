/** Pantalla de entrada: responder la encuesta (anónimo) o entrar a la administración. */
import { ArrowRight } from 'lucide-react'
import logoColor from './assets/img/hutchison-ports-color.svg'

const Flecha = () => <ArrowRight className="flecha" size={22} strokeWidth={2.2} aria-hidden="true" />

export default function Menu({ enCurso }: { enCurso: boolean }) {
  return (
    <main className="bienvenida menu">
      <section className="lado">
        <img className="logo" src={logoColor} alt="Hutchison Ports" />
        <div className="centro">
          <h1>VOZ HP</h1><h2>Encuesta de ambiente y clima laboral</h2><div className="regla" />
          <nav className="opciones" aria-label="Cómo quieres entrar">
            <a className="opcion" href="#encuesta">
              <span>
                <strong>{enCurso ? 'Continuar la encuesta' : 'Responder la encuesta'}</strong>
                <small>Anónima y confidencial. Toma unos 15 minutos.</small>
              </span>
              <Flecha />
            </a>
            <a className="opcion" href="#admin">
              <span>
                <strong>Administración</strong>
                <small>Respuestas y PDF. Solo para RH y el Comité VOZ HP.</small>
              </span>
              <Flecha />
            </a>
          </nav>
        </div>
        <p className="pie-bien">Hutchison Ports  ·  Recursos Humanos  ·  Comité VOZ HP</p>
      </section>
      <div className="foto" role="img" aria-label="Grúa de muelle de Hutchison Ports al anochecer" />
    </main>
  )
}
