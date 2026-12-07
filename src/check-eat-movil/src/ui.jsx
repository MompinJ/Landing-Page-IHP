import { createContext, useContext, useEffect, useRef } from "react";
import { motion, animate } from "framer-motion";

// Retraso extra de entrada (cuando hay tarjeta de capitulo) y modo estatico (miniaturas, PDF).
export const DelayCtx = createContext(0);
export const StaticCtx = createContext(false);
export const MetaCtx = createContext({ index: 0, total: 1 });

export const ease = [0.16, 1, 0.3, 1]; // salida rapida con frenado largo
export const easeInOut = [0.65, 0, 0.35, 1];
export const spring = { type: "spring", stiffness: 420, damping: 26 };

export const v = {
  up: { hidden: { opacity: 0, y: 36 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } } },
  left: { hidden: { opacity: 0, x: -56 }, show: { opacity: 1, x: 0, transition: { duration: 0.7, ease } } },
  right: { hidden: { opacity: 0, x: 56 }, show: { opacity: 1, x: 0, transition: { duration: 0.7, ease } } },
  fade: { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.8, ease } } },
  pop: { hidden: { opacity: 0, scale: 0.6 }, show: { opacity: 1, scale: 1, transition: spring } },
  rise: { hidden: { y: "110%" }, show: { y: "0%", transition: { duration: 0.75, ease } } },
  mask: { hidden: { clipPath: "inset(0% 100% 0% 0%)" }, show: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 0.8, ease: easeInOut } } },
  // Sello neobrutalista: la tarjeta cae y su sombra dura "crece" desde cero
  stamp: {
    hidden: { opacity: 0, x: 10, y: 10, boxShadow: "0px 0px 0px #000" },
    show: { opacity: 1, x: 0, y: 0, boxShadow: "10px 10px 0px #000", transition: { duration: 0.55, ease } },
  },
};

export function Item({ as = "div", variants = v.up, children, ...p }) {
  const C = motion[as];
  return (
    <C variants={variants} {...p}>
      {children}
    </C>
  );
}

export function Group({ as = "div", stagger = 0.1, delay = 0, children, ...p }) {
  const C = motion[as];
  return (
    <C variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }} {...p}>
      {children}
    </C>
  );
}

// Tarjeta con borde negro y sombra dura que entra "sellada"
export function Card({ cream, children, className = "", style, pad = true, ...p }) {
  return (
    <motion.div
      className={`card ${cream ? "cream" : ""} ${pad ? "card-pad" : ""} ${className}`}
      style={style}
      variants={v.stamp}
      whileHover={{ x: -4, y: -4, boxShadow: "14px 14px 0px #000", transition: { duration: 0.18 } }}
      {...p}
    >
      {children}
    </motion.div>
  );
}

export function SplitText({ text, style, stagger = 0.05, delay = 0 }) {
  const words = text.split(" ");
  return (
    <motion.span style={{ display: "block", ...style }} variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}>
      {words.map((w, i) => (
        <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingBottom: "0.12em", marginBottom: "-0.12em" }}>
          <motion.span style={{ display: "inline-block" }} variants={v.rise}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

export function Counter({ to, from = 0, decimals = 0, prefix = "", suffix = "", duration = 1.5, delay = 0.4 }) {
  const base = useContext(DelayCtx);
  const isStatic = useContext(StaticCtx);
  const ref = useRef(null);
  const fmt = (n) => n.toFixed(decimals);
  useEffect(() => {
    if (isStatic || !ref.current) return;
    const c = animate(from, to, {
      duration,
      delay: base + delay,
      ease,
      onUpdate: (x) => {
        if (ref.current) ref.current.textContent = prefix + fmt(x) + suffix;
      },
    });
    return () => c.stop();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={ref}>{prefix + fmt(isStatic ? to : from) + suffix}</span>;
}

export function Draw({ d, stroke = "var(--primary)", width = 5, delay = 0, duration = 1.2, ...p }) {
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="square"
      strokeLinejoin="miter"
      variants={{
        hidden: { pathLength: 0, opacity: 0 },
        show: { pathLength: 1, opacity: 1, transition: { pathLength: { duration, ease: easeInOut, delay }, opacity: { duration: 0.01, delay } } },
      }}
      {...p}
    />
  );
}

// Logotipo: cuadro verde con hoja, borde negro y sombra dura
export function Logo({ size = 92, shadow = 6 }) {
  return (
    <div style={{ width: size, height: size, background: "var(--primary)", border: `${Math.max(3, size / 24)}px solid #000`, boxShadow: `${shadow}px ${shadow}px 0 #000`, display: "grid", placeItems: "center", flex: "none" }}>
      <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 48 48" fill="none">
        <path d="M10 38C10 22 20 11 39 9c1 18-9 29-25 29h-4z" fill="#fff" />
        <path d="M13 35c6-8 13-14 20-19" stroke="var(--primary)" strokeWidth="3.4" strokeLinecap="square" />
      </svg>
    </div>
  );
}

// Palabra gigante de fondo que deriva lentamente (getHeroTextStyle, opacidad 0.04)
export function HeroText({ text, style }) {
  const isStatic = useContext(StaticCtx);
  return (
    <div className="hero-text" style={style}>
      <motion.div
        initial={isStatic ? false : { x: 120, opacity: 0 }}
        animate={isStatic ? undefined : { x: [120, 0, -60], opacity: [0, 1, 1] }}
        transition={{ duration: 14, times: [0, 0.12, 1], ease: "easeOut" }}
      >
        {text}
      </motion.div>
    </div>
  );
}

export function Slide({ dark, kicker, title, hero, children, className = "", footer = true, style, titleWidth, titleStyle }) {
  const delay = useContext(DelayCtx);
  const isStatic = useContext(StaticCtx);
  const meta = useContext(MetaCtx);
  return (
    <motion.div
      className={`slide ${dark ? "dark" : ""} ${className}`}
      style={style}
      initial={isStatic ? false : "hidden"}
      animate="show"
      variants={{ hidden: {}, show: { transition: { delayChildren: delay + 0.25, staggerChildren: 0.1 } } }}
    >
      <div className="grid-bg" />
      {hero && <HeroText text={hero} />}
      {kicker && (
        <Item className="kicker" variants={v.left}>
          {kicker}
        </Item>
      )}
      {title && (
        <h1 className="title" style={{ maxWidth: titleWidth, ...titleStyle }}>
          <SplitText text={title} />
        </h1>
      )}
      {children}
      {footer && (
        <div className="slide-footer">
          <div className="brand">Check-Eat Móvil · Universidad Cristóbal Colón</div>
          <div>
            {String(meta.index + 1).padStart(2, "0")} / {String(meta.total).padStart(2, "0")}
          </div>
        </div>
      )}
    </motion.div>
  );
}

// Flecha horizontal que se dibuja y luego deja correr "paquetes" de datos
export function Flow({ width = 70, both = false, delay = 0, color = "var(--primary)" }) {
  const isStatic = useContext(StaticCtx);
  const base = useContext(DelayCtx);
  const h = 40;
  const y = h / 2;
  return (
    <div style={{ width, height: h, position: "relative", flex: "none" }}>
      <motion.svg width={width} height={h} viewBox={`0 0 ${width} ${h}`} style={{ overflow: "visible" }}>
        {both ? (
          <>
            <Draw d={`M4 ${y - 7}H${width - 10}`} stroke={color} width={5} delay={delay} duration={0.5} />
            <Draw d={`M${width - 20} ${y - 17}L${width - 8} ${y - 7}`} stroke={color} width={5} delay={delay + 0.4} duration={0.2} />
            <Draw d={`M${width - 4} ${y + 7}H10`} stroke={color} width={5} delay={delay} duration={0.5} />
            <Draw d={`M20 ${y + 17}L8 ${y + 7}`} stroke={color} width={5} delay={delay + 0.4} duration={0.2} />
          </>
        ) : (
          <>
            <Draw d={`M2 ${y}H${width - 6}`} stroke={color} width={5} delay={delay} duration={0.5} />
            <Draw d={`M${width - 20} ${y - 13}L${width - 6} ${y}L${width - 20} ${y + 13}`} stroke={color} width={5} delay={delay + 0.4} duration={0.25} />
          </>
        )}
      </motion.svg>
      {!isStatic && (
        <motion.div
          style={{ position: "absolute", top: both ? y - 13 : y - 6, left: 0, width: 12, height: 12, background: "var(--primary-dark)", border: "2px solid #000" }}
          initial={{ x: 0, opacity: 0 }}
          animate={{ x: [0, width - 14], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 1.1, delay: base + delay + 1, repeat: Infinity, repeatDelay: 0.9, ease: "easeInOut" }}
        />
      )}
      {!isStatic && both && (
        <motion.div
          style={{ position: "absolute", top: y + 1, left: 0, width: 12, height: 12, background: "var(--primary-light)", border: "2px solid #000" }}
          initial={{ x: width - 14, opacity: 0 }}
          animate={{ x: [width - 14, 0], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 1.1, delay: base + delay + 1.9, repeat: Infinity, repeatDelay: 0.9, ease: "easeInOut" }}
        />
      )}
    </div>
  );
}
