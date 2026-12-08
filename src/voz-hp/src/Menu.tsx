/** Pantalla de entrada: responder la encuesta (anónimo) o entrar a la administración. */
import logoColor from './assets/img/hutchison-ports-color.svg'

const Flecha = () => (
  <svg className="flecha" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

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
                <small>Resultados e informes. Solo para RH y el Comité VOZ HP.</small>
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
