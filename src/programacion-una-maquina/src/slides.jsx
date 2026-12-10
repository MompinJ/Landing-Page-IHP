import logoColor from "./assets/ucc-logo-color.png";
import { Slide, Apa, Secuencia, ImagenIA, Gantt, Barras, Leyenda, Res } from "./ui.jsx";
import { M, I, N, O, T, Sp, Sub, Fr, Bar, Sum, Suma } from "./math.jsx";
import { TRABAJOS, TOB, JEFE, URG_TOB, f2, pct, COLORES } from "./data.js";
import { PORTADA, IA, IMAGENES } from "./config.jsx";

const C = ({ children }) => <span className="cita">({children})</span>;
const LIBRO = "Jacobs & Chase, 2019";

/* ===================================================================== 1 */
export function Portada() {
  return (
    <div className="slide">
      <img src={logoColor} alt="Universidad Cristóbal Colón" style={{ position: "absolute", left: 92, top: 40, width: 600 }} />
      <div style={{ position: "absolute", left: 104, top: 345, right: 330 }}>
        <div style={{ fontSize: 30, fontWeight: 700, color: "var(--ucc-claro)", marginBottom: 6 }}>{PORTADA.actividad}</div>
        <div style={{ fontSize: 88, fontWeight: 700, color: "var(--ucc)", lineHeight: 1.04, letterSpacing: -1 }}>
          Programación de <i>n</i> trabajos
          <br />
          en una máquina
        </div>
        <div style={{ fontSize: 31, color: "var(--ucc)", marginTop: 34, lineHeight: 1.45 }}>
          <div><b>Materia:</b> {PORTADA.materia}</div>
          <div style={{ marginTop: 14 }}><b>Estudiantes:</b> {PORTADA.estudiantes.join(", ")}.</div>
          {PORTADA.equipo && <div style={{ marginTop: 14 }}><b>Equipo:</b> {PORTADA.equipo}</div>}
          <div style={{ marginTop: 14 }}><b>Docente:</b> {PORTADA.docente}</div>
        </div>
        <div style={{ fontSize: 31, fontWeight: 700, color: "#4d4d4d", marginTop: 34 }}>{PORTADA.fecha}</div>
      </div>
      {/* pestana gris inclinada y barra lateral, como la plantilla oficial */}
      <div style={{ position: "absolute", right: 128, top: 66, width: 112, height: 980, background: "var(--gris)", transform: "rotate(-0.6deg)" }} />
      <div style={{ position: "absolute", right: 0, top: 0, width: 128, height: 1080, background: "var(--ucc)" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1748, height: 42, background: "var(--ucc-claro)" }} />
    </div>
  );
}

/* ===================================================================== 2 */
export function Caso() {
  return (
    <Slide title="Explicación del caso">
      <div style={{ display: "flex", gap: 50 }}>
        <div style={{ flex: 1 }}>
          <p className="p">
            Es lunes a primera hora en Maquinados del Golfo, un taller metalmecánico de Veracruz que fabrica piezas para la industria
            portuaria. Todos sus pedidos pasan por el departamento de corte, donde hay una sola cortadora láser CNC: si esa máquina se
            atrasa, se atrasa la planta entera.
          </p>
          <p className="p">
            En la fila hay ocho órdenes, de la A a la H, que necesitan entre 1 y 10 días de corte. Seis todavía están a tiempo, pero dos
            no: la orden E venció hace 10 días y la G hace 8, y sus clientes ya están llamando.
          </p>
          <p className="p">
            La cortadora atiende un pedido a la vez y no se interrumpe a la mitad, así que la decisión es el orden. Primero lo
            resolveremos con la regla del tiempo de operación más breve (TOB) y después con la indicación del jefe de planta: E y G en
            primer y segundo lugar. Al final compararemos los dos programas.
          </p>
          <p className="apa-nota" style={{ marginTop: 6 }}>
            Situación adaptada por el equipo con los datos del Problema 8 <C>{LIBRO}, p. 615</C>.
          </p>
        </div>
        <Apa tipo="Figura" num={1} titulo="Departamento de corte con una sola máquina" nota={`Imagen creada con ${IA.herramienta} (${IA.cita}).`} style={{ width: 720 }}>
          <ImagenIA src={IMAGENES.caso} w={720} h={480} texto="cortadora láser CNC con ocho órdenes en fila" />
        </Apa>
      </div>
    </Slide>
  );
}

/* ===================================================================== 3 */
export function Datos() {
  return (
    <Slide title="Tabla de datos">
      <div style={{ display: "flex", gap: 64 }}>
        <Apa num={1} titulo="Trabajos por programar en la cortadora láser" nota={<>Elaboración propia con datos del Problema 8 <C>{LIBRO}, p. 615</C>. Un valor negativo en la fecha de entrega indica los días que ya pasaron desde la fecha prometida. La holgura es la diferencia entre la fecha de entrega y el tiempo de procesamiento <C>{LIBRO}, p. 595</C>.</>} style={{ width: 900 }}>
          <table className="apa" style={{ width: "100%" }}>
            <thead>
              <tr>
                <th>Trabajo</th>
                <th>Tiempo de procesamiento<span className="unidad">(días)</span></th>
                <th>Días hasta la entrega prometida<span className="unidad">(días)</span></th>
                <th>Holgura<span className="unidad">(días)</span></th>
              </tr>
            </thead>
            <tbody>
              {TRABAJOS.map((t) => (
                <tr key={t.id}>
                  <td>{t.id}</td>
                  <td>{t.p}</td>
                  <td className={t.d < 0 ? "neg" : ""}>{t.d < 0 ? `${t.d} (retraso)` : t.d}</td>
                  <td className={t.d - t.p < 0 ? "neg" : ""}>{t.d - t.p}</td>
                </tr>
              ))}
              <tr className="total">
                <td>Total</td>
                <td>{TOB.sumP}</td>
                <td>–</td>
                <td>–</td>
              </tr>
            </tbody>
          </table>
        </Apa>
        <div style={{ flex: 1 }}>
          <div className="sub azul">¿Qué pide el problema?</div>
          <ul className="lista">
            <li><b>a)</b> Programar los trabajos con la regla del menor tiempo de operación y obtener el tiempo promedio de tránsito.</li>
            <li><b>b)</b> Programar de nuevo con E y G en primer y segundo lugar, y el resto lo mejor posible.</li>
          </ul>
          <div className="sub azul" style={{ marginTop: 18 }}>Supuestos</div>
          <ul className="lista">
            <li>Los 8 trabajos están disponibles desde el día 0.</li>
            <li>Una sola máquina, un trabajo a la vez, sin interrupciones.</li>
            <li>Los tiempos ya incluyen la preparación.</li>
          </ul>
        </div>
      </div>
    </Slide>
  );
}

/* ===================================================================== 4 */
export function Marco1() {
  return (
    <Slide title="Marco conceptual">
      <div className="sub">La programación de trabajos en una máquina</div>
      <p className="p">
        Programar es, en el fondo, hacer un calendario: decidir cuándo se hace cada actividad y con qué recurso <C>{LIBRO}, p. 591</C>.
        Cuando todos los pedidos compiten por el mismo equipo, la pregunta se reduce a cuál empieza primero. A eso se le llama
        secuencia, y al caso en que <i>n</i> trabajos pasan por una sola máquina se le conoce como problema <i>n</i>/1. Lo que complica
        la programación es el número de máquinas, no el de trabajos <C>{LIBRO}, pp. 594–595</C>.
      </p>
      <div className="sub" style={{ marginTop: 12 }}>Las reglas de prioridad</div>
      <p className="p">
        Son la lógica con la que se decide el orden de la fila. Algunas solo miran un dato, como el tiempo de procesamiento o la fecha de
        entrega; otras combinan varios <C>{LIBRO}, p. 594</C>. Una regla se juzga por lo que le hace al taller: si cumple las fechas
        prometidas, si acorta el tiempo que cada trabajo pasa en proceso, si reduce el inventario de trabajos sin terminar y si evita
        que la máquina o el personal se queden parados <C>{LIBRO}, p. 594</C>.
      </p>
    </Slide>
  );
}

/* ===================================================================== 5 */
export function Marco2() {
  return (
    <Slide title="Marco conceptual">
      <div className="sub">Las dos reglas que pide el problema</div>
      <div style={{ display: "flex", gap: 56, marginTop: 10 }}>
        <div style={{ flex: 1 }}>
          <div className="sub azul">a) Tiempo de operación más breve (TOB)</div>
          <p className="p">
            Se trabaja primero el pedido que menos tarda, luego el que sigue en duración, y así hasta el más largo. También se le conoce como
            TPB, tiempo de procesamiento más breve <C>{LIBRO}, p. 595</C>. Los autores la consideran la regla más poderosa para una sola
            máquina, porque da el menor tiempo promedio de tránsito posible <C>{LIBRO}, pp. 597–598</C>.
          </p>
        </div>
        <div style={{ flex: 1 }}>
          <div className="sub azul">b) Prioridad impuesta: E y G primero</div>
          <p className="p">
            Aquí el orden lo decide una persona y no una fórmula. Es lo que el libro llama orden por capricho: el supervisor escoge qué se
            hace <C>{LIBRO}, p. 595</C>. Responde a una función real del control del taller, que es acelerar los pedidos retrasados o muy
            importantes <C>{LIBRO}, p. 593</C>. Para el resto de la fila aplicamos TOB, que es lo mejor posible para el tránsito.
          </p>
        </div>
      </div>
      <div className="res" style={{ marginTop: 22 }}>
        <div style={{ fontSize: 29 }}>
          Ojo: la TOB tiene un punto débil conocido. Si siempre llegan trabajos cortos, los largos pueden quedarse esperando sin fin; por
          eso existe la TOB truncada, que sube al primer lugar a cualquier trabajo que lleve demasiado tiempo en la fila <C>{LIBRO}, p. 598</C>.
        </div>
      </div>
    </Slide>
  );
}

/* ===================================================================== 6 */
const Fila = ({ titulo, children, desc, cita }) => (
  <div style={{ marginBottom: 22 }}>
    <div style={{ fontSize: 29, lineHeight: 1.4 }}>
      <b>{titulo}</b> {desc}
    </div>
    <div className="eq" style={{ paddingLeft: 40 }}>
      {children}
      <span className="ref">{cita}</span>
    </div>
  </div>
);

export function Medidas1() {
  return (
    <Slide title="Medidas de desempeño (1 de 2)">
      <Fila titulo="Tiempo de tránsito (o de flujo) de cada trabajo." desc="Lo que pasa el trabajo en el sistema, desde el día 0 hasta que sale de la máquina. Se acumula: cada trabajo empieza cuando termina el anterior." cita={<>({LIBRO}, p. 596)</>}>
        <M size="grande">
          <Sub b="F" s="j" /><O>=</O><Sub b="F" s={<mrow><I>j</I><O>−</O><N>1</N></mrow>} /><O>+</O><Sub b="p" s="j" /><O>,</O><Sp w="1.2em" />
          <Sub b="F" s={<N>0</N>} /><O>=</O><N>0</N>
        </M>
      </Fila>
      <Fila titulo="Tiempo promedio de tránsito." desc="La suma de los tiempos de tránsito entre el número de trabajos." cita={<>({LIBRO}, p. 596)</>}>
        <M size="grande">
          <Bar x="F" /><O>=</O>
          <Fr n={<><Sum /><Sub b="F" s="j" /></>} d={<I>n</I>} />
        </M>
      </Fila>
      <Fila titulo="Retraso." desc="Los días que un trabajo termina después de su fecha de entrega; si termina antes, el retraso es cero." cita={<>({LIBRO}, p. 596)</>}>
        <M size="grande">
          <Sub b="T" s="j" /><O>=</O><I>máx</I><O>(</O><N>0</N><O>,</O><Sub b="F" s="j" /><O>−</O><Sub b="d" s="j" /><O>)</O>
        </M>
      </Fila>
      <Fila titulo="Retraso promedio." desc="La suma de los retrasos entre el número de trabajos." cita={<>({LIBRO}, p. 596)</>}>
        <M size="grande">
          <Bar x="T" /><O>=</O>
          <Fr n={<><Sum /><Sub b="T" s="j" /></>} d={<I>n</I>} />
        </M>
      </Fila>
      <div className="apa-nota">
        <i>p<sub>j</sub></i> = tiempo de procesamiento; <i>d<sub>j</sub></i> = días hasta la entrega prometida; <i>n</i> = número de trabajos. Todos los tiempos en días.
      </div>
    </Slide>
  );
}

/* ===================================================================== 7 */
export function Medidas2() {
  return (
    <Slide title="Medidas de desempeño (2 de 2)">
      <Fila titulo="Número de trabajos tardíos." desc="Cuántos trabajos terminan después de su fecha prometida, es decir, con retraso mayor que cero." cita={<>({LIBRO}, p. 596)</>}>
        <M size="grande">
          <Sub b="N" s="T" /><O>=</O><T>número de trabajos con </T><Sub b="T" s="j" /><O>&gt;</O><N>0</N>
        </M>
      </Fila>
      <Fila titulo="Utilización de la máquina." desc="Qué parte del tiempo disponible estuvo realmente ocupada. El libro la define como capacidad utilizada entre capacidad disponible; aquí la capacidad disponible es el periodo que va del día 0 al fin del último trabajo (Cmáx)." cita={<>({LIBRO}, p. 113)</>}>
        <M size="grande">
          <I>U</I><O>=</O>
          <Fr n={<><Sum /><Sub b="p" s="j" /></>} d={<Sub b="C" s={<I>máx</I>} />} />
          <O>×</O><N>100</N>
        </M>
      </Fila>
      <Fila titulo="Número promedio de trabajos en el sistema." desc="Es el inventario en proceso. Sale de la Ley de Little: inventario = tasa de producción × tiempo en el sistema. La tasa es n / Cmáx y el tiempo es el tránsito promedio." cita={<>({LIBRO}, p. 277)</>}>
        <M size="grande">
          <Bar x="N" /><O>=</O>
          <Fr n={<I>n</I>} d={<Sub b="C" s={<I>máx</I>} />} />
          <O>×</O><Bar x="F" /><O>=</O>
          <Fr n={<><Sum /><Sub b="F" s="j" /></>} d={<Sub b="C" s={<I>máx</I>} />} />
        </M>
      </Fila>
      <div className="apa-nota">
        <i>C</i><sub>máx</sub> = momento en que termina el último trabajo (días). La adaptación de ambas fórmulas al problema de una máquina es del equipo.
      </div>
    </Slide>
  );
}

/* ============================================================ reglas */
function TablaPrograma({ num, titulo, prog }) {
  return (
    <Apa num={num} titulo={titulo} nota="Elaboración propia con los datos de la Tabla 1. Todos los tiempos están en días." style={{ width: 1000 }}>
      <table className="apa" style={{ width: "100%", fontSize: 26 }}>
        <thead>
          <tr>
            <th>Orden</th>
            <th>Trabajo</th>
            <th>Procesamiento<span className="unidad">p (días)</span></th>
            <th>Inicio<span className="unidad">(días)</span></th>
            <th>Terminación<span className="unidad">F (días)</span></th>
            <th>Entrega<span className="unidad">d (días)</span></th>
            <th>Retraso<span className="unidad">T (días)</span></th>
          </tr>
        </thead>
        <tbody>
          {prog.filas.map((f, i) => (
            <tr key={f.id}>
              <td>{i + 1}</td>
              <td><b>{f.id}</b></td>
              <td>{f.p}</td>
              <td>{f.inicio}</td>
              <td>{f.fin}</td>
              <td className={f.d < 0 ? "neg" : ""}>{f.d}</td>
              <td>{f.retraso}</td>
            </tr>
          ))}
          <tr className="total">
            <td colSpan={2}>Total</td>
            <td>{prog.sumP}</td>
            <td>–</td>
            <td>{prog.sumF}</td>
            <td>–</td>
            <td>{prog.sumT}</td>
          </tr>
        </tbody>
      </table>
    </Apa>
  );
}

export function ReglaTOB() {
  return (
    <Slide title="a) Regla TOB">
      <div style={{ display: "flex", gap: 56 }}>
        <div style={{ width: 720 }}>
          <div className="sub azul">Criterio</div>
          <p className="p sin" style={{ marginBottom: 16 }}>
            Ordenamos los trabajos de menor a mayor tiempo de procesamiento <C>{LIBRO}, p. 595</C>. No hubo empates, así que la secuencia es única:
          </p>
          <Secuencia orden={TOB.orden} color={COLORES.tob} size={50} />
          <Apa tipo="Figura" num={2} titulo="Diagrama de Gantt con la regla TOB" nota="Elaboración propia. Las barras rayadas son los trabajos que ya estaban retrasados (E y G)." style={{ marginTop: 30 }}>
            <Gantt prog={TOB} color={COLORES.tob} w={720} h={210} />
          </Apa>
        </div>
        <TablaPrograma num={2} titulo="Programa con la regla TOB" prog={TOB} />
      </div>
    </Slide>
  );
}

function Calculos({ prog, titulo, color, extra }) {
  const Fs = prog.filas.map((f) => f.fin);
  const Ts = prog.filas.map((f) => f.retraso);
  const tard = prog.filas.filter((f) => f.retraso > 0).map((f) => f.id);
  const peor = prog.filas.reduce((a, b) => (b.retraso > a.retraso ? b : a));
  return (
    <Slide title={titulo}>
      <div style={{ display: "flex", gap: 50 }}>
        <div style={{ flex: 1 }}>
          <div className="sub" style={{ marginBottom: 2 }}>Tiempo promedio de tránsito</div>
          <M><Bar x="F" /><O>=</O><Fr n={<Suma xs={Fs} />} d={<N>{prog.n}</N>} /><O>=</O><Fr n={<N>{prog.sumF}</N>} d={<N>{prog.n}</N>} /><O>=</O><N>{f2(prog.flujoProm)}</N><T> días</T></M>
          <div className="sub" style={{ marginTop: 26, marginBottom: 2 }}>Retraso promedio</div>
          <M><Bar x="T" /><O>=</O><Fr n={<Suma xs={Ts} />} d={<N>{prog.n}</N>} /><O>=</O><Fr n={<N>{prog.sumT}</N>} d={<N>{prog.n}</N>} /><O>=</O><N>{f2(prog.retrasoProm)}</N><T> días</T></M>
          <div className="sub" style={{ marginTop: 26, marginBottom: 2 }}>Utilización y trabajos en el sistema</div>
          <div style={{ display: "flex", gap: 60 }}>
            <M><I>U</I><O>=</O><Fr n={<N>{prog.sumP}</N>} d={<N>{prog.cmax}</N>} /><O>×</O><N>100</N><O>=</O><N>{(prog.utilizacion * 100).toFixed(0)}</N><T> %</T></M>
            <M><Bar x="N" /><O>=</O><Fr n={<N>{prog.sumF}</N>} d={<N>{prog.cmax}</N>} /><O>=</O><N>{f2(prog.trabajosProm)}</N><T> trabajos</T></M>
          </div>
          <div className="sub" style={{ marginTop: 26, marginBottom: 2 }}>Trabajos tardíos</div>
          <M><Sub b="N" s="T" /><O>=</O><N>{prog.nTardios}</N><T> trabajos  ({tard.join(", ")})</T></M>
          {extra}
        </div>
        <div style={{ width: 440, display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="sub azul">Resultados</div>
          <Res k="Tiempo promedio de tránsito" v={`${f2(prog.flujoProm)} días`} />
          <Res k="Retraso promedio" v={`${f2(prog.retrasoProm)} días`} />
          <Res k="Retraso máximo" v={`${peor.retraso} días (trabajo ${peor.id})`} />
          <Res k="Trabajos tardíos" v={`${prog.nTardios} de ${prog.n}`} />
          <Res k="Utilización · trabajos en sistema" v={`${pct(prog.utilizacion)} · ${f2(prog.trabajosProm)}`} />
        </div>
      </div>
    </Slide>
  );
}

export function CalcTOB() {
  return <Calculos prog={TOB} titulo="a) Regla TOB: cálculos" color={COLORES.tob} />;
}

export function ReglaJefe() {
  return (
    <Slide title="b) E y G en primer lugar">
      <div style={{ display: "flex", gap: 56 }}>
        <div style={{ width: 720 }}>
          <div className="sub azul">Criterio</div>
          <p className="p sin" style={{ marginBottom: 16 }}>
            El jefe fija E en el primer lugar y G en el segundo porque ya van tarde. Los otros seis siguen por TOB, que es lo mejor posible para el
            tránsito <C>{LIBRO}, pp. 597–598</C>:
          </p>
          <Secuencia orden={JEFE.orden} color={COLORES.jefe} size={50} />
          <Apa tipo="Figura" num={3} titulo="Diagrama de Gantt con E y G en primer lugar" nota="Elaboración propia. Las barras rayadas son los trabajos que ya estaban retrasados (E y G)." style={{ marginTop: 30 }}>
            <Gantt prog={JEFE} color={COLORES.jefe} w={720} h={210} />
          </Apa>
        </div>
        <TablaPrograma num={3} titulo="Programa con E y G en primer y segundo lugar" prog={JEFE} />
      </div>
    </Slide>
  );
}

export function CalcJefe() {
  return <Calculos prog={JEFE} titulo="b) E y G primero: cálculos" color={COLORES.jefe} />;
}

/* ===================================================================== 12 */
export function Comparacion() {
  const filas = [
    ["Tiempo total de tránsito", "días", TOB.sumF, JEFE.sumF, "a"],
    ["Tiempo promedio de tránsito", "días", f2(TOB.flujoProm), f2(JEFE.flujoProm), "a"],
    ["Retraso promedio", "días", f2(TOB.retrasoProm), f2(JEFE.retrasoProm), "a"],
    ["Retraso máximo", "días", TOB.retrasoMax, JEFE.retrasoMax, "b"],
    ["Trabajos tardíos", "trabajos", TOB.nTardios, JEFE.nTardios, "a"],
    ["Trabajos promedio en el sistema", "trabajos", f2(TOB.trabajosProm), f2(JEFE.trabajosProm), "a"],
    ["Utilización de la máquina", "%", (TOB.utilizacion * 100).toFixed(0), (JEFE.utilizacion * 100).toFixed(0), "="],
  ];
  return (
    <Slide title="Comparación de resultados">
      <div style={{ display: "flex", gap: 46 }}>
        <Apa num={4} titulo="Medidas de desempeño de cada regla" nota="Elaboración propia con base en las Tablas 2 y 3. En negritas, el mejor valor de cada medida." style={{ width: 830 }}>
          <table className="apa" style={{ width: "100%", fontSize: 26 }}>
            <thead>
              <tr>
                <th className="izq">Medida</th>
                <th>Unidad</th>
                <th>a) TOB</th>
                <th>b) E y G primero</th>
              </tr>
            </thead>
            <tbody>
              {filas.map(([m, u, a, b, mejor]) => (
                <tr key={m}>
                  <td className="izq">{m}</td>
                  <td>{u}</td>
                  <td style={{ fontWeight: mejor === "a" || mejor === "=" ? 700 : 400 }}>{a}</td>
                  <td style={{ fontWeight: mejor === "b" || mejor === "=" ? 700 : 400 }}>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Apa>
        <Apa tipo="Figura" num={4} titulo="Comparación de las medidas de desempeño" nota="Elaboración propia con los datos de la Tabla 4." style={{ flex: 1 }}>
          <Leyenda style={{ marginBottom: 4 }} />
          <div style={{ display: "flex" }}>
            <Barras
              w={520} h={520} max={60} paso={10} eje="Días" decimales
              grupos={[
                { label: "Tránsito\npromedio", a: TOB.flujoProm, b: JEFE.flujoProm },
                { label: "Retraso\npromedio", a: TOB.retrasoProm, b: JEFE.retrasoProm },
                { label: "Retraso\nmáximo", a: TOB.retrasoMax, b: JEFE.retrasoMax },
              ]}
            />
            <Barras
              w={330} h={520} max={8} paso={2} eje="Trabajos" decimales
              grupos={[
                { label: "Trabajos\ntardíos", a: TOB.nTardios, b: JEFE.nTardios },
                { label: "Trabajos en\nel sistema", a: TOB.trabajosProm, b: JEFE.trabajosProm },
              ]}
            />
          </div>
        </Apa>
      </div>
    </Slide>
  );
}

/* ===================================================================== 13 */
export function Verificacion() {
  const pesos = (prog) =>
    prog.filas.map((f, k) => (
      <mrow key={f.id}>
        {k > 0 && <mo>+</mo>}
        <mn>{prog.n - k}</mn>
        <mo>(</mo>
        <mn>{f.p}</mn>
        <mo>)</mo>
      </mrow>
    ));
  return (
    <Slide title="Verificación de la razonabilidad">
      <ul className="lista" style={{ fontSize: 27.5, lineHeight: 1.42 }}>
        <li>
          <b>Los tiempos cuadran.</b> En las dos tablas el último trabajo termina el día 44, que es justo la suma de los tiempos de
          procesamiento (8 + 3 + 7 + 1 + 10 + 6 + 5 + 4 = 44). No hay huecos ni traslapes, y cada inicio coincide con la terminación anterior.
        </li>
        <li>
          <b>El tránsito total se comprueba por otro camino.</b> El trabajo que va en la posición <i>k</i> se suma en el tránsito de él
          mismo y de todos los que vienen detrás, así que el total también es la suma de cada tiempo multiplicado por los lugares que faltan:
          <div style={{ margin: "6px 0 2px 10px" }}>
            <M size="chica"><T>a) </T>{pesos(TOB)}<O>=</O><N>{TOB.sumF}</N></M>
            <br />
            <M size="chica"><T>b) </T>{pesos(JEFE)}<O>=</O><N>{JEFE.sumF}</N></M>
          </div>
        </li>
        <li>
          <b>Los retrasos tienen sentido.</b> Ninguno es negativo, y E y G salen tarde en ambos programas porque su fecha ya había pasado:
          aunque E vaya primero, termina el día 10 y su fecha era el día −10, así que acumula 20 días.
        </li>
        <li>
          <b>Los promedios caen donde deben.</b> La TOB da el menor tránsito promedio posible <C>{LIBRO}, pp. 597–598</C>, así que el inciso
          b) tenía que salir más alto, y así fue. Además, ninguna secuencia puede tener un retraso máximo menor que 32 días: alguien
          termina siempre el día 44, y la fecha más holgada es la de A (día 12); 44 − 12 = 32.
        </li>
        <li>
          <b>La Ley de Little se cumple.</b> <M size="chica"><N>18.625</N><O>×</O><Fr n={<N>8</N>} d={<N>44</N>} /><O>=</O><N>3.39</N></M> y{" "}
          <M size="chica"><N>24</N><O>×</O><Fr n={<N>8</N>} d={<N>44</N>} /><O>=</O><N>4.36</N></M> trabajos, igual que en los cálculos.
        </li>
      </ul>
    </Slide>
  );
}

/* ===================================================================== 14 */
export function Interpretacion() {
  const porTrabajo = "ABCDEFGH".split("").map((id) => ({
    label: id,
    a: TOB.filas.find((f) => f.id === id).retraso,
    b: JEFE.filas.find((f) => f.id === id).retraso,
  }));
  return (
    <Slide title="Interpretación de resultados">
      <div style={{ display: "flex", gap: 50 }}>
        <div style={{ flex: 1, fontSize: 28 }}>
          <div className="sub azul">¿Qué regla gana en cada medida?</div>
          <ul className="lista">
            <li><b>TOB</b> gana en tránsito promedio (5.38 días menos), retraso promedio (3.50 días menos), trabajos tardíos (6 contra 8) e inventario en proceso (3.39 contra 4.36 trabajos).</li>
            <li><b>E y G primero</b> gana en el retraso máximo: 32 días contra 54.</li>
            <li>En <b>utilización</b> empatan con 100 %: la máquina nunca se detiene, así que el orden no cambia cuánto trabaja, sino quién espera.</li>
          </ul>
          <div className="sub azul" style={{ marginTop: 10 }}>El conflicto</div>
          <p className="p sin">
            Reducir el tránsito promedio y evitar un retraso enorme son objetivos que chocan. La TOB manda al final a E, el trabajo más
            largo, que ya venía atrasado, y termina con 54 días de retraso. Al subirlo al primer lugar, ese número baja a 20, pero los otros
            siete esperan 10 días más para empezar y todos terminan tarde.
          </p>
        </div>
        <Apa tipo="Figura" num={5} titulo="Retraso de cada trabajo según la regla" nota="Elaboración propia con los datos de las Tablas 2 y 3." style={{ width: 800 }}>
          <Leyenda style={{ marginBottom: 2 }} />
          <Barras w={800} h={560} max={60} paso={10} eje="Retraso (días)" grupos={porTrabajo} />
        </Apa>
      </div>
    </Slide>
  );
}

/* ===================================================================== 15 */
export function Ventajas() {
  const Col = ({ titulo, color, pros, contras }) => (
    <div style={{ flex: 1, borderTop: `8px solid ${color}`, paddingTop: 14 }}>
      <div className="sub" style={{ fontSize: 34 }}>{titulo}</div>
      <div className="sub azul" style={{ fontSize: 29 }}>Ventajas</div>
      <ul className="lista" style={{ fontSize: 28 }}>{pros.map((x, i) => <li key={i}>{x}</li>)}</ul>
      <div className="sub azul" style={{ fontSize: 29 }}>Limitaciones</div>
      <ul className="lista" style={{ fontSize: 28 }}>{contras.map((x, i) => <li key={i}>{x}</li>)}</ul>
    </div>
  );
  return (
    <Slide title="Ventajas y limitaciones">
      <div style={{ display: "flex", gap: 60 }}>
        <Col
          titulo="a) Regla TOB"
          color={COLORES.tob}
          pros={[
            "Da el menor tránsito promedio posible para una sola máquina.",
            "Mantiene menos trabajos en espera: menos inventario en proceso.",
            "Despacha rápido los pedidos chicos: D, B y H salen en 8 días.",
            "Es fácil de aplicar y de explicar al personal.",
          ]}
          contras={[
            "No mira las fechas de entrega.",
            "El trabajo más largo queda al final: E llega a 54 días de retraso.",
            "Con trabajos cortos llegando siempre, los largos podrían no empezar nunca (p. 598).",
          ]}
        />
        <Col
          titulo="b) E y G en primer lugar"
          color={COLORES.jefe}
          pros={[
            "Atiende primero a los clientes que ya estaban esperando.",
            "Baja el retraso de E de 54 a 20 días y el máximo a 32, el menor posible.",
            "Es una señal clara de servicio hacia esos dos clientes.",
          ]}
          contras={[
            "Empieza con el trabajo más largo y todos los demás esperan.",
            "Los 8 trabajos terminan tarde y el tránsito total sube 43 días.",
            "Depende del juicio de una persona; no es una regla que se pueda repetir igual cada semana.",
          ]}
        />
      </div>
    </Slide>
  );
}

/* ===================================================================== 16 */
export function Recomendacion() {
  return (
    <Slide title="Recomendación">
      <div style={{ display: "flex", gap: 50 }}>
        <div style={{ flex: 1 }}>
          <p className="p sin" style={{ marginBottom: 10 }}>Recomendamos programar la cortadora con la <b className="az">regla TOB</b>:</p>
          <Secuencia orden={TOB.orden} color={COLORES.tob} size={46} />
          <p className="p" style={{ marginTop: 16 }}>
            Gana en cuatro de las cinco medidas en que hay diferencia y deja menos material detenido en el taller. Pero no basta con
            ordenar la fila: el trabajo E necesita un plan propio.
          </p>
          <ul className="lista" style={{ fontSize: 28 }}>
            <li><b>Hablar hoy con el cliente de E</b> para pactar una fecha realista o entregas parciales.</li>
            <li><b>Evaluar tiempo extra o subcontratar</b> una parte del corte de E para que no espere 34 días.</li>
            <li><b>Adoptar la TOB truncada:</b> si un pedido supera cierto tiempo en la fila, pasa al primer lugar <C>{LIBRO}, p. 598</C>.</li>
            <li>
              <b>Si la dirección insiste en E y G primero,</b> que al menos vaya G antes que E: el tránsito total baja de {JEFE.sumF} a {URG_TOB.sumF} días
              y el retraso promedio de {f2(JEFE.retrasoProm)} a {f2(URG_TOB.retrasoProm)}, con el mismo retraso máximo.
            </li>
          </ul>
        </div>
        <Apa tipo="Figura" num={6} titulo="Entrega de un pedido terminado" nota={`Imagen creada con ${IA.herramienta} (${IA.cita}).`} style={{ width: 600 }}>
          <ImagenIA src={IMAGENES.recomendacion} w={600} h={450} texto="pieza cortada lista para entregar al cliente" />
        </Apa>
      </div>
    </Slide>
  );
}

/* ===================================================================== 17 */
export function Conclusion() {
  return (
    <Slide title="Conclusión">
      <div style={{ fontSize: 29, lineHeight: 1.5 }}>
        <p className="p">
          Programar ocho trabajos en una sola máquina parece sencillo, pero el ejercicio dejó claro que el orden decide quién espera y
          cuánto. Con la regla TOB, la cortadora entrega los trabajos en 18.63 días en promedio, con un retraso medio de 15.75 días y
          seis pedidos tarde. Cuando el jefe adelanta E y G, el tránsito promedio sube a 24 días, el retraso medio a 19.25 días y los ocho
          pedidos terminan fuera de plazo. La máquina trabaja los 44 días sin parar en los dos casos; lo que cambia es la fila.
        </p>
        <p className="p">
          Nos llamó la atención que ninguna de las dos reglas está equivocada: cada una es la mejor en algo distinto. La TOB minimiza
          el tiempo promedio, y la secuencia del jefe consigue el retraso máximo más bajo que se puede lograr, 32 días. Por eso la
          decisión no es solo matemática; depende de qué le cuesta más a la empresa, si muchos clientes un poco molestos o uno muy molesto.
        </p>
        <p className="p">
          Para Maquinados del Golfo recomendamos usar la TOB como regla de todos los días y acompañarla de tres medidas: un límite de
          espera que suba de lugar a cualquier pedido estancado, una llamada inmediata al cliente de E para acordar una nueva fecha o
          entregas parciales, y la revisión de tiempo extra o subcontratación para los trabajos largos. Si aun así se decide atender
          primero a los atrasados, conviene empezar por el más corto de ellos. Así el taller conserva la eficiencia de la TOB sin
          descuidar a los clientes que ya estaban esperando.
        </p>
      </div>
    </Slide>
  );
}

/* ===================================================================== 18 */
export function Referencias() {
  return (
    <Slide title="Referencias">
      <div style={{ fontSize: 27, lineHeight: 1.6 }}>
        {IA.referencias.map((r, i) => (
          <p key={i} style={{ paddingLeft: 48, textIndent: -48, marginBottom: 26 }}>
            {r}
          </p>
        ))}
      </div>
    </Slide>
  );
}

/* ===================================================================== 19 */
export function DeclaracionIA() {
  return (
    <Slide title="Declaración de uso de inteligencia artificial" largo>
      <div style={{ fontSize: 28, lineHeight: 1.55 }}>
        {IA.declaracion.map((t, i) => (
          <p key={i} className="p">
            {t}
          </p>
        ))}
      </div>
    </Slide>
  );
}
