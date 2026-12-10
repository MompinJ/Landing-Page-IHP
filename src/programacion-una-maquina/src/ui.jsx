import { createContext, useContext } from "react";
import logoBlanco from "./assets/ucc-logo-blanco.png";
import { COLORES } from "./data.js";

export const NumCtx = createContext(1);

/* Diapositiva de contenido con el encabezado oficial UCC */
export function Slide({ title, largo, children, bodyStyle }) {
  const n = useContext(NumCtx);
  return (
    <div className="slide">
      <div className="hdr">
        <div className="logo">
          <img src={logoBlanco} alt="Universidad Cristóbal Colón" />
        </div>
        <div className="franja" />
        <h1 className={largo ? "largo" : ""}>{title}</h1>
      </div>
      <div className="body" style={bodyStyle}>
        {children}
      </div>
      <div className="pag">
        <span>{n}</span>
      </div>
      <div className="pag2" />
    </div>
  );
}

/* Tabla y figura con formato APA 7 */
export function Apa({ tipo = "Tabla", num, titulo, nota, children, style }) {
  return (
    <div style={style}>
      <div className="apa-num">
        {tipo} {num}
      </div>
      <div className="apa-tit">{titulo}</div>
      {children}
      {nota && (
        <div className="apa-nota">
          <i>Nota.</i> {nota}
        </div>
      )}
    </div>
  );
}

export function Secuencia({ orden, color, urgentes = ["E", "G"], size }) {
  return (
    <div className="secuencia">
      {orden.map((id, i) => (
        <span key={id} style={{ display: "contents" }}>
          {i > 0 && <span className="fl">→</span>}
          <span className="job" style={{ background: color, width: size, height: size, ...(urgentes.includes(id) ? hatch : {}) }}>
            {id}
          </span>
        </span>
      ))}
    </div>
  );
}
const hatch = { backgroundImage: "repeating-linear-gradient(45deg, rgba(255,255,255,0.28) 0 5px, transparent 5px 11px)" };

/* Figura pendiente de imagen generada con IA */
export function ImagenIA({ src, w, h, texto }) {
  if (src) return <img className="figimg" src={src} width={w} height={h} alt={texto} />;
  return (
    <div className="ph" style={{ width: w, height: h }}>
      Imagen generada con IA
      <br />
      {texto}
    </div>
  );
}

/* ---------------------------------------------------------------- Gantt */
export function Gantt({ prog, color, w = 820, h = 190 }) {
  const padL = 18, padR = 18, top = 30, barH = 64;
  const sx = (t) => padL + (t / prog.cmax) * (w - padL - padR);
  const ticks = [0, ...prog.filas.map((f) => f.fin)];
  return (
    <svg width={w} height={h} style={{ display: "block", fontFamily: "var(--sans)" }}>
      <defs>
        <pattern id={`rayas-${color.slice(1)}`} width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="11" height="11" fill={color} />
          <rect width="5" height="11" fill="rgba(255,255,255,0.3)" />
        </pattern>
      </defs>
      {prog.filas.map((f) => {
        const urg = f.id === "E" || f.id === "G";
        return (
          <g key={f.id}>
            <rect x={sx(f.inicio) + 1} y={top} width={sx(f.fin) - sx(f.inicio) - 2} height={barH} fill={urg ? `url(#rayas-${color.slice(1)})` : color} rx="3" />
            {sx(f.fin) - sx(f.inicio) >= 30 ? (
              <text x={(sx(f.inicio) + sx(f.fin)) / 2} y={top + barH / 2 + 9} textAnchor="middle" fontSize="25" fontWeight="700" fill="#fff">
                {f.id}
              </text>
            ) : (
              <text x={(sx(f.inicio) + sx(f.fin)) / 2} y={top - 6} textAnchor="middle" fontSize="21" fontWeight="700" fill="#1d1d1b">
                {f.id}
              </text>
            )}
          </g>
        );
      })}
      <line x1={sx(0)} x2={sx(prog.cmax)} y1={top + barH + 8} y2={top + barH + 8} stroke="#000" strokeWidth="1.5" />
      {ticks.map((t, i) => {
        // si la etiqueta choca con la anterior, baja un renglon
        const baja = i > 0 && sx(t) - sx(ticks[i - 1]) < 30 && i % 2 === 1;
        return (
          <g key={t}>
            <line x1={sx(t)} x2={sx(t)} y1={top + barH + 8} y2={top + barH + (baja ? 34 : 16)} stroke="#000" strokeWidth="1.5" />
            <text x={sx(t)} y={top + barH + (baja ? 60 : 40)} textAnchor="middle" fontSize="20" fill="#1d1d1b">
              {t}
            </text>
          </g>
        );
      })}
      <text x={w / 2} y={h - 4} textAnchor="middle" fontSize="20" fill="#1d1d1b">
        Tiempo (días)
      </text>
    </svg>
  );
}

/* ---------------------------------------------------------- barras agrupadas */
// grupos: [{ label, a, b }]; a = TOB, b = jefe. Un solo eje por panel.
export function Barras({ grupos, w, h, max, paso, eje, decimales = false }) {
  const padL = 72, padR = 10, top = 36, bottom = 84;
  const ph = h - top - bottom;
  const gw = (w - padL - padR) / grupos.length;
  const bw = Math.min(64, gw * 0.32);
  const sy = (v) => top + ph - (v / max) * ph;
  const ticks = [];
  for (let v = 0; v <= max + 1e-9; v += paso) ticks.push(v);
  const fmt = (v) => (decimales && !Number.isInteger(v) ? v.toFixed(2) : v);
  const bar = (x, v, c) => {
    const y = sy(v), r = Math.min(4, (top + ph - y) / 2);
    const hgt = top + ph - y;
    if (hgt <= 0) return null;
    return <path d={`M${x},${top + ph} V${y + r} Q${x},${y} ${x + r},${y} H${x + bw - r} Q${x + bw},${y} ${x + bw},${y + r} V${top + ph} Z`} fill={c} />;
  };
  return (
    <svg width={w} height={h} style={{ display: "block", fontFamily: "var(--sans)" }}>
      {ticks.map((v) => (
        <g key={v}>
          <line x1={padL} x2={w - padR} y1={sy(v)} y2={sy(v)} stroke={v === 0 ? "#000" : "#e3e3e3"} strokeWidth={v === 0 ? 1.5 : 1} />
          <text x={padL - 10} y={sy(v) + 6} textAnchor="end" fontSize="19" fill="#4a4a4a">
            {v}
          </text>
        </g>
      ))}
      <line x1={padL} x2={padL} y1={top - 6} y2={top + ph} stroke="#000" strokeWidth="1.5" />
      <text transform={`translate(18 ${top + ph / 2}) rotate(-90)`} textAnchor="middle" fontSize="21" fill="#1d1d1b">
        {eje}
      </text>
      {grupos.map((g, i) => {
        const cx = padL + gw * i + gw / 2;
        const xa = cx - bw - 1, xb = cx + 1;
        return (
          <g key={g.label}>
            {bar(xa, g.a, COLORES.tob)}
            {bar(xb, g.b, COLORES.jefe)}
            <text x={xa + bw / 2} y={sy(g.a) - 8} textAnchor="middle" fontSize="20" fontWeight="700" fill="#1d1d1b">
              {fmt(g.a)}
            </text>
            <text x={xb + bw / 2} y={sy(g.b) - 8} textAnchor="middle" fontSize="20" fontWeight="700" fill="#1d1d1b">
              {fmt(g.b)}
            </text>
            {String(g.label)
              .split("\n")
              .map((ln, k) => (
                <text key={k} x={cx} y={top + ph + 30 + k * 24} textAnchor="middle" fontSize="21" fill="#1d1d1b">
                  {ln}
                </text>
              ))}
          </g>
        );
      })}
    </svg>
  );
}

export function Leyenda({ style }) {
  const item = (c, t) => (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10, marginRight: 34 }}>
      <i style={{ width: 22, height: 22, background: c, display: "inline-block", borderRadius: 3 }} />
      {t}
    </span>
  );
  return (
    <div style={{ fontSize: 22, ...style }}>
      {item(COLORES.tob, "a) Regla TOB")}
      {item(COLORES.jefe, "b) E y G primero (indicación del jefe)")}
    </div>
  );
}

export function Res({ k, v, style }) {
  return (
    <div className="res" style={style}>
      <div className="k">{k}</div>
      <div className="v">{v}</div>
    </div>
  );
}
