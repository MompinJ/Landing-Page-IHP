import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { NumCtx } from "./slides.jsx";
import * as S from "./slides.jsx";
import Diag from "./Diag.jsx";
import { DiagCtx } from "./slides.jsx";

const SLIDES = [
  [S.Portada, "Portada"],
  [S.Escenario, "Escenario"],
  [S.Topologia, "Topología"],
  [S.Vlans, "VLANs y redes"],
  [S.Requisitos, "Qué pide el proyecto"],
  [S.Pruebas, "Qué vamos a demostrar"],
  [S.Comandos, "Comandos de verificación"],
  [S.OutIntBrief, "show ip interface brief"],
  [S.OutRoute, "show ip route"],
  [S.TablaRutas, "Tabla de enrutamiento"],
  [S.OutVlan, "show vlan brief"],
  [S.OutDhcp, "DHCP"],
];
const N = SLIDES.length;
const PRINT = new URLSearchParams(window.location.search).has("print");

const readHash = () => {
  const n = parseInt((window.location.hash || "").replace(/\D/g, ""), 10);
  return Number.isFinite(n) && n >= 1 && n <= N ? n - 1 : 0;
};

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

const Render = ({ i }) => {
  const C = SLIDES[i][0];
  return (
    <NumCtx.Provider value={i + 1}>
      <C />
    </NumCtx.Provider>
  );
};

export default function App() {
  if (PRINT) return <Imprimir />;
  return <Presentar />;
}

// ?print: todas las diapositivas una tras otra, para exportar a PDF
function Imprimir() {
  return SLIDES.map((_, i) => (
    <div className="print-page" key={i}>
      <Render i={i} />
    </div>
  ));
}

function Presentar() {
  const [idx, setIdx] = useState(readHash);
  const [overview, setOverview] = useState(false);
  const [diag, setDiag] = useState(null);
  const [idle, setIdle] = useState(false);
  const scale = useScale();
  const idxRef = useRef(idx);
  idxRef.current = idx;

  const go = useCallback((to) => {
    const n = Math.max(0, Math.min(N - 1, to));
    setIdx(n);
    window.history.replaceState(null, "", `#${n + 1}`);
  }, []);
  const next = useCallback(() => go(idxRef.current + 1), [go]);
  const prev = useCallback(() => go(idxRef.current - 1), [go]);
  const fullscreen = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());

  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (diag) {
        if (k === "Escape" || k === "d" || k === "D") setDiag(null);
        return;
      }
      if (k === "d" || k === "D") { setDiag([0, 0]); return; }
      if (overview) {
        if (k === "Escape" || k === "o" || k === "O") setOverview(false);
        return;
      }
      if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(k)) { e.preventDefault(); next(); }
      else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(k)) { e.preventDefault(); prev(); }
      else if (k === "Home") go(0);
      else if (k === "End") go(N - 1);
      else if (k === "f" || k === "F") fullscreen();
      else if (k === "o" || k === "O" || k === "Escape") setOverview((o) => !o);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, go, overview, diag]);

  useEffect(() => {
    const onHash = () => go(readHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [go]);

  useEffect(() => {
    let t;
    const wake = () => { setIdle(false); clearTimeout(t); t = setTimeout(() => setIdle(true), 2200); };
    wake();
    window.addEventListener("mousemove", wake);
    return () => { window.removeEventListener("mousemove", wake); clearTimeout(t); };
  }, []);

  const down = useRef(null);
  const onPointerDown = (e) => (down.current = { x: e.clientX });
  const onPointerUp = (e) => {
    const s = down.current;
    down.current = null;
    if (!s || e.target.closest(".ctrl") || e.target.closest(".cmdbox")) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 60) return dx < 0 ? next() : prev();
    if (e.pointerType === "mouse" && e.button === 0 && Math.abs(dx) < 6) next();
  };

  return (
    <div className="viewport" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onContextMenu={(e) => { e.preventDefault(); prev(); }} style={{ cursor: idle ? "none" : "default" }}>
      <div className="stage" style={{ transform: `translate(${scale.x}px, ${scale.y}px) scale(${scale.k})` }}>
        <div key={idx} style={{ position: "absolute", inset: 0 }}>
          <DiagCtx.Provider value={setDiag}>
            <Render i={idx} />
          </DiagCtx.Provider>
        </div>
      </div>
      <div className={`ctrl ${idle ? "oculto" : ""}`}>
        <span className="cnt">{idx + 1} / {N} · {SLIDES[idx][1]}</span>
        <button onClick={() => setDiag([0, 0])} title="Diagnósticos (D)">Diagnósticos</button>
        <button onClick={() => setOverview(true)} title="Vista general (O)">Diapositivas</button>
        <button onClick={fullscreen} title="Pantalla completa (F)">Pantalla completa</button>
        <button onClick={prev} title="Anterior">‹</button>
        <button onClick={next} title="Siguiente">›</button>
      </div>
      {diag && <Diag start={diag} onClose={() => setDiag(null)} />}
      {overview && <Overview idx={idx} onPick={(i) => { setOverview(false); go(i); }} onClose={() => setOverview(false)} />}
    </div>
  );
}

function Overview({ idx, onPick, onClose }) {
  const ref = useRef(null);
  const [w, setW] = useState(320);
  useLayoutEffect(() => {
    const el = ref.current?.querySelector(".thumb");
    if (el) setW(el.clientWidth);
  }, []);
  return (
    <div className="overview" ref={ref} onPointerUp={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) onClose(); }}>
      {SLIDES.map((s, i) => (
        <div key={i} className={`thumb ${i === idx ? "act" : ""}`} onClick={() => onPick(i)}>
          <div className="in" style={{ transform: `scale(${w / 1920})` }}>
            <Render i={i} />
          </div>
          <div className="lbl">{i + 1}. {s[1]}</div>
        </div>
      ))}
    </div>
  );
}
