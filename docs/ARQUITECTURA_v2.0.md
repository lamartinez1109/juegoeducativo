# Arquitectura — Guardianes del Oasis Mágico 2.0

Aplicación educativa 3D desarrollada exclusivamente con **HTML5, CSS3, JavaScript nativo (ES Modules)**, **Three.js** para la escena tridimensional y **Vite** como empaquetador compatible con GitHub Pages (`base: './'`).

## Módulos principales

- `js/profiles/profile-manager.js`: índice multiperfil independiente para Chromebooks compartidas y migración segura desde v1.1.
- `js/activities/activity-types.js`: catálogo de los 6 formatos educativos (`multiple_choice`, `match`, `order`, `complete`, `classify`, `visual_lab`).
- `js/activities/activity-engine.js`: mezcla determinística equilibrada entre A/B/C y preparación de actividades sin acoplar al DOM 3D.
- `js/activities/activity-validator.js`: validadores puros independientes de la vista.
- `js/activities/activity-feedback.js`: mensajes formativos no punitivos y pistas progresivas.
- `js/progression.js`: 5 niveles del Guardián basados en esfuerzo integral y recompensas cosméticas (sin ventajas académicas).
- `js/collectibles/collection-manager.js`: álbum **Mi Colección Mágica** (16 fichas de Mendoza con ilustraciones SVG).
- `js/collectibles/chest-manager.js`: 6 cofres secretos con identificadores únicos para evitar recompensas duplicadas.
- `js/accessibility/audio-reader.js` y `accessibility-settings.js`: lectura en voz alta opcional (Web Speech API), alto contraste y pasos del tutorial interactivo.
- `js/controls/touch-controls.js`: joystick virtual y botones táctiles de acción.
- `js/data/curriculum-bank.js`: las 460 consignas del DCP Mendoza (DGE 2019), ahora con respeto estricto de `areaHint` por portal y mapeo entre ciclos.
- `js/world-models.js` y `js/world-3d.js`: 4 islas flotantes, fuentes y árboles reactivos, faroles, faros santuario, **Corazón del Oasis**, **6 cofres secretos**, cosméticos en vivo, flecha guía y Gran Corona celeste.
- `js/teacher-panel.js`: seguimiento docente con PIN SHA-256 (`educar`), oportunidades de acompañamiento, evolución por sesiones, formatos de actividad, CRUD del banco y sincronización Google Sheets.

## Dependencias

Únicamente `three` (escena 3D) y `vite` (desarrollo y compilación estática).
