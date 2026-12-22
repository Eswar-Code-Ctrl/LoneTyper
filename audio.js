/**
 * Procedural Web Audio mechanical typewriter sound engine.
 * Synthesizes organic key strikes, spacebars, backspace ratchets,
 * carriage return slides, and margin bell pings with zero external audio files.
 */
class TypewriterAudio {
  constructor() {
    this.ctx = null;
    this.noiseBuffer = null;
    this.enabled = true;
    this.bellEnabled = true;
    this.volume = 0.65;
  }

  unlock() {
    if (!this.enabled) return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.noiseBuffer = this._createNoiseBuffer(0.35);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  _createNoiseBuffer(seconds) {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * seconds);
    const buf = this.ctx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  _ready() {
    if (!this.enabled || this.volume <= 0.001) return false;
    this.unlock();
    return Boolean(this.ctx && this.noiseBuffer && this.ctx.state === "running");
  }

  playKey() {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    const v = this.volume;
    const jitter = 0.9 + Math.random() * 0.22;

    // 1. Crisp metallic hammer click (short high-pass noise burst)
    const click = this.ctx.createBufferSource();
    click.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "bandpass";
    hp.frequency.setValueAtTime(2400 * jitter, t);
    hp.Q.setValueAtTime(1.8, t);
    const clickGain = this.ctx.createGain();
    clickGain.gain.setValueAtTime(0.0001, t);
    clickGain.gain.linearRampToValueAtTime(0.28 * v, t + 0.002);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.028);
    click.connect(hp).connect(clickGain).connect(this.ctx.destination);
    click.start(t, Math.random() * 0.15, 0.04);

    // 2. Platen ink-ribbon thud (low resonant body impact)
    const osc = this.ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(165 * jitter, t);
    osc.frequency.exponentialRampToValueAtTime(58, t + 0.032);
    const thudGain = this.ctx.createGain();
    thudGain.gain.setValueAtTime(0.22 * v, t);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);
    osc.connect(thudGain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.045);

    // 3. Subtle keybar clatter
    const clack = this.ctx.createBufferSource();
    clack.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(920 * jitter, t + 0.008);
    bp.Q.setValueAtTime(2.6, t + 0.008);
    const clackGain = this.ctx.createGain();
    clackGain.gain.setValueAtTime(0.0001, t + 0.008);
    clackGain.gain.linearRampToValueAtTime(0.11 * v, t + 0.012);
    clackGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    clack.connect(bp).connect(clackGain).connect(this.ctx.destination);
    clack.start(t + 0.008, Math.random() * 0.18, 0.05);
  }

  playSpace() {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    const v = this.volume;

    // Deeper hollow bar thump
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = "bandpass";
    lp.frequency.setValueAtTime(480 + Math.random() * 90, t);
    lp.Q.setValueAtTime(1.1, t);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.24 * v, t + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    noise.connect(lp).connect(gain).connect(this.ctx.destination);
    noise.start(t, Math.random() * 0.1, 0.065);

    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(122, t);
    osc.frequency.exponentialRampToValueAtTime(52, t + 0.048);
    const oscGain = this.ctx.createGain();
    oscGain.gain.setValueAtTime(0.18 * v, t);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    osc.connect(oscGain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.06);
  }

  playBackspace() {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    const v = this.volume;

    const click = this.ctx.createBufferSource();
    click.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1450 + Math.random() * 140, t);
    bp.Q.setValueAtTime(3.2, t);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.16 * v, t + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.024);
    click.connect(bp).connect(gain).connect(this.ctx.destination);
    click.start(t, Math.random() * 0.2, 0.032);
  }

  playReturn() {
    if (!this._ready()) return;
    const t = this.ctx.currentTime;
    const v = this.volume;

    // 1. Short carriage ratchet zip
    const ticks = 6;
    for (let i = 0; i < ticks; i++) {
      const start = t + i * 0.024;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1600 + i * 85, start);
      bp.Q.setValueAtTime(4.0, start);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime((0.06 + i * 0.008) * v, start + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.018);
      src.connect(bp).connect(g).connect(this.ctx.destination);
      src.start(start, Math.random() * 0.12, 0.024);
    }

    // 2. Crisp mechanical stop clunk
    const stopTime = t + 0.16;
    const stopOsc = this.ctx.createOscillator();
    stopOsc.type = "triangle";
    stopOsc.frequency.setValueAtTime(140, stopTime);
    stopOsc.frequency.exponentialRampToValueAtTime(48, stopTime + 0.06);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.28 * v, stopTime);
    sg.gain.exponentialRampToValueAtTime(0.0001, stopTime + 0.075);
    stopOsc.connect(sg).connect(this.ctx.destination);
    stopOsc.start(stopTime);
    stopOsc.stop(stopTime + 0.085);

    const thud = this.ctx.createBufferSource();
    thud.buffer = this.noiseBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(620, stopTime);
    const tg = this.ctx.createGain();
    tg.gain.setValueAtTime(0.2 * v, stopTime);
    tg.gain.exponentialRampToValueAtTime(0.0001, stopTime + 0.065);
    thud.connect(lp).connect(tg).connect(this.ctx.destination);
    thud.start(stopTime, 0, 0.08);
  }

  playBell() {
    if (!this.bellEnabled || !this._ready()) return;
    const t = this.ctx.currentTime;
    const v = this.volume * 0.28;

    const partials = [
      { f: 2240, a: 1.0, d: 0.72 },
      { f: 4490, a: 0.36, d: 0.45 },
      { f: 6180, a: 0.14, d: 0.28 }
    ];
    for (const p of partials) {
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(p.f, t);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(p.a * v, t + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + p.d);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + p.d + 0.02);
    }
  }
}

window.TypewriterAudio = TypewriterAudio;
