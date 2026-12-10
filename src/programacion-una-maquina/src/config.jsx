// Datos editables de la portada, las imagenes y la declaracion de IA
export const PORTADA = {
  actividad: "Actividad 5. Análisis de caso",
  materia: "Administración de Operaciones.",
  estudiantes: ["Angelines Muñoz García", "Etianne I. Rodríguez Morales", "Fernando Barradas Alvarez"],
  equipo: null, // "Nombre del equipo — lema"
  docente: "Luis Miguel Prieto Herrera.",
  fecha: "2026-11-12",
};

// Rutas de las imagenes generadas con IA (null = recuadro pendiente)
export const IMAGENES = {
  caso: null,
  recomendacion: null,
};

const ANIO = 2026;

export const IA = {
  herramienta: "Higgsfield AI",
  cita: `Higgsfield AI, ${ANIO}`,
  referencias: [
    <>
      Anthropic. ({ANIO}). <i>Claude</i> (versión Opus 5.5) [Modelo de lenguaje de gran tamaño]. https://claude.ai
    </>,
    <>
      Higgsfield AI. ({ANIO}). <i>Higgsfield</i> [Plataforma de generación de imágenes con inteligencia artificial]. https://higgsfield.ai
    </>,
    <>
      Jacobs, F. R., & Chase, R. B. (2019). <i>Administración de operaciones: Producción y cadena de suministros</i> (15.ª ed.).
      McGraw-Hill Interamericana. https://ebookcentral.proquest.com/lib/cristobalcolon-ebooks/detail.action?docID=5611013
    </>,
  ],
  declaracion: [
    `Las imágenes de las figuras 1 y 6 se generaron con Higgsfield AI (Higgsfield AI, ${ANIO}), una herramienta de texto a imagen. Le describimos la escena que queríamos (un departamento de corte con una sola cortadora láser y pedidos esperando, y una pieza terminada lista para entregarse), revisamos varias versiones y nos quedamos con las que mejor representaban el caso. Ninguna imagen se usó como dato ni como evidencia.`,
    `También usamos Claude (Anthropic, ${ANIO}) como apoyo para armar el diseño de las diapositivas y revisar la redacción. Los datos vienen del Problema 8 de Jacobs y Chase (2019, p. 615); revisamos cada cálculo, tabla y gráfico contra el libro antes de presentarlo, y las decisiones y la recomendación son del equipo.`,
  ],
};
