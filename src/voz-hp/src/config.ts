// Configuración de VOZ HP.
// SUPABASE: el mismo proyecto que Port Quest y Terminal Rally. La clave es la «publishable», hecha
// para viajar en el navegador: la tabla solo deja INSERTAR (ver supabase/voz-hp.sql), así que con
// ella nadie puede leer, cambiar ni borrar respuestas.
// Mientras ACTIVO sea false, la encuesta funciona en modo prueba: al enviar descarga la fila en .json.
// Se pone en true cuando voz-hp.sql ya corrió en Supabase.
export const CONFIG = {
  SUPABASE: {
    ACTIVO: false,
    URL: 'https://ifkkmlzjtdjkqmekticb.supabase.co',
    CLAVE: 'sb_publishable_5VnRKtG9NF1BUWWUS85ekA_tzlmDm4H',
    TABLA: 'voz_respuestas',
  },
  APOYO_TELEFONO: '[teléfono]', // pendiente de confirmar con RH
  APOYO_CORREO: '[correo]',     // pendiente de confirmar con RH
  AREAS: [] as string[],        // pendiente: la lista la debe dar RH
  AVISO_PRIVACIDAD: 'Aviso de privacidad: pendiente de publicar por Hutchison Ports conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.',
}
