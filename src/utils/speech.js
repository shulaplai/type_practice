const CANTONESE_LANG_RE = /^zh-?(hk|mo)$/i; // zh-HK / zh-MO
const CANTONESE_NAME_RE = /(cantonese|yue|粵|廣東話)/i;

/**
 * Resolve the voice list, handling the async `voiceschanged` race in Chrome
 * (getVoices() can return [] on first call). Resolves immediately when voices
 * are already loaded (Safari/Edge).
 */
export function loadVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return Promise.resolve([]);
  }
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  if (voices.length) return Promise.resolve(voices);

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      synth.removeEventListener('voiceschanged', finish);
      resolve(synth.getVoices());
    };
    synth.addEventListener('voiceschanged', finish);
    setTimeout(finish, 1000); // safety net if the event never fires
  });
}

/**
 * Best-effort Cantonese voice. Returns null when none is available —
 * callers can then fall back to the browser default.
 */
export function getCantoneseVoice(voices = []) {
  return (
    voices.find((v) => CANTONESE_LANG_RE.test(v.lang)) ||
    voices.find((v) => CANTONESE_NAME_RE.test(v.name + ' ' + v.lang)) ||
    null
  );
}

/**
 * Speak text via speechSynthesis. Cancels any in-flight utterance first so
 * lines never overlap. Returns false when unsupported.
 */
export function speak(text, { rate = 0.9, voice = null, onEnd = null } = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  if (voice) {
    utter.voice = voice;
    utter.lang = voice.lang;
  }
  utter.rate = rate;
  utter.pitch = 1;
  if (typeof onEnd === 'function') {
    utter.onend = () => onEnd();
    utter.onerror = () => onEnd();
  }
  synth.speak(utter);
  return true;
}

/** Stop any ongoing speech. */
export function stop() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
