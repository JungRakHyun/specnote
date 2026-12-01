// ZAP 100T — Pure 2-Currency State (⚡ In-Run VOLT + 🧬 Permanent DNA) & Cached Stats
window.ZAP = window.ZAP || {};

window.ZAP.formatNum = function formatNum(n) {
  if (!isFinite(n)) return '∞';
  const lang = window.ZAP.I18N ? window.ZAP.I18N.getLang() : 'ko';
  const abs = Math.abs(n);
  if (lang === 'en') {
    if (abs < 1_000) return Math.floor(n).toLocaleString('en-US');
    if (abs < 1_000_000) return (n / 1_000).toFixed(abs < 100_000 ? 1 : 0) + 'K';
    if (abs < 1_000_000_000) return (n / 1_000_000).toFixed(2) + 'M';
    if (abs < 1_000_000_000_000) return (n / 1_000_000_000).toFixed(2) + 'B';
    if (abs < 1_000_000_000_000_000) return (n / 1_000_000_000_000).toFixed(2) + 'T';
    return (n / 1_000_000_000_000_000).toFixed(2) + 'Qa';
  }
  if (abs < 10_000) return Math.floor(n).toLocaleString('ko-KR');
  if (abs < 100_000_000) return (n / 10_000).toFixed(abs < 100_000 ? 2 : 1) + '만';
  if (abs < 1_000_000_000_000) return (n / 100_000_000).toFixed(2) + '억';
  if (abs < 10_000_000_000_000_000) return (n / 1_000_000_000_000).toFixed(2) + '조';
  return (n / 10_000_000_000_000_000).toFixed(2) + '경';
};

window.ZAP.formatMult = function formatMult(n) {
  if (!isFinite(n)) return '∞';
  if (n < 10) return Number(n.toFixed(2)).toString();
  if (n < 100) return Number(n.toFixed(1)).toString();
  return window.ZAP.formatNum(n);
};

window.ZAP.formatExactPop = function formatExactPop(n) {
  const lang = window.ZAP.I18N ? window.ZAP.I18N.getLang() : 'ko';
  return Math.max(0, Math.floor(n)).toLocaleString(lang === 'en' ? 'en-US' : 'ko-KR');
};

(function () {
  const SAVE_KEY = 'zap100t_save_v3';

  function createDefaultState() {
    return {
      volts: 0,
      totalVolts: 0,
      dna: 0,
      totalDna: 0,
      stageIndex: 0,
      unlockedStage: 0,
      stageKills: [0, 0, 0, 0, 0, 0],
      stageBossDefeated: [false, false, false, false, false, false],
      totalKills: 0,
      bossKills: 0,
      runsPlayed: 0,
      peakDPS: 0,
      totalCounters: 0,
      bombBossHits: 0,
      speedClears: 0,
      highestWeaponTier: 0,
      totalPopKilled: 0,
      maxCombo: 0,
      playTime: 0,
      victoryShown: false,
      doctrine: 'storm',
      protocol: 1,
      achievements: {},
      skills: {
        weaponTier: 0,
      },
      meta: {},
      settings: {
        volume: 0.65,
        bgmVolume: 0.55,
        muted: false,
        bgm: true,
        shake: true,
        showNumbers: true,
        theme: 'light',
        lang: 'ko',
      },
    };
  }

  const State = {
    data: createDefaultState(),
    nodeMap: {},
    metaMap: {},
    _statsCache: null,
    _statsStageIdx: -1,

    invalidateStats() {
      this._statsCache = null;
      this._statsStageIdx = -1;
    },

    init() {
      this.nodeMap = {};
      for (const node of window.ZAP.CONFIG.SKILL_NODES) {
        this.nodeMap[node.id] = node;
      }
      this.metaMap = {};
      for (const mu of window.ZAP.CONFIG.META_UPGRADES) {
        this.metaMap[mu.id] = mu;
      }
      this.load();
      this.invalidateStats();
    },

    load() {
      try {
        const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem('zap100t_save_v2');
        if (!raw) return;
        const parsed = JSON.parse(raw);
        const def = createDefaultState();
        this.data = Object.assign(def, parsed);
        this.data.dna = Math.max(0, Number(parsed.dna) || 0);
        this.data.totalDna = Math.max(0, Number(parsed.totalDna) || 0);
        this.data.skills = Object.assign({ weaponTier: 0 }, parsed.skills || {});
        this.data.meta = Object.assign({}, parsed.meta || {});

        // Gentle migration from older v2 meta keys if present
        if (parsed.meta) {
          const oldEco = Math.max(parsed.meta.metaVoltGain || 0, parsed.meta.metaDnaGain || 0);
          if (oldEco > 0 && !this.data.meta.metaEconomy) this.data.meta.metaEconomy = oldEco;
          if (parsed.meta.metaTurret > 0 && !this.data.meta.metaDrones) {
            this.data.meta.metaDrones = Math.min(3, parsed.meta.metaTurret);
          }
        }

        for (const id of Object.keys(this.data.skills)) {
          const node = this.nodeMap[id];
          if (node) {
            this.data.skills[id] = Math.max(0, Math.min(node.maxLevel, Math.floor(this.data.skills[id] || 0)));
          } else {
            delete this.data.skills[id];
          }
        }
        for (const id of Object.keys(this.data.meta)) {
          const mu = this.metaMap[id];
          if (mu) {
            this.data.meta[id] = Math.max(0, Math.min(mu.maxLevel, Math.floor(this.data.meta[id] || 0)));
          } else {
            delete this.data.meta[id];
          }
        }
        this.data.settings = Object.assign(def.settings, parsed.settings || {});
        this.data.achievements = Object.assign({}, parsed.achievements || {});
        this.data.protocol = Math.max(1, Math.min(window.ZAP.CONFIG.MAX_PROTOCOL || 5, Math.floor(parsed.protocol || 1)));
        if (!window.ZAP.CONFIG.DOCTRINES.some((d) => d.id === this.data.doctrine)) {
          this.data.doctrine = 'storm';
        }
        if (!Array.isArray(this.data.stageKills) || this.data.stageKills.length < 6) {
          this.data.stageKills = [0, 0, 0, 0, 0, 0];
        }
        if (!Array.isArray(this.data.stageBossDefeated) || this.data.stageBossDefeated.length < 6) {
          this.data.stageBossDefeated = [false, false, false, false, false, false];
        }
        this.checkAchievements(true);
        this.invalidateStats();
      } catch (e) {
        console.warn('Save load failed, using fresh state:', e);
      }
    },

    save() {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(this.data));
      } catch (e) {
        // Ignore storage errors
      }
    },

    hardReset() {
      localStorage.removeItem(SAVE_KEY);
      localStorage.removeItem('zap100t_save_v2');
      this.data = createDefaultState();
      this.invalidateStats();
      this.save();
    },

    exportSave() {
      this.save();
      try {
        return btoa(unescape(encodeURIComponent(JSON.stringify(this.data))));
      } catch (e) {
        return '';
      }
    },

    importSave(code) {
      try {
        const json = decodeURIComponent(escape(atob(code.trim())));
        const parsed = JSON.parse(json);
        if (!parsed || typeof parsed !== 'object' || typeof parsed.totalKills !== 'number') return false;
        localStorage.setItem(SAVE_KEY, JSON.stringify(parsed));
        this.load();
        return true;
      } catch (e) {
        return false;
      }
    },

    getSkillLevel(id) {
      return this.data.skills[id] || 0;
    },

    // Permanent Meta-Upgrade Helpers (🧬 DNA only!)
    getMetaLevel(id) {
      return (this.data.meta && this.data.meta[id]) || 0;
    },

    getMetaCost(id) {
      const mu = this.metaMap[id];
      if (!mu) return Infinity;
      const lv = this.getMetaLevel(id);
      if (lv >= mu.maxLevel) return Infinity;
      return Math.floor(mu.baseCost * Math.pow(mu.costMult, lv));
    },

    canAffordMeta(id) {
      const mu = this.metaMap[id];
      if (!mu) return false;
      if (this.getMetaLevel(id) >= mu.maxLevel) return false;
      return this.data.dna >= this.getMetaCost(id);
    },

    buyMeta(id) {
      if (!this.canAffordMeta(id)) return false;
      const cost = this.getMetaCost(id);
      this.data.dna -= cost;
      if (!this.data.meta) this.data.meta = {};
      this.data.meta[id] = (this.data.meta[id] || 0) + 1;
      if (id === 'metaStartWeapon') {
        const startTier = Math.min(4, this.data.meta[id]);
        if ((this.data.skills.weaponTier || 0) < startTier) {
          this.data.skills.weaponTier = startTier;
        }
      }
      this.invalidateStats();
      this.save();
      return true;
    },

    countAffordableMeta() {
      let n = 0;
      for (const mu of window.ZAP.CONFIG.META_UPGRADES) {
        if (this.canAffordMeta(mu.id)) n++;
      }
      return n;
    },

    getStartVolts() {
      const lv = this.getMetaLevel('metaStartVolt');
      return lv <= 0 ? 0 : Math.floor(55 * Math.pow(2.8, lv - 1));
    },

    getStartWeaponTier() {
      return Math.min(4, this.getMetaLevel('metaStartWeapon'));
    },

    getBossTimeBonus() {
      const docBonus = this.data.doctrine === 'demolition' ? 3 : 0;
      return this.getMetaLevel('metaBossTime') * 2 + docBonus;
    },

    getProtocol() {
      return Math.max(1, Math.min(window.ZAP.CONFIG.MAX_PROTOCOL || 5, this.data.protocol || 1));
    },

    canAscendProtocol() {
      const maxP = window.ZAP.CONFIG.MAX_PROTOCOL || 5;
      if (this.getProtocol() >= maxP) return false;
      return this.data.totalPopKilled >= window.ZAP.CONFIG.TARGET_POPULATION || !!this.data.stageBossDefeated[5];
    },

    ascendProtocol() {
      if (!this.canAscendProtocol()) return false;
      this.data.protocol = this.getProtocol() + 1;
      this.data.totalPopKilled = 0;
      this.data.victoryShown = false;
      this.data.stageIndex = 0;
      this.data.unlockedStage = 0;
      this.data.stageKills = [0, 0, 0, 0, 0, 0];
      this.data.stageBossDefeated = [false, false, false, false, false, false];
      this.data.volts = this.getStartVolts();
      this.data.skills = { weaponTier: this.getStartWeaponTier() };
      this.checkAchievements(false);
      this.invalidateStats();
      this.save();
      return true;
    },

    getDoctrine() {
      const list = window.ZAP.CONFIG.DOCTRINES || [];
      return list.find((d) => d.id === this.data.doctrine) || list[0];
    },

    setDoctrine(id) {
      const list = window.ZAP.CONFIG.DOCTRINES || [];
      if (!list.some((d) => d.id === id)) return false;
      this.data.doctrine = id;
      this.invalidateStats();
      this.save();
      return true;
    },

    getAchievementCount() {
      const a = this.data.achievements || {};
      let c = 0;
      for (const item of window.ZAP.CONFIG.ACHIEVEMENTS || []) {
        if (a[item.id]) c++;
      }
      return c;
    },

    getAchievementBonus() {
      const count = this.getAchievementCount();
      return {
        count,
        dmgPct: count * 4,
        dnaPct: count * 3,
        dmgMult: 1 + count * 0.04,
        dnaMult: 1 + count * 0.03,
      };
    },

    unlockAchievement(id, silent = false) {
      if (!this.data.achievements) this.data.achievements = {};
      if (this.data.achievements[id]) return null;
      const def = (window.ZAP.CONFIG.ACHIEVEMENTS || []).find((a) => a.id === id);
      if (!def) return null;
      this.data.achievements[id] = true;
      this.invalidateStats();
      if (!silent) this.save();
      return def;
    },

    checkAchievements(silent = false) {
      const d = this.data;
      const unlocked = [];
      const check = (id, cond) => {
        if (cond) {
          const a = this.unlockAchievement(id, silent);
          if (a) unlocked.push(a);
        }
      };
      const curTier = Math.max(d.highestWeaponTier || 0, this.getSkillLevel('weaponTier'));
      if (curTier > (d.highestWeaponTier || 0)) d.highestWeaponTier = curTier;
      check('first_blood', (d.totalKills || 0) >= 1);
      check('boss_z1', !!d.stageBossDefeated[0]);
      check('boss_z3', !!d.stageBossDefeated[2]);
      check('boss_z6', !!d.stageBossDefeated[5]);
      check('counter_1', (d.totalCounters || 0) >= 1);
      check('counter_10', (d.totalCounters || 0) >= 10);
      check('bomb_boss', (d.bombBossHits || 0) >= 3);
      check('speed_clear', (d.speedClears || 0) >= 1);
      check('combo_100', (d.maxCombo || 0) >= 100);
      check('combo_500', (d.maxCombo || 0) >= 500);
      check('combo_1000', (d.maxCombo || 0) >= 1000);
      check('weapon_t5', curTier >= 4);
      check('weapon_t10', curTier >= 9);
      check('drone_max', this.getMetaLevel('metaDrones') >= 3);
      check('extinction_100t', (d.totalPopKilled || 0) >= window.ZAP.CONFIG.TARGET_POPULATION || this.getProtocol() >= 2);
      check('protocol_2', this.getProtocol() >= 2);
      return unlocked;
    },

    getDnaMult() {
      const pMult = 1 + (this.getProtocol() - 1) * 0.5;
      const docMult = this.data.doctrine === 'swarmDrone' ? 1.18 : 1;
      const achMult = this.getAchievementBonus().dnaMult;
      return (1 + this.getMetaLevel('metaEconomy') * 0.25) * pMult * docMult * achMult;
    },

    // Fast-Break: Previously cleared zones summon their boss in 45% kills!
    isFastBreakZone(stageIdx) {
      const lastIdx = window.ZAP.CONFIG.STAGES.length - 1;
      return stageIdx < lastIdx && !!this.data.stageBossDefeated[stageIdx];
    },

    getEffectiveBossQuota(stageIdx) {
      const stage = window.ZAP.CONFIG.STAGES[stageIdx] || window.ZAP.CONFIG.STAGES[0];
      if (this.isFastBreakZone(stageIdx)) {
        return Math.max(10, Math.floor(stage.bossQuota * 0.45));
      }
      return stage.bossQuota;
    },

    prepareRunStart() {
      this.data.stageIndex = 0;
      this.data.stageKills = [0, 0, 0, 0, 0, 0];
      this.data.volts = this.getStartVolts();
      this.data.skills = {
        weaponTier: this.getStartWeaponTier(),
      };
      this.invalidateStats();
    },

    getWeaponTier() {
      const idx = Math.min(
        window.ZAP.CONFIG.WEAPON_TIERS.length - 1,
        Math.max(0, this.getSkillLevel('weaponTier'))
      );
      return window.ZAP.CONFIG.WEAPON_TIERS[idx];
    },

    getNextWeaponTier() {
      const lv = this.getSkillLevel('weaponTier');
      return window.ZAP.CONFIG.WEAPON_TIERS[lv + 1] || null;
    },

    getWeaponEvolutionLockReason() {
      const next = this.getNextWeaponTier();
      if (!next) return '';
      const t = window.ZAP.t || ((k) => k);
      const I = window.ZAP.I18N;
      const reasons = [];
      if (next.reqStage !== undefined && this.data.unlockedStage < next.reqStage) {
        reasons.push(t('lockReachStage', { n: next.reqStage + 1 }));
      }
      if (next.reqSkill) {
        const curLv = this.getSkillLevel(next.reqSkill.id);
        if (curLv < next.reqSkill.level) {
          const node = this.nodeMap[next.reqSkill.id];
          const nm = node && I ? I.skillName(node) : (node?.name || next.reqSkill.id);
          reasons.push(t('lockNeedSkill', { name: nm, lv: next.reqSkill.level }));
        }
      }
      return reasons.length > 0 ? `${reasons.join(' + ')}${t('lockNeedSuffix')}` : '';
    },

    isOverdriveUnlocked() {
      return this.data.stageIndex >= 1 || this.data.unlockedStage >= 1 || this.getSkillLevel('weaponTier') >= 3;
    },

    getNodeLockReason(id) {
      const node = this.nodeMap[id];
      if (!node) return '';
      const t = window.ZAP.t || ((k) => k);
      const I = window.ZAP.I18N;
      if (node.minWeaponTier !== undefined && this.getSkillLevel('weaponTier') < node.minWeaponTier) {
        const reqW = window.ZAP.CONFIG.WEAPON_TIERS[node.minWeaponTier];
        return t('lockUnlockWeapon', { tag: reqW.tag, name: I ? I.weaponShort(reqW) : reqW.shortName });
      }
      if (node.minStage !== undefined && this.data.unlockedStage < node.minStage) {
        return t('lockUnlockStage', { n: node.minStage + 1 });
      }
      return '';
    },

    isNodeUnlocked(id) {
      return this.getNodeLockReason(id) === '';
    },

    getNodeCostAt(id, lv) {
      const node = this.nodeMap[id];
      if (!node || lv >= node.maxLevel) return Infinity;
      if (Array.isArray(node.customCosts) && node.customCosts[lv] !== undefined) {
        return Math.max(1, Math.floor(node.customCosts[lv]));
      }
      return Math.max(1, Math.floor(node.baseCost * Math.pow(node.costMult, lv)));
    },

    getNodeCost(id) {
      return this.getNodeCostAt(id, this.getSkillLevel(id));
    },

    canAffordNode(id) {
      const node = this.nodeMap[id];
      if (!node) return false;
      if (id === 'weaponTier' && this.getWeaponEvolutionLockReason() !== '') return false;
      if (!this.isNodeUnlocked(id)) return false;
      const lv = this.getSkillLevel(id);
      if (lv >= node.maxLevel) return false;
      return this.data.volts >= this.getNodeCost(id);
    },

    buyNode(id) {
      if (!this.canAffordNode(id)) return false;
      const cost = this.getNodeCost(id);
      this.data.volts -= cost;
      this.data.skills[id] = (this.data.skills[id] || 0) + 1;
      this.invalidateStats();
      this.save();
      return true;
    },

    getBestQuickUpgrade() {
      if (this.canAffordNode('weaponTier')) {
        return { node: this.nodeMap.weaponTier, cost: this.getNodeCost('weaponTier') };
      }
      let best = null;
      let bestCost = Infinity;
      for (const node of window.ZAP.CONFIG.SKILL_NODES) {
        if (node.id === 'weaponTier') continue;
        if (!this.canAffordNode(node.id)) continue;
        const c = this.getNodeCost(node.id);
        if (c < bestCost) {
          bestCost = c;
          best = { node, cost: c };
        }
      }
      return best;
    },

    getStage() {
      return window.ZAP.CONFIG.STAGES[this.data.stageIndex] || window.ZAP.CONFIG.STAGES[0];
    },

    getStats() {
      if (this._statsCache && this._statsStageIdx === this.data.stageIndex) {
        return this._statsCache;
      }

      const s = (id) => this.getSkillLevel(id);
      const weapon = this.getWeaponTier();
      const stage = this.getStage();

      const voltageLv = s('voltage');
      const radiusLv = s('radius');
      const voltLv = s('voltGain');
      const spawnLv = s('spawnRate');
      const critLv = s('crit');
      const supportLv = s('autoSupport');
      const chainLv = s('chainCount');
      const popLv = s('popBoost');

      // Permanent DNA Meta + Protocol + Mastery + Doctrine Multipliers
      const protocol = this.getProtocol();
      const docId = this.data.doctrine || 'storm';
      const achBonus = this.getAchievementBonus();
      const protoDmgMult = Math.pow(1.4, protocol - 1);
      const protoPopMult = Math.pow(2.5, protocol - 1);

      const metaDmgMult = Math.pow(1.36, this.getMetaLevel('metaDamage')) * protoDmgMult * achBonus.dmgMult;
      const metaVoltMult = Math.pow(1.28, this.getMetaLevel('metaEconomy')) * (docId === 'swarmDrone' ? 1.18 : 1);
      const metaCritChance = this.getMetaLevel('metaCrit') * 0.04 + (docId === 'storm' ? 0.08 : 0);
      const metaCritMult = this.getMetaLevel('metaCrit') * 0.20;
      const metaDroneCount = this.getMetaLevel('metaDrones');
      const metaPopMult = Math.pow(1.75, this.getMetaLevel('metaPopMult')) * protoPopMult;

      const baseDamage = 10 * weapon.dmgMult * Math.pow(1.24, voltageLv) * metaDmgMult;
      const zapRadius = Math.min(255, 42 + weapon.radiusBonus + radiusLv * 11);
      const rawTicks = 3.8 + weapon.tickBonus * 0.55 + radiusLv * 0.5;
      const ticksPerSec = Math.min(14, rawTicks);
      const overflowDmgBoost = rawTicks > 14 ? rawTicks / 14 : 1;

      const critChance = Math.min(0.88, 0.08 + critLv * 0.05 + metaCritChance + (weapon.tier >= 4 ? 0.06 : 0));
      const critMult = 2.0 + critLv * 0.24 + metaCritMult;
      const feverDuration = 7.0 + critLv * 1.0;
      const feverChargeMult = 1 + critLv * 0.16;

      const vortexLevel = radiusLv >= 5 ? Math.min(6, radiusLv - 4) : 0;
      const vortexRadius = vortexLevel > 0 ? Math.min(340, 175 + vortexLevel * 28) : 0;
      const vortexStrength = vortexLevel > 0 ? 120 * (1 + vortexLevel * 0.35) : 0;

      const builtInChains = (weapon.tier >= 8 ? 5 : weapon.tier >= 6 ? 3 : weapon.tier >= 4 ? 2 : weapon.tier >= 3 ? 1 : 0) + (docId === 'storm' ? 2 : 0);
      const chainJumps = Math.min(12, chainLv + builtInChains);
      const chainRange = Math.min(250, 128 + chainLv * 14 + (weapon.tier >= 4 ? 22 : 0));
      const chainDmgRatio = 0.72 + chainLv * 0.14;
      const chainBranches = chainLv >= 4 || weapon.tier >= 7 ? 2 : 1;
      const chainCritLevel = chainLv >= 3 ? Math.min(5, chainLv - 2) : 0;
      const deathNovaChance = Math.min(0.5, chainLv * 0.09);
      const deathNovaRadius = 92 + chainLv * 12;

      const empRadius = Math.min(340, 125 + weapon.radiusBonus * 0.85 + critLv * 20);
      const empCooldown = Math.max(0.7, (2.2 - critLv * 0.11 - weapon.tier * 0.05) * (docId === 'storm' ? 0.82 : 1));
      const empDamage = baseDamage * overflowDmgBoost * (2.6 + critLv * 0.42);

      // Doctrine Special Combat Multipliers
      const droneDmgMult = docId === 'swarmDrone' ? 1.75 : 1;
      const supportDmgMult = docId === 'swarmDrone' ? 1.50 : 1;
      const bombSpawnMult = docId === 'demolition' ? 2.2 : 1;
      const counterBombBonus = docId === 'demolition' ? 1.45 : 1;

      // Unified Auto-Support scaling (UV Lamps + Coils + Laser Turrets + Orbiting Satellites)
      const uvLampCount = Math.min(3, Math.ceil(supportLv / 2));
      const uvPullStrength = 60 + supportLv * 26;
      const coilCount = Math.min(3, Math.floor((supportLv + 1) / 3));
      const coilSlow = Math.min(0.65, 0.22 + supportLv * 0.07);
      const turretCount = Math.min(5, Math.floor((supportLv + 1) / 2));
      const orbitTeslaCount = Math.min(3, Math.floor(supportLv / 2));
      const droneCount = Math.min(3, metaDroneCount);

      const voltMult = Math.pow(1.24, voltLv) * metaVoltMult * stage.voltMult;
      const magnetRadius = voltLv >= 5 ? 2500 : 185 + voltLv * 100;
      const magnetSpeed = 540 + Math.min(8, voltLv) * 120;
      const rareLuckMult = 1 + voltLv * 0.14;
      const goldenRewardMult = 14 + voltLv * 2.5;
      const comboMaxMult = 2.4 + critLv * 0.4;
      const comboDecayTime = 2.8 + critLv * 0.25;
      const bossDamageMult = 1 + popLv * 0.18;
      const bossVoltMult = 1 + popLv * 0.24;

      // Smooth 60FPS-Locked Escalation Curve
      const stageCap = stage.baseCap || 16;
      const stageDensity = stage.densityMult || 0.75;
      const spawnCapPerLv = stage.id === 0 ? 3 : stage.id === 1 ? 6 : 8;
      const maxMosquitoes = Math.min(215, stageCap + spawnLv * spawnCapPerLv);
      const spawnInterval = Math.max(0.055, 0.7 / (stageDensity * (1 + spawnLv * 0.28)));
      const swarmChance = stage.id === 0 ? 0 : Math.min(0.5, 0.13 + spawnLv * 0.035 + (stage.id - 1) * 0.05);
      const swarmBonusSize = Math.min(12, Math.floor(spawnLv * 1.2));
      const floodScale = 1 + spawnLv * 0.16;
      const floodInterval = Math.max(5.5, 11.5 - stage.id * 0.9 - spawnLv * 0.22);

      const popPerKill = Math.max(
        1,
        Math.floor(stage.popScale * Math.pow(1.48, popLv) * metaPopMult)
      );

      const orbitalLevel = popLv >= 3 ? Math.min(5, popLv - 2) : 0;
      const orbitalCooldown = Math.max(4.8, 11 - popLv * 0.55);

      this._statsStageIdx = this.data.stageIndex;
      this._statsCache = {
        weapon,
        baseDamage: baseDamage * overflowDmgBoost,
        zapRadius,
        ticksPerSec,
        critChance,
        critMult,
        feverDuration,
        feverChargeMult,
        vortexLevel,
        vortexRadius,
        vortexStrength,
        chainJumps,
        chainRange,
        chainDmgRatio,
        chainBranches,
        chainCritLevel,
        deathNovaChance,
        deathNovaRadius,
        empRadius,
        empCooldown,
        empDamage,
        uvLampCount,
        uvPullStrength,
        coilCount,
        coilSlow,
        turretCount,
        orbitTeslaCount,
        droneCount,
        droneDmgMult,
        supportDmgMult,
        bombSpawnMult,
        counterBombBonus,
        voltMult,
        magnetRadius,
        magnetSpeed,
        rareLuckMult,
        goldenRewardMult,
        comboMaxMult,
        comboDecayTime,
        bossDamageMult,
        bossVoltMult,
        maxMosquitoes,
        spawnInterval,
        swarmChance,
        swarmBonusSize,
        floodScale,
        floodInterval,
        popPerKill,
        orbitalLevel,
        orbitalCooldown,
      };
      return this._statsCache;
    },
  };

  window.ZAP.State = State;
})();
