// Procedural 16-Bit Horror Audio Engine (Web Audio API)
// Synthesizes a Sega-Genesis-inspired dark bayou soundtrack, rain, rolling thunder,
// heartbeat tension, and crispy retro SFX with zero external dependencies.

export class HorrorAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.rainNode = null;
    this.rainGain = null;
    this.muted = false;
    this.started = false;
    this.chaseMode = false;
    this.zoneId = 1;
    this.playingMusic = false;
    this.stepIndex = 0;
    this.nextStepTime = 0;
    this.schedulerId = null;
    this.noiseBuffer = null;
  }

  init() {
    if (this.started) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.65;
    this.master.connect(this.ctx.destination);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.42;
    this.musicGain.connect(this.master);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.72;
    this.sfxGain.connect(this.master);

    // Pre-build 2-second white/pink noise buffer for rain, thunder, splashes, snares
    const sampleRate = this.ctx.sampleRate;
    this.noiseBuffer = this.ctx.createBuffer(1, sampleRate * 2, sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.12) * 0.9;
    }

    this.startRain();
    this.started = true;
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.65, this.ctx.currentTime, 0.03);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  setChaseMode(active) {
    this.chaseMode = active;
  }

  setZone(zoneId) {
    this.zoneId = zoneId;
  }

  startRain() {
    if (!this.ctx || !this.noiseBuffer || this.rainNode) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400;
    filter.Q.value = 0.6;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.14;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start();

    this.rainNode = src;
    this.rainGain = gain;
  }

  startMusic() {
    this.init();
    if (!this.ctx || this.playingMusic) return;
    this.playingMusic = true;
    this.stepIndex = 0;
    this.nextStepTime = this.ctx.currentTime + 0.05;

    this.schedulerId = window.setInterval(() => {
      if (!this.playingMusic || !this.ctx || this.ctx.state !== 'running') return;
      while (this.nextStepTime < this.ctx.currentTime + 0.15) {
        this.scheduleMusicStep(this.stepIndex, this.nextStepTime);
        const baseBpm = this.zoneId === 3 ? 150 : (this.zoneId === 2 ? 142 : 134);
        const bpm = this.chaseMode ? baseBpm + 34 : baseBpm;
        const stepDur = 60 / bpm / 4; // 16th note
        this.nextStepTime += stepDur;
        this.stepIndex = (this.stepIndex + 1) % 64;
      }
    }, 40);
  }

  stopMusic() {
    this.playingMusic = false;
    if (this.schedulerId) {
      clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
  }

  midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  // Dark Genesis FM-style Bayou Horror Loop (adapts key & mood per Zone!)
  scheduleMusicStep(step, t) {
    const transpose = this.zoneId === 2 ? 3 : (this.zoneId === 3 ? -2 : 0);
    // Driving ominous synth bass (16-step pattern repeated with variation)
    const bassPattern = [
      38, 0, 38, 41, 38, 0, 45, 44,
      38, 0, 38, 41, 46, 45, 44, 41,
      38, 0, 38, 41, 38, 0, 50, 49,
      46, 0, 45, 44, 41, 0, 39, 37,
    ];
    const bassNote = bassPattern[step % 32];
    if (bassNote) {
      this.playFMNote(this.midiToFreq(bassNote + transpose), t, 0.14, 'sawtooth', 0.24, this.zoneId === 2 ? 2.5 : 2.0, 260);
    }

    // Haunting Cajun horror fiddle / music-box lead
    const leadPattern = [
      62, 0, 0, 65, 69, 0, 68, 0,
      65, 0, 62, 0, 61, 0, 0, 0,
      62, 0, 65, 0, 70, 0, 69, 68,
      65, 0, 68, 65, 62, 0, 0, 0,
      74, 0, 0, 73, 70, 0, 69, 0,
      65, 0, 68, 0, 69, 0, 0, 0,
      70, 0, 69, 68, 65, 0, 62, 0,
      61, 0, 62, 0, 57, 0, 0, 0,
    ];
    const leadNote = leadPattern[step];
    if (leadNote) {
      const pitchShift = (this.chaseMode ? 1 : 0) + transpose;
      this.playFMNote(
        this.midiToFreq(leadNote + pitchShift),
        t,
        this.chaseMode ? 0.16 : 0.24,
        this.zoneId === 3 ? 'sawtooth' : 'square',
        0.13,
        this.zoneId === 2 ? 4.0 : 3.5,
        140
      );
    }

    // Low eerie pad drone every 16 steps
    if (step % 16 === 0) {
      const drone = (step < 32 ? 50 : 46) + transpose;
      this.playDrone(this.midiToFreq(drone), t, 1.5, 0.09);
    }

    // Industrial 16-bit percussion + chase heartbeat!
    if (step % 4 === 0) {
      this.playKick(t, this.chaseMode ? 0.34 : 0.22);
    }
    if (this.chaseMode && step % 4 === 2) {
      this.playKick(t, 0.22); // Double heartbeat thump!
    }
    if (step % 8 === 4) {
      this.playSnare(t, this.chaseMode ? 0.18 : 0.11);
    }
    if (step % 2 === 1 && (this.chaseMode || step % 4 === 3)) {
      this.playHiHat(t, 0.05);
    }
  }

  playFMNote(freq, time, dur, type, vol, modRatio, modDepth) {
    const ctx = this.ctx;
    const carrier = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    carrier.type = type;
    carrier.frequency.setValueAtTime(freq, time);

    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * modRatio, time);
    modGain.gain.setValueAtTime(modDepth, time);
    modGain.gain.exponentialRampToValueAtTime(10, time + dur);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(this.chaseMode ? 2400 : 1550, time);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    carrier.start(time);
    mod.start(time);
    carrier.stop(time + dur + 0.02);
    mod.stop(time + dur + 0.02);
  }

  playDrone(freq, time, dur, vol) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.linearRampToValueAtTime(freq * 0.992, time + dur);

    filter.type = 'lowpass';
    filter.frequency.value = 380;

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + dur + 0.05);
  }

  playKick(time, vol) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(128, time);
    osc.frequency.exponentialRampToValueAtTime(34, time + 0.11);
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(time);
    osc.stop(time + 0.14);
  }

  playSnare(time, vol) {
    if (!this.noiseBuffer) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 900;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    src.start(time);
    src.stop(time + 0.1);
  }

  playHiHat(time, vol) {
    if (!this.noiseBuffer) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 5000;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.035);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    src.start(time);
    src.stop(time + 0.04);
  }

  // --- SOUND EFFECTS ---

  playThunder(intensity = 1.0) {
    if (!this.ctx || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;

    // Sharp lightning crack
    const crack = this.ctx.createBufferSource();
    crack.buffer = this.noiseBuffer;
    const crackFilter = this.ctx.createBiquadFilter();
    crackFilter.type = 'bandpass';
    crackFilter.frequency.setValueAtTime(1600, t);
    crackFilter.frequency.exponentialRampToValueAtTime(160, t + 0.45);
    const crackGain = this.ctx.createGain();
    crackGain.gain.setValueAtTime(0.55 * intensity, t);
    crackGain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    crack.connect(crackFilter);
    crackFilter.connect(crackGain);
    crackGain.connect(this.sfxGain);
    crack.start(t);
    crack.stop(t + 0.52);

    // Deep rolling thunder rumble
    const rumble = this.ctx.createBufferSource();
    rumble.buffer = this.noiseBuffer;
    rumble.loop = true;
    const rumbleFilter = this.ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.setValueAtTime(220, t);
    rumbleFilter.frequency.exponentialRampToValueAtTime(55, t + 2.1);
    const rumbleGain = this.ctx.createGain();
    rumbleGain.gain.setValueAtTime(0.001, t);
    rumbleGain.gain.linearRampToValueAtTime(0.75 * intensity, t + 0.14);
    rumbleGain.gain.exponentialRampToValueAtTime(0.001, t + 2.2);
    rumble.connect(rumbleFilter);
    rumbleFilter.connect(rumbleGain);
    rumbleGain.connect(this.sfxGain);
    rumble.start(t);
    rumble.stop(t + 2.25);
  }

  playJump() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(210, t);
    osc.frequency.exponentialRampToValueAtTime(640, t + 0.14);
    gain.gain.setValueAtTime(0.22, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.17);
  }

  playBoudin(combo = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const base = 740 + Math.min(combo, 10) * 35;

    // Classic shimmering twin-tone pickup chime + crispy fry sizzle
    [base, base * 1.335].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const st = t + i * 0.045;
      osc.frequency.setValueAtTime(freq, st);
      gain.gain.setValueAtTime(0.28, st);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.18);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(st);
      osc.stop(st + 0.2);
    });
  }

  playSpinRev(chargeLevel = 1) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    const startF = 140 + chargeLevel * 65;
    osc.frequency.setValueAtTime(startF, t);
    osc.frequency.exponentialRampToValueAtTime(startF * 1.9, t + 0.11);
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.13);
  }

  playSpinLaunch() {
    if (!this.ctx || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.24);
    gain.gain.setValueAtTime(0.28, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.27);

    // Mud spray whoosh
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(1200, t);
    f.frequency.exponentialRampToValueAtTime(300, t + 0.22);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.25, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    noise.connect(f);
    f.connect(ng);
    ng.connect(this.sfxGain);
    noise.start(t);
    noise.stop(t + 0.25);
  }

  playRollStart() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, t);
    osc.frequency.exponentialRampToValueAtTime(130, t + 0.1);
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  playSpring() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(840, t + 0.22);
    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.26);
  }

  playEnemySmash() {
    if (!this.ctx || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(55, t + 0.16);
    gain.gain.setValueAtTime(0.32, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.19);
  }

  playBoudinScatter() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 6; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      const st = t + i * 0.032;
      osc.frequency.setValueAtTime(920 - i * 85 + Math.random() * 80, st);
      gain.gain.setValueAtTime(0.16, st);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.09);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(st);
      osc.stop(st + 0.1);
    }
  }

  playSplash() {
    if (!this.ctx || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(750, t);
    f.frequency.exponentialRampToValueAtTime(240, t + 0.24);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.28, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    src.connect(f);
    f.connect(g);
    g.connect(this.sfxGain);
    src.start(t);
    src.stop(t + 0.27);
  }

  playCheckpoint() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const st = t + i * 0.06;
      osc.frequency.setValueAtTime(freq, st);
      gain.gain.setValueAtTime(0.22, st);
      gain.gain.exponentialRampToValueAtTime(0.001, st + 0.22);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(st);
      osc.stop(st + 0.24);
    });
  }

  playGatorRoar() {
    if (!this.ctx || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(115, t);
    osc.frequency.linearRampToValueAtTime(52, t + 0.75);
    g.gain.setValueAtTime(0.45, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.82);
    this.playThunder(0.75);
  }

  playBansheeWail() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [640, 910].forEach((base, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = i === 0 ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.exponentialRampToValueAtTime(base * 1.45, t + 0.28);
      osc.frequency.exponentialRampToValueAtTime(base * 0.62, t + 0.95);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.24, t + 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.0);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 1.05);
    });
    this.playThunder(0.8);
  }

  playRougarouHowl() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.35);
    osc.frequency.exponentialRampToValueAtTime(125, t + 1.15);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.38, t + 0.16);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 1.25);
    this.playThunder(1.0);
  }

  playJumpscare() {
    if (!this.ctx || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    // Dissonant tritone horror screech + noise burst
    [415, 587, 622, 880].forEach((freq) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, t + 0.55);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.58);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.6);
    });
    this.playThunder(1.1);
  }

  playActClear() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    // Triumphant spooky Cajun brass-synth fanfare
    const notes = [293.66, 349.23, 440, 523.25, 587.33, 440, 587.33, 739.99];
    notes.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      const st = t + i * 0.1;
      const dur = i === notes.length - 1 ? 0.65 : 0.12;
      osc.frequency.setValueAtTime(f, st);
      gain.gain.setValueAtTime(0.22, st);
      gain.gain.exponentialRampToValueAtTime(0.001, st + dur);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(st);
      osc.stop(st + dur + 0.03);
    });
  }
}
