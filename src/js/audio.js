/**
 * GRAND LEISURE 2000™ - Web Audio Procedural Synthesizer
 * Generates tactile mechanical clicks, CRT flyback hum, 80s synthwave arpeggio,
 * and degauss thuds using pure Web Audio API.
 */

class RetroAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isMuted = false;
    this.volume = 0.7;
    this.humOsc = null;
    this.humGain = null;
    this.musicPlaying = false;
    this.arpInterval = null;
    this.arpStep = 0;
    this.filterFreq = 2200;
  }

  init() {
    if (this.ctx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioContext();
    
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    // Setup subtle 15.75 kHz flyback transformer CRT hum & 60Hz mains hum
    this.startCrtHum();
  }

  ensureContext() {
    if (!this.ctx) {
      this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  setTone(val) {
    this.filterFreq = 400 + val * 4000;
  }

  // --- SOUND EFFECTS ---

  // CRT Power-On Relay Click & High Frequency Flyback Charging Whine
  playPowerUpRelay() {
    if (!this.ctx || this.ctx.state === 'suspended') return;
    try {
      const t = this.ctx.currentTime;
      // 1. Mechanical Relay switch click
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(140, t);
      osc.frequency.exponentialRampToValueAtTime(30, t + 0.04);
      gain.gain.setValueAtTime(0.14 * this.volume, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.045);

      // 2. High-pitch CRT flyback cathode charge whine (15.75 kHz tone charging up)
      const flyOsc = this.ctx.createOscillator();
      const flyGain = this.ctx.createGain();
      flyOsc.type = 'sine';
      flyOsc.frequency.setValueAtTime(2200, t + 0.08);
      flyOsc.frequency.exponentialRampToValueAtTime(14500, t + 0.42);
      flyGain.gain.setValueAtTime(0.001, t);
      flyGain.gain.linearRampToValueAtTime(0.022 * this.volume, t + 0.22);
      flyGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
      flyOsc.connect(flyGain);
      flyGain.connect(this.masterGain);
      flyOsc.start(t + 0.08);
      flyOsc.stop(t + 0.7);
    } catch (e) {}
  }

  // Tactile Mechanical Keyboard Click (Cherry MX / ALPS style)
  playKeyClick(isModifier = false) {
    this.ensureContext();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const clickFreq = isModifier ? 1400 + Math.random() * 200 : 950 + Math.random() * 150;

    // 1. High frequency switch contact "tick"
    const tickOsc = this.ctx.createOscillator();
    const tickGain = this.ctx.createGain();
    tickOsc.type = 'triangle';
    tickOsc.frequency.setValueAtTime(clickFreq * 2.2, t);
    tickOsc.frequency.exponentialRampToValueAtTime(100, t + 0.015);

    tickGain.gain.setValueAtTime(0.35, t);
    tickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.02);

    tickOsc.connect(tickGain);
    tickGain.connect(this.masterGain);
    tickOsc.start(t);
    tickOsc.stop(t + 0.025);

    // 2. Plastic housing resonance clack (bandpassed noise)
    const bufferSize = this.ctx.sampleRate * 0.03;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(clickFreq, t);
    filter.Q.setValueAtTime(4.0, t);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.4, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.03);

    whiteNoise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.masterGain);

    whiteNoise.start(t);
    whiteNoise.stop(t + 0.035);

    // 3. Subtle low mechanical spring 'thump'
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(160, t);
    subOsc.frequency.exponentialRampToValueAtTime(40, t + 0.03);

    subGain.gain.setValueAtTime(0.25, t);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.035);

    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subOsc.start(t);
    subOsc.stop(t + 0.04);
  }

  // Key Release Clack
  playKeyRelease() {
    this.ensureContext();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1100 + Math.random() * 200, t);
    osc.frequency.exponentialRampToValueAtTime(300, t + 0.018);

    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.02);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.025);
  }

  // Rotary Knob Detent Click
  playKnobClick() {
    this.ensureContext();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2400, t);
    osc.frequency.exponentialRampToValueAtTime(600, t + 0.01);

    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.015);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.02);
  }

  // Authentic CRT Degauss Coil Discharge Thud & Magnetic Hum
  playDegaussThud() {
    this.ensureContext();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;

    // 1. Heavy electromagnetic transient "THUMP"
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(90, t);
    sub.frequency.exponentialRampToValueAtTime(18, t + 0.35);

    subGain.gain.setValueAtTime(0.45 * this.volume, t);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

    sub.connect(subGain);
    subGain.connect(this.masterGain);
    sub.start(t);
    sub.stop(t + 0.45);

    // 2. 60Hz Degauss coil vibrational resonance
    const hum = this.ctx.createOscillator();
    const humGain = this.ctx.createGain();
    hum.type = 'triangle';
    hum.frequency.setValueAtTime(120, t);
    hum.frequency.linearRampToValueAtTime(60, t + 0.5);

    humGain.gain.setValueAtTime(0.25 * this.volume, t);
    humGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);

    hum.connect(humGain);
    humGain.connect(this.masterGain);
    hum.start(t);
    hum.stop(t + 0.65);
  }

  // Shuffle Glitch Arpeggio Sound
  playShuffleGlitch() {
    this.ensureContext();
    if (!this.ctx) return;
    const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.51, 1760];
    const t = this.ctx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq * (1 + (Math.random() * 0.1 - 0.05)), t + idx * 0.028);

      gain.gain.setValueAtTime(0, t + idx * 0.028);
      gain.gain.linearRampToValueAtTime(0.15, t + idx * 0.028 + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.028 + 0.05);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t + idx * 0.028);
      osc.stop(t + idx * 0.028 + 0.06);
    });
  }

  playPowerToggle(isOn) {
    if (isOn) {
      this.playPowerOn();
    } else {
      this.playPowerOff();
    }
  }

  // CRT Degauss Coil & Power Sound
  playPowerOn() {
    this.ensureContext();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;

    // Heavy degauss "THUMP"
    const thudOsc = this.ctx.createOscillator();
    const thudGain = this.ctx.createGain();
    thudOsc.type = 'sine';
    thudOsc.frequency.setValueAtTime(120, t);
    thudOsc.frequency.exponentialRampToValueAtTime(30, t + 0.25);

    thudGain.gain.setValueAtTime(0.6, t);
    thudGain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

    thudOsc.connect(thudGain);
    thudGain.connect(this.masterGain);
    thudOsc.start(t);
    thudOsc.stop(t + 0.35);

    // Cathode charge whine
    const whineOsc = this.ctx.createOscillator();
    const whineGain = this.ctx.createGain();
    whineOsc.type = 'sine';
    whineOsc.frequency.setValueAtTime(800, t + 0.05);
    whineOsc.frequency.exponentialRampToValueAtTime(12000, t + 0.45);

    whineGain.gain.setValueAtTime(0.001, t + 0.05);
    whineGain.gain.linearRampToValueAtTime(0.15, t + 0.25);
    whineGain.gain.exponentialRampToValueAtTime(0.01, t + 0.5);

    whineOsc.connect(whineGain);
    whineGain.connect(this.masterGain);
    whineOsc.start(t + 0.05);
    whineOsc.stop(t + 0.55);

    if (this.humGain) {
      this.humGain.gain.setTargetAtTime(0.025, t + 0.4, 0.1);
    }
  }

  playPowerOff() {
    this.ensureContext();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;

    const blipOsc = this.ctx.createOscillator();
    const blipGain = this.ctx.createGain();
    blipOsc.type = 'sine';
    blipOsc.frequency.setValueAtTime(6000, t);
    blipOsc.frequency.exponentialRampToValueAtTime(60, t + 0.18);

    blipGain.gain.setValueAtTime(0.3, t);
    blipGain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

    blipOsc.connect(blipGain);
    blipGain.connect(this.masterGain);
    blipOsc.start(t);
    blipOsc.stop(t + 0.25);

    if (this.humGain) {
      this.humGain.gain.setTargetAtTime(0.0001, t, 0.05);
    }
  }

  // Terminal telemetry beep
  playTerminalBeep(high = false) {
    this.ensureContext();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(high ? 1760 : 880, t);

    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  // CRT background transformer hum
  startCrtHum() {
    if (!this.ctx || this.humOsc) return;
    const t = this.ctx.currentTime;

    this.humOsc = this.ctx.createOscillator();
    this.humOsc.type = 'triangle';
    this.humOsc.frequency.setValueAtTime(120, t);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(250, t);

    this.humGain = this.ctx.createGain();
    this.humGain.gain.setValueAtTime(0.02, t);

    this.humOsc.connect(filter);
    filter.connect(this.humGain);
    this.humGain.connect(this.masterGain);

    this.humOsc.start(t);
  }

  // Retro 80s Synthwave Background Music Arpeggiator (Toggle on Speaker Grille)
  toggleMusic() {
    this.ensureContext();
    if (this.musicPlaying) {
      this.stopMusic();
      return false;
    } else {
      this.startMusic();
      return true;
    }
  }

  startMusic() {
    this.musicPlaying = true;
    const baseFreqs = [
      [220, 261.63, 329.63, 440, 523.25, 659.25, 523.25, 440],
      [174.61, 220, 261.63, 349.23, 440, 523.25, 440, 349.23],
      [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 659.25, 523.25],
      [196.00, 246.94, 293.66, 392.00, 493.88, 587.33, 493.88, 392.00]
    ];

    let bar = 0;
    let step = 0;

    this.arpInterval = setInterval(() => {
      if (!this.musicPlaying || !this.ctx) return;
      const t = this.ctx.currentTime;
      const freq = baseFreqs[bar][step];

      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(this.filterFreq, t);
      filter.Q.setValueAtTime(4, t);

      if (step === 0) {
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bassOsc.type = 'triangle';
        bassOsc.frequency.setValueAtTime(freq / 2, t);

        bassGain.gain.setValueAtTime(0.2, t);
        bassGain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

        bassOsc.connect(bassGain);
        bassGain.connect(this.masterGain);
        bassOsc.start(t);
        bassOsc.stop(t + 0.38);
      }

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.08, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(t);
      osc.stop(t + 0.16);

      step++;
      if (step >= 8) {
        step = 0;
        bar = (bar + 1) % baseFreqs.length;
      }
    }, 130);
  }

  stopMusic() {
    this.musicPlaying = false;
    if (this.arpInterval) {
      clearInterval(this.arpInterval);
      this.arpInterval = null;
    }
  }
}

// Global single instance
window.retroAudio = new RetroAudioEngine();
