import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Maximize, LayoutGrid, Keyboard } from "lucide-react";
import { DelayCtx, MetaCtx, StaticCtx, easeInOut } from "./ui.jsx";
import * as S from "./slides.jsx";

// sec: seccion (para la tarjeta de capitulo); tr: transicion de entrada
const SLIDES = [
  { C: S.Portada, t: "Check-Eat Móvil", sec: "app", tr: "zoom" },
  { C: S.Trailer, t: "Trailer", sec: "app", tr: "zoom" },
  { C: S.Sistema, t: "El sistema completo", sec: "app", tr: "tiles" },
  { C: S.WebNutriologa, t: "La web de la nutrióloga", sec: "app", tr: "wipe" },
  { C: S.WebApp, t: "De la web a la app", sec: "app", tr: "push" },
  { C: S.Problema, t: "El problema", sec: "app", tr: "tiles" },
  { C: S.Vistazo, t: "La app de un vistazo", sec: "app", tr: "push" },
  { C: S.Hoy, t: "Hoy", sec: "app", tr: "wipe" },
  { C: S.Agua, t: "Agua", sec: "app", tr: "screen" },
  { C: S.Dieta, t: "Mi dieta", sec: "app", tr: "screen" },
  { C: S.Avance, t: "Mi avance", sec: "app", tr: "screen" },
  { C: S.Calendario, t: "Calendario", sec: "app", tr: "screen" },
  { C: S.SinConexion, t: "Sin conexión", sec: "app", tr: "screen" },
  { C: S.Confianza, t: "Confianza y privacidad", sec: "app", tr: "tiles" },
  { C: S.PrimerosPasos, t: "Primeros pasos", sec: "app", tr: "push" },
  { C: S.Arquitectura, t: "Arquitectura", sec: "tec", tr: "rise" },
  { C: S.Lenguajes, t: "Lenguajes", sec: "tec", tr: "wipe" },
  { C: S.AppDentro, t: "La app por dentro", sec: "tec", tr: "push" },
  { C: S.ServidorDentro, t: "El servidor por dentro", sec: "tec", tr: "push" },
  { C: S.BaseDatos, t: "Base de datos", sec: "tec", tr: "rise" },
  { C: S.Despliegue, t: "Despliegue", sec: "tec", tr: "wipe" },
  { C: S.Calidad, t: "Calidad", sec: "tec", tr: "rise" },
  { C: S.Cierre, t: "Gracias", sec: "fin", tr: "zoom" },
];
const CHAPTERS = {
  tec: { num: "Parte 2", name: "Estructura técnica", sub: "Arquitectura, lenguajes, app, servidor, datos, despliegue, versiones y calidad." },
};
const N = SLIDES.length;
const PRINT = new URLSearchParams(window.location.search).has("print");

/* ------------------------------------------------------------ transiciones */
const D1 = 0.9;
const TILES_SWAP = 0.72; // momento en que el mosaico cubre toda la pantalla
const TR = {
  zoom: {
    enter: { opacity: 0, scale: 1.1, filter: "blur(16px)" },
    center: { opacity: 1, scale: 1, filter: "blur(0px)", transition: { duration: D1, ease: easeInOut } },
  },
  wipe: {
    enter: (d) => ({ clipPath: d > 0 ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)" }),
    center: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: D1, ease: easeInOut } },
  },
  rise: {
    enter: (d) => ({ clipPath: d > 0 ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)", y: d > 0 ? 90 : -90 }),
    center: { clipPath: "inset(0% 0% 0% 0%)", y: 0, transition: { duration: D1, ease: easeInOut } },
  },
  push: {
    enter: (d) => ({ x: d > 0 ? 1920 : -1920 }),
    center: { x: 0, transition: { duration: D1, ease: easeInOut } },
    exit: (d) => ({ x: d > 0 ? -1920 : 1920, transition: { duration: D1, ease: easeInOut } }),
  },
  // el marco del telefono es identico entre laminas, asi que un fundido deja el
  // telefono quieto y solo cambian la pantalla y el texto
  screen: {
    enter: { opacity: 0 },
    center: { opacity: 1, transition: { duration: 0.18, ease: "easeOut" } },
    exit: { opacity: 1, transition: { duration: 0.2 } },
  },
  // mosaico de casillas verdes: cubre la lamina vieja y descubre la nueva
  tiles: {
    enter: { opacity: 0 },
    center: { opacity: 1, transition: { delay: TILES_SWAP, duration: 0 } },
    exit: { opacity: 1, transition: { duration: TILES_SWAP + 0.05 } },
  },
};
const defaultExit = { scale: 0.95, opacity: 0.6, filter: "brightness(0.5)", transition: { duration: D1, ease: easeInOut } };

// La entrada la define la lamina que llega; la salida de la lamina que se va tambien
// la define la que llega (AnimatePresence le pasa el `custom` actualizado).
const call = (x, d) => (typeof x === "function" ? x(d) : x);
function variantsFor(tr) {
  const t = TR[tr] || TR.zoom;
  return {
    enter: (c) => ({ ...call(t.enter, c.d), zIndex: 2 }),
    center: (c) => ({ ...call(t.center, c.d), zIndex: 2 }),
    exit: (c) => {
      const inc = TR[c.tr] || TR.zoom;
      return { ...(call(inc.exit, c.d) || defaultExit), zIndex: 1 };
    },
  };
}

// Mosaico: casillas que entran en ola diagonal, sostienen y se van
function Tiles({ dir }) {
  const cols = 12;
  const rows = 7;
  const size = 160;
  const cells = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const k = dir > 0 ? c + r : cols - 1 - c + r;
      cells.push(
        <motion.div
          key={`${r}-${c}`}
          style={{
            position: "absolute",
            left: c * size,
            top: r * (1080 / rows),
            width: size + 1,
            height: 1080 / rows + 1,
            background: (c + r) % 2 ? "#0f4c2d" : "#42956f",
            outline: "2px solid #000",
            display: "grid",
            placeItems: "center",
          }}
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1, 1, 0] }}
          transition={{ duration: 1.35, times: [0, 0.3, 0.6, 1], delay: k * 0.012, ease: easeInOut }}
        >
          {(c * 7 + r * 3) % 5 === 0 && (
            <svg width="56" height="56" viewBox="0 0 18 18">
              <path d="M3 9.5l4 4L15 5" fill="none" stroke="#e1f5fe" strokeWidth="2.6" strokeLinecap="square" opacity=".55" />
            </svg>
          )}
        </motion.div>
      );
    }
  return <div style={{ position: "absolute", inset: 0, zIndex: 30, pointerEvents: "none" }}>{cells}</div>;
}

/* ------------------------------------------------------------ util */
const readHash = () => {
  const n = parseInt((window.location.hash || "").replace(/\D/g, ""), 10);
  return Number.isFinite(n) && n >= 1 && n <= N ? n - 1 : 0;
};
const metaFor = (i) => ({ index: i, total: N });

function useScale() {
  const [s, setS] = useState({ k: 1, x: 0, y: 0 });
  useLayoutEffect(() => {
    const f = () => {
      const k = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
      setS({ k, x: (window.innerWidth - 1920 * k) / 2, y: (window.innerHeight - 1080 * k) / 2 });
    };
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  return s;
}

/* ------------------------------------------------------------ tarjeta de capitulo */
function Chapter({ sec, onDone }) {
  const s = CHAPTERS[sec];
  return (
    <motion.div className="chapter" initial={{ x: "-100%" }} animate={{ x: ["-100%", "0%", "0%", "100%"] }} transition={{ duration: 2.1, times: [0, 0.26, 0.68, 1], ease: easeInOut }} onAnimationComplete={onDone}>
      <div className="panel" />
      <div className="edge" style={{ right: -48 }} />
      <motion.div className="content" initial={{ opacity: 0, x: -60 }} animate={{ opacity: [0, 1, 1, 0], x: [-60, 0, 0, 40] }} transition={{ duration: 2.1, times: [0.16, 0.32, 0.62, 0.72] }}>
        <div className="cnum">{s.num}</div>
        <div className="cname">{s.name}</div>
        <div className="csub">{s.sub}</div>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------ app */
// ?print: todas las laminas una tras otra, sin animaciones, para exportar a PDF
function PrintAll() {
  useLayoutEffect(() => {
    document.documentElement.classList.add("printing");
  }, []);
  return SLIDES.map((s, i) => (
    <div className="print-page" key={i}>
      <StaticCtx.Provider value={true}>
        <MetaCtx.Provider value={metaFor(i)}>
          <s.C />
        </MetaCtx.Provider>
      </StaticCtx.Provider>
    </div>
  ));
}

export default function App() {
  return PRINT ? <PrintAll /> : <Deck />;
}

function Deck() {
  const [idx, setIdx] = useState(readHash);
  const [dir, setDir] = useState(1);
  const [chapter, setChapter] = useState(null); // { key, sec }
  const [tiles, setTiles] = useState(null); // key del mosaico activo
  const [delay, setDelay] = useState(0);
  const [overview, setOverview] = useState(false);
  const [help, setHelp] = useState(false);
  const [chapters, setChapters] = useState(true);
  const [black, setBlack] = useState(false);
  const [idle, setIdle] = useState(false);
  const scale = useScale();
  const idxRef = useRef(idx);
  idxRef.current = idx;

  const go = useCallback(
    (to) => {
      const from = idxRef.current;
      const n = Math.max(0, Math.min(N - 1, to));
      if (n === from) return;
      const d = n > from ? 1 : -1;
      const sec = SLIDES[n].sec;
      const newSection = d > 0 && CHAPTERS[sec] && sec !== SLIDES[from].sec && n === from + 1;
      const isTiles = SLIDES[n].tr === "tiles";
      if (chapters && newSection) {
        setChapter({ key: Date.now(), sec });
        setDelay(1.05);
      } else {
        setChapter(null);
        setDelay(isTiles ? TILES_SWAP : 0);
      }
      setTiles(isTiles ? Date.now() : null);
      setDir(d);
      setIdx(n);
      window.history.replaceState(null, "", `#${n + 1}`);
    },
    [chapters]
  );
  const next = useCallback(() => go(idxRef.current + 1), [go]);
  const prev = useCallback(() => go(idxRef.current - 1), [go]);

  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (overview) {
        if (k === "Escape" || k === "o" || k === "O") setOverview(false);
        return;
      }
      if (black && k !== "b" && k !== "B" && k !== ".") {
        setBlack(false);
        return;
      }
      if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter", "n", "N"].includes(k)) {
        e.preventDefault();
        next();
      } else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace", "p", "P"].includes(k)) {
        e.preventDefault();
        prev();
      } else if (k === "Home") go(0);
      else if (k === "End") go(N - 1);
      else if (k === "f" || k === "F") fullscreen();
      else if (k === "o" || k === "O" || k === "Escape") setOverview((o) => !o);
      else if (k === "h" || k === "H" || k === "?") setHelp((h) => !h);
      else if (k === "c" || k === "C") setChapters((c) => !c);
      else if (k === "b" || k === "B" || k === ".") setBlack((b) => !b);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, go, overview, black]);

  useEffect(() => {
    const onHash = () => go(readHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [go]);

  // ocultar controles con el mouse quieto
  useEffect(() => {
    let t;
    const wake = () => {
      setIdle(false);
      clearTimeout(t);
      t = setTimeout(() => setIdle(true), 2200);
    };
    wake();
    window.addEventListener("mousemove", wake);
    return () => {
      window.removeEventListener("mousemove", wake);
      clearTimeout(t);
    };
  }, []);

  // clic avanza; los elementos .interactive (botones del telefono, demos) no
  const touch = useRef(null);
  const onPointerDown = (e) => (touch.current = { x: e.clientX, y: e.clientY });
  const onPointerUp = (e) => {
    const s = touch.current;
    touch.current = null;
    if (!s || e.target.closest(".chrome, .interactive, .help")) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 60) return dx < 0 ? next() : prev();
    if (e.pointerType === "mouse" && e.button === 0 && Math.abs(dx) < 6) next();
  };

  const cur = SLIDES[idx];
  const Cur = cur.C;

  return (
    <div className="viewport" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onContextMenu={(e) => { e.preventDefault(); prev(); }} style={{ cursor: idle ? "none" : "default" }}>
      <div className="stage" style={{ transform: `translate(${scale.x}px, ${scale.y}px) scale(${scale.k})` }}>
        <AnimatePresence initial={false} custom={{ d: dir, tr: cur.tr }}>
          <motion.div key={idx} className="slide-layer" custom={{ d: dir, tr: cur.tr }} variants={variantsFor(cur.tr)} initial="enter" animate="center" exit="exit">
            <MetaCtx.Provider value={metaFor(idx)}>
              <DelayCtx.Provider value={delay}>
                <Cur />
              </DelayCtx.Provider>
            </MetaCtx.Provider>
          </motion.div>
        </AnimatePresence>
        {tiles && <Tiles key={tiles} dir={dir} />}
        <AnimatePresence>{chapter && <Chapter key={chapter.key} sec={chapter.sec} onDone={() => setChapter(null)} />}</AnimatePresence>
        <AnimatePresence>
          {black && <motion.div key="black" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: "absolute", inset: 0, background: "#000", zIndex: 45 }} />}
        </AnimatePresence>
      </div>

      <div className="progress">
        {SLIDES.map((s, i) => (
          <div key={i} className="seg" style={{ marginRight: i < N - 1 && s.sec !== SLIDES[i + 1].sec ? 8 : 0 }}>
            <motion.i initial={false} animate={{ scaleX: i <= idx ? 1 : 0 }} transition={{ duration: 0.5, ease: easeInOut }} />
          </div>
        ))}
      </div>

      <div className={`chrome ${idle && !help ? "hidden" : ""}`}>
        <div className="counter">
          {String(idx + 1).padStart(2, "0")} <span>/ {N}</span> &nbsp; {cur.t}
        </div>
        <div className="spacer" />
        <button title="Atajos (H)" onClick={() => setHelp((h) => !h)}>
          <Keyboard size={18} />
        </button>
        <button title="Vista general (O)" onClick={() => setOverview(true)}>
          <LayoutGrid size={18} />
        </button>
        <button title="Pantalla completa (F)" onClick={fullscreen}>
          <Maximize size={18} />
        </button>
        <button title="Anterior" onClick={prev}>
          <ChevronLeft size={20} />
        </button>
        <button title="Siguiente" onClick={next}>
          <ChevronRight size={20} />
        </button>
      </div>

      {help && (
        <div className="help">
          <div><kbd>→</kbd><kbd>Espacio</kbd>Siguiente (también clic o control remoto)</div>
          <div><kbd>←</kbd>Anterior (también clic derecho)</div>
          <div><kbd>F</kbd>Pantalla completa</div>
          <div><kbd>O</kbd>Vista general</div>
          <div><kbd>B</kbd>Pantalla negra</div>
          <div><kbd>C</kbd>Tarjeta de capítulo: {chapters ? "activada" : "desactivada"}</div>
          <div><kbd>Inicio</kbd><kbd>Fin</kbd>Primera / última</div>
          <div style={{ marginTop: 8, color: "var(--primary-dark)" }}>Los teléfonos de las láminas 4 a 9 se pueden tocar.</div>
        </div>
      )}

      {overview && <Overview idx={idx} onPick={(i) => { setOverview(false); go(i); }} onClose={() => setOverview(false)} />}
    </div>
  );
}

/* ------------------------------------------------------------ vista general */
function Overview({ idx, onPick, onClose }) {
  const ref = useRef(null);
  const [w, setW] = useState(300);
  useLayoutEffect(() => {
    const el = ref.current?.querySelector(".thumb");
    if (el) setW(el.clientWidth);
  }, []);
  const k = w / 1920;
  return (
    <div className="overview interactive" ref={ref} onPointerUp={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <h2>
        Vista general <span>Clic para ir · O o Esc para cerrar</span>
      </h2>
      <div className="overview-grid">
        {SLIDES.map((s, i) => (
          <div key={i} className={`thumb ${i === idx ? "active" : ""}`} style={{ height: w * (1080 / 1920) }} onClick={() => onPick(i)}>
            <div className="thumb-inner" style={{ transform: `scale(${k})` }}>
              <StaticCtx.Provider value={true}>
                <MetaCtx.Provider value={metaFor(i)}>
                  <s.C />
                </MetaCtx.Provider>
              </StaticCtx.Provider>
            </div>
            <div className="tlabel">
              {i + 1}. {s.t}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
