/**
 * Retroalimentación pedagógica positiva para Guardianes del Oasis Mágico 2.0.
 * Evita mensajes punitivos ("Incorrecto", "Perdiste", "Fallaste") y acompaña
 * el error como una ventana para aprender.
 */

const ENCOURAGING_PREFIXES = [
  '¡Buen intento!',
  'Probemos otra estrategia.',
  '¡Cada intento nos acerca a descubrirlo!',
  'Muy bien por seguir intentando.',
];

export function getEncouragingRetryMessage(attemptNumber = 1, hintDetail = '') {
  const idx = Math.max(0, (Number(attemptNumber) - 1) % ENCOURAGING_PREFIXES.length);
  const prefix = ENCOURAGING_PREFIXES[idx];
  return hintDetail ? `${prefix} ${hintDetail}` : prefix;
}

export function getDirectionHint(validationResult) {
  if (!validationResult) return '';
  if (validationResult.reason === 'too_low') {
    return `Probá subir un poco: ${validationResult.value} todavía es menor que el valor buscado.`;
  }
  if (validationResult.reason === 'too_high') {
    return `Probá bajar un poco: ${validationResult.value} se pasó del valor buscado.`;
  }
  if (validationResult.reason === 'incomplete') {
    return 'Ubicá todas las fichas en una de las dos cajas antes de comprobar.';
  }
  if (validationResult.reason === 'misclassified') {
    return 'Revisá qué única ficha responde realmente a la pregunta y pasá las otras a “Descartar”.';
  }
  if (validationResult.reason === 'no_left_selected') {
    return 'Primero tocá una tarjeta de la columna izquierda.';
  }
  if (validationResult.reason === 'pair_mismatch') {
    return 'Esa conexión todavía no encaja. Revisá la consigna y volvé a unir.';
  }
  if (validationResult.reason === 'wrong_order') {
    return 'Observá la secuencia con atención y elegí otra ficha para el Puesto 1.';
  }
  return '';
}

export function getSuccessHeadline(isFirstTime, sparksEarned) {
  if (isFirstTime && sparksEarned > 0) {
    return `¡Excelente logro! Ganaste +${sparksEarned} Chispas de Saber`;
  }
  return '¡Muy bien! Repaso completado con éxito';
}
