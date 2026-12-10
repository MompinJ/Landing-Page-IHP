import { useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FileText, SquareCheckBig, ChartColumn, Droplet, CalendarDays, UserRound, KeyRound, Lock, BookOpen, ArrowLeftRight, Bell, Container,
  Smartphone, Navigation, Palette, WifiOff, FlaskConical, Boxes, ShieldCheck, ShieldAlert, Braces, FileDown, GitBranch, UserCheck, Tag, ScrollText, RotateCcw,
} from "lucide-react";
import { Slide, Item, Group, Card, Counter, Logo, SplitText, Flow, Draw, StaticCtx, DelayCtx, v, ease, easeInOut, spring } from "./ui.jsx";
import { HoyScreen, AguaScreen, DietaScreen, AvanceScreen, CalendarioScreen, OfflineScreen } from "./phone.jsx";

const ICO = { size: 44, strokeWidth: 2.25, strokeLinecap: "square", strokeLinejoin: "miter" };

function IconCard({ icon: I, title, children, cream, style }) {
  return (
    <Card cream={cream} style={style}>
      <motion.span className="ico" variants={{ hidden: { scale: 0, rotate: -30 }, show: { scale: 1, rotate: 0, transition: { ...spring, delay: 0.15 } } }} style={{ display: "inline-block" }}>
        <I {...ICO} />
      </motion.span>
      <h3>{title}</h3>
      <p>{children}</p>
    </Card>
  );
}

const Grid = ({ cols, gap = 34, top = 64, children, style }) => (
  <Group stagger={0.11} style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap, marginTop: top, ...style }}>
    {children}
  </Group>
);

const Bullets = ({ items, style, delay = 0 }) => (
  <Group as="ul" className="bullets" stagger={0.12} delay={delay} style={style}>
    {items.map((it, i) => (
      <Item as="li" key={i} variants={v.left}>
        <span>{it}</span>
      </Item>
    ))}
  </Group>
);

/* ============================================================ 1. Portada */
export function Portada() {
  return (
    <Slide dark footer={false} hero="NUTRICIÓN" style={{ padding: "128px 108px" }}>
      <Item variants={v.pop}>
        <Logo size={92} />
      </Item>
      <Item className="kicker" variants={v.left} style={{ marginTop: 92 }}>
        App del paciente · Nutrición
      </Item>
      <h1 style={{ font: "700 188px/0.98 var(--f-head)", letterSpacing: "-.035em", marginTop: 28 }}>
        <SplitText text="Check-Eat" stagger={0.08} />
        <SplitText text="Móvil" delay={0.15} />
      </h1>
      <Item variants={v.up} style={{ font: "500 48px/1.3 var(--f-head)", marginTop: 44 }}>
        Tu plan nutricional, contigo todos los días.
      </Item>
      <Item className="kicker" variants={v.fade} style={{ position: "absolute", left: 108, bottom: 82, fontSize: 19 }}>
        Universidad Cristóbal Colón · Construcción y Pruebas de Sistemas de Software
      </Item>
      <div className="float">
        <HoyScreen enter autoplay interactive={false} style={{ left: 1330, top: 98 }} />
      </div>
    </Slide>
  );
}

/* ============================================================ 2. Problema */
export function Problema() {
  return (
    <Slide kicker="01 · El problema" title="Entre consulta y consulta, el paciente se queda solo" titleWidth={1420} hero="PROBLEMA">
      <Grid cols={3} top={60}>
        <IconCard icon={FileText} title="El plan se pierde">
          Vive en papel o en un PDF que nadie vuelve a abrir. Al paciente le cuesta recordar qué le toca comer.
        </IconCard>
        <IconCard icon={SquareCheckBig} title="Registrar es tedioso">
          Anotar comidas y agua en libretas o chats toma tiempo, y sin internet ni siquiera se puede.
        </IconCard>
        <IconCard icon={ChartColumn} title="No se ve el avance">
          Sin datos, el paciente no percibe su progreso y pierde motivación antes de la siguiente cita.
        </IconCard>
      </Grid>
      <Group delay={0.5}>
        <Card cream style={{ marginTop: 56, display: "flex", alignItems: "center", gap: 26, padding: "34px 34px" }} pad={false}>
          <motion.svg width="44" height="44" viewBox="0 0 44 44" style={{ flex: "none" }}>
            <rect x="2" y="2" width="40" height="40" fill="var(--primary)" stroke="#000" strokeWidth="4" />
            <Draw d="M11 23l7 7 15-16" stroke="#fff" width={5} delay={0.6} duration={0.5} />
          </motion.svg>
          <motion.div variants={v.mask} style={{ font: "700 33px/1.3 var(--f-head)", color: "var(--primary-dark)" }}>
            Check-Eat Móvil pone el plan, el registro y el avance en el bolsillo del paciente.
          </motion.div>
        </Card>
      </Group>
    </Slide>
  );
}

/* ============================================================ 3. Vistazo */
export function Vistazo() {
  return (
    <Slide kicker="02 · La app de un vistazo" title="Cuatro pestañas y todo a un toque" hero="VISTAZO">
      <Grid cols={4} top={60} gap={34}>
        <IconCard icon={SquareCheckBig} title="Hoy">Las comidas del día y su cumplimiento.</IconCard>
        <IconCard icon={Droplet} title="Agua">Una botella que se llena hasta tu meta.</IconCard>
        <IconCard icon={CalendarDays} title="Calendario">Tu mes de un vistazo, con citas.</IconCard>
        <IconCard icon={UserRound} title="Perfil">Dieta, avance y más.</IconCard>
      </Grid>
      <Group stagger={0.07} delay={0.55} style={{ display: "flex", gap: 20, marginTop: 58, flexWrap: "wrap" }}>
        {["Dieta en PDF", "Curva de peso", "Adherencia", "Modo sin conexión", "Guía de uso"].map((t) => (
          <Item key={t} className="chip" variants={v.pop}>
            {t}
          </Item>
        ))}
      </Group>
      <Item className="lead" variants={v.up} style={{ marginTop: 46, maxWidth: 1460 }}>
        Los mismos datos que usa tu nutrióloga: lo que ella planea, tú lo ves; lo que tú registras, ella lo ve.
      </Item>
    </Slide>
  );
}

/* ============================================================ 4 a 9. Pantallas */
function PhoneSlide({ kicker, title, bullets, tag = "Pantalla ilustrativa", extra, children }) {
  return (
    <Slide>
      {children}
      <div style={{ position: "absolute", left: 108, top: 0, bottom: 60, width: 1130, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Item className="kicker" variants={v.left}>
          {kicker}
        </Item>
        <h1 className="title" style={{ maxWidth: 1130 }}>
          <SplitText text={title} />
        </h1>
        <Bullets items={bullets} style={{ marginTop: 46 }} delay={0.3} />
        <Group delay={0.9} style={{ display: "flex", gap: 20, marginTop: 40, alignItems: "center" }}>
          <Item className="chip" variants={v.pop}>
            {tag}
          </Item>
          {extra}
        </Group>
      </div>
    </Slide>
  );
}

export function Hoy() {
  return (
    <PhoneSlide
      kicker="03 · Hoy"
      title="Tus comidas del día, claras y sin vueltas"
      bullets={[
        <><b>Tu plan del día</b> con la hora de cada tiempo de comida.</>,
        <><b>Marca con un toque:</b> lo comí todo, una parte o algo diferente.</>,
        <><b>Avance visible:</b> “Hoy 2/5” te dice cuánto llevas.</>,
        <>Jala hacia abajo para actualizar.</>,
      ]}
    >
      <HoyScreen enter />
    </PhoneSlide>
  );
}

export function Agua() {
  return (
    <PhoneSlide
      kicker="04 · Agua"
      title="Una botella que se llena hasta tu meta"
      bullets={[
        <><b>Dos botones:</b> suma 250 o 500 ml en un toque.</>,
        <><b>Meta diaria</b> definida en tu plan.</>,
        <><b>Corrige fácil:</b> quita una toma desde “Tomas de hoy”.</>,
        <><b>Historial</b> de tu consumo por día.</>,
      ]}
    >
      <AguaScreen />
    </PhoneSlide>
  );
}

export function Dieta() {
  return (
    <PhoneSlide
      kicker="05 · Mi dieta"
      title="Tu plan semanal siempre contigo, también en PDF"
      bullets={[
        <><b>Dieta de la semana</b> con tiempos de comida y porciones.</>,
        <><b>Equivalentes del SMAE</b> explicados de forma sencilla.</>,
        <><b>Descarga en PDF</b> para imprimir o compartir.</>,
        <>Se actualiza cuando tu nutrióloga ajusta el plan.</>,
      ]}
    >
      <DietaScreen />
    </PhoneSlide>
  );
}

export function Avance() {
  return (
    <PhoneSlide
      kicker="06 · Mi avance"
      title="Ve tu progreso, no solo tu peso"
      tag="Datos de ejemplo"
      bullets={[
        <><b>Curva de peso</b> a lo largo de las consultas.</>,
        <><b>Medidas y composición</b> corporal.</>,
        <><b>Signos vitales y laboratorio</b> con historial.</>,
        <><b>Tu diagnóstico</b> explicado en tu perfil.</>,
      ]}
    >
      <AvanceScreen />
    </PhoneSlide>
  );
}

export function Calendario() {
  return (
    <PhoneSlide
      kicker="07 · Calendario"
      title="Tu mes completo en una sola mirada"
      bullets={[
        <><b>Verde:</b> día cumplido.</>,
        <><b>Punto azul:</b> tienes cita.</>,
        <><b>Toca un día</b> y revisa cómo te fue, comida por comida.</>,
        <>Adherencia semanal y mensual para ver tu constancia.</>,
      ]}
    >
      <CalendarioScreen />
    </PhoneSlide>
  );
}

export function SinConexion() {
  const [phase, setPhase] = useState("offline");
  const isStatic = useContext(StaticCtx);
  const run = () => {
    if (phase !== "offline") return setPhase("offline");
    setPhase("syncing");
    setTimeout(() => setPhase("synced"), 1400);
  };
  return (
    <PhoneSlide
      kicker="08 · Sin conexión"
      title="Registra aunque no haya internet"
      bullets={[
        <><b>Todo se guarda en tu teléfono</b> y se envía solo al volver la red.</>,
        <><b>Un aviso arriba</b> te dice cuántos registros faltan por enviar.</>,
        <><b>Sin perder nada:</b> comidas y agua se sincronizan juntas.</>,
        <>Ideal para cuando comes fuera o con mala señal.</>,
      ]}
      extra={
        !isStatic && (
          <Item as="button" variants={v.pop} className="chip green interactive" onClick={run} style={{ boxShadow: "5px 5px 0 #000", display: "inline-flex", gap: 10 }}>
            {phase === "offline" ? <WifiOff size={18} strokeWidth={2.5} /> : <ArrowLeftRight size={18} strokeWidth={2.5} />}
            {phase === "offline" ? "Simular: vuelve la red" : "Reiniciar demo"}
          </Item>
        )
      }
    >
      <OfflineScreen phase={phase} />
    </PhoneSlide>
  );
}

/* ============================================================ 10. Confianza */
export function Confianza() {
  return (
    <Slide kicker="09 · Confianza y privacidad" title="Tus datos son tuyos y están cuidados" hero="PRIVACIDAD">
      <Grid cols={3} top={60}>
        <IconCard icon={KeyRound} title="Acceso con código">Tu nutrióloga te da un código de activación para crear tu acceso.</IconCard>
        <IconCard icon={Lock} title="Sesión protegida">La sesión se guarda en el almacenamiento seguro del teléfono y se renueva sola.</IconCard>
        <IconCard icon={UserRound} title="Solo lo tuyo">Cada paciente ve únicamente su propia información.</IconCard>
      </Grid>
      <Item className="lead" variants={v.up} style={{ marginTop: 60, maxWidth: 1500 }}>
        La comunicación con el servidor se asegura con HTTPS antes del piloto, y se programan respaldos automáticos para proteger el historial.
      </Item>
    </Slide>
  );
}

/* ============================================================ 11. Primeros pasos */
export function PrimerosPasos() {
  const steps = [
    ["1", "Recibe tu código", "Tu nutrióloga lo genera al armar tu plan."],
    ["2", "Activa tu cuenta", "Instala la app, canjea el código y crea tu acceso."],
    ["3", "Sigue la guía", "Unos pasos cortos te muestran todo: Hoy, Agua, Calendario, Perfil y el modo sin conexión."],
  ];
  return (
    <Slide kicker="10 · Primeros pasos" title="De la consulta a tu primer registro en tres pasos" titleWidth={1440} hero="PASOS">
      <Group stagger={0.3} style={{ display: "flex", alignItems: "center", gap: 26, marginTop: 60 }}>
        {steps.map(([n, t, d], i) => (
          <div key={n} style={{ display: "contents" }}>
            <Card cream={i === 2} style={{ flex: 1, alignSelf: "stretch", minHeight: 350 }}>
              <div className="big-num" style={{ fontSize: 100, overflow: "hidden" }}>
                <motion.div variants={{ hidden: { y: "100%" }, show: { y: 0, transition: { duration: 0.6, ease, delay: 0.15 } } }}>{n}</motion.div>
              </div>
              <h3 style={{ marginTop: 26 }}>{t}</h3>
              <p>{d}</p>
            </Card>
            {i < 2 && (
              <motion.div variants={{ hidden: {}, show: {} }}>
                <Flow width={64} delay={0.3} />
              </motion.div>
            )}
          </div>
        ))}
      </Group>
      <Item variants={v.up} style={{ marginTop: 60, display: "flex", alignItems: "center", gap: 20 }}>
        <BookOpen {...ICO} color="var(--primary-dark)" />
        <span className="lead">La guía de uso queda disponible siempre en la app.</span>
      </Item>
    </Slide>
  );
}

/* ============================================================ 12. Arquitectura */
function Node({ title, sub, cream, style }) {
  return (
    <Card cream={cream} pad={false} style={{ padding: "26px 20px", textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "center", ...style }}>
      <div style={{ font: "700 30px/1.1 var(--f-head)", color: "var(--primary-dark)" }}>{title}</div>
      <div style={{ font: "400 19px/1.35 var(--f-body)", marginTop: 10 }}>{sub}</div>
    </Card>
  );
}

export function Arquitectura() {
  return (
    <Slide kicker="Estructura técnica · Arquitectura" title="Un sistema, tres piezas conectadas" hero="SISTEMA">
      <Group stagger={0.16} style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 56, height: 260 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 28, width: 340, alignSelf: "stretch" }}>
          <Node title="App móvil" sub="Pacientes · Android e iOS" cream style={{ flex: 1 }} />
          <Node title="Web" sub="Nutrióloga y personal" style={{ flex: 1 }} />
        </div>
        <Flow width={66} both delay={0.4} />
        <Node title="Proxy Caddy" sub="Conexión segura (HTTPS)" style={{ flex: 1, alignSelf: "stretch" }} />
        <Flow width={66} delay={0.6} />
        <Node title="API NestJS" sub="Reglas del negocio, sesión y PDF" cream style={{ flex: 1, alignSelf: "stretch" }} />
        <Flow width={66} delay={0.8} />
        <Node title="PostgreSQL" sub="Datos del sistema" style={{ flex: 1, alignSelf: "stretch" }} />
      </Group>
      <Grid cols={3} top={50} style={{ gridTemplateColumns: "1fr 0.96fr 1.32fr", gap: 26 }}>
        <IconCard icon={ArrowLeftRight} title="Un solo servidor (API)">La app y la web usan los mismos datos y las mismas reglas.</IconCard>
        <IconCard icon={Bell} title="Servicios externos">Notificaciones de Expo y compilación de la app con EAS.</IconCard>
        <IconCard icon={Container} title="Todo en contenedores">Docker Compose levanta el servidor y la base de datos igual en cualquier equipo.</IconCard>
      </Grid>
    </Slide>
  );
}

/* ============================================================ 13. Lenguajes */
export function Lenguajes() {
  const rows = [
    ["App móvil", "JavaScript · React Native · Expo", "Un solo código para Android e iOS y cambios al instante en el teléfono."],
    ["Servidor", "TypeScript · NestJS 11", "Estructura por módulos y tipado que detecta errores antes de ejecutar."],
    ["Web", "TypeScript · React · Vite · Tailwind", "Interfaz rápida con componentes reutilizables y estilos consistentes."],
    ["Datos", "PostgreSQL 16 · TypeORM", "Base relacional confiable para información clínica con relaciones claras."],
    ["Despliegue", "Docker · Caddy · DigitalOcean", "Mismo entorno en desarrollo y producción, con certificado automático."],
  ];
  return (
    <Slide kicker="Estructura técnica · Lenguajes" title="Qué usamos y por qué lo elegimos" hero="STACK">
      <Group stagger={0.12} style={{ display: "flex", flexDirection: "column", gap: 20, marginTop: 52 }}>
        {rows.map(([k, t, d]) => (
          <Card key={k} pad={false} style={{ display: "grid", gridTemplateColumns: "300px 520px 1fr", minHeight: 96 }} whileHover={{}}>
            <motion.div
              style={{ background: "var(--primary-dark)", color: "#fff", display: "flex", alignItems: "center", padding: "0 26px", font: "700 19px/1 var(--f-mono)", letterSpacing: ".12em", textTransform: "uppercase", transformOrigin: "left" }}
              variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 0.5, ease: easeInOut, delay: 0.1 } } }}
            >
              {k}
            </motion.div>
            <div style={{ display: "flex", alignItems: "center", padding: "16px 26px", font: "700 29px/1.25 var(--f-head)", color: "var(--primary-dark)", borderRight: "3px solid #000" }}>{t}</div>
            <div style={{ display: "flex", alignItems: "center", padding: "16px 28px", font: "400 24px/1.4 var(--f-body)" }}>{d}</div>
          </Card>
        ))}
      </Group>
    </Slide>
  );
}

/* ============================================================ 14. App por dentro */
export function AppDentro() {
  return (
    <Slide kicker="Estructura técnica · App móvil" title="La app por dentro" hero="APP">
      <Grid cols={3} top={56} gap={30}>
        <IconCard icon={Smartphone} title="React Native + Expo">Un código, dos plataformas. Expo SDK 58 y compilación con EAS Build.</IconCard>
        <IconCard icon={Navigation} title="Navegación y pantallas">React Navigation y una carpeta por función: Hoy, Agua, Calendario, Perfil y más.</IconCard>
        <IconCard icon={Palette} title="Sistema de diseño propio">Colores, tipografías y componentes reutilizables que mantienen la app consistente.</IconCard>
        <IconCard icon={Lock} title="Sesión segura">Se guarda en el almacenamiento seguro del teléfono y se renueva sola.</IconCard>
        <IconCard icon={WifiOff} title="Modo sin conexión">Cola de registros en el teléfono y sincronización por lotes al volver la red.</IconCard>
        <IconCard icon={FlaskConical} title="Pruebas automáticas">8 suites con Jest que cubren los flujos principales de la app.</IconCard>
      </Grid>
    </Slide>
  );
}

/* ============================================================ 15. Servidor por dentro */
export function ServidorDentro() {
  return (
    <Slide kicker="Estructura técnica · Servidor" title="El servidor por dentro" hero="API">
      <Grid cols={3} top={56} gap={30}>
        <IconCard icon={Boxes} title="NestJS por módulos">Autenticación, pacientes, dietas, citas y seguimiento, cada uno con su propio código.</IconCard>
        <IconCard icon={KeyRound} title="Sesión y acceso">JWT con renovación, contraseñas cifradas con bcrypt y permisos por rol.</IconCard>
        <IconCard icon={ShieldCheck} title="Datos validados">Cada petición se valida (incluidos rangos de medidas) antes de guardarse.</IconCard>
        <IconCard icon={ShieldAlert} title="Protección">helmet y límite de peticiones para evitar abusos.</IconCard>
        <IconCard icon={Braces} title="Respuestas estándar">Todas las respuestas y errores llegan en el mismo formato para la app y la web.</IconCard>
        <IconCard icon={FileDown} title="Reportes en PDF">Generados en el servidor con Puppeteer y plantillas.</IconCard>
      </Grid>
    </Slide>
  );
}

/* ============================================================ 16. Base de datos */
function Stat({ children, label, cream }) {
  return (
    <Card cream={cream} style={{ minHeight: 236 }}>
      <div className="big-num">{children}</div>
      <p style={{ marginTop: 18 }}>{label}</p>
    </Card>
  );
}

export function BaseDatos() {
  return (
    <Slide kicker="Estructura técnica · Base de datos" title="Datos ordenados y con historial" hero="DATOS">
      <Grid cols={3} top={56} gap={30}>
        <Stat label="tablas de información"><Counter to={39} /></Stat>
        <Stat label="migraciones versionadas"><Counter to={20} delay={0.55} /></Stat>
        <Stat label="versión de PostgreSQL"><Counter to={16} delay={0.7} /></Stat>
      </Grid>
      <Bullets
        delay={0.4}
        style={{ marginTop: 56, maxWidth: 1560 }}
        items={[
          <><b>Migraciones reversibles:</b> cada cambio a la estructura se aplica y se puede deshacer de forma controlada.</>,
          <><b>Historial que se conserva:</b> signos vitales, laboratorios y dietas guardan versiones, no se sobrescriben.</>,
          <><b>Reglas dentro de la base:</b> por ejemplo, una sola dieta activa por paciente y semana.</>,
        ]}
      />
    </Slide>
  );
}

/* ============================================================ 17. Despliegue */
export function Despliegue() {
  const steps = [
    ["DigitalOcean", "Servidor (Droplet) y web", true],
    ["Docker Compose", "API + base de datos"],
    ["Caddy", "Proxy y certificado automático"],
    ["App Android", "Compilada con EAS Build"],
  ];
  return (
    <Slide kicker="Estructura técnica · Despliegue" title="Check-Eat ya está desplegado" hero="DEPLOY">
      <Group stagger={0.2} style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 56 }}>
        {steps.map(([t, s, c], i) => (
          <div key={t} style={{ display: "contents" }}>
            <Node title={t} sub={s} cream={c} style={{ flex: 1 }} />
            {i < steps.length - 1 && <Flow width={60} delay={0.3} />}
          </div>
        ))}
      </Group>
      <Group stagger={0.08} delay={0.9} style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 34, maxWidth: 1400 }}>
        {["Versión 1.0.0 entregada · 13 nov 2026", "Servidor en DigitalOcean", "Web en DigitalOcean", "Apps conectadas al mismo servidor"].map((t) => (
          <Item key={t} className="chip green" variants={v.pop}>
            {t}
          </Item>
        ))}
      </Group>
      <Bullets
        delay={1.1}
        style={{ marginTop: 44 }}
        items={[
          <><b>Dos entornos:</b> uno para desarrollar y otro de producción, con el mismo Docker.</>,
          <><b>Sin secretos en el código:</b> contraseñas y llaves viven en variables de entorno.</>,
          <><b>Siguiente paso:</b> dominio propio con HTTPS y respaldos automáticos antes del piloto.</>,
        ]}
      />
    </Slide>
  );
}

/* ============================================================ 18. Versiones */

/* ============================================================ 19. Calidad */
export function Calidad() {
  return (
    <Slide kicker="Estructura técnica · Calidad" title="Calidad antes de cada entrega" hero="CALIDAD">
      <Grid cols={3} top={56} gap={30}>
        <Stat label="especificaciones de prueba en el servidor"><Counter to={58} /></Stat>
        <Stat label="suites de prueba en la app móvil"><Counter to={8} delay={0.55} /></Stat>
        <Stat label="casos automáticos en la app"><Counter to={63} delay={0.7} /></Stat>
      </Grid>
      <Bullets
        delay={0.4}
        style={{ marginTop: 56 }}
        items={[
          <><b>Jest</b> en servidor y app, con pruebas de fórmulas y reglas importantes.</>,
          <><b>Plan de mantenimiento:</b> cambios clasificados, priorizados y con análisis de impacto.</>,
          <><b>Mejora continua:</b> pruebas automáticas en cada cambio y monitoreo del servicio.</>,
        ]}
      />
    </Slide>
  );
}

/* ============================================================ 20. Piloto y modelo */

/* ============================================================ El sistema: web + app */
// Video de ambiente en bucle (tomas de Krea; la interfaz nunca es generada: las pantallas son capturas reales)
function LoopVideo({ src, style }) {
  const isStatic = useContext(StaticCtx);
  return (
    <video
      src={src}
      autoPlay={!isStatic}
      muted
      loop
      playsInline
      preload="auto"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", ...style }}
    />
  );
}

// Cambia de indice cada `ms` (en modo estatico se queda en el primero)
function useCycle(n, ms) {
  const isStatic = useContext(StaticCtx);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (isStatic) return;
    const t = setInterval(() => setI((k) => (k + 1) % n), ms);
    return () => clearInterval(t);
  }, [n, ms, isStatic]);
  return [i, setI];
}

function SideVideo({ src, tag, text }) {
  return (
    <Item
      variants={v.stamp}
      style={{ position: "relative", flex: 1, height: "100%", border: "4px solid #000", overflow: "hidden", background: "#000" }}
    >
      <LoopVideo src={src} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(6,30,18,.92) 100%)" }} />
      <div style={{ position: "absolute", left: 34, right: 34, bottom: 30, color: "#fff" }}>
        <div className="chip green" style={{ border: "3px solid #000" }}>{tag}</div>
        <p style={{ font: "500 28px/1.35 var(--f-body)", marginTop: 16 }}>{text}</p>
      </div>
    </Item>
  );
}

export function Sistema() {
  return (
    <Slide kicker="El sistema completo" title="Check-Eat es una web y una app, conectadas" titleWidth={1560} hero="SISTEMA">
      <Group delay={0.4} stagger={0.2} style={{ position: "absolute", left: 108, right: 108, top: 318, height: 590, display: "flex", alignItems: "center" }}>
        <SideVideo src="web/w1.mp4" tag="Web · Nutrióloga" text="Arma el plan, agenda las citas y registra las mediciones en consulta." />
        <Item variants={v.fade} style={{ width: 190, flex: "none", display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          <Flow width={130} both delay={0.9} />
          <div style={{ font: "700 15px/1.3 var(--f-mono)", letterSpacing: ".12em", textTransform: "uppercase", color: "var(--primary-dark)", textAlign: "center" }}>
            Un solo
            <br />
            servidor
          </div>
        </Item>
        <SideVideo src="web/w4.mp4" tag="App · Paciente" text="Sigue su plan, registra lo que come y ve su avance todos los días." />
      </Group>
    </Slide>
  );
}

const WEB_SHOTS = ["dashboard", "pacientes", "paciente", "dieta", "citas", "reporte"];

function Laptop({ src, style }) {
  return (
    <div style={{ position: "absolute", ...style }}>
      <div style={{ background: "#0b0b0b", border: "4px solid #000", padding: 16, boxShadow: "16px 16px 0 #000" }}>
        <div style={{ position: "relative", aspectRatio: "16 / 10", overflow: "hidden", background: "var(--bg)" }}>
          <AnimatePresence initial={false}>
            <motion.img
              key={src}
              src={src}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease }}
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }}
            />
          </AnimatePresence>
        </div>
      </div>
      <div style={{ height: 26, margin: "0 -60px", background: "#1c1c1c", border: "4px solid #000", borderTop: "none" }} />
    </div>
  );
}

export function WebNutriologa() {
  const [i] = useCycle(WEB_SHOTS.length, 2600);
  return (
    <Slide dark hero="WEB">
      <LoopVideo src="web/w2.mp4" />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(8,40,24,.96) 0%, rgba(8,40,24,.9) 42%, rgba(8,40,24,.55) 100%)" }} />
      <div style={{ position: "absolute", left: 108, top: 0, bottom: 60, width: 700, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Item className="kicker" variants={v.left} style={{ color: "var(--mint)" }}>
          La web de la nutrióloga
        </Item>
        <h1 className="title" style={{ color: "#fff" }}>
          <SplitText text="Todo empieza en su consultorio" />
        </h1>
        <Group as="ul" className="bullets bullets-dark" stagger={0.12} delay={0.3} style={{ marginTop: 40 }}>
          {[
            <><b>Expediente</b> y primera cita de cada paciente.</>,
            <><b>Dieta semanal:</b> calorías, macros y equivalentes.</>,
            <><b>Agenda</b> de citas y consultorios.</>,
            <><b>Análisis clínico</b> y reporte en PDF.</>,
          ].map((it, k) => (
            <Item as="li" key={k} variants={v.left}>
              <span>{it}</span>
            </Item>
          ))}
        </Group>
        <Group delay={0.9} style={{ marginTop: 40 }}>
          <Item className="chip" variants={v.pop}>
            Capturas reales del sistema
          </Item>
        </Group>
      </div>
      <Item variants={v.right}>
        <Laptop src={`web/${WEB_SHOTS[i]}.jpg`} style={{ left: 880, top: 230, width: 930 }} />
      </Item>
    </Slide>
  );
}

const PAIRS = [
  { k: "Dieta", web: "dieta", app: "app_dieta", from: "Arma la dieta semanal", to: "Mi dieta" },
  { k: "Citas", web: "citas", app: "app_cal", from: "Agenda la cita", to: "Calendario y próxima cita" },
  { k: "Avance", web: "reporte", app: "app_avance", from: "Registra las mediciones", to: "Mi avance" },
];

export function WebApp() {
  const [i, setI] = useCycle(PAIRS.length, 4200);
  const p = PAIRS[i];
  const fade = { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 }, transition: { duration: 0.5, ease } };
  return (
    <Slide dark footer={false} hero="CONEXIÓN">
      <LoopVideo src="web/w3.mp4" />
      <div style={{ position: "absolute", inset: 0, background: "rgba(8,40,24,.86)" }} />
      <div style={{ position: "absolute", left: 108, right: 108, top: 92 }}>
        <Item className="kicker" variants={v.left} style={{ color: "var(--mint)" }}>
          De la web a la app
        </Item>
        <h1 className="title" style={{ color: "#fff", maxWidth: 1500 }}>
          <SplitText text="Lo que ella guarda en la web, le llega al paciente" />
        </h1>
        <Group delay={0.5} className="interactive" style={{ display: "flex", gap: 18, marginTop: 34 }}>
          {PAIRS.map((q, k) => (
            <Item key={q.k} variants={v.pop}>
              <button className={`chip ${k === i ? "green" : ""}`} onClick={() => setI(k)} style={{ border: "3px solid #000" }}>
                {q.k}
              </button>
            </Item>
          ))}
        </Group>
      </div>
      <Item variants={v.up} style={{ position: "absolute", left: 108, right: 108, top: 400, height: 600, display: "flex", alignItems: "center", gap: 0 }}>
        <div style={{ width: 1000, flex: "none" }}>
          <div className="kicker" style={{ color: "var(--mint)", marginBottom: 14 }}>
            Web · {p.from}
          </div>
          <div style={{ position: "relative", height: 520, border: "4px solid #000", boxShadow: "12px 12px 0 #000", overflow: "hidden", background: "var(--bg)" }}>
            <AnimatePresence initial={false}>
              <motion.img key={p.web} src={`web/${p.web}.jpg`} {...fade} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "left top" }} />
            </AnimatePresence>
          </div>
        </div>
        <div style={{ flex: 1, display: "flex", justifyContent: "center", paddingTop: 40 }}>
          <Flow width={150} delay={0.9} color="var(--mint)" />
        </div>
        <div style={{ width: 400, flex: "none" }}>
          <div className="kicker" style={{ color: "var(--mint)", marginBottom: 14 }}>
            App · {p.to}
          </div>
          <div style={{ position: "relative", height: 520, border: "4px solid #000", boxShadow: "12px 12px 0 #000", overflow: "hidden", background: "#fff" }}>
            <AnimatePresence initial={false}>
              <motion.img key={p.app} src={`web/${p.app}.jpg`} {...fade} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />
            </AnimatePresence>
          </div>
        </div>
      </Item>
    </Slide>
  );
}

/* ============================================================ Cierre */
// Toma de Krea (cocina al amanecer, contrapunto de la noche del trailer) que se funde
// a verde de marca con el cierre. En modo estatico se ve directo la tarjeta final.
export function Cierre() {
  const isStatic = useContext(StaticCtx);
  const at = (d) => (isStatic ? { duration: 0 } : { delay: d, duration: 0.9, ease });
  const hidden = isStatic ? false : undefined;
  return (
    <div className="slide dark" style={{ padding: 0, background: "#000" }}>
      {!isStatic && <video src="web/cierre.mp4" autoPlay muted playsInline preload="auto" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />}
      <motion.div
        initial={hidden ?? { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={isStatic ? { duration: 0 } : { delay: 5, duration: 1.6, ease: easeInOut }}
        style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(15,76,45,.9) 0%, rgba(6,30,18,.97) 75%)" }}
      />
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", color: "#fff" }}>
        <motion.div initial={hidden ?? { opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={isStatic ? { duration: 0 } : { delay: 5.8, ...spring }}>
          <Logo size={120} shadow={8} />
        </motion.div>
        <motion.div initial={hidden ?? { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={at(6.3)} style={{ font: "500 40px/1.2 var(--f-head)", marginTop: 44, color: "var(--mint)" }}>
          Tu plan, en tu bolsillo.
        </motion.div>
        <motion.div initial={hidden ?? { opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={at(6.9)} style={{ font: "700 200px/1 var(--f-head)", letterSpacing: "-.035em", marginTop: 34 }}>
          Gracias
        </motion.div>
        <motion.div initial={hidden ?? { opacity: 0 }} animate={{ opacity: 1 }} transition={at(7.8)} className="kicker" style={{ marginTop: 46, fontSize: 22, color: "var(--mint)" }}>
          ¿Preguntas?
        </motion.div>
      </div>
    </div>
  );
}

/* ============================================================ 21. Trailer */
// Cierre: trailer de 60 s a pantalla completa. El mp4 vive junto al index.html
// (public/ en dev, se copia al publicar) para no inflar el HTML autocontenido.
export function Trailer() {
  const ref = useRef(null);
  const isStatic = useContext(StaticCtx);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  // Intenta reproducir con sonido; si el navegador lo bloquea (sin interaccion previa),
  // arranca en silencio y el primer clic activa el audio.
  useEffect(() => {
    const el = ref.current;
    if (!el || isStatic) return;
    el.muted = false;
    el.play().catch(() => {
      el.muted = true;
      setMuted(true);
      el.play().catch(() => {});
    });
  }, [isStatic]);
  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    if (el.muted) {
      el.muted = false;
      setMuted(false);
      if (el.paused) el.play();
      return;
    }
    if (el.paused) {
      if (el.ended) el.currentTime = 0;
      el.play();
    } else el.pause();
  };
  const hint = muted ? "Clic para activar el sonido" : !playing ? "Clic en el video para reproducir" : null;
  return (
    <div className="slide dark" style={{ padding: 0, background: "#000" }}>
      <video
        ref={ref}
        className="interactive"
        src="trailer.mp4"
        poster="trailer-poster.jpg"
        playsInline
        preload="auto"
        onClick={toggle}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", cursor: "pointer" }}
      />
      {hint && (
        <div style={{ position: "absolute", left: 108, bottom: 60, pointerEvents: "none", font: "700 18px/1 var(--f-mono)", letterSpacing: ".14em", textTransform: "uppercase", color: "var(--mint)" }}>
          {hint}
        </div>
      )}
    </div>
  );
}
