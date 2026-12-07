# Check-Eat Móvil - presentación de la app del paciente

Construcción y Pruebas de Sistemas de Software (UCC). React 19 + Vite + framer-motion, con el sistema de diseño de
Check-Eat (`check-eat-frontend/DESIGN_SYSTEM.md`): fondo `#e1f5fe`, verdes `#0f4c2d` / `#42956f` / `#5aa55b`,
azul `#0064fa` solo para información importante (agua, citas), bordes negros, sombras duras, Inter / Space Grotesk / Space Mono.

- Láminas: `src/slides.jsx`. Teléfonos interactivos: `src/phone.jsx`. Orden, transición y sección de cada lámina: `SLIDES` en `src/App.jsx`.
- Desarrollo: `npm install` y `npm run dev`.
- Publicar en el hub: `npm run build` y copiar `dist/index.html` a `presentations/check-eat/index.html`.
  El build es un solo HTML autocontenido (fuentes incluidas): funciona también con doble clic, sin internet.
- PDF: abrir con `?print` e imprimir a PDF (1920x1080, con fondos).

Transiciones: mosaico de casillas (`tiles`), empuje, barrido, subida, zoom y `screen` (láminas 4 a 9: el marco del
teléfono se queda quieto y solo cambia la pantalla). Al entrar a la parte técnica sale la tarjeta de capítulo.

Atajos: flechas, espacio o clic avanzan; clic derecho o flecha izquierda regresan; F pantalla completa, O vista general,
B pantalla negra, C tarjeta de capítulo, H ayuda; `#n` en la URL salta a la lámina n.
Los teléfonos de las láminas 4 a 9 se pueden tocar (marcar comidas, +250/+500 ml, descargar PDF, simular reconexión)
sin que avance la presentación.
