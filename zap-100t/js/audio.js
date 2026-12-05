// ZAP 100T — Procedural Web Audio Engine (Weapon-tier dynamic SFX, Electric Sizzle, Overdrive Beat, Boss Telegraph & Stamps)
window.ZAP = window.ZAP || {};

(function () {
  const PENTATONIC = [
    523.25, 587.33, 659.25, 783.99, 880.0,
    1046.5, 1174.66, 1318.51, 1567.98, 1760.0,
    2093.0, 2349.32, 2637.02,
  ];

  const AudioEngine = {
    ctx: null,
    master: null,
    sfxBus: null,
    bgmBus: null,
    noiseBuffer: null,
    volume: 0.65,
    bgmVolume: 0.55,
    bgmDuck: 1.0,
    muted: false,
    bgmEnabled: true,
    bgmStep: 0,
    lastZapAt: 0,
    lastOrbAt: 0,
    lastArcAt: 0,
    lastBombAt: 0,
    orbPitchStep: 0,
    // Hybrid Suno BGM & ElevenLabs SFX external buffer registry
    externalSfx: {},
    externalBgm: {},
    activeBgmKey: null,
    activeBgmNode: null,
    activeBgmGain: null,
    buzzNode: null,
    buzzGain: null,
    buzzPanner: null,
    _lastExtHitAt: 0,
    _lastFlybyAt: 0,
    _manifestLoaded: false,

    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.outputMaster = this.ctx.createGain();
        this.outputMaster.gain.value = this.muted ? 0 : 1;
        this.outputMaster.connect(this.ctx.destination);

        // `this.master` IS the SFX bus so every SFX automatically respects the SFX slider!
        this.master = this.ctx.createGain();
        this.master.gain.value = this.volume;
        this.master.connect(this.outputMaster);
        this.sfxBus = this.master;

        this.bgmBus = this.ctx.createGain();
        this.bgmBus.gain.value = this.bgmEnabled ? this.bgmVolume : 0;
        this.bgmBus.connect(this.outputMaster);

        this._buildNoiseBuffer();
        this._loadExternalManifest();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    },

    async _loadExternalManifest() {
      if (this._manifestLoaded || !this.ctx || typeof fetch !== 'function') return;
      this._manifestLoaded = true;
      try {
        const res = await fetch('assets/audio/manifest.json', { cache: 'no-store' });
        if (!res.ok) return;
        const manifest = await res.json();
        const fileCache = {};
        const loadBuf = (file) => {
          if (!fileCache[file]) {
            fileCache[file] = fetch(`assets/audio/${file}`)
              .then((r) => (r.ok ? r.arrayBuffer() : null))
              .then((ab) => (ab ? this.ctx.decodeAudioData(ab) : null))
              .catch(() => null);
          }
          return fileCache[file];
        };
        if (manifest && manifest.bgm) {
          for (const [key, file] of Object.entries(manifest.bgm)) {
            if (!file) continue;
            loadBuf(file).then((buf) => { if (buf) this.externalBgm[key] = buf; }).catch(() => {});
          }
        }
        if (manifest && manifest.sfx) {
          for (const [key, file] of Object.entries(manifest.sfx)) {
            if (!file) continue;
            loadBuf(file).then((buf) => { if (buf) this.externalSfx[key] = buf; }).catch(() => {});
          }
        }
      } catch (e) {
        // Silent fallback to built-in Web Audio synth
      }
    },

    _playExternalSfx(key, gainVal = 0.65, pitchJitter = 0.06, baseRate = 1.0, panVal = null) {
      if (!this.ctx || this.muted || !this.externalSfx[key]) return false;
      const src = this.ctx.createBufferSource();
      src.buffer = this.externalSfx[key];
      src.playbackRate.value = Math.max(0.5, baseRate * (1 + (Math.random() - 0.5) * 2 * pitchJitter));
      const g = this.ctx.createGain();
      g.gain.value = gainVal;
      src.connect(g);
      if (panVal !== null && typeof this.ctx.createStereoPanner === 'function') {
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = Math.max(-0.8, Math.min(0.8, panVal));
        g.connect(panner);
        panner.connect(this.sfxBus || this.master);
      } else {
        g.connect(this.sfxBus || this.master);
      }
      src.start();
      return true;
    },

    // Boss-ONLY stereo mosquito hover buzz (ZERO stressful buzzing during normal waves! Cuts dead silent on Boss death!)
    updateSwarmBuzz(mosquitoCount = 0, isPlaying = false, hasBoss = false, panVal = 0) {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const buf = this.externalSfx.mosquitoBuzz;
      if (!buf) return;

      const active = isPlaying && !this.muted && !!hasBoss;
      if (!this.buzzNode && active) {
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        if (typeof this.ctx.createStereoPanner === 'function') {
          const panner = this.ctx.createStereoPanner();
          panner.pan.setValueAtTime(Math.max(-0.75, Math.min(0.75, panVal)), now);
          src.connect(panner);
          panner.connect(g);
          this.buzzPanner = panner;
        } else {
          src.connect(g);
        }
        g.connect(this.sfxBus || this.master);
        src.start(now);
        this.buzzNode = src;
        this.buzzGain = g;
      }

      if (!this.buzzGain || !this.buzzNode) return;
      if (!active) {
        this.buzzGain.gain.setTargetAtTime(0.0001, now, 0.03);
        return;
      }
      // Subtle iconic ear-buzz loop strictly while Boss is hovering on screen
      this.buzzGain.gain.setTargetAtTime(0.32, now, 0.12);
      this.buzzNode.playbackRate.setTargetAtTime(0.96 + Math.sin(now * 2.6) * 0.04, now, 0.15);
      if (this.buzzPanner) {
        this.buzzPanner.pan.setTargetAtTime(Math.max(-0.75, Math.min(0.75, panVal)), now, 0.08);
      }
    },

    // Cheeky Doppler ear-flyby buzz on run start, Golden/Bomb spawns, or passing swarm!
    playMosquitoFlyby(panStart = -0.6) {
      if (!this.ctx || this.muted) return;
      const buf = this.externalSfx.mosquitoBuzz;
      if (!buf) return;
      const now = this.ctx.currentTime;
      if (now - this._lastFlybyAt < 2.4) return;
      this._lastFlybyAt = now;

      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.setValueAtTime(1.16, now);
      src.playbackRate.exponentialRampToValueAtTime(0.92, now + 0.58);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.46, now + 0.14);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.62);

      src.connect(g);
      if (typeof this.ctx.createStereoPanner === 'function') {
        const panner = this.ctx.createStereoPanner();
        const p0 = Math.max(-0.85, Math.min(0.85, panStart));
        panner.pan.setValueAtTime(p0, now);
        panner.pan.linearRampToValueAtTime(-p0 * 0.75, now + 0.58);
        g.connect(panner);
        panner.connect(this.sfxBus || this.master);
      } else {
        g.connect(this.sfxBus || this.master);
      }
      const offset = Math.random() * Math.max(0, buf.duration - 0.7);
      src.start(now, offset, 0.65);
    },

    _syncExternalBgm(trackKey) {
      if (!this.ctx || !this.bgmEnabled || this.muted) return false;
      const buf = this.externalBgm[trackKey] || this.externalBgm.early || null;
      if (!buf) return false;
      const actualKey = this.externalBgm[trackKey] ? trackKey : 'early';
      if (this.activeBgmKey === actualKey && this.activeBgmNode) return true;

      const now = this.ctx.currentTime;
      if (this.activeBgmNode && this.activeBgmGain) {
        const oldNode = this.activeBgmNode;
        const oldGain = this.activeBgmGain;
        oldGain.gain.setTargetAtTime(0.0001, now, 0.2);
        setTimeout(() => { try { oldNode.stop(); } catch (e) {} }, 750);
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.62, now + 0.65);
      src.connect(g);
      g.connect(this.bgmBus || this.master);
      src.start(now);
      this.activeBgmKey = actualKey;
      this.activeBgmNode = src;
      this.activeBgmGain = g;
      return true;
    },

    _buildNoiseBuffer() {
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.25);
      const buf = this.ctx.createBuffer(1, length, sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 1.4);
      }
      this.noiseBuffer = buf;
    },

    setVolume(v) {
      this.volume = Math.max(0, Math.min(1, v));
      if (this.sfxBus) {
        this.sfxBus.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
      }
    },

    setBgmVolume(v) {
      this.bgmVolume = Math.max(0, Math.min(1, v));
      if (this.bgmBus) {
        this.bgmBus.gain.setTargetAtTime(this.bgmEnabled ? this.bgmVolume * this.bgmDuck : 0, this.ctx.currentTime, 0.03);
      }
    },

    // Smooth commercial BGM ducking & return-to-base calm crossfade (Home/Meta 0.52x, Modal 0.36x, Combat 1.0x)
    setBgmContext(mode = 'playing', paused = false) {
      if (!this.ctx) return;
      const targetDuck = paused ? 0.36 : mode !== 'playing' ? 0.52 : 1.0;
      if (Math.abs(targetDuck - this.bgmDuck) > 0.01) {
        this.bgmDuck = targetDuck;
        if (this.bgmBus) {
          this.bgmBus.gain.setTargetAtTime(this.bgmEnabled ? this.bgmVolume * this.bgmDuck : 0, this.ctx.currentTime, 0.14);
        }
      }
      if (mode !== 'playing' && this.activeBgmKey && this.activeBgmKey !== 'early') {
        this._syncExternalBgm('early');
      }
    },

    setMuted(m) {
      this.muted = !!m;
      if (this.outputMaster) {
        this.outputMaster.gain.setTargetAtTime(this.muted ? 0 : 1, this.ctx.currentTime, 0.02);
      }
    },

    setBgmEnabled(enabled) {
      this.bgmEnabled = !!enabled;
      if (this.bgmBus) {
        this.bgmBus.gain.setTargetAtTime(this.bgmEnabled ? this.bgmVolume * this.bgmDuck : 0, this.ctx.currentTime, 0.04);
      }
    },

    // 4-Layer Zone-Reactive Procedural Synth BGM (automatically hands off to Suno MP3 loops when present!)
    playBgmStep(intensity = 0, stageId = 0, isBoss = false) {
      if (!this.ctx || this.muted || !this.bgmEnabled) return;
      const trackKey = intensity >= 3 ? 'overdrive' : isBoss ? 'boss' : stageId >= 2 ? 'mid' : 'early';
      if (this._syncExternalBgm(trackKey)) return;

      const now = this.ctx.currentTime;
      const step = this.bgmStep++ % 16;
      const out = this.bgmBus || this.master;

      // Layer 0: Warm pentatonic bass groove (shifts slightly darker during Boss fights!)
      const bassStep = (step === 0 || step === 8 || (intensity >= 1 && (step === 6 || step === 14)));
      if (bassStep) {
        const bassNotes = isBoss ? [110.0, 123.47, 130.81, 98.0] : [130.81, 146.83, 164.81, 110.0];
        const phrase = Math.floor(this.bgmStep / 32) % bassNotes.length;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = isBoss ? 'triangle' : 'sine';
        const oct = (step === 6 || step === 14) ? 2 : 1;
        osc.frequency.setValueAtTime(bassNotes[phrase] * oct, now);
        g.gain.setValueAtTime(0.08 + intensity * 0.015, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + (oct === 2 ? 0.16 : 0.48));
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 0.5);
      }

      // Layer 1: Crisp glassy pentatonic marimba / synth melody
      const pattern = intensity >= 2
        ? [0, 2, 4, 5, 3, 2, 6, 4, 0, 4, 5, 7, 6, 4, 3, 2]
        : intensity >= 1
          ? [0, -1, 2, 4, 3, -1, 5, 2, 0, 4, 2, -1, 6, 4, 3, 2]
          : [0, -1, -1, 2, -1, -1, 4, -1, 3, -1, -1, 2, -1, 5, -1, -1];
      const noteIdx = pattern[step];
      if (noteIdx >= 0) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = intensity >= 3 ? 'sawtooth' : 'triangle';
        const freq = PENTATONIC[noteIdx] * (intensity >= 3 ? 1 : 0.5);
        osc.frequency.setValueAtTime(freq, now);
        const filt = this.ctx.createBiquadFilter();
        filt.type = 'lowpass';
        filt.frequency.value = intensity >= 3 ? 2800 : 1800;
        g.gain.setValueAtTime(0.042 + intensity * 0.01, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
        osc.connect(filt);
        filt.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 0.23);
      }

      // Layer 2 (Z3+ / Boss / Overdrive): Crisp offbeat hi-hat tick
      if (intensity >= 1 && step % 2 === 1 && this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 6800;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(intensity >= 2 ? 0.055 : 0.032, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
        src.connect(hp);
        hp.connect(g);
        g.connect(out);
        src.start(now);
        src.stop(now + 0.045);
      }

      // Layer 3 (Boss / Overdrive): Driving 4-on-the-floor kick pulse
      if ((isBoss || intensity >= 3) && step % 4 === 0) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(125, now);
        osc.frequency.exponentialRampToValueAtTime(38, now + 0.095);
        g.gain.setValueAtTime(0.14, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.connect(g);
        g.connect(out);
        osc.start(now);
        osc.stop(now + 0.12);
      }
    },

    // Sparkling Golden V-Formation Parade fanfare!
    playGoldenParade() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = [783.99, 1046.5, 1318.51, 1567.98];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        const t = now + i * 0.065;
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.13, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    },

    // Massive 220V Capacitor Screen-Clear Discharge!
    playCapacitorBlast() {
      if (!this.ctx || this.muted) return;
      this.playBombBlast();
      this.playFeverStart();
    },

    // Weapon-adaptive hit/kill sound (uses ElevenLabs clip if loaded, otherwise crisp Web Audio!)
    playHit(soundType = 'zap', combo = 0, isCrit = false, isKill = false) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      if (now - this.lastZapAt < 0.024) return;
      this.lastZapAt = now;

      if (this.externalSfx[soundType]) {
        if (now - this._lastExtHitAt < 0.042) return;
        this._lastExtHitAt = now;
        const comboPitch = 1 + Math.min(18, combo) * 0.012 + (isCrit ? 0.09 : 0);
        const typePitch = soundType === 'smack' ? 1.12 : soundType === 'plasma' ? 0.88 : 1.0;
        const gainVal = isKill ? (isCrit ? 0.78 : 0.62) : 0.34;
        if (this._playExternalSfx(soundType, gainVal, 0.05, comboPitch * typePitch)) return;
      }

      const idx = Math.min(PENTATONIC.length - 1, Math.floor(combo / 3));
      const musicalFreq = PENTATONIC[idx] * (isCrit ? 1.25 : 1);

      if (soundType === 'slap' || soundType === 'smack') {
        if (this.noiseBuffer) {
          const src = this.ctx.createBufferSource();
          src.buffer = this.noiseBuffer;
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(soundType === 'slap' ? 1280 : 1780, now);
          filter.Q.value = soundType === 'slap' ? 1.35 : 2.1;

          const gain = this.ctx.createGain();
          const peak = isKill ? (isCrit ? 0.5 : 0.36) : 0.2;
          gain.gain.setValueAtTime(peak, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + (soundType === 'slap' ? 0.055 : 0.068));

          src.connect(filter);
          filter.connect(gain);
          gain.connect(this.master);
          src.start(now);
          src.stop(now + 0.08);
        }
        const osc = this.ctx.createOscillator();
        const og = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(isKill ? musicalFreq * 0.75 : 220, now);
        osc.frequency.exponentialRampToValueAtTime(isKill ? musicalFreq * 0.5 : 95, now + 0.06);
        og.gain.setValueAtTime(isKill ? 0.16 : 0.12, now);
        og.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.connect(og);
        og.connect(this.master);
        osc.start(now);
        osc.stop(now + 0.075);
        return;
      }

      if (soundType === 'spray') {
        if (this.noiseBuffer) {
          const src = this.ctx.createBufferSource();
          src.buffer = this.noiseBuffer;
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'highpass';
          filter.frequency.setValueAtTime(3800, now);
          const gain = this.ctx.createGain();
          gain.gain.setValueAtTime(isKill ? 0.19 : 0.1, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
          src.connect(filter);
          filter.connect(gain);
          gain.connect(this.master);
          src.start(now);
          src.stop(now + 0.1);
        }
        if (isKill) {
          const osc = this.ctx.createOscillator();
          const og = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(musicalFreq, now);
          osc.frequency.exponentialRampToValueAtTime(musicalFreq * 1.2, now + 0.065);
          og.gain.setValueAtTime(0.12, now);
          og.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
          osc.connect(og);
          og.connect(this.master);
          osc.start(now);
          osc.stop(now + 0.08);
        }
        return;
      }

      // Electric Zap / Plasma Crackle + High-Voltage 60Hz Arc Snap
      const isPlasma = soundType === 'plasma';
      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(isCrit ? 3700 : 2500 + Math.random() * 1400, now);
        filter.Q.value = isPlasma ? 1.8 : 3.2;

        const gain = this.ctx.createGain();
        const peak = isKill ? (isCrit ? 0.44 : 0.31) : 0.16;
        gain.gain.setValueAtTime(peak, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + (isKill ? 0.08 : 0.045));

        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.master);
        src.start(now);
        src.stop(now + 0.085);
      }

      const osc = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      osc.type = isCrit || isPlasma ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(musicalFreq * (isPlasma ? 1.5 : 1.35), now);
      osc.frequency.exponentialRampToValueAtTime(musicalFreq * 0.65, now + (isKill ? 0.09 : 0.045));

      og.gain.setValueAtTime(isKill ? (isCrit ? 0.2 : 0.13) : 0.06, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + (isKill ? 0.1 : 0.05));

      osc.connect(og);
      og.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.105);
    },

    // Crisp multi-target high-voltage sizzle (when zapping 3+ mosquitoes at once!)
    playArcSizzle() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      if (now - this.lastArcAt < 0.09) return;
      this.lastArcAt = now;

      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.linearRampToValueAtTime(142, now + 0.07);
      g.gain.setValueAtTime(0.085, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.095);
    },

    // Subtle rhythmic 138 BPM Overdrive pulse beat
    playOverdriveBeat(accent = false) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(accent ? 115 : 88, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.11);
      g.gain.setValueAtTime(accent ? 0.14 : 0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.13);
    },

    // Boss dash: alternates between 2 sharp authentic mosquito ear-zip sounds! (Zero wind whoosh!)
    playBossDash(panVal = 0) {
      if (!this.ctx || this.muted) return;
      const pick = Math.random() < 0.5 ? 'bossDash' : 'bossDash2';
      if (this._playExternalSfx(pick, 0.92, 0.06, 1.0, panVal)) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.16);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.18);
    },

    // Heavy ink stamp sound for signing Core Contracts!
    playStamp() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
      g.gain.setValueAtTime(0.35, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.17);
      this.playMilestone();
    },

    playOrb() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      if (now - this.lastOrbAt < 0.032) return;
      if (now - this.lastOrbAt > 0.35) this.orbPitchStep = 0;
      else this.orbPitchStep = Math.min(PENTATONIC.length - 1, this.orbPitchStep + 1);
      this.lastOrbAt = now;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const freq = PENTATONIC[this.orbPitchStep];

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.06, now + 0.07);

      gain.gain.setValueAtTime(0.085, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      osc.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.095);
    },

    playEMP(soundType = 'zap', tier = 0, pathId = '') {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;

      if (soundType === 'slap' || soundType === 'smack') {
        const pitchBase = tier >= 4 ? 0.72 : tier === 3 ? 0.82 : 0.94;
        this._playExternalSfx('slap', tier >= 3 ? 0.92 : 0.82, 0.04, pitchBase);
        if (this.noiseBuffer) {
          const src = this.ctx.createBufferSource();
          src.buffer = this.noiseBuffer;
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(tier >= 3 ? 820 : 1100, now);
          filter.Q.value = tier >= 3 ? 0.85 : 1.1;
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(tier >= 3 ? 0.62 : 0.52, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + (tier >= 3 ? 0.22 : 0.13));
          src.connect(filter);
          filter.connect(g);
          g.connect(this.master);
          src.start(now);
          src.stop(now + 0.24);
        }
        const sub = this.ctx.createOscillator();
        const sg = this.ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(tier >= 3 ? 115 : 160, now);
        sub.frequency.exponentialRampToValueAtTime(tier >= 3 ? 28 : 55, now + (tier >= 3 ? 0.34 : 0.12));
        sg.gain.setValueAtTime(tier >= 4 ? 0.56 : tier === 3 ? 0.46 : 0.32, now);
        sg.gain.exponentialRampToValueAtTime(0.001, now + (tier >= 3 ? 0.38 : 0.14));
        sub.connect(sg);
        sg.connect(this.master);
        sub.start(now);
        sub.stop(now + 0.4);

        // Palm Stage 3 (천수관음): rapid staggered double echo clap
        if (pathId === 'palm' && tier === 2) {
          for (let k = 1; k <= 2; k++) {
            const t = now + k * 0.055;
            const o = this.ctx.createOscillator();
            const og = this.ctx.createGain();
            o.type = 'triangle';
            o.frequency.setValueAtTime(240 + k * 50, t);
            o.frequency.exponentialRampToValueAtTime(85, t + 0.055);
            og.gain.setValueAtTime(0.22, t);
            og.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
            o.connect(og);
            og.connect(this.master);
            o.start(t);
            o.stop(t + 0.065);
          }
        }
        // Palm Stage 4–5 (금강 / 우주 여래신장): deep sacred temple bell harmonic resonance!
        if (pathId === 'palm' && tier >= 3) {
          const bellFreqs = tier >= 4 ? [196, 293.66, 587.33] : [220, 329.63, 659.25];
          const bellDur = tier >= 4 ? 0.68 : 0.48;
          for (let i = 0; i < bellFreqs.length; i++) {
            const bo = this.ctx.createOscillator();
            const bg = this.ctx.createGain();
            bo.type = i === 0 ? 'sine' : 'triangle';
            bo.frequency.setValueAtTime(bellFreqs[i], now);
            bo.frequency.exponentialRampToValueAtTime(bellFreqs[i] * 0.985, now + bellDur);
            bg.gain.setValueAtTime((i === 0 ? 0.16 : 0.08) * (tier >= 4 ? 1.2 : 1), now);
            bg.gain.exponentialRampToValueAtTime(0.001, now + bellDur);
            bo.connect(bg);
            bg.connect(this.master);
            bo.start(now);
            bo.stop(now + bellDur + 0.02);
          }
        }
        // Swatter Stage 4–5 (엑스칼리버 / 궤도 군단): razor blade sweep + metallic ring!
        if (pathId === 'swatter' && tier >= 3) {
          if (this.noiseBuffer) {
            const ns = this.ctx.createBufferSource();
            ns.buffer = this.noiseBuffer;
            const bp = this.ctx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.setValueAtTime(3800, now);
            bp.frequency.exponentialRampToValueAtTime(640, now + 0.24);
            bp.Q.value = 2.6;
            const ng = this.ctx.createGain();
            ng.gain.setValueAtTime(0.36, now);
            ng.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
            ns.connect(bp);
            bp.connect(ng);
            ng.connect(this.master);
            ns.start(now);
            ns.stop(now + 0.28);
          }
          const ring = this.ctx.createOscillator();
          const rg = this.ctx.createGain();
          ring.type = 'sine';
          ring.frequency.setValueAtTime(tier >= 4 ? 740 : 987.77, now);
          ring.frequency.exponentialRampToValueAtTime(tier >= 4 ? 520 : 880, now + 0.34);
          rg.gain.setValueAtTime(0.14, now);
          rg.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
          ring.connect(rg);
          rg.connect(this.master);
          ring.start(now);
          ring.stop(now + 0.38);
        }
        return;
      }

      if (soundType === 'spray') {
        this._playExternalSfx('spray', tier >= 3 ? 0.92 : 0.85, 0.04, tier === 2 ? 0.84 : tier >= 3 ? 0.78 : 0.96);
        if (tier >= 2 && this.noiseBuffer) {
          const ns = this.ctx.createBufferSource();
          ns.buffer = this.noiseBuffer;
          const lp = this.ctx.createBiquadFilter();
          lp.type = tier === 2 ? 'lowpass' : 'bandpass';
          lp.frequency.setValueAtTime(tier === 2 ? 620 : 1450, now);
          lp.frequency.exponentialRampToValueAtTime(tier === 2 ? 190 : 420, now + 0.32);
          lp.Q.value = tier === 2 ? 1.4 : 1.8;
          const ng = this.ctx.createGain();
          ng.gain.setValueAtTime(tier >= 4 ? 0.44 : 0.34, now);
          ng.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
          ns.connect(lp);
          lp.connect(ng);
          ng.connect(this.master);
          ns.start(now);
          ns.stop(now + 0.36);
        }
        return;
      }

      this._playExternalSfx('zap', tier >= 3 ? 0.94 : 0.85, 0.04, tier >= 4 ? 0.76 : tier === 3 ? 0.82 : 0.9);
      const sub = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(tier >= 3 ? 170 : 195, now);
      sub.frequency.exponentialRampToValueAtTime(tier >= 3 ? 30 : 42, now + (tier >= 3 ? 0.34 : 0.22));
      sg.gain.setValueAtTime(tier >= 4 ? 0.54 : tier === 3 ? 0.46 : 0.38, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + (tier >= 3 ? 0.38 : 0.24));
      sub.connect(sg);
      sg.connect(this.master);
      sub.start(now);
      sub.stop(now + 0.4);

      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(tier >= 3 ? 1100 : 1400, now);
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(tier >= 3 ? 0.4 : 0.3, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + (tier >= 3 ? 0.26 : 0.16));
        src.connect(filter);
        filter.connect(ng);
        ng.connect(this.master);
        src.start(now);
        src.stop(now + 0.28);
      }
      if (tier >= 3) {
        // Zeus / Orbital Ion electric harmonic crack shimmer
        const cr = this.ctx.createOscillator();
        const cg = this.ctx.createGain();
        cr.type = 'sawtooth';
        cr.frequency.setValueAtTime(tier >= 4 ? 880 : 660, now + 0.03);
        cr.frequency.exponentialRampToValueAtTime(140, now + 0.3);
        cg.gain.setValueAtTime(0.14, now + 0.03);
        cg.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
        cr.connect(cg);
        cg.connect(this.master);
        cr.start(now + 0.03);
        cr.stop(now + 0.34);
      }
    },

    playUpgrade(isEvolution = false) {
      if (!this.ctx || this.muted) return;
      const playedExt = this._playExternalSfx(isEvolution ? 'evolve' : 'upgrade', isEvolution ? 0.85 : 0.72, 0.025, isEvolution ? 1.14 : 1.0);
      if (playedExt && !isEvolution) return;
      const now = this.ctx.currentTime;
      const notes = isEvolution
        ? [523.25, 659.25, 783.99, 1046.5, 1318.51]
        : [523.25, 659.25, 1046.5];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = isEvolution ? 'sawtooth' : 'triangle';
        const t = now + i * (isEvolution ? 0.055 : 0.04);
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(isEvolution ? 0.13 : 0.14, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + (isEvolution ? 0.28 : 0.18));
        osc.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + (isEvolution ? 0.3 : 0.2));
      });
    },

    playFeverStart() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = [440, 554.37, 659.25, 880, 1108.73];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, now + i * 0.045);
        g.gain.setValueAtTime(0.12, now + i * 0.045);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.35);
        osc.connect(g);
        g.connect(this.master);
        osc.start(now + i * 0.045);
        osc.stop(now + i * 0.045 + 0.38);
      });
    },

    // Boss Spawn: unmistakable rising summer-night giant mosquito whine ("에에에에에엥~!!")
    playBossWarning(panVal = 0) {
      if (!this.ctx || this.muted) return;
      if (this._playExternalSfx('bossSpawn', 0.96, 0.04, 1.0, panVal)) return;
      const now = this.ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        const t = now + i * 0.22;
        osc.frequency.setValueAtTime(320, t);
        osc.frequency.linearRampToValueAtTime(520, t + 0.15);
        g.gain.setValueAtTime(0.16, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.21);
      }
    },

    // Boss Phase-2 Rage (<50% HP) & Minion Summon: angry fast-vibrating mosquito tremolo!
    playBossRage(panVal = 0) {
      if (!this.ctx || this.muted) return;
      if (this._playExternalSfx('bossRage', 0.95, 0.05, 1.0, panVal)) return;
      this.playBossDash(panVal);
    },

    playBossKill() {
      if (!this.ctx || this.muted) return;
      if (this.buzzGain && this.ctx) {
        this.buzzGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.015);
      }
      if (this._playExternalSfx('bossKill', 0.98, 0.01)) return;
      const now = this.ctx.currentTime;
      this.playEMP('zap');
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        const t = now + 0.05 + i * 0.06;
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.18, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.45);
      });
    },

    playOrbitalBeam() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.35);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.75);
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.82);
    },

    playBombBlast() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      if (now - this.lastBombAt < 0.09) return;
      this.lastBombAt = now;
      if (this._playExternalSfx('bomb', 0.88, 0.06)) return;
      const sub = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sub.type = 'triangle';
      sub.frequency.setValueAtTime(240, now);
      sub.frequency.exponentialRampToValueAtTime(36, now + 0.28);
      sg.gain.setValueAtTime(0.42, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      sub.connect(sg);
      sg.connect(this.master);
      sub.start(now);
      sub.stop(now + 0.32);

      if (this.noiseBuffer) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1800, now);
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.32, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        src.connect(filter);
        filter.connect(ng);
        ng.connect(this.master);
        src.start(now);
        src.stop(now + 0.24);
      }
    },

    playMilestone() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = [659.25, 880, 1318.51];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        const t = now + i * 0.05;
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.14, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.26);
      });
    },

    playSwarmRush() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      for (let i = 0; i < 2; i++) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        const t = now + i * 0.16;
        osc.frequency.setValueAtTime(520, t);
        osc.frequency.exponentialRampToValueAtTime(880, t + 0.12);
        g.gain.setValueAtTime(0.16, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.16);
      }
    },

    // Urgent countdown tick during last 5 seconds of a Boss Time-Attack!
    playTimerTick(secLeft = 5) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      const pitch = 720 + (5 - Math.max(1, Math.min(5, secLeft))) * 130;
      osc.frequency.setValueAtTime(pitch, now);
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.07);
    },

    // Cheeky Doppler retreating mosquito whine when Boss escapes on time-up!
    playBossEscape(panVal = 0) {
      if (!this.ctx || this.muted) return;
      if (this.buzzGain && this.ctx) {
        this.buzzGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.02);
      }
      if (this._playExternalSfx('bossEscape', 0.95, 0.03, 1.0, panVal)) return;
      const now = this.ctx.currentTime;
      const notes = [440, 349.23, 261.63];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        const t = now + i * 0.11;
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 0.85, t + 0.16);
        g.gain.setValueAtTime(0.13, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.2);
      });
    },

    // Crisp Tactile Relic Selection Chord + Stamp!
    playRelicPick() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        const t = now + i * 0.045;
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.16, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.26);
      });
    },

    // Sparkling Speed-Clear Bonus fanfare when shredding a boss with >50% time remaining!
    playSpeedBonus() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = [880, 1174.66, 1567.98];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        const t = now + i * 0.055;
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.13, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    },

    // Crisp tactile UI click (Steam-grade tactile Paper & Ink feedback!)
    playUiClick(kind = 'normal') {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = kind === 'launch' ? 'triangle' : 'sine';
      if (kind === 'launch') {
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.075);
        g.gain.setValueAtTime(0.14, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      } else if (kind === 'toggle') {
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.035);
        g.gain.setValueAtTime(0.09, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      } else {
        osc.frequency.setValueAtTime(540, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.03);
        g.gain.setValueAtTime(0.085, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      }
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.1);
    },

    // Whisper-soft hover tick for zone chips & cards
    playUiHover() {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      if (this._lastHoverAt && now - this._lastHoverAt < 0.045) return;
      this._lastHoverAt = now;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(860, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.018);
      g.gain.setValueAtTime(0.032, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.025);
    },

    // Exhilarating metallic-electric COUNTER!! parry chime when interrupting a Boss Dash!
    playCounter() {
      if (!this.ctx || this.muted) return;
      if (this._playExternalSfx('counter', 0.95, 0.03)) return;
      const now = this.ctx.currentTime;
      const notes = [659.25, 1318.51, 1760.0];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = i === 0 ? 'sawtooth' : 'triangle';
        const t = now + i * 0.032;
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 1.12, t + 0.15);
        g.gain.setValueAtTime(i === 0 ? 0.15 : 0.18, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
        osc.connect(g);
        g.connect(this.sfxBus || this.master);
        osc.start(t);
        osc.stop(t + 0.21);
      });
    },

    // Steam-style shimmering Mastery Achievement unlock fanfare!
    playAchievement() {
      if (!this.ctx || this.muted) return;
      if (this._playExternalSfx('achievement', 0.92, 0.01)) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((f, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        const t = now + i * 0.055;
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.14, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
        osc.connect(g);
        g.connect(this.sfxBus || this.master);
        osc.start(t);
        osc.stop(t + 0.36);
      });
    },

    // Soft rapid counter tick for post-run receipt animated count-up
    playReceiptTick(step = 0) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520 + Math.min(12, step) * 42, now);
      g.gain.setValueAtTime(0.045, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.032);
    },
  };

  window.ZAP.Audio = AudioEngine;
})();
