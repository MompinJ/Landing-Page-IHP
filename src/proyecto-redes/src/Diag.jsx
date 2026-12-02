import { useEffect, useState } from "react";
import { DIAG } from "./diag.js";
import { notas } from "./defensa.js";

export default function Diag({ onClose, start }) {
  const [d, setD] = useState(start?.[0] ?? 0);
  const [c, setC] = useState(start?.[1] ?? 0);
  const dev = DIAG[d];
  const cmd = dev.cmds[Math.min(c, dev.cmds.length - 1)];
  useEffect(() => {
    const k = (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); setC((x) => Math.min(dev.cmds.length - 1, x + 1)); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setC((x) => Math.max(0, x - 1)); }
      else if (e.key === "ArrowRight") { e.preventDefault(); setD((x) => Math.min(DIAG.length - 1, x + 1)); setC(0); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); setD((x) => Math.max(0, x - 1)); setC(0); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [dev]);
  const nt = notas(dev.dev, cmd[0]);
  const prompt = dev.dev === "PCs" ? "C:\\>" : `${dev.dev}#`;
  return (
    <div className="diag" onPointerUp={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>
      <div className="diag-top">
        <b>Diagnósticos</b>
        <div className="diag-devs">
          {DIAG.map((x, i) => (
            <button key={x.dev} className={i === d ? "on" : ""} onClick={() => { setD(i); setC(0); }}>{x.dev}</button>
          ))}
        </div>
        <button className="x" onClick={onClose}>Cerrar (Esc)</button>
      </div>
      <div className="diag-main">
        <div className="diag-list">
          <div className="diag-tipo">{dev.tipo}</div>
          {dev.cmds.map((x, i) => (
            <button key={x[0]} className={i === c ? "on" : ""} onClick={() => setC(i)}>{x[0]}</button>
          ))}
        </div>
        <div className="diag-out">
          <div className="diag-exp">{cmd[2]}</div>
          {cmd[1] ? (
            <pre>{`${prompt}${cmd[0]}\n${cmd[1]}\n${prompt}`}</pre>
          ) : (
            <pre className="vivo">{`${prompt}${cmd[0]}\n\nEste se corre en vivo desde la PC en Packet Tracer.`}</pre>
          )}
          {nt && (
            <div className="def">
              <div className="def-col">
                <div className="def-h">Cómo leerla</div>
                <ul>{nt.lee.map((x, i) => <li key={i}>{x}</li>)}</ul>
              </div>
              <div className="def-col">
                <div className="def-h">Si nos pregunta</div>
                {nt.qa.map(([q, a], i) => (
                  <div className="qa" key={i}><b>{q}</b><span>{a}</span></div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
