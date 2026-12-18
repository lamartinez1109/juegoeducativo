/**
 * Configuración de accesibilidad educativa y pasos del tutorial interactivo.
 */

export function shouldShowTouchControls(touchMode = 'auto') {
  if (touchMode === 'on') return true;
  if (touchMode === 'off') return false;
  if (typeof window === 'undefined') return false;
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia?.('(pointer: coarse)')?.matches
  );
}

export function applyAccessibilityBodyClasses(settings = {}) {
  if (typeof document === 'undefined') return;
  document.body.classList.toggle('high-contrast-mode', Boolean(settings.highContrast));
}

export const TUTORIAL_STEPS = [
  {
    id: 'welcome',
    title: '¡Bienvenido/a, Guardián!',
    text: 'El Corazón del Oasis perdió parte de su luz. Vamos a recuperarlo paso a paso.',
    actionLabel: 'Comenzar',
    kind: 'manual',
  },
  {
    id: 'walk',
    title: 'Paso 1 · Caminar',
    text: 'Usá WASD, Flechas, clic en el suelo o el joystick táctil para dar unos pasos.',
    kind: 'move',
  },
  {
    id: 'jump',
    title: 'Paso 2 · Saltar',
    text: 'Presioná Espacio o el botón Saltar para dar un brinco sobre el pasto del Oasis.',
    kind: 'jump',
  },
  {
    id: 'collect',
    title: 'Paso 3 · Recolectar',
    text: 'Acercate a una chispa dorada o a un elemento brillante (Agua, Cristal, Roca o Semilla).',
    kind: 'collect',
  },
  {
    id: 'npc_or_portal',
    title: 'Paso 4 · Hablar o activar un portal',
    text: 'Acercate a Don Mateo o a un portal luminoso y pulsá E (o hacé clic sobre el portal).',
    kind: 'portal_or_npc',
  },
  {
    id: 'wand',
    title: 'Paso 5 · Varita Alquímica',
    text: 'Abrí la Varita Alquímica [E] para combinar elementos y desbloquear puentes hacia nuevas islas.',
    kind: 'wand',
  },
];
