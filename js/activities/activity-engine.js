/**
 * Motor modular de actividades educativas (independiente del motor 3D).
 * - Equilibra la distribución de respuestas correctas entre A, B y C mediante
 *   mezcla determinística por consigna (sin perder la asociación válida).
 * - Asigna de forma variada los 6 tipos pedagógicos 2.0:
 *   multiple_choice, match, order, complete, classify, visual_lab.
 */
import {
  buildDiscoveryCards,
  buildMatchPairs,
  buildNumericLabSpec,
  buildOrderItems,
} from '../challenge-modes.js';
import { getActivityTypeMeta } from './activity-types.js';

function hashString(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Devuelve las opciones mezcladas determinísticamente para que las respuestas
 * correctas queden equilibradas entre A (0), B (1) y C (2) en las 460 consignas.
 */
export function getBalancedOptions(challenge) {
  const opts = Array.isArray(challenge?.options) ? challenge.options : [];
  if (challenge?.type === 'true_false') {
    const tfOpts = opts.length === 2 ? opts : ['Verdadero', 'Falso'];
    return tfOpts.map((text, origIdx) => ({
      text,
      origIdx,
      displayIdx: origIdx,
      isCorrect: origIdx === Number(challenge.correctIndex),
    }));
  }
  if (opts.length <= 1) {
    return opts.map((text, origIdx) => ({ text, origIdx, displayIdx: origIdx }));
  }

  const seed = hashString(challenge.id || challenge.question || '');
  const n = opts.length;
  // Permutaciones de 3 elementos para distribución uniforme exacta
  const perms3 = [
    [0, 1, 2],
    [1, 2, 0],
    [2, 0, 1],
    [0, 2, 1],
    [2, 1, 0],
    [1, 0, 2],
  ];

  let order;
  if (n === 3) {
    order = perms3[seed % perms3.length];
  } else {
    order = opts.map((_, i) => i);
    let s = seed;
    for (let i = n - 1; i > 0; i--) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      const j = s % (i + 1);
      [order[i], order[j]] = [order[j], order[i]];
    }
  }

  return order.map((origIdx, displayIdx) => ({
    text: opts[origIdx],
    origIdx,
    displayIdx,
    isCorrect: origIdx === Number(challenge.correctIndex),
  }));
}

/**
 * Resuelve el tipo de actividad 2.0 respetando `challenge.type` si ya existe,
 * o asignando uno de los 6 formatos interactivos de forma estable.
 */
export function resolveActivityType(challenge) {
  if (!challenge) return 'multiple_choice';
  const explicit = String(challenge.type || '').trim();
  if (
    explicit &&
    ['multiple_choice', 'match', 'order', 'complete', 'classify', 'visual_lab', 'true_false'].includes(explicit)
  ) {
    if (explicit === 'visual_lab' && !buildNumericLabSpec(challenge)) {
      return 'multiple_choice';
    }
    return explicit;
  }

  // 1. Si tiene un valor numérico exacto manipulable en Matemática, usar visual_lab
  if (challenge.area === 'Matemática' && buildNumericLabSpec(challenge)) {
    return 'visual_lab';
  }

  // 2. Si tiene espacio para completar ("___" o "...") usar complete
  const q = String(challenge.question || '');
  if (/_{2,}|\.{3}|¿qué falta|complet[aá]/i.test(q)) {
    return 'complete';
  }

  // 3. Distribución equilibrada entre los demás formatos
  const h = hashString(challenge.id || challenge.title || '');
  const bucket = h % 5;
  if (bucket === 0) return 'match';
  if (bucket === 1) return 'order';
  if (bucket === 2) return 'classify';
  if (bucket === 3) return 'complete';
  return 'multiple_choice';
}

/**
 * Prepara todos los datos de ejecución de una actividad sin acoplarla al DOM.
 */
export function prepareActivitySession(challenge) {
  const activityType = resolveActivityType(challenge);
  const meta = getActivityTypeMeta(activityType);
  const balancedOptions = getBalancedOptions(challenge);

  return {
    activityType,
    meta,
    balancedOptions,
    labSpec: activityType === 'visual_lab' ? buildNumericLabSpec(challenge) : null,
    matchData: activityType === 'match' ? buildMatchPairs(challenge) : null,
    orderItems: activityType === 'order' ? buildOrderItems(challenge) : null,
    discoveryCards: buildDiscoveryCards(challenge),
  };
}

/**
 * Construye una frase con espacio "_____" cuando la consigna es de tipo completar
 * y no traía un hueco explícito.
 */
export function getCompletePrompt(challenge) {
  const q = String(challenge?.question || '').trim();
  if (/_{2,}/.test(q)) return q;
  return `${q}  →  Respuesta: ________`;
}
