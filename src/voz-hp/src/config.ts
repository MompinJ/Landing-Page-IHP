// Configuración de VOZ HP.
// SUPABASE: el mismo proyecto que Port Quest y Terminal Rally. La clave es la «publishable», hecha
// para viajar en el navegador: la tabla solo deja INSERTAR (ver supabase/voz-hp.sql), así que con
// ella nadie puede leer, cambiar ni borrar respuestas.
// Mientras ACTIVO sea false, la encuesta funciona en modo prueba: al enviar descarga la fila en .json.
// Se pone en true cuando voz-hp.sql ya corrió en Supabase.
export const CONFIG = {
  SUPABASE: {
    ACTIVO: true,
    URL: 'https://ifkkmlzjtdjkqmekticb.supabase.co',
    CLAVE: 'sb_publishable_5VnRKtG9NF1BUWWUS85ekA_tzlmDm4H',
    TABLA: 'voz_respuestas',
  },
  APOYO_TELEFONO: '[teléfono]', // pendiente de confirmar con RH
  APOYO_CORREO: '[correo]',     // pendiente de confirmar con RH
  AREAS: [
    'Operaciones', 'Recursos Humanos', 'Legal', 'SIG', 'Ingeniería', 'Compras', 'Tesorería', 'Finanzas',
    'Atención a Clientes', 'Ventas', 'Relaciones Públicas', 'Tecnologías de la Información', 'Mantenimiento',
    'Nóminas', 'Marketing',
  ] as string[],                 // lista dada por David (2026-12-09)
  // Aviso de privacidad integral del instrumento rev2 (2026-12-11). Un párrafo por elemento; los que empiezan
  // con «N.» son subtítulos. Los corchetes los llena RH / jurídico.
  AVISO_PRIVACIDAD: [
    "VOZ HP – Sistema de evaluación del ambiente laboral y clima organizacional",
    "1. Responsable del tratamiento de los datos personales",
    "[RAZÓN SOCIAL DE LA EMPRESA RESPONSABLE], con domicilio en [DOMICILIO COMPLETO], en adelante Hutchison Ports, es responsable del tratamiento, uso, resguardo y protección de los datos personales recabados a través de VOZ HP, de conformidad con la Ley Federal de Protección de Datos Personales en Posesión de los Particulares y demás disposiciones aplicables.",
    "Para cualquier asunto relacionado con el tratamiento de datos personales, la persona titular podrá comunicarse a través de: [CORREO ELECTRÓNICO O ÁREA RESPONSABLE DE PRIVACIDAD].",
    "2. Datos personales que serán recabados",
    "A través de VOZ HP se podrá recabar y tratar información relacionada con la percepción y experiencia de las personas colaboradoras respecto al ambiente laboral, las condiciones de trabajo y el entorno organizacional.",
    "En particular, el instrumento podrá incluir:",
    "Datos relacionados con la experiencia laboral: percepciones sobre las condiciones del entorno de trabajo, relaciones laborales, liderazgo, comunicación, organización y ambiente laboral.",
    "Información de carácter sensible: respuestas a los reactivos A41 a A44 y comentarios expresados en las preguntas abiertas, cuando su contenido revele información relacionada con la salud física o psicológica, experiencias personales o situaciones que puedan afectar la esfera íntima de la persona participante.",
    "Datos técnicos: en su caso, información generada por la plataforma digital utilizada para la aplicación del instrumento, como registros de acceso o datos técnicos necesarios para su funcionamiento y seguridad.",
    "El instrumento deberá evitar la recopilación de datos personales que no sean necesarios para sus finalidades.",
    "3. Finalidades del tratamiento",
    "La información recabada será utilizada exclusivamente para:",
    "Identificar y analizar la percepción de las personas colaboradoras sobre el ambiente laboral.",
    "Reconocer factores de riesgo psicosocial y aspectos relacionados con el entorno organizacional.",
    "Identificar áreas de oportunidad y necesidades de intervención institucional.",
    "Generar indicadores, reportes estadísticos y resultados generales.",
    "Diseñar acciones preventivas y estrategias de mejora del ambiente laboral.",
    "Dar seguimiento a las acciones institucionales derivadas de los resultados.",
    "La información no será utilizada para evaluar el desempeño individual, establecer sanciones, tomar represalias ni realizar decisiones laborales individualizadas con base en las respuestas proporcionadas.",
    "4. Confidencialidad y medidas de protección",
    "Hutchison Ports establecerá medidas administrativas, técnicas y físicas para proteger la información contra daño, pérdida, alteración, destrucción, uso o acceso no autorizado.",
    "El acceso a las respuestas individuales, particularmente a los reactivos A41 a A44 y a las preguntas abiertas, estará restringido exclusivamente al personal autorizado que requiera dicha información para el cumplimiento de las finalidades señaladas.",
    "Los resultados institucionales serán presentados preferentemente de manera estadística y agrupada, procurando evitar la identificación directa o indirecta de las personas participantes.",
    "Las personas que intervengan en cualquier etapa del tratamiento de la información estarán sujetas a obligaciones de confidencialidad, incluso después de concluir su participación en el proceso.",
    "5. Carácter voluntario de la participación",
    "La participación en VOZ HP es voluntaria. La persona colaboradora podrá decidir libremente si desea participar y responder el instrumento, sin que su decisión condicione sus derechos o beneficios laborales.",
    "La información proporcionada será utilizada únicamente para los fines descritos en este aviso de privacidad.",
    "6. Transferencia de datos personales",
    "Los datos personales no serán compartidos con terceros para fines comerciales, publicitarios o distintos a los establecidos en este aviso.",
    "En caso de que una plataforma tecnológica o proveedor externo participe en el almacenamiento, procesamiento o administración de la información por cuenta de Hutchison Ports, deberá sujetarse a las obligaciones de confidencialidad, seguridad y protección de datos correspondientes.",
    "Cualquier transferencia de datos personales a terceros distintos de quienes actúen como encargados del tratamiento se realizará conforme a los supuestos y requisitos establecidos en la legislación aplicable.",
    "7. Conservación de la información",
    "La información será conservada únicamente durante el tiempo necesario para cumplir con las finalidades del instrumento y atender las obligaciones legales aplicables. Una vez cumplidas dichas finalidades, se procederá a su eliminación o disociación, según corresponda, conforme a los criterios institucionales de conservación de información.",
    "8. Derechos de acceso, rectificación, cancelación y oposición (ARCO)",
    "La persona titular podrá ejercer sus derechos de acceso, rectificación, cancelación y oposición respecto de sus datos personales, así como revocar su consentimiento cuando resulte procedente.",
    "Para ello, podrá presentar una solicitud a través de [CORREO ELECTRÓNICO O MEDIO INSTITUCIONAL], indicando su nombre, el derecho que desea ejercer y los elementos necesarios para acreditar su identidad y localizar la información correspondiente.",
    "Cuando las respuestas hayan sido disociadas de manera irreversible y no sea posible vincularlas con una persona determinada, no será posible localizar o modificar una respuesta individual.",
    "9. Modificaciones al aviso de privacidad",
    "Hutchison Ports se reserva el derecho de realizar modificaciones o actualizaciones al presente aviso de privacidad, derivadas de cambios legales, institucionales o de las características del instrumento.",
    "Cualquier actualización será comunicada a través de los medios institucionales correspondientes y estará disponible para consulta en [SITIO WEB, PLATAFORMA O MEDIO DE PUBLICACIÓN].",
    "Última actualización: [DÍA, MES Y AÑO]."
  ] as string[],
  RESULTADOS_FECHA: '[indicar plazo o fecha]', // pendiente de RH
}
