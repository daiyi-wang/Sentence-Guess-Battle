export class SpeechInput {
  constructor({ language = 'en-US', onStatus = () => {} } = {}) {
    this.language = language; this.onStatus = onStatus; this.active = null;
    this.Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  }
  get supported() { return Boolean(this.Recognition); }
  setLanguage(language) { this.language = language; }
  listen() {
    if (!this.supported) return Promise.reject(new Error('unsupported'));
    if (this.active) return Promise.reject(new Error('busy'));
    return new Promise((resolve, reject) => {
      const recognition = new this.Recognition(); this.active = recognition; recognition.lang = this.language;
      recognition.interimResults = false; recognition.maxAlternatives = 1; recognition.continuous = false;
      recognition.onstart = () => this.onStatus('listening');
      recognition.onresult = event => resolve(event.results[0][0].transcript.trim());
      recognition.onerror = event => reject(new Error(event.error || 'speech-error'));
      recognition.onend = () => { this.active = null; this.onStatus('idle'); };
      recognition.start();
    });
  }
  stop() { this.active?.abort(); this.active = null; }
}
