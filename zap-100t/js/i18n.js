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
      bossTag: '보스',
      bossEnrage: '격노',
      bossRound: '{n}차전',
      overdriveTitle: '오버드라이브',
      empKeyHint: '클릭 / SPACE',
      onboardingA: '모기 스쳐 잡기 ·',
      onboardingB: '클릭으로 강타',
      homeTitleHtml: '지구 모기 100조 마리<br />멸종 작전',
      homeSubHtml: '<strong>1구역</strong>부터 끝까지 논스톱 돌파! 모은 <strong>DNA</strong>로 영구 강화를 찍어 더 멀리 밀어붙이세요.',
      startTag: '{tag}',
      remainingChip: '남은 모기 {pop}',
      receiptEscaped: '시간 초과 · 보스 도주',
      receiptRetreat: '기지 복귀',
      receiptNewRecord: '신기록!',
      receiptStage: '도달 · {n}구역 ({name})',
      receiptBossRemain: '남은 체력 {pct}%',
      receiptKillsLbl: '이번 판 처치',
      receiptDnaLbl: '획득 DNA',
      receiptComboLbl: '최고 콤보',
      receiptKillsVal: '{n}마리',
      receiptBonus: '피해 +{ico}{n}',
      receiptCueBuyable: '지금 영구 강화 {n}개 구매 가능! →',
      receiptCueNext: '다음 목표 · [{name}]까지 {ico}{need} 남음',
      receiptCueAllMax: '모든 영구 강화 완성! 이제 100조까지 밀어붙이세요',
      ctaLaunch: '출격!',
      ctaRetry: '다시 도전!',
      ctaRelaunch: '재출격!',
      ctaMeta: '영구 강화',
      ctaMetaLaunch: '바로 출격!',
      bestRecord: '최고 기록 · {n}구역 ({name})',
      goalZone1: '목표 · 1구역 ({name})',
      bossMetaCleared: '클리어 구역 쾌속 돌파 · 제한 {s}초',
      bossMetaBase: '보스 제한 {s}초',
      fastLabel: '쾌속',
      targetTag: '{n}구역 목표',
      clearTag: '{n}구역 돌파',
      lockedTag: '{n}구역 잠김',
      stageBanner: '{n}구역 · {name}',
      bossPreviewStats: '{s}초 · +{ico}{dna}',
      doctrineHeading: '출격 특전',
      protocolBanner: '프로토콜 {rom}',
      protocolAscendBtn: '프로토콜 {rom} 승천',
      protocolAscendTip: '100조·구역 초기화 후 영구 DNA +50% · 화력 ×1.4 · 멸종 ×2.5',
      protocolAscendConfirm: '정말 프로토콜 {rom} 승천?',
      protocolAscendConfirmSub: '한 번 더 누르면 100조 카운터와 구역이 초기화됩니다',
      powerStripLeft: '영구 화력 ×{dmg} · 보스 +{sec}초{drone}{ach}',
      powerStripRight: '시작: {tag} · {ico}{volt}',
      dronePart: ' · 드론 {n}',
      achPart: ' · 업적 +{pct}%',
      metaTitle: '영구 강화',
      metaSub: '판이 끝나도 유지 · 카드를 누르면 바로 강화',
      metaSummary: '화력 ×{dmg} · 보스 +{sec}초 · 시작: {tag} / {ico}{volt} · 수익 ×{eco} · 드론 {drones}기',
      metaFooterHint: '[Q~R] 무기 진화 · [1~8] 공통 강화 · [ESC] 홈 · [SPACE] 출격',
      metaTechKeys: '단축키 Q–R',
      metaCommonKeys: '단축키 1–8',
      trophiesTitle: '업적 & 무기 도감',
      tabTrophies: '마스터리 업적',
      tabCodex: '무기 도감',
      trophiesSub: '업적 1개마다 영구 화력 +4% · DNA +3% 누적',
      trophiesBonus: '적용 중: 화력 +{dmg}% · DNA +{dna}%',
      codexSub: '전투 중 무기를 진화시켜 20종의 숨겨진 최종 형태를 모두 밝혀내세요.',
      codexCollected: '발견 {c} / {t}',
      codexUnknown: '???',
      codexHintBase: '기본 지급',
      codexHintCond: '조건: {reason}',
      achUnlockedToast: '업적 달성 · {name}',
      dttFinalMax: '최종 진화 완료',
      dttMaxed: '최고 레벨 달성',
      dttClickEvolve: '클릭해 진화 · {ico}{cost}',
      dttClickBuy: '클릭해 강화 · {ico}{cost}',
      dttClickMulti: '클릭해 +{n} 구매 · {ico}{cost}',
      dttNeedCost: '필요 비용 · {ico}{cost}',
      settingsTitle: '작전 통계 & 설정',
      statWeapon: '장착 무기',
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
      ctrlHotkeys: '무기 진화 · 실시간 강화',
      ctrlQuick: '추천 강화 · ×1/MAX 전환',
      ctrlEsc: '기지 복귀 / 창 닫기',
      savePlaceholder: '세이브 코드를 붙여넣으세요...',
      btnApply: '적용',
      btnClose: '닫기',
      btnExport: '세이브 복사',
      btnImport: '불러오기',
      btnReset: '초기화',
      btnResetConfirm: '정말 초기화?',
      victoryBadge: '100,000,000,000,000 · 완전 멸종',
      victoryTitle: '지구 모기 100조 마리 완전 멸종!',
      victorySub: '이제 여름밤 창문을 활짝 열어두고 모기 소리 없이 푹 잘 수 있습니다.',
      victoryEndless: '무한 오버드라이브 계속하기',
      toastSaveCopied: '세이브 코드 복사 완료!',
      toastSaveCopyManual: '코드를 Ctrl+C로 복사하세요.',
      toastSaveLoaded: '세이브 불러오기 완료!',
      toastSaveInvalid: '유효하지 않은 세이브 코드입니다.',
      toastResetDone: '진행 데이터가 초기화되었습니다.',
      toastEvolved: '무기 진화 · {name}',
      toastEvolveLock: '진화 조건: {reason}',
      toastBossSpawn: '{name} 출현!',
      toastProtocolUp: '멸종 프로토콜 {rom} 개시!!',
      lockReachStage: '{n}구역 도달',
      lockNeedSkill: '{name} Lv.{lv}',
      lockNeedTech: '영구강화 무기 진화 Lv.{lv}',
      lockNeedSuffix: ' 필요',
      lockUnlockWeapon: '{name} 진화 시 해금',
      lockUnlockWeaponHidden: '무기 {tier}단계 진화 시 해금',
      lockUnlockStage: '{n}구역 도달 시 해금',
      pathHeading: '출격 무기',
      pathTraitMeta: '{trait} · 강화 Lv.{lv}/5',
      pathDiscoveredMeta: '최고 진화: {best} · 강화 Lv.{lv}/5',
      metaTechHeading: '무기별 진화 강화',
      metaCommonHeading: '공통 영구 강화',
      metaTechLvMax: '최종 극의 달성 (MAX)',
      metaTechNext: '다음: {text}',
      calloutCounter: '카운터!!',
      calloutBombBoss: '폭탄 직격!',
      calloutRage: '격노!!',
      calloutSpeed: '쾌속 처치 +25%',
      calloutBossClear: '보스 격파! +{dna} DNA',
      calloutGolden: '황금 모기! +{volt}',
      calloutEscape: '시간 초과 · 도주!',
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
      bossRound: 'WAVE {n}',
      overdriveTitle: 'OVERDRIVE',
      empKeyHint: 'CLICK / SPACE',
      onboardingA: 'Sweep to zap ·',
      onboardingB: 'Click to slam',
      homeTitleHtml: 'EXTERMINATE 100 TRILLION<br />MOSQUITOES',
      homeSubHtml: 'Push non-stop from <strong>Area 1</strong> every run! Invest permanent <strong>DNA</strong> to break deeper areas.',
      startTag: '{tag}',
      remainingChip: 'LEFT {pop}',
      receiptEscaped: 'TIME UP · ESCAPED',
      receiptRetreat: 'RETURNED TO BASE',
      receiptNewRecord: 'NEW RECORD!',
      receiptStage: 'REACHED · AREA {n} ({name})',
      receiptBossRemain: 'HP LEFT {pct}%',
      receiptKillsLbl: 'RUN KILLS',
      receiptDnaLbl: 'DNA EARNED',
      receiptComboLbl: 'MAX COMBO',
      receiptKillsVal: '{n}',
      receiptBonus: 'DMG +{ico}{n}',
      receiptCueBuyable: '{n} Permanent Upgrades Ready! →',
      receiptCueNext: 'Next Goal · {ico}{need} more for [{name}]',
      receiptCueAllMax: 'Lab Maxed Out! Push straight to 100 Trillion!',
      ctaLaunch: 'DEPLOY!',
      ctaRetry: 'RETRY!',
      ctaRelaunch: 'REDEPLOY!',
      ctaMeta: 'UPGRADES',
      ctaMetaLaunch: 'DEPLOY NOW!',
      bestRecord: 'BEST · AREA {n} ({name})',
      goalZone1: 'TARGET · AREA 1 ({name})',
      bossMetaCleared: 'Cleared areas Fast-Break · Limit {s}s',
      bossMetaBase: 'Boss Limit {s}s',
      fastLabel: 'FAST',
      targetTag: 'AREA {n} TARGET',
      clearTag: 'AREA {n} CLEAR',
      lockedTag: 'AREA {n} LOCKED',
      stageBanner: 'AREA {n} · {name}',
      bossPreviewStats: '{s}s · +{ico}{dna}',
      doctrineHeading: 'RUN DOCTRINE',
      protocolBanner: 'PROTOCOL {rom}',
      protocolAscendBtn: 'ASCEND TO PROTOCOL {rom}',
      protocolAscendTip: 'Reset 100T & Areas for permanent DNA +50% · DMG ×1.4 · Extinct ×2.5',
      protocolAscendConfirm: 'CONFIRM PROTOCOL {rom}?',
      protocolAscendConfirmSub: 'Click again to reset 100T counter and all areas',
      powerStripLeft: 'PERM DMG ×{dmg} · BOSS +{sec}s{drone}{ach}',
      powerStripRight: 'START: {tag} · {ico}{volt}',
      dronePart: ' · DRONE {n}',
      achPart: ' · TROPHY +{pct}%',
      metaTitle: 'PERMANENT LAB',
      metaSub: 'Persists across runs · Click any card to upgrade',
      metaSummary: 'DMG ×{dmg} · BOSS +{sec}s · START: {tag} / {ico}{volt} · ECO ×{eco} · DRONES {drones}',
      metaFooterHint: '[Q–R] Weapon Lab · [1–8] Upgrades · [ESC] HOME · [SPACE] DEPLOY',
      metaTechKeys: 'KEYS Q–R',
      metaCommonKeys: 'KEYS 1–8',
      trophiesTitle: 'TROPHIES & CODEX',
      tabTrophies: 'TROPHIES',
      tabCodex: 'WEAPON CODEX',
      trophiesSub: 'Each trophy grants permanent +4% DMG & +3% DNA across all runs',
      trophiesBonus: 'ACTIVE BONUS: DMG +{dmg}% · DNA +{dna}%',
      codexSub: 'Evolve every starting weapon in combat to uncover all 20 hidden forms.',
      codexCollected: 'FOUND {c} / {t}',
      codexUnknown: '???',
      codexHintBase: 'Starter',
      codexHintCond: 'Req: {reason}',
      achUnlockedToast: 'TROPHY UNLOCKED · {name}',
      dttFinalMax: 'FINAL STAGE REACHED',
      dttMaxed: 'MAX LEVEL',
      dttClickEvolve: 'EVOLVE · {ico}{cost}',
      dttClickBuy: 'UPGRADE · {ico}{cost}',
      dttClickMulti: 'BUY +{n} · {ico}{cost}',
      dttNeedCost: 'COST · {ico}{cost}',
      settingsTitle: 'STATS & SETTINGS',
      statWeapon: 'ACTIVE WEAPON',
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
      ctrlHotkeys: 'Weapon Evolve · Upgrades',
      ctrlQuick: 'Quick Buy · ×1/MAX Mode',
      ctrlEsc: 'Return to Base / Close',
      savePlaceholder: 'Paste save code here...',
      btnApply: 'Apply',
      btnClose: 'Close',
      btnExport: 'Copy Save',
      btnImport: 'Import',
      btnReset: 'Reset',
      btnResetConfirm: 'Confirm Reset?',
      victoryBadge: '100,000,000,000,000 · TOTAL EXTINCTION',
      victoryTitle: '100 TRILLION EXTINCT!',
      victorySub: 'Open every summer window wide — not a single buzz left on Earth.',
      victoryEndless: 'CONTINUE ENDLESS OVERDRIVE',
      toastSaveCopied: 'Save code copied!',
      toastSaveCopyManual: 'Press Ctrl+C to copy your code.',
      toastSaveLoaded: 'Save imported!',
      toastSaveInvalid: 'Invalid save code.',
      toastResetDone: 'Progress reset.',
      toastEvolved: 'EVOLVED · {name}',
      toastEvolveLock: 'Requires: {reason}',
      toastBossSpawn: '{name} APPROACHES!',
      toastProtocolUp: 'EXTINCTION PROTOCOL {rom} ENGAGED!',
      lockReachStage: 'Reach Area {n}',
      lockNeedSkill: '{name} Lv.{lv}',
      lockNeedTech: 'Lab Weapon Tech Lv.{lv}',
      lockNeedSuffix: '',
      lockUnlockWeapon: 'Unlocks with {name}',
      lockUnlockWeaponHidden: 'Unlocks at Weapon Stage {tier}',
      lockUnlockStage: 'Unlocks at Area {n}',
      pathHeading: 'STARTING WEAPON',
      pathTraitMeta: '{trait} · Tech Lv.{lv}/5',
      pathDiscoveredMeta: 'Best: {best} · Tech Lv.{lv}/5',
      metaTechHeading: 'WEAPON EVOLUTION LAB',
      metaCommonHeading: 'UNIVERSAL UPGRADES',
      metaTechLvMax: 'Ultimate Mastery (MAX)',
      metaTechNext: 'Next: {text}',
      calloutCounter: 'COUNTER!!',
      calloutBombBoss: 'BOMB HIT!',
      calloutRage: 'ENRAGED!!',
      calloutSpeed: 'SPEED CLEAR +25%',
      calloutBossClear: 'BOSS CLEAR! +{dna} DNA',
      calloutGolden: 'GOLDEN! +{volt}',
      calloutEscape: 'TIME UP · ESCAPED!',
      calloutCap: '220V OVERLOAD!!',
      calloutBomb: 'CHAIN BLAST!!',
      calloutShieldUp: 'ARMOR SHIELD! SLAM TO BREAK',
      calloutShieldBreak: 'SHIELD BREAK! ×2.5',
      metaBestTag: 'BEST',
      branch: { weapon: 'EVOLVE', voltage: 'POWER', econ: 'ECON', swarm: 'SWARM', trap: 'SUPPORT', chain: 'CHAIN' },
    },
  };

  const EN_STAGES = [
    { name: 'Midnight Studio', shortName: 'Studio', bossName: 'Bedroom Blood King' },
    { name: 'Han River Park', shortName: 'Riverside', bossName: 'Han River Captain' },
    { name: 'Misty Wetlands', shortName: 'Wetland', bossName: 'Wetland Tiger Adidas' },
    { name: 'Amazon Rainforest', shortName: 'Amazon', bossName: 'Amazon Rhino Titan' },
    { name: 'Stratosphere Grid', shortName: 'Orbit', bossName: 'Stratosphere Queen' },
    { name: 'Global Extinction', shortName: 'Earth', bossName: 'Omega Giga Adidas' },
  ];

  const EN_SKILLS = {
    weaponTier: 'Weapon Evolution',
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
    metaSlamBoost: { name: 'Slam & Special Power', desc: 'Boosts Click Slam and every weapon special power, and cuts cooldown.' },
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
    weaponStageTag(w) {
      if (!w) return '';
      const n = (w.tier || 0) + 1;
      return getLang() === 'en' ? `Lv.${n}` : `${n}단`;
    },
    weaponName(w) {
      if (!w) return '';
      return getLang() === 'en' ? (w.nameEn || w.name) : w.name;
    },
    weaponShort(w) {
      if (!w) return '';
      return getLang() === 'en' ? (w.shortNameEn || w.shortName) : w.shortName;
    },
    weaponPulse(w) {
      if (!w) return '';
      return getLang() === 'en' ? (w.pulseNameEn || w.pulseName) : w.pulseName;
    },
    weaponSfxWords(w) {
      if (!w) return ['ZAP!'];
      return getLang() === 'en' ? (w.sfxWordsEn || w.sfxWords || ['ZAP!']) : (w.sfxWords || ['짝!']);
    },
    pathName(p) {
      if (!p) return '';
      return getLang() === 'en' ? (p.nameEn || p.name) : p.name;
    },
    pathShort(p) {
      if (!p) return '';
      return getLang() === 'en' ? (p.shortNameEn || p.shortName) : p.shortName;
    },
    pathUltimate(p) {
      if (!p) return '';
      return getLang() === 'en' ? (p.ultimateEn || p.ultimate) : p.ultimate;
    },
    pathTrait(p) {
      if (!p) return '';
      return getLang() === 'en' ? (p.traitEn || p.trait) : p.trait;
    },
    techName(tu) {
      if (!tu) return '';
      return getLang() === 'en' ? (tu.nameEn || tu.name) : tu.name;
    },
    techMilestone(tu, idx) {
      if (!tu) return '';
      const arr = getLang() === 'en' ? (tu.milestonesEn || tu.milestones) : tu.milestones;
      return (arr && arr[idx]) || '';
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
    bossTrait(st) {
      if (!st) return '';
      return getLang() === 'en' ? (st.bossTraitEn || st.bossTrait || '') : (st.bossTrait || '');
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
          const st = window.ZAP.State;
          const tiers = st ? st.getWeaponTiers() : window.ZAP.CONFIG.WEAPON_PATHS[0].tiers;
          const cur = tiers[Math.min(lv, tiers.length - 1)];
          const nextIdx = Math.min(lv + 1, tiers.length - 1);
          const nxt = tiers[nextIdx];
          if (lv >= tiers.length - 1) return `Final Form: ${this.weaponName(cur)}`;
          const known = st && st.isWeaponDiscovered(nextIdx);
          return known
            ? `${this.weaponShort(cur)} → ${this.weaponShort(nxt)} (DMG ×${fM(nxt.dmgMult)})`
            : `Next Evolution: ??? (DMG ×${fM(nxt.dmgMult)})`;
        }
        case 'voltage':
          return lv >= 25 ? `DMG ×${fM(Math.pow(1.24, lv))} (MAX)` : `DMG ×${fM(Math.pow(1.24, lv))} → ×${fM(Math.pow(1.24, lv + 1))}`;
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
          return `Extinct ×${fM(Math.pow(1.34, lv))} · Boss +${lv * 18}%${lv >= 3 ? ' · Beam' : ''}`;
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
          return lv >= 20 ? `DMG ×${fM(Math.pow(1.32, lv))} (MAX)` : `DMG ×${fM(Math.pow(1.32, lv))} → ×${fM(Math.pow(1.32, lv + 1))}`;
        case 'metaBossTime':
          return lv >= 8 ? `Boss +${lv * 2}s (MAX)` : `Boss +${lv * 2}s → +${(lv + 1) * 2}s`;
        case 'metaStartVolt': {
          const cur = lv === 0 ? 0 : Math.floor(55 * Math.pow(2.8, lv - 1));
          if (lv >= 12) return `Start ${fmt(cur)}V (MAX)`;
          return `Start ${fmt(cur)}V → ${fmt(Math.floor(55 * Math.pow(2.8, lv)))}V`;
        }
        case 'metaEconomy': {
          const base = `VOLT ×${fM(Math.pow(1.24, lv))} · DNA +${lv * 20}%`;
          return lv >= 15 ? `${base} (MAX)` : base;
        }
        case 'metaSlamBoost': {
          const base = `Slam +${lv * 28}% · CD -${lv * 5}%`;
          return lv >= 8 ? `${base} (MAX)` : base;
        }
        case 'metaCrit': {
          const base = `Crit +${lv * 4}% · Mult +${(lv * 0.2).toFixed(1)}×`;
          return lv >= 8 ? `${base} (MAX)` : base;
        }
        case 'metaDrones':
          return lv >= 3 ? '3 Drones Active (MAX)' : `${lv} → ${lv + 1} Drones Active`;
        case 'metaPopMult':
          return lv >= 15 ? `Extinct ×${fM(Math.pow(1.48, lv))} (MAX)` : `Extinct ×${fM(Math.pow(1.48, lv))} → ×${fM(Math.pow(1.48, lv + 1))}`;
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
