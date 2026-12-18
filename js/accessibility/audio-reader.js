/**
 * Lector en voz alta opcional (Web Speech API) para mejorar la accesibilidad
 * de consignas e instrucciones en niños de 6 a 12 años.
 */

export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking() {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore synthesis cancel errors
  }
}

export function speakText(text, opts = {}) {
  if (!isSpeechSupported()) return false;
  const clean = String(text || '').trim();
  if (!clean) return false;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = opts.lang || 'es-AR';
    utter.rate = opts.rate ?? 0.96;
    utter.pitch = opts.pitch ?? 1.0;

    const voices = window.speechSynthesis.getVoices?.() || [];
    const esVoice =
      voices.find((v) => /es[-_]AR/i.test(v.lang)) ||
      voices.find((v) => /^es/i.test(v.lang));
    if (esVoice) utter.voice = esVoice;

    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}
