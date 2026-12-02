import { createContext, useContext } from "react";
import { DIAG } from "./diag.js";
import logoBlanco from "./assets/ucc-logo-blanco.png";
import logoColor from "./assets/ucc-logo-color.png";

export const NumCtx = createContext(1);
export const DiagCtx = createContext(null);

function Slide({ title, children }) {
  const n = useContext(NumCtx);
  return (
    <div className="slide">
      <div className="hdr">
        <div className="logo"><img src={logoBlanco} alt="UCC" /></div>
        <div className="franja" />
        <h1>{title}</h1>
      </div>
      <div className="body">{children}</div>
      <div className="pag"><span>{n}</span></div>
      <div className="pag2" />
    </div>
  );
}

const Card = ({ t, children, c = "var(--ucc)", style }) => (
  <div className="card" style={{ borderTopColor: c, ...style }}>
    {t && <div className="card-t" style={{ color: c }}>{t}</div>}
    <div>{children}</div>
  </div>
);

/* 1 ------------------------------------------------------------------ */
export function Portada() {
  return (
    <div className="slide">
      <img src={logoColor} alt="UCC" style={{ position: "absolute", left: 92, top: 40, width: 600 }} />
      <div style={{ position: "absolute", left: 104, top: 330, right: 330 }}>
        <div style={{ fontSize: 30, fontWeight: 700, color: "var(--ucc-claro)", marginBottom: 6 }}>Proyecto final · Diseño de Redes</div>
        <div style={{ fontSize: 92, fontWeight: 700, color: "var(--ucc)", lineHeight: 1.04, letterSpacing: -1 }}>
          Red de campus
          <br />
          multisede en Packet Tracer
        </div>
        <div style={{ fontSize: 31, color: "var(--ucc)", marginTop: 34, lineHeight: 1.45 }}>
          <div><b>Estudiantes:</b> Jorge Alberto Mompin González, Daniel Alexis Velasco Bojórquez.</div>
          <div style={{ marginTop: 14 }}><b>Docente:</b> Eric Onofre Ruiz.</div>
          <div style={{ marginTop: 14 }}><b>Carrera:</b> Ingeniería en Sistemas Computacionales.</div>
        </div>
      </div>
      <div style={{ position: "absolute", right: 128, top: 66, width: 112, height: 980, background: "var(--gris)", transform: "rotate(-0.6deg)" }} />
      <div style={{ position: "absolute", right: 0, top: 0, width: 128, height: 1080, background: "var(--ucc)" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1748, height: 42, background: "var(--ucc-claro)" }} />
    </div>
  );
}

/* 2 ------------------------------------------------------------------ */
export function Escenario() {
  return (
    <Slide title="El escenario">
      <p className="lead">
        La Universidad Cristóbal Colón tiene <b className="az">dos campus</b>, Torrente y Calasanz, que necesitan funcionar como
        <b className="az"> una sola red</b>.
      </p>
      <div className="grid3">
        <Card t="Campus Torrente (CU)">Estudiantes, Docentes y el área de Sistemas con el servidor.</Card>
        <Card t="Campus Calasanz (MA)">Talleres e Idiomas.</Card>
        <Card t="ISP" c="#d07a1e">El proveedor de internet que también une a los dos campus mediante enlaces WAN /29.</Card>
      </div>
      <div className="meta">
        <b>Objetivo:</b> que cada departamento esté separado en su propia VLAN, que las PCs reciban IP automáticamente y que
        <b> cualquier equipo pueda comunicarse con cualquier otro</b>, en cualquiera de los dos campus.
      </div>
    </Slide>
  );
}

/* 3 ------------------------------------------------------------------ */
const Nodo = ({ x, y, t, s, c = "#005074", w = 230 }) => (
  <g>
    <rect x={x - w / 2} y={y - 42} width={w} height={84} rx="10" fill={c} />
    <text x={x} y={y - 4} textAnchor="middle" fontSize="27" fontWeight="700" fill="#fff">{t}</text>
    <text x={x} y={y + 26} textAnchor="middle" fontSize="19" fill="#d8ecf5">{s}</text>
  </g>
);
const Host = ({ x, y, t, s }) => (
  <g>
    <rect x={x - 95} y={y - 32} width={190} height={64} rx="8" fill="#eef5f9" stroke="#1a87b5" strokeWidth="2" />
    <text x={x} y={y - 4} textAnchor="middle" fontSize="20" fontWeight="700" fill="#005074">{t}</text>
    <text x={x} y={y + 20} textAnchor="middle" fontSize="16" fill="#4a4a4a">{s}</text>
  </g>
);
const L = ({ a, b, t, dx = 0, dy = 0, dash }) => (
  <g>
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={dash ? "#d07a1e" : "#1d1d1b"} strokeWidth="3" strokeDasharray={dash ? "10 7" : undefined} />
    {t && <text x={(a[0] + b[0]) / 2 + dx} y={(a[1] + b[1]) / 2 + dy} textAnchor="middle" fontSize="20" fontWeight="700" fill="#d07a1e">{t}</text>}
  </g>
);

export function Topologia() {
  const isp = [800, 70], cu = [420, 300], ma = [1180, 300], scu = [420, 500], sma = [1180, 500];
  return (
    <Slide title="La topología">
      <svg width="1776" height="760" viewBox="0 0 1600 760" style={{ display: "block", fontFamily: "var(--sans)" }}>
        <L a={isp} b={cu} t="50.0.0.0/29" dx={-90} />
        <L a={isp} b={ma} t="50.0.0.8/29" dx={90} />
        <L a={cu} b={ma} t="50.0.0.16/29 · enlace directo" dy={-14} dash />
        <L a={cu} b={scu} />
        <L a={ma} b={sma} />
        {[[180, "ESTUDIANTES1", "VLAN 10"], [420, "DOCENCIA1", "VLAN 20"], [660, "SERVIDOR", "VLAN 30"]].map(([x]) => <L key={x} a={scu} b={[x, 680]} />)}
        {[[1060], [1300]].map(([x]) => <L key={x} a={sma} b={[x, 680]} />)}
        <Nodo x={isp[0]} y={isp[1]} t="ISP" s="Router 1941" c="#d07a1e" />
        <Nodo x={cu[0]} y={cu[1]} t="UT-R1-CU" s="Router 1941 · Torrente" />
        <Nodo x={ma[0]} y={ma[1]} t="UT-R1-MA" s="Router 1941 · Calasanz" />
        <Nodo x={scu[0]} y={scu[1]} t="UT-S1-CU" s="Switch 2960" c="#1a87b5" />
        <Nodo x={sma[0]} y={sma[1]} t="UT-S1-MA" s="Switch 2960" c="#1a87b5" />
        <Host x={180} y={680} t="ESTUDIANTES1" s="VLAN 10 · DHCP" />
        <Host x={420} y={680} t="DOCENCIA1" s="VLAN 20 · DHCP" />
        <Host x={660} y={680} t="SERVIDOR" s="VLAN 30 · IP fija" />
        <Host x={1060} y={680} t="TALLER1" s="VLAN 40 · DHCP" />
        <Host x={1300} y={680} t="IDIOMAS1" s="VLAN 50 · DHCP" />
      </svg>
    </Slide>
  );
}

/* 4 ------------------------------------------------------------------ */
const VL = [
  ["CU", "10", "Estudiantes", "210.1.1.0/25", "DHCP"],
  ["CU", "20", "Docentes", "220.1.1.0/25", "DHCP"],
  ["CU", "30", "Sistemas (servidor)", "230.1.1.0/25 *", "Estática"],
  ["MA", "40", "Talleres", "192.168.40.0/24", "DHCP"],
  ["MA", "50", "Idiomas", "192.168.50.0/24", "DHCP"],
];
export function Vlans() {
  return (
    <Slide title="Departamentos, VLANs y redes">
      <div style={{ display: "flex", gap: 60 }}>
        <table className="tb" style={{ width: 1060 }}>
          <thead><tr><th>Campus</th><th>VLAN</th><th>Departamento</th><th>Red</th><th>Direccionamiento</th></tr></thead>
          <tbody>{VL.map((r) => <tr key={r[1]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
        </table>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 24 }}>
          <Card t="Enlaces WAN" c="#d07a1e">
            50.0.0.0/29 · 50.0.0.8/29 · 50.0.0.16/29
            <div className="small">Un /29 deja 6 direcciones útiles por enlace.</div>
          </Card>
          <Card t="* Detalle encontrado" c="#a8321e">
            230.1.1.0 es <b>clase D (multicast)</b>: IOS la rechaza como IP de host. La sustituimos por <b>200.1.1.0/25</b>.
          </Card>
        </div>
      </div>
    </Slide>
  );
}

/* 5 ------------------------------------------------------------------ */
const REQ = [
  ["1", "Topología", "3 routers, 2 switches, 4 PCs y 1 servidor, cableados como el diagrama."],
  ["2", "Configuración básica", "Nombres, contraseñas, banner, acceso remoto y guardar la configuración."],
  ["3", "Direccionamiento IP", "Todas las interfaces, gateways por VLAN y servidor con IP fija."],
  ["4", "VLANs", "Crear las VLANs, asignar puertos y comunicar switch con router."],
  ["5", "DHCP", "Pools para las VLAN 10, 20, 40 y 50, excluyendo gateways."],
  ["6", "Rutas estáticas", "Comunicación entre VLANs, entre campus y a través del ISP."],
];
export function Requisitos() {
  return (
    <Slide title="Qué pide el proyecto">
      <div className="grid3" style={{ gridTemplateColumns: "1fr 1fr 1fr", rowGap: 30 }}>
        {REQ.map(([n, t, d]) => (
          <Card key={n} t={<><span className="num">{n}</span>{t}</>}>{d}</Card>
        ))}
      </div>
    </Slide>
  );
}

/* 8 ------------------------------------------------------------------ */
const PR = [
  ["ipconfig", "Las PCs obtienen IP por DHCP."],
  ["show ip route", "Tabla de rutas completa y sin ruta por defecto."],
  ["ping", "Comunicación entre VLANs y entre campus."],
  ["ping al servidor", "Todas las PCs llegan a 200.1.1.10."],
  ["tracert", "El camino que siguen los paquetes entre campus."],
  ["telnet", "Acceso remoto a routers y switches."],
];
export function Pruebas() {
  return (
    <Slide title="Qué vamos a demostrar">
      <table className="tb" style={{ width: "100%" }}>
        <thead><tr><th style={{ width: 420 }}>Comando</th><th>Lo que comprueba</th></tr></thead>
        <tbody>{PR.map(([c, d]) => <tr key={c}><td><code>{c}</code></td><td style={{ textAlign: "left" }}>{d}</td></tr>)}</tbody>
      </table>
      <div className="meta" style={{ marginTop: 40 }}>A continuación: la práctica en vivo en Packet Tracer.</div>
    </Slide>
  );
}

/* ---------------- tablas de apoyo: salidas reales ---------------- */
const Term = ({ t, children, h }) => (
  <div className="term" style={{ height: h }}>
    <div className="term-t">{t}</div>
    <pre>{children}</pre>
  </div>
);
const Nota = ({ children }) => <div className="nota">{children}</div>;

export function OutIntBrief() {
  return (
    <Slide title="show ip interface brief">
      <Term t="UT-R1-CU#">{`Interface              IP-Address   OK? Method Status                Protocol
GigabitEthernet0/0     unassigned   YES unset  up                    up
GigabitEthernet0/0.10  210.1.1.1    YES manual up                    up
GigabitEthernet0/0.20  220.1.1.1    YES manual up                    up
GigabitEthernet0/0.30  200.1.1.1    YES manual up                    up
GigabitEthernet0/1     unassigned   YES unset  administratively down down
Serial0/0/0            50.0.0.2     YES manual up                    up
Serial0/0/1            50.0.0.17    YES manual up                    up`}</Term>
      <div className="grid3" style={{ marginTop: 30 }}>
        <Nota><b>Gi0/0 sin IP, up/up:</b> las IPs van en las subinterfaces .10, .20 y .30, una por VLAN.</Nota>
        <Nota><b>Serial up/up:</b> los enlaces al ISP y a MA funcionan.</Nota>
        <Nota><b>Gi0/1 administratively down:</b> puerto que no se usa; no es un error.</Nota>
      </div>
    </Slide>
  );
}

export function OutRoute() {
  return (
    <Slide title="show ip route">
      <div style={{ display: "flex", gap: 30 }}>
        <Term t="UT-R1-CU#">{`Gateway of last resort is not set

C  50.0.0.0/29      Serial0/0/0
S  50.0.0.8/29      Serial0/0/0
C  50.0.0.16/29     Serial0/0/1
S  192.168.40.0/24  Serial0/0/1
S  192.168.50.0/24  Serial0/0/1
C  200.1.1.0/25     Gi0/0.30
C  210.1.1.0/25     Gi0/0.10
C  220.1.1.0/25     Gi0/0.20`}</Term>
        <Term t="UT-R1-MA#">{`Gateway of last resort is not set

S  50.0.0.0/29      Serial0/0/1
C  50.0.0.8/29      Serial0/0/1
C  50.0.0.16/29     Serial0/0/0
C  192.168.40.0/24  Gi0/0.40
C  192.168.50.0/24  Gi0/0.50
S  200.1.1.0/25     Serial0/0/0
S  210.1.1.0/25     Serial0/0/0
S  220.1.1.0/25     Serial0/0/0`}</Term>
      </div>
      <div className="grid3" style={{ marginTop: 26 }}>
        <Nota><b>C:</b> redes conectadas directamente al router.</Nota>
        <Nota><b>S:</b> rutas estáticas hacia las redes del otro campus.</Nota>
        <Nota><b>Gateway of last resort is not set:</b> no hay ruta por defecto.</Nota>
      </div>
    </Slide>
  );
}

export function OutVlan() {
  return (
    <Slide title="show vlan brief · show interfaces trunk">
      <div style={{ display: "flex", gap: 30 }}>
        <Term t="UT-S1-CU#  show vlan brief">{`VLAN Name         Status  Ports
---- ------------ ------- ---------------------
1    default      active  Fa0/16-24, Gig0/2
10   ESTUDIANTES  active  Fa0/1 - Fa0/6
20   DOCENCIA     active  Fa0/7 - Fa0/12
30   SISTEMAS     active  Fa0/13 - Fa0/15`}</Term>
        <Term t="UT-S1-CU#  show interfaces trunk">{`Port    Mode  Encapsulation  Status
Gig0/1  on    802.1q         trunking

Port    Vlans allowed on trunk
Gig0/1  10,20,30`}</Term>
      </div>
      <div className="grid3" style={{ gridTemplateColumns: "1fr 1fr", marginTop: 26 }}>
        <Nota>Cada departamento tiene sus puertos de acceso en su propia VLAN.</Nota>
        <Nota>Gi0/1 es el troncal 802.1Q hacia el router y solo deja pasar las VLANs del campus.</Nota>
      </div>
    </Slide>
  );
}

export function OutDhcp() {
  return (
    <Slide title="show ip dhcp binding · ipconfig">
      <div style={{ display: "flex", gap: 30 }}>
        <Term t="UT-R1-CU#  show ip dhcp binding">{`IP address   Hardware address  Type
210.1.1.11   00E0.8F1D.4E38    Automatic
220.1.1.11   0002.4ABB.5CAA    Automatic`}</Term>
        <Term t="ESTUDIANTES1>  ipconfig">{`IPv4 Address.......: 210.1.1.11
Subnet Mask........: 255.255.255.128
Default Gateway....: 210.1.1.1`}</Term>
      </div>
      <div className="grid3" style={{ gridTemplateColumns: "1fr 1fr", marginTop: 26 }}>
        <Nota>Las PCs reciben desde la <b>.11</b> porque se excluyeron de la .1 a la .10.</Nota>
        <Nota>El gateway que entrega el DHCP es la subinterfaz del router en esa VLAN.</Nota>
      </div>
    </Slide>
  );
}

export function Comandos() {
  const open = useContext(DiagCtx);
  return (
    <Slide title="Comandos de verificación">
      <div className="cmdgrid">
        {DIAG.map((d, di) => (
          <div className="cmdbox" key={d.dev}>
            <div className="h">{d.dev}</div>
            {d.cmds.map((c, ci) => (
              <span className="c" key={c[0]} onClick={() => open && open([di, ci])}>{c[0]}</span>
            ))}
          </div>
        ))}
      </div>
      <div style={{ marginTop: 18, fontSize: 22, color: "var(--tinta-2)" }}>
        Clic en un comando para ver su salida real. Tecla <b>D</b> abre los diagnósticos desde cualquier diapositiva.
      </div>
    </Slide>
  );
}

/* ---------------- tabla de enrutamiento completa ---------------- */
const RT = [
  ["50.0.0.0/29", "Enlace CU-ISP", ["C", "Se0/0/0"], ["C", "Se0/0/1"], ["S", "Se0/0/1"]],
  ["50.0.0.8/29", "Enlace ISP-MA", ["S", "Se0/0/0"], ["C", "Se0/0/0"], ["C", "Se0/0/1"]],
  ["50.0.0.16/29", "Enlace CU-MA", ["C", "Se0/0/1"], ["S", "Se0/0/1"], ["C", "Se0/0/0"]],
  ["210.1.1.0/25", "VLAN 10 Estudiantes", ["C", "Gi0/0.10"], ["S", "Se0/0/1"], ["S", "Se0/0/0"]],
  ["220.1.1.0/25", "VLAN 20 Docentes", ["C", "Gi0/0.20"], ["S", "Se0/0/1"], ["S", "Se0/0/0"]],
  ["200.1.1.0/25", "VLAN 30 Sistemas", ["C", "Gi0/0.30"], ["S", "Se0/0/1"], ["S", "Se0/0/0"]],
  ["192.168.40.0/24", "VLAN 40 Talleres", ["S", "Se0/0/1"], ["S", "Se0/0/0"], ["C", "Gi0/0.40"]],
  ["192.168.50.0/24", "VLAN 50 Idiomas", ["S", "Se0/0/1"], ["S", "Se0/0/0"], ["C", "Gi0/0.50"]],
];
const Celda = ({ v }) => (
  <td className={v[0] === "S" ? "rt-s" : "rt-c"}>
    <span className="rt-tag">{v[0]}</span>
    {v[1]}
  </td>
);
export function TablaRutas() {
  return (
    <Slide title="Tabla de enrutamiento">
      <table className="tb rt" style={{ width: "100%" }}>
        <thead>
          <tr><th>Red destino</th><th>Qué es</th><th>UT-R1-CU</th><th>ISP</th><th>UT-R1-MA</th></tr>
        </thead>
        <tbody>
          {RT.map((r) => (
            <tr key={r[0]}>
              <td><code>{r[0]}</code></td>
              <td>{r[1]}</td>
              <Celda v={r[2]} /><Celda v={r[3]} /><Celda v={r[4]} />
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ display: "flex", gap: 40, marginTop: 22, fontSize: 24, alignItems: "center" }}>
        <span><span className="rt-tag rt-c-b">C</span> conectada</span>
        <span><span className="rt-tag rt-s-b">S</span> estática (ip route)</span>
        <span style={{ marginLeft: "auto" }}>Las 8 redes en los 3 routers · <b>Gateway of last resort is not set</b></span>
      </div>
    </Slide>
  );
}
