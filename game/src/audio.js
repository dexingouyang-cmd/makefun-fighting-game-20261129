// Sound, synthesized live with WebAudio: no audio files, no network, just
// oscillators and noise shaped into a punch thud, a block clink, a jump
// whoosh and the KO boom. The first user gesture unlocks the audio context.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, duration, type, gain, slideTo) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(amp);
    amp.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  noise(duration, gain, lowFreq) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowFreq;
    const amp = this.ctx.createGain();
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);
    source.connect(filter);
    filter.connect(amp);
    amp.connect(this.ctx.destination);
    source.start(now);
  }

  punch(power) {
    this.noise(0.12, 0.5, 900);
    this.tone(140, 0.12, 'sine', 0.5, 50);
    if (power >= 14) this.tone(70, 0.2, 'sine', 0.5, 40);
  }

  block() {
    this.tone(1200, 0.06, 'square', 0.12, 900);
    this.noise(0.05, 0.2, 4000);
  }

  jump() {
    this.tone(300, 0.14, 'sine', 0.15, 620);
  }

  ko() {
    this.noise(0.5, 0.7, 500);
    this.tone(90, 0.5, 'sine', 0.6, 30);
    this.tone(440, 0.3, 'triangle', 0.2, 880);
  }

  roundStart() {
    this.tone(523, 0.12, 'square', 0.15);
    setTimeout(() => this.tone(784, 0.2, 'square', 0.15), 120);
  }

  click() {
    this.tone(660, 0.05, 'square', 0.1);
  }
}
