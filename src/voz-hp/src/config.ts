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
  AVISO_PRIVACIDAD: 'Aviso de privacidad: pendiente de publicar por Hutchison Ports conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.',
}
