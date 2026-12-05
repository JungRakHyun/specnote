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
      maxZ6Streak: 0,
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
      weaponPath: 'palm',
      discoveredTier: { palm: 0, swatter: 0, spray: 0, zapper: 0 },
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
      for (const tu of window.ZAP.CONFIG.PATH_TECH_UPGRADES || []) {
        this.metaMap[tu.id] = tu;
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

        // Gentle migration from older v2/v3 meta keys if present
        if (parsed.meta) {
          const oldEco = Math.max(parsed.meta.metaVoltGain || 0, parsed.meta.metaDnaGain || 0);
          if (oldEco > 0 && !this.data.meta.metaEconomy) this.data.meta.metaEconomy = oldEco;
          if (parsed.meta.metaTurret > 0 && !this.data.meta.metaDrones) {
            this.data.meta.metaDrones = Math.min(3, parsed.meta.metaTurret);
          }
          if (parsed.meta.metaStartWeapon > 0 && !this.data.meta.techPalm) {
            this.data.meta.techPalm = Math.min(5, parsed.meta.metaStartWeapon);
          }
        }
        if (!(window.ZAP.CONFIG.WEAPON_PATHS || []).some((p) => p.id === this.data.weaponPath)) {
          this.data.weaponPath = 'palm';
        }
        const rawDisc = parsed.discoveredTier || {};
        this.data.discoveredTier = {
          palm: Math.max(0, Math.min(4, Math.floor(rawDisc.palm || 0))),
          swatter: Math.max(0, Math.min(4, Math.floor(rawDisc.swatter || 0))),
          spray: Math.max(0, Math.min(4, Math.floor(rawDisc.spray || 0))),
          zapper: Math.max(0, Math.min(4, Math.floor(rawDisc.zapper || 0))),
        };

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
      const activePath = this.getActivePath();
      if (activePath && activePath.metaId === id) {
        const startTier = this.getStartWeaponTier();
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
      for (const tu of window.ZAP.CONFIG.PATH_TECH_UPGRADES || []) {
        if (this.canAffordMeta(tu.id)) n++;
      }
      for (const mu of window.ZAP.CONFIG.META_UPGRADES) {
        if (this.canAffordMeta(mu.id)) n++;
      }
      return n;
    },

    getActivePath() {
      const list = window.ZAP.CONFIG.WEAPON_PATHS || [];
      return list.find((p) => p.id === this.data.weaponPath) || list[0];
    },

    setWeaponPath(id) {
      const list = window.ZAP.CONFIG.WEAPON_PATHS || [];
      if (!list.some((p) => p.id === id)) return false;
      this.data.weaponPath = id;
      this.data.skills.weaponTier = this.getStartWeaponTier(id);
      this.invalidateStats();
      this.save();
      return true;
    },

    getWeaponTiers(pathId = null) {
      const list = window.ZAP.CONFIG.WEAPON_PATHS || [];
      const p = pathId ? (list.find((x) => x.id === pathId) || list[0]) : this.getActivePath();
      return (p && p.tiers) || window.ZAP.CONFIG.WEAPON_TIERS;
    },

    getDiscoveredTier(pathId = null) {
      const pid = pathId || this.data.weaponPath || 'palm';
      const map = this.data.discoveredTier || {};
      return Math.max(0, Math.min(4, Math.floor(map[pid] || 0)));
    },

    isWeaponDiscovered(tierIdx, pathId = null) {
      return tierIdx <= this.getDiscoveredTier(pathId);
    },

    markWeaponDiscovered(tierIdx, pathId = null) {
      const pid = pathId || this.data.weaponPath || 'palm';
      if (!this.data.discoveredTier) this.data.discoveredTier = { palm: 0, swatter: 0, spray: 0, zapper: 0 };
      const clamped = Math.max(0, Math.min(4, Math.floor(tierIdx || 0)));
      if (clamped > (this.data.discoveredTier[pid] || 0)) {
        this.data.discoveredTier[pid] = clamped;
      }
    },

    getPathTechLevel(pathId = null) {
      const list = window.ZAP.CONFIG.WEAPON_PATHS || [];
      const p = pathId ? (list.find((x) => x.id === pathId) || list[0]) : this.getActivePath();
      return p ? this.getMetaLevel(p.metaId) : 0;
    },

    getPathTechBonuses(pathId = null) {
      const lv = Math.max(0, Math.min(5, this.getPathTechLevel(pathId)));
      const dmgTable = [1.0, 1.30, 1.70, 2.35, 3.30, 4.80];
      const ultTable = [1.0, 1.12, 1.25, 1.48, 1.78, 2.20];
      return {
        level: lv,
        dmgMult: dmgTable[lv],
        ultimateMult: ultTable[lv],
        startTier: lv >= 4 ? 2 : lv >= 2 ? 1 : 0,
        popMult: lv >= 5 ? 2.0 : 1.0,
      };
    },

    getStartVolts() {
      const lv = this.getMetaLevel('metaStartVolt');
      return lv <= 0 ? 0 : Math.floor(55 * Math.pow(2.8, lv - 1));
    },

    getStartWeaponTier(pathId = null) {
      const techLv = this.getPathTechLevel(pathId);
      if (techLv >= 4) return 2; // Start at T3!
      if (techLv >= 2) return 1; // Start at T2!
      return 0;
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
      return this.data.totalPopKilled >= window.ZAP.CONFIG.TARGET_POPULATION;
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
      const discTotal = this.getTotalDiscoveredWeapons().count;
      const allPathsS4 = (window.ZAP.CONFIG.WEAPON_PATHS || []).every((p) => this.getDiscoveredTier(p.id) >= 3);
      check('first_blood', (d.totalKills || 0) >= 1);
      check('boss_z1', !!d.stageBossDefeated[0]);
      check('boss_z3', !!d.stageBossDefeated[2]);
      check('boss_z6', !!d.stageBossDefeated[5]);
      check('z6_endless_3', (d.maxZ6Streak || 0) >= 3);
      check('counter_1', (d.totalCounters || 0) >= 1);
      check('counter_10', (d.totalCounters || 0) >= 10);
      check('bomb_boss', (d.bombBossHits || 0) >= 3);
      check('speed_clear', (d.speedClears || 0) >= 1);
      check('combo_100', (d.maxCombo || 0) >= 100);
      check('combo_500', (d.maxCombo || 0) >= 500);
      check('combo_1000', (d.maxCombo || 0) >= 1000);
      check('weapon_t5', curTier >= 3);
      check('weapon_t10', curTier >= 4);
      check('codex_10', discTotal >= 10);
      check('all_paths_s4', allPathsS4);
      check('codex_20', discTotal >= 20);
      check('drone_max', this.getMetaLevel('metaDrones') >= 3);
      check('extinction_100t', (d.totalPopKilled || 0) >= window.ZAP.CONFIG.TARGET_POPULATION || this.getProtocol() >= 2);
      check('protocol_2', this.getProtocol() >= 2);
      return unlocked;
    },

    getDnaMult() {
      const pMult = 1 + (this.getProtocol() - 1) * 0.5;
      const docMult = this.data.doctrine === 'swarmDrone' ? 1.18 : 1;
      const achMult = this.getAchievementBonus().dnaMult;
      return (1 + this.getMetaLevel('metaEconomy') * 0.20) * pMult * docMult * achMult;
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
      const startTier = this.getStartWeaponTier();
      this.data.skills = {
        weaponTier: startTier,
      };
      this.markWeaponDiscovered(startTier);
      this.invalidateStats();
    },

    getWeaponTier() {
      const tiers = this.getWeaponTiers();
      const idx = Math.min(tiers.length - 1, Math.max(0, this.getSkillLevel('weaponTier')));
      return tiers[idx];
    },

    getNextWeaponTier() {
      const tiers = this.getWeaponTiers();
      const lv = this.getSkillLevel('weaponTier');
      return tiers[lv + 1] || null;
    },

    getWeaponEvolutionShortHint() {
      const next = this.getNextWeaponTier();
      if (!next) return '';
      const isEn = window.ZAP.I18N && window.ZAP.I18N.getLang() === 'en';
      if (next.reqTechLv !== undefined && this.getPathTechLevel() < next.reqTechLv) {
        return isEn ? `LAB ${next.reqTechLv}` : `진화${next.reqTechLv}`;
      }
      if (next.reqStage !== undefined && this.data.unlockedStage < next.reqStage) {
        return isEn ? `A${next.reqStage + 1}` : `${next.reqStage + 1}구역`;
      }
      if (next.reqSkill) {
        const curLv = this.getSkillLevel(next.reqSkill.id);
        if (curLv < next.reqSkill.level) {
          return isEn ? `PWR ${next.reqSkill.level}` : `화력${next.reqSkill.level}`;
        }
      }
      return '';
    },

    getTotalDiscoveredWeapons() {
      const paths = window.ZAP.CONFIG.WEAPON_PATHS || [];
      let count = 0;
      let total = 0;
      for (const p of paths) {
        total += (p.tiers || []).length;
        count += this.getDiscoveredTier(p.id) + 1;
      }
      return { count, total };
    },

    getWeaponEvolutionLockReason() {
      const next = this.getNextWeaponTier();
      if (!next) return '';
      const t = window.ZAP.t || ((k) => k);
      const I = window.ZAP.I18N;
      const reasons = [];
      if (next.reqTechLv !== undefined && this.getPathTechLevel() < next.reqTechLv) {
        reasons.push(t('lockNeedTech', { lv: next.reqTechLv }));
      }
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
      return this.data.stageIndex >= 1 || this.data.unlockedStage >= 1 || this.getSkillLevel('weaponTier') >= 2;
    },

    getNodeLockReason(id) {
      const node = this.nodeMap[id];
      if (!node) return '';
      const t = window.ZAP.t || ((k) => k);
      const I = window.ZAP.I18N;
      if (node.minWeaponTier !== undefined && this.getSkillLevel('weaponTier') < node.minWeaponTier) {
        if (this.isWeaponDiscovered(node.minWeaponTier)) {
          const tiers = this.getWeaponTiers();
          const reqW = tiers[Math.min(node.minWeaponTier, tiers.length - 1)];
          return t('lockUnlockWeapon', { name: I ? I.weaponShort(reqW) : reqW.shortName });
        }
        return t('lockUnlockWeaponHidden', { tier: node.minWeaponTier + 1 });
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
      if (id === 'weaponTier') {
        this.markWeaponDiscovered(this.data.skills[id]);
      }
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

      // Permanent DNA Meta + Path Awakening + Protocol + Mastery + Doctrine Multipliers
      const activePath = this.getActivePath();
      const pathId = activePath ? activePath.id : 'palm';
      const techBonus = this.getPathTechBonuses(pathId);
      const protocol = this.getProtocol();
      const docId = this.data.doctrine || 'storm';
      const achBonus = this.getAchievementBonus();
      const protoDmgMult = Math.pow(1.4, protocol - 1);
      const protoPopMult = Math.pow(2.5, protocol - 1);

      const slamLv = this.getMetaLevel('metaSlamBoost');
      const slamBoostMult = 1 + slamLv * 0.28;
      const slamCdMult = Math.max(0.55, 1 - slamLv * 0.05);

      const metaDmgMult = Math.pow(1.32, this.getMetaLevel('metaDamage')) * techBonus.dmgMult * protoDmgMult * achBonus.dmgMult;
      const metaVoltMult = Math.pow(1.24, this.getMetaLevel('metaEconomy')) * (docId === 'swarmDrone' ? 1.18 : 1);
      const metaCritChance = this.getMetaLevel('metaCrit') * 0.04 + (docId === 'storm' ? 0.08 : 0) + (pathId === 'palm' ? 0.08 : 0);
      const metaCritMult = this.getMetaLevel('metaCrit') * 0.20 + (pathId === 'palm' ? 0.25 : 0);
      const metaDroneCount = this.getMetaLevel('metaDrones');
      const metaPopMult = Math.pow(1.48, this.getMetaLevel('metaPopMult')) * techBonus.popMult * protoPopMult;

      const baseDamage = 10 * weapon.dmgMult * Math.pow(1.24, voltageLv) * metaDmgMult;
      const pathRangeMult = pathId === 'swatter' ? 1.26 : pathId === 'spray' ? 1.12 : 1.0;
      const zapRadius = Math.min(275, (42 + weapon.radiusBonus + radiusLv * 11) * pathRangeMult);
      const pathRateMult = pathId === 'swatter' ? 1.18 : 1.0;
      const rawTicks = (3.8 + weapon.tickBonus * 0.55 + radiusLv * 0.5) * pathRateMult;
      const ticksPerSec = Math.min(14, rawTicks);
      const overflowDmgBoost = rawTicks > 14 ? rawTicks / 14 : 1;

      const critChance = Math.min(0.90, 0.08 + critLv * 0.05 + metaCritChance + (weapon.tier >= 3 ? 0.06 : 0));
      const critMult = 2.0 + critLv * 0.24 + metaCritMult;
      const feverDuration = 7.0 + critLv * 1.0;
      const feverChargeMult = 1 + critLv * 0.16;

      const vortexLevel = radiusLv >= 4 ? Math.min(6, radiusLv - 3) : (pathId === 'swatter' && weapon.tier >= 2 ? 1 : 0);
      const vortexRadius = vortexLevel > 0 ? Math.min(340, 175 + vortexLevel * 28) : 0;
      const vortexStrength = vortexLevel > 0 ? 120 * (1 + vortexLevel * 0.35) : 0;

      const zapperChainBonus = pathId === 'zapper' ? (2 + weapon.tier) : (weapon.tier >= 4 ? 3 : weapon.tier >= 3 ? 1 : 0);
      const builtInChains = zapperChainBonus + (docId === 'storm' ? 2 : 0);
      const chainJumps = Math.min(12, chainLv + builtInChains);
      const chainRange = Math.min(265, 128 + chainLv * 14 + (pathId === 'zapper' ? 35 : 0) + (weapon.tier >= 3 ? 22 : 0));
      const chainDmgRatio = 0.72 + chainLv * 0.14;
      const chainBranches = chainLv >= 4 || (pathId === 'zapper' && weapon.tier >= 3) ? 2 : 1;
      const chainCritLevel = chainLv >= 3 ? Math.min(5, chainLv - 2) : 0;
      const deathNovaChance = Math.min(0.5, chainLv * 0.09);
      const deathNovaRadius = 92 + chainLv * 12;

      const pathSlamBonus = pathId === 'palm' ? 1.45 : 1.0;
      const empRadius = Math.min(365, (125 + weapon.radiusBonus * 0.9 + critLv * 20) * (pathId === 'palm' && weapon.tier >= 3 ? 1.25 : 1));
      const empCooldown = Math.max(0.65, (2.15 - critLv * 0.10 - weapon.tier * 0.08) * (docId === 'storm' ? 0.82 : 1) * (pathId === 'palm' ? 0.9 : 1) * slamCdMult);
      const empDamage = baseDamage * overflowDmgBoost * (2.6 + critLv * 0.42) * pathSlamBonus * slamBoostMult * techBonus.ultimateMult;
      const ultimatePowerMult = slamBoostMult * techBonus.ultimateMult;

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
        Math.floor(stage.popScale * Math.pow(1.34, popLv) * metaPopMult)
      );

      const orbitalLevel = popLv >= 3 ? Math.min(5, popLv - 2) : 0;
      const orbitalCooldown = Math.max(4.8, 11 - popLv * 0.55);

      this._statsStageIdx = this.data.stageIndex;
      this._statsCache = {
        weapon,
        weaponPath: pathId,
        pathTechLv: techBonus.level,
        ultimatePowerMult,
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
