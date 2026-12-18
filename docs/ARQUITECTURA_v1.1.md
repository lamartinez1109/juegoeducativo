# Guardianes del Oasis Mágico 1.1 · Arquitectura sin React

Esta versión aplica el **Plan de Intervención (Versión Revisada)** migrando toda la interfaz y la lógica del juego a **HTML5, CSS3 y JavaScript nativo (ES Modules)**, conservando **Three.js** exclusivamente para el motor 3D de las 4 islas flotantes de Mendoza.

## Estructura de carpetas

- `index.html`: Documento principal con contenedores semánticos de pantalla (`#screen-menu`, `#screen-game`, `#screen-teacher`, `#modal-root`, `#banner-root`).
- `css/`
  - `base.css`: Variables de color, tipografía, botones accesibles (`>= 44px`), modales y barras de progreso.
  - `menu.css`: Menú principal, tarjeta de partida guardada, selector de ciclo/grado y controles.
  - `game-hud.css`: HUD superior compacto, minimapa SVG con pin de sitio, tarjeta de misión activa y dock inferior.
  - `challenges.css`: Ventanas de desafío curricular, pista progresiva, Varita Alquímica, mazos por área y misiones/logros.
  - `teacher-panel.css`: Panel Docente con 3 pestañas, reportes, editor de consignas y aviso de seguridad.
- `js/`
  - `main.js`: Punto de entrada, navegación entre pantallas, minimapa y coordinación de eventos.
  - `game-state.js`: Estado centralizado y prevención de recompensas duplicadas (`awardedRewardKeys`).
  - `game-save.js`: Persistencia completa en `localStorage` (`guardianes_oasis_save_v2`) con manejo seguro y respaldo JSON exportable/importable.
  - `quests.js`: Misiones principales/secundarias y logros con recompensas únicas.
  - `challenges.js`: Ventanas interactivas diferenciando **pistas automáticas** (por error) y **pistas solicitadas** (botón de ayuda).
  - `sheets-sync.js`: Sincronización idempotente con Google Sheets (`ID_Registro`), exportación CSV y persistencia del banco editable.
  - `teacher-panel.js`: Seguimiento por alumno, 6 Capacidades Fundamentales, CRUD completo de consignas y sección de seguridad.
  - `world-config.js`, `world-textures.js`, `world-models.js`, `world-3d.js`: Mundo 3D en Three.js puro.
  - `sound-fx.js`: Efectos de sonido Web Audio API livianos.
  - `data/curriculum-bank.js` y `curriculum-cycle-1/2/3.js`: Las 460 consignas del DCP Mendoza (1° a 7° grado, 10 por área).
- `src/`: Copia de respaldo de la versión anterior (React + TypeScript) para referencia o vuelta atrás.

## Publicación en GitHub Pages

1. El archivo `.github/workflows/deploy-pages.yml` instala dependencias con `--legacy-peer-deps` y compila hacia `dist/` usando `base: './'`.
2. En GitHub: **Settings → Pages → Build and deployment → Source → GitHub Actions**.

## Seguridad y datos escolares

Al ser un sitio estático, no se almacenan claves secretas ni se confía en un PIN en frontend. Para pruebas escolares usá nombres de pila o iniciales y revisá los permisos del endpoint de Google Apps Script (`public/apps-script/Code.gs`) antes de utilizar datos reales.
