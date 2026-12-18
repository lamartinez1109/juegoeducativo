/**
 * Generador determinístico de experiencias interactivas variadas para los
 * 460+ desafíos curriculares sin alterar el banco DCP Mendoza:
 *
 * - 'manipulate' : Laboratorio numérico interactivo (sumar/restar fichas, agua o cristales)
 * - 'discover'   : Descubrir 3 tarjetas de pistas/evidencia antes de responder
 * - 'match'      : Conectar parejas concepto-evidencia en 2 columnas
 * - 'order'      : Ordenar tarjetas/pasos en la secuencia correcta (clic a clic)
 * - 'choice'     : Elección guiada clásica (para variar el ritmo)
 */

function hashString(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Extrae el primer número entero de una cadena (ej: "30 litros" -> 30, "$14" -> 14).
 */
export function extractNumericValue(text) {
  const m = String(text || '').match(/-?\d+/);
  if (!m) return null;
  const val = Number(m[0]);
  return Number.isFinite(val) ? val : null;
}

/**
 * Determina si una consigna es ideal para laboratorio manipulable numérico.
 */
export function buildNumericLabSpec(challenge) {
  const opts = Array.isArray(challenge.options) ? challenge.options : [];
  if (opts.length !== 3) return null;

  const correctText = String(opts[challenge.correctIndex] || '');
  const nums = opts.map((o) => extractNumericValue(o));
  if (nums.some((n) => n === null)) return null;

  // Evitar años o números gigantes difíciles de ajustar con slider
  const target = nums[challenge.correctIndex];
  if (target < 0 || target > 200) return null;

  // Asegurar que las 3 opciones tengan números distintos
  if (new Set(nums).size !== 3) return null;

  // Detectar unidad legible
  const unitMatch = correctText
    .replace(/-?\d+/, '')
    .trim()
    .replace(/^de\s+/i, '');
  const unit = unitMatch || 'unidades';

  const minVal = Math.max(0, Math.min(...nums) - (target >= 20 ? 10 : 2));
  const maxVal = Math.max(...nums) + (target >= 20 ? 10 : 3);
  const step = target >= 40 && nums.every((n) => n % 5 === 0) ? 5 : 1;

  // Valor inicial distinto del correcto para que el estudiante manipule activamente
  let initial = minVal;
  if (initial === target) initial = Math.min(maxVal, target + step);

  const tokens =
    /litro|agua|gota/i.test(unit)
      ? { glyph: '💧', label: 'litros' }
      : /cristal|gema|estrella/i.test(unit)
      ? { glyph: '💎', label: 'cristales' }
      : /moneda|\$|peso/i.test(correctText)
      ? { glyph: '🪙', label: 'pesos' }
      : /semilla|brote|árbol|alamo|álamo/i.test(unit)
      ? { glyph: '🌱', label: 'semillas' }
      : /panel|sol/i.test(unit)
      ? { glyph: '☀️', label: 'paneles' }
      : { glyph: '🔷', label: unit };

  return {
    target,
    minVal,
    maxVal,
    step,
    initial,
    unit,
    glyph: tokens.glyph,
    choices: opts,
  };
}

/**
 * Determina el modo interactivo de un desafío de manera variada y reproducible.
 */
export function resolveInteractionMode(challenge) {
  const numSpec = buildNumericLabSpec(challenge);
  const seed = hashString(challenge.id);
  const area = String(challenge.area || '');

  // Matemática con números pequeños/medianos -> fuerte peso a manipulación y descubrimiento
  if (numSpec) {
    const r = seed % 5;
    if (r === 0 || r === 1) return 'manipulate';
    if (r === 2) return 'discover';
    if (r === 3) return 'order';
    return 'choice';
  }

  // Áreas narrativas / científicas / artísticas / lenguas
  if (/Lengua|Ingl|Extranjera/i.test(area)) {
    const r = seed % 4;
    if (r === 0) return 'order';
    if (r === 1) return 'match';
    if (r === 2) return 'discover';
    return 'choice';
  }

  if (/Ambiente|Cultura|Tecnolog/i.test(area)) {
    const r = seed % 4;
    if (r === 0) return 'match';
    if (r === 1) return 'discover';
    if (r === 2) return 'order';
    return 'choice';
  }

  const pool = ['discover', 'match', 'order', 'choice'];
  return pool[seed % pool.length];
}

export const MODE_META = {
  manipulate: {
    label: 'Laboratorio interactivo',
    instruction: 'Manipulá el medidor o los botones para armar la respuesta exacta y comprobá.',
  },
  discover: {
    label: 'Descubrimiento guiado',
    instruction: 'Tocá las tarjetas para revelar pistas del entorno antes de elegir tu respuesta.',
  },
  match: {
    label: 'Conectar parejas',
    instruction: 'Tocá un elemento de la izquierda y luego su pareja correspondiente a la derecha.',
  },
  order: {
    label: 'Ordenar y construir',
    instruction: 'Descartá primero las opciones que no coinciden o colocá la mejor respuesta en la cima.',
  },
  choice: {
    label: 'Decisión del Guardián',
    instruction: 'Analizá la consigna y elegí la opción correcta.',
  },
};

/**
 * Construye 3 tarjetas de descubrimiento usando información real de la consigna.
 */
export function buildDiscoveryCards(challenge) {
  const islandLabels = {
    oasis_esmeralda: 'Oasis Esmeralda (acequias y arboledas)',
    diques_flotantes: 'Diques Flotantes (compuertas y energía solar)',
    desierto_secano: 'Desierto del Secano (jarilla y cultura Huarpe)',
    cordillera_cristal: 'Cordillera de Cristal (nieves y glaciares)',
  };

  const visualText = challenge.visualCue
    ? `${challenge.visualCue.items.join('  ')}${challenge.visualCue.caption ? ` — ${challenge.visualCue.caption}` : ''}`
    : challenge.subArea || challenge.area;

  return [
    {
      id: 'c1',
      title: 'Lugar en Mendoza',
      text: islandLabels[challenge.island] || 'Archipiélago de Mendoza',
    },
    {
      id: 'c2',
      title: 'Observá el dato clave',
      text: visualText,
    },
    {
      id: 'c3',
      title: 'Enfoque del desafío',
      text: `Capacidad: ${challenge.capacity} · Eje: ${challenge.axis}`,
    },
  ];
}

/**
 * Construye 3 parejas claras para el modo "Conectar parejas".
 * Una pareja siempre evalúa directamente la respuesta de la consigna.
 */
export function buildMatchPairs(challenge) {
  const seed = hashString(challenge.id);

  // Parejas personalizadas creadas desde el Panel Docente
  if (Array.isArray(challenge.matchPairs) && challenge.matchPairs.length >= 2) {
    const cleanPairs = challenge.matchPairs
      .filter((p) => p && String(p.left || '').trim() && String(p.right || '').trim())
      .map((p, idx) => ({
        id: `p_custom_${idx}`,
        left: String(p.left).trim(),
        right: String(p.right).trim(),
        isChallengeAnswer: idx === 0,
      }));
    if (cleanPairs.length >= 2) {
      const rightItems = cleanPairs.map((p, idx) => ({
        id: `r_custom_${idx}`,
        pairId: p.id,
        text: p.right,
        label: p.right,
        isWrong: false,
      }));
      rightItems.sort((a, b) => hashString(a.text + seed) - hashString(b.text + seed));
      return { pairs: cleanPairs, rightItems };
    }
  }

  const correctOpt = String(challenge.options?.[challenge.correctIndex] || '');
  const islandNames = {
    oasis_esmeralda: 'Oasis Esmeralda',
    diques_flotantes: 'Diques Flotantes',
    desierto_secano: 'Desierto del Secano',
    cordillera_cristal: 'Cordillera de Cristal',
  };

  const pairs = [
    {
      id: 'p_main',
      left: 'Respuesta del desafío',
      right: correctOpt,
      isChallengeAnswer: true,
    },
    {
      id: 'p_axis',
      left: 'Eje transversal trabajado',
      right: String(challenge.axis || 'Cultura del Agua'),
      isChallengeAnswer: false,
    },
    {
      id: 'p_island',
      left: 'Isla donde sucede',
      right: islandNames[challenge.island] || 'Oasis Esmeralda',
      isChallengeAnswer: false,
    },
  ];

  // Agregar distractores para la columna derecha (sin duplicar textos)
  const wrongOpts = (challenge.options || [])
    .filter((_, idx) => idx !== challenge.correctIndex)
    .slice(0, 1);

  const rightItems = [
    { id: 'r_main', pairId: 'p_main', text: correctOpt, label: correctOpt, isWrong: false },
    { id: 'r_axis', pairId: 'p_axis', text: pairs[1].right, label: pairs[1].right, isWrong: false },
    { id: 'r_island', pairId: 'p_island', text: pairs[2].right, label: pairs[2].right, isWrong: false },
    ...wrongOpts.map((w, i) => ({
      id: `r_wrong_${i}`,
      pairId: '__wrong__',
      text: String(w),
      label: String(w),
      isWrong: true,
    })),
  ];

  // Orden determinístico mezclado
  rightItems.sort((a, b) => hashString(a.text + seed) - hashString(b.text + seed));

  return { pairs, rightItems };
}

/**
 * Orden determinístico de opciones para el modo "Ordenar y construir"
 * (el estudiante coloca cada tarjeta en los casilleros: 1° Principal correcta, 2°/3° Otras).
 */
export function buildOrderItems(challenge) {
  const seed = hashString(challenge.id);
  const items = (challenge.options || []).map((text, idx) => ({
    origIdx: idx,
    text: String(text),
    label: String(text),
    isCorrect: idx === challenge.correctIndex,
  }));
  items.sort((a, b) => hashString(a.text + ':' + seed) - hashString(b.text + ':' + seed));
  return items;
}
