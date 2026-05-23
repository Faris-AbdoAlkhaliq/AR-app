/**
 * AuraScan AR - Synthesizer Sound Engine
 * Generates dynamic futuristic sound effects using Web Audio API. No network audio files required!
 */

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.humNode = null;
    this.humGain = null;
    this.enabled = true;
  }

  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn("Web Audio API is not supported in this browser", e);
    }
  }

  resume() {
    this.init();
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  toggle(state) {
    this.enabled = state;
    if (!state) {
      this.stopHum();
    } else {
      this.resume();
    }
  }

  playClick() {
    if (!this.enabled) return;
    this.resume();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(1000, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  }

  playScanBeep() {
    if (!this.enabled) return;
    this.resume();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(880, this.ctx.currentTime);
    osc.frequency.setValueAtTime(1200, this.ctx.currentTime + 0.04);

    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.12);
  }

  playLockOn() {
    if (!this.enabled) return;
    this.resume();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    
    // Play a dual futuristic chord sweep
    const frequencies = [440, 554.37, 659.25, 880]; // A-major-seventh style cyber chord
    
    frequencies.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = "sawtooth";
      // Filter out high harsh frequencies
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(300, now);
      filter.frequency.exponentialRampToValueAtTime(1800, now + 0.2 + idx * 0.05);

      osc.frequency.setValueAtTime(freq / 2, now);
      osc.frequency.exponentialRampToValueAtTime(freq, now + 0.15 + idx * 0.05);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 0.05 + idx * 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4 + idx * 0.05);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.5 + idx * 0.05);
    });
  }

  startHum() {
    if (!this.enabled) return;
    this.resume();
    if (!this.ctx || this.humNode) return;

    try {
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(80, this.ctx.currentTime); // Low electric drone

      lfo.type = "sine";
      lfo.frequency.setValueAtTime(1.5, this.ctx.currentTime); // 1.5Hz sweep oscillation
      lfoGain.gain.setValueAtTime(8, this.ctx.currentTime); // Modulate by 8Hz

      gain.gain.setValueAtTime(0.03, this.ctx.currentTime); // Soft background hum

      // Connect LFO to modulate oscillator frequency
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      lfo.start();
      osc.start();

      this.humNode = osc;
      this.humLfo = lfo;
      this.humGain = gain;
    } catch (err) {
      console.warn("Could not start hum synth:", err);
    }
  }

  stopHum() {
    if (this.humNode) {
      try {
        this.humNode.stop();
        this.humLfo.stop();
      } catch (e) {}
      this.humNode = null;
      this.humLfo = null;
      this.humGain = null;
    }
  }
}

export const audio = new AudioEngine();
export default audio;
