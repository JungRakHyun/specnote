// ZAP 100T — Lightweight Global Steam Localization (Korean / English)
window.ZAP = window.ZAP || {};

(function () {
  const STRINGS = {
    ko: {
      docTitle: 'ZAP 100T — 지구 모기 100조 마리 멸종 작전',
      remainingLabel: '남은 모기',
      extinctDone: '0 (멸종 완료!)',
      extinctDoneShort: '멸종 완료!',
      baseBtn: '기지',
      homeBtn: '← 홈',
      bossFighting: '보스 교전 중',
      bossQuota: '보스 {k} / {q}',
      bossQuotaFast: '쾌속 보스 {k} / {q}',
      bossTag: 'BOSS',
      bossEnrage: '격노',
      onboardingA: '모기 스쳐 잡기 ·',
      onboardingB: '클릭으로 강타',
      homeTitleHtml: '지구 모기 100조 마리<br />멸종 작전',
      homeSubHtml: '매 판 <strong>ZONE 1</strong>부터 멈춤 없이 연속 돌파! 모은 <strong>DNA</strong>로 영구 강화를 올려 더 멀리 밀어붙이세요.',
      startTag: '시작 {tag}',
      remainingChip: '남은 모기 {pop}',
      receiptEscaped: 'TIME UP · 보스 도주',
      receiptRetreat: '기지 복귀',
      receiptStage: '도달 · ZONE {n} ({name})',
      receiptBossRemain: '남은 체력 {pct}%',
      receiptKillsLbl: '이번 판 처치',
      receiptDnaLbl: '획득 DNA',
      receiptComboLbl: '최고 콤보',
      receiptKillsVal: '{n}마리',
      receiptBonus: '피해 +{ico}{n}',
      ctaLaunch: '출격!',
      ctaRetry: '다시 도전!',
      ctaRelaunch: '재출격!',
      ctaMeta: '영구 강화',
      ctaMetaLaunch: '바로 출격!',
      bestRecord: '최고 기록 · ZONE {n} ({name})',
      goalZone1: '목표 · ZONE 1 ({name})',
      bossMetaCleared: '클리어 구역 쾌속 돌파 · 제한 {s}초',
      bossMetaBase: '보스 제한 {s}초',
      fastLabel: '쾌속',
      targetTag: 'Z{n} TARGET',
      clearTag: 'Z{n} CLEAR',
      lockedTag: 'Z{n} LOCKED',
      bossPreviewStats: '{s}초 · +{ico}{dna}',
      doctrineHeading: '출격 특전',
      protocolBanner: '프로토콜 {rom}',
      protocolAscendBtn: '프로토콜 {rom} 승천!',
      protocolAscendTip: '100조 멸종 초기화 대신 영구 DNA +50% · 화력 ×1.4 · 멸종 ×2.5!',
      powerStripLeft: '영구 화력 ×{dmg} · 보스 +{sec}초{drone}{ach}',
      powerStripRight: '시작 {tag} · {ico}{volt}',
      dronePart: ' · 드론 {n}',
      achPart: ' · 업적 +{pct}%',
      metaTitle: '영구 강화',
      metaSub: '판이 끝나도 유지되는 영구 성장 · 카드를 눌러 즉시 강화',
      metaSummary: '화력 ×{dmg} · 보스 +{sec}초 · 시작 {tag} / {ico}{volt} · 수익 ×{eco} · 드론 {drones}기',
      metaFooterHint: '[1~8] 즉시 강화 · [ESC] 홈 · [SPACE] 출격',
      trophiesTitle: '마스터리 업적',
      trophiesSub: '업적 1개당 영구 전체 화력 +4% · DNA +3% 누적 적용',
      trophiesBonus: '현재 보너스: 화력 +{dmg}% · DNA +{dna}%',
      achUnlockedToast: '업적 달성 · {name}',
      dttFinalMax: '최종 진화 완료',
      dttMaxed: '최고 레벨 달성',
      dttClickEvolve: '클릭해 진화 · {ico}{cost}',
      dttClickBuy: '클릭해 강화 · {ico}{cost}',
      dttClickMulti: '클릭해 +{n} 구매 · {ico}{cost}',
      dttNeedCost: '필요 비용 · {ico}{cost}',
      settingsTitle: '작전 통계 & 설정',
      statWeapon: '현재 장비',
      statPop: '누적 멸종 모기',
      statDps: '최고 초당 화력',
      statCombo: '최고 콤보',
      statBossRuns: '보스 격파 / 출격',
      statTime: '플레이 시간',
      statPopVal: '{n} 마리',
      statBossRunsVal: '{b}승 · {r}회',
      statTimeVal: '{m}분 {s}초',
      setSfxVol: '효과음 볼륨',
      setBgmVol: '배경음 볼륨',
      setBgm: '배경음 (BGM)',
      setShake: '화면 진동',
      setNumbers: '데미지 / 볼트 숫자 팝업',
      setLang: '언어 / Language',
      setFullscreen: '전체 화면 (F11)',
      controlsTitle: '조작법',
      ctrlPulse: '강타 · 보스 돌진 카운터',
      ctrlHotkeys: '장비 진화 · 실시간 강화',
      ctrlQuick: '추천 강화 · ×1/MAX 전환',
      ctrlEsc: '기지 복귀 / 창 닫기',
      savePlaceholder: '세이브 코드를 붙여넣으세요...',
      btnApply: '적용',
      btnClose: '닫기',
      btnExport: '세이브 복사',
      btnImport: '불러오기',
      btnReset: '초기화',
      btnResetConfirm: '정말 초기화?',
      victoryTitle: '지구 모기 완전 멸종 달성!',
      victorySub: '인류 역사상 최초로 여름밤 창문을 활짝 열고 꿀잠 잘 수 있는 날이 왔습니다.',
      victoryEndless: '∞ 무한 오버드라이브 계속하기',
      toastSaveCopied: '세이브 코드 복사 완료!',
      toastSaveCopyManual: '코드를 Ctrl+C로 복사하세요.',
      toastSaveLoaded: '세이브 불러오기 완료!',
      toastSaveInvalid: '유효하지 않은 세이브 코드입니다.',
      toastResetDone: '진행 데이터가 초기화되었습니다.',
      toastEvolved: '장비 진화 · {name}',
      toastEvolveLock: '진화 조건: {reason}',
      toastBossSpawn: '{name} 출현!',
      toastProtocolUp: '멸종 프로토콜 {rom} 개시!!',
      lockReachStage: 'Z{n} 도달',
      lockNeedSkill: '{name} Lv.{lv}',
      lockNeedSuffix: ' 필요',
      lockUnlockWeapon: '{tag} {name} 해금',
      lockUnlockStage: 'Z{n} 도달 시 해금',
      calloutCounter: 'COUNTER!!',
      calloutBombBoss: '폭탄 직격!',
      calloutRage: '분노!!',
      calloutSpeed: '⚡ 쾌속 처치 +25%',
      calloutEscape: 'TIME UP · 도주!',
      calloutCap: '220V 전격!!',
      calloutBomb: '연쇄 폭파!!',
      calloutShieldUp: '갑각 실드! 클릭 파괴',
      calloutShieldBreak: '실드 파괴! ×2.5',
      metaBestTag: '추천',
      branch: { weapon: '진화', voltage: '화력', econ: '경제', swarm: '대발생', trap: '지원', chain: '연쇄' },
    },
    en: {
      docTitle: 'ZAP 100T — 100 Trillion Mosquito Extinction',
      remainingLabel: 'REMAINING',
      extinctDone: '0 (EXTINCT!)',
      extinctDoneShort: 'EXTINCT!',
      baseBtn: 'BASE',
      homeBtn: '← HOME',
      bossFighting: 'BOSS ENGAGED',
      bossQuota: 'BOSS {k} / {q}',
      bossQuotaFast: 'FAST BOSS {k} / {q}',
      bossTag: 'BOSS',
      bossEnrage: 'RAGE',
      onboardingA: 'Sweep to zap ·',
      onboardingB: 'Click to slam',
      homeTitleHtml: 'EXTERMINATE 100 TRILLION<br />MOSQUITOES',
      homeSubHtml: 'Push non-stop from <strong>ZONE 1</strong> every run! Invest permanent <strong>DNA</strong> to break deeper zones.',
      startTag: 'START {tag}',
      remainingChip: 'LEFT {pop}',
      receiptEscaped: 'TIME UP · ESCAPED',
      receiptRetreat: 'RETURNED TO BASE',
      receiptStage: 'REACHED · ZONE {n} ({name})',
      receiptBossRemain: 'HP LEFT {pct}%',
      receiptKillsLbl: 'RUN KILLS',
      receiptDnaLbl: 'DNA EARNED',
      receiptComboLbl: 'MAX COMBO',
      receiptKillsVal: '{n}',
      receiptBonus: 'DMG +{ico}{n}',
      ctaLaunch: 'DEPLOY!',
      ctaRetry: 'RETRY!',
      ctaRelaunch: 'REDEPLOY!',
      ctaMeta: 'UPGRADES',
      ctaMetaLaunch: 'DEPLOY NOW!',
      bestRecord: 'BEST · ZONE {n} ({name})',
      goalZone1: 'TARGET · ZONE 1 ({name})',
      bossMetaCleared: 'Cleared zones Fast-Break · Limit {s}s',
      bossMetaBase: 'Boss Limit {s}s',
      fastLabel: 'FAST',
      targetTag: 'Z{n} TARGET',
      clearTag: 'Z{n} CLEAR',
      lockedTag: 'Z{n} LOCKED',
      bossPreviewStats: '{s}s · +{ico}{dna}',
      doctrineHeading: 'RUN DOCTRINE',
      protocolBanner: 'PROTOCOL {rom}',
      protocolAscendBtn: 'ASCEND TO PROTOCOL {rom}!',
      protocolAscendTip: 'Reset 100T for permanent DNA +50% · DMG ×1.4 · Extinction ×2.5!',
      powerStripLeft: 'PERM DMG ×{dmg} · BOSS +{sec}s{drone}{ach}',
      powerStripRight: 'START {tag} · {ico}{volt}',
      dronePart: ' · DRONE {n}',
      achPart: ' · TROPHY +{pct}%',
      metaTitle: 'PERMANENT LAB',
      metaSub: 'Persists across all runs · Click any card to upgrade',
      metaSummary: 'DMG ×{dmg} · BOSS +{sec}s · START {tag} / {ico}{volt} · ECO ×{eco} · DRONES {drones}',
      metaFooterHint: '[1–8] Quick Buy · [ESC] HOME · [SPACE] DEPLOY',
      trophiesTitle: 'MASTERY TROPHIES',
      trophiesSub: 'Each trophy grants permanent +4% DMG & +3% DNA across all runs',
      trophiesBonus: 'ACTIVE BONUS: DMG +{dmg}% · DNA +{dna}%',
      achUnlockedToast: 'TROPHY UNLOCKED · {name}',
      dttFinalMax: 'FINAL TIER REACHED',
      dttMaxed: 'MAX LEVEL',
      dttClickEvolve: 'EVOLVE · {ico}{cost}',
      dttClickBuy: 'UPGRADE · {ico}{cost}',
      dttClickMulti: 'BUY +{n} · {ico}{cost}',
      dttNeedCost: 'COST · {ico}{cost}',
      settingsTitle: 'STATS & SETTINGS',
      statWeapon: 'ACTIVE GEAR',
      statPop: 'EXTERMINATED',
      statDps: 'PEAK DPS',
      statCombo: 'MAX COMBO',
      statBossRuns: 'BOSSES / RUNS',
      statTime: 'PLAY TIME',
      statPopVal: '{n}',
      statBossRunsVal: '{b}W · {r} runs',
      statTimeVal: '{m}m {s}s',
      setSfxVol: 'SFX Volume',
      setBgmVol: 'BGM Volume',
      setBgm: 'Music (BGM)',
      setShake: 'Screen Shake',
      setNumbers: 'Damage & Volt Popups',
      setLang: 'Language / 언어',
      setFullscreen: 'Fullscreen (F11)',
      controlsTitle: 'CONTROLS',
      ctrlPulse: 'Slam · Boss Dash Counter',
      ctrlHotkeys: 'Evolve · Instant Upgrade',
      ctrlQuick: 'Quick Buy · ×1/MAX Mode',
      ctrlEsc: 'Return to Base / Close',
      savePlaceholder: 'Paste save code here...',
      btnApply: 'Apply',
      btnClose: 'Close',
      btnExport: 'Copy Save',
      btnImport: 'Import',
      btnReset: 'Reset',
      btnResetConfirm: 'Confirm Reset?',
      victoryTitle: '100 TRILLION EXTINCT!',
      victorySub: 'For the first time in human history, everyone sleeps with the summer window wide open.',
      victoryEndless: '∞ CONTINUE ENDLESS OVERDRIVE',
      toastSaveCopied: 'Save code copied!',
      toastSaveCopyManual: 'Press Ctrl+C to copy your code.',
      toastSaveLoaded: 'Save imported!',
      toastSaveInvalid: 'Invalid save code.',
      toastResetDone: 'Progress reset.',
      toastEvolved: 'EVOLVED · {name}',
      toastEvolveLock: 'Requires: {reason}',
      toastBossSpawn: '{name} APPROACHES!',
      toastProtocolUp: 'EXTINCTION PROTOCOL {rom} ENGAGED!',
      lockReachStage: 'Reach Z{n}',
      lockNeedSkill: '{name} Lv.{lv}',
      lockNeedSuffix: '',
      lockUnlockWeapon: 'Unlock {tag} {name}',
      lockUnlockStage: 'Unlocks at Z{n}',
      calloutCounter: 'COUNTER!!',
      calloutBombBoss: 'BOMB HIT!',
      calloutRage: 'ENRAGED!!',
      calloutSpeed: '⚡ SPEED CLEAR +25%',
      calloutEscape: 'TIME UP · ESCAPED!',
      calloutCap: '220V OVERLOAD!!',
      calloutBomb: 'CHAIN BLAST!!',
      calloutShieldUp: 'ARMOR SHIELD! SLAM TO BREAK',
      calloutShieldBreak: 'SHIELD BREAK! ×2.5',
      metaBestTag: 'BEST',
      branch: { weapon: 'EVOLVE', voltage: 'POWER', econ: 'ECON', swarm: 'SWARM', trap: 'SUPPORT', chain: 'CHAIN' },
    },
  };

  const EN_WEAPONS = [
    { name: 'Bare Hands', shortName: 'Hands', pulseName: 'Double Clap' },
    { name: 'Fly Swatter', shortName: 'Swatter', pulseName: 'Full Swing' },
    { name: 'Bug Spray', shortName: 'Spray', pulseName: 'High Pressure' },
    { name: '220V Electric Racket', shortName: 'Zapper', pulseName: '220V Discharge' },
    { name: 'Industrial Tesla Racket', shortName: 'Tesla', pulseName: 'Tesla Burst' },
    { name: 'Portable Plasma Dome', shortName: 'Plasma', pulseName: 'Plasma Nova' },
    { name: 'Orbital Ion Cannon', shortName: 'Ion Cannon', pulseName: 'Ion Strike' },
    { name: 'Stratosphere EMP Ring', shortName: 'EMP Ring', pulseName: 'Planetary EMP' },
    { name: 'Antimatter Bug Hole', shortName: 'Void Hole', pulseName: 'Singularity' },
    { name: 'Solar Extinction Core', shortName: 'Solar Core', pulseName: 'Solar Flare' },
  ];

  const EN_STAGES = [
    { name: 'Midnight Studio', shortName: 'Studio', bossName: 'Bedroom Blood King' },
    { name: 'Han River Park', shortName: 'Riverside', bossName: 'Han River Captain' },
    { name: 'Misty Wetlands', shortName: 'Wetland', bossName: 'Wetland Tiger Adidas' },
    { name: 'Amazon Rainforest', shortName: 'Amazon', bossName: 'Amazon Rhino Titan' },
    { name: 'Stratosphere Grid', shortName: 'Orbit', bossName: 'Stratosphere Queen' },
    { name: 'Global Extinction', shortName: 'Earth', bossName: 'Omega Giga Adidas' },
  ];

  const EN_SKILLS = {
    weaponTier: 'Gear Evolution',
    voltage: 'Attack Power',
    radius: 'Range & Cadence',
    voltGain: 'Volt & Magnet',
    spawnRate: 'Swarm Surge',
    crit: 'Crit & Overdrive',
    autoSupport: 'UV & Turrets',
    chainCount: 'Chain Lightning',
    popBoost: 'Extinction & Boss',
  };

  const EN_META = {
    metaDamage: { name: 'Base Firepower', desc: 'Permanently boosts base damage of all weapons and skills.' },
    metaBossTime: { name: 'Boss Time Limit', desc: 'Adds extra seconds to every Zone Boss time-attack limit.' },
    metaStartVolt: { name: 'Starting Funds', desc: 'Deploy immediately with bonus VOLT to blitz early zones.' },
    metaEconomy: { name: 'Volt & DNA Yield', desc: 'Increases both in-run VOLT income and permanent DNA drops.' },
    metaStartWeapon: { name: 'Standard Issue Gear', desc: 'Start every run equipped with higher-tier pest-control gear.' },
    metaCrit: { name: 'Lethal Instinct', desc: 'Permanently raises base critical chance and critical multiplier.' },
    metaDrones: { name: 'Autonomous Drones', desc: 'Deploy electric drones that prioritize Golden bugs and Bosses.' },
    metaPopMult: { name: '100T Accelerator', desc: 'Multiplies the 100 Trillion global extinction counter per kill.' },
  };

  function getLang() {
    const s = window.ZAP.State && window.ZAP.State.data && window.ZAP.State.data.settings;
    return s && s.lang === 'en' ? 'en' : 'ko';
  }

  function t(key, vars) {
    const lang = getLang();
    const dict = STRINGS[lang] || STRINGS.ko;
    let out = dict[key] !== undefined ? dict[key] : (STRINGS.ko[key] !== undefined ? STRINGS.ko[key] : key);
    if (vars && typeof out === 'string') {
      for (const k of Object.keys(vars)) {
        out = out.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k]));
      }
    }
    return out;
  }

  const I18N = {
    getLang,
    t,
    roman(n) {
      return ['I', 'II', 'III', 'IV', 'V'][Math.max(0, Math.min(4, (n || 1) - 1))] || String(n);
    },
    branchLabel(branch) {
      const dict = STRINGS[getLang()] || STRINGS.ko;
      return (dict.branch && dict.branch[branch]) || branch;
    },
    weaponName(w) {
      if (!w) return '';
      return getLang() === 'en' && EN_WEAPONS[w.tier] ? EN_WEAPONS[w.tier].name : w.name;
    },
    weaponShort(w) {
      if (!w) return '';
      return getLang() === 'en' && EN_WEAPONS[w.tier] ? EN_WEAPONS[w.tier].shortName : w.shortName;
    },
    weaponPulse(w) {
      if (!w) return '';
      return getLang() === 'en' && EN_WEAPONS[w.tier] ? EN_WEAPONS[w.tier].pulseName : w.pulseName;
    },
    stageName(st) {
      if (!st) return '';
      return getLang() === 'en' && EN_STAGES[st.id] ? EN_STAGES[st.id].name : st.name;
    },
    stageShort(st) {
      if (!st) return '';
      return getLang() === 'en' && EN_STAGES[st.id] ? EN_STAGES[st.id].shortName : st.shortName;
    },
    bossName(st) {
      if (!st) return '';
      return getLang() === 'en' && EN_STAGES[st.id] ? EN_STAGES[st.id].bossName : st.bossName;
    },
    skillName(node) {
      if (!node) return '';
      return getLang() === 'en' && EN_SKILLS[node.id] ? EN_SKILLS[node.id] : node.name;
    },
    skillEffect(node, lv) {
      if (!node) return '';
      if (getLang() !== 'en') return node.effectText(lv);
      const fmt = window.ZAP.formatNum;
      const fM = window.ZAP.formatMult;
      switch (node.id) {
        case 'weaponTier': {
          const tiers = window.ZAP.CONFIG.WEAPON_TIERS;
          const cur = tiers[Math.min(lv, tiers.length - 1)];
          const nxt = tiers[Math.min(lv + 1, tiers.length - 1)];
          if (lv >= tiers.length - 1) return `Final Gear: ${this.weaponName(cur)}`;
          return `${this.weaponShort(cur)} → ${this.weaponShort(nxt)} (×${fmt(nxt.dmgMult)})`;
        }
        case 'voltage':
          return lv >= 20 ? `DMG ×${fM(Math.pow(1.24, lv))} (MAX)` : `DMG ×${fM(Math.pow(1.24, lv))} → ×${fM(Math.pow(1.24, lv + 1))}`;
        case 'radius':
          return `Range +${lv * 11}px · Rate +${(lv * 0.5).toFixed(1)}/s${lv >= 4 ? ' · Vortex' : ''}`;
        case 'voltGain':
          return `VOLT ×${fM(Math.pow(1.24, lv))} · Magnet ${lv >= 5 ? 'ALL' : `${185 + lv * 100}px`}`;
        case 'spawnRate':
          return `Spawn +${lv * 28}% · Waves +${lv * 18}%`;
        case 'crit':
          return `Crit ${8 + lv * 5}% (×${(2.0 + lv * 0.24).toFixed(1)}) · Overdrive ${7 + lv}s`;
        case 'autoSupport':
          return `UV ${Math.min(3, Math.ceil(lv / 2))} · Turret ${Math.min(5, Math.floor((lv + 1) / 2))} · Orbit ${Math.min(3, Math.floor(lv / 2))}`;
        case 'chainCount':
          return `Chains +${lv} · EMP Nova ${lv * 9}%`;
        case 'popBoost':
          return `Extinct ×${fM(Math.pow(1.48, lv))} · Boss +${lv * 18}%${lv >= 3 ? ' · Beam' : ''}`;
        default:
          return node.effectText(lv);
      }
    },
    metaName(mu) {
      if (!mu) return '';
      return getLang() === 'en' && EN_META[mu.id] ? EN_META[mu.id].name : mu.name;
    },
    metaDesc(mu) {
      if (!mu) return '';
      return getLang() === 'en' && EN_META[mu.id] ? EN_META[mu.id].desc : mu.desc;
    },
    metaEffect(mu, lv) {
      if (!mu) return '';
      if (getLang() !== 'en') return mu.effectText(lv);
      const fmt = window.ZAP.formatNum;
      const fM = window.ZAP.formatMult;
      switch (mu.id) {
        case 'metaDamage':
          return lv >= 15 ? `DMG ×${fM(Math.pow(1.36, lv))} (MAX)` : `DMG ×${fM(Math.pow(1.36, lv))} → ×${fM(Math.pow(1.36, lv + 1))}`;
        case 'metaBossTime':
          return lv >= 8 ? `Boss +${lv * 2}s (MAX)` : `Boss +${lv * 2}s → +${(lv + 1) * 2}s`;
        case 'metaStartVolt': {
          const cur = lv === 0 ? 0 : Math.floor(55 * Math.pow(2.8, lv - 1));
          if (lv >= 10) return `Start ${fmt(cur)}V (MAX)`;
          return `Start ${fmt(cur)}V → ${fmt(Math.floor(55 * Math.pow(2.8, lv)))}V`;
        }
        case 'metaEconomy': {
          const base = `VOLT ×${fM(Math.pow(1.28, lv))} · DNA +${lv * 25}%`;
          return lv >= 12 ? `${base} (MAX)` : base;
        }
        case 'metaStartWeapon': {
          const names = ['T1 Hands', 'T2 Swatter', 'T3 Spray', 'T4 Zapper', 'T5 Tesla'];
          return lv >= 4 ? `${names[4]} (MAX)` : `${names[Math.min(lv, 4)]} → ${names[Math.min(lv + 1, 4)]}`;
        }
        case 'metaCrit': {
          const base = `Crit +${lv * 4}% · Mult +${(lv * 0.2).toFixed(1)}×`;
          return lv >= 8 ? `${base} (MAX)` : base;
        }
        case 'metaDrones':
          return lv >= 3 ? '3 Drones Active (MAX)' : `${lv} → ${lv + 1} Drones Active`;
        case 'metaPopMult':
          return lv >= 10 ? `Extinct ×${fM(Math.pow(1.75, lv))} (MAX)` : `Extinct ×${fM(Math.pow(1.75, lv))} → ×${fM(Math.pow(1.75, lv + 1))}`;
        default:
          return mu.effectText(lv);
      }
    },
    doctrineName(d) {
      return getLang() === 'en' ? d.nameEn : d.name;
    },
    doctrineBadge(d) {
      return getLang() === 'en' ? d.summaryEn : d.summary;
    },
    achName(a) {
      return getLang() === 'en' ? a.nameEn : a.name;
    },
    achDesc(a) {
      return getLang() === 'en' ? a.descEn : a.desc;
    },
  };

  window.ZAP.t = t;
  window.ZAP.I18N = I18N;
})();
