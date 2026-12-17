# Guardianes del Oasis Mágico (Fantasía Mendocina)

Prototipo jugable de videojuego web educativo y **Panel Docente** alineado al **Diseño Curricular para la Educación Primaria de Mendoza (DCP - DGE 2019)**, optimizado para Chromebooks escolares (Canvas 2D isométrico a 60 FPS, sin sombras pesadas en tiempo real y sin necesidad de clic derecho).

## Cobertura Curricular

- **Etapa 1 completa (1° Ciclo — 1° Grado, Unidad Pedagógica Tramo 1):** Desafíos contextualizados en todas las áreas curriculares:
  - Matemática
  - Lengua
  - Ambiente, Cultura y Tecnología
  - Educación Artística (Artes Visuales, Música, Teatro, Danza)
  - Educación Física
  - Lengua Extranjera (Nivel 1)
- **Escalabilidad funcional (3 Ciclos y 7 Grados):** Selector activo para 1° a 7° Grado con banco de desafíos propios por grado, articulando *Cultura del Cuidado* (Cultura del Agua, Energías Renovables, Educación Vial, Alimentación Saludable, Ciudadanía Digital) y *Yo Amo Mendoza*.

## Controles para Chromebook

- **Jugador 1:** `WASD` (o Flechas en modo individual) para moverse, `Espacio` para saltar, `E` para interactuar / abrir la Varita Alquímica, `R` para rescate mágico instantáneo.
- **Jugador 2 (Cooperativo Local — Drop-in/Drop-out):** Presionar `Enter` para sumarse o salir. `Flechas` para moverse, `M` para saltar, `K` para interactuar / activar aura cooperativa.
- **Mouse / Trackpad:** Clic izquierdo en botones grandes para elegir Ciclo, Grado, combinaciones de la Varita, opciones en desafíos y Panel Docente.

## Despliegue en GitHub Pages y Google Sheets

1. **Publicación automática en GitHub Pages (evita página en blanco):**
   - El repositorio incluye `base: './'` para rutas relativas y el workflow `.github/workflows/deploy-pages.yml`.
   - En tu repositorio de GitHub andá a **Settings → Pages → Build and deployment → Source** y elegí **GitHub Actions** (no "Deploy from a branch", porque GitHub necesita compilar TypeScript/React con `npm run build` hacia `dist/`).
   - Al hacer push a `main`, la app quedará publicada automáticamente en `https://tu-usuario.github.io/tu-repositorio/`.
2. **Google Sheets + Apps Script:**
   - Abrí `public/apps-script/Code.gs` (también podés copiarlo directo desde el **Panel Docente** dentro del juego).
   - Creá una planilla en Google Sheets -> *Extensiones* -> *Apps Script*, pegá el código, ejecutá `setupSheets` e implementá como *Aplicación web* (acceso: *Cualquier persona*).
   - Pegá la URL generada en el **Panel Docente** del juego para sincronizar el progreso de los alumnos automáticamente.
