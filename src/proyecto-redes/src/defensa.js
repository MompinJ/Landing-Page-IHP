// Notas de defensa por comando: { lee: como leer la salida, qa: [pregunta, respuesta] }
// Clave: "<equipo>|<comando>"; las que empiezan con "*|" aplican a cualquier equipo.

const BRIEF_R = {
  lee: [
    "Status = capa 1 (física). Protocol = capa 2 (enlace). Las dos en up = la interfaz funciona.",
    "administratively down = apagada con shutdown o nunca encendida. No es falla: son puertos que no usamos.",
    "Method manual = la IP se puso a mano con ip address. unset = nunca se le asigno IP.",
  ],
  qa: [
    ["¿Por qué Gi0/0 no tiene IP si está up?", "Porque es router-on-a-stick: la interfaz física solo se enciende con no shutdown y las IPs van en las subinterfaces, una por VLAN con encapsulation dot1q. Cada subinterfaz es el gateway de su VLAN."],
    ["¿Por qué Gi0/1 está administratively down?", "No se usa en este diseño. Los routers se conectan entre si por serial y las LAN entran por Gi0/0. Las interfaces del router vienen apagadas de fábrica."],
    ["¿Qué significaría up / down?", "Capa 1 bien pero capa 2 mal: en serial, normalmente falta el clock rate en el DCE o la encapsulación no coincide en ambos extremos."],
    ["¿Y down / down?", "Problema físico: cable desconectado o el otro extremo apagado."],
  ],
};

const ROUTE = {
  lee: [
    "Gateway of last resort is not set = NO hay ruta por defecto. Es lo primero que hay que señalar.",
    "C = red conectada directamente (el router tiene interfaz ahí). L = la IP exacta del router (/32). S = ruta estática escrita a mano.",
    "Las estáticas dicen 'directly connected, Serial...' porque se configuraron con interfaz de salida, no con IP de siguiente salto.",
    "'variably subnetted, 5 subnets, 2 masks' = VLSM: dentro de 50.0.0.0 conviven /29 de los enlaces y /32 locales.",
  ],
  qa: [
    ["¿Por qué no usaron ruta por defecto?", "El enunciado la prohíbe (calificación cero). Por eso cada router conoce red por red todos los destinos con rutas estáticas específicas."],
    ["¿Por qué usaron interfaz de salida en vez de IP de siguiente salto?", "En un enlace serial punto a punto solo hay un vecino posible, así que la interfaz basta y la ruta queda directamente asociada al enlace. Con IP de siguiente salto también funcionaría: ip route 192.168.40.0 255.255.255.0 50.0.0.18."],
    ["¿Cuántas redes hay y las conoce todas?", "Ocho: 5 VLANs (10, 20, 30, 40 y 50) y 3 enlaces /29. Sumando las C y las S, cada router tiene exactamente esas 8 redes."],
    ["¿Qué pasa si se cae el enlace CU-MA?", "En esta configuración no hay rutas flotantes, así que CU y MA pierden comunicación entre sus VLANs; el ISP sí sabe llegar, pero CU no tiene una ruta alternativa por el ISP hacia MA. Se resolvería con rutas flotantes con distancia administrativa mayor (ej. AD 5) por el ISP."],
  ],
};

const STATIC = {
  lee: ["Solo muestra las rutas S, es decir las que escribimos nosotros con ip route."],
  qa: [
    ["¿Por qué CU tiene solo 3 estáticas?", "Porque solo le faltan 3 redes: VLAN 40 y 50 (de MA) y el enlace 50.0.0.8 (ISP-MA). Las otras 5 las conoce como conectadas."],
    ["¿Por qué el ISP tiene 6?", "Conoce sus 2 enlaces como conectados y le faltan las 5 VLANs y el enlace CU-MA (50.0.0.16)."],
    ["¿Qué es la distancia administrativa de una estática?", "1 por defecto (conectada = 0). Es la confianza en la fuente de la ruta; menor gana."],
  ],
};

const CONNECTED = {
  lee: ["Las redes que el router aprende solo, por tener una interfaz activa con IP en ellas. No requieren ip route."],
  qa: [["¿Por qué no aparecen las L aquí?", "PT las filtra en este comando; las L son la propia IP de la interfaz (/32) y aparecen en show ip route."]],
};

const CTRL = {
  lee: ["La línea clave es 'DCE V.35, clock rate 128000': ese extremo del cable serial marca el reloj del enlace."],
  qa: [
    ["¿Qué es DCE y DTE?", "En un serial, el DCE provee el reloj (clock rate) y el DTE lo recibe. Lo define qué extremo del cable se conectó. Sin clock rate en el DCE el enlace queda up/down."],
    ["¿Dónde está el DCE en cada enlace?", "ISP-MA: DCE en ISP (Se0/0/0). CU-MA: DCE en MA (Se0/0/0). CU-ISP: DCE en CU (Se0/0/0)."],
  ],
};

const POOL = {
  lee: [
    "Un pool por VLAN de usuarios. Total addresses = hosts de la red (126 en /25, 254 en /24).",
    "Leased = direcciones ya entregadas. Excluded = rangos que no se reparten.",
  ],
  qa: [
    ["¿Por qué la VLAN 30 no tiene pool?", "El enunciado pide el servidor con IP estática y fuera del DHCP. El servidor tiene 200.1.1.10 fija y la SVI del switch 200.1.1.2."],
    ["¿Qué excluyeron y por qué?", "De la .1 a la .10 de cada VLAN, con ip dhcp excluded-address. La .1 es el gateway y el resto queda reservado para equipos con IP fija, para que el DHCP nunca entregue una IP duplicada."],
    ["¿Por qué el DHCP está en el router y no en un servidor?", "Cada router es el gateway de sus VLANs y las subinterfaces reciben el broadcast DHCP directamente; así no hace falta ip helper-address."],
  ],
};

const BINDING = {
  lee: ["Cada fila = una PC que pidió IP. Type Automatic = la entregó el DHCP. Hardware address = MAC de la PC."],
  qa: [
    ["¿Por qué todas recibieron la .11?", "Es la primera libre después de excluir .1 a .10."],
    ["¿Cómo sé que la PC no tiene la IP puesta a mano?", "Si estuviera estática no aparecería aquí. Además en la PC, IP Configuration está en DHCP y ipconfig muestra la .11."],
  ],
};

const VLAN = {
  lee: [
    "Cada VLAN con su nombre y los puertos de acceso asignados.",
    "Gi0/1 NO aparece en ninguna VLAN porque es troncal: los troncales no se listan en show vlan brief.",
    "VLAN 1 default se queda con los puertos sin usar. 1002-1005 son VLANs reservadas que siempre existen.",
  ],
  qa: [
    ["¿Para qué sirven las VLANs?", "Separan cada departamento en su propio dominio de broadcast y su propia red IP, aunque compartan el mismo switch. Para hablar entre VLANs hay que pasar por el router."],
    ["¿Cómo se asignaron los puertos?", "interface range fa0/1-6, switchport mode access, switchport access vlan 10 (y así para cada VLAN)."],
  ],
};

const TRUNK = {
  lee: [
    "Mode on + Status trunking = el puerto es troncal y está funcionando.",
    "Encapsulation 802.1q = las tramas llevan etiqueta con el número de VLAN.",
    "Vlans allowed = solo pasan las VLANs del campus (switchport trunk allowed vlan).",
  ],
  qa: [
    ["¿Por qué un troncal hacia el router?", "Un solo cable lleva todas las VLANs; el router separa el tráfico por la etiqueta 802.1Q en cada subinterfaz (encapsulation dot1q 10, 20, 30)."],
    ["¿Qué es la VLAN nativa?", "La que viaja sin etiqueta por el troncal; aquí es la 1 (por defecto). No transporta tráfico de usuarios."],
    ["¿Qué pasa si una VLAN no está en allowed?", "Su tráfico no cruza el troncal y esas PCs no llegan a su gateway."],
  ],
};

const BRIEF_SW = {
  lee: [
    "En un switch los puertos FastEthernet no llevan IP: trabajan en capa 2.",
    "up/up solo en los puertos con equipo conectado; el resto down/down es normal (sin cable).",
    "La única IP es la SVI (interface vlan): sirve para administrar el switch por telnet, no para enrutar.",
  ],
  qa: [
    ["¿Por qué el switch tiene IP si es capa 2?", "La SVI es solo para administración remota. Con ip default-gateway el switch puede responder a equipos de otras redes."],
    ["¿Por qué no funciona show ip route en el switch?", "El 2960 es capa 2: conmuta por MAC y no tiene tabla de enrutamiento. Devuelve % Invalid input."],
  ],
};

export const DEFENSA = {
  "*|show ip interface brief": BRIEF_R,
  "UT-S1-CU|show ip interface brief": BRIEF_SW,
  "UT-S1-MA|show ip interface brief": BRIEF_SW,
  "*|show ip route": ROUTE,
  "*|show ip route static": STATIC,
  "*|show ip route connected": CONNECTED,
  "*|show controllers serial 0/0/0": CTRL,
  "*|show ip dhcp pool": POOL,
  "*|show ip dhcp binding": BINDING,
  "*|show vlan brief": VLAN,
  "*|show interfaces trunk": TRUNK,
  "PCs|ipconfig": {
    lee: ["IPv4 = .11 de su VLAN; Subnet Mask según la red (/25 = 255.255.255.128, /24 = 255.255.255.0); Default Gateway = subinterfaz del router."],
    qa: [["¿Y si sale 169.254.x.x?", "Es APIPA: la PC no recibió respuesta del DHCP. Revisar troncal, VLAN del puerto o el pool."]],
  },
  "PCs|ping": {
    lee: ["Reply from = llega y regresa. Request timed out = no hay camino de ida o de vuelta.", "Perder el primer paquete es normal: es el ARP inicial."],
    qa: [
      ["¿Qué demuestra un ping entre campus?", "Que hay rutas de ida Y de vuelta: el router de origen conoce la red destino y el de destino conoce la red de origen."],
      ["¿Por qué el primer ping falla a veces?", "El router resuelve la MAC por ARP y descarta ese primer paquete mientras tanto."],
    ],
  },
  "PCs|tracert": {
    lee: ["Cada línea es un salto (router) del camino. Muestra por donde viaja el paquete."],
    qa: [["¿Por qué de CU a MA no pasa por el ISP?", "Las estáticas de CU mandan las VLANs de MA por Serial0/0/1, el enlace directo. Es el camino más corto (un salto)."]],
  },
  "PCs|telnet": {
    lee: ["Pide Username/Password (login local con el usuario creado) y entra en privilegiado porque el usuario tiene privilege 15."],
    qa: [
      ["¿Por qué telnet y no SSH?", "Telnet cumple el requisito de acceso remoto y es lo que configuramos en las líneas vty con login local. Su desventaja es que viaja en texto plano; SSH cifraría la sesión."],
      ["¿Por qué puedo hacer telnet al switch desde otra red?", "Porque el switch tiene SVI con IP y ip default-gateway apuntando a su router."],
    ],
  },
};

export function notas(dev, cmd) {
  const base = cmd.split(" ")[0];
  return DEFENSA[`${dev}|${cmd}`] || DEFENSA[`*|${cmd}`] || DEFENSA[`${dev}|${base}`] || null;
}
