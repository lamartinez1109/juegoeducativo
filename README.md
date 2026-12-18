# Guardianes del Oasis Mágico 1.1 (Fantasía Mendocina)

Videojuego educativo 3D y **Panel Docente** alineado al **Diseño Curricular para la Educación Primaria de Mendoza (DCP - DGE 2019)**, optimizado para Chromebooks escolares.

## Arquitectura (sin React)

- **Interfaz y lógica:** HTML5 semántico, CSS3 modular (`css/*.css`) y JavaScript nativo ES Modules (`js/*.js`).
- **Motor 3D:** Three.js utilizado exclusivamente para el archipiélago flotante de 4 islas extensas de Mendoza.
- **Datos y dependencias mínimas:** Las 460 consignas curriculares (1° a 7° grado, 10 por área) residen en `js/data/`. El proyecto conserva únicamente `three` (runtime) y `vite` (desarrollo/build), sin React, TypeScript, Tailwind ni servidor Express.
- Ver detalles completos en `docs/ARQUITECTURA_v1.1.md`.

## Mejoras principales (Versión 1.1)

- **Guardado completo y respaldos:** Recursos, elementos recolectados, chispas, herramientas creadas, portales, islas visitadas, misiones y logros se conservan en `localStorage` con exportación/restauración JSON y manejo seguro si el almacenamiento está bloqueado.
- **Recompensas y registros sin duplicados:** Las chispas por consignas, chispas sueltas, islas, herramientas, misiones y logros se otorgan una sola vez; la sincronización con Google Sheets deduplica por `ID_Registro`.
- **Seguimiento formativo mejorado:** Distinción explícita entre **pistas automáticas** (por error) y **pistas solicitadas** (por el estudiante).
- **Misiones y logros:** Objetivos principales y secundarios visibles en el HUD y en una ventana dedicada.
- **Panel Docente:** Acceso protegido con clave docente (hash SHA-256) y bloqueo automático al volver al juego, seguimiento con KPIs, 6 Capacidades Fundamentales, cobertura por áreas, CRUD completo del banco de consignas (agregar, modificar, eliminar, importar/exportar JSON) y aviso de seguridad para sitios estáticos.

## Controles para Chromebook

- **Jugador 1:** `WASD` (o Flechas en modo individual), `Espacio` para saltar, `E` para interactuar / Varita Alquímica, `R` para rescate mágico.
- **Jugador 2 (Cooperativo Local):** `Enter` para sumarse/salir, `Flechas` para moverse, `M` para saltar, `K` para aura/portal.
- **Mouse / Trackpad:** Clic izquierdo en el terreno 3D o directo sobre un Portal.

## Despliegue en GitHub Pages y Google Sheets

1. En tu repositorio de GitHub: **Settings → Pages → Build and deployment → Source → GitHub Actions**. El workflow `.github/workflows/deploy-pages.yml` instala dependencias y publica `dist/` con rutas relativas (`base: './'`).
2. Para Google Sheets, copiá `public/apps-script/Code.gs` en **Extensiones → Apps Script**, ejecutá `setupSheets` e implementá como *Aplicación web*.
