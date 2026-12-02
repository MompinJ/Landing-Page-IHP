// Salidas reales capturadas del .pkt entregado (Packet Tracer, 2026-12-01).
// Comandos de verificacion tomados del Script_Proyecto_Jorge_Mompin_Daniel_Velasco.txt

const BRIEF_CU = `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     unassigned      YES unset  up                    up
GigabitEthernet0/0.10  210.1.1.1       YES manual up                    up
GigabitEthernet0/0.20  220.1.1.1       YES manual up                    up
GigabitEthernet0/0.30  200.1.1.1       YES manual up                    up
GigabitEthernet0/1     unassigned      YES unset  administratively down down
Serial0/0/0            50.0.0.2        YES manual up                    up
Serial0/0/1            50.0.0.17       YES manual up                    up
Serial0/1/0            unassigned      YES unset  administratively down down
Serial0/1/1            unassigned      YES unset  administratively down down
Vlan1                  unassigned      YES unset  administratively down down`;

const ROUTE_CU = `Gateway of last resort is not set

     50.0.0.0/8 is variably subnetted, 5 subnets, 2 masks
C       50.0.0.0/29 is directly connected, Serial0/0/0
L       50.0.0.2/32 is directly connected, Serial0/0/0
S       50.0.0.8/29 is directly connected, Serial0/0/0
C       50.0.0.16/29 is directly connected, Serial0/0/1
L       50.0.0.17/32 is directly connected, Serial0/0/1
S    192.168.40.0/24 is directly connected, Serial0/0/1
S    192.168.50.0/24 is directly connected, Serial0/0/1
     200.1.1.0/24 is variably subnetted, 2 subnets, 2 masks
C       200.1.1.0/25 is directly connected, GigabitEthernet0/0.30
L       200.1.1.1/32 is directly connected, GigabitEthernet0/0.30
     210.1.1.0/24 is variably subnetted, 2 subnets, 2 masks
C       210.1.1.0/25 is directly connected, GigabitEthernet0/0.10
L       210.1.1.1/32 is directly connected, GigabitEthernet0/0.10
     220.1.1.0/24 is variably subnetted, 2 subnets, 2 masks
C       220.1.1.0/25 is directly connected, GigabitEthernet0/0.20
L       220.1.1.1/32 is directly connected, GigabitEthernet0/0.20`;

const CTRL = (dev) => `Interface Serial0/0/0
Hardware is PowerQUICC MPC860
DCE V.35, clock rate 128000
...
Errors: CRC [CRCEC]=0, Aborts [ABTSC]=0, Discards [DISFC]=0
0 overruns
0 transmitter underruns
${dev}#`;

export const DIAG = [
  {
    dev: "UT-R1-CU", tipo: "Router 1941 · Torrente",
    cmds: [
      ["show ip interface brief", BRIEF_CU, "Subinterfaces .10/.20/.30 con su gateway; seriales hacia ISP y MA en up/up. Gi0/1 y Se0/1/x no se usan."],
      ["show ip route", ROUTE_CU, "Sin ruta por defecto. S = estáticas hacia las VLANs de MA y el enlace ISP-MA."],
      ["show ip route static", `     50.0.0.0/8 is variably subnetted, 5 subnets, 2 masks
S       50.0.0.8/29 is directly connected, Serial0/0/0
S    192.168.40.0/24 is directly connected, Serial0/0/1
S    192.168.50.0/24 is directly connected, Serial0/0/1`, "Las 3 rutas estáticas de CU: VLAN 40 y 50 por el enlace directo a MA; 50.0.0.8 por el ISP."],
      ["show ip route connected", ` C   50.0.0.0/29  is directly connected, Serial0/0/0
 C   50.0.0.16/29  is directly connected, Serial0/0/1
 C   200.1.1.0/25  is directly connected, GigabitEthernet0/0.30
 C   210.1.1.0/25  is directly connected, GigabitEthernet0/0.10
 C   220.1.1.0/25  is directly connected, GigabitEthernet0/0.20`, "Redes que CU conoce solo por tener una interfaz en ellas."],
      ["show ip dhcp pool", `Pool VLAN10 :
 Total addresses                : 126
 Leased addresses               : 1
 Excluded addresses             : 2
 IP address range               : 210.1.1.1 - 210.1.1.126

Pool VLAN20 :
 Total addresses                : 126
 Leased addresses               : 1
 Excluded addresses             : 2
 IP address range               : 220.1.1.1 - 220.1.1.126`, "Un pool por VLAN de usuarios. La VLAN 30 (servidor) no tiene pool: va estática."],
      ["show ip dhcp binding", `IP address       Client-ID/              Lease expiration        Type
                 Hardware address
210.1.1.11       00E0.8F1D.4E38           --                     Automatic
220.1.1.11       0002.4ABB.5CAA           --                     Automatic`, "ESTUDIANTES1 y DOCENCIA1 recibieron la .11: de la .1 a la .10 están excluidas."],
    ],
  },
  {
    dev: "ISP", tipo: "Router 1941 · Proveedor",
    cmds: [
      ["show ip interface brief", `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     unassigned      YES unset  administratively down down
GigabitEthernet0/1     unassigned      YES unset  administratively down down
Serial0/0/0            50.0.0.9        YES manual up                    up
Serial0/0/1            50.0.0.1        YES manual up                    up
Serial0/1/0            unassigned      YES unset  administratively down down
Serial0/1/1            unassigned      YES unset  administratively down down
Vlan1                  unassigned      YES unset  administratively down down`, "El ISP solo usa sus dos seriales: Se0/0/0 hacia MA y Se0/0/1 hacia CU."],
      ["show controllers serial 0/0/0", CTRL("ISP"), "DCE con clock rate 128000: este extremo marca el reloj del enlace serial."],
      ["show ip route", `Gateway of last resort is not set

     50.0.0.0/8 is variably subnetted, 5 subnets, 2 masks
C       50.0.0.0/29 is directly connected, Serial0/0/1
L       50.0.0.1/32 is directly connected, Serial0/0/1
C       50.0.0.8/29 is directly connected, Serial0/0/0
L       50.0.0.9/32 is directly connected, Serial0/0/0
S       50.0.0.16/29 is directly connected, Serial0/0/1
S    192.168.40.0/24 is directly connected, Serial0/0/0
S    192.168.50.0/24 is directly connected, Serial0/0/0
     200.1.1.0/25 is subnetted, 1 subnets
S       200.1.1.0/25 is directly connected, Serial0/0/1
     210.1.1.0/25 is subnetted, 1 subnets
S       210.1.1.0/25 is directly connected, Serial0/0/1
     220.1.1.0/25 is subnetted, 1 subnets
S       220.1.1.0/25 is directly connected, Serial0/0/1`, "El ISP conoce las 5 VLANs y los 3 enlaces: las de CU por Se0/0/1, las de MA por Se0/0/0."],
      ["show ip route static", `     50.0.0.0/8 is variably subnetted, 5 subnets, 2 masks
S       50.0.0.16/29 is directly connected, Serial0/0/1
S    192.168.40.0/24 is directly connected, Serial0/0/0
S    192.168.50.0/24 is directly connected, Serial0/0/0
S       200.1.1.0 is directly connected, Serial0/0/1
S       210.1.1.0 is directly connected, Serial0/0/1
S       220.1.1.0 is directly connected, Serial0/0/1`, "6 rutas estáticas: todas las LAN de ambos campus y el enlace CU-MA."],
      ["show ip route connected", ` C   50.0.0.0/29  is directly connected, Serial0/0/1
 C   50.0.0.8/29  is directly connected, Serial0/0/0`, "Solo los dos enlaces WAN."],
    ],
  },
  {
    dev: "UT-R1-MA", tipo: "Router 1941 · Calasanz",
    cmds: [
      ["show ip interface brief", `Interface              IP-Address      OK? Method Status                Protocol
GigabitEthernet0/0     unassigned      YES unset  up                    up
GigabitEthernet0/0.40  192.168.40.1    YES manual up                    up
GigabitEthernet0/0.50  192.168.50.1    YES manual up                    up
GigabitEthernet0/1     unassigned      YES unset  administratively down down
Serial0/0/0            50.0.0.18       YES manual up                    up
Serial0/0/1            50.0.0.10       YES manual up                    up
Serial0/1/0            unassigned      YES unset  administratively down down
Serial0/1/1            unassigned      YES unset  administratively down down
Vlan1                  unassigned      YES unset  administratively down down`, "Subinterfaces .40 y .50; Se0/0/0 hacia CU y Se0/0/1 hacia el ISP."],
      ["show controllers serial 0/0/0", CTRL("UT-R1-MA"), "MA es el DCE del enlace con CU (clock rate 128000)."],
      ["show ip route", `Gateway of last resort is not set

     50.0.0.0/8 is variably subnetted, 5 subnets, 2 masks
S       50.0.0.0/29 is directly connected, Serial0/0/1
C       50.0.0.8/29 is directly connected, Serial0/0/1
L       50.0.0.10/32 is directly connected, Serial0/0/1
C       50.0.0.16/29 is directly connected, Serial0/0/0
L       50.0.0.18/32 is directly connected, Serial0/0/0
     192.168.40.0/24 is variably subnetted, 2 subnets, 2 masks
C       192.168.40.0/24 is directly connected, GigabitEthernet0/0.40
L       192.168.40.1/32 is directly connected, GigabitEthernet0/0.40
     192.168.50.0/24 is variably subnetted, 2 subnets, 2 masks
C       192.168.50.0/24 is directly connected, GigabitEthernet0/0.50
L       192.168.50.1/32 is directly connected, GigabitEthernet0/0.50
     200.1.1.0/25 is subnetted, 1 subnets
S       200.1.1.0/25 is directly connected, Serial0/0/0
     210.1.1.0/25 is subnetted, 1 subnets
S       210.1.1.0/25 is directly connected, Serial0/0/0
     220.1.1.0/25 is subnetted, 1 subnets
S       220.1.1.0/25 is directly connected, Serial0/0/0`, "Sin ruta por defecto. Las VLANs de CU por el enlace directo (Se0/0/0)."],
      ["show ip route static", `     50.0.0.0/8 is variably subnetted, 5 subnets, 2 masks
S       50.0.0.0/29 is directly connected, Serial0/0/1
S       200.1.1.0 is directly connected, Serial0/0/0
S       210.1.1.0 is directly connected, Serial0/0/0
S       220.1.1.0 is directly connected, Serial0/0/0`, "4 estáticas: VLAN 10, 20 y 30 de CU, y el enlace ISP-CU."],
      ["show ip route connected", ` C   50.0.0.8/29  is directly connected, Serial0/0/1
 C   50.0.0.16/29  is directly connected, Serial0/0/0
 C   192.168.40.0/24  is directly connected, GigabitEthernet0/0.40
 C   192.168.50.0/24  is directly connected, GigabitEthernet0/0.50`, "Los dos enlaces WAN y sus dos VLANs."],
      ["show ip dhcp pool", `Pool VLAN40 :
 Total addresses                : 254
 Leased addresses               : 1
 Excluded addresses             : 2
 IP address range               : 192.168.40.1 - 192.168.40.254

Pool VLAN50 :
 Total addresses                : 254
 Leased addresses               : 1
 Excluded addresses             : 2
 IP address range               : 192.168.50.1 - 192.168.50.254`, "Pools de Talleres e Idiomas."],
      ["show ip dhcp binding", `IP address       Client-ID/              Lease expiration        Type
                 Hardware address
192.168.40.11    0002.4ACB.C66A           --                     Automatic
192.168.50.11    0090.211A.9C26           --                     Automatic`, "TALLER1 e IDIOMAS1 recibieron la .11."],
    ],
  },
  {
    dev: "UT-S1-CU", tipo: "Switch 2960 · Torrente",
    cmds: [
      ["show vlan brief", `VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
1    default                          active    Fa0/16, Fa0/17, Fa0/18, Fa0/19
                                                Fa0/20, Fa0/21, Fa0/22, Fa0/23
                                                Fa0/24, Gig0/2
10   ESTUDIANTES                      active    Fa0/1, Fa0/2, Fa0/3, Fa0/4
                                                Fa0/5, Fa0/6
20   DOCENCIA                         active    Fa0/7, Fa0/8, Fa0/9, Fa0/10
                                                Fa0/11, Fa0/12
30   SISTEMAS                         active    Fa0/13, Fa0/14, Fa0/15`, "Puertos de acceso por departamento. Gi0/1 no aparece porque es troncal."],
      ["show interfaces trunk", `Port        Mode         Encapsulation  Status        Native vlan
Gig0/1      on           802.1q         trunking      1

Port        Vlans allowed on trunk
Gig0/1      10,20,30

Port        Vlans allowed and active in management domain
Gig0/1      10,20,30

Port        Vlans in spanning tree forwarding state and not pruned
Gig0/1      10,20,30`, "Troncal 802.1Q hacia el router; solo deja pasar las VLANs 10, 20 y 30."],
      ["show ip interface brief", `Interface              IP-Address      OK? Method Status                Protocol
FastEthernet0/1        unassigned      YES manual up                    up
FastEthernet0/7        unassigned      YES manual up                    up
FastEthernet0/13       unassigned      YES manual up                    up
GigabitEthernet0/1     unassigned      YES manual up                    up
(resto de FastEthernet: down / down, sin equipo conectado)
Vlan1                  unassigned      YES manual administratively down down
Vlan30                 200.1.1.2       YES manual up                    up`, "Fa0/1, 0/7 y 0/13 son las 3 PCs/servidor. La SVI Vlan30 es la IP de administración del switch."],
    ],
  },
  {
    dev: "UT-S1-MA", tipo: "Switch 2960 · Calasanz",
    cmds: [
      ["show vlan brief", `VLAN Name                             Status    Ports
---- -------------------------------- --------- -------------------------------
1    default                          active    Fa0/15, Fa0/16, Fa0/17, Fa0/18
                                                Fa0/19, Fa0/20, Fa0/21, Fa0/22
                                                Fa0/23, Fa0/24, Gig0/2
40   TALLERES                         active    Fa0/1, Fa0/2, Fa0/3, Fa0/4
                                                Fa0/5, Fa0/6, Fa0/7
50   IDIOMAS                          active    Fa0/8, Fa0/9, Fa0/10, Fa0/11
                                                Fa0/12, Fa0/13, Fa0/14`, "Talleres en Fa0/1-7 e Idiomas en Fa0/8-14."],
      ["show interfaces trunk", `Port        Mode         Encapsulation  Status        Native vlan
Gig0/1      on           802.1q         trunking      1

Port        Vlans allowed on trunk
Gig0/1      40,50

Port        Vlans allowed and active in management domain
Gig0/1      40,50

Port        Vlans in spanning tree forwarding state and not pruned
Gig0/1      40,50`, "Troncal hacia UT-R1-MA con las VLANs 40 y 50."],
      ["show ip interface brief", `Interface              IP-Address      OK? Method Status                Protocol
FastEthernet0/1        unassigned      YES manual up                    up
FastEthernet0/8        unassigned      YES manual up                    up
GigabitEthernet0/1     unassigned      YES manual up                    up
(resto de FastEthernet: down / down, sin equipo conectado)
Vlan1                  unassigned      YES manual administratively down down
Vlan40                 192.168.40.2    YES manual up                    up`, "TALLER1 en Fa0/1, IDIOMAS1 en Fa0/8. SVI de administración en la VLAN 40."],
    ],
  },
  {
    dev: "PCs", tipo: "Desktop > Command Prompt",
    cmds: [
      ["ipconfig", null, "Debe mostrar la IP .11 de su VLAN, la máscara y el gateway (la subinterfaz del router)."],
      ["ping 210.1.1.11", null, "ESTUDIANTES1 (VLAN 10, CU)."],
      ["ping 220.1.1.11", null, "DOCENCIA1 (VLAN 20, CU)."],
      ["ping 200.1.1.10", null, "SERVIDOR (VLAN 30, IP estática)."],
      ["ping 192.168.40.11", null, "TALLER1 (VLAN 40, MA)."],
      ["ping 192.168.50.11", null, "IDIOMAS1 (VLAN 50, MA)."],
      ["tracert 192.168.40.11", null, "Desde CU: 210.1.1.1 (gateway) -> 50.0.0.18 (MA) -> destino. Va por el enlace directo."],
      ["telnet 200.1.1.2", null, "Acceso remoto al switch UT-S1-CU (usuario ucc2026)."],
      ["telnet 192.168.40.2", null, "Acceso remoto al switch UT-S1-MA."],
    ],
  },
];
