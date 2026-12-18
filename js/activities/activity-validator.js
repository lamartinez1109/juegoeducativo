/**
 * Validadores puros para cada tipo de actividad (independientes de la interfaz visual).
 */

export function validateMultipleChoice(selectedOrigIndex, challenge) {
  const isCorrect = Number(selectedOrigIndex) === Number(challenge.correctIndex);
  return {
    ok: isCorrect,
    reason: isCorrect ? 'exact' : 'mismatch',
  };
}

export function validateVisualLab(currentValue, labSpec) {
  if (!labSpec || typeof labSpec.target !== 'number') {
    return { ok: false, reason: 'invalid_spec' };
  }
  const val = Number(currentValue);
  if (val === labSpec.target) {
    return { ok: true, reason: 'exact' };
  }
  return {
    ok: false,
    reason: val < labSpec.target ? 'too_low' : 'too_high',
    value: val,
    target: labSpec.target,
  };
}

export function validateOrderTop(selectedOrigIndex, challenge) {
  const isCorrect =
    selectedOrigIndex !== null &&
    selectedOrigIndex !== undefined &&
    Number(selectedOrigIndex) === Number(challenge.correctIndex);
  return {
    ok: isCorrect,
    reason: isCorrect ? 'exact' : 'wrong_order',
  };
}

export function validateMatchPair(leftId, rightItem) {
  if (!leftId) return { ok: false, reason: 'no_left_selected' };
  if (!rightItem) return { ok: false, reason: 'invalid_right' };
  const ok = rightItem.pairId === leftId && !rightItem.isWrong;
  return {
    ok,
    reason: ok ? 'pair_ok' : 'pair_mismatch',
  };
}

export function validateCompleteChoice(selectedOrigIndex, challenge) {
  return validateMultipleChoice(selectedOrigIndex, challenge);
}

/**
 * En modo clasificar, cada opción debe ubicarse en su bandeja correcta:
 * - opción correcta → "match" (Sí pertenece a la respuesta)
 * - distractor → "discard" (No corresponde)
 */
export function validateClassification(buckets, challenge) {
  const opts = Array.isArray(challenge.options) ? challenge.options : [];
  if (opts.length === 0) return { ok: false, reason: 'empty' };

  const allPlaced = opts.every((_, idx) => buckets[idx] === 'match' || buckets[idx] === 'discard');
  if (!allPlaced) return { ok: false, reason: 'incomplete' };

  const matchIndices = opts
    .map((_, idx) => (buckets[idx] === 'match' ? idx : -1))
    .filter((idx) => idx >= 0);

  const ok = matchIndices.length === 1 && matchIndices[0] === Number(challenge.correctIndex);
  return {
    ok,
    reason: ok ? 'exact' : 'misclassified',
  };
}
