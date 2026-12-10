# Programación de n trabajos en una máquina (Actividad 5, UCC)

Problema 8 de Jacobs y Chase (2019, p. 615), Administración de Operaciones. React 19 + Vite, sobre la plantilla oficial de la UCC.

- Cálculos: `src/data.js` (todas las tablas, gráficos y resultados salen de ahí; no hay números escritos a mano en las tablas).
- Diapositivas: `src/slides.jsx`. Orden: `SLIDES` en `src/App.jsx`.
- Portada, imágenes de IA, referencias y declaración de IA: `src/config.jsx`.
  Para poner las imágenes, cópialas a `src/assets/` e impórtalas en `IMAGENES`.
- Fórmulas: MathML con la fuente STIX Two Math incrustada (`src/assets/fonts`, licencia OFL), para que se vean como del editor de ecuaciones.
- Guion de narración repartido por integrante: `GUION.md`.

Desarrollo: `npm install` y `npm run dev`.

Publicar en el hub: `npm run build` y copiar `dist/index.html` a `presentations/programacion-una-maquina/index.html`.

PDF para importar a Canva (16:9, 1440 × 810 pt): abrir el build con `?print` e imprimir a PDF, o en terminal:

```sh
google-chrome-stable --headless=new --no-pdf-header-footer --virtual-time-budget=5000 \
  --print-to-pdf=programacion-una-maquina.pdf "file://$PWD/dist/index.html?print"
```

Atajos: flechas, espacio o clic avanzan; clic derecho o flecha izquierda regresan; F pantalla completa; O vista general; `#n` en la URL salta a la diapositiva n.
