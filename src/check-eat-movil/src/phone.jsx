import { useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, WifiOff, Wifi } from "lucide-react";
import { DelayCtx, StaticCtx, Counter, Draw, ease, easeInOut, spring, v } from "./ui.jsx";

const TABS = [
  ["hoy", "Hoy"],
  ["agua", "Agua"],
  ["calend", "Calend"],
  ["perfil", "Perfil"],
];

/* Marco del telefono. `enter` lo hace entrar desde abajo; sin el, el marco
   queda quieto y solo cambia la pantalla (transicion "screen" entre laminas 4 a 9). */
export function Phone({ tab, kicker, title, children, enter = false, style }) {
  return (
    <motion.div
      className="phone"
      style={{ left: 1356, top: 104, ...style }}
      variants={
        enter
          ? { hidden: { opacity: 0, y: 120, rotate: 4 }, show: { opacity: 1, y: 0, rotate: 0, transition: { duration: 0.9, ease } } }
          : { hidden: {}, show: {} }
      }
    >
      <div className="phone-head">
        <motion.div className="ph-k" variants={v.fade}>
          {kicker}
        </motion.div>
        <div style={{ overflow: "hidden" }}>
          <motion.div className="ph-t" variants={v.rise}>
            {title}
          </motion.div>
        </div>
      </div>
      <motion.div className="phone-body" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } } }}>
        {children}
      </motion.div>
      <div className="phone-tabs">
        {TABS.map(([k, label]) => (
          <div key={k} className={tab === k ? "on" : ""}>
            {label}
          </div>
        ))}
      </div>
    </motion.div>
  );
}

const rowIn = { hidden: { opacity: 0, x: 40 }, show: { opacity: 1, x: 0, transition: { duration: 0.5, ease } } };

// Casilla con palomita que se dibuja
export function Check({ on, delay = 0 }) {
  const isStatic = useContext(StaticCtx);
  const base = useContext(DelayCtx);
  return (
    <motion.div
      className={`box ${on ? "on" : ""}`}
      initial={false}
      animate={{ backgroundColor: on ? "#42956f" : "#ffffff", scale: on ? [1, 1.25, 1] : 1 }}
      transition={{ duration: 0.35, delay: isStatic ? 0 : delay ? base + delay : 0 }}
    >
      {on && (
        <svg width="18" height="18" viewBox="0 0 18 18">
          <motion.path
            d="M3 9.5l4 4L15 5"
            fill="none"
            stroke="#fff"
            strokeWidth="3.2"
            strokeLinecap="square"
            initial={isStatic ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.35, delay: isStatic ? 0 : (delay ? base + delay : 0) + 0.12, ease }}
          />
        </svg>
      )}
    </motion.div>
  );
}

/* ------------------------------------------------------------ Hoy */
const MEALS = [
  ["08:00", "Desayuno"],
  ["11:00", "Colación"],
  ["14:30", "Comida"],
  ["18:00", "Colación"],
  ["20:30", "Cena"],
];

export function HoyScreen({ enter, interactive = true, style, autoplay = false }) {
  const isStatic = useContext(StaticCtx);
  const base = useContext(DelayCtx);
  // en la portada las dos primeras comidas se marcan solas, una tras otra
  const [checks, setChecks] = useState(autoplay && !isStatic ? [false, false, false, false, false] : [true, true, false, false, false]);
  useEffect(() => {
    if (!autoplay || isStatic) return;
    const ts = [setTimeout(() => setChecks((c) => [true, ...c.slice(1)]), (base + 1.6) * 1000), setTimeout(() => setChecks((c) => [c[0], true, ...c.slice(2)]), (base + 2.2) * 1000)];
    return () => ts.forEach(clearTimeout);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const done = checks.filter(Boolean).length;
  const toggle = (i) => interactive && setChecks((c) => c.map((x, j) => (j === i ? !x : x)));
  const current = checks.findIndex((x) => !x);
  return (
    <Phone
      tab="hoy"
      enter={enter}
      style={style}
      kicker="Martes 18 de noviembre"
      title={
        <>
          Hoy{" "}
          <motion.span key={done} initial={isStatic ? false : { y: -14, opacity: 0.2 }} animate={{ y: 0, opacity: 1 }} transition={spring} style={{ display: "inline-block" }}>
            {done}
          </motion.span>
          /5
        </>
      }
    >
      {MEALS.map(([t, n], i) => (
        <motion.div key={i} variants={rowIn} className={`row ${interactive ? "interactive" : ""} ${i === current ? "cream" : ""}`} onClick={() => toggle(i)} style={{ transition: "background-color .3s" }}>
          <span className="t">{t}</span>
          <span className="n">{n}</span>
          <Check on={checks[i]} />
        </motion.div>
      ))}
      {interactive && <TapHint text="Toca una comida para marcarla" />}
    </Phone>
  );
}

export function TapHint({ text }) {
  return (
    <motion.div className="hint" style={{ position: "absolute", left: 22, bottom: 22 }} variants={v.fade}>
      <motion.i animate={{ scale: [1, 1.6, 1], opacity: [1, 0.4, 1] }} transition={{ duration: 1.6, repeat: Infinity }} />
      {text}
    </motion.div>
  );
}

/* ------------------------------------------------------------ Agua */
const GOAL = 2400;
const fmtL = (ml) => (ml % 100 === 0 ? (ml / 1000).toFixed(1) : (ml / 1000).toFixed(2));

export function AguaScreen() {
  const isStatic = useContext(StaticCtx);
  const base = useContext(DelayCtx);
  const [tomas, setTomas] = useState([]); // tomas agregadas en vivo, para poder deshacerlas
  const ml = Math.min(GOAL, 1500 + tomas.reduce((a, b) => a + b, 0));
  const pct = ml / GOAL;
  const add = (x) => ml < GOAL && setTomas((t) => [...t, x]);
  const undo = () => setTomas((t) => t.slice(0, -1));
  // botella: cuerpo de y=44 a y=236 en un viewBox de 120x240
  const top = 44;
  const bottom = 234;
  const level = bottom - (bottom - top) * pct;
  return (
    <Phone tab="agua" kicker="Agua" title={`${fmtL(ml)} de 2.4 L`}>
      <motion.div variants={v.pop} style={{ display: "grid", placeItems: "center", marginTop: 4 }}>
        <svg width="150" height="300" viewBox="0 0 120 240">
          <defs>
            <clipPath id="bottle-clip">
              <path d="M40 30v12L14 80v156h92V80L80 42V30z" />
            </clipPath>
          </defs>
          <path d="M40 30v12L14 80v156h92V80L80 42V30z" fill="#fff" />
          <g clipPath="url(#bottle-clip)">
            <motion.g initial={isStatic ? false : { y: bottom + 10 }} animate={{ y: level }} transition={{ duration: isStatic ? 0 : 1.2, delay: tomas.length ? 0 : base + 0.6, ease: easeInOut }}>
              <motion.path
                d="M-120 6 Q-105 0 -90 6 T-60 6 T-30 6 T0 6 T30 6 T60 6 T90 6 T120 6 T150 6 T180 6 V260 H-120 Z"
                fill="var(--accent)"
                animate={isStatic ? undefined : { x: [0, 60] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
              />
            </motion.g>
          </g>
          <path d="M40 30v12L14 80v156h92V80L80 42V30z" fill="none" stroke="#000" strokeWidth="4" />
          <rect x="36" y="6" width="48" height="24" fill="#fff" stroke="#000" strokeWidth="4" />
        </svg>
      </motion.div>
      <motion.div
        variants={rowIn}
        className="row interactive"
        onClick={undo}
        title="Quitar la ultima toma"
        style={{ justifyContent: "center", marginTop: 18, height: 64, font: "700 19px/1 var(--f-mono)", letterSpacing: ".08em" }}
      >
        <motion.span key={Math.floor(pct * 100)} initial={isStatic ? false : { scale: 1.3 }} animate={{ scale: 1 }} transition={spring}>
          {pct >= 1 ? "META CUMPLIDA · 100 %" : `${Math.floor(pct * 100)} % DE TU META`}
        </motion.span>
      </motion.div>
      <motion.div variants={rowIn} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {[250, 500].map((x) => (
          <motion.button
            key={x}
            className="interactive"
            onClick={() => add(x)}
            whileTap={{ x: 5, y: 5, boxShadow: "0px 0px 0 #000" }}
            style={{
              height: 64,
              background: "var(--primary-dark)",
              color: "#fff",
              border: "3px solid #000",
              boxShadow: "5px 5px 0 #000",
              font: "700 18px/1 var(--f-mono)",
              letterSpacing: ".08em",
              cursor: "pointer",
            }}
          >
            +{x} ML
          </motion.button>
        ))}
      </motion.div>
      <TapHint text="Toca +250 / +500 para probar" />
    </Phone>
  );
}

/* ------------------------------------------------------------ Mi dieta */
export function DietaScreen() {
  const [state, setState] = useState("idle"); // idle | loading | done
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const download = () => {
    if (state === "loading") return;
    if (state === "done") return setState("idle");
    setState("loading");
    timer.current = setTimeout(() => setState("done"), 1400);
  };
  const Block = ({ name, eq, lines }) => (
    <>
      <motion.div variants={rowIn} className="row" style={{ height: 58 }}>
        <span className="n">{name}</span>
        <span style={{ font: "400 18px/1 var(--f-body)" }}>{eq}</span>
      </motion.div>
      <motion.div variants={rowIn} className="row" style={{ height: "auto", padding: "14px 16px", display: "block", boxShadow: "5px 5px 0 #000", marginBottom: 18 }}>
        {lines.map((l) => (
          <div key={l} style={{ font: "400 18px/1.55 var(--f-body)" }}>
            {l}
          </div>
        ))}
      </motion.div>
    </>
  );
  return (
    <Phone tab="perfil" kicker="Mi perfil" title="Mi dieta">
      <Block name="Desayuno" eq="3 equiv." lines={["1 cereal · 1 fruta", "1 lácteo · 1 grasa"]} />
      <Block name="Comida" eq="6 equiv." lines={["2 cereales · 2 verduras", "2 proteínas"]} />
      <motion.button
        variants={rowIn}
        className="interactive"
        onClick={download}
        whileTap={{ x: 5, y: 5, boxShadow: "0px 0px 0 #000" }}
        style={{
          width: "100%",
          height: 66,
          position: "relative",
          overflow: "hidden",
          background: "var(--primary-dark)",
          color: "#fff",
          border: "3px solid #000",
          boxShadow: "5px 5px 0 #000",
          font: "700 18px/1 var(--f-mono)",
          letterSpacing: ".1em",
          cursor: "pointer",
        }}
      >
        {state === "loading" && (
          <motion.span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "100%", background: "var(--primary)", transformOrigin: "left" }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.4, ease: easeInOut }} />
        )}
        <span style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 10 }}>
          {state === "idle" && "DESCARGAR PDF"}
          {state === "loading" && "GENERANDO PDF..."}
          {state === "done" && (
            <>
              <svg width="20" height="20" viewBox="0 0 18 18">
                <motion.path d="M3 9.5l4 4L15 5" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="square" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35 }} />
              </svg>
              DIETA_SEMANAL.PDF
            </>
          )}
        </span>
      </motion.button>
      <TapHint text="Toca descargar para probar" />
    </Phone>
  );
}

/* ------------------------------------------------------------ Mi avance */
const PTS = [
  [16, 40],
  [80, 58],
  [144, 76],
  [208, 96],
  [272, 122],
  [336, 142],
];
export function AvanceScreen() {
  const d = "M" + PTS.map((p) => p.join(" ")).join("L");
  return (
    <Phone tab="perfil" kicker="Mi avance" title="Peso">
      <motion.div variants={rowIn} className="row" style={{ height: 220, padding: 0, display: "block", boxShadow: "5px 5px 0 #000", marginBottom: 20 }}>
        <svg width="100%" height="100%" viewBox="0 0 352 214" preserveAspectRatio="none" style={{ display: "block" }}>
          {[46, 112, 178].map((y) => (
            <line key={y} x1="10" x2="342" y1={y} y2={y} stroke="#cfd8dc" strokeWidth="1.5" />
          ))}
          <g transform="translate(0 6)">
            <Draw d={d} stroke="var(--primary)" width={5} delay={0.5} duration={1.4} />
            {PTS.map(([x, y], i) => (
              <motion.rect
                key={i}
                x={x - 6}
                y={y - 6}
                width="12"
                height="12"
                fill="#000"
                variants={{ hidden: { scale: 0 }, show: { scale: 1, transition: { ...spring, delay: 0.5 + i * 0.24 } } }}
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
              />
            ))}
          </g>
        </svg>
      </motion.div>
      <motion.div variants={rowIn} className="row" style={{ height: 66 }}>
        <span className="n">Peso</span>
        <span style={{ border: "3px solid #000", padding: "8px 12px", font: "700 16px/1 var(--f-mono)", letterSpacing: ".06em", color: "var(--primary-dark)" }}>
          <Counter from={0} to={-4.2} decimals={1} suffix=" KG" delay={0.7} duration={1.6} />
        </span>
      </motion.div>
      {["Medidas", "Composición", "Laboratorio"].map((n) => (
        <motion.div key={n} variants={rowIn} className="row" style={{ height: 62 }}>
          <span className="n">{n}</span>
          <ChevronRight size={22} strokeWidth={2.5} />
        </motion.div>
      ))}
    </Phone>
  );
}

/* ------------------------------------------------------------ Calendario */
const DONE = [2, 3, 4, 5, 9, 10, 11, 12, 13, 16, 17];
const CITA = [12, 19];
export function CalendarioScreen() {
  const cell = 50;
  return (
    <Phone tab="calend" kicker="Noviembre 2026" title="Calendario">
      <motion.div variants={{ hidden: {}, show: { transition: { staggerChildren: 0.018 } } }} style={{ display: "grid", gridTemplateColumns: `repeat(7, ${cell}px)`, gap: 6, justifyContent: "center" }}>
        {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
          <motion.div key={i} variants={v.fade} style={{ textAlign: "center", font: "700 15px/1 var(--f-mono)", color: "var(--primary)", padding: "6px 0 10px" }}>
            {d}
          </motion.div>
        ))}
        <div />
        {Array.from({ length: 28 }, (_, i) => i + 1).map((n) => {
          const done = DONE.includes(n);
          const order = DONE.indexOf(n);
          return (
            <motion.div
              key={n}
              variants={{
                hidden: { opacity: 0, scale: 0.4 },
                show: {
                  opacity: 1,
                  scale: 1,
                  backgroundColor: done ? ["#ffffff", "#ffffff", "#5aa55b"] : "#ffffff",
                  color: done ? ["#000000", "#000000", "#ffffff"] : "#000000",
                  transition: { duration: done ? 0.9 + order * 0.08 : 0.4, times: done ? [0, 0.6, 1] : undefined, ease },
                },
              }}
              style={{ height: cell, border: "3px solid #000", display: "grid", placeItems: "center", font: "700 16px/1 var(--f-mono)", position: "relative" }}
            >
              {n}
              {CITA.includes(n) && (
                <motion.i
                  style={{ position: "absolute", top: 4, right: 4, width: 10, height: 10, background: "var(--accent)", borderRadius: "50%" }}
                  variants={{ hidden: { scale: 0 }, show: { scale: [0, 1.6, 1], transition: { delay: 1.6, duration: 0.5 } } }}
                />
              )}
            </motion.div>
          );
        })}
      </motion.div>
      <motion.div variants={rowIn} className="row cream" style={{ marginTop: 26, height: 58, font: "600 19px/1 var(--f-head)" }}>
        Próxima cita · 24 nov
      </motion.div>
    </Phone>
  );
}

/* ------------------------------------------------------------ Sin conexion */
export function OfflineScreen({ phase }) {
  // phase: offline | syncing | synced (lo controla la lamina)
  const [left, setLeft] = useState(3);
  useEffect(() => {
    if (phase === "offline") return setLeft(3);
    if (phase === "syncing") {
      const ts = [1, 2, 3].map((k) => setTimeout(() => setLeft(3 - k), k * 420));
      return () => ts.forEach(clearTimeout);
    }
  }, [phase]);
  const bannerBg = phase === "offline" ? "#fff3d6" : phase === "syncing" ? "#e1f5fe" : "#5aa55b";
  return (
    <Phone tab="hoy" kicker="Martes 18 de noviembre" title="Hoy 3/5">
      <motion.div variants={rowIn} className="row" style={{ background: bannerBg, transition: "background-color .4s, color .4s", height: 58, gap: 12, font: "600 17px/1.2 var(--f-head)", color: phase === "synced" ? "#fff" : "#000", overflow: "hidden" }}>
        {phase === "synced" ? <Wifi size={20} strokeWidth={2.5} /> : (
          <motion.span animate={phase === "offline" ? { opacity: [1, 0.25, 1] } : { rotate: 0 }} transition={{ duration: 1.4, repeat: Infinity }} style={{ display: "inline-flex" }}>
            <WifiOff size={20} strokeWidth={2.5} />
          </motion.span>
        )}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={phase + left} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} transition={{ duration: 0.2 }}>
            {phase === "offline" && "Sin conexión · 3 registros por enviar"}
            {phase === "syncing" && `Enviando · ${left} por enviar`}
            {phase === "synced" && "En línea · todo enviado"}
          </motion.span>
        </AnimatePresence>
        {phase === "syncing" && (
          <motion.i style={{ position: "absolute", left: 0, bottom: 0, height: 5, width: "100%", background: "var(--primary)", transformOrigin: "left" }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.26, ease: "linear" }} />
        )}
      </motion.div>
      {[
        ["14:30", "Comida", true],
        ["18:00", "Colación", false],
        ["20:30", "Cena", false],
      ].map(([t, n, on]) => (
        <motion.div key={t} variants={rowIn} className="row">
          <span className="t">{t}</span>
          <span className="n">{n}</span>
          <Check on={on} />
        </motion.div>
      ))}
      {/* registros en cola que "suben" al servidor al reconectar */}
      <div style={{ position: "absolute", left: 22, right: 22, bottom: 24, display: "flex", gap: 10, alignItems: "center" }}>
        <span className="hint" style={{ marginRight: 6 }}>Cola</span>
        {[0, 1, 2].map((k) => (
          <motion.span
            key={k}
            animate={k >= left ? { y: -60, opacity: 0 } : { y: 0, opacity: 1 }}
            transition={{ duration: 0.4, ease }}
            style={{ width: 34, height: 34, border: "3px solid #000", background: "var(--cream)", display: "block" }}
          />
        ))}
      </div>
    </Phone>
  );
}
