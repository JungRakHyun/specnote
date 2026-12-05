// ZAP 100T — Minimalist 3-Screen UI Controller (Home / Single-Board Permanent Lab / Clean In-Run Right Dock)
window.ZAP = window.ZAP || {};

(function () {
  const SOUND_ON_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14"/></svg>';
  const SOUND_OFF_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

  const LOCK_BADGE_SVG = '<svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2"><rect x="3.5" y="7.5" width="9" height="6.5" rx="1.5" fill="currentColor"/><path d="M5.5 7.5V5.2a2.5 2.5 0 0 1 5 0v2.3"/></svg>';
  const DNA_MINI_SVG = '<svg class="inline-ico" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M7 3c0 5 10 5 10 9s-10 4-10 9"/><path d="M17 3c0 5-10 5-10 9s10 4 10 9"/><path d="M8.5 6.5h7M8.5 17.5h7"/></svg>';
  const BOLT_MINI_SVG = '<svg class="inline-ico" viewBox="0 0 24 24" width="11" height="11" fill="currentColor" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z"/></svg>';
  const LOCK_MINI_SVG = '<svg class="inline-ico" viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3.5" y="7.5" width="9" height="6.5" rx="1.5" fill="currentColor"/><path d="M5.5 7.5V5.2a2.5 2.5 0 0 1 5 0v2.3"/></svg>';
  const TROPHY_MINI_SVG = '<svg class="inline-ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>';

  // Crisp Paper & Ink Vector Icons for the 16 Mastery Trophies (Zero OS emojis!)
  const TROPHY_ICON_SVGS = {
    zap: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M13.5 2L4.5 13.5h6.5L9.5 22l10-12h-6.5L13.5 2z" fill="#ffca00" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    boss: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><circle cx="12" cy="12" r="7.5" fill="#e5383b" stroke="currentColor" stroke-width="2"/><path d="M9 10.5h2M13 10.5h2M9.2 15.2c1.5-1.1 4.1-1.1 5.6 0" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round"/><path d="M5.5 6.5L8.2 8.2M18.5 6.5l-2.7 1.7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    crown: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M3 18.5h18L19.5 8l-4.5 4.2L12 5.5l-3 6.7L4.5 8 3 18.5z" fill="#ffca00" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    shield: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M12 2.5L4.5 5.8v5.4c0 5 3.3 9.1 7.5 10.3 4.2-1.2 7.5-5.3 7.5-10.3V5.8L12 2.5z" fill="#0096c7" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 12.2l2.2 2.2 4-4.2" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bomb: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><circle cx="11" cy="14" r="6.8" fill="#e5383b" stroke="currentColor" stroke-width="2"/><path d="M15.2 9.2l2.4-2.4M17.6 4.4v1.8M20.2 6.8h-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="9.2" cy="12" r="1.4" fill="#ffffff"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><circle cx="12" cy="13" r="7.8" fill="#ffffff" stroke="currentColor" stroke-width="2"/><path d="M9.5 2.8h5M12 13V8.8M12 13l3.4 2" stroke="#e5383b" stroke-width="2.1" stroke-linecap="round"/></svg>',
    star: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M12 2.5l2.8 6.3 6.7.8-5 4.6 1.4 6.8L12 17.6 6.1 21l1.4-6.8-5-4.6 6.7-.8L12 2.5z" fill="#ffca00" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>',
    gear: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><circle cx="12" cy="12" r="4.2" fill="#ffca00" stroke="currentColor" stroke-width="2"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>',
    sun: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><circle cx="12" cy="12" r="4.6" fill="#ffca00" stroke="currentColor" stroke-width="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1" stroke="#e5383b" stroke-width="2.1" stroke-linecap="round"/></svg>',
    drone: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M3 8h5.5M15.5 8H21" stroke="#0096c7" stroke-width="2.3" stroke-linecap="round"/><ellipse cx="12" cy="14" rx="5.5" ry="6.2" fill="#ffca00" stroke="currentColor" stroke-width="2"/><path d="M12 10.5v7M9.2 14h5.6" stroke="#0096c7" stroke-width="1.6"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><path d="M4.5 19A2.2 2.2 0 0 1 6.7 16.8H19.5V3.5H6.7A2.2 2.2 0 0 0 4.5 5.7V19z" fill="#ffca00" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M4.5 19A2.2 2.2 0 0 0 6.7 21h12.8v-4.2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.5 7.5h7M8.5 11.2h4.8" stroke="#141414" stroke-width="1.8" stroke-linecap="round"/></svg>',
    globe: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none"><circle cx="12" cy="12" r="8.2" fill="#10b981" fill-opacity="0.55" stroke="currentColor" stroke-width="2"/><ellipse cx="12" cy="12" rx="3.8" ry="8.2" stroke="currentColor" stroke-width="1.6"/><path d="M4 12h16" stroke="currentColor" stroke-width="1.6"/></svg>',
  };

  function tr(key, vars) {
    return window.ZAP.t ? window.ZAP.t(key, vars) : key;
  }

  // 8 High-Visibility, Bold-Contour Paper & Ink Upgrade Illustrations (34x34 crisp on white, yellow & dark!)
  const SKILL_ICON_SVGS = {
    voltage: `<svg viewBox="0 0 32 32" width="33" height="33" fill="none">
      <path d="M18.5 2.5L6.5 17.5h7.8L12 29.5 25.5 13.8h-7.8L18.5 2.5z" fill="#e5383b" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M16.4 8.2L11.6 15h4.2l-1 5.6 5.6-6.8h-4.2l.2-5.6z" fill="#ffffff" fill-opacity="0.85"/>
    </svg>`,
    radius: `<svg viewBox="0 0 32 32" width="33" height="33" fill="none">
      <circle cx="16" cy="16" r="10.2" fill="#0096c7" fill-opacity="0.34" stroke="currentColor" stroke-width="2.2"/>
      <circle cx="16" cy="16" r="4.6" fill="#0096c7" stroke="currentColor" stroke-width="2.2"/>
      <path d="M16 2.2v5.2M16 24.6v5.2M2.2 16h5.2M24.6 16h5.2" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M13 5.2L16 2.2l3 3M13 26.8L16 29.8l3-3M5.2 13L2.2 16l3 3M26.8 13L29.8 16l-3 3" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    voltGain: `<svg viewBox="0 0 32 32" width="33" height="33" fill="none">
      <path d="M7.5 9.5V17a8.5 8.5 0 0 0 17 0V9.5h-5V17a3.5 3.5 0 0 1-7 0V9.5h-5z" fill="#e5383b" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>
      <rect x="7.5" y="9.5" width="5" height="4.5" fill="#ffffff" stroke="currentColor" stroke-width="2"/>
      <rect x="19.5" y="9.5" width="5" height="4.5" fill="#ffffff" stroke="currentColor" stroke-width="2"/>
      <path d="M16 2l4 4.8L16 11.6 12 6.8 16 2z" fill="#ffffff" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>
      <circle cx="16" cy="6.8" r="1.5" fill="#0096c7"/>
    </svg>`,
    spawnRate: `<svg viewBox="0 0 32 32" width="33" height="33" fill="none">
      <!-- Flanking Swarm Silhouettes -->
      <ellipse cx="8" cy="8.5" rx="3.2" ry="1.8" transform="rotate(-22 8 8.5)" fill="currentColor"/>
      <path d="M7.5 7L4 3.5M9 7L12.5 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="24" cy="8.5" rx="3.2" ry="1.8" transform="rotate(22 24 8.5)" fill="currentColor"/>
      <path d="M23 7L19.5 4M24.5 7L28 3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <!-- Bold Foreground Mosquito -->
      <ellipse cx="10.2" cy="14.2" rx="5.2" ry="2.6" transform="rotate(-28 10.2 14.2)" fill="#ffffff" stroke="currentColor" stroke-width="2"/>
      <ellipse cx="21.8" cy="14.2" rx="5.2" ry="2.6" transform="rotate(28 21.8 14.2)" fill="#ffffff" stroke="currentColor" stroke-width="2"/>
      <ellipse cx="16" cy="21" rx="4.4" ry="5.6" fill="#e5383b" stroke="currentColor" stroke-width="2.2"/>
      <circle cx="16" cy="14" r="3" fill="currentColor"/>
      <path d="M16 11V7.5M12.5 23.5L9.5 28M19.5 23.5L22.5 28" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
    </svg>`,
    crit: `<svg viewBox="0 0 32 32" width="33" height="33" fill="none">
      <path d="M16 2l4 8.6 9.5 1.3-7 6.5 1.8 9.6-8.3-4.8-8.3 4.8 1.8-9.6-7-6.5 9.5-1.3L16 2z" fill="#e5383b" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M16 9.2l2 4.3 4.7.7-3.4 3.2.9 4.7-4.2-2.4-4.2 2.4.9-4.7-3.4-3.2 4.7-.7 2-4.3z" fill="#ffffff"/>
    </svg>`,
    autoSupport: `<svg viewBox="0 0 32 32" width="33" height="33" fill="none">
      <path d="M5 27h22M9 27l3.2-8.2h7.6L23 27" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="13.5" cy="14.2" r="6.4" fill="#7c3aed" stroke="currentColor" stroke-width="2.3"/>
      <circle cx="13.5" cy="14.2" r="2.2" fill="#ffffff"/>
      <path d="M18.2 11.2L26.2 6.6l2.1 3.6-8 4.6" fill="#ffffff" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M27.8 5.8L30.4 4.2M24.2 2.8L25 5.6" stroke="#e5383b" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`,
    chainCount: `<svg viewBox="0 0 32 32" width="33" height="33" fill="none">
      <path d="M6.5 8.5l6.8 1.8-3.4 5.7 7.6 1-3.4 6 11.4 1" stroke="#0096c7" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M6.5 8.5l6.8 1.8-3.4 5.7 7.6 1-3.4 6 11.4 1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="6.2" cy="8.2" r="3.6" fill="#ffffff" stroke="currentColor" stroke-width="2.1"/>
      <circle cx="16.2" cy="16.2" r="3.6" fill="#0096c7" stroke="currentColor" stroke-width="2.1"/>
      <circle cx="25.8" cy="24" r="3.6" fill="#ffffff" stroke="currentColor" stroke-width="2.1"/>
    </svg>`,
    popBoost: `<svg viewBox="0 0 32 32" width="33" height="33" fill="none">
      <circle cx="16" cy="16" r="9.6" fill="#10b981" fill-opacity="0.62" stroke="currentColor" stroke-width="2.3"/>
      <ellipse cx="16" cy="16" rx="4.4" ry="9.6" stroke="currentColor" stroke-width="1.8"/>
      <path d="M6.6 16h18.8" stroke="currentColor" stroke-width="1.8"/>
      <path d="M16 2v6M16 24v6M2 16h6M24 16h6" stroke="#e5383b" stroke-width="2.8" stroke-linecap="round"/>
      <circle cx="16" cy="16" r="3.2" fill="#e5383b" stroke="#ffffff" stroke-width="1.2"/>
    </svg>`,
  };

  // 8 Bespoke Paper & Ink SVG Icons for Permanent Upgrade Lab Cards!
  const META_ICON_SVGS = {
    metaDamage: `<svg viewBox="0 0 32 32" width="24" height="24" fill="none">
      <path d="M16 3l9 11h-5.2v14.5h-7.6V14H7l9-11z" fill="#ffca00" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/>
      <path d="M16 8.2l3.4 4.3h-2.1v11h-2.6v-11h-2.1L16 8.2z" fill="#e5383b"/>
    </svg>`,
    metaBossTime: `<svg viewBox="0 0 32 32" width="24" height="24" fill="none">
      <path d="M12.5 3.5h7M16 3.5v3.5M23.5 9l2.4-2.2" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>
      <circle cx="16" cy="18" r="10" fill="#ffffff" stroke="currentColor" stroke-width="2.3"/>
      <path d="M16 18v-5.5M16 18l4.5 2.5" stroke="#e5383b" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="16" cy="18" r="2" fill="currentColor"/>
    </svg>`,
    metaStartVolt: `<svg viewBox="0 0 32 32" width="24" height="24" fill="none">
      <rect x="6" y="7" width="20" height="19" rx="4" fill="#ffca00" stroke="currentColor" stroke-width="2.3"/>
      <rect x="11.5" y="3.5" width="9" height="3.5" rx="1.2" fill="currentColor"/>
      <path d="M17.5 10.5l-5.8 7h4.2l-1.4 5.5 5.8-7h-4.2l1.4-5.5z" fill="#ffffff" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
    </svg>`,
    metaEconomy: `<svg viewBox="0 0 32 32" width="24" height="24" fill="none">
      <path d="M8.5 5c0 6.5 15 6.5 15 11s-15 4.5-15 11" stroke="#10b981" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M23.5 5c0 6.5-15 6.5-15 11s15 4.5 15 11" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M10.5 8.5h11M10.5 23.5h11" stroke="#ffca00" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`,
    metaSlamBoost: `<svg viewBox="0 0 32 32" width="24" height="24" fill="none">
      <circle cx="16" cy="16" r="10.5" fill="#0096c7" fill-opacity="0.22" stroke="currentColor" stroke-width="2.1" stroke-dasharray="4 3"/>
      <path d="M16 4l2.8 7.2 7.2-1.8-4.5 6.1 6.2 4.4-7.6.8L18.2 28 14 21.6l-7.2 1.8 4.4-6.2L5 12.8l7.6-.8L16 4z" fill="#ffca00" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>
      <circle cx="16" cy="16" r="2.8" fill="#e5383b"/>
    </svg>`,
    metaCrit: `<svg viewBox="0 0 32 32" width="24" height="24" fill="none">
      <path d="M16 2.5l3.6 8.2 8.9 1.2-6.5 6.1 1.7 9-7.7-4.5-7.7 4.5 1.7-9-6.5-6.1 8.9-1.2L16 2.5z" fill="#e5383b" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="16" cy="16" r="3.4" fill="#ffca00" stroke="currentColor" stroke-width="1.6"/>
    </svg>`,
    metaDrones: `<svg viewBox="0 0 32 32" width="24" height="24" fill="none">
      <path d="M3 10h7.5M21.5 10H29" stroke="#0096c7" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M7 10v3.5l3.2 2M25 10v3.5l-3.2 2" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="16" cy="17.5" rx="7.5" ry="9" fill="#ffca00" stroke="currentColor" stroke-width="2.3"/>
      <ellipse cx="16" cy="17.5" rx="4.4" ry="5.6" fill="#ffffff" stroke="currentColor" stroke-width="1.6"/>
      <path d="M16 12v11M11.8 17.5h8.4" stroke="#0096c7" stroke-width="1.5"/>
    </svg>`,
    metaPopMult: `<svg viewBox="0 0 32 32" width="24" height="24" fill="none">
      <circle cx="16" cy="16" r="9.5" fill="#7c3aed" fill-opacity="0.35" stroke="currentColor" stroke-width="2.3"/>
      <ellipse cx="16" cy="16" rx="4.2" ry="9.5" stroke="currentColor" stroke-width="1.7"/>
      <path d="M6.8 16h18.4" stroke="currentColor" stroke-width="1.7"/>
      <path d="M16 2.2v5.5M16 24.3v5.5M2.2 16h5.5M24.3 16h5.5" stroke="#e5383b" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="16" cy="16" r="3" fill="#e5383b"/>
    </svg>`,
  };

  const UI = {
    buyMode: '1', // '1' | 'max'
    lastDockWeaponKey: '',
    lastBossPortraitKey: '',
    lastDockRenderKey: '',
    lastDisplayedVolts: 0,
    lastDisplayedDna: 0,
    lastDisplayedStage: -1,
    lastDisplayedCombo: 0,
    wasEmpReady: true,
    lastPurchasedMetaId: null,
    lastPurchasedSkillId: null,
    metaAnimateIn: false,
    previewStageId: 0,
    hoveredNodeId: null,
    hoveredAnchorY: 120,
    activeModal: null,
    trophiesTab: 'trophies',
    _ascendArmed: false,
    _ascendTimer: null,

    init() {
      this._cacheDom();
      this._bindEvents();
      this.refreshSettingsInputs();
      this.applyTheme();
      this.applyLanguage();
      this.setMode(window.ZAP.Engine.mode || 'home', window.ZAP.Engine.run);
      this.updateHUD();
      this.renderDock(true);
    },

    _cacheDom() {
      const $ = (id) => document.getElementById(id);
      this.el = {
        volt: $('volt-display'),
        voltPill: document.querySelector('.volt-pill'),
        vps: $('vps-display'),
        dnaPill: $('dna-pill'),
        dna: $('dna-display'),
        dnaDeltaPop: $('dna-delta-pop'),
        popMiniLabel: document.querySelector('.pop-mini-label'),
        remaining: $('remaining-display'),
        popMiniFill: $('pop-mini-fill'),

        weaponBtn: $('btn-weapon-evolve'),
        dockWeaponCanvas: $('dock-weapon-canvas'),
        weaponIcon: $('weapon-icon'),
        weaponReadyDot: $('weapon-ready-dot'),
        weaponLockHint: $('weapon-lock-hint'),
        weaponLockDot: $('weapon-lock-dot'),

        dockList: $('dock-list'),
        dockTooltip: $('dock-tooltip'),
        dttBranch: $('dtt-branch'),
        dttName: $('dtt-name'),
        dttKey: $('dtt-key'),
        dttLv: $('dtt-lv'),
        dttBar: $('dtt-bar'),
        dttBarFill: $('dtt-bar-fill'),
        dttEffect: $('dtt-effect'),
        dttCost: $('dtt-cost'),
        btnBuyMode: $('btn-buy-mode'),

        stageChipPill: document.querySelector('.stage-chip-pill'),
        stageZoneDot: $('stage-zone-dot'),
        stageBadge: $('stage-badge'),
        scaleBadge: $('scale-badge'),
        stageProgressFill: $('stage-progress-fill'),
        stageProgressText: $('stage-progress-text'),

        comboContainer: $('combo-container'),
        comboCount: $('combo-count'),
        comboMult: $('combo-mult'),
        comboDecayFill: $('combo-decay-fill'),

        bossHud: $('boss-hud'),
        bossPortraitCanvas: $('boss-portrait-canvas'),
        bossTag: $('boss-tag'),
        bossName: $('boss-name'),
        bossTraitPill: $('boss-trait-pill'),
        bossHpText: $('boss-hp-text'),
        bossHpFill: $('boss-hp-fill'),
        bossHpTrail: $('boss-hp-trail'),
        bossTimerBadge: $('boss-timer-badge'),

        hintTextA: $('hint-text-a'),
        hintTextB: $('hint-text-b'),

        btnReturnHome: $('btn-return-home'),
        btnCodex: $('btn-codex'),
        codexCountChip: $('codex-count-chip'),
        btnTrophies: $('btn-trophies'),
        trophyCountChip: $('trophy-count-chip'),
        btnLang: $('btn-lang'),
        homeOverlay: $('home-overlay'),
        homeProtocolPill: $('home-protocol-pill'),
        homeRemainingChip: $('home-remaining-chip'),
        homeGlobalFill: $('home-global-fill'),
        homeHeroBlock: $('home-hero-block'),
        homeTitle: $('home-title'),
        homeSub: $('home-sub'),
        homeWeaponCanvas: $('home-weapon-canvas'),
        homeStartTierTag: $('home-start-tier-tag'),
        homeReceiptBlock: $('home-receipt-block'),
        receiptStatLbls: document.querySelectorAll('#home-receipt-block .receipt-stat-lbl'),
        receiptBadge: $('receipt-badge'),
        receiptNewRecord: $('receipt-new-record'),
        receiptStage: $('receipt-stage'),
        receiptBossBarBox: $('receipt-boss-bar-box'),
        receiptBossPortrait: $('receipt-boss-portrait'),
        receiptBossName: $('receipt-boss-name'),
        receiptBonusPill: $('receipt-bonus-pill'),
        receiptBossRemain: $('receipt-boss-remain'),
        receiptBossFill: $('receipt-boss-fill'),
        receiptKills: $('receipt-kills'),
        receiptDna: $('receipt-dna'),
        receiptCombo: $('receipt-combo'),
        receiptNextCue: $('receipt-next-cue'),
        homeBestRecordLbl: $('home-best-record-lbl'),
        homeBossMeta: $('home-boss-meta'),
        homeStageChips: $('home-stage-chips'),
        homeBossPreview: $('home-boss-preview'),
        homeBossPreviewCanvas: $('home-boss-preview-canvas'),
        homeBossPreviewTag: $('home-boss-preview-tag'),
        homeBossPreviewTrait: $('home-boss-preview-trait'),
        homeBossPreviewName: $('home-boss-preview-name'),
        homeBossPreviewStats: $('home-boss-preview-stats'),
        homePathLbl: $('home-path-lbl'),
        homePathDesc: $('home-path-desc'),
        homePathChips: $('home-path-chips'),
        homeDoctrineLbl: $('home-doctrine-lbl'),
        homeDoctrineDesc: $('home-doctrine-desc'),
        homeDoctrineChips: $('home-doctrine-chips'),
        btnAscendProtocol: $('btn-ascend-protocol'),
        btnAscendLabel: $('btn-ascend-label'),
        btnAscendSub: $('btn-ascend-sub'),
        homePowerStrip: $('home-power-strip'),
        btnStartRun: $('btn-start-run'),
        btnStartRunLabel: $('btn-start-run-label'),
        btnOpenMeta: $('btn-open-meta'),
        btnOpenMetaLabel: $('btn-open-meta-label'),
        homeMetaBadge: $('home-meta-badge'),

        metaScreen: $('meta-screen'),
        metaTitleText: $('meta-title-text'),
        metaSubTag: $('meta-sub-tag'),
        metaProgressPill: $('meta-progress-pill'),
        metaWalletChip: $('meta-wallet-chip'),
        btnMetaHome: $('btn-meta-home'),
        btnMetaStart: $('btn-meta-start'),
        btnMetaStartLabel: $('btn-meta-start-label'),
        metaFooterHint: document.querySelector('.meta-footer-hint'),
        metaDnaDisplay: $('meta-dna-display'),
        metaTechHeading: $('meta-tech-heading'),
        metaTechActivePill: $('meta-tech-active-pill'),
        metaTechKeys: $('meta-tech-keys'),
        metaCommonHeading: $('meta-common-heading'),
        metaCommonKeys: $('meta-common-keys'),
        metaTechGrid: $('meta-tech-grid'),
        metaUpgradesGrid: $('meta-upgrades-grid'),
        metaSummaryBar: $('meta-summary-bar'),

        feverWidget: $('fever-widget'),
        feverTitle: $('fever-title'),
        feverPercent: $('fever-percent'),
        feverFill: $('fever-fill'),
        empIndicator: $('emp-indicator'),
        empProgress: $('emp-progress'),
        empTitle: $('emp-title'),
        empKey: $('emp-key'),

        themeBtn: $('btn-theme'),
        soundBtn: $('btn-sound'),
        soundIcon: $('sound-icon'),
        bgmBtn: $('btn-bgm'),
        helpBtn: $('btn-help'),
        toastContainer: $('toast-container'),

        settingsModal: $('settings-modal'),
        settingsTitle: $('settings-title'),
        statsGrid: $('stats-grid'),
        lblSfxVol: $('lbl-sfx-vol'),
        lblBgmVol: $('lbl-bgm-vol'),
        lblBgmToggle: $('lbl-bgm-toggle'),
        lblShakeToggle: $('lbl-shake-toggle'),
        lblNumbersToggle: $('lbl-numbers-toggle'),
        lblLangRow: $('lbl-lang-row'),
        lblFullscreenRow: $('lbl-fullscreen-row'),
        controlsTitle: $('controls-title'),
        ctrlPulse: $('ctrl-pulse'),
        ctrlHotkeys: $('ctrl-hotkeys'),
        ctrlQuick: $('ctrl-quick'),
        ctrlEsc: $('ctrl-esc'),
        volumeSlider: $('volume-slider'),
        volumeValue: $('volume-value'),
        bgmVolumeSlider: $('bgm-volume-slider'),
        bgmVolumeValue: $('bgm-volume-value'),
        bgmToggle: $('bgm-toggle'),
        shakeToggle: $('shake-toggle'),
        numbersToggle: $('numbers-toggle'),
        btnLangModal: $('btn-lang-modal'),
        btnFullscreen: $('btn-fullscreen'),
        btnExportSave: $('btn-export-save'),
        btnImportSave: $('btn-import-save'),
        btnHardReset: $('btn-hard-reset'),
        saveCodeBox: $('save-code-box'),
        saveCodeInput: $('save-code-input'),
        btnApplyImport: $('btn-apply-import'),
        btnCancelImport: $('btn-cancel-import'),

        trophiesModal: $('trophies-modal'),
        trophiesTitle: $('trophies-title'),
        tabBtnTrophies: $('tab-btn-trophies'),
        tabBtnCodex: $('tab-btn-codex'),
        tabLblTrophies: $('tab-lbl-trophies'),
        tabLblCodex: $('tab-lbl-codex'),
        trophiesProgressPill: $('trophies-progress-pill'),
        codexProgressPill: $('codex-progress-pill'),
        trophiesPanel: $('trophies-panel'),
        codexPanel: $('codex-panel'),
        trophiesSub: $('trophies-sub'),
        trophiesBonusVal: $('trophies-bonus-val'),
        trophiesGrid: $('trophies-grid'),
        codexSub: $('codex-sub'),
        codexCollectedVal: $('codex-collected-val'),
        codexGrid: $('codex-grid'),

        victoryModal: $('victory-modal'),
        victoryBadge: $('victory-badge'),
        victoryTitle: $('victory-title'),
        victorySub: $('victory-sub'),
        victoryStats: $('victory-stats'),
        btnVictoryAscend: $('btn-victory-ascend'),
        btnContinueEndless: $('btn-continue-endless'),
      };
    },

    applyTheme() {
      const theme = window.ZAP.State.data.settings.theme === 'dark' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', theme);
    },

    _syncFullscreenLabel() {
      if (!this.el.btnFullscreen) return;
      const isEn = window.ZAP.I18N && window.ZAP.I18N.getLang() === 'en';
      const isFs = !!document.fullscreenElement;
      if (isEn) {
        this.el.btnFullscreen.textContent = isFs ? 'Exit Fullscreen' : 'Toggle Fullscreen';
      } else {
        this.el.btnFullscreen.textContent = isFs ? '창 모드로 전환' : '전체 화면 전환';
      }
    },

    applyLanguage() {
      this._hudCache = {};
      const lang = window.ZAP.I18N ? window.ZAP.I18N.getLang() : 'ko';
      const isEn = lang === 'en';
      document.documentElement.lang = lang;
      document.title = tr('docTitle');

      if (this.el.btnLang) this.el.btnLang.textContent = isEn ? 'EN' : 'KR';
      if (this.el.btnLangModal) this.el.btnLangModal.textContent = isEn ? 'English · EN' : '한국어 · KR';
      if (this.el.popMiniLabel) this.el.popMiniLabel.textContent = tr('remainingLabel');
      if (this.el.btnReturnHome) {
        this.el.btnReturnHome.textContent = tr('baseBtn');
        this.el.btnReturnHome.title = isEn ? 'Return to Base (ESC)' : '기지로 복귀 (ESC)';
      }
      if (this.el.btnCodex) this.el.btnCodex.title = tr('tabCodex');
      if (this.el.btnTrophies) this.el.btnTrophies.title = tr('tabTrophies');
      if (this.el.btnLang) this.el.btnLang.title = tr('setLang');
      if (this.el.themeBtn) this.el.themeBtn.title = isEn ? 'Light / Dark Theme' : '라이트 / 다크 테마';
      if (this.el.soundBtn) this.el.soundBtn.title = isEn ? 'Toggle Sound' : '효과음 켜기/끄기';
      if (this.el.bgmBtn) this.el.bgmBtn.title = isEn ? 'Toggle Music (BGM)' : '배경음(BGM) 켜기/끄기';
      if (this.el.helpBtn) this.el.helpBtn.title = tr('settingsTitle');
      if (this.el.btnBuyMode) this.el.btnBuyMode.title = isEn ? 'Toggle Buy Mode (TAB)' : '구매 수량 전환 (TAB)';
      if (this.el.empIndicator) this.el.empIndicator.title = isEn ? 'Click / SPACE Slam' : '클릭 / SPACE 강타';
      if (this.el.voltPill) this.el.voltPill.title = isEn ? 'In-run combat currency (right-edge upgrades)' : '이번 판 전투 화폐 (우측 실시간 강화)';
      if (this.el.dnaPill) this.el.dnaPill.title = isEn ? 'Permanent upgrade currency (persists across runs)' : '영구 강화 화폐 (판이 끝나도 유지됨)';
      const popMiniPill = document.querySelector('.pop-mini-pill');
      if (popMiniPill) popMiniPill.title = isEn ? 'Remaining mosquitoes out of 100 Trillion' : '전 세계 100조 마리 남은 모기';

      if (this.el.hintTextA) this.el.hintTextA.textContent = tr('onboardingA');
      if (this.el.hintTextB) this.el.hintTextB.textContent = tr('onboardingB');
      if (this.el.feverTitle) this.el.feverTitle.textContent = tr('overdriveTitle');
      if (this.el.empKey) this.el.empKey.textContent = tr('empKeyHint');
      if (this.el.receiptNewRecord) this.el.receiptNewRecord.textContent = tr('receiptNewRecord');
      if (this.el.homeTitle) this.el.homeTitle.innerHTML = tr('homeTitleHtml');
      if (this.el.homeSub) this.el.homeSub.innerHTML = tr('homeSubHtml');
      if (this.el.receiptStatLbls && this.el.receiptStatLbls.length >= 3) {
        this.el.receiptStatLbls[0].textContent = tr('receiptKillsLbl');
        this.el.receiptStatLbls[1].textContent = tr('receiptDnaLbl');
        this.el.receiptStatLbls[2].textContent = tr('receiptComboLbl');
      }
      if (this.el.homePathLbl) this.el.homePathLbl.textContent = tr('pathHeading');
      if (this.el.homeDoctrineLbl) this.el.homeDoctrineLbl.textContent = tr('doctrineHeading');
      if (this.el.btnOpenMetaLabel) this.el.btnOpenMetaLabel.textContent = tr('ctaMeta');

      if (this.el.btnMetaHome) this.el.btnMetaHome.textContent = tr('homeBtn');
      if (this.el.metaTitleText) this.el.metaTitleText.textContent = tr('metaTitle');
      if (this.el.metaSubTag) this.el.metaSubTag.textContent = tr('metaSub');
      if (this.el.metaTechHeading) this.el.metaTechHeading.textContent = tr('metaTechHeading');
      if (this.el.metaTechKeys) this.el.metaTechKeys.textContent = tr('metaTechKeys');
      if (this.el.metaCommonHeading) this.el.metaCommonHeading.textContent = tr('metaCommonHeading');
      if (this.el.metaCommonKeys) this.el.metaCommonKeys.textContent = tr('metaCommonKeys');
      if (this.el.btnMetaStartLabel) this.el.btnMetaStartLabel.textContent = tr('ctaMetaLaunch');
      if (this.el.metaFooterHint) this.el.metaFooterHint.textContent = tr('metaFooterHint');

      if (this.el.settingsTitle) this.el.settingsTitle.textContent = tr('settingsTitle');
      if (this.el.lblSfxVol) this.el.lblSfxVol.textContent = tr('setSfxVol');
      if (this.el.lblBgmVol) this.el.lblBgmVol.textContent = tr('setBgmVol');
      if (this.el.lblBgmToggle) this.el.lblBgmToggle.textContent = tr('setBgm');
      if (this.el.lblShakeToggle) this.el.lblShakeToggle.textContent = tr('setShake');
      if (this.el.lblNumbersToggle) this.el.lblNumbersToggle.textContent = tr('setNumbers');
      if (this.el.lblLangRow) this.el.lblLangRow.textContent = tr('setLang');
      if (this.el.lblFullscreenRow) this.el.lblFullscreenRow.textContent = tr('setFullscreen');
      if (this.el.controlsTitle) this.el.controlsTitle.textContent = tr('controlsTitle');
      if (this.el.ctrlPulse) this.el.ctrlPulse.textContent = tr('ctrlPulse');
      if (this.el.ctrlHotkeys) this.el.ctrlHotkeys.textContent = tr('ctrlHotkeys');
      if (this.el.ctrlQuick) this.el.ctrlQuick.textContent = tr('ctrlQuick');
      if (this.el.ctrlEsc) this.el.ctrlEsc.textContent = tr('ctrlEsc');
      if (this.el.saveCodeInput) this.el.saveCodeInput.placeholder = tr('savePlaceholder');
      if (this.el.btnApplyImport) this.el.btnApplyImport.textContent = tr('btnApply');
      if (this.el.btnCancelImport) this.el.btnCancelImport.textContent = tr('btnClose');
      if (this.el.btnExportSave) this.el.btnExportSave.textContent = tr('btnExport');
      if (this.el.btnImportSave) this.el.btnImportSave.textContent = tr('btnImport');
      if (this.el.btnHardReset) {
        this.el.btnHardReset.textContent = this._resetArmed ? tr('btnResetConfirm') : tr('btnReset');
      }
      this._syncFullscreenLabel();

      if (this.el.trophiesTitle) this.el.trophiesTitle.textContent = tr('trophiesTitle');
      if (this.el.tabLblTrophies) this.el.tabLblTrophies.textContent = tr('tabTrophies');
      if (this.el.tabLblCodex) this.el.tabLblCodex.textContent = tr('tabCodex');
      if (this.el.trophiesSub) this.el.trophiesSub.textContent = tr('trophiesSub');
      if (this.el.codexSub) this.el.codexSub.textContent = tr('codexSub');
      if (this.el.victoryBadge) this.el.victoryBadge.textContent = tr('victoryBadge');
      if (this.el.victoryTitle) this.el.victoryTitle.textContent = tr('victoryTitle');
      if (this.el.victorySub) this.el.victorySub.textContent = tr('victorySub');
      if (this.el.btnContinueEndless) this.el.btnContinueEndless.textContent = tr('victoryEndless');

      const eng = window.ZAP.Engine;
      if (eng) {
        if (eng.mode === 'home') this.renderHome(eng.run);
        else if (eng.mode === 'meta') this.renderMetaLab();
      }
      if (this.activeModal === 'settings') this.renderStatsGrid(this.el.statsGrid);
      else if (this.activeModal === 'victory') {
        this.renderStatsGrid(this.el.victoryStats);
        if (this.el.btnVictoryAscend) {
          this.el.btnVictoryAscend.textContent = tr('protocolAscendBtn', {
            rom: window.ZAP.I18N.roman(window.ZAP.State.getProtocol() + 1),
          });
        }
      } else if (this.activeModal === 'trophies') {
        this.renderTrophiesModal();
        if (this.trophiesTab === 'codex') this.renderCodexModal();
      }
      this.updateHUD();
      this.renderDock(true);
    },

    _toggleLanguage() {
      window.ZAP.Audio.unlock();
      window.ZAP.Audio.playUiClick('toggle');
      const s = window.ZAP.State.data.settings;
      s.lang = s.lang === 'en' ? 'ko' : 'en';
      this.applyLanguage();
      window.ZAP.State.save();
    },

    _handleProtocolAscend() {
      window.ZAP.Audio.unlock();
      if (!window.ZAP.State.ascendProtocol()) return;
      window.ZAP.Audio.playUpgrade(true);
      this.closeModal();
      window.ZAP.Engine._checkAchievements();
      window.ZAP.Engine.returnToHomeFresh();
      this.updateHUD();
      const rom = window.ZAP.I18N.roman(window.ZAP.State.getProtocol());
      this.showToast(tr('toastProtocolUp', { rom }), 'gold');
    },

    _bindEvents() {
      this.el.weaponBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.ZAP.Audio.unlock();
        this.buyWeaponEvolution();
      });

      this.el.weaponBtn.addEventListener('pointerenter', () => {
        const rect = this.el.weaponBtn.getBoundingClientRect();
        this.showDockTooltip('weaponTier', rect.top + rect.height * 0.5);
      });
      this.el.weaponBtn.addEventListener('pointerleave', () => this.hideDockTooltip());

      const dockEl = document.getElementById('upgrade-dock');
      if (dockEl) {
        dockEl.addEventListener('pointerleave', () => this.hideDockTooltip());
      }

      if (this.el.dnaPill) {
        this.el.dnaPill.addEventListener('click', (e) => {
          e.stopPropagation();
          if (window.ZAP.Engine.mode === 'home') {
            window.ZAP.Audio.unlock();
            window.ZAP.Audio.playUiClick('normal');
            window.ZAP.Engine.openMetaScreen();
          }
        });
      }

      this.el.btnStartRun.addEventListener('click', (e) => {
        e.stopPropagation();
        window.ZAP.Audio.unlock();
        window.ZAP.Audio.playUiClick('launch');
        window.ZAP.Engine.startRun();
      });

      this.el.btnOpenMeta.addEventListener('click', (e) => {
        e.stopPropagation();
        window.ZAP.Audio.unlock();
        window.ZAP.Audio.playUiClick('normal');
        window.ZAP.Engine.openMetaScreen();
      });

      this.el.btnMetaHome.addEventListener('click', (e) => {
        e.stopPropagation();
        window.ZAP.Audio.unlock();
        window.ZAP.Audio.playUiClick('normal');
        window.ZAP.Engine.openHomeScreen();
      });

      this.el.btnMetaStart.addEventListener('click', (e) => {
        e.stopPropagation();
        window.ZAP.Audio.unlock();
        window.ZAP.Audio.playUiClick('launch');
        window.ZAP.Engine.startRun();
      });

      this.el.btnReturnHome.addEventListener('click', (e) => {
        e.stopPropagation();
        window.ZAP.Audio.unlock();
        window.ZAP.Audio.playUiClick('normal');
        window.ZAP.Engine.endRun('manual_retreat');
      });

      this.el.themeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.ZAP.Audio.unlock();
        window.ZAP.Audio.playUiClick('toggle');
        const s = window.ZAP.State.data.settings;
        s.theme = s.theme === 'dark' ? 'light' : 'dark';
        this.applyTheme();
        this.lastDockWeaponKey = '';
        this.lastBossPortraitKey = '';
        this.renderDock(true);
        if (window.ZAP.Engine.mode === 'home') this.renderHome(window.ZAP.Engine.run);
        if (window.ZAP.Engine.mode === 'meta') this.renderMetaLab();
        window.ZAP.State.save();
      });

      this.el.helpBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.ZAP.Audio.unlock();
        window.ZAP.Audio.playUiClick('normal');
        this.toggleModal('settings');
      });

      if (this.el.btnCodex) {
        this.el.btnCodex.addEventListener('click', (e) => {
          e.stopPropagation();
          window.ZAP.Audio.unlock();
          window.ZAP.Audio.playUiClick('normal');
          if (this.activeModal === 'trophies' && this.trophiesTab === 'codex') {
            this.closeModal();
          } else {
            this.trophiesTab = 'codex';
            this.openModal('trophies');
          }
        });
      }

      if (this.el.btnTrophies) {
        this.el.btnTrophies.addEventListener('click', (e) => {
          e.stopPropagation();
          window.ZAP.Audio.unlock();
          window.ZAP.Audio.playUiClick('normal');
          if (this.activeModal === 'trophies' && this.trophiesTab === 'trophies') {
            this.closeModal();
          } else {
            this.trophiesTab = 'trophies';
            this.openModal('trophies');
          }
        });
      }

      if (this.el.btnLang) {
        this.el.btnLang.addEventListener('click', (e) => {
          e.stopPropagation();
          this._toggleLanguage();
        });
      }
      if (this.el.btnLangModal) {
        this.el.btnLangModal.addEventListener('click', (e) => {
          e.stopPropagation();
          this._toggleLanguage();
        });
      }

      if (this.el.btnFullscreen) {
        this.el.btnFullscreen.addEventListener('click', (e) => {
          e.stopPropagation();
          window.ZAP.Audio.playUiClick('toggle');
          if (document.fullscreenElement) {
            if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
          } else if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen().catch(() => {});
          }
        });
      }
      document.addEventListener('fullscreenchange', () => this._syncFullscreenLabel());

      if (this.el.btnAscendProtocol) {
        this.el.btnAscendProtocol.addEventListener('click', (e) => {
          e.stopPropagation();
          window.ZAP.Audio.unlock();
          if (!this._ascendArmed) {
            this._ascendArmed = true;
            window.ZAP.Audio.playUiClick('toggle');
            const nextRom = window.ZAP.I18N.roman(window.ZAP.State.getProtocol() + 1);
            if (this.el.btnAscendLabel) this.el.btnAscendLabel.textContent = tr('protocolAscendConfirm', { rom: nextRom });
            if (this.el.btnAscendSub) this.el.btnAscendSub.textContent = tr('protocolAscendConfirmSub');
            this.el.btnAscendProtocol.classList.add('armed');
            clearTimeout(this._ascendTimer);
            this._ascendTimer = setTimeout(() => {
              this._ascendArmed = false;
              if (this.el.btnAscendProtocol) {
                this.el.btnAscendProtocol.classList.remove('armed');
                const rom2 = window.ZAP.I18N.roman(window.ZAP.State.getProtocol() + 1);
                if (this.el.btnAscendLabel) this.el.btnAscendLabel.textContent = tr('protocolAscendBtn', { rom: rom2 });
                if (this.el.btnAscendSub) this.el.btnAscendSub.textContent = tr('protocolAscendTip');
              }
            }, 3500);
            return;
          }
          clearTimeout(this._ascendTimer);
          this._ascendArmed = false;
          this.el.btnAscendProtocol.classList.remove('armed');
          this._handleProtocolAscend();
        });
      }
      if (this.el.btnVictoryAscend) {
        this.el.btnVictoryAscend.addEventListener('click', (e) => {
          e.stopPropagation();
          this._handleProtocolAscend();
        });
      }
      if (this.el.tabBtnTrophies) {
        this.el.tabBtnTrophies.addEventListener('click', (e) => {
          e.stopPropagation();
          window.ZAP.Audio.playUiClick('toggle');
          this.setTrophiesTab('trophies');
        });
      }
      if (this.el.tabBtnCodex) {
        this.el.tabBtnCodex.addEventListener('click', (e) => {
          e.stopPropagation();
          window.ZAP.Audio.playUiClick('toggle');
          this.setTrophiesTab('codex');
        });
      }
      if (this.el.receiptNextCue) {
        this.el.receiptNextCue.addEventListener('click', (e) => {
          e.stopPropagation();
          if (this.el.receiptNextCue.classList.contains('actionable')) {
            window.ZAP.Audio.unlock();
            window.ZAP.Audio.playUiClick('normal');
            window.ZAP.Engine.openMetaScreen();
          }
        });
      }

      this.el.btnBuyMode.addEventListener('click', (e) => {
        e.stopPropagation();
        window.ZAP.Audio.unlock();
        this.toggleBuyMode();
      });

      this.el.soundBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.ZAP.Audio.unlock();
        const s = window.ZAP.State.data.settings;
        s.muted = !s.muted;
        window.ZAP.Audio.setMuted(s.muted);
        if (!s.muted) window.ZAP.Audio.playUiClick('toggle');
        this.el.soundIcon.innerHTML = s.muted ? SOUND_OFF_SVG : SOUND_ON_SVG;
        window.ZAP.State.save();
      });

      this.el.bgmBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.ZAP.Audio.unlock();
        window.ZAP.Audio.playUiClick('toggle');
        const s = window.ZAP.State.data.settings;
        s.bgm = !s.bgm;
        window.ZAP.Audio.setBgmEnabled(s.bgm);
        this.el.bgmBtn.classList.toggle('bgm-off', !s.bgm);
        if (this.el.bgmToggle) this.el.bgmToggle.checked = s.bgm;
        window.ZAP.State.save();
      });

      document.querySelectorAll('[data-close]').forEach((el) => {
        el.addEventListener('click', () => {
          window.ZAP.Audio.playUiClick('normal');
          this.closeModal();
        });
      });

      this.el.volumeSlider.addEventListener('input', (e) => {
        const pctVal = Number(e.target.value);
        const val = pctVal / 100;
        window.ZAP.State.data.settings.volume = val;
        window.ZAP.State.data.settings.muted = val === 0;
        window.ZAP.Audio.unlock();
        window.ZAP.Audio.setVolume(val);
        window.ZAP.Audio.setMuted(val === 0);
        if (val > 0) {
          const nowMs = performance.now();
          if (!this._lastVolTick || nowMs - this._lastVolTick > 130) {
            this._lastVolTick = nowMs;
            window.ZAP.Audio.playUiClick('toggle');
          }
        }
        if (this.el.volumeValue) this.el.volumeValue.textContent = `${pctVal}%`;
        this.el.soundIcon.innerHTML = val === 0 ? SOUND_OFF_SVG : SOUND_ON_SVG;
        window.ZAP.State.save();
      });

      if (this.el.bgmVolumeSlider) {
        this.el.bgmVolumeSlider.addEventListener('input', (e) => {
          const pctVal = Number(e.target.value);
          const val = pctVal / 100;
          window.ZAP.State.data.settings.bgmVolume = val;
          window.ZAP.Audio.setBgmVolume(val);
          if (this.el.bgmVolumeValue) this.el.bgmVolumeValue.textContent = `${pctVal}%`;
          window.ZAP.State.save();
        });
      }

      if (this.el.empIndicator) {
        this.el.empIndicator.addEventListener('click', (e) => {
          e.stopPropagation();
          window.ZAP.Audio.unlock();
          if (window.ZAP.Engine.mode === 'playing') {
            window.ZAP.Engine.triggerPulse();
          }
        });
      }

      if (this.el.homeStageChips) {
        this.el.homeStageChips.addEventListener('pointerleave', () => {
          const frontier = window.ZAP.State.data.unlockedStage || 0;
          if (this.previewStageId !== frontier) {
            this.renderHomeBossPreview(frontier);
          }
        });
      }

      this.el.bgmToggle.addEventListener('change', (e) => {
        const on = e.target.checked;
        window.ZAP.Audio.playUiClick('toggle');
        window.ZAP.State.data.settings.bgm = on;
        window.ZAP.Audio.setBgmEnabled(on);
        this.el.bgmBtn.classList.toggle('bgm-off', !on);
        window.ZAP.State.save();
      });

      this.el.shakeToggle.addEventListener('change', (e) => {
        window.ZAP.Audio.playUiClick('toggle');
        window.ZAP.State.data.settings.shake = e.target.checked;
        window.ZAP.State.save();
      });

      this.el.numbersToggle.addEventListener('change', (e) => {
        window.ZAP.Audio.playUiClick('toggle');
        window.ZAP.State.data.settings.showNumbers = e.target.checked;
        window.ZAP.State.save();
      });

      this.el.btnExportSave.addEventListener('click', async () => {
        window.ZAP.Audio.playUiClick('normal');
        const code = window.ZAP.State.exportSave();
        if (!code) return;
        try {
          await navigator.clipboard.writeText(code);
          this.showToast(tr('toastSaveCopied'), 'gold');
        } catch (err) {
          if (this.el.saveCodeBox && this.el.saveCodeInput) {
            this.el.saveCodeBox.classList.remove('hidden');
            this.el.saveCodeInput.value = code;
            this.el.saveCodeInput.focus();
            this.el.saveCodeInput.select();
            this.showToast(tr('toastSaveCopyManual'), 'gold');
          }
        }
      });

      this.el.btnImportSave.addEventListener('click', () => {
        window.ZAP.Audio.playUiClick('normal');
        if (!this.el.saveCodeBox || !this.el.saveCodeInput) return;
        const opening = this.el.saveCodeBox.classList.contains('hidden');
        this.el.saveCodeBox.classList.toggle('hidden', !opening);
        if (opening) {
          this.el.saveCodeInput.value = '';
          this.el.saveCodeInput.focus();
        }
      });

      if (this.el.btnCancelImport) {
        this.el.btnCancelImport.addEventListener('click', () => {
          window.ZAP.Audio.playUiClick('normal');
          if (this.el.saveCodeBox) this.el.saveCodeBox.classList.add('hidden');
        });
      }

      if (this.el.btnApplyImport) {
        this.el.btnApplyImport.addEventListener('click', () => {
          window.ZAP.Audio.playUiClick('normal');
          const code = (this.el.saveCodeInput && this.el.saveCodeInput.value || '').trim();
          if (!code) return;
          if (window.ZAP.State.importSave(code)) {
            this.applyTheme();
            this.refreshSettingsInputs();
            this.applyLanguage();
            if (this.el.saveCodeBox) this.el.saveCodeBox.classList.add('hidden');
            window.ZAP.Engine.returnToHomeFresh();
            this.closeModal();
            this.updateHUD();
            this.showToast(tr('toastSaveLoaded'), 'gold');
          } else {
            this.showToast(tr('toastSaveInvalid'), 'boss');
          }
        });
      }

      // Zero native confirm()! Tactile 2-step inline reset confirmation (3.5s arm timer)
      this._resetArmed = false;
      this._resetTimer = null;
      this.el.btnHardReset.addEventListener('click', () => {
        if (!this._resetArmed) {
          this._resetArmed = true;
          window.ZAP.Audio.playUiClick('toggle');
          this.el.btnHardReset.textContent = tr('btnResetConfirm');
          this.el.btnHardReset.classList.add('armed');
          clearTimeout(this._resetTimer);
          this._resetTimer = setTimeout(() => {
            this._resetArmed = false;
            if (this.el.btnHardReset) {
              this.el.btnHardReset.textContent = tr('btnReset');
              this.el.btnHardReset.classList.remove('armed');
            }
          }, 3500);
          return;
        }
        clearTimeout(this._resetTimer);
        this._resetArmed = false;
        this.el.btnHardReset.textContent = tr('btnReset');
        this.el.btnHardReset.classList.remove('armed');
        window.ZAP.Audio.playUiClick('normal');
        window.ZAP.State.hardReset();
        this.applyTheme();
        this.refreshSettingsInputs();
        this.applyLanguage();
        window.ZAP.Engine.returnToHomeFresh();
        this.closeModal();
        this.updateHUD();
        this.showToast(tr('toastResetDone'), 'boss');
      });

      this.el.btnContinueEndless.addEventListener('click', () => {
        window.ZAP.Audio.playUiClick('launch');
        this.closeModal();
      });
    },

    toggleBuyMode() {
      window.ZAP.Audio.playUiClick('toggle');
      this.buyMode = this.buyMode === '1' ? 'max' : '1';
      this.el.btnBuyMode.textContent = this.buyMode === 'max' ? 'MAX' : '×1';
      this.el.btnBuyMode.classList.toggle('max-active', this.buyMode === 'max');
      this.renderDock(true);
    },

    buyWeaponEvolution() {
      const lockReason = window.ZAP.State.getWeaponEvolutionLockReason();
      if (lockReason) {
        this.showToast(tr('toastEvolveLock', { reason: lockReason }), 'boss');
        return false;
      }
      if (window.ZAP.State.canAffordNode('weaponTier')) {
        return this._purchaseSkill('weaponTier');
      }
      return false;
    },

    buySkillByIndex(idx) {
      const skillNodes = window.ZAP.CONFIG.SKILL_NODES.filter((n) => n.id !== 'weaponTier');
      const node = skillNodes[idx];
      if (!node) return false;
      const state = window.ZAP.State;
      if (!state.isNodeUnlocked(node.id)) {
        this.showToast(state.getNodeLockReason(node.id), 'boss');
        return false;
      }
      if (!state.canAffordNode(node.id)) return false;
      let bought = 0;
      const limit = this.buyMode === 'max' ? 25 : 1;
      while (state.canAffordNode(node.id) && bought < limit) {
        if (!this._purchaseSkill(node.id, bought > 0)) break;
        bought++;
      }
      if (bought > 0) {
        const eng = window.ZAP.Engine;
        const skillLabel = window.ZAP.I18N ? window.ZAP.I18N.skillName(node) : node.name;
        eng.spawnText(
          eng.width * 0.5,
          Math.max(110, eng.height * 0.24),
          `${skillLabel} +${bought}!`,
          '#ffca00',
          17,
          true
        );
        return true;
      }
      return false;
    },

    buyQuickUpgrade() {
      const best = window.ZAP.State.getBestQuickUpgrade();
      if (!best) return false;
      if (this._purchaseSkill(best.node.id)) {
        const eng = window.ZAP.Engine;
        const tx = eng.mouse.active ? eng.mouse.x : eng.width / 2;
        const ty = eng.mouse.active ? eng.mouse.y - 38 : eng.height / 2;
        const skillLabel = window.ZAP.I18N ? window.ZAP.I18N.skillName(best.node) : best.node.name;
        eng.spawnText(tx, ty, `${skillLabel} +LV!`, '#ffca00', 16, true);
        return true;
      }
      return false;
    },

    refreshSettingsInputs() {
      const s = window.ZAP.State.data.settings;
      if (s.bgm === undefined) s.bgm = true;
      if (s.bgmVolume === undefined) s.bgmVolume = 0.55;
      const pctVal = Math.round(s.volume * 100);
      this.el.volumeSlider.value = pctVal;
      if (this.el.volumeValue) this.el.volumeValue.textContent = `${pctVal}%`;
      const bgmPct = Math.round(s.bgmVolume * 100);
      if (this.el.bgmVolumeSlider) this.el.bgmVolumeSlider.value = bgmPct;
      if (this.el.bgmVolumeValue) this.el.bgmVolumeValue.textContent = `${bgmPct}%`;
      this.el.bgmToggle.checked = !!s.bgm;
      this.el.bgmBtn.classList.toggle('bgm-off', !s.bgm);
      this.el.shakeToggle.checked = !!s.shake;
      this.el.numbersToggle.checked = !!s.showNumbers;
      this.el.soundIcon.innerHTML = s.muted ? SOUND_OFF_SVG : SOUND_ON_SVG;
      window.ZAP.Audio.setVolume(s.volume);
      window.ZAP.Audio.setBgmVolume(s.bgmVolume);
      window.ZAP.Audio.setMuted(s.muted);
      window.ZAP.Audio.setBgmEnabled(s.bgm);
    },

    _purchaseSkill(id, silent = false) {
      const state = window.ZAP.State;
      if (!state.buyNode(id)) return false;

      const isEvolution = id === 'weaponTier';
      if (!silent) {
        window.ZAP.Audio.playUpgrade(isEvolution);
        if (!isEvolution) this.lastPurchasedSkillId = id;
      }
      if (isEvolution) {
        const w = state.getWeaponTier();
        const wName = window.ZAP.I18N ? window.ZAP.I18N.weaponName(w) : w.name;
        this.showToast(tr('toastEvolved', { name: wName }), 'gold');
        window.ZAP.Engine.triggerEvolutionBurst();
        window.ZAP.Engine._checkAchievements();
        if (this.el.weaponBtn) {
          this._retriggerAnim(this.el.weaponBtn, 'evolved-pop');
        }
      }

      if (id === 'autoSupport') {
        window.ZAP.Engine.rebuildStructures();
      }

      this.updateHUD();
      this.renderDock(true);
      return true;
    },

    renderStatsGrid(targetEl) {
      const d = window.ZAP.State.data;
      const fmt = window.ZAP.formatNum;
      const i18n = window.ZAP.I18N;
      const mins = Math.floor(d.playTime / 60);
      const secs = Math.floor(d.playTime % 60);
      const w = window.ZAP.State.getWeaponTier();
      const wName = i18n ? i18n.weaponName(w) : w.name;

      const items = [
        [tr('statWeapon'), wName],
        [tr('statPop'), tr('statPopVal', { n: fmt(d.totalPopKilled) })],
        [tr('statDps'), `${fmt(Math.max(d.peakDPS || 0, window.ZAP.Engine.currentDPS || 0))}/s`],
        [tr('statCombo'), `${d.maxCombo} COMBO`],
        [tr('statBossRuns'), tr('statBossRunsVal', { b: d.bossKills || 0, r: d.runsPlayed || 0 })],
        [tr('statTime'), tr('statTimeVal', { m: mins, s: secs })],
      ];

      targetEl.innerHTML = items.map(([label, val]) => `
        <div class="mini-stat">
          <div class="mini-stat-label">${label}</div>
          <div class="mini-stat-val mono">${val}</div>
        </div>
      `).join('');
    },

    renderTrophiesModal() {
      if (!this.el.trophiesGrid) return;
      const state = window.ZAP.State;
      const cfg = window.ZAP.CONFIG;
      const i18n = window.ZAP.I18N;
      const list = cfg.ACHIEVEMENTS || [];
      const unlockedMap = state.data.achievements || {};
      const bonus = state.getAchievementBonus();

      if (this.el.trophiesProgressPill) {
        this.el.trophiesProgressPill.textContent = `${bonus.count}/${list.length}`;
      }
      if (this.el.codexProgressPill) {
        const disc = state.getTotalDiscoveredWeapons();
        this.el.codexProgressPill.textContent = `${disc.count}/${disc.total}`;
      }
      if (this.el.trophiesBonusVal) {
        this.el.trophiesBonusVal.textContent = tr('trophiesBonus', { dmg: bonus.dmgPct, dna: bonus.dnaPct });
      }
      if (this.el.trophyCountChip) {
        this.el.trophyCountChip.textContent = `${bonus.count}/${list.length}`;
      }

      const frag = document.createDocumentFragment();
      for (const ach of list) {
        const unlocked = !!unlockedMap[ach.id];
        const card = document.createElement('div');
        card.className = `trophy-card${unlocked ? ' unlocked' : ' locked'}`;
        const ico = TROPHY_ICON_SVGS[ach.icon] || TROPHY_ICON_SVGS.star;
        const name = i18n ? i18n.achName(ach) : ach.name;
        const desc = i18n ? i18n.achDesc(ach) : ach.desc;
        card.innerHTML = `
          <div class="trophy-card-head">
            <span class="trophy-ico-box">${ico}</span>
            <span class="trophy-status mono">${unlocked ? '✓' : LOCK_MINI_SVG}</span>
          </div>
          <div class="trophy-name">${name}</div>
          <div class="trophy-desc">${desc}</div>
        `;
        frag.appendChild(card);
      }
      this.el.trophiesGrid.innerHTML = '';
      this.el.trophiesGrid.appendChild(frag);
    },

    setTrophiesTab(tab = 'trophies') {
      this.trophiesTab = tab === 'codex' ? 'codex' : 'trophies';
      const isCodex = this.trophiesTab === 'codex';
      if (this.el.tabBtnTrophies) {
        this.el.tabBtnTrophies.classList.toggle('active', !isCodex);
        this.el.tabBtnTrophies.setAttribute('aria-selected', String(!isCodex));
      }
      if (this.el.tabBtnCodex) {
        this.el.tabBtnCodex.classList.toggle('active', isCodex);
        this.el.tabBtnCodex.setAttribute('aria-selected', String(isCodex));
      }
      if (this.el.trophiesPanel) this.el.trophiesPanel.classList.toggle('hidden', isCodex);
      if (this.el.codexPanel) this.el.codexPanel.classList.toggle('hidden', !isCodex);
      if (isCodex) this.renderCodexModal();
    },

    renderCodexModal() {
      if (!this.el.codexGrid) return;
      const state = window.ZAP.State;
      const cfg = window.ZAP.CONFIG;
      const i18n = window.ZAP.I18N;
      const isEn = i18n && i18n.getLang() === 'en';
      const disc = state.getTotalDiscoveredWeapons();

      if (this.el.codexProgressPill) this.el.codexProgressPill.textContent = `${disc.count}/${disc.total}`;
      if (this.el.codexCollectedVal) {
        this.el.codexCollectedVal.textContent = tr('codexCollected', { c: disc.count, t: disc.total });
      }

      const frag = document.createDocumentFragment();
      const canvasJobs = [];
      for (const path of cfg.WEAPON_PATHS || []) {
        const bestDisc = state.getDiscoveredTier(path.id);
        const row = document.createElement('div');
        row.className = 'codex-row';
        row.style.setProperty('--codex-col', path.color || 'var(--ink)');
        const pName = i18n ? i18n.pathName(path) : path.name;

        const slotsHtml = (path.tiers || []).map((tier, idx) => {
          const found = idx <= bestDisc;
          const stageLbl = i18n ? i18n.weaponStageTag(tier) : tier.tag;
          const wName = found ? (i18n ? i18n.weaponName(tier) : tier.name) : tr('codexUnknown');
          let metaTxt = '';
          if (found) {
            metaTxt = isEn ? `DMG ×${window.ZAP.formatMult(tier.dmgMult)}` : `화력 ×${window.ZAP.formatMult(tier.dmgMult)}`;
          } else {
            const parts = [];
            if (tier.reqTechLv) parts.push(isEn ? `Lab${tier.reqTechLv}` : `진화${tier.reqTechLv}`);
            if (tier.reqStage) parts.push(isEn ? `A${tier.reqStage + 1}` : `${tier.reqStage + 1}구역`);
            if (tier.reqSkill) parts.push(isEn ? `Pwr${tier.reqSkill.level}` : `화력${tier.reqSkill.level}`);
            metaTxt = parts.length > 0 ? parts.join('·') : tr('codexHintBase');
          }
          return `
            <div class="codex-slot${found ? '' : ' locked'}">
              <span class="codex-stage-pill mono">${stageLbl}</span>
              <div class="codex-thumb-wrap">
                <canvas class="codex-canvas" data-path="${path.id}" data-tier="${idx}" width="46" height="36"></canvas>
                ${found ? '' : '<span class="codex-qmark mono">?</span>'}
              </div>
              <div class="codex-name">${wName}</div>
              <div class="codex-meta mono">${metaTxt}</div>
            </div>
          `;
        }).join('');

        row.innerHTML = `
          <div class="codex-row-head">
            <span class="codex-row-title"><span class="path-dot" style="background:${path.color}"></span>${pName}</span>
            <span class="codex-row-count mono">${bestDisc + 1} / ${(path.tiers || []).length}</span>
          </div>
          <div class="codex-slots">${slotsHtml}</div>
        `;
        row.querySelectorAll('.codex-canvas').forEach((cv) => {
          canvasJobs.push({ canvas: cv, pathId: cv.dataset.path, tierIdx: Number(cv.dataset.tier) || 0 });
        });
        frag.appendChild(row);
      }

      this.el.codexGrid.innerHTML = '';
      this.el.codexGrid.appendChild(frag);
      for (const job of canvasJobs) {
        window.ZAP.Renderer.drawWeaponThumb(job.canvas, job.tierIdx, job.pathId);
      }
    },

    openModal(name) {
      this.closeModal(true);
      this.activeModal = name;
      window.ZAP.Engine.paused = true;
      document.body.classList.add('modal-open');

      if (name === 'settings') {
        this.renderStatsGrid(this.el.statsGrid);
        this._syncFullscreenLabel();
        this.el.settingsModal.classList.remove('hidden');
      } else if (name === 'trophies') {
        this.renderTrophiesModal();
        this.setTrophiesTab(this.trophiesTab || 'trophies');
        if (this.el.trophiesModal) this.el.trophiesModal.classList.remove('hidden');
      } else if (name === 'victory') {
        this.renderStatsGrid(this.el.victoryStats);
        if (this.el.btnVictoryAscend) {
          const canAsc = window.ZAP.State.canAscendProtocol();
          this.el.btnVictoryAscend.classList.toggle('hidden', !canAsc);
          if (canAsc) {
            this.el.btnVictoryAscend.textContent = tr('protocolAscendBtn', {
              rom: window.ZAP.I18N.roman(window.ZAP.State.getProtocol() + 1),
            });
          }
        }
        this.el.victoryModal.classList.remove('hidden');
      }
    },

    toggleModal(name) {
      if (this.activeModal === name) this.closeModal();
      else this.openModal(name);
    },

    closeModal(silent = false) {
      this.el.settingsModal.classList.add('hidden');
      if (this.el.trophiesModal) this.el.trophiesModal.classList.add('hidden');
      this.el.victoryModal.classList.add('hidden');
      if (this.el.saveCodeBox) this.el.saveCodeBox.classList.add('hidden');
      this.activeModal = null;
      if (!silent) {
        window.ZAP.Engine.paused = false;
        document.body.classList.remove('modal-open');
      }
    },

    showToast(message, kind = '') {
      // Whisper-quiet: max 1 toast visible at once!
      this.el.toastContainer.innerHTML = '';
      const div = document.createElement('div');
      div.className = `toast${kind ? ' ' + kind : ''}`;
      div.textContent = message;
      this.el.toastContainer.appendChild(div);
      setTimeout(() => div.remove(), 2200);
    },

    showAchievementToast(ach) {
      if (!ach) return;
      const i18n = window.ZAP.I18N;
      const name = i18n ? i18n.achName(ach) : ach.name;
      this.el.toastContainer.innerHTML = '';
      const div = document.createElement('div');
      div.className = 'toast trophy';
      div.innerHTML = `${TROPHY_MINI_SVG}<span>${tr('achUnlockedToast', { name })}</span>`;
      this.el.toastContainer.appendChild(div);
      setTimeout(() => div.remove(), 3000);
      if (this.el.trophyCountChip) {
        const total = (window.ZAP.CONFIG.ACHIEVEMENTS || []).length;
        this.el.trophyCountChip.textContent = `${window.ZAP.State.getAchievementCount()}/${total}`;
      }
    },

    // Async zero-reflow CSS animation re-trigger (replaces synchronous `void el.offsetWidth` layout thrash!)
    _retriggerAnim(el, cls, clearMs = 0) {
      if (!el) return;
      el.classList.remove(cls);
      requestAnimationFrame(() => {
        if (!el) return;
        el.classList.add(cls);
        if (clearMs > 0) {
          setTimeout(() => el && el.classList.remove(cls), clearMs);
        }
      });
    },

    _setText(cacheKey, el, val) {
      if (!el) return;
      if (!this._hudCache) this._hudCache = {};
      if (this._hudCache[cacheKey] !== val) {
        this._hudCache[cacheKey] = val;
        el.textContent = val;
      }
    },

    _setWidth(cacheKey, el, val) {
      if (!el) return;
      if (!this._hudCache) this._hudCache = {};
      if (this._hudCache[cacheKey] !== val) {
        this._hudCache[cacheKey] = val;
        el.style.width = val;
      }
    },

    updateHUD() {
      const state = window.ZAP.State;
      const eng = window.ZAP.Engine;
      const stats = state.getStats();
      const stage = state.getStage();
      const fmt = window.ZAP.formatNum;
      const i18n = window.ZAP.I18N;

      const curVolts = state.data.volts;
      this._setText('volt', this.el.volt, fmt(curVolts));
      if (this.el.voltPill && curVolts > this.lastDisplayedVolts * 1.18 + 20) {
        this._retriggerAnim(this.el.voltPill, 'bump', 150);
      }
      this.lastDisplayedVolts = curVolts;
      this._setText('vps', this.el.vps, `+${fmt(eng.currentVPS)}/s`);
      const curDna = state.data.dna;
      this._setText('dna', this.el.dna, fmt(curDna));
      if (curDna > this.lastDisplayedDna) {
        const gained = curDna - this.lastDisplayedDna;
        if (this.el.dnaPill) {
          this._retriggerAnim(this.el.dnaPill, 'bump', 170);
        }
        if (this.el.dnaDeltaPop && eng.mode === 'playing' && this.lastDisplayedDna > 0) {
          this._dnaBurstSum = (this._dnaBurstSum || 0) + gained;
          this.el.dnaDeltaPop.textContent = `+${fmt(this._dnaBurstSum)}`;
          this.el.dnaDeltaPop.classList.remove('hidden');
          this._retriggerAnim(this.el.dnaDeltaPop, 'pop-show');
          clearTimeout(this._dnaBurstTimer);
          this._dnaBurstTimer = setTimeout(() => {
            this._dnaBurstSum = 0;
            if (this.el.dnaDeltaPop) this.el.dnaDeltaPop.classList.add('hidden');
          }, 950);
        }
      }
      this.lastDisplayedDna = curDna;

      if (eng.mode !== 'playing') {
        const metaAffordable = state.countAffordableMeta();
        if (this.el.homeMetaBadge) {
          this._setText('metaBadge', this.el.homeMetaBadge, String(metaAffordable));
          this.el.homeMetaBadge.classList.toggle('hidden', metaAffordable === 0);
        }
        if (this.el.btnOpenMeta) {
          this.el.btnOpenMeta.classList.toggle('has-upgrades', metaAffordable > 0);
        }
      }

      const curW = stats.weapon;
      const nextW = state.getNextWeaponTier();
      const weaponLock = state.getWeaponEvolutionLockReason();
      const canEvolve = state.canAffordNode('weaponTier');
      const isWeaponMax = !nextW;
      this._setText('wTag', this.el.weaponIcon, i18n ? i18n.weaponStageTag(curW) : curW.tag);
      this.el.weaponBtn.classList.toggle('can-evolve', canEvolve);
      this.el.weaponBtn.classList.toggle('evolve-locked', !!weaponLock && !isWeaponMax);
      this.el.weaponBtn.classList.toggle('maxed', isWeaponMax);
      if (this.el.weaponReadyDot) {
        this.el.weaponReadyDot.classList.toggle('hidden', !canEvolve);
      }
      const shortLockHint = (!isWeaponMax && weaponLock) ? state.getWeaponEvolutionShortHint() : '';
      if (this.el.weaponLockHint) {
        this._setText('wLockHint', this.el.weaponLockHint, shortLockHint);
        this.el.weaponLockHint.classList.toggle('hidden', !shortLockHint);
      }
      const lockStateKey = isWeaponMax ? 'max' : weaponLock ? 'lock' : 'open';
      if (this.el.weaponLockDot && (!this._hudCache || this._hudCache.wLock !== lockStateKey)) {
        if (!this._hudCache) this._hudCache = {};
        this._hudCache.wLock = lockStateKey;
        if (isWeaponMax) {
          this.el.weaponLockDot.className = 'tile-corner-badge check';
          this.el.weaponLockDot.textContent = '✓';
        } else if (weaponLock) {
          this.el.weaponLockDot.className = 'tile-corner-badge lock';
          this.el.weaponLockDot.innerHTML = LOCK_BADGE_SVG;
        } else {
          this.el.weaponLockDot.className = 'tile-corner-badge lock hidden';
        }
      }

      const remaining = Math.max(0, window.ZAP.CONFIG.TARGET_POPULATION - state.data.totalPopKilled);
      if (this.el.stageZoneDot && (!this._hudCache || this._hudCache.dotSt !== stage.id)) {
        if (!this._hudCache) this._hudCache = {};
        this._hudCache.dotSt = stage.id;
        const zTheme = (window.ZAP.Renderer.BOSS_THEMES && window.ZAP.Renderer.BOSS_THEMES[stage.id]) || { accent: '#e5383b' };
        this.el.stageZoneDot.style.background = zTheme.accent;
      }
      const stName = i18n ? i18n.stageName(stage) : stage.name;
      this._setText('stageBadge', this.el.stageBadge, tr('stageBanner', { n: stage.id + 1, name: stName }));
      this._setText('scaleBadge', this.el.scaleBadge, `×${fmt(stats.popPerKill)}`);
      if (this.el.stageChipPill && this.lastDisplayedStage >= 0 && stage.id !== this.lastDisplayedStage) {
        this._retriggerAnim(this.el.stageChipPill, 'zone-bump');
      }
      this.lastDisplayedStage = stage.id;
      this._setText('remPop', this.el.remaining, remaining === 0 ? tr('extinctDone') : window.ZAP.formatExactPop(remaining));
      this._setWidth('popFill', this.el.popMiniFill, `${this._calcExtinctionBarPct(state.data.totalPopKilled).toFixed(2)}%`);

      const kills = state.data.stageKills[stage.id] || 0;
      const quota = state.getEffectiveBossQuota(stage.id);
      const isFast = state.isFastBreakZone(stage.id);
      const pct = Math.min(100, (kills / quota) * 100);
      const progressTrack = this.el.stageProgressFill && this.el.stageProgressFill.parentElement;
      if (eng.boss && !eng.boss.dead) {
        this._setWidth('stFill', this.el.stageProgressFill, '100%');
        this._setText('stProg', this.el.stageProgressText, tr('bossFighting'));
        if (progressTrack) {
          progressTrack.classList.add('boss-active');
          progressTrack.classList.remove('near-boss');
        }
      } else {
        this._setWidth('stFill', this.el.stageProgressFill, `${pct.toFixed(1)}%`);
        this._setText(
          'stProg',
          this.el.stageProgressText,
          isFast ? tr('bossQuotaFast', { k: kills, q: quota }) : tr('bossQuota', { k: kills, q: quota })
        );
        if (progressTrack) {
          progressTrack.classList.remove('boss-active');
          progressTrack.classList.toggle('near-boss', pct >= 80);
        }
      }

      if (eng.boss && !eng.boss.dead) {
        const wasHidden = this.el.bossHud.classList.contains('hidden');
        const bid = eng.boss.stageId !== undefined ? eng.boss.stageId : stage.id;
        const bKey = `${bid}|${eng.boss.phase2 ? 1 : 0}`;
        if (!this._hudCache || this._hudCache.bossTheme !== bKey) {
          if (!this._hudCache) this._hudCache = {};
          this._hudCache.bossTheme = bKey;
          const bTheme = (window.ZAP.Renderer.BOSS_THEMES && window.ZAP.Renderer.BOSS_THEMES[bid]) || { accent: '#e5383b', tagBg: '#e5383b', tagInk: '#ffffff' };
          this.el.bossHud.style.setProperty('--boss-accent', bTheme.accent);
          this.el.bossHud.style.setProperty('--boss-tag-bg', eng.boss.phase2 ? '#e5383b' : bTheme.tagBg);
          this.el.bossHud.style.setProperty('--boss-tag-ink', eng.boss.phase2 ? '#ffffff' : bTheme.tagInk);
        }
        this.el.bossHud.classList.toggle('phase2', !!eng.boss.phase2);
        this.el.bossHud.classList.toggle('boss-hit', (eng.bossHitFlash || 0) > 0);
        this.el.bossHud.classList.remove('hidden');
        if (wasHidden) {
          this._retriggerAnim(this.el.bossHud, 'boss-pop');
        }
        const themeKey = `${bid}|${state.data.settings.theme === 'dark' ? 'dark' : 'light'}`;
        if (this.el.bossPortraitCanvas && themeKey !== this.lastBossPortraitKey) {
          this.lastBossPortraitKey = themeKey;
          window.ZAP.Renderer.drawBossPortrait(this.el.bossPortraitCanvas, bid);
        }
        this._setText('bossTag', this.el.bossTag, eng.boss.phase2 ? tr('bossEnrage') : tr('bossTag'));
        const baseBossName = i18n ? i18n.bossName(stage) : stage.bossName;
        const roundSuffix = (eng.boss.z6Round && eng.boss.z6Round >= 2) ? ` (${tr('bossRound', { n: eng.boss.z6Round })})` : '';
        this._setText('bossName', this.el.bossName, `${baseBossName}${roundSuffix}`);
        if (this.el.bossTraitPill) {
          const traitTxt = i18n ? i18n.bossTrait(stage) : (stage.bossTrait || '');
          this._setText('bossTrait', this.el.bossTraitPill, traitTxt);
          this.el.bossTraitPill.classList.toggle('hidden', !traitTxt);
        }
        this._setText('bossHp', this.el.bossHpText, `${fmt(Math.max(0, eng.boss.hp))} / ${fmt(eng.boss.maxHp)}`);
        const hpPct = `${Math.max(0, (eng.boss.hp / eng.boss.maxHp) * 100).toFixed(2)}%`;
        this._setWidth('bossFill', this.el.bossHpFill, hpPct);
        this._setWidth('bossTrail', this.el.bossHpTrail, hpPct);
        const tl = Math.max(0, eng.boss.timeLeft || 0);
        this._setText('bossTime', this.el.bossTimerBadge, `${tl.toFixed(1)}s`);
        this.el.bossTimerBadge.classList.toggle('urgent', tl <= 5.0);
      } else {
        this.el.bossHud.classList.add('hidden');
      }

      if (eng.combo >= 3) {
        this.el.comboContainer.classList.remove('hidden');
        this.el.comboContainer.classList.toggle('tier-1', eng.combo >= 20 && eng.combo < 50);
        this.el.comboContainer.classList.toggle('tier-2', eng.combo >= 50 && eng.combo < 100);
        this.el.comboContainer.classList.toggle('tier-3', eng.combo >= 100);
        this._setText('combo', this.el.comboCount, String(eng.combo));
        if (eng.combo > this.lastDisplayedCombo && (eng.combo <= 20 || eng.combo % 10 === 0 || eng.combo - this.lastDisplayedCombo >= 8)) {
          this._retriggerAnim(this.el.comboCount, 'combo-pop');
        }
        this.lastDisplayedCombo = eng.combo;
        this._setText('comboMult', this.el.comboMult, `×${eng.getComboMultiplier().toFixed(1)}`);
        this._setWidth('comboFill', this.el.comboDecayFill, `${Math.max(0, (eng.comboTimer / stats.comboDecayTime) * 100).toFixed(1)}%`);
      } else if (this.lastDisplayedCombo !== 0 || !this.el.comboContainer.classList.contains('hidden')) {
        this.lastDisplayedCombo = 0;
        this.el.comboContainer.classList.add('hidden');
        this.el.comboContainer.classList.remove('tier-1', 'tier-2', 'tier-3');
      }

      // Overdrive appears cleanly once unlocked (Area 2+)
      const odUnlocked = state.isOverdriveUnlocked();
      this.el.feverWidget.classList.toggle('hidden', !odUnlocked);
      if (odUnlocked) {
        this._setText(
          'feverPct',
          this.el.feverPercent,
          eng.feverActive ? `MAX · ${Math.max(0, eng.feverTimer).toFixed(1)}s` : `${Math.floor(eng.fever)}%`
        );
        this._setWidth('feverFill', this.el.feverFill, `${eng.fever.toFixed(1)}%`);
      }

      const ratio = 1 - Math.min(1, eng.empTimer / Math.max(0.01, stats.empCooldown));
      const dashOff = (87.96 * (1 - ratio)).toFixed(1);
      if (!this._hudCache || this._hudCache.empOff !== dashOff) {
        if (!this._hudCache) this._hudCache = {};
        this._hudCache.empOff = dashOff;
        this.el.empProgress.style.strokeDashoffset = dashOff;
      }
      this._setText('empTitle', this.el.empTitle, i18n ? i18n.weaponPulse(curW) : curW.pulseName);
      if (this.el.empIndicator) {
        const ready = eng.empTimer <= 0.02;
        if (this.wasEmpReady && !ready) {
          this._retriggerAnim(this.el.empIndicator, 'emp-fired');
        }
        this.wasEmpReady = ready;
        this.el.empIndicator.classList.toggle('emp-ready', ready);
        this.el.empIndicator.classList.toggle('emp-charging', !ready);
      }

      if (eng.mode === 'playing') {
        this.renderDock(false);
      }
    },

    setMode(mode, runSummary = null) {
      this._hudCache = {};
      const isHome = mode === 'home';
      const isMeta = mode === 'meta';
      const isRun = mode === 'playing';
      document.body.classList.toggle('on-home', isHome);
      document.body.classList.toggle('on-meta', isMeta);
      document.body.classList.toggle('in-run', isRun);
      this.el.metaScreen.classList.toggle('hidden', !isMeta);

      if (window.ZAP.syncPlayfieldSize) {
        window.ZAP.syncPlayfieldSize();
        requestAnimationFrame(() => window.ZAP.syncPlayfieldSize());
      }

      if (isHome) {
        this.hideDockTooltip();
        this.renderHome(runSummary || window.ZAP.Engine.run);
      } else if (isMeta) {
        this.hideDockTooltip();
        this.metaAnimateIn = true;
        this.renderMetaLab();
      } else if (isRun) {
        this.renderDock(true);
      }
    },

    _calcExtinctionBarPct(killed) {
      const target = window.ZAP.CONFIG.TARGET_POPULATION;
      if (killed <= 0) return 0;
      if (killed >= target) return 100;
      // Blend visual log progress (early feedback) with linear scale (late-game 100T surge!)
      const linPct = (killed / target) * 100;
      const logPct = (Math.log10(Math.max(1, killed)) / Math.log10(target)) * 100;
      return Math.min(99.5, Math.max(linPct, logPct * 0.25 + linPct * 0.75));
    },

    buyPathTechByIndex(idx) {
      const list = window.ZAP.CONFIG.PATH_TECH_UPGRADES || [];
      const tu = list[idx];
      if (!tu) return false;
      return this.buyPathTech(tu.id);
    },

    buyPathTech(techId) {
      const state = window.ZAP.State;
      if (!state.canAffordMeta(techId)) return false;
      if (state.buyMeta(techId)) {
        this.lastPurchasedMetaId = techId;
        window.ZAP.Audio.playUpgrade(true);
        window.ZAP.Engine._checkAchievements();
        if (this.el.metaWalletChip) {
          this._retriggerAnim(this.el.metaWalletChip, 'bump');
        }
        this.renderMetaLab();
        this.updateHUD();
        return true;
      }
      return false;
    },

    buyMetaByIndex(idx) {
      const cfg = window.ZAP.CONFIG;
      const mu = cfg.META_UPGRADES && cfg.META_UPGRADES[idx];
      if (!mu) return false;
      const state = window.ZAP.State;
      if (!state.canAffordMeta(mu.id)) return false;
      if (state.buyMeta(mu.id)) {
        this.lastPurchasedMetaId = mu.id;
        window.ZAP.Audio.playUpgrade(mu.id === 'metaSlamBoost' || mu.id === 'metaDrones');
        window.ZAP.Engine._checkAchievements();
        if (this.el.metaWalletChip) {
          this._retriggerAnim(this.el.metaWalletChip, 'bump');
        }
        this.renderMetaLab();
        this.updateHUD();
        return true;
      }
      return false;
    },

    renderMetaLab() {
      const state = window.ZAP.State;
      const cfg = window.ZAP.CONFIG;
      const fmt = window.ZAP.formatNum;
      const i18n = window.ZAP.I18N;
      const activePath = state.getActivePath();
      const activePathTiers = state.getWeaponTiers(activePath.id);
      const isEn = i18n && i18n.getLang() === 'en';

      this.el.metaDnaDisplay.textContent = fmt(state.data.dna);

      const techBon = state.getPathTechBonuses(activePath.id);
      const dmgX = window.ZAP.formatMult(Math.pow(1.32, state.getMetaLevel('metaDamage')) * techBon.dmgMult);
      const ecoX = window.ZAP.formatMult(Math.pow(1.24, state.getMetaLevel('metaEconomy')));
      const startV = fmt(state.getStartVolts());
      const bTime = state.getBossTimeBonus();
      const drones = state.getMetaLevel('metaDrones');
      const startTierIdx = state.getStartWeaponTier(activePath.id);
      const startW = activePathTiers[startTierIdx] || activePathTiers[0];
      const startLabel = state.isWeaponDiscovered(startTierIdx, activePath.id)
        ? (i18n ? i18n.weaponShort(startW) : startW.shortName)
        : (isEn ? `${i18n.pathShort(activePath)} Lv.${startTierIdx + 1}` : `${activePath.shortName} ${startTierIdx + 1}단계`);
      this.el.metaSummaryBar.innerHTML = tr('metaSummary', {
        dmg: dmgX,
        sec: bTime,
        tag: startLabel,
        ico: BOLT_MINI_SVG,
        volt: startV,
        eco: ecoX,
        drones,
      });

      if (this.el.metaTechActivePill) {
        const pShort = i18n ? i18n.pathShort(activePath) : activePath.shortName;
        this.el.metaTechActivePill.textContent = isEn ? `ACTIVE: ${pShort}` : `출격 무기 · ${pShort}`;
      }

      let totalMetaLv = 0;
      let totalMetaMax = 0;
      let recommendedId = null;
      let bestScore = Infinity;

      const techList = cfg.PATH_TECH_UPGRADES || [];
      for (const tu of techList) {
        const lv = state.getMetaLevel(tu.id);
        totalMetaLv += lv;
        totalMetaMax += tu.maxLevel;
        if (state.canAffordMeta(tu.id)) {
          // Prioritize awakening the currently equipped path's T4/T5 brainrot evolutions!
          const w = tu.pathId === activePath.id ? (lv < 2 ? 0.65 : 0.78) : 1.08;
          const sc = state.getMetaCost(tu.id) * w;
          if (sc < bestScore) {
            bestScore = sc;
            recommendedId = tu.id;
          }
        }
      }

      const prioWeights = {
        metaDamage: 0.80,
        metaSlamBoost: 0.84,
        metaEconomy: 0.88,
        metaDrones: 0.90,
        metaStartVolt: 0.94,
        metaBossTime: 0.96,
        metaCrit: 0.98,
        metaPopMult: 1.0,
      };
      for (const mu of cfg.META_UPGRADES) {
        totalMetaLv += state.getMetaLevel(mu.id);
        totalMetaMax += mu.maxLevel;
        if (state.canAffordMeta(mu.id)) {
          const sc = state.getMetaCost(mu.id) * (prioWeights[mu.id] || 1);
          if (sc < bestScore) {
            bestScore = sc;
            recommendedId = mu.id;
          }
        }
      }
      if (this.el.metaProgressPill) {
        this.el.metaProgressPill.textContent = `${totalMetaLv} / ${totalMetaMax}`;
      }

      const justBoughtId = this.lastPurchasedMetaId;
      this.lastPurchasedMetaId = null;
      const animateIn = this.metaAnimateIn;
      this.metaAnimateIn = false;

      // ---- SECTION 1: 4 WEAPON PATH TECH AWAKENING CARDS (T4-T5 BRAINROT EVOLUTIONS!) ----
      if (this.el.metaTechGrid) {
        const techFrag = document.createDocumentFragment();
        const canvasJobs = [];
        techList.forEach((tu, idx) => {
          const lv = state.getMetaLevel(tu.id);
          const maxed = lv >= tu.maxLevel;
          const cost = state.getMetaCost(tu.id);
          const canBuy = state.canAffordMeta(tu.id);
          const isBest = !maxed && canBuy && tu.id === recommendedId;
          const isActive = tu.pathId === activePath.id;
          const bon = state.getPathTechBonuses(tu.pathId);

          const pips = [];
          for (let i = 0; i < tu.maxLevel; i++) {
            pips.push(`<span class="meta-pip${i < lv ? ' filled' : ''}"></span>`);
          }

          const card = document.createElement('div');
          card.className = `meta-card meta-tech-card${isActive ? ' active-path' : ''}${maxed ? ' maxed' : canBuy ? ' can-buy' : ''}${isBest ? ' is-recommended' : ''}${justBoughtId === tu.id ? ' just-bought' : ''}${animateIn ? ' meta-enter' : ''}`;
          card.style.setProperty('--meta-col', tu.color || 'var(--ink)');
          if (animateIn) card.style.setProperty('--stagger-i', idx);

          const tName = i18n ? i18n.techName(tu) : tu.name;
          const discTier = state.getDiscoveredTier(tu.pathId);
          const nextMs = maxed
            ? tr('metaTechLvMax')
            : tr('metaTechNext', { text: i18n ? i18n.techMilestone(tu, lv) : tu.milestones[lv] });
          const startPart = bon.startTier === 0
            ? (isEn ? 'Base Start' : '기본 시작')
            : (isEn ? `Start Stage ${bon.startTier + 1}` : `${bon.startTier + 1}단계 시작`);
          const effLine = isEn
            ? `DMG ×${bon.dmgMult.toFixed(1)} · ${startPart}`
            : `화력 ×${bon.dmgMult.toFixed(1)} · ${startPart}`;
          const equipLbl = isActive ? (isEn ? 'ACTIVE' : '장착중') : (isEn ? 'EQUIP' : '장착');

          const techKeys = ['Q', 'W', 'E', 'R'];
          const techKey = techKeys[idx] || '';
          card.innerHTML = `
            <div>
              <div class="meta-card-top">
                <span class="meta-tech-thumb"><canvas class="meta-tech-canvas" width="44" height="36"></canvas>${techKey ? `<kbd class="meta-kbd mono">${techKey}</kbd>` : ''}</span>
                <div class="meta-card-titles">
                  <div class="meta-card-name-row">
                    <span class="meta-card-name">${tName}</span>
                    <button type="button" class="meta-tech-equip-pill mono${isActive ? ' equipped' : ''}">${equipLbl}</button>
                  </div>
                  <div class="meta-tech-sub-row">
                    <div class="meta-pips">${pips.join('')}</div>
                    <span class="meta-lv-label mono">${isBest ? `<span class="meta-best-pill">${tr('metaBestTag')}</span>` : ''}Lv.${lv}/${tu.maxLevel}</span>
                  </div>
                </div>
              </div>
              <p class="meta-tech-milestone">${nextMs}</p>
            </div>
            <div class="meta-card-footer">
              <span class="meta-effect mono">${effLine}</span>
              <button type="button" class="meta-buy-btn" ${maxed || !canBuy ? 'disabled' : ''}>
                ${maxed ? 'MAX' : `${DNA_MINI_SVG}<span>${fmt(cost)}</span>`}
              </button>
            </div>
          `;

          const canvas = card.querySelector('.meta-tech-canvas');
          // Zero spoilers! Only render the highest form ACTUALLY discovered in this weapon path!
          canvasJobs.push({ canvas, tierIdx: discTier, pathId: tu.pathId });

          const equipBtn = card.querySelector('.meta-tech-equip-pill');
          if (equipBtn) {
            equipBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              window.ZAP.Audio.unlock();
              window.ZAP.Audio.playUiClick('toggle');
              if (state.setWeaponPath(tu.pathId)) {
                this.lastDockWeaponKey = '';
                this.renderMetaLab();
                this.updateHUD();
              }
            });
          }

          if (!maxed && canBuy) {
            const buyAction = (e) => {
              e.stopPropagation();
              window.ZAP.Audio.unlock();
              this.buyPathTech(tu.id);
            };
            card.addEventListener('pointerenter', () => window.ZAP.Audio.playUiHover());
            card.addEventListener('click', buyAction);
            card.querySelector('.meta-buy-btn').addEventListener('click', buyAction);
          }
          techFrag.appendChild(card);
        });
        this.el.metaTechGrid.innerHTML = '';
        this.el.metaTechGrid.appendChild(techFrag);
        for (const job of canvasJobs) {
          window.ZAP.Renderer.drawWeaponThumb(job.canvas, job.tierIdx, job.pathId);
        }
      }

      // ---- SECTION 2: 8 UNIVERSAL PERMANENT UPGRADES (HOTKEYS 1-8) ----
      const frag = document.createDocumentFragment();
      cfg.META_UPGRADES.forEach((mu, idx) => {
        const lv = state.getMetaLevel(mu.id);
        const maxed = lv >= mu.maxLevel;
        const cost = state.getMetaCost(mu.id);
        const canBuy = state.canAffordMeta(mu.id);
        const isBest = !maxed && canBuy && mu.id === recommendedId;

        const pipCap = Math.min(8, mu.maxLevel);
        const filledPips = Math.round((lv / mu.maxLevel) * pipCap);
        const pips = [];
        for (let i = 0; i < pipCap; i++) {
          pips.push(`<span class="meta-pip${i < filledPips ? ' filled' : ''}"></span>`);
        }

        const card = document.createElement('div');
        card.className = `meta-card${maxed ? ' maxed' : canBuy ? ' can-buy' : ''}${isBest ? ' is-recommended' : ''}${justBoughtId === mu.id ? ' just-bought' : ''}${animateIn ? ' meta-enter' : ''}`;
        card.style.setProperty('--meta-col', mu.color || 'var(--ink)');
        if (animateIn) card.style.setProperty('--stagger-i', idx + 4);
        const iconMarkup = META_ICON_SVGS[mu.id] || `<span class="mono">${mu.icon}</span>`;
        const mName = i18n ? i18n.metaName(mu) : mu.name;
        const mDesc = i18n ? i18n.metaDesc(mu) : mu.desc;
        const mEff = i18n ? i18n.metaEffect(mu, lv) : mu.effectText(lv);
        card.innerHTML = `
          <div>
            <div class="meta-card-top">
              <span class="meta-icon-box">${iconMarkup}<kbd class="meta-kbd mono">${idx + 1}</kbd></span>
              <div class="meta-card-titles">
                <div class="meta-card-name-row">
                  <span class="meta-card-name">${mName}</span>
                  <span class="meta-lv-label mono">${isBest ? `<span class="meta-best-pill">${tr('metaBestTag')}</span>` : ''}Lv.${lv}/${mu.maxLevel}</span>
                </div>
                <div class="meta-pips">${pips.join('')}</div>
              </div>
            </div>
            <p class="meta-desc">${mDesc}</p>
          </div>
          <div class="meta-card-footer">
            <span class="meta-effect mono">${mEff}</span>
            <button type="button" class="meta-buy-btn" ${maxed || !canBuy ? 'disabled' : ''}>
              ${maxed ? 'MAX' : `${DNA_MINI_SVG}<span>${fmt(cost)}</span>`}
            </button>
          </div>
        `;

        if (!maxed && canBuy) {
          const buyAction = (e) => {
            e.stopPropagation();
            window.ZAP.Audio.unlock();
            this.buyMetaByIndex(idx);
          };
          card.addEventListener('pointerenter', () => window.ZAP.Audio.playUiHover());
          card.addEventListener('click', buyAction);
          card.querySelector('.meta-buy-btn').addEventListener('click', buyAction);
        }
        frag.appendChild(card);
      });
      this.el.metaUpgradesGrid.innerHTML = '';
      this.el.metaUpgradesGrid.appendChild(frag);
    },

    renderHomeBossPreview(stageIdx) {
      if (!this.el.homeBossPreview) return;
      const state = window.ZAP.State;
      const cfg = window.ZAP.CONFIG;
      const fmt = window.ZAP.formatNum;
      const i18n = window.ZAP.I18N;
      const idx = Math.max(0, Math.min(cfg.STAGES.length - 1, stageIdx));
      this.previewStageId = idx;

      const st = cfg.STAGES[idx];
      const bestIdx = state.data.unlockedStage || 0;
      const cleared = !!state.data.stageBossDefeated[idx];
      const unlocked = idx <= bestIdx;
      const bonusSec = state.getBossTimeBonus();
      const dnaMult = state.getDnaMult();
      const bTheme = (window.ZAP.Renderer.BOSS_THEMES && window.ZAP.Renderer.BOSS_THEMES[idx]) || { accent: '#e5383b', tagBg: '#e5383b', tagInk: '#ffffff' };

      this.el.homeBossPreview.style.setProperty('--preview-accent', bTheme.accent);
      this.el.homeBossPreview.classList.toggle('is-locked', !unlocked);
      if (this.el.homeBossPreviewCanvas) {
        window.ZAP.Renderer.drawBossPortrait(this.el.homeBossPreviewCanvas, idx);
      }
      if (this.el.homeBossPreviewTag) {
        this.el.homeBossPreviewTag.textContent = !unlocked
          ? tr('lockedTag', { n: idx + 1 })
          : cleared
            ? tr('clearTag', { n: idx + 1 })
            : idx === bestIdx
              ? tr('targetTag', { n: idx + 1 })
              : `${idx + 1}구역`;
        this.el.homeBossPreviewTag.style.background = !unlocked ? 'var(--surface-muted)' : bTheme.tagBg;
        this.el.homeBossPreviewTag.style.color = !unlocked ? 'var(--ink-soft)' : bTheme.tagInk;
      }
      if (this.el.homeBossPreviewName) {
        this.el.homeBossPreviewName.textContent = i18n ? i18n.bossName(st) : st.bossName;
      }
      if (this.el.homeBossPreviewTrait) {
        const traitTxt = i18n ? i18n.bossTrait(st) : (st.bossTrait || '');
        this.el.homeBossPreviewTrait.textContent = traitTxt;
        this.el.homeBossPreviewTrait.classList.toggle('hidden', !traitTxt);
      }
      if (this.el.homeBossPreviewStats) {
        const rewardDna = Math.floor((st.bossDna || 50) * dnaMult);
        this.el.homeBossPreviewStats.innerHTML = tr('bossPreviewStats', {
          s: st.bossTimeLimit + bonusSec,
          ico: DNA_MINI_SVG,
          dna: fmt(rewardDna),
        });
      }
      if (this.el.homeStageChips) {
        Array.from(this.el.homeStageChips.children).forEach((el, i) => {
          el.classList.toggle('previewing', i === idx);
        });
      }
    },

    renderHome(run = null) {
      const state = window.ZAP.State;
      const cfg = window.ZAP.CONFIG;
      const fmt = window.ZAP.formatNum;
      const i18n = window.ZAP.I18N;

      const achTotal = (cfg.ACHIEVEMENTS || []).length;
      const achBonus = state.getAchievementBonus();
      if (this.el.trophyCountChip) {
        this.el.trophyCountChip.textContent = `${achBonus.count}/${achTotal}`;
      }
      if (this.el.codexCountChip) {
        const disc = state.getTotalDiscoveredWeapons();
        this.el.codexCountChip.textContent = `${disc.count}/${disc.total}`;
      }

      const protocol = state.getProtocol();
      if (this.el.homeProtocolPill) {
        this.el.homeProtocolPill.classList.toggle('hidden', protocol <= 1);
        if (protocol > 1) {
          this.el.homeProtocolPill.textContent = tr('protocolBanner', { rom: i18n ? i18n.roman(protocol) : protocol });
        }
      }

      const remaining = Math.max(0, cfg.TARGET_POPULATION - state.data.totalPopKilled);
      this.el.homeRemainingChip.textContent =
        remaining === 0 ? tr('extinctDoneShort') : tr('remainingChip', { pop: window.ZAP.formatExactPop(remaining) });
      if (this.el.homeGlobalFill) {
        this.el.homeGlobalFill.style.width = `${this._calcExtinctionBarPct(state.data.totalPopKilled)}%`;
      }

      const activePath = state.getActivePath();
      const activePathTiers = state.getWeaponTiers(activePath.id);
      const startTier = state.getStartWeaponTier(activePath.id);
      const startW = activePathTiers[startTier] || activePathTiers[0];
      const isEn = i18n && i18n.getLang() === 'en';
      const pShort = i18n ? i18n.pathShort(activePath) : activePath.shortName;
      const startKnown = state.isWeaponDiscovered(startTier, activePath.id);
      const startLabel = startKnown
        ? (i18n ? i18n.weaponShort(startW) : startW.shortName)
        : (isEn ? `${pShort} Lv.${startTier + 1}` : `${pShort} ${startTier + 1}단계`);
      window.ZAP.Renderer.drawWeaponThumb(this.el.homeWeaponCanvas, startKnown ? startTier : 0, activePath.id);
      this.el.homeStartTierTag.textContent = startLabel;

      const showReceipt = run && (run.outcome === 'boss_escaped' || run.outcome === 'manual_retreat');
      this.el.homeHeroBlock.classList.toggle('hidden', !!showReceipt);
      this.el.homeReceiptBlock.classList.toggle('hidden', !showReceipt);

      if (showReceipt) {
        const isEscaped = run.outcome === 'boss_escaped';
        this.el.receiptBadge.textContent = isEscaped ? tr('receiptEscaped') : tr('receiptRetreat');
        this.el.receiptBadge.classList.toggle('retreat', !isEscaped);
        this.el.receiptNewRecord.classList.toggle('hidden', !run.isNewRecord);

        const endSt = cfg.STAGES[run.endStage] || cfg.STAGES[0];
        const endStName = i18n ? i18n.stageName(endSt) : endSt.name;
        this.el.receiptStage.textContent = tr('receiptStage', { n: endSt.id + 1, name: endStName });

        if (isEscaped) {
          this.el.receiptBossBarBox.classList.remove('hidden');
          const bid = run.bossStageId !== undefined ? run.bossStageId : endSt.id;
          const bossSt = cfg.STAGES[bid] || endSt;
          if (this.el.receiptBossPortrait) {
            window.ZAP.Renderer.drawBossPortrait(this.el.receiptBossPortrait, bid);
          }
          this.el.receiptBossName.textContent = i18n ? i18n.bossName(bossSt) : (run.bossName || bossSt.bossName);
          this.el.receiptBossRemain.textContent = tr('receiptBossRemain', { pct: run.bossRemainingPct });
          this.el.receiptBossFill.style.width = `${Math.max(2, Math.min(100, run.bossRemainingPct))}%`;
          if (run.bossBonusDna > 0) {
            this.el.receiptBonusPill.classList.remove('hidden');
            this.el.receiptBonusPill.innerHTML = tr('receiptBonus', { ico: DNA_MINI_SVG, n: fmt(run.bossBonusDna) });
          } else {
            this.el.receiptBonusPill.classList.add('hidden');
          }
        } else {
          this.el.receiptBossBarBox.classList.add('hidden');
        }

        this._animateReceiptCounts(run.kills || 0, run.dnaEarned || 0, run.maxCombo || 0);
        if (this.el.receiptNextCue) {
          const buyableCount = state.countAffordableMeta();
          if (buyableCount > 0) {
            this.el.receiptNextCue.className = 'receipt-next-cue actionable';
            this.el.receiptNextCue.textContent = tr('receiptCueBuyable', { n: buyableCount });
          } else {
            // Find the closest next permanent upgrade goal (active weapon tech first on ties)
            let bestGoal = null;
            let minNeed = Infinity;
            const activeMetaId = activePath ? activePath.metaId : null;
            for (const tu of cfg.PATH_TECH_UPGRADES || []) {
              if (tu.id !== activeMetaId) continue;
              const lv = state.getMetaLevel(tu.id);
              if (lv < tu.maxLevel) {
                const need = Math.max(1, state.getMetaCost(tu.id) - state.data.dna);
                if (need < minNeed) {
                  minNeed = need;
                  bestGoal = `${i18n ? i18n.techName(tu) : tu.name} Lv.${lv + 1}`;
                }
              }
            }
            for (const mu of cfg.META_UPGRADES || []) {
              const lv = state.getMetaLevel(mu.id);
              if (lv < mu.maxLevel) {
                const need = Math.max(1, state.getMetaCost(mu.id) - state.data.dna);
                if (need < minNeed) {
                  minNeed = need;
                  bestGoal = `${i18n ? i18n.metaName(mu) : mu.name} Lv.${lv + 1}`;
                }
              }
            }
            if (bestGoal) {
              this.el.receiptNextCue.className = 'receipt-next-cue';
              this.el.receiptNextCue.innerHTML = tr('receiptCueNext', { name: bestGoal, ico: DNA_MINI_SVG, need: fmt(minNeed) });
            } else {
              this.el.receiptNextCue.className = 'receipt-next-cue';
              this.el.receiptNextCue.textContent = tr('receiptCueAllMax');
            }
          }
        }
        this.el.btnStartRunLabel.textContent = isEscaped ? tr('ctaRetry') : tr('ctaRelaunch');
      } else {
        this.el.btnStartRunLabel.textContent = tr('ctaLaunch');
      }

      const bestIdx = state.data.unlockedStage || 0;
      const bestStage = cfg.STAGES[bestIdx] || cfg.STAGES[0];
      const bestStName = i18n ? i18n.stageName(bestStage) : bestStage.name;
      const bonusSec = state.getBossTimeBonus();
      const clearedCount = state.data.stageBossDefeated.filter(Boolean).length;
      this.el.homeBestRecordLbl.textContent = clearedCount > 0
        ? tr('bestRecord', { n: bestIdx + 1, name: bestStName })
        : tr('goalZone1', { name: bestStName });
      this.el.homeBossMeta.textContent = clearedCount > 0
        ? tr('bossMetaCleared', { s: bestStage.bossTimeLimit + bonusSec })
        : tr('bossMetaBase', { s: bestStage.bossTimeLimit + bonusSec });

      this.el.homeStageChips.innerHTML = '';
      cfg.STAGES.forEach((st, idx) => {
        const unlocked = idx <= bestIdx;
        const isFrontier = idx === bestIdx;
        const cleared = !!state.data.stageBossDefeated[idx];
        const fast = state.isFastBreakZone(idx);
        const bTheme = (window.ZAP.Renderer.BOSS_THEMES && window.ZAP.Renderer.BOSS_THEMES[idx]) || { accent: '#e5383b' };
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = `home-stage-chip${isFrontier ? ' frontier' : cleared ? ' cleared' : !unlocked ? ' locked' : ''}`;
        const rightHtml = !unlocked
          ? LOCK_MINI_SVG
          : fast
            ? `${BOLT_MINI_SVG}${tr('fastLabel')}`
            : cleared
              ? '✓'
              : `${st.bossTimeLimit + bonusSec}s`;
        const shortName = i18n ? i18n.stageShort(st) : st.shortName;
        pill.innerHTML = `<span class="stage-chip-left"><span class="stage-boss-dot" style="background:${bTheme.accent}"></span>${idx + 1} · ${shortName}</span><span class="stage-chip-right mono">${rightHtml}</span>`;
        pill.addEventListener('pointerenter', () => {
          window.ZAP.Audio.playUiHover();
          this.renderHomeBossPreview(idx);
        });
        pill.addEventListener('click', (e) => {
          e.stopPropagation();
          window.ZAP.Audio.unlock();
          window.ZAP.Audio.playUiClick('normal');
          this.renderHomeBossPreview(idx);
        });
        this.el.homeStageChips.appendChild(pill);
      });
      this.renderHomeBossPreview(bestIdx);

      // 4 Starting Weapons (Zero spoilers — reveals evolved names only after you discover them!)
      if (this.el.homePathChips && cfg.WEAPON_PATHS) {
        const activeTechLv = state.getPathTechLevel(activePath.id);
        const discTier = state.getDiscoveredTier(activePath.id);
        if (this.el.homePathDesc) {
          if (discTier > 0) {
            const bestW = activePathTiers[discTier] || activePathTiers[0];
            const bestName = i18n ? i18n.weaponName(bestW) : bestW.name;
            this.el.homePathDesc.textContent = tr('pathDiscoveredMeta', { best: bestName, lv: activeTechLv });
          } else {
            const trait = i18n ? i18n.pathTrait(activePath) : activePath.trait;
            this.el.homePathDesc.textContent = tr('pathTraitMeta', { trait, lv: activeTechLv });
          }
        }
        this.el.homePathChips.innerHTML = '';
        for (const p of cfg.WEAPON_PATHS) {
          const isSel = activePath && activePath.id === p.id;
          const tLv = state.getPathTechLevel(p.id);
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `path-chip${isSel ? ' active' : ''}`;
          btn.style.setProperty('--path-col', p.color || 'var(--accent-volt)');
          const label = i18n ? i18n.pathShort(p) : p.shortName;
          const lvBadge = tLv > 0 ? `<span class="path-lv-mini mono">Lv.${tLv}</span>` : '';
          btn.innerHTML = `<span class="path-dot" style="background:${p.color}"></span><span class="path-name">${label}</span>${lvBadge}`;
          btn.addEventListener('pointerenter', () => window.ZAP.Audio.playUiHover());
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            window.ZAP.Audio.unlock();
            window.ZAP.Audio.playUiClick('toggle');
            if (state.setWeaponPath(p.id)) {
              this.lastDockWeaponKey = '';
              this.renderHome(run);
            }
          });
          this.el.homePathChips.appendChild(btn);
        }
      }

      // 3 Run Loadout Doctrines
      if (this.el.homeDoctrineChips && cfg.DOCTRINES) {
        const activeDoc = state.getDoctrine();
        if (this.el.homeDoctrineDesc && activeDoc) {
          this.el.homeDoctrineDesc.textContent = i18n ? i18n.doctrineBadge(activeDoc) : activeDoc.summary;
        }
        this.el.homeDoctrineChips.innerHTML = '';
        for (const doc of cfg.DOCTRINES) {
          const isSel = activeDoc && activeDoc.id === doc.id;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `doctrine-chip${isSel ? ' active' : ''}`;
          btn.style.setProperty('--doc-col', doc.color || 'var(--accent-volt)');
          const dName = i18n ? i18n.doctrineName(doc) : doc.name;
          btn.innerHTML = `<span class="doc-dot" style="background:${doc.color}"></span><span class="doc-name">${dName}</span>`;
          btn.addEventListener('pointerenter', () => window.ZAP.Audio.playUiHover());
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            window.ZAP.Audio.unlock();
            window.ZAP.Audio.playUiClick('toggle');
            if (state.setDoctrine(doc.id)) {
              this.renderHome(run);
            }
          });
          this.el.homeDoctrineChips.appendChild(btn);
        }
      }

      // Extinction Protocol II–V Ascension CTA (unlocked after 100T Extinction, 2-step click confirm!)
      if (this.el.btnAscendProtocol) {
        const canAsc = state.canAscendProtocol();
        this._ascendArmed = false;
        clearTimeout(this._ascendTimer);
        this.el.btnAscendProtocol.classList.remove('armed');
        this.el.btnAscendProtocol.classList.toggle('hidden', !canAsc);
        if (canAsc) {
          const nextRom = i18n ? i18n.roman(protocol + 1) : String(protocol + 1);
          if (this.el.btnAscendLabel) this.el.btnAscendLabel.textContent = tr('protocolAscendBtn', { rom: nextRom });
          if (this.el.btnAscendSub) this.el.btnAscendSub.textContent = tr('protocolAscendTip');
        }
      }

      const techBon = state.getPathTechBonuses(activePath.id);
      const dmgX = window.ZAP.formatMult(Math.pow(1.32, state.getMetaLevel('metaDamage')) * techBon.dmgMult);
      const startV = fmt(state.getStartVolts());
      const drones = state.getMetaLevel('metaDrones');
      const dronePart = drones > 0 ? tr('dronePart', { n: drones }) : '';
      const achPart = achBonus.dmgPct > 0 ? tr('achPart', { pct: achBonus.dmgPct }) : '';
      this.el.homePowerStrip.innerHTML =
        `<span>${tr('powerStripLeft', { dmg: dmgX, sec: bonusSec, drone: dronePart, ach: achPart })}</span><span>${tr('powerStripRight', { tag: startLabel, ico: BOLT_MINI_SVG, volt: startV })}</span>`;
    },

    _animateReceiptCounts(targetKills, targetDna, targetCombo) {
      const fmt = window.ZAP.formatNum;
      if (this._receiptRaf) cancelAnimationFrame(this._receiptRaf);
      const start = performance.now();
      const dur = 420;
      let lastTickStep = -1;
      const tick = (now) => {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        const k = Math.round(targetKills * eased);
        const d = Math.round(targetDna * eased);
        const c = Math.round(targetCombo * eased);
        if (this.el.receiptKills) this.el.receiptKills.textContent = tr('receiptKillsVal', { n: fmt(k) });
        if (this.el.receiptDna) this.el.receiptDna.innerHTML = `+${DNA_MINI_SVG}${fmt(d)}`;
        if (this.el.receiptCombo) this.el.receiptCombo.textContent = `${c}`;
        const step = Math.floor(p * 6);
        if (step > lastTickStep && (targetKills > 0 || targetDna > 0)) {
          lastTickStep = step;
          window.ZAP.Audio.playReceiptTick(step);
        }
        if (p < 1) {
          this._receiptRaf = requestAnimationFrame(tick);
        } else {
          this._receiptRaf = null;
        }
      };
      this._receiptRaf = requestAnimationFrame(tick);
    },

    _calcMaxBuy(nodeId) {
      const state = window.ZAP.State;
      const node = state.nodeMap[nodeId];
      if (!node || !state.isNodeUnlocked(nodeId)) return { count: 0, volts: 0 };
      let lv = state.getSkillLevel(nodeId);
      let remVolts = state.data.volts;
      let count = 0;
      let totalVolts = 0;

      while (lv < node.maxLevel && count < 25) {
        const c = state.getNodeCostAt(nodeId, lv);
        if (remVolts < c) break;
        remVolts -= c;
        totalVolts += c;
        lv++;
        count++;
      }
      return { count, volts: totalVolts };
    },

    showDockTooltip(nodeId, anchorY) {
      if (!this.el.dockTooltip) return;
      this.hoveredNodeId = nodeId;
      if (typeof anchorY === 'number') this.hoveredAnchorY = anchorY;
      this._refreshDockTooltip();
    },

    hideDockTooltip() {
      this.hoveredNodeId = null;
      if (this.el.dockTooltip) this.el.dockTooltip.classList.add('hidden');
    },

    _refreshDockTooltip() {
      if (!this.el.dockTooltip || !this.hoveredNodeId) return;
      const state = window.ZAP.State;
      const fmt = window.ZAP.formatNum;
      const i18n = window.ZAP.I18N;
      const id = this.hoveredNodeId;
      const node = state.nodeMap[id];
      if (!node) {
        this.hideDockTooltip();
        return;
      }

      const lv = state.getSkillLevel(id);
      const maxed = lv >= node.maxLevel;
      const cost = state.getNodeCost(id);

      if (this.el.dttBranch) {
        this.el.dttBranch.textContent = i18n ? i18n.branchLabel(node.branch) : node.branch;
      }
      if (this.el.dttKey) {
        if (id === 'weaponTier') {
          this.el.dttKey.textContent = 'Q';
        } else {
          const skillIdx = window.ZAP.CONFIG.SKILL_NODES.filter((n) => n.id !== 'weaponTier').findIndex((n) => n.id === id);
          this.el.dttKey.textContent = skillIdx >= 0 ? String(skillIdx + 1) : '';
        }
      }

      if (id === 'weaponTier') {
        const curW = state.getWeaponTier();
        const nextW = state.getNextWeaponTier();
        const lockReason = state.getWeaponEvolutionLockReason();
        const curName = i18n ? i18n.weaponName(curW) : curW.name;
        const nextKnown = nextW && state.isWeaponDiscovered(nextW.tier);
        const nextShort = nextW ? (nextKnown ? (i18n ? i18n.weaponShort(nextW) : nextW.shortName) : '???') : '';
        this.el.dttName.textContent = nextW ? `${curName} → ${nextShort}` : curName;
        this.el.dttLv.textContent = i18n ? i18n.weaponStageTag(curW) : curW.tag;
        this.el.dttEffect.textContent = i18n ? i18n.skillEffect(node, lv) : node.effectText(lv);
        this.el.dttCost.className = 'dtt-cost mono';
        if (!nextW) {
          this.el.dttCost.textContent = tr('dttFinalMax');
        } else if (lockReason) {
          this.el.dttCost.innerHTML = `${LOCK_MINI_SVG} ${lockReason} (${BOLT_MINI_SVG}${fmt(cost)})`;
          this.el.dttCost.classList.add('locked');
        } else if (state.canAffordNode(id)) {
          this.el.dttCost.innerHTML = tr('dttClickEvolve', { ico: BOLT_MINI_SVG, cost: fmt(cost) });
          this.el.dttCost.classList.add('ready');
        } else {
          this.el.dttCost.innerHTML = tr('dttNeedCost', { ico: BOLT_MINI_SVG, cost: fmt(cost) });
        }
      } else {
        const unlocked = state.isNodeUnlocked(id);
        const lockReason = state.getNodeLockReason(id);
        const affordable = unlocked && !maxed && state.canAffordNode(id);
        this.el.dttName.textContent = i18n ? i18n.skillName(node) : node.name;
        this.el.dttLv.textContent = `Lv.${lv}/${node.maxLevel}`;
        this.el.dttEffect.textContent = i18n ? i18n.skillEffect(node, lv) : node.effectText(lv);
        this.el.dttCost.className = 'dtt-cost mono';
        if (maxed) {
          this.el.dttCost.textContent = tr('dttMaxed');
        } else if (!unlocked) {
          this.el.dttCost.innerHTML = `${LOCK_MINI_SVG} ${lockReason}`;
          this.el.dttCost.classList.add('locked');
        } else if (affordable) {
          if (this.buyMode === 'max') {
            const mb = this._calcMaxBuy(id);
            this.el.dttCost.innerHTML = mb.count > 1
              ? tr('dttClickMulti', { n: mb.count, ico: BOLT_MINI_SVG, cost: fmt(mb.volts) })
              : tr('dttClickBuy', { ico: BOLT_MINI_SVG, cost: fmt(cost) });
          } else {
            this.el.dttCost.innerHTML = tr('dttClickBuy', { ico: BOLT_MINI_SVG, cost: fmt(cost) });
          }
          this.el.dttCost.classList.add('ready');
        } else {
          this.el.dttCost.innerHTML = tr('dttNeedCost', { ico: BOLT_MINI_SVG, cost: fmt(cost) });
        }
      }

      if (this.el.dttBarFill) {
        const barPct = node.maxLevel > 0 ? Math.min(100, Math.round((lv / node.maxLevel) * 100)) : 100;
        this.el.dttBarFill.style.width = `${barPct}%`;
      }

      const ttAccent = id === 'weaponTier'
        ? '#ffca00'
        : (window.ZAP.CONFIG.BRANCH_COLORS[node.branch] || 'var(--ink)');
      this.el.dockTooltip.style.setProperty('--tt-accent', ttAccent);

      const clampedY = Math.max(16, Math.min(window.innerHeight - 130, this.hoveredAnchorY - 48));
      const arrowY = Math.max(18, Math.min(86, this.hoveredAnchorY - clampedY));
      this.el.dockTooltip.style.top = `${Math.round(clampedY)}px`;
      this.el.dockTooltip.style.setProperty('--tt-arrow-y', `${Math.round(arrowY)}px`);
      this.el.dockTooltip.classList.remove('hidden');
    },

    renderDock(force = false) {
      if (!this.el.dockList) return;
      const state = window.ZAP.State;
      const cfg = window.ZAP.CONFIG;
      const i18n = window.ZAP.I18N;
      const curTier = state.getSkillLevel('weaponTier');
      const pathId = state.data.weaponPath || 'palm';
      const theme = state.data.settings.theme === 'dark' ? 'dark' : 'light';
      const lang = i18n ? i18n.getLang() : 'ko';

      const weaponKey = `${pathId}|${curTier}|${theme}`;
      if (this.el.dockWeaponCanvas && (force || weaponKey !== this.lastDockWeaponKey)) {
        this.lastDockWeaponKey = weaponKey;
        window.ZAP.Renderer.drawWeaponThumb(this.el.dockWeaponCanvas, curTier, pathId);
      }

      let sig = `${this.buyMode}|${theme}|${lang}|${pathId}|${state.data.stageIndex}|${state.data.unlockedStage}|${curTier}|${this.lastPurchasedSkillId || ''}|`;
      for (const n of cfg.SKILL_NODES) {
        if (n.id === 'weaponTier') continue;
        const lv = state.getSkillLevel(n.id);
        const unl = state.isNodeUnlocked(n.id) ? 1 : 0;
        const aff = state.canAffordNode(n.id) ? 1 : 0;
        const mb = (this.buyMode === 'max' && aff) ? this._calcMaxBuy(n.id).count : aff;
        sig += `${lv}${unl}${mb},`;
      }

      if (!force && sig === this.lastDockRenderKey) {
        if (this.hoveredNodeId) this._refreshDockTooltip();
        return;
      }
      this.lastDockRenderKey = sig;

      const poppedId = this.lastPurchasedSkillId;
      this.lastPurchasedSkillId = null;

      const frag = document.createDocumentFragment();
      // Fixed, predictable 8-Icon Rail (Zero jumping, zero scrolling!)
      for (const node of cfg.SKILL_NODES) {
        if (node.id === 'weaponTier') continue;
        const lv = state.getSkillLevel(node.id);
        const unlocked = state.isNodeUnlocked(node.id);
        const maxed = lv >= node.maxLevel;
        const affordable = unlocked && !maxed && state.canAffordNode(node.id);
        const branchCol = cfg.BRANCH_COLORS[node.branch] || 'var(--ink)';
        const maxInfo = (this.buyMode === 'max' && affordable) ? this._calcMaxBuy(node.id) : null;
        const skillLabel = i18n ? i18n.skillName(node) : node.name;

        const btn = document.createElement('button');
        btn.type = 'button';
        let cls = 'dock-tile';
        if (!unlocked) cls += ' locked';
        else if (maxed) cls += ' maxed';
        else if (affordable) cls += ' affordable';
        if (poppedId === node.id) cls += ' tile-pop';
        btn.className = cls;
        btn.style.setProperty('--branch-col', branchCol);
        btn.setAttribute('aria-label', skillLabel);

        const pct = Math.min(100, Math.round((lv / node.maxLevel) * 100));
        const svgMarkup = SKILL_ICON_SVGS[node.id] || `<span class="mono" style="font-size:16px;font-weight:900;">${node.icon}</span>`;
        const cornerBadge = !unlocked
          ? `<span class="tile-corner-badge lock" aria-hidden="true">${LOCK_BADGE_SVG}</span>`
          : maxed
            ? '<span class="tile-corner-badge check" aria-hidden="true">✓</span>'
            : '';
        const maxQtyBadge = (maxInfo && maxInfo.count >= 2)
          ? `<span class="tile-max-qty mono" aria-hidden="true">+${maxInfo.count}</span>`
          : '';

        btn.innerHTML = `
          <span class="dock-tile-svg">${svgMarkup}</span>
          ${unlocked && !maxed ? `<span class="tile-prog-track"><span class="tile-prog-fill" style="width:${pct}%"></span></span>` : ''}
          ${maxQtyBadge}
          ${cornerBadge}
        `;

        btn.disabled = false;
        btn.setAttribute('aria-disabled', affordable ? 'false' : 'true');
        if (!affordable) btn.classList.add('cant-buy');

        btn.addEventListener('pointerenter', () => {
          const rect = btn.getBoundingClientRect();
          this.showDockTooltip(node.id, rect.top + rect.height * 0.5);
        });
        btn.addEventListener('pointerleave', () => {
          if (this.hoveredNodeId === node.id) this.hideDockTooltip();
        });

        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          window.ZAP.Audio.unlock();
          if (!unlocked) {
            this.showToast(state.getNodeLockReason(node.id), 'boss');
            return;
          }
          if (!affordable) return;
          let bought = 0;
          const limit = this.buyMode === 'max' ? 25 : 1;
          while (state.canAffordNode(node.id) && bought < limit) {
            if (!this._purchaseSkill(node.id, bought > 0)) break;
            bought++;
          }
          if (bought > 0) {
            const eng = window.ZAP.Engine;
            eng.spawnText(
              eng.width * 0.5,
              Math.max(96, eng.height * 0.24),
              `${skillLabel} +${bought}!`,
              '#ffca00',
              17,
              true
            );
          }
        });
        frag.appendChild(btn);
      }

      this.el.dockList.innerHTML = '';
      this.el.dockList.appendChild(frag);
      if (this.hoveredNodeId) this._refreshDockTooltip();
    },
  };

  window.ZAP.UI = UI;
})();
