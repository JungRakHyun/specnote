// ZAP 100T — Pure, Uninterrupted Airborne Swarm Engine (Zero Mid-Run Pauses, Gradual Dopamine Escalation, Locked 60 FPS)
window.ZAP = window.ZAP || {};

(function () {
  const rand = (min, max) => min + Math.random() * (max - min);
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  const Engine = {
    width: window.innerWidth,
    height: window.innerHeight,
    mode: 'home', // 'home' | 'meta' | 'playing'
    homeEnteredAt: 0,
    paused: false,
    time: 0,
    hitstop: 0,
    slowMoTimer: 0,
    shakeMag: 0,
    screenFlash: 0,
    _dnaFrac: 0,

    // Per-run receipt summary for Home Base
    run: {
      startStage: 0,
      endStage: 0,
      kills: 0,
      dnaEarned: 0,
      bossBonusDna: 0,
      bossesCleared: 0,
      maxCombo: 0,
      outcome: 'idle', // 'idle' | 'boss_escaped' | 'manual_retreat'
      bossName: '',
      bossRemainingPct: 0,
      isNewRecord: false,
    },

    mouse: {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      vx: 0,
      vy: 0,
      speed: 0,
      active: false,
      slapAnim: 0,
      quickSlapCd: 0,
      trail: [],
    },

    zapTimer: 0,
    empTimer: 0,
    spawnTimer: 0,
    orbitalTimer: 6,
    orbitAngle: 0,

    // Organic escalating cadence (silent, zero popup spam!)
    floodTimer: 6.0,
    capacitorCooldown: 24,
    solarFlareTimer: 3.5,
    capacitors: [],
    superMagnetTimer: 0,
    ionSkyBeams: [],
    meshSparks: [],
    bgmAcc: 0,

    // Combo & Overdrive
    combo: 0,
    comboTimer: 0,
    lastComboMilestone: 0,
    fever: 0,
    feverActive: false,
    feverTimer: 0,
    feverBeatAcc: 0,
    feverBeatStep: 0,

    // Entities
    mosquitoes: [],
    orbs: [],
    particles: [],
    bolts: [],
    rings: [],
    flashes: [],
    smokeWisps: [],
    inkMarks: [],
    sprayClouds: [],
    voidWells: [],
    afterimages: [],
    bossHitFlash: 0,
    texts: [],
    fallingDebris: [],
    missiles: [], // Kept empty for renderer safety
    drones: [],
    orbitalBeams: [],
    uvLamps: [],
    coils: [],
    turrets: [],
    airSpecs: [],
    breach: null, // Kept null for renderer safety

    boss: null,
    bossIncomingTimer: 0,
    stageTransition: null,
    bgCrossfade: null,
    hasInteracted: false,

    // Per-frame performance budgets (locked 60 FPS even when maxed!)
    _chainsLeft: 6,
    _novasLeft: 4,
    _boltsLeft: 8,
    _shardsLeft: 18,
    _flashesLeft: 7,
    _debrisLeft: 6,
    _ringsLeft: 5,

    voltHistory: [],
    currentVPS: 0,

    onToast: null,
    onVictory: null,
    onModeChange: null,

    _pushRing(ring, important = false) {
      if (!important) {
        if (this._ringsLeft <= 0 || this.rings.length >= 18) return;
        this._ringsLeft--;
      } else if (this.rings.length >= 22) {
        this.rings[0] = this.rings[this.rings.length - 1];
        this.rings.pop();
      }
      this.rings.push(ring);
    },

    init(width, height) {
      this.resize(width, height);
      this._initAirSpecs();
      this.rebuildStructures();
      this.mode = 'home';
      this.seedHomeAmbient();
    },

    seedHomeAmbient() {
      this.mosquitoes = [];
      this.boss = null;
      this.bossIncomingTimer = 0;
      this.stageTransition = null;
      for (let i = 0; i < 10; i++) {
        this.spawnMosquito('normal', rand(70, this.width - 70), rand(70, this.height - 70));
      }
    },

    startRun() {
      const state = window.ZAP.State;
      state.data.runsPlayed = (state.data.runsPlayed || 0) + 1;
      state.prepareRunStart();
      state.save();

      this._dnaFrac = 0;
      this.resetTransient();
      this.rebuildStructures();
      this.run = {
        startStage: 0,
        endStage: 0,
        kills: 0,
        dnaEarned: 0,
        bossBonusDna: 0,
        bossesCleared: 0,
        counters: 0,
        maxCombo: 0,
        outcome: 'idle',
        bossName: '',
        bossStageId: 0,
        bossRemainingPct: 0,
        isNewRecord: false,
      };
      this.mode = 'playing';
      this.paused = false;
      this.hasInteracted = true;
      window.ZAP.Audio.unlock();
      this.seedInitialSwarm();
      if (this.onModeChange) this.onModeChange('playing', this.run);
    },

    endRun(outcome = 'manual_retreat', extra = {}) {
      if (this.mode !== 'playing') return;
      const state = window.ZAP.State;
      const stage = state.getStage();
      const dnaMult = state.getDnaMult();

      if (this._dnaFrac >= 0.3) {
        const extraInt = Math.ceil(this._dnaFrac);
        state.data.dna += extraInt;
        state.data.totalDna += extraInt;
        this.run.dnaEarned += extraInt;
        this._dnaFrac = 0;
      }

      // Fail-forward DNA bonus proportional to boss HP removed
      let bossBonusDna = 0;
      if (outcome === 'boss_escaped' && extra.dealtRatio > 0.02) {
        bossBonusDna = Math.max(
          8,
          Math.floor((stage.bossDna || 50) * extra.dealtRatio * 0.72 * dnaMult)
        );
        state.data.dna += bossBonusDna;
        state.data.totalDna += bossBonusDna;
        this.run.dnaEarned += bossBonusDna;
      }

      this.run.endStage = state.data.stageIndex;
      this.run.outcome = outcome;
      this.run.bossName = extra.bossName || '';
      this.run.bossStageId = extra.bossStageId !== undefined ? extra.bossStageId : state.data.stageIndex;
      this.run.bossRemainingPct = extra.bossRemainingPct || 0;
      this.run.bossBonusDna = bossBonusDna;

      state.data.stageKills[state.data.stageIndex] = 0;
      state.save();

      this.resetTransient();
      this.mode = 'home';
      this.homeEnteredAt = performance.now();
      this.mouse.active = false;
      this.seedHomeAmbient();
      if (this.onModeChange) this.onModeChange('home', this.run);
    },

    openMetaScreen() {
      if (this.mode === 'playing') this.endRun('manual_retreat');
      this.mode = 'meta';
      this.mouse.active = false;
      if (this.onModeChange) this.onModeChange('meta', this.run);
    },

    openHomeScreen() {
      if (this.mode === 'playing') {
        this.endRun('manual_retreat');
        return;
      }
      this.mode = 'home';
      this.mouse.active = false;
      if (this.onModeChange) this.onModeChange('home', this.run);
    },

    returnToHomeFresh() {
      this._dnaFrac = 0;
      this.resetTransient();
      this.rebuildStructures();
      this.run.outcome = 'idle';
      this.mode = 'home';
      this.mouse.active = false;
      this.seedHomeAmbient();
      if (this.onModeChange) this.onModeChange('home', this.run);
    },

    resize(w, h) {
      this.width = Math.max(320, w);
      this.height = Math.max(320, h);
      this.rebuildStructures();
    },

    _initAirSpecs() {
      this.airSpecs = [];
      for (let i = 0; i < 32; i++) {
        this.airSpecs.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: rand(0.9, 2.0),
          vx: rand(8, 24),
          vy: rand(-7, 5),
          phase: rand(0, Math.PI * 2),
        });
      }
    },

    rebuildStructures() {
      const state = window.ZAP.State;
      const stats = state.getStats();
      const cx = this.width / 2;
      const cy = this.height / 2;
      const rx = Math.min(this.width * 0.28, 300);
      const ry = Math.min(this.height * 0.24, 200);

      this.uvLamps = [];
      for (let i = 0; i < stats.uvLampCount; i++) {
        const angle = (i / Math.max(1, stats.uvLampCount)) * Math.PI * 2 - Math.PI / 2;
        const distScale = stats.uvLampCount === 1 ? 0 : 1;
        this.uvLamps.push({
          x: cx + Math.cos(angle) * rx * distScale,
          y: cy + Math.sin(angle) * ry * distScale,
          radius: 175 + stats.uvLampCount * 22,
          phase: i * 1.4,
        });
      }

      this.coils = [];
      for (let i = 0; i < stats.coilCount; i++) {
        const angle = (i / Math.max(1, stats.coilCount)) * Math.PI * 2 + Math.PI / 4;
        const distScale = stats.coilCount === 1 ? 0.45 : 0.72;
        this.coils.push({
          x: cx + Math.cos(angle) * rx * distScale,
          y: cy + Math.sin(angle) * ry * distScale,
          radius: 78 + stats.coilCount * 8,
          angle: rand(0, Math.PI * 2),
          tickAcc: 0,
        });
      }

      this.turrets = [];
      const padX = Math.min(110, this.width * 0.13);
      const padY = Math.min(115, this.height * 0.16);
      const anchors = [
        [padX, padY + 45],
        [this.width - padX, padY + 45],
        [padX, this.height - padY],
        [this.width - padX, this.height - padY],
        [cx, padY],
      ];
      for (let i = 0; i < stats.turretCount; i++) {
        const pt = anchors[i % anchors.length];
        this.turrets.push({ x: pt[0], y: pt[1], angle: 0, cooldown: rand(0, 0.3) });
      }

      // Permanent Autonomous Mini Electric Racket Drones!
      const desiredDrones = stats.droneCount || 0;
      while (this.drones.length < desiredDrones) {
        this.drones.push({
          x: cx + rand(-140, 140),
          y: cy + rand(-100, 100),
          vx: rand(-80, 80),
          vy: rand(-80, 80),
          zapCd: rand(0, 0.2),
          phase: rand(0, Math.PI * 2),
        });
      }
      if (this.drones.length > desiredDrones) this.drones.length = desiredDrones;
    },

    seedInitialSwarm() {
      this.mosquitoes = [];
      this.boss = null;
      this.bossIncomingTimer = 0;
      this.stageTransition = null;
      const stage = window.ZAP.State.getStage();
      const initCount = stage.id === 0 ? 9 : Math.min(34, Math.floor(stage.baseCap * 0.35));
      for (let i = 0; i < initCount; i++) {
        this.spawnMosquito('normal', rand(95, this.width - 95), rand(95, this.height - 95));
      }
    },

    resetTransient() {
      this.combo = 0;
      this.comboTimer = 0;
      this.lastComboMilestone = 0;
      this.fever = 0;
      this.feverActive = false;
      this.feverTimer = 0;
      this.capacitorCooldown = 24;
      this.capacitors = [];
      this.bossIncomingTimer = 0;
      this.stageTransition = null;
      this.bgCrossfade = null;
      this.slowMoTimer = 0;
      this.superMagnetTimer = 0;
      this.ionSkyBeams = [];
      this.meshSparks = [];
      this.empTimer = 0;
      this.orbs = [];
      this.bolts = [];
      this.particles = [];
      this.rings = [];
      this.flashes = [];
      this.smokeWisps = [];
      this.inkMarks = [];
      this.sprayClouds = [];
      this.voidWells = [];
      this.afterimages = [];
      this.bossHitFlash = 0;
      this.texts = [];
      this.fallingDebris = [];
      this.orbitalBeams = [];
      this.voltHistory = [];
      this.currentVPS = 0;
      this.dmgHistory = [];
      this.currentDPS = 0;
      document.body.classList.remove('fever-active');
    },

    // Seamless Single-Map Zone Transition — ZERO pause, ZERO field wipe!
    switchStage(newStageIdx) {
      const state = window.ZAP.State;
      if (newStageIdx < 0 || newStageIdx >= window.ZAP.CONFIG.STAGES.length) return;
      const prevIdx = state.data.stageIndex;
      if (prevIdx === newStageIdx) return;

      state.data.stageIndex = newStageIdx;
      state.invalidateStats();
      state.save();

      this.bossIncomingTimer = 0;
      this.stageTransition = null;

      const stage = state.getStage();
      const stageLabel = window.ZAP.I18N ? window.ZAP.I18N.stageName(stage) : stage.name;
      this.bgCrossfade = {
        fromId: prevIdx,
        toId: newStageIdx,
        t: 0,
        dur: 1.0,
        label: `ZONE ${stage.id + 1} · ${stageLabel}`,
      };

      // Gently pour fresh mosquitoes from the edges onto the continuous field
      const stats = state.getStats();
      const addCount = Math.min(16, Math.max(6, stats.maxMosquitoes - this.mosquitoes.length));
      for (let i = 0; i < addCount; i++) {
        this.spawnMosquito(i % 5 === 0 ? 'fat' : 'normal');
      }

      this.screenFlash = 0.16;
      this.addShake(4);
      this._toast(`ZONE ${stage.id + 1} · ${stageLabel}`, 'gold');
    },

    setCursor(x, y) {
      const dx = x - this.mouse.x;
      const dy = y - this.mouse.y;
      this.mouse.vx = dx;
      this.mouse.vy = dy;
      this.mouse.speed = Math.min(130, Math.hypot(dx, dy));
      this.mouse.x = x;
      this.mouse.y = y;
      this.mouse.active = true;
      if (!this.hasInteracted) {
        this.hasInteracted = true;
        const hint = document.getElementById('onboarding-hint');
        if (hint) hint.classList.add('fade-out');
      }
    },

    // Zero Dead Clicks: Super Pulse when ready, crisp Snap-Slap while recharging!
    triggerPulse(forceSuperOnly = false) {
      if (this.paused || this.mode !== 'playing') return;
      window.ZAP.Audio.unlock();

      const stats = window.ZAP.State.getStats();
      const weapon = stats.weapon;

      if (this.empTimer > 0) {
        if (forceSuperOnly || this.mouse.quickSlapCd > 0) return;
        this.mouse.quickSlapCd = 0.14;
        this.mouse.slapAnim = 0.65;
        const quickR = stats.zapRadius * (this.feverActive ? 1.45 : 1.12);
        const quickDmg = stats.baseDamage * 1.65 * (this.feverActive ? 1.6 : 1);

        window.ZAP.Audio.playHit(weapon.soundType, this.combo, false, false);
        this.addShake(2.5);
        this._pushRing({
          x: this.mouse.x, y: this.mouse.y, r: 10, maxR: quickR,
          life: 0.16, maxLife: 0.16, color: weapon.tier >= 3 ? '#ffca00' : '#141414',
          width: 2.2, isSpiky: weapon.tier <= 1,
        }, true);

        for (const m of this.mosquitoes) {
          if (m.dead) continue;
          if (Math.hypot(m.x - this.mouse.x, m.y - this.mouse.y) <= quickR + m.radius) {
            const isCrit = this.feverActive || Math.random() < stats.critChance + 0.12;
            this.damageMosquito(
              m,
              quickDmg * (isCrit ? stats.critMult : 1),
              isCrit,
              weapon.tier >= 3 ? 'electric' : weapon.soundType,
              this.mouse.x,
              this.mouse.y
            );
          }
        }
        return;
      }

      this.empTimer = stats.empCooldown;
      this.mouse.slapAnim = 1;

      const radius = stats.empRadius * (this.feverActive ? 1.25 : 1);
      const dmg = stats.empDamage * (this.feverActive ? 1.85 : 1);

      window.ZAP.Audio.playEMP(weapon.soundType);
      this.addShake(weapon.tier >= 3 ? 8.5 : 6);

      this._pushRing({
        x: this.mouse.x, y: this.mouse.y, r: 14, maxR: radius,
        life: 0.3, maxLife: 0.3, color: weapon.tier >= 3 ? '#ffca00' : '#141414',
        width: weapon.tier >= 3 ? 4.5 : 3.2, isSpiky: weapon.tier <= 1,
      }, true);

      const sfxWord = weapon.sfxWords ? weapon.sfxWords[Math.floor(Math.random() * weapon.sfxWords.length)] : '짝!';
      this.spawnText(this.mouse.x, this.mouse.y - 34, sfxWord, weapon.tier >= 3 ? '#ffca00' : '#e5383b', 19, true);

      // Signature Weapon Specials on Slam!
      if (weapon.tier === 2) {
        // T3 Bug Spray: Lingering cyan toxic mist cloud dealing continuous DoT + slow!
        if (this.sprayClouds.length >= 4) this.sprayClouds.shift();
        this.sprayClouds.push({
          x: this.mouse.x, y: this.mouse.y,
          r: Math.min(135, radius * 0.85),
          life: 1.35, maxLife: 1.35, tickAcc: 0,
          dps: stats.baseDamage * 0.55,
        });
      } else if (weapon.tier === 8) {
        // T9 Void Hole: Ink-black gravitational singularity pulling mosquitoes inward before imploding!
        if (this.voidWells.length >= 2) this.voidWells.shift();
        this.voidWells.push({
          x: this.mouse.x, y: this.mouse.y,
          r: Math.min(220, radius * 1.15),
          life: 0.95, maxLife: 0.95,
          burstDmg: dmg * 1.1,
        });
      } else if (weapon.tier === 9) {
        // T10 Solar Core: Dual golden flare shockwave + radial sky-ion lances!
        this._pushRing({
          x: this.mouse.x, y: this.mouse.y, r: 24, maxR: radius * 1.32,
          life: 0.36, maxLife: 0.36, color: '#e5383b', width: 3.4, isSpiky: true,
        }, true);
        for (let k = 0; k < 5; k++) {
          const ka = (k / 5) * Math.PI * 2 + this.time;
          if (this.ionSkyBeams.length < 24) {
            this.ionSkyBeams.push({ x: this.mouse.x + Math.cos(ka) * radius * 0.6, y: this.mouse.y + Math.sin(ka) * radius * 0.6, life: 0.22, maxLife: 0.22 });
          }
        }
      }

      const pCount = weapon.tier === 2 ? 20 : 12;
      for (let i = 0; i < pCount; i++) {
        const a = (i / pCount) * Math.PI * 2 + rand(-0.15, 0.15);
        const spd = rand(110, 300);
        this.particles.push({
          x: this.mouse.x, y: this.mouse.y,
          vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
          r: weapon.tier === 2 ? rand(4, 8) : rand(2, 3.8),
          life: rand(0.2, 0.4), maxLife: 0.4,
          color: weapon.tier === 2 ? '#0096c7' : weapon.tier >= 3 ? '#ffca00' : '#141414',
          kind: weapon.tier === 2 ? 'mist' : 'spark',
        });
      }

      for (const m of this.mosquitoes) {
        if (m.dead) continue;
        if (Math.hypot(m.x - this.mouse.x, m.y - this.mouse.y) <= radius + m.radius) {
          // Z4 Boss Emerald Carapace SHIELD BREAK!! — Slam shatters carapace for 2.5x crit + stun!
          if (m.type === 'boss' && m.shieldTimer > 0) {
            m.shieldTimer = 0;
            m.stunTimer = Math.max(m.stunTimer || 0, 0.95);
            this.hitstop = 0.045;
            this.screenFlash = 0.2;
            this.addShake(12);
            window.ZAP.Audio.playCounter();
            this._pushRing({
              x: m.x, y: m.y, r: 18, maxR: 165, life: 0.36, maxLife: 0.36, color: '#10b981', width: 5.0, isSpiky: true,
            }, true);
            this.spawnText(m.x, m.y - m.radius - 20, window.ZAP.t('calloutShieldBreak'), '#10b981', 22, true);
            this.damageMosquito(
              m,
              dmg * stats.critMult * 2.5,
              true,
              'electric',
              this.mouse.x,
              this.mouse.y
            );
            continue;
          }
          // Skill-rewarding Boss Dash COUNTER!! Parry — interrupts telegraph, stuns 1.25s, 2.5x crit burst!
          if (m.type === 'boss' && m.dashTelegraph > 0) {
            m.dashTelegraph = 0;
            m.stunTimer = 1.25;
            m.dashTimer = Math.max(m.dashTimer, 2.2);
            this.hitstop = 0.045;
            this.screenFlash = 0.18;
            this.addShake(11);
            this.run.counters = (this.run.counters || 0) + 1;
            window.ZAP.State.data.totalCounters = (window.ZAP.State.data.totalCounters || 0) + 1;
            window.ZAP.Audio.playCounter();
            this._pushRing({
              x: m.x, y: m.y, r: 16, maxR: 160, life: 0.34, maxLife: 0.34, color: '#0096c7', width: 4.8, isSpiky: true,
            }, true);
            this.spawnText(m.x, m.y - m.radius - 18, window.ZAP.t('calloutCounter'), '#0096c7', 23, true);
            this.damageMosquito(
              m,
              dmg * stats.critMult * 2.5 * (stats.counterBombBonus || 1),
              true,
              'electric',
              this.mouse.x,
              this.mouse.y
            );
            this._checkAchievements();
            continue;
          }
          const isCrit = this.feverActive || Math.random() < stats.critChance + 0.18;
          this.damageMosquito(
            m,
            dmg * (isCrit ? stats.critMult : 1),
            isCrit,
            weapon.tier >= 3 ? 'electric' : weapon.soundType,
            this.mouse.x,
            this.mouse.y
          );
        }
      }
    },

    triggerEvolutionBurst() {
      const w = window.ZAP.State.getWeaponTier();
      const x = this.mouse.active ? this.mouse.x : this.width / 2;
      const y = this.mouse.active ? this.mouse.y : this.height / 2;
      this.screenFlash = 0.2;
      this.addShake(8);
      this._pushRing({
        x, y, r: 12, maxR: 185, life: 0.42, maxLife: 0.42, color: '#ffca00', width: 5, isSpiky: true,
      }, true);
      this.spawnText(x, y - 40, `${window.ZAP.I18N ? window.ZAP.I18N.weaponName(w) : w.name}!`, '#ffca00', 22, true);
    },

    summonBoss() {
      if (this.boss && !this.boss.dead) return;
      const state = window.ZAP.State;
      const stage = state.getStage();
      const protocol = state.getProtocol();
      const protoBossHpMult = Math.pow(2.4, protocol - 1);
      const bossHp = Math.floor(stage.bossHp * protoBossHpMult);
      const bossLimit = (stage.bossTimeLimit || 14) + state.getBossTimeBonus();
      const bossRadii = [36, 38, 40, 44, 45, 48];
      const boss = {
        id: Math.random(),
        type: 'boss',
        stageId: stage.id,
        x: this.width / 2,
        y: -64,
        vx: rand(-36, 36),
        vy: Math.max(580, this.height * 0.72),
        radius: bossRadii[stage.id] || 38,
        hp: bossHp,
        maxHp: bossHp,
        timeLimit: bossLimit,
        timeLeft: bossLimit,
        enterTimer: 0.45,
        lastWarnSec: 6,
        phase2: false,
        escaping: false,
        escapeTimer: 0,
        escapeMeta: null,
        voltBase: 45,
        wingPhase: 0,
        hoverPhase: 0,
        curveRate: 0,
        hitFlash: 0,
        electricShock: 0,
        slowTimer: 0,
        stunTimer: 0,
        dashTimer: 1.5,
        dashTelegraph: 0,
        dashTargetX: this.width / 2,
        dashTargetY: this.height / 2,
        spawnMinionTimer: 2.9,
        trail: [],
        dead: false,
      };
      this.mosquitoes.push(boss);
      this.boss = boss;
      this.addShake(9);
      this.screenFlash = 0.14;
      const bName = window.ZAP.I18N ? window.ZAP.I18N.bossName(stage) : stage.bossName;
      this._toast(window.ZAP.t('toastBossSpawn', { name: bName }), 'boss');
    },

    spawnMosquito(type = 'normal', forceX = null, forceY = null) {
      const state = window.ZAP.State;
      const stage = state.getStage();
      const protoHp = Math.pow(2.1, state.getProtocol() - 1);
      const margin = 40;
      let x = forceX;
      let y = forceY;
      if (x === null || y === null) {
        const edge = Math.floor(Math.random() * 4);
        if (edge === 0) { x = rand(margin, this.width - margin); y = -18; }
        else if (edge === 1) { x = this.width + 18; y = rand(margin, this.height - margin); }
        else if (edge === 2) { x = rand(margin, this.width - margin); y = this.height + 18; }
        else { x = -18; y = rand(margin, this.height - margin); }
      }

      let hp = 12 * stage.hpMult * protoHp;
      let radius = 11.5;
      let speed = rand(82, 136);
      let voltBase = 2;

      if (type === 'fat') {
        hp = 36 * stage.hpMult * protoHp;
        radius = 16;
        speed = rand(48, 76);
        voltBase = 9;
      } else if (type === 'golden') {
        hp = 22 * stage.hpMult * protoHp;
        radius = 13;
        speed = rand(152, 210);
        voltBase = 2;
      } else if (type === 'bomb') {
        hp = 15 * stage.hpMult * protoHp;
        radius = 14.5;
        speed = rand(72, 110);
        voltBase = 6;
      } else if (type === 'swarm') {
        hp = 7 * stage.hpMult * protoHp;
        radius = 8.5;
        speed = rand(96, 148);
        voltBase = 1.6;
      }

      const angle = Math.atan2(this.height / 2 - y + rand(-190, 190), this.width / 2 - x + rand(-190, 190));
      this.mosquitoes.push({
        id: Math.random(),
        type,
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        baseSpeed: speed,
        radius,
        hp, maxHp: hp,
        voltBase,
        wingPhase: rand(0, Math.PI * 2),
        hoverPhase: rand(0, Math.PI * 2),
        depthScale: rand(0.9, 1.12),
        curveRate: rand(-2.6, 2.6),
        turnTimer: rand(0.35, 1.1),
        dartTimer: rand(0.6, 2.0),
        hitFlash: 0,
        slowTimer: 0,
        trail: [],
        dead: false,
      });
    },

    spawnSwarmCluster(extraSize) {
      const cx = rand(120, this.width - 120);
      const cy = rand(110, this.height - 110);
      const count = 8 + extraSize;
      for (let i = 0; i < count; i++) {
        this.spawnMosquito('swarm', cx + rand(-50, 50), cy + rand(-50, 50));
      }
      this._pushRing({
        x: cx, y: cy, r: 10, maxR: 56, life: 0.3, maxLife: 0.3, color: '#e5383b', width: 2, isSpiky: false,
      });
    },

    // Quiet, organic "와르르!" flowing wave floods in Z3+ (zero noisy banners!)
    spawnCascadingFlood(maxPop) {
      const stage = window.ZAP.State.getStage();
      const stats = window.ZAP.State.getStats();
      const room = maxPop - this.mosquitoes.length;
      if (room < 6) return;

      const targetCount = Math.min(room, Math.floor((stage.floodSize || 12) * stats.floodScale));
      const fromLeft = Math.random() < 0.5;
      const baseY = rand(110, this.height - 110);
      const dirX = fromLeft ? 1 : -1;
      for (let i = 0; i < targetCount; i++) {
        const kind = i === Math.floor(targetCount / 2) && stage.id >= 2 && Math.random() < 0.45
          ? 'bomb'
          : (Math.random() < 0.14 ? 'fat' : 'swarm');
        const sx = (fromLeft ? -14 : this.width + 14) - dirX * rand(0, 95);
        const sy = clamp(baseY + rand(-68, 68), 60, this.height - 60);
        this.spawnMosquito(kind, sx, sy);
        const m = this.mosquitoes[this.mosquitoes.length - 1];
        if (m) {
          m.vx = dirX * rand(135, 210);
          m.vy = rand(-40, 40);
        }
      }
    },

    // Silent drifting 220V Overcharge Orb (Z4+, touch it to chain-zap the whole screen!)
    spawnCapacitor() {
      const fromLeft = Math.random() < 0.5;
      this.capacitors.push({
        x: fromLeft ? -20 : this.width + 20,
        y: rand(140, this.height - 140),
        vx: (fromLeft ? 1 : -1) * rand(58, 84),
        vy: rand(-14, 14),
        r: 18,
        phase: rand(0, Math.PI * 2),
        life: 16,
      });
    },

    detonateCapacitor(cap) {
      const stats = window.ZAP.State.getStats();
      window.ZAP.Audio.playCapacitorBlast();
      this.addShake(12);
      this.screenFlash = 0.22;
      this.superMagnetTimer = 3.5;

      if (!this.feverActive && window.ZAP.State.isOverdriveUnlocked()) {
        this.fever = Math.min(100, this.fever + 35);
        if (this.fever >= 100) this.activateFever();
      }

      this._pushRing({
        x: cap.x, y: cap.y, r: 16, maxR: Math.max(this.width, this.height) * 0.62,
        life: 0.44, maxLife: 0.44, color: '#ffca00', width: 5.2, isSpiky: true,
      }, true);
      this.spawnText(cap.x, cap.y - 24, window.ZAP.t('calloutCap'), '#ffca00', 22, true);

      const targets = this.mosquitoes.filter((m) => !m.dead);
      for (const m of targets) {
        this.damageMosquito(m, stats.baseDamage * 4.5, true, 'electric', cap.x, cap.y, false);
      }
    },

    getComboMultiplier() {
      const stats = window.ZAP.State.getStats();
      return Math.min(stats.comboMaxMult, 1 + this.combo * 0.045);
    },

    addShake(amount) {
      if (!window.ZAP.State.data.settings.shake) return;
      this.shakeMag = Math.min(15, Math.max(this.shakeMag, amount));
    },

    spawnInkMark(x, y, kind = 'splat', scale = 1) {
      const drops = [];
      const count = kind === 'boss_crater' ? 9 : kind === 'scorch' ? 5 : 4;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + rand(-0.35, 0.35);
        const d = rand(5, kind === 'boss_crater' ? 36 : 15) * scale;
        drops.push({ dx: Math.cos(a) * d, dy: Math.sin(a) * d, r: rand(1.1, kind === 'boss_crater' ? 4.4 : 2.5) * scale });
      }
      const mark = {
        x, y, kind, scale,
        rot: rand(0, Math.PI * 2),
        drops,
        life: kind === 'boss_crater' ? 4.4 : 2.5,
        maxLife: kind === 'boss_crater' ? 4.4 : 2.5,
      };
      if (this.inkMarks.length >= 26) {
        this.inkMarks.shift();
      }
      this.inkMarks.push(mark);
    },

    spawnText(x, y, text, color = '#141414', size = 13, isComic = false) {
      if (!window.ZAP.State.data.settings.showNumbers) return;
      const maxTexts = isComic ? 12 : 8;
      if (this.texts.length >= maxTexts) {
        if (!isComic) return;
        this.texts.shift();
      }
      let tx = x + rand(-12, 12);
      let ty = y + rand(-8, 8);
      const last = this.texts[this.texts.length - 1];
      if (last) {
        const dx = last.x - tx;
        const dy = last.y - ty;
        if (dx * dx + dy * dy < 676) {
          ty -= 18;
          tx += rand(-18, 18);
        }
      }
      this.texts.push({
        x: tx, y: ty,
        vy: isComic ? rand(-32, -52) : rand(-46, -68),
        text, color, size, isComic,
        rot: isComic ? rand(-0.14, 0.14) : 0,
        age: 0,
        life: isComic ? 0.52 : 0.44,
        maxLife: isComic ? 0.52 : 0.44,
      });
    },

    spawnFlash(x, y, size = 18, color = '#ffca00', kind = 'star') {
      if (this._flashesLeft <= 0 || this.flashes.length >= 18) return;
      this._flashesLeft--;
      this.flashes.push({
        x, y, size, color, kind,
        rot: rand(0, Math.PI * 2),
        life: 0.1, maxLife: 0.1,
      });
    },

    spawnSmokeWisp(x, y, scale = 1) {
      if (this.smokeWisps.length >= 14) return;
      this.smokeWisps.push({
        x: x + rand(-4, 4), y: y + rand(-4, 4),
        vx: rand(-10, 10), vy: rand(-38, -22),
        amp: rand(5, 11) * scale, phase: rand(0, Math.PI * 2),
        len: rand(14, 24) * scale, life: rand(0.5, 0.78), maxLife: 0.78,
      });
    },

    _buildFractalPath(x1, y1, x2, y2, depth = 2, spread = 0.24) {
      let pts = [{ x: x1, y: y1 }, { x: x2, y: y2 }];
      let curSpread = spread;
      for (let d = 0; d < depth; d++) {
        const next = [pts[0]];
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const mx = (a.x + b.x) * 0.5;
          const my = (a.y + b.y) * 0.5;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const off = (Math.random() - 0.5) * 2 * len * curSpread;
          next.push({ x: mx + nx * off, y: my + ny * off });
          next.push(b);
        }
        pts = next;
        curSpread *= 0.62;
      }
      return pts;
    },

    spawnBolt(x1, y1, x2, y2, color = '#ffca00', width = 2.8, force = false) {
      if (!force) {
        if (this._boltsLeft <= 0 || this.bolts.length >= 28) return;
        this._boltsLeft--;
      } else if (this.bolts.length >= 34) {
        this.bolts[0] = this.bolts[this.bolts.length - 1];
        this.bolts.pop();
      }
      const dx = x2 - x1;
      const dy = y2 - y1;
      const distSq = dx * dx + dy * dy;
      const depth = distSq > 14400 && this.bolts.length < 14 ? 3 : 2;
      const pts = this._buildFractalPath(x1, y1, x2, y2, depth, 0.23);

      const forks = [];
      if (distSq > 3600 && pts.length >= 5 && this.bolts.length < 18) {
        const idx = 1 + Math.floor(Math.random() * (pts.length - 2));
        const origin = pts[idx];
        const baseAng = Math.atan2(dy, dx) + (Math.random() < 0.5 ? 1 : -1) * rand(0.45, 1.0);
        const fLen = Math.sqrt(distSq) * rand(0.18, 0.3);
        forks.push(this._buildFractalPath(origin.x, origin.y, origin.x + Math.cos(baseAng) * fLen, origin.y + Math.sin(baseAng) * fLen, 1, 0.26));
      }

      this.bolts.push({
        pts, forks, color, width, endX: x2, endY: y2,
        life: 0.14, maxLife: 0.14,
      });
    },

    spawnMidAirDebris(x, y, kind, isBloody = false, scale = 1) {
      if (this._debrisLeft <= 0 || this.fallingDebris.length >= 28) return;
      this._debrisLeft--;
      const count = kind === 'scorch' ? 2 : 1;
      for (let i = 0; i < count; i++) {
        this.fallingDebris.push({
          x: x + rand(-6, 6), y: y + rand(-6, 6),
          vx: rand(-55, 55), vy: rand(-75, -15),
          rot: rand(0, Math.PI * 2), vrot: rand(-9, 9),
          kind: i === 0 ? 'wing' : kind === 'scorch' ? 'ash' : (isBloody ? 'drop' : 'wing'),
          scale: scale * rand(0.8, 1.2),
          life: rand(0.55, 0.9), maxLife: 0.9,
        });
      }
    },

    damageMosquito(m, dmg, isCrit, sourceKind, srcX, srcY, allowChain = true) {
      if (!m || m.dead || m.escaping) return;
      const stats = window.ZAP.State.getStats();
      const weapon = stats.weapon;

      if (m.type === 'boss') {
        dmg *= stats.bossDamageMult;
        if (m.shieldTimer > 0 && sourceKind !== 'electric') dmg *= 0.45;
        else if (m.shieldTimer > 0) dmg *= 0.55;
      }

      m.hp -= dmg;
      m.hitFlash = 0.11;
      if (m.type === 'boss' && (isCrit || dmg >= m.maxHp * 0.032)) {
        this.bossHitFlash = 0.14;
      }
      if (!this.dmgHistory) this.dmgHistory = [];
      this.dmgHistory.push({ t: this.time, d: dmg });

      // Z4 Amazon Titan Boss Signature: Emerald Carapace Shield at 65% HP!
      if (m.type === 'boss' && m.stageId === 3 && !m.shieldUsed && m.hp > 0 && m.hp <= m.maxHp * 0.65) {
        m.shieldUsed = true;
        m.shieldTimer = 4.6;
        this.addShake(6);
        this._pushRing({
          x: m.x, y: m.y, r: 16, maxR: 120, life: 0.32, maxLife: 0.32, color: '#10b981', width: 4.2, isSpiky: false,
        }, true);
        this.spawnText(m.x, m.y - 50, window.ZAP.t('calloutShieldUp'), '#10b981', 17, true);
      }

      if (m.type === 'boss' && !m.phase2 && m.hp > 0 && m.hp <= m.maxHp * 0.5) {
        m.phase2 = true;
        m.dashTimer = Math.min(m.dashTimer, 0.25);
        this.addShake(7);
        const bossPan = ((m.x / Math.max(1, this.width)) * 2 - 1) * 0.72;
        window.ZAP.Audio.playBossRage(bossPan);
        this._pushRing({
          x: m.x, y: m.y, r: 18, maxR: 130, life: 0.34, maxLife: 0.34, color: '#e5383b', width: 4.0, isSpiky: true,
        }, true);
        this.spawnText(m.x, m.y - 46, window.ZAP.t('calloutRage'), '#e5383b', 19, true);
        // Z6 Omega Giga Adidas Signature: drops a 220V Overcharge Capacitor mid-duel!
        if (m.stageId === 5 && this.capacitors.length < 2) {
          this.spawnCapacitor();
        }
      }

      if (sourceKind === 'electric' || sourceKind === 'laser' || sourceKind === 'plasma') {
        m.electricShock = 0.16;
        const boltColor = isCrit ? '#ffca00' : sourceKind === 'laser' ? '#e5383b' : '#0096c7';
        this.spawnBolt(srcX, srcY, m.x, m.y, boltColor, isCrit ? 3.2 : 2.3);
        if (weapon.tier >= 6 && sourceKind === 'plasma' && this.ionSkyBeams.length < 22) {
          this.ionSkyBeams.push({ x: m.x, y: m.y, life: 0.16, maxLife: 0.16 });
        }
        if (weapon.tier >= 3 && weapon.tier <= 4 && this.meshSparks.length < 18) {
          this.meshSparks.push({ x: m.x, y: m.y, life: 0.14, maxLife: 0.14 });
        }
      } else if (sourceKind === 'spray') {
        m.dizzyTimer = 0.55;
      } else if (sourceKind === 'slap' || sourceKind === 'smack') {
        this._pushRing({
          x: m.x, y: m.y, r: 4, maxR: isCrit ? 26 : 17, life: 0.15, maxLife: 0.15,
          color: isCrit ? '#e5383b' : '#141414', width: 2.0, isSpiky: true,
        });
      }

      if (allowChain && this._chainsLeft > 0 && stats.chainJumps > 0 && (sourceKind === 'electric' || sourceKind === 'plasma' || weapon.tier >= 3)) {
        this._chainsLeft--;
        this._triggerChainLightning(m, dmg * stats.chainDmgRatio, stats.chainJumps, stats.chainRange, stats.chainBranches);
      }

      if (m.hp <= 0) {
        this.killMosquito(m, isCrit);
      } else {
        window.ZAP.Audio.playHit(sourceKind === 'electric' ? 'zap' : weapon.soundType, this.combo, isCrit, false);
        if (m.type === 'boss' || isCrit) {
          this.spawnText(m.x, m.y - m.radius, window.ZAP.formatNum(dmg), isCrit ? '#e5383b' : '#141414', isCrit ? 14 : 11);
        }
      }
    },

    // O(N) Zero-Allocation Distance-Squared Chain Lightning
    _triggerChainLightning(origin, dmg, maxJumps, range, branches) {
      const stats = window.ZAP.State.getStats();
      const visited = new Set([origin.id]);
      let frontier = [origin];
      let jumpsLeft = Math.min(8, maxJumps);
      const rangeSq = range * range;
      const mosqs = this.mosquitoes;
      const mLen = mosqs.length;

      while (jumpsLeft > 0 && frontier.length > 0) {
        const nextFrontier = [];
        for (let fi = 0; fi < frontier.length; fi++) {
          if (jumpsLeft <= 0) break;
          const curr = frontier[fi];
          const cx = curr.x;
          const cy = curr.y;

          let b1 = null, d1 = rangeSq;
          let b2 = null, d2 = rangeSq;
          for (let i = 0; i < mLen; i++) {
            const other = mosqs[i];
            if (other.dead || visited.has(other.id)) continue;
            const dx = other.x - cx;
            const dy = other.y - cy;
            const dSq = dx * dx + dy * dy;
            if (dSq < d1) {
              b2 = b1; d2 = d1;
              b1 = other; d1 = dSq;
            } else if (branches > 1 && dSq < d2) {
              b2 = other; d2 = dSq;
            }
          }

          const picks = b2 && branches > 1 && jumpsLeft > 1 ? [b1, b2] : b1 ? [b1] : [];
          for (let k = 0; k < picks.length && jumpsLeft > 0; k++) {
            const target = picks[k];
            visited.add(target.id);
            jumpsLeft--;

            const chainIsCrit = stats.chainCritLevel > 0 && (this.feverActive || Math.random() < stats.critChance);
            const hitDmg = chainIsCrit ? dmg * (1.8 + stats.chainCritLevel * 0.45) : dmg;
            this.spawnBolt(cx, cy, target.x, target.y, chainIsCrit ? '#ffca00' : '#0096c7', chainIsCrit ? 2.8 : 2.0);

            target.hp -= hitDmg;
            target.hitFlash = 0.1;
            if (target.hp <= 0) {
              this.killMosquito(target, chainIsCrit);
            }
            nextFrontier.push(target);
          }
        }
        frontier = nextFrontier;
        dmg *= 0.9;
      }
    },

    killMosquito(m, isCrit) {
      if (m.dead) return;
      m.dead = true;

      const state = window.ZAP.State;
      const stats = state.getStats();
      const weapon = stats.weapon;
      const stage = state.getStage();

      this.combo++;
      this.comboTimer = stats.comboDecayTime;
      if (this.combo > this.run.maxCombo) this.run.maxCombo = this.combo;
      if (this.combo > state.data.maxCombo) state.data.maxCombo = this.combo;
      for (const tier of [50, 100, 250, 500]) {
        if (this.combo === tier && this.lastComboMilestone < tier) {
          this.lastComboMilestone = tier;
          window.ZAP.Audio.playMilestone();
          this.spawnText(this.mouse.x, this.mouse.y - 44, `${tier} COMBO!`, '#ffca00', 21, true);
        }
      }

      // Overdrive wakes up naturally from Zone 2 onward! Fast kinetic swiping charges +25% faster!
      if (state.isOverdriveUnlocked() && !this.feverActive) {
        const swipeBonus = this.mouse.speed > 26 ? 1.25 : 1;
        const gain = (m.type === 'boss' ? 45 : m.type === 'golden' ? 24 : m.type === 'bomb' ? 14 : m.type === 'fat' ? 6 : 2.2) * stats.feverChargeMult * swipeBonus;
        this.fever = Math.min(100, this.fever + gain);
        if (this.fever >= 100) this.activateFever();
      }
      // Golden kill triggers a juicy 2.2s full-screen Volt vacuum frenzy!
      if (m.type === 'golden') {
        this.superMagnetTimer = Math.max(this.superMagnetTimer, 2.2);
      }

      const popMult = m.type === 'boss' ? 28 : m.type === 'fat' ? 3 : m.type === 'golden' ? 6 : m.type === 'bomb' ? 4 : 1;
      state.data.totalKills++;
      this.run.kills++;
      state.data.totalPopKilled += stats.popPerKill * popMult;
      state.data.stageKills[state.data.stageIndex] = (state.data.stageKills[state.data.stageIndex] || 0) + 1;

      // Permanent DNA Extraction on every kill!
      if (m.type !== 'boss') {
        const spDnaMult = m.type === 'golden' ? 6 : m.type === 'fat' ? 2.6 : m.type === 'bomb' ? 3 : m.type === 'swarm' ? 0.6 : 1;
        this._dnaFrac += (stage.dnaBase || 0.85) * spDnaMult * state.getDnaMult();
        if (this._dnaFrac >= 1) {
          const gained = Math.floor(this._dnaFrac);
          this._dnaFrac -= gained;
          state.data.dna += gained;
          state.data.totalDna += gained;
          this.run.dnaEarned += gained;
        }
      }

      if (!state.data.victoryShown && state.data.totalPopKilled >= window.ZAP.CONFIG.TARGET_POPULATION) {
        state.data.victoryShown = true;
        state.save();
        if (this.onVictory) this.onVictory();
      }

      // Smooth Boss arrival trigger (short 0.45s anticipation beat, zero popup banners!)
      const quota = state.getEffectiveBossQuota(state.data.stageIndex);
      if (
        m.type !== 'boss' &&
        !this.boss &&
        this.bossIncomingTimer <= 0 &&
        !this.stageTransition &&
        state.data.stageKills[state.data.stageIndex] >= quota
      ) {
        this.bossIncomingTimer = 0.45;
        window.ZAP.Audio.playBossWarning();
      }

      const debrisKind = weapon.tier >= 3 ? 'scorch' : 'slap';
      this.spawnMidAirDebris(m.x, m.y, debrisKind, m.type === 'fat', m.type === 'boss' ? 2.2 : 1);

      const flashCol = m.type === 'golden' ? '#ffca00'
        : m.type === 'fat' || m.type === 'bomb' ? '#e5383b'
        : weapon.tier >= 3 ? (isCrit ? '#ffca00' : '#38bdf8')
        : '#ffffff';
      const flashKind = weapon.tier === 2 ? 'puff' : weapon.tier >= 3 ? 'cross' : 'star';
      this.spawnFlash(m.x, m.y, (m.type === 'boss' ? 54 : isCrit ? 24 : 15), flashCol, flashKind);

      if (weapon.tier >= 3) {
        this.spawnSmokeWisp(m.x, m.y, m.type === 'boss' ? 1.8 : 1.0);
      }

      // Volatile Bomb Mosquito chain blast (Z3+)
      if (m.type === 'bomb') {
        const blastR = 165;
        window.ZAP.Audio.playBombBlast();
        this.addShake(10);
        this.screenFlash = 0.12;
        this._pushRing({
          x: m.x, y: m.y, r: 12, maxR: blastR, life: 0.32, maxLife: 0.32, color: '#ffca00', width: 4.8, isSpiky: true,
        }, true);
        this.spawnText(m.x, m.y - 18, window.ZAP.t('calloutBomb'), '#e5383b', 18, true);
        for (const other of this.mosquitoes) {
          if (other.dead || other.id === m.id) continue;
          const dx = other.x - m.x;
          const dy = other.y - m.y;
          const rr = blastR + other.radius;
          if (dx * dx + dy * dy <= rr * rr) {
            if (other.type === 'boss') {
              other.stunTimer = Math.max(other.stunTimer || 0, 0.45);
              window.ZAP.State.data.bombBossHits = (window.ZAP.State.data.bombBossHits || 0) + 1;
              this.spawnText(other.x, other.y - other.radius - 14, window.ZAP.t('calloutBombBoss'), '#ffca00', 18, true);
              this.damageMosquito(other, stats.baseDamage * 6.5 * (stats.counterBombBonus || 1), true, 'electric', m.x, m.y, false);
              this._checkAchievements();
            } else {
              this.damageMosquito(other, stats.baseDamage * 4.2, true, 'electric', m.x, m.y, false);
            }
          }
        }
      }

      // Volt calculation
      const comboMult = this.getComboMultiplier();
      const feverMult = this.feverActive ? 2 : 1;
      let totalVolts = m.voltBase * stats.voltMult * comboMult * feverMult;
      if (m.type === 'golden') totalVolts *= stats.goldenRewardMult;
      if (m.type === 'boss') totalVolts *= stats.bossVoltMult;

      const rawOrbCount = m.type === 'boss' ? 16 : m.type === 'golden' ? 7 : m.type === 'bomb' ? 5 : m.type === 'fat' ? 3 : 1;
      const orbCount = this.orbs.length > 36 ? 1 : rawOrbCount;
      const perOrb = Math.max(1, totalVolts / orbCount);

      if (this.orbs.length >= 58 && m.type !== 'boss' && m.type !== 'golden') {
        state.data.volts += totalVolts;
        state.data.totalVolts += totalVolts;
        this.voltHistory.push({ t: this.time, v: totalVolts });
      } else {
        for (let i = 0; i < orbCount; i++) {
          const a = rand(0, Math.PI * 2);
          const spd = rand(55, m.type === 'boss' ? 240 : 150);
          this.orbs.push({
            x: m.x, y: m.y,
            vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
            value: perOrb,
            color: m.type === 'golden' ? '#f59e0b' : m.type === 'boss' ? '#7c3aed' : '#ffca00',
            r: m.type === 'boss' ? 5.5 : m.type === 'golden' ? 5 : orbCount === 1 && rawOrbCount > 1 ? 5.0 : 4,
            age: 0,
          });
        }
      }

      if (this.particles.length < 110 && (this._shardsLeft > 0 || m.type === 'boss')) {
        const rawBurst = m.type === 'boss' ? 20 : isCrit || m.type === 'golden' || m.type === 'bomb' ? 6 : 3;
        const burstCount = m.type === 'boss' ? rawBurst : Math.min(rawBurst, this._shardsLeft);
        this._shardsLeft = Math.max(0, this._shardsLeft - burstCount);
        const pKind = weapon.tier === 2 ? 'mist' : 'shard';
        for (let i = 0; i < burstCount; i++) {
          const a = rand(0, Math.PI * 2);
          const spd = rand(85, m.type === 'boss' ? 380 : 230);
          const col = m.type === 'golden'
            ? '#f59e0b'
            : m.type === 'fat' || m.type === 'bomb'
              ? (i % 2 === 0 ? '#e5383b' : '#ffca00')
              : weapon.tier >= 3
                ? (i % 2 === 0 ? '#ffca00' : '#0096c7')
                : '#141414';
          this.particles.push({
            x: m.x, y: m.y,
            vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
            r: rand(2.0, m.type === 'boss' ? 4.6 : 3.0),
            len: rand(7, m.type === 'boss' ? 18 : 13),
            life: rand(0.14, m.type === 'boss' ? 0.44 : 0.28),
            maxLife: 0.32, color: col, kind: pKind,
          });
        }
      }

      if (this._novasLeft > 0 && stats.deathNovaChance > 0 && Math.random() < stats.deathNovaChance) {
        this._novasLeft--;
        const nrSq = stats.deathNovaRadius * stats.deathNovaRadius;
        this._pushRing({
          x: m.x, y: m.y, r: 8, maxR: stats.deathNovaRadius, life: 0.22, maxLife: 0.22, color: '#0096c7', width: 2.6, isSpiky: false,
        });
        for (const other of this.mosquitoes) {
          if (other.dead || other.id === m.id) continue;
          const dx = other.x - m.x;
          const dy = other.y - m.y;
          if (dx * dx + dy * dy <= nrSq) {
            this.damageMosquito(other, stats.baseDamage * 1.45, false, 'electric', m.x, m.y, false);
          }
        }
      }

      if (m.type === 'boss') {
        const bossTimeRatio = m.timeLimit > 0 ? Math.max(0, m.timeLeft / m.timeLimit) : 0;
        const isSpeedClear = bossTimeRatio >= 0.5;
        this.boss = null;
        this.hitstop = 0.068;
        this.slowMoTimer = 0.34;
        this.screenFlash = 0.36;
        this.addShake(18);
        this.spawnInkMark(m.x, m.y, 'boss_crater', 1.35);
        this.flashes.push({ x: m.x, y: m.y, size: 78, color: '#ffca00', rot: rand(0, Math.PI), life: 0.16, maxLife: 0.16, kind: 'star' });
        window.ZAP.Audio.playBossKill();
        if (isSpeedClear) window.ZAP.Audio.playSpeedBonus();

        for (let k = -1; k <= 1; k++) {
          this.spawnBolt(m.x + k * 75, 0, m.x + k * 14, m.y, '#ffca00', 3.8, true);
        }
        this._pushRing({
          x: m.x, y: m.y, r: 16, maxR: 220, life: 0.42, maxLife: 0.42, color: '#e5383b', width: 5.2, isSpiky: true,
        }, true);

        const speedMult = isSpeedClear ? 1.25 : 1;
        const bossDnaEarned = Math.max(15, Math.floor((stage.bossDna || 50) * state.getDnaMult() * speedMult));
        state.data.dna += bossDnaEarned;
        state.data.totalDna += bossDnaEarned;
        this.run.dnaEarned += bossDnaEarned;
        this.run.bossesCleared++;
        state.data.bossKills = (state.data.bossKills || 0) + 1;
        state.data.stageBossDefeated[state.data.stageIndex] = true;
        state.data.stageKills[state.data.stageIndex] = 0;

        // Immediately vacuum boss jackpot orbs!
        this.superMagnetTimer = Math.max(this.superMagnetTimer, 2.0);

        const nextIdx = state.data.stageIndex + 1;
        if (nextIdx < window.ZAP.CONFIG.STAGES.length) {
          if (nextIdx > state.data.unlockedStage) {
            state.data.unlockedStage = nextIdx;
            this.run.isNewRecord = true;
          }
          // ZERO PAUSE! Automatically flows right into the next Zone after 0.55s shatter!
          this.stageTransition = { targetIdx: nextIdx, timer: 0.55 };
        }
        state.save();
        this.spawnText(m.x, m.y - 26, `BOSS CLEAR! +${window.ZAP.formatNum(bossDnaEarned)} DNA`, '#10b981', 20, true);
        if (isSpeedClear) {
          state.data.speedClears = (state.data.speedClears || 0) + 1;
          this.spawnText(m.x, m.y - 52, window.ZAP.t('calloutSpeed'), '#ffca00', 16, true);
        }
        this._checkAchievements();
      } else {
        if (state.data.totalKills === 1 || this.combo === 100 || this.combo === 500 || this.combo === 1000) {
          this._checkAchievements();
        }
        if (this.inkMarks.length < 18 || isCrit || m.type === 'golden' || m.type === 'bomb') {
          const markKind = weapon.tier >= 3 || m.type === 'bomb' ? 'scorch' : 'splat';
          this.spawnInkMark(m.x, m.y, markKind, m.type === 'fat' || m.type === 'bomb' ? 1.2 : 0.9);
        }
        window.ZAP.Audio.playHit(weapon.soundType, this.combo, isCrit, true);
        if (isCrit) this.addShake(2.6);
        if (m.type === 'golden') {
          this.spawnText(m.x, m.y - 14, `GOLDEN +⚡${window.ZAP.formatNum(totalVolts)}`, '#d97706', 16, true);
          this.addShake(4.5);
        } else if (isCrit) {
          const w = weapon.sfxWords ? weapon.sfxWords[Math.floor(Math.random() * weapon.sfxWords.length)] : 'CRIT!';
          this.spawnText(m.x, m.y - 12, `${w} +${window.ZAP.formatNum(totalVolts)}`, '#e5383b', 14, true);
        } else if (Math.random() < 0.28) {
          this.spawnText(m.x, m.y - 10, `+${window.ZAP.formatNum(totalVolts)}`, '#141414', 11, false);
        }
      }
    },

    activateFever() {
      const stats = window.ZAP.State.getStats();
      this.feverActive = true;
      this.fever = 100;
      this.feverTimer = stats.feverDuration;
      this.screenFlash = 0.18;
      document.body.classList.add('fever-active');
      window.ZAP.Audio.playFeverStart();
      this.addShake(8);
    },

    _toast(msg, kind = '') {
      if (this.onToast) this.onToast(msg, kind);
    },

    _checkAchievements() {
      const unlocked = window.ZAP.State.checkAchievements(false);
      if (unlocked && unlocked.length > 0 && this.onAchievement) {
        for (const a of unlocked) this.onAchievement(a);
      }
    },

    update(rawDt) {
      if (window.ZAP.Audio && window.ZAP.Audio.setBgmContext) {
        window.ZAP.Audio.setBgmContext(this.mode, this.paused);
      }
      if (this.paused) {
        if (window.ZAP.Audio && window.ZAP.Audio.updateSwarmBuzz) {
          window.ZAP.Audio.updateSwarmBuzz(0, false, false);
        }
        return;
      }
      let dt = Math.min(0.05, rawDt);
      this.time += dt;

      // Ambient Home / Meta screen background mosquitoes
      if (this.mode !== 'playing') {
        if (window.ZAP.Audio && window.ZAP.Audio.updateSwarmBuzz) {
          window.ZAP.Audio.updateSwarmBuzz(0, false, false);
        }
        for (let i = 0; i < this.mosquitoes.length; i++) {
          const m = this.mosquitoes[i];
          m.wingPhase += dt * 52;
          m.hoverPhase += dt * 7;
          m.turnTimer -= dt;
          if (m.turnTimer <= 0) {
            m.turnTimer = rand(0.6, 1.5);
            m.curveRate = rand(-2.2, 2.2);
          }
          const heading = Math.atan2(m.vy, m.vx) + m.curveRate * dt;
          const spd = Math.hypot(m.vx, m.vy) || m.baseSpeed * 0.7;
          m.vx = Math.cos(heading) * spd;
          m.vy = Math.sin(heading) * spd;
          if (m.x < 60) m.vx += 200 * dt;
          if (m.x > this.width - 60) m.vx -= 200 * dt;
          if (m.y < 70) m.vy += 200 * dt;
          if (m.y > this.height - 70) m.vy -= 200 * dt;
          m.x += m.vx * dt * 0.72;
          m.y += m.vy * dt * 0.72;
        }
        for (const sp of this.airSpecs) {
          sp.x += sp.vx * dt;
          sp.y += (sp.vy + Math.sin(this.time * 1.5 + sp.phase) * 8) * dt;
          if (sp.x > this.width + 10) { sp.x = -10; sp.y = Math.random() * this.height; }
          if (sp.y < -10) sp.y = this.height + 10;
          if (sp.y > this.height + 10) sp.y = -10;
        }
        return;
      }

      window.ZAP.State.data.playTime += dt;

      this._chainsLeft = 6;
      this._novasLeft = 4;
      this._boltsLeft = 8;
      this._shardsLeft = 18;
      this._flashesLeft = 7;
      this._debrisLeft = 6;
      this._ringsLeft = 5;

      if (this.hitstop > 0) {
        this.hitstop -= dt;
        return;
      }

      if (this.slowMoTimer > 0) {
        this.slowMoTimer = Math.max(0, this.slowMoTimer - dt);
        dt *= 0.28;
      }

      const state = window.ZAP.State;
      const stats = state.getStats();
      const weapon = stats.weapon;

      this.mouse.speed *= Math.pow(0.05, dt);
      this.mouse.slapAnim = Math.max(0, this.mouse.slapAnim - dt * 5.2);
      if (this.mouse.quickSlapCd > 0) this.mouse.quickSlapCd = Math.max(0, this.mouse.quickSlapCd - dt);
      if (this.screenFlash > 0) this.screenFlash = Math.max(0, this.screenFlash - dt * 1.8);
      if (this.bossHitFlash > 0) this.bossHitFlash = Math.max(0, this.bossHitFlash - dt);

      if (this.mouse.active) {
        this.mouse.trail.push({ x: this.mouse.x, y: this.mouse.y, life: 0.14 });
        if (this.mouse.trail.length > 10) this.mouse.trail.shift();
      }
      for (let i = this.mouse.trail.length - 1; i >= 0; i--) {
        this.mouse.trail[i].life -= dt;
        if (this.mouse.trail[i].life <= 0) this.mouse.trail.splice(i, 1);
      }

      this.shakeMag *= Math.pow(0.0015, dt);
      if (this.shakeMag < 0.2) this.shakeMag = 0;
      if (this.empTimer > 0) this.empTimer = Math.max(0, this.empTimer - dt);

      if (this.combo > 0) {
        this.comboTimer -= dt;
        if (this.comboTimer <= 0) {
          this.combo = 0;
          this.comboTimer = 0;
          this.lastComboMilestone = 0;
        }
      }

      if (this.feverActive) {
        this.feverTimer -= dt;
        this.feverBeatAcc += dt;
        if (this.feverBeatAcc >= 0.435) {
          this.feverBeatAcc -= 0.435;
          this.feverBeatStep = (this.feverBeatStep + 1) % 4;
          window.ZAP.Audio.playOverdriveBeat(this.feverBeatStep === 0);
        }
        this.fever = Math.max(0, (this.feverTimer / stats.feverDuration) * 100);
        if (this.feverTimer <= 0) {
          this.feverActive = false;
          this.fever = 0;
          this.feverBeatAcc = 0;
          document.body.classList.remove('fever-active');
        }
      }

      if (this.hasInteracted) {
        const isBossLive = !!(this.boss && !this.boss.dead && !this.boss.escaping);
        if (window.ZAP.Audio && window.ZAP.Audio.updateSwarmBuzz) {
          const bossPan = isBossLive ? ((this.boss.x / Math.max(1, this.width)) * 2 - 1) * 0.72 : 0;
          window.ZAP.Audio.updateSwarmBuzz(0, true, isBossLive, bossPan);
        }
        const bgmInterval = this.feverActive ? 0.14 : isBossLive ? 0.175 : state.data.stageIndex >= 3 ? 0.19 : 0.22;
        this.bgmAcc += dt;
        if (this.bgmAcc >= bgmInterval) {
          this.bgmAcc -= bgmInterval;
          const intensity = this.feverActive ? 3 : isBossLive ? 2 : state.data.stageIndex >= 2 ? 1 : 0;
          window.ZAP.Audio.playBgmStep(intensity, state.data.stageIndex, isBossLive);
        }
      }

      if (this.superMagnetTimer > 0) this.superMagnetTimer = Math.max(0, this.superMagnetTimer - dt);

      if (this.bgCrossfade) {
        this.bgCrossfade.t += dt;
        if (this.bgCrossfade.t >= this.bgCrossfade.dur) this.bgCrossfade = null;
      }

      // Boss Countdown + Escape Cutscene
      if (this.boss && !this.boss.dead) {
        if (this.boss.escaping) {
          this.boss.escapeTimer -= dt;
          if (this.boss.escapeTimer <= 0) {
            const meta = this.boss.escapeMeta || {};
            this.boss.dead = true;
            this.boss = null;
            this.endRun('boss_escaped', meta);
            return;
          }
        } else if (!(this.boss.enterTimer > 0)) {
          this.boss.timeLeft -= dt;
          const secCeil = Math.ceil(this.boss.timeLeft);
          if (secCeil <= 5 && secCeil >= 1 && secCeil < this.boss.lastWarnSec) {
            this.boss.lastWarnSec = secCeil;
            window.ZAP.Audio.playTimerTick(secCeil);
          }
          if (this.boss.timeLeft <= 0) {
            const curStage = state.getStage();
            const dealtRatio = Math.max(0, Math.min(1, 1 - this.boss.hp / Math.max(1, this.boss.maxHp)));
            const remainPct = Math.max(1, Math.ceil((this.boss.hp / Math.max(1, this.boss.maxHp)) * 100));
            this.boss.escaping = true;
            this.boss.escapeTimer = 0.68;
            this.boss.dashTelegraph = 0;
            this.boss.vx = (this.boss.x < this.width * 0.5 ? -1 : 1) * 120;
            this.boss.vy = -860;
            this.boss.escapeMeta = {
              bossName: curStage.bossName,
              bossStageId: this.boss.stageId !== undefined ? this.boss.stageId : curStage.id,
              bossRemainingPct: remainPct,
              dealtRatio,
            };
            this.addShake(9);
            this.screenFlash = 0.16;
            const escPan = ((this.boss.x / Math.max(1, this.width)) * 2 - 1) * 0.72;
            window.ZAP.Audio.playBossEscape(escPan);
            this._pushRing({
              x: this.boss.x, y: this.boss.y, r: 16, maxR: 150, life: 0.35, maxLife: 0.35, color: '#e5383b', width: 4, isSpiky: true,
            }, true);
            this.spawnText(this.boss.x, Math.max(100, this.boss.y - 36), window.ZAP.t('calloutEscape'), '#e5383b', 22, true);
          }
        }
      }

      // Seamless Auto-Zone-Advance & Auto-Boss Arrival (ZERO pauses!)
      if (this.stageTransition) {
        this.stageTransition.timer -= dt;
        if (this.stageTransition.timer <= 0) {
          const targetIdx = this.stageTransition.targetIdx;
          this.stageTransition = null;
          this.switchStage(targetIdx);
        }
      } else if (this.bossIncomingTimer > 0) {
        this.bossIncomingTimer -= dt;
        if (this.bossIncomingTimer <= 0) {
          this.bossIncomingTimer = 0;
          this.summonBoss();
        }
      } else if (!this.boss && this.hasInteracted) {
        const curStage = state.getStage();
        const quota = state.getEffectiveBossQuota(curStage.id);
        if ((state.data.stageKills[curStage.id] || 0) >= quota) {
          this.bossIncomingTimer = 0.45;
          window.ZAP.Audio.playBossWarning();
        }
      }

      // Silent Drifting 220V Capacitor Orb in Z4+ (organic treat, zero popup spam!)
      const stIdx = state.data.stageIndex;
      if (stIdx >= 3) {
        this.capacitorCooldown -= dt;
        if (this.capacitorCooldown <= 0 && this.capacitors.length === 0) {
          this.capacitorCooldown = rand(24, 34);
          this.spawnCapacitor();
        }
      }
      const capCheckR = stats.zapRadius * (this.feverActive ? 1.4 : 1);
      for (let i = this.capacitors.length - 1; i >= 0; i--) {
        const cap = this.capacitors[i];
        cap.life -= dt;
        cap.phase += dt * 5;
        cap.x += cap.vx * dt;
        cap.y += (cap.vy + Math.sin(cap.phase) * 24) * dt;
        if (this.mouse.active && Math.hypot(cap.x - this.mouse.x, cap.y - this.mouse.y) <= capCheckR + cap.r) {
          this.detonateCapacitor(cap);
          this.capacitors.splice(i, 1);
          continue;
        }
        if (cap.life <= 0 || cap.x < -60 || cap.x > this.width + 60) {
          this.capacitors.splice(i, 1);
        }
      }

      // 1. Gradual Stair-Step Spawning (60FPS-safe cap <= 230)
      const spawnMult = this.feverActive ? 1.8 : 1;
      const maxPop = Math.min(230, stats.maxMosquitoes + (this.feverActive ? 15 : 0));

      this.spawnTimer -= dt * spawnMult;
      let spawnedThisFrame = 0;
      while (this.spawnTimer <= 0 && this.mosquitoes.length < maxPop && spawnedThisFrame < 10) {
        this.spawnTimer += stats.spawnInterval;
        spawnedThisFrame++;
        const r = Math.random();
        const allowCluster = stIdx >= 1;
        const allowGolden = stIdx >= 1;
        const allowBomb = stIdx >= 2 || (stats.bombSpawnMult || 1) > 1.5;
        const clusterProb = allowCluster ? stats.swarmChance : 0;
        const bombProb = 0.053 * stats.rareLuckMult * (stats.bombSpawnMult || 1);

        if (clusterProb > 0 && r < clusterProb && this.mosquitoes.length < maxPop - 8) {
          this.spawnSwarmCluster(stats.swarmBonusSize + Math.floor(stIdx * 2));
        } else if (allowGolden && r < clusterProb + 0.032 * stats.rareLuckMult) {
          this.spawnMosquito('golden');
        } else if (allowBomb && r < clusterProb + 0.032 * stats.rareLuckMult + bombProb) {
          this.spawnMosquito('bomb');
        } else if (r < clusterProb + 0.17 * stats.rareLuckMult) {
          this.spawnMosquito('fat');
        } else {
          this.spawnMosquito('normal');
        }
      }
      if (this.spawnTimer < -0.5) this.spawnTimer = 0;

      // Gentle escalating wave floods (starts subtly at Z3+, swells through Z6)
      if (stIdx >= 2 && (state.getStage().floodSize || 0) > 0) {
        this.floodTimer -= dt * (this.feverActive ? 1.5 : 1);
        if (this.floodTimer <= 0 && this.mosquitoes.length < maxPop - 8) {
          this.floodTimer = stats.floodInterval;
          this.spawnCascadingFlood(maxPop);
        }
      }

      // 2. Active Cursor Weapon Tick, Vortex Pull, T9 Gravity & T10 Solar Flares
      const effectiveRadius = stats.zapRadius * (this.feverActive ? 1.38 : 1);
      const tickInterval = 1 / (stats.ticksPerSec * (this.feverActive ? 1.35 : 1));
      this.zapTimer -= dt;

      if (weapon.tier >= 8 && this.mouse.active) {
        const bhRadius = effectiveRadius * 2.1;
        const bhPull = weapon.tier >= 9 ? 460 : 340;
        for (const m of this.mosquitoes) {
          if (m.dead || m.type === 'boss') continue;
          const dx = this.mouse.x - m.x;
          const dy = this.mouse.y - m.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < bhRadius && d > 14) {
            const f = bhPull * (1 - d / bhRadius);
            m.vx += (dx / d) * f * dt * 4.2;
            m.vy += (dy / d) * f * dt * 4.2;
          }
        }
      }

      if (weapon.tier >= 9 && this.mouse.active) {
        this.solarFlareTimer -= dt;
        if (this.solarFlareTimer <= 0) {
          this.solarFlareTimer = 3.2;
          const flareR = effectiveRadius * 1.9;
          this._pushRing({
            x: this.mouse.x, y: this.mouse.y, r: 20, maxR: flareR,
            life: 0.4, maxLife: 0.4, color: '#ffca00', width: 5, isSpiky: true,
          }, true);
          this.addShake(7);
          for (const m of this.mosquitoes) {
            if (!m.dead && Math.hypot(m.x - this.mouse.x, m.y - this.mouse.y) <= flareR) {
              this.damageMosquito(m, stats.baseDamage * 3.0, true, 'plasma', this.mouse.x, this.mouse.y, false);
            }
          }
        }
      }

      if (weapon.tier === 2 && this.mouse.active && Math.random() < 0.45 && this.particles.length < 95) {
        const a = rand(-0.6, 0.6) - Math.PI * 0.75;
        const rad = rand(18, effectiveRadius * 0.85);
        this.particles.push({
          x: this.mouse.x + Math.cos(a) * rad + rand(-18, 18),
          y: this.mouse.y + Math.sin(a) * rad + rand(-18, 18),
          vx: rand(-24, 24), vy: rand(-24, 24),
          r: rand(3, 7), life: 0.3, maxLife: 0.3, color: '#0096c7', kind: 'mist',
        });
      }

      if (stats.vortexLevel > 0 && this.mouse.active && this.mouse.speed > 14) {
        const speedFactor = Math.min(2.2, this.mouse.speed / 28);
        for (const m of this.mosquitoes) {
          if (m.dead || m.type === 'boss') continue;
          const dx = this.mouse.x - m.x;
          const dy = this.mouse.y - m.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < stats.vortexRadius && d > 18) {
            const pull = stats.vortexStrength * speedFactor * (1 - d / stats.vortexRadius);
            m.vx += (dx / d) * pull * dt * 4;
            m.vy += (dy / d) * pull * dt * 4;
          }
        }
      }

      if (this.mouse.active && this.zapTimer <= 0) {
        this.zapTimer = tickInterval;
        const swingBonus = 1 + Math.min(0.55, this.mouse.speed / 50);
        const srcKind = weapon.tier >= 5 ? 'plasma' : weapon.tier >= 3 ? 'electric' : weapon.soundType;
        let multiHits = 0;
        let cursorChains = 0;

        for (const m of this.mosquitoes) {
          if (m.dead) continue;
          const dx = m.x - this.mouse.x;
          const dy = m.y - this.mouse.y;
          const rr = effectiveRadius + m.radius;
          if (dx * dx + dy * dy <= rr * rr) {
            const isCrit = this.feverActive || Math.random() < stats.critChance + (this.mouse.speed > 24 ? 0.12 : 0);
            const dmg = stats.baseDamage * swingBonus * (isCrit ? stats.critMult : 1) * (this.feverActive ? 1.5 : 1);
            const canChain = cursorChains < 3;
            if (canChain) cursorChains++;
            this.damageMosquito(m, dmg, isCrit, srcKind, this.mouse.x, this.mouse.y, canChain);
            multiHits++;
          }
        }
        if (multiHits >= 3 && weapon.tier >= 3) {
          window.ZAP.Audio.playArcSizzle();
        }
      }

      // 3. Orbiting Tesla Satellites
      this.orbitAngle += dt * 3.5;
      if (stats.orbitTeslaCount > 0 && this.mouse.active) {
        const orbitR = effectiveRadius + 46;
        for (let i = 0; i < stats.orbitTeslaCount; i++) {
          const ang = this.orbitAngle + (i / stats.orbitTeslaCount) * Math.PI * 2;
          const ox = this.mouse.x + Math.cos(ang) * orbitR;
          const oy = this.mouse.y + Math.sin(ang) * orbitR;
          if (Math.random() < dt * 8) {
            let best = null, bestD = 130;
            for (const m of this.mosquitoes) {
              if (m.dead) continue;
              const d = Math.hypot(m.x - ox, m.y - oy);
              if (d < bestD) { bestD = d; best = m; }
            }
            if (best) this.damageMosquito(best, stats.baseDamage * 0.95 * (stats.supportDmgMult || 1), false, 'electric', ox, oy, true);
          }
        }
      }

      // 4. Permanent Autonomous Electric Drones
      for (const dr of this.drones) {
        dr.phase += dt * 6;
        dr.zapCd -= dt;
        let target = null;
        let bestScore = Infinity;
        for (const m of this.mosquitoes) {
          if (m.dead) continue;
          const d = Math.hypot(m.x - dr.x, m.y - dr.y);
          const priority = m.type === 'golden' ? 0.25 : m.type === 'bomb' ? 0.4 : m.type === 'boss' ? 0.55 : 1;
          const score = d * priority;
          if (score < bestScore) { bestScore = score; target = m; }
        }
        if (target) {
          const dx = target.x - dr.x;
          const dy = target.y - dr.y;
          const d = Math.hypot(dx, dy) || 1;
          dr.vx += (dx / d) * 680 * dt;
          dr.vy += (dy / d) * 680 * dt;
          if (d < 78 && dr.zapCd <= 0) {
            dr.zapCd = 0.28;
            this.damageMosquito(target, stats.baseDamage * 0.9 * (stats.droneDmgMult || 1), Math.random() < stats.critChance, 'electric', dr.x, dr.y, true);
          }
        }
        const spd = Math.hypot(dr.vx, dr.vy) || 1;
        if (spd > 280) { dr.vx = (dr.vx / spd) * 280; dr.vy = (dr.vy / spd) * 280; }
        dr.x = clamp(dr.x + dr.vx * dt, 40, this.width - 40);
        dr.y = clamp(dr.y + dr.vy * dt, 40, this.height - 40);
      }

      // 5. Mosquito Coils
      for (const coil of this.coils) {
        coil.angle += dt * 1.4;
        coil.tickAcc += dt;
        const doTick = coil.tickAcc >= 0.25;
        if (doTick) coil.tickAcc = 0;
        for (const m of this.mosquitoes) {
          if (m.dead) continue;
          if (Math.hypot(m.x - coil.x, m.y - coil.y) <= coil.radius + m.radius) {
            m.slowTimer = 0.25;
            if (doTick) this.damageMosquito(m, stats.baseDamage * 0.55 * (stats.supportDmgMult || 1), false, 'spray', coil.x, coil.y, false);
          }
        }
      }

      // 6. Auto Laser Turrets
      for (const turret of this.turrets) {
        turret.cooldown -= dt;
        if (turret.cooldown <= 0 && this.mosquitoes.length > 0) {
          let best = null, bestD = Infinity;
          for (const m of this.mosquitoes) {
            if (m.dead) continue;
            const d = Math.hypot(m.x - turret.x, m.y - turret.y);
            if (d < bestD) { bestD = d; best = m; }
          }
          if (best) {
            turret.angle = Math.atan2(best.y - turret.y, best.x - turret.x);
            turret.cooldown = Math.max(0.16, 0.58 - stats.turretCount * 0.06);
            this.damageMosquito(best, stats.baseDamage * 1.25 * (stats.supportDmgMult || 1), Math.random() < stats.critChance, 'laser', turret.x, turret.y, true);
          }
        }
      }

      // 7. Orbital Plasma Beams
      if (stats.orbitalLevel > 0) {
        this.orbitalTimer -= dt;
        if (this.orbitalTimer <= 0) {
          this.orbitalTimer = stats.orbitalCooldown;
          window.ZAP.Audio.playOrbitalBeam();
          this.addShake(8);
          this.orbitalBeams.push({
            x: -80, speed: this.width * 1.25,
            width: 52 + stats.orbitalLevel * 14,
            dmg: stats.baseDamage * (3.5 + stats.orbitalLevel * 2.5),
            hitIds: new Set(),
          });
        }
      }
      for (let i = this.orbitalBeams.length - 1; i >= 0; i--) {
        const b = this.orbitalBeams[i];
        b.x += b.speed * dt;
        for (const m of this.mosquitoes) {
          if (m.dead || b.hitIds.has(m.id)) continue;
          if (Math.abs(m.x - b.x) <= b.width * 0.55 + m.radius) {
            b.hitIds.add(m.id);
            this.damageMosquito(m, b.dmg, true, 'plasma', b.x, m.y, false);
          }
        }
        if (b.x > this.width + 120) this.orbitalBeams.splice(i, 1);
      }

      // 8. Mosquito Airborne Flight AI (O(1) swap-pop)
      const recordNormalTrails = this.mosquitoes.length < 55;
      for (let i = this.mosquitoes.length - 1; i >= 0; i--) {
        const m = this.mosquitoes[i];
        if (m.dead) {
          this.mosquitoes[i] = this.mosquitoes[this.mosquitoes.length - 1];
          this.mosquitoes.pop();
          continue;
        }

        m.wingPhase += dt * (m.type === 'boss' ? 40 : 62);
        m.hoverPhase += dt * (m.type === 'boss' ? 4.5 : 8.5);
        if (m.hitFlash > 0) m.hitFlash -= dt;
        if (m.electricShock > 0) m.electricShock -= dt;
        if (m.dizzyTimer > 0) m.dizzyTimer -= dt;
        if (m.slowTimer > 0) m.slowTimer -= dt;

        if (m.type === 'boss') {
          if (m.escaping) {
            m.vy -= 1400 * dt;
          } else if (m.enterTimer > 0) {
            m.enterTimer -= dt;
            m.vy *= Math.pow(0.08, dt);
            if (m.enterTimer <= 0) {
              this._pushRing({
                x: m.x, y: m.y, r: 14, maxR: 110, life: 0.3, maxLife: 0.3, color: '#e5383b', width: 3.2, isSpiky: true,
              }, true);
            }
          } else if (m.stunTimer > 0) {
            m.stunTimer = Math.max(0, m.stunTimer - dt);
            m.vx *= Math.pow(0.04, dt);
            m.vy *= Math.pow(0.04, dt);
          } else {
            m.spawnMinionTimer -= dt;
            if (m.shieldTimer > 0) m.shieldTimer = Math.max(0, m.shieldTimer - dt);
            // Z5 Stratosphere Queen Signature: crisp violet/cyan phase-blink afterimages during fast dash!
            if (m.stageId === 4 && Math.hypot(m.vx, m.vy) > 190 && Math.random() < 0.45 && this.afterimages.length < 10) {
              this.afterimages.push({
                x: m.x, y: m.y, radius: m.radius, facingLeft: m.vx < 0,
                color: m.phase2 ? '#e5383b' : '#38bdf8', life: 0.24, maxLife: 0.24,
              });
            }
            if (m.dashTelegraph > 0) {
              m.dashTelegraph -= dt;
              m.vx *= Math.pow(0.06, dt);
              m.vy *= Math.pow(0.06, dt);
              if (m.dashTelegraph <= 0) {
                const ang = Math.atan2(m.dashTargetY - m.y, m.dashTargetX - m.x);
                const zScale = 310 + state.data.stageIndex * 24;
                const dashSpd = m.phase2 ? zScale * 1.18 : zScale;
                m.vx = Math.cos(ang) * dashSpd;
                m.vy = Math.sin(ang) * dashSpd;
                // Z2 Captain Wingman Escort Dash & Z3 Wetland Volatile Bomb Drop!
                if (m.stageId === 1 && this.mosquitoes.length < maxPop + 8) {
                  this.spawnMosquito('normal', m.x + rand(-28, 28), m.y + rand(-24, 24));
                  this.spawnMosquito('normal', m.x + rand(-28, 28), m.y + rand(-24, 24));
                } else if (m.stageId === 2 && Math.random() < 0.5 && this.mosquitoes.length < maxPop + 8) {
                  this.spawnMosquito('bomb', m.x + rand(-24, 24), m.y + rand(-24, 24));
                }
                this._pushRing({
                  x: m.x, y: m.y, r: 14, maxR: 62, life: 0.24, maxLife: 0.24, color: '#e5383b', width: 2.5, isSpiky: true,
                });
              }
            } else {
              m.dashTimer -= dt;
              if (m.dashTimer <= 0) {
                const protoPace = Math.max(0.68, 1 - (state.getProtocol() - 1) * 0.09);
                m.dashTimer = (m.phase2 ? rand(1.5, 2.2) : rand(2.1, 3.0)) * protoPace;
                m.dashTelegraph = m.phase2 ? 0.44 : 0.52;
                const dashPan = ((m.x / Math.max(1, this.width)) * 2 - 1) * 0.72;
                window.ZAP.Audio.playBossDash(dashPan);
                // Keep boss dashes inside the clean central combat zone (never behind HUD or right icon stack!)
                m.dashTargetX = rand(this.width * 0.20, this.width * 0.76);
                m.dashTargetY = rand(Math.max(165, this.height * 0.25), this.height * 0.76);
              }
              m.vx *= Math.pow(0.35, dt);
              m.vy *= Math.pow(0.35, dt);
            }
            if (m.spawnMinionTimer <= 0 && this.mosquitoes.length < maxPop + 10) {
              m.spawnMinionTimer = m.phase2 ? 2.4 : 3.1;
              const sumPan = ((m.x / Math.max(1, this.width)) * 2 - 1) * 0.72;
              if (Math.random() < 0.65) window.ZAP.Audio.playBossRage(sumPan);
              const bid = m.stageId || 0;
              if (bid === 0) {
                for (let k = 0; k < 3; k++) this.spawnMosquito('normal', m.x + rand(-30, 30), m.y + rand(-30, 30));
              } else if (bid === 2 || bid === 5) {
                for (let k = 0; k < 3; k++) this.spawnMosquito('swarm', m.x + rand(-30, 30), m.y + rand(-30, 30));
                this.spawnMosquito('bomb', m.x + rand(-36, 36), m.y + rand(-24, 24));
              } else if (bid === 3) {
                for (let k = 0; k < 4; k++) this.spawnMosquito('swarm', m.x + rand(-32, 32), m.y + rand(-32, 32));
                this.spawnMosquito('fat', m.x + rand(-34, 34), m.y + rand(-24, 24));
              } else if (bid === 4) {
                for (let k = 0; k < 4; k++) this.spawnMosquito('swarm', m.x + rand(-32, 32), m.y + rand(-32, 32));
                if (Math.random() < 0.3) this.spawnMosquito('golden', m.x + rand(-30, 30), m.y + rand(-24, 24));
              } else {
                for (let k = 0; k < 4; k++) this.spawnMosquito('swarm', m.x + rand(-28, 28), m.y + rand(-28, 28));
              }
            }
          }
        } else {
          m.turnTimer -= dt;
          if (m.turnTimer <= 0) {
            m.turnTimer = rand(0.35, 1.05);
            m.curveRate = rand(-3.4, 3.4);
          }
          const heading = Math.atan2(m.vy, m.vx) + m.curveRate * dt;
          const spd = Math.hypot(m.vx, m.vy) || m.baseSpeed;
          m.vx = Math.cos(heading) * spd;
          m.vy = Math.sin(heading) * spd;

          m.dartTimer -= dt;
          if (m.dartTimer <= 0) {
            m.dartTimer = rand(0.7, 1.9);
            const boost = rand(0.75, 1.38);
            m.vx = Math.cos(heading) * m.baseSpeed * boost;
            m.vy = Math.sin(heading) * m.baseSpeed * boost;
          }

          for (const lamp of this.uvLamps) {
            const dx = lamp.x - m.x;
            const dy = lamp.y - m.y;
            const d = Math.hypot(dx, dy) || 1;
            if (d < lamp.radius * 1.65) {
              const pull = stats.uvPullStrength * (1 - d / (lamp.radius * 1.8));
              m.vx += (dx / d) * pull * dt * 4.5;
              m.vy += (dy / d) * pull * dt * 4.5;
            }
          }

          const pad = 52;
          if (m.x < pad) m.vx += 260 * dt;
          if (m.x > this.width - pad) m.vx -= 260 * dt;
          if (m.y < 68) m.vy += 260 * dt;
          if (m.y > this.height - 68) m.vy -= 260 * dt;

          const curSpd = Math.hypot(m.vx, m.vy) || 1;
          const cap = m.baseSpeed * 1.45;
          if (curSpd > cap) {
            m.vx = (m.vx / curSpd) * cap;
            m.vy = (m.vy / curSpd) * cap;
          }
        }

        const slowFactor = m.slowTimer > 0 ? 1 - stats.coilSlow : 1;
        m.x += m.vx * dt * slowFactor;
        m.y += m.vy * dt * slowFactor;

        if (m.type === 'boss' && !m.escaping && !(m.enterTimer > 0)) {
          m.x = clamp(m.x, 82, this.width - 102);
          m.y = clamp(m.y, Math.max(166, this.height * 0.21), this.height - 96);
        }

        if (m.type === 'golden' || m.type === 'bomb' || m.type === 'fat' || (recordNormalTrails && m.type === 'normal')) {
          if (!m.trail) m.trail = [];
          const lastPt = m.trail[m.trail.length - 1];
          if (!lastPt || (m.x - lastPt.x) * (m.x - lastPt.x) + (m.y - lastPt.y) * (m.y - lastPt.y) > 81) {
            m.trail.push({ x: m.x, y: m.y });
            if (m.trail.length > (m.type === 'golden' ? 7 : 4)) m.trail.shift();
          }
        } else if (m.trail && m.trail.length > 0) {
          m.trail.length = 0;
        }
      }

      // 9. Volt Orbs Vacuum
      const collectX = this.mouse.active ? this.mouse.x : this.width / 2;
      const collectY = this.mouse.active ? this.mouse.y : this.height / 2;
      const drawOrbTrails = this.orbs.length < 30;
      const orbDrag = Math.pow(0.04, dt);
      const activeMagnetR = this.superMagnetTimer > 0 ? 3000 : stats.magnetRadius;
      const activeMagnetRSq = activeMagnetR * activeMagnetR;

      for (let i = this.orbs.length - 1; i >= 0; i--) {
        const o = this.orbs[i];
        o.age += dt;
        o.vx *= orbDrag;
        o.vy *= orbDrag;

        const dx = collectX - o.x;
        const dy = collectY - o.y;
        const distSq = dx * dx + dy * dy;

        if (distSq < 784 || o.age > 5.0) {
          state.data.volts += o.value;
          state.data.totalVolts += o.value;
          this.voltHistory.push({ t: this.time, v: o.value });
          window.ZAP.Audio.playOrb();
          this.orbs[i] = this.orbs[this.orbs.length - 1];
          this.orbs.pop();
          continue;
        }

        if (o.age > 0.14 && (distSq <= activeMagnetRSq || o.age > 2.2)) {
          const dist = Math.sqrt(distSq) || 1;
          const pullSpd = (this.superMagnetTimer > 0 ? stats.magnetSpeed * 1.9 : stats.magnetSpeed) * (1 + o.age * 0.9);
          o.vx += (dx / dist) * pullSpd * dt * 6;
          o.vy += (dy / dist) * pullSpd * dt * 6;
        }

        o.x += o.vx * dt;
        o.y += o.vy * dt;

        if (drawOrbTrails && o.age > 0.14) {
          if (!o.trail) o.trail = [];
          o.trail.push({ x: o.x, y: o.y });
          if (o.trail.length > 4) o.trail.shift();
        } else if (o.trail && o.trail.length > 0) {
          o.trail.length = 0;
        }
      }

      const cutoff = this.time - 3.0;
      let sumV = 0;
      while (this.voltHistory.length > 0 && this.voltHistory[0].t < cutoff) this.voltHistory.shift();
      for (let i = 0; i < this.voltHistory.length; i++) sumV += this.voltHistory[i].v;
      this.currentVPS = sumV / 3.0;

      if (this.dmgHistory) {
        const dCut = this.time - 2.0;
        let sumD = 0;
        while (this.dmgHistory.length > 0 && this.dmgHistory[0].t < dCut) this.dmgHistory.shift();
        for (let i = 0; i < this.dmgHistory.length; i++) sumD += this.dmgHistory[i].d;
        this.currentDPS = sumD / 2.0;
        if (this.currentDPS > (state.data.peakDPS || 0)) state.data.peakDPS = this.currentDPS;
      }

      // 10. VFX Lifetimes (O(1) swap-pop)
      const wingDrag = Math.pow(0.25, dt);
      for (let i = this.fallingDebris.length - 1; i >= 0; i--) {
        const fd = this.fallingDebris[i];
        fd.life -= dt;
        if (fd.life <= 0) {
          this.fallingDebris[i] = this.fallingDebris[this.fallingDebris.length - 1];
          this.fallingDebris.pop();
          continue;
        }
        fd.vy += (fd.kind === 'wing' ? 115 : 260) * dt;
        if (fd.kind === 'wing') {
          fd.vx += Math.sin(this.time * 12 + fd.rot) * 90 * dt;
          fd.vx *= wingDrag;
        }
        fd.x += fd.vx * dt;
        fd.y += fd.vy * dt;
        fd.rot += fd.vrot * dt;
      }

      const partDrag = Math.pow(0.08, dt);
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles[i] = this.particles[this.particles.length - 1];
          this.particles.pop();
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind !== 'smoke') {
          p.vx *= partDrag;
          p.vy *= partDrag;
        }
      }
      for (let i = this.bolts.length - 1; i >= 0; i--) {
        this.bolts[i].life -= dt;
        if (this.bolts[i].life <= 0) {
          this.bolts[i] = this.bolts[this.bolts.length - 1];
          this.bolts.pop();
        }
      }
      for (let i = this.ionSkyBeams.length - 1; i >= 0; i--) {
        this.ionSkyBeams[i].life -= dt;
        if (this.ionSkyBeams[i].life <= 0) {
          this.ionSkyBeams[i] = this.ionSkyBeams[this.ionSkyBeams.length - 1];
          this.ionSkyBeams.pop();
        }
      }
      for (let i = this.meshSparks.length - 1; i >= 0; i--) {
        this.meshSparks[i].life -= dt;
        if (this.meshSparks[i].life <= 0) {
          this.meshSparks[i] = this.meshSparks[this.meshSparks.length - 1];
          this.meshSparks.pop();
        }
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life -= dt;
        if (r.life <= 0) {
          this.rings[i] = this.rings[this.rings.length - 1];
          this.rings.pop();
          continue;
        }
        const p = 1 - r.life / r.maxLife;
        r.r = r.maxR * (1 - Math.pow(1 - p, 3));
      }
      for (let i = this.flashes.length - 1; i >= 0; i--) {
        this.flashes[i].life -= dt;
        if (this.flashes[i].life <= 0) {
          this.flashes[i] = this.flashes[this.flashes.length - 1];
          this.flashes.pop();
        }
      }
      for (let i = this.smokeWisps.length - 1; i >= 0; i--) {
        const sw = this.smokeWisps[i];
        sw.life -= dt;
        if (sw.life <= 0) {
          this.smokeWisps[i] = this.smokeWisps[this.smokeWisps.length - 1];
          this.smokeWisps.pop();
          continue;
        }
        sw.x += sw.vx * dt;
        sw.y += sw.vy * dt;
        sw.phase += dt * 7;
      }
      for (let i = this.inkMarks.length - 1; i >= 0; i--) {
        this.inkMarks[i].life -= dt;
        if (this.inkMarks[i].life <= 0) {
          this.inkMarks[i] = this.inkMarks[this.inkMarks.length - 1];
          this.inkMarks.pop();
        }
      }
      // Update T3 Spray Clouds (Continuous Toxic Mist DoT + Dizzy Slow!)
      for (let i = this.sprayClouds.length - 1; i >= 0; i--) {
        const sc = this.sprayClouds[i];
        sc.life -= dt;
        if (sc.life <= 0) {
          this.sprayClouds.splice(i, 1);
          continue;
        }
        sc.tickAcc += dt;
        if (sc.tickAcc >= 0.16) {
          sc.tickAcc -= 0.16;
          const rSq = sc.r * sc.r;
          for (const m of this.mosquitoes) {
            if (m.dead) continue;
            const dx = m.x - sc.x;
            const dy = m.y - sc.y;
            if (dx * dx + dy * dy <= rSq) {
              m.dizzyTimer = Math.max(m.dizzyTimer || 0, 0.5);
              this.damageMosquito(m, sc.dps, false, 'spray', sc.x, sc.y, false);
            }
          }
        }
      }
      // Update T9 Void Singularity Wells (Gravitational Pull + Final Implosion Burst!)
      for (let i = this.voidWells.length - 1; i >= 0; i--) {
        const vw = this.voidWells[i];
        vw.life -= dt;
        const rSq = vw.r * vw.r;
        for (const m of this.mosquitoes) {
          if (m.dead || m.type === 'boss') continue;
          const dx = vw.x - m.x;
          const dy = vw.y - m.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > 16 && d2 <= rSq) {
            const d = Math.sqrt(d2);
            m.x += (dx / d) * 240 * dt;
            m.y += (dy / d) * 240 * dt;
          }
        }
        if (vw.life <= 0) {
          this._pushRing({ x: vw.x, y: vw.y, r: 10, maxR: vw.r * 0.85, life: 0.28, maxLife: 0.28, color: '#7c3aed', width: 4, isSpiky: true }, true);
          for (const m of this.mosquitoes) {
            if (m.dead) continue;
            const dx = m.x - vw.x;
            const dy = m.y - vw.y;
            if (dx * dx + dy * dy <= rSq) {
              this.damageMosquito(m, vw.burstDmg, true, 'plasma', vw.x, vw.y, false);
            }
          }
          this.voidWells.splice(i, 1);
        }
      }
      // Update Z5 Queen Phase-Blink Afterimages
      for (let i = this.afterimages.length - 1; i >= 0; i--) {
        this.afterimages[i].life -= dt;
        if (this.afterimages[i].life <= 0) {
          this.afterimages[i] = this.afterimages[this.afterimages.length - 1];
          this.afterimages.pop();
        }
      }
      const txtDrag = Math.pow(0.22, dt);
      for (let i = this.texts.length - 1; i >= 0; i--) {
        const t = this.texts[i];
        t.age = (t.age || 0) + dt;
        t.life -= dt;
        if (t.life <= 0) {
          this.texts[i] = this.texts[this.texts.length - 1];
          this.texts.pop();
          continue;
        }
        t.y += t.vy * dt;
        t.vy *= txtDrag;
      }
      for (const sp of this.airSpecs) {
        sp.x += sp.vx * dt;
        sp.y += (sp.vy + Math.sin(this.time * 1.5 + sp.phase) * 8) * dt;
        if (sp.x > this.width + 10) { sp.x = -10; sp.y = Math.random() * this.height; }
        if (sp.y < -10) sp.y = this.height + 10;
        if (sp.y > this.height + 10) sp.y = -10;
      }
    },
  };

  window.ZAP.Engine = Engine;
})();
