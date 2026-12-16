// Sapna Studio — thin, defensive wrapper around the browser Web Speech API.
// Voice typing is optional: if the browser has no SpeechRecognition the mic UI stays hidden.

export const VOICE_LANGS = {
  en: { code: 'en-IN', label: 'English' },
  hi: { code: 'hi-IN', label: 'Hindi' },
  kn: { code: 'kn-IN', label: 'Kannada' }
};

export function getSpeechRecognition() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export function isSpeechSupported() {
  return Boolean(getSpeechRecognition());
}

export function speechLangFor(language) {
  return (VOICE_LANGS[language] || VOICE_LANGS.en).code;
}

const ERROR_MESSAGES = {
  'not-allowed': 'Microphone access is blocked. Allow microphone access for this site, then try again.',
  'service-not-allowed': 'Voice typing is not allowed in this browser.',
  'no-speech': 'No speech was heard. Tap Speak and try again.',
  'audio-capture': 'No microphone was found on this device.',
  network: 'Voice typing needs a connection for your browser’s speech service.',
  'language-not-supported': 'This voice language is not available in your browser.'
};

/**
 * Create a small stateful controller around SpeechRecognition.
 * Callbacks: onTranscript(text), onStatus('listening'|'stopped'), onError(message).
 */
export function createSpeechController({ getLanguage, onTranscript, onStatus, onError }) {
  let recognition = null;
  let listening = false;

  function cleanup() {
    listening = false;
    recognition = null;
    if (typeof onStatus === 'function') onStatus('stopped');
  }

  function start() {
    const Recognition = getSpeechRecognition();
    if (!Recognition) {
      if (typeof onError === 'function') onError('Voice input is not supported in this browser.');
      return false;
    }
    if (listening) return true;
    try {
      const rec = new Recognition();
      rec.lang = speechLangFor(typeof getLanguage === 'function' ? getLanguage() : 'en');
      rec.continuous = true;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        let spoken = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          if (result && result.isFinal && result[0] && typeof result[0].transcript === 'string') {
            spoken += result[0].transcript;
          }
        }
        spoken = spoken.trim();
        if (spoken && typeof onTranscript === 'function') onTranscript(spoken);
      };
      rec.onerror = (event) => {
        const code = event && event.error ? event.error : 'unknown';
        if (code === 'aborted') return;
        if (typeof onError === 'function') onError(ERROR_MESSAGES[code] || 'Voice input stopped unexpectedly.');
      };
      rec.onend = () => {
        if (recognition === rec) cleanup();
      };
      recognition = rec;
      rec.start();
      listening = true;
      if (typeof onStatus === 'function') onStatus('listening');
      return true;
    } catch {
      cleanup();
      if (typeof onError === 'function') onError('Voice input could not start.');
      return false;
    }
  }

  function stop() {
    if (recognition) {
      try { recognition.stop(); } catch { /* already stopped */ }
    }
  }

  function abort() {
    if (recognition) {
      try { recognition.abort(); } catch { /* already stopped */ }
    }
    cleanup();
  }

  return {
    start,
    stop,
    abort,
    isListening: () => listening,
    isSupported: () => isSpeechSupported()
  };
}
