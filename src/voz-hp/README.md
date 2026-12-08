# VOZ HP — Encuesta de ambiente y clima laboral

Instrumento VOZ HP rev1 (Hutchison Ports, RH y Comité VOZ HP) como página web. React 18 + Vite + TypeScript,
build de un solo HTML autocontenido (fuentes, logos y fotos dentro).

- Entrada: un menú con dos caminos, **Responder la encuesta** (anónimo, `#encuesta`) y **Administración** (`#admin`).
- Flujo de la encuesta: bienvenida y consentimiento → datos de clasificación (opcionales) → Módulos A, B y C, un bloque por
  pantalla, con una pausa antes de cada módulo → preguntas abiertas → cierre. El borrador se guarda en el
  navegador (`localStorage`), así que se puede cerrar y seguir después en el mismo dispositivo.
- Reactivos: `src/reactivos.json` (no se cambia su orden ni su redacción). Textos y datos de RH: `src/config.ts`.
- Desarrollo: `npm install` y `npm run dev` (puerto 5196). `#paso=cierre`, `#paso=A:2`, etc. saltan a una pantalla.
- Publicar en el hub: `npm run build` y copiar `dist/index.html` a `presentations/voz-hp/index.html`.

## Supabase

Mismo proyecto que Port Quest y Terminal Rally. El esquema está en `supabase/voz-hp.sql` (se pega entero en el
editor SQL). A diferencia de los marcadores, **las respuestas no se publican**: el sitio solo puede INSERTAR;
leer, cambiar o borrar se hace desde el panel o con la clave de servicio. No se guarda hora (solo fecha), ni
nombre, ni nada que identifique. La vista `voz_respuestas_largo` deja cada reactivo calificado como dice la
sección 6 del instrumento (riesgo 0–4 en A y B, clima 1–5 en C, eNPS en C43). Al reportar, ningún grupo con
menos de 8 respuestas.

El esquema ya está aplicado en el proyecto (migración `voz_hp_encuesta`, 2026-12-08) y el envío está activo
(`SUPABASE.ACTIVO = true` en `src/config.ts`). Con `false`, la encuesta pasa a modo prueba: al enviar descarga
la fila en un `.json` en vez de mandarla.

## Administración (`#admin`)

Entra con una cuenta de Supabase Auth (correo y contraseña). Solo ve datos una cuenta confirmada cuyo correo
esté en `private.voz_admins` (ver el final de `supabase/voz-hp.sql`). Código en `src/admin/`:

- **Resultados**: cifras generales, alertas de violencia laboral, prioridades y fortalezas, índice de riesgo por
  dominio (A y B), distribución favorable/neutral/desfavorable por dimensión (C), eNPS y comparación por grupo
  (grupos con menos de 8 respuestas se ocultan). Cálculo en `src/admin/calculo.ts`, según la sección 6 del instrumento.
- **Respuestas**: una fila por encuesta con folio al azar; cada una abre el detalle de lo que contestó, pregunta por
  pregunta, con su calificación.
- **Comentarios**: las preguntas abiertas, sin folio.
- **PDF**: el resumen, una respuesta o todas, por la impresión del navegador («Guardar como PDF»), en A4.
