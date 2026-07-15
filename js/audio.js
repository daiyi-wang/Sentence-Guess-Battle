export class GameAudio {
  constructor(muted = false) { this.muted = muted; this.context = null; }
  setMuted(value) { this.muted = value; }
  play(kind = 'neutral') {
    if (this.muted) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.context ||= new AudioContext();
    const tones = { success: [523, 659, 784], hit: [440, 660], warning: [220, 175], listen: [600] };
    const notes = tones[kind] || [330]; const now = this.context.currentTime;
    notes.forEach((frequency, i) => {
      const oscillator = this.context.createOscillator(); const gain = this.context.createGain();
      oscillator.frequency.value = frequency; oscillator.type = 'sine'; gain.gain.setValueAtTime(0.0001, now + i * .09);
      gain.gain.exponentialRampToValueAtTime(.09, now + i * .09 + .015); gain.gain.exponentialRampToValueAtTime(.0001, now + i * .09 + .12);
      oscillator.connect(gain).connect(this.context.destination); oscillator.start(now + i * .09); oscillator.stop(now + i * .09 + .13);
    });
  }
}
