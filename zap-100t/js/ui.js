// ZAP 100T — Minimalist 3-Screen UI Controller (Home / Single-Board Permanent Lab / Clean In-Run Right Dock)
window.ZAP = window.ZAP || {};

(function () {
  const SOUND_ON_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14"/></svg>';
  const SOUND_OFF_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

  const LOCK_BADGE_SVG = '<svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2"><rect x="3.5" y="7.5" width="9" height="6.5" rx="1.5" fill="currentColor"/><path d="M5.5 7.5V5.2a2.5 2.5 0 0 1 5 0v2.3"/></svg>';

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

  const UI = {
    buyMode: '1', // '1' | 'max'
    lastDockWeaponKey: '',
    lastDockRenderKey: '',
    lastDisplayedVolts: 0,
    hoveredNodeId: null,
    hoveredAnchorY: 120,
    activeModal: null,

    init() {
      this._cacheDom();
      this._bindEvents();
      this.refreshSettingsInputs();
      this.applyTheme();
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
        remaining: $('remaining-display'),

        weaponBtn: $('btn-weapon-evolve'),
        dockWeaponCanvas: $('dock-weapon-canvas'),
        weaponIcon: $('weapon-icon'),
        weaponLockDot: $('weapon-lock-dot'),

        dockList: $('dock-list'),
        dockTooltip: $('dock-tooltip'),
        dttName: $('dtt-name'),
        dttLv: $('dtt-lv'),
        dttEffect: $('dtt-effect'),
        dttCost: $('dtt-cost'),
        btnBuyMode: $('btn-buy-mode'),
        btnToggleDock: $('btn-toggle-dock'),
        dockToggleIcon: $('dock-toggle-icon'),
        dockSpecStrip: $('dock-spec-strip'),

        stageBadge: $('stage-badge'),
        scaleBadge: $('scale-badge'),
        stageProgressFill: $('stage-progress-fill'),
        stageProgressText: $('stage-progress-text'),

        comboContainer: $('combo-container'),
        comboCount: $('combo-count'),
        comboMult: $('combo-mult'),
        comboDecayFill: $('combo-decay-fill'),

        bossHud: $('boss-hud'),
        bossName: $('boss-name'),
        bossHpText: $('boss-hp-text'),
        bossHpFill: $('boss-hp-fill'),
        bossTimerBadge: $('boss-timer-badge'),

        btnReturnHome: $('btn-return-home'),
        homeOverlay: $('home-overlay'),
        homeRemainingChip: $('home-remaining-chip'),
        homeHeroBlock: $('home-hero-block'),
        homeWeaponCanvas: $('home-weapon-canvas'),
        homeStartTierTag: $('home-start-tier-tag'),
        homeReceiptBlock: $('home-receipt-block'),
        receiptBadge: $('receipt-badge'),
        receiptNewRecord: $('receipt-new-record'),
        receiptStage: $('receipt-stage'),
        receiptBossBarBox: $('receipt-boss-bar-box'),
        receiptBossName: $('receipt-boss-name'),
        receiptBonusPill: $('receipt-bonus-pill'),
        receiptBossRemain: $('receipt-boss-remain'),
        receiptBossFill: $('receipt-boss-fill'),
        receiptKills: $('receipt-kills'),
        receiptDna: $('receipt-dna'),
        receiptCombo: $('receipt-combo'),
        homeBestRecordLbl: $('home-best-record-lbl'),
        homeBossMeta: $('home-boss-meta'),
        homeStageChips: $('home-stage-chips'),
        homePowerStrip: $('home-power-strip'),
        btnStartRun: $('btn-start-run'),
        btnStartRunLabel: $('btn-start-run-label'),
        btnOpenMeta: $('btn-open-meta'),
        homeMetaBadge: $('home-meta-badge'),

        metaScreen: $('meta-screen'),
        btnMetaHome: $('btn-meta-home'),
        btnMetaStart: $('btn-meta-start'),
        metaDnaDisplay: $('meta-dna-display'),
        metaUpgradesGrid: $('meta-upgrades-grid'),
        metaSummaryBar: $('meta-summary-bar'),

        feverWidget: $('fever-widget'),
        feverPercent: $('fever-percent'),
        feverFill: $('fever-fill'),
        empProgress: $('emp-progress'),
        empTitle: $('emp-title'),

        themeBtn: $('btn-theme'),
        soundBtn: $('btn-sound'),
        soundIcon: $('sound-icon'),
        bgmBtn: $('btn-bgm'),
        helpBtn: $('btn-help'),
        toastContainer: $('toast-container'),

        settingsModal: $('settings-modal'),
        statsGrid: $('stats-grid'),
        volumeSlider: $('volume-slider'),
        bgmToggle: $('bgm-toggle'),
        shakeToggle: $('shake-toggle'),
        numbersToggle: $('numbers-toggle'),
        btnExportSave: $('btn-export-save'),
        btnImportSave: $('btn-import-save'),
        btnHardReset: $('btn-hard-reset'),

        victoryModal: $('victory-modal'),
        victoryStats: $('victory-stats'),
        btnContinueEndless: $('btn-continue-endless'),
      };
    },

    applyTheme() {
      const theme = window.ZAP.State.data.settings.theme === 'dark' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', theme);
    },

    _bindEvents() {
      this.el.weaponBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.ZAP.Audio.unlock();
        const lockReason = window.ZAP.State.getWeaponEvolutionLockReason();
        if (lockReason) {
          this.showToast(`진화 조건: ${lockReason}`, 'boss');
          return;
        }
        if (window.ZAP.State.canAffordNode('weaponTier')) {
          this._purchaseSkill('weaponTier');
        }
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
            window.ZAP.Engine.openMetaScreen();
          }
        });
      }

      this.el.btnStartRun.addEventListener('click', (e) => {
        e.stopPropagation();
        window.ZAP.Audio.unlock();
        window.ZAP.Engine.startRun();
      });

      this.el.btnOpenMeta.addEventListener('click', (e) => {
        e.stopPropagation();
        window.ZAP.Audio.unlock();
        window.ZAP.Engine.openMetaScreen();
      });

      this.el.btnMetaHome.addEventListener('click', (e) => {
        e.stopPropagation();
        window.ZAP.Engine.openHomeScreen();
      });

      this.el.btnMetaStart.addEventListener('click', (e) => {
        e.stopPropagation();
        window.ZAP.Audio.unlock();
        window.ZAP.Engine.startRun();
      });

      this.el.btnReturnHome.addEventListener('click', (e) => {
        e.stopPropagation();
        window.ZAP.Audio.unlock();
        window.ZAP.Engine.endRun('manual_retreat');
      });

      this.el.themeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const s = window.ZAP.State.data.settings;
        s.theme = s.theme === 'dark' ? 'light' : 'dark';
        this.applyTheme();
        this.lastDockWeaponKey = '';
        this.renderDock(true);
        if (window.ZAP.Engine.mode === 'home') this.renderHome(window.ZAP.Engine.run);
        if (window.ZAP.Engine.mode === 'meta') this.renderMetaLab();
        window.ZAP.State.save();
      });

      this.el.helpBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleModal('settings');
      });

      if (this.el.btnToggleDock) {
        this.el.btnToggleDock.addEventListener('click', (e) => {
          e.stopPropagation();
          const collapsed = document.body.classList.toggle('dock-collapsed');
          if (this.el.dockToggleIcon) this.el.dockToggleIcon.textContent = collapsed ? '«' : '»';
          if (window.ZAP.syncPlayfieldSize) {
            window.ZAP.syncPlayfieldSize();
            setTimeout(() => window.ZAP.syncPlayfieldSize(), 210);
          }
        });
      }

      this.el.btnBuyMode.addEventListener('click', (e) => {
        e.stopPropagation();
        this.buyMode = this.buyMode === '1' ? 'max' : '1';
        this.el.btnBuyMode.textContent = this.buyMode === 'max' ? 'MAX' : '×1';
        this.el.btnBuyMode.classList.toggle('max-active', this.buyMode === 'max');
        this.renderDock(true);
      });

      this.el.soundBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.ZAP.Audio.unlock();
        const s = window.ZAP.State.data.settings;
        s.muted = !s.muted;
        window.ZAP.Audio.setMuted(s.muted);
        this.el.soundIcon.innerHTML = s.muted ? SOUND_OFF_SVG : SOUND_ON_SVG;
        window.ZAP.State.save();
      });

      this.el.bgmBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        window.ZAP.Audio.unlock();
        const s = window.ZAP.State.data.settings;
        s.bgm = !s.bgm;
        window.ZAP.Audio.setBgmEnabled(s.bgm);
        this.el.bgmBtn.classList.toggle('bgm-off', !s.bgm);
        if (this.el.bgmToggle) this.el.bgmToggle.checked = s.bgm;
        window.ZAP.State.save();
      });

      document.querySelectorAll('[data-close]').forEach((el) => {
        el.addEventListener('click', () => this.closeModal());
      });

      this.el.volumeSlider.addEventListener('input', (e) => {
        const val = Number(e.target.value) / 100;
        window.ZAP.State.data.settings.volume = val;
        window.ZAP.State.data.settings.muted = val === 0;
        window.ZAP.Audio.setVolume(val);
        window.ZAP.Audio.setMuted(val === 0);
        this.el.soundIcon.innerHTML = val === 0 ? SOUND_OFF_SVG : SOUND_ON_SVG;
        window.ZAP.State.save();
      });

      this.el.bgmToggle.addEventListener('change', (e) => {
        const on = e.target.checked;
        window.ZAP.State.data.settings.bgm = on;
        window.ZAP.Audio.setBgmEnabled(on);
        this.el.bgmBtn.classList.toggle('bgm-off', !on);
        window.ZAP.State.save();
      });

      this.el.shakeToggle.addEventListener('change', (e) => {
        window.ZAP.State.data.settings.shake = e.target.checked;
        window.ZAP.State.save();
      });

      this.el.numbersToggle.addEventListener('change', (e) => {
        window.ZAP.State.data.settings.showNumbers = e.target.checked;
        window.ZAP.State.save();
      });

      this.el.btnExportSave.addEventListener('click', async () => {
        const code = window.ZAP.State.exportSave();
        if (!code) return;
        try {
          await navigator.clipboard.writeText(code);
          this.showToast('세이브 코드 복사 완료!', 'gold');
        } catch (err) {
          prompt('세이브 코드를 복사하세요:', code);
        }
      });

      this.el.btnImportSave.addEventListener('click', () => {
        const code = prompt('세이브 코드를 붙여넣으세요:');
        if (!code) return;
        if (window.ZAP.State.importSave(code)) {
          this.applyTheme();
          this.refreshSettingsInputs();
          window.ZAP.Engine.returnToHomeFresh();
          this.closeModal();
          this.updateHUD();
          this.showToast('세이브 불러오기 완료!', 'gold');
        } else {
          this.showToast('유효하지 않은 코드입니다.', 'boss');
        }
      });

      this.el.btnHardReset.addEventListener('click', () => {
        if (!confirm('모든 진행 데이터를 초기화할까요?')) return;
        window.ZAP.State.hardReset();
        this.applyTheme();
        window.ZAP.Engine.returnToHomeFresh();
        this.closeModal();
        this.updateHUD();
      });

      this.el.btnContinueEndless.addEventListener('click', () => this.closeModal());
    },

    buyQuickUpgrade() {
      const best = window.ZAP.State.getBestQuickUpgrade();
      if (!best) return false;
      if (this._purchaseSkill(best.node.id)) {
        const eng = window.ZAP.Engine;
        const tx = eng.mouse.active ? eng.mouse.x : eng.width / 2;
        const ty = eng.mouse.active ? eng.mouse.y - 38 : eng.height / 2;
        eng.spawnText(tx, ty, `${best.node.name} +LV!`, '#ffca00', 16, true);
        return true;
      }
      return false;
    },

    refreshSettingsInputs() {
      const s = window.ZAP.State.data.settings;
      if (s.bgm === undefined) s.bgm = true;
      this.el.volumeSlider.value = Math.round(s.volume * 100);
      this.el.bgmToggle.checked = !!s.bgm;
      this.el.bgmBtn.classList.toggle('bgm-off', !s.bgm);
      this.el.shakeToggle.checked = !!s.shake;
      this.el.numbersToggle.checked = !!s.showNumbers;
      this.el.soundIcon.innerHTML = s.muted ? SOUND_OFF_SVG : SOUND_ON_SVG;
      window.ZAP.Audio.setVolume(s.volume);
      window.ZAP.Audio.setMuted(s.muted);
      window.ZAP.Audio.setBgmEnabled(s.bgm);
    },

    _purchaseSkill(id, silent = false) {
      const state = window.ZAP.State;
      if (!state.buyNode(id)) return false;

      const isEvolution = id === 'weaponTier';
      if (!silent) window.ZAP.Audio.playUpgrade(isEvolution);
      if (isEvolution) {
        const w = state.getWeaponTier();
        this.showToast(`장비 진화 · ${w.name}`, 'gold');
        window.ZAP.Engine.triggerEvolutionBurst();
        if (this.el.weaponBtn) {
          this.el.weaponBtn.classList.remove('evolved-pop');
          void this.el.weaponBtn.offsetWidth;
          this.el.weaponBtn.classList.add('evolved-pop');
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
      const mins = Math.floor(d.playTime / 60);
      const secs = Math.floor(d.playTime % 60);
      const w = window.ZAP.State.getWeaponTier();

      const items = [
        ['현재 장비', `${w.tag} ${w.name}`],
        ['누적 멸종 모기', `${fmt(d.totalPopKilled)} 마리`],
        ['총 처치 수', `${fmt(d.totalKills)} 마리`],
        ['최고 콤보', `${d.maxCombo} COMBO`],
        ['보스 격파', `${d.bossKills || 0}회`],
        ['플레이 시간', `${mins}분 ${secs}초`],
      ];

      targetEl.innerHTML = items.map(([label, val]) => `
        <div class="mini-stat">
          <div class="mini-stat-label">${label}</div>
          <div class="mini-stat-val mono">${val}</div>
        </div>
      `).join('');
    },

    openModal(name) {
      this.closeModal(true);
      this.activeModal = name;
      window.ZAP.Engine.paused = true;
      document.body.classList.add('modal-open');

      if (name === 'settings') {
        this.renderStatsGrid(this.el.statsGrid);
        this.el.settingsModal.classList.remove('hidden');
      } else if (name === 'victory') {
        this.renderStatsGrid(this.el.victoryStats);
        this.el.victoryModal.classList.remove('hidden');
      }
    },

    toggleModal(name) {
      if (this.activeModal === name) this.closeModal();
      else this.openModal(name);
    },

    closeModal(silent = false) {
      this.el.settingsModal.classList.add('hidden');
      this.el.victoryModal.classList.add('hidden');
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

    updateHUD() {
      const state = window.ZAP.State;
      const eng = window.ZAP.Engine;
      const stats = state.getStats();
      const stage = state.getStage();
      const fmt = window.ZAP.formatNum;

      const curVolts = state.data.volts;
      this.el.volt.textContent = fmt(curVolts);
      if (this.el.voltPill && curVolts > this.lastDisplayedVolts * 1.18 + 20) {
        this.el.voltPill.classList.remove('bump');
        void this.el.voltPill.offsetWidth;
        this.el.voltPill.classList.add('bump');
        setTimeout(() => this.el.voltPill && this.el.voltPill.classList.remove('bump'), 150);
      }
      this.lastDisplayedVolts = curVolts;
      this.el.vps.textContent = `+${fmt(eng.currentVPS)}/s`;
      this.el.dna.textContent = fmt(state.data.dna);

      const metaAffordable = state.countAffordableMeta();
      if (this.el.homeMetaBadge) {
        this.el.homeMetaBadge.textContent = metaAffordable;
        this.el.homeMetaBadge.classList.toggle('hidden', metaAffordable === 0);
      }

      const curW = stats.weapon;
      const nextW = state.getNextWeaponTier();
      const weaponLock = state.getWeaponEvolutionLockReason();
      const canEvolve = state.canAffordNode('weaponTier');
      this.el.weaponIcon.textContent = curW.tag;
      this.el.weaponBtn.classList.toggle('can-evolve', canEvolve);
      this.el.weaponBtn.classList.toggle('evolve-locked', !!weaponLock);
      if (this.el.weaponLockDot) {
        this.el.weaponLockDot.classList.toggle('hidden', !weaponLock || !nextW);
      }

      const remaining = Math.max(0, window.ZAP.CONFIG.TARGET_POPULATION - state.data.totalPopKilled);
      this.el.stageBadge.textContent = `Z${stage.id + 1} · ${stage.name}`;
      this.el.scaleBadge.textContent = `×${fmt(stats.popPerKill)}`;
      this.el.remaining.textContent = remaining === 0 ? '0 (멸종 완료!)' : window.ZAP.formatExactPop(remaining);

      const kills = state.data.stageKills[stage.id] || 0;
      const quota = state.getEffectiveBossQuota(stage.id);
      const isFast = state.isFastBreakZone(stage.id);
      const pct = Math.min(100, (kills / quota) * 100);
      if (eng.boss && !eng.boss.dead) {
        this.el.stageProgressFill.style.width = '100%';
        this.el.stageProgressText.textContent = '보스 교전 중';
      } else {
        this.el.stageProgressFill.style.width = `${pct}%`;
        this.el.stageProgressText.textContent = isFast
          ? `⚡쾌속 보스 ${kills} / ${quota}`
          : `보스 ${kills} / ${quota}`;
      }

      if (eng.boss && !eng.boss.dead) {
        this.el.bossHud.classList.remove('hidden');
        this.el.bossName.textContent = stage.bossName;
        this.el.bossHpText.textContent = `${fmt(Math.max(0, eng.boss.hp))} / ${fmt(eng.boss.maxHp)}`;
        this.el.bossHpFill.style.width = `${Math.max(0, (eng.boss.hp / eng.boss.maxHp) * 100)}%`;
        const tl = Math.max(0, eng.boss.timeLeft || 0);
        this.el.bossTimerBadge.textContent = `${tl.toFixed(1)}s`;
        this.el.bossTimerBadge.classList.toggle('urgent', tl <= 5.0);
      } else {
        this.el.bossHud.classList.add('hidden');
      }

      if (eng.combo >= 3) {
        this.el.comboContainer.classList.remove('hidden');
        this.el.comboCount.textContent = eng.combo;
        this.el.comboMult.textContent = `×${eng.getComboMultiplier().toFixed(1)}`;
        this.el.comboDecayFill.style.width = `${Math.max(0, (eng.comboTimer / stats.comboDecayTime) * 100)}%`;
      } else {
        this.el.comboContainer.classList.add('hidden');
      }

      // Overdrive appears cleanly once unlocked (Z2+) — keeps Z1 whisper-clean!
      const odUnlocked = state.isOverdriveUnlocked();
      this.el.feverWidget.classList.toggle('hidden', !odUnlocked);
      if (odUnlocked) {
        this.el.feverPercent.textContent = eng.feverActive ? 'MAX' : `${Math.floor(eng.fever)}%`;
        this.el.feverFill.style.width = `${eng.fever}%`;
      }

      const ratio = 1 - Math.min(1, eng.empTimer / Math.max(0.01, stats.empCooldown));
      this.el.empProgress.style.strokeDashoffset = (87.96 * (1 - ratio)).toFixed(2);
      this.el.empTitle.textContent = curW.pulseName;

      this.renderDock(false);
    },

    setMode(mode, runSummary = null) {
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
        this.renderMetaLab();
      } else if (isRun) {
        this.renderDock(true);
      }
    },

    renderMetaLab() {
      const state = window.ZAP.State;
      const cfg = window.ZAP.CONFIG;
      const fmt = window.ZAP.formatNum;

      this.el.metaDnaDisplay.textContent = fmt(state.data.dna);

      const dmgX = window.ZAP.formatMult(Math.pow(1.36, state.getMetaLevel('metaDamage')));
      const ecoX = window.ZAP.formatMult(Math.pow(1.28, state.getMetaLevel('metaEconomy')));
      const startV = fmt(state.getStartVolts());
      const bTime = state.getBossTimeBonus();
      const drones = state.getMetaLevel('metaDrones');
      const startW = cfg.WEAPON_TIERS[state.getStartWeaponTier()];
      this.el.metaSummaryBar.textContent =
        `화력 ×${dmgX} · 보스 +${bTime}초 · 시작 ${startW.tag} / ⚡${startV} · 수익 ×${ecoX} · 드론 ${drones}기`;

      const frag = document.createDocumentFragment();
      for (const mu of cfg.META_UPGRADES) {
        const lv = state.getMetaLevel(mu.id);
        const maxed = lv >= mu.maxLevel;
        const cost = state.getMetaCost(mu.id);
        const canBuy = state.canAffordMeta(mu.id);

        const pipCap = Math.min(8, mu.maxLevel);
        const filledPips = Math.round((lv / mu.maxLevel) * pipCap);
        const pips = [];
        for (let i = 0; i < pipCap; i++) {
          pips.push(`<span class="meta-pip${i < filledPips ? ' filled' : ''}"></span>`);
        }

        const card = document.createElement('div');
        card.className = `meta-card${maxed ? ' maxed' : ''}`;
        card.style.setProperty('--meta-col', mu.color || 'var(--ink)');
        card.innerHTML = `
          <div>
            <div class="meta-card-top">
              <span class="meta-icon-box mono">${mu.icon}</span>
              <div class="meta-card-titles">
                <div class="meta-card-name-row">
                  <span class="meta-card-name">${mu.name}</span>
                  <span class="meta-lv-label mono">Lv.${lv}/${mu.maxLevel}</span>
                </div>
                <div class="meta-pips">${pips.join('')}</div>
              </div>
            </div>
            <p class="meta-desc">${mu.desc}</p>
          </div>
          <div class="meta-card-footer">
            <span class="meta-effect mono">${mu.effectText(lv)}</span>
            <button type="button" class="meta-buy-btn" ${maxed || !canBuy ? 'disabled' : ''}>
              ${maxed ? 'MAX' : `🧬 ${fmt(cost)}`}
            </button>
          </div>
        `;

        if (!maxed && canBuy) {
          card.querySelector('.meta-buy-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            window.ZAP.Audio.unlock();
            if (state.buyMeta(mu.id)) {
              window.ZAP.Audio.playUpgrade(mu.id === 'metaStartWeapon');
              this.renderMetaLab();
              this.updateHUD();
            }
          });
        }
        frag.appendChild(card);
      }
      this.el.metaUpgradesGrid.innerHTML = '';
      this.el.metaUpgradesGrid.appendChild(frag);
    },

    renderHome(run = null) {
      const state = window.ZAP.State;
      const cfg = window.ZAP.CONFIG;
      const fmt = window.ZAP.formatNum;

      const remaining = Math.max(0, cfg.TARGET_POPULATION - state.data.totalPopKilled);
      this.el.homeRemainingChip.textContent =
        remaining === 0 ? '멸종 완료!' : `남은 모기 ${window.ZAP.formatExactPop(remaining)}`;

      const startTier = state.getStartWeaponTier();
      const startW = cfg.WEAPON_TIERS[startTier] || cfg.WEAPON_TIERS[0];
      window.ZAP.Renderer.drawWeaponThumb(this.el.homeWeaponCanvas, startTier);
      this.el.homeStartTierTag.textContent = `시작 ${startW.tag}`;

      const showReceipt = run && (run.outcome === 'boss_escaped' || run.outcome === 'manual_retreat');
      this.el.homeHeroBlock.classList.toggle('hidden', !!showReceipt);
      this.el.homeReceiptBlock.classList.toggle('hidden', !showReceipt);

      if (showReceipt) {
        const isEscaped = run.outcome === 'boss_escaped';
        this.el.receiptBadge.textContent = isEscaped ? 'TIME UP · 보스 도주' : '기지 복귀';
        this.el.receiptBadge.classList.toggle('retreat', !isEscaped);
        this.el.receiptNewRecord.classList.toggle('hidden', !run.isNewRecord);

        const endSt = cfg.STAGES[run.endStage] || cfg.STAGES[0];
        this.el.receiptStage.textContent = `도달 · ZONE ${endSt.id + 1} (${endSt.name})`;

        if (isEscaped) {
          this.el.receiptBossBarBox.classList.remove('hidden');
          this.el.receiptBossName.textContent = run.bossName || endSt.bossName;
          this.el.receiptBossRemain.textContent = `남은 체력 ${run.bossRemainingPct}%`;
          this.el.receiptBossFill.style.width = `${Math.max(2, Math.min(100, run.bossRemainingPct))}%`;
          if (run.bossBonusDna > 0) {
            this.el.receiptBonusPill.classList.remove('hidden');
            this.el.receiptBonusPill.textContent = `피해 +🧬${fmt(run.bossBonusDna)}`;
          } else {
            this.el.receiptBonusPill.classList.add('hidden');
          }
        } else {
          this.el.receiptBossBarBox.classList.add('hidden');
        }

        this.el.receiptKills.textContent = `${fmt(run.kills)}마리`;
        this.el.receiptDna.textContent = `+🧬${fmt(run.dnaEarned || 0)}`;
        this.el.receiptCombo.textContent = `${run.maxCombo}`;
        this.el.btnStartRunLabel.textContent = isEscaped ? '▶ 다시 도전!' : '▶ 재출격!';
      } else {
        this.el.btnStartRunLabel.textContent = '▶ 출격!';
      }

      const bestIdx = state.data.unlockedStage || 0;
      const bestStage = cfg.STAGES[bestIdx] || cfg.STAGES[0];
      const bonusSec = state.getBossTimeBonus();
      const clearedCount = state.data.stageBossDefeated.filter(Boolean).length;
      this.el.homeBestRecordLbl.textContent = clearedCount > 0
        ? `최고 기록 · ZONE ${bestIdx + 1} (${bestStage.name})`
        : `목표 · ZONE 1 (${bestStage.name})`;
      this.el.homeBossMeta.textContent = clearedCount > 0
        ? `클리어 구역 ⚡쾌속 돌파 · 제한 ${bestStage.bossTimeLimit + bonusSec}초`
        : `보스 제한 ${bestStage.bossTimeLimit + bonusSec}초`;

      this.el.homeStageChips.innerHTML = '';
      cfg.STAGES.forEach((st, idx) => {
        const unlocked = idx <= bestIdx;
        const isFrontier = idx === bestIdx;
        const cleared = !!state.data.stageBossDefeated[idx];
        const fast = state.isFastBreakZone(idx);
        const pill = document.createElement('div');
        pill.className = `home-stage-chip${isFrontier ? ' frontier' : cleared ? ' cleared' : !unlocked ? ' locked' : ''}`;
        const rightTxt = !unlocked ? '🔒' : fast ? '⚡쾌속' : cleared ? '✓' : `${st.bossTimeLimit + bonusSec}s`;
        pill.innerHTML = `<span>Z${idx + 1} ${st.shortName}</span><span class="mono">${rightTxt}</span>`;
        this.el.homeStageChips.appendChild(pill);
      });

      const dmgX = window.ZAP.formatMult(Math.pow(1.36, state.getMetaLevel('metaDamage')));
      const startV = fmt(state.getStartVolts());
      const drones = state.getMetaLevel('metaDrones');
      const dronePart = drones > 0 ? ` · 드론 ${drones}` : '';
      this.el.homePowerStrip.innerHTML =
        `<span>영구 화력 ×${dmgX} · 보스 +${bonusSec}초${dronePart}</span><span>시작 ${startW.tag} · ⚡${startV}</span>`;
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
      const id = this.hoveredNodeId;
      const node = state.nodeMap[id];
      if (!node) {
        this.hideDockTooltip();
        return;
      }

      const lv = state.getSkillLevel(id);
      const maxed = lv >= node.maxLevel;
      const cost = state.getNodeCost(id);

      if (id === 'weaponTier') {
        const curW = state.getWeaponTier();
        const nextW = state.getNextWeaponTier();
        const lockReason = state.getWeaponEvolutionLockReason();
        this.el.dttName.textContent = nextW ? `${curW.name} → ${nextW.shortName}` : curW.name;
        this.el.dttLv.textContent = curW.tag;
        this.el.dttEffect.textContent = node.effectText(lv);
        this.el.dttCost.className = 'dtt-cost mono';
        if (!nextW) {
          this.el.dttCost.textContent = '최종 진화 완료';
        } else if (lockReason) {
          this.el.dttCost.textContent = `🔒 ${lockReason} (⚡${fmt(cost)})`;
          this.el.dttCost.classList.add('locked');
        } else if (state.canAffordNode(id)) {
          this.el.dttCost.textContent = `클릭해 진화 · ⚡${fmt(cost)}`;
          this.el.dttCost.classList.add('ready');
        } else {
          this.el.dttCost.textContent = `필요 비용 · ⚡${fmt(cost)}`;
        }
      } else {
        const unlocked = state.isNodeUnlocked(id);
        const lockReason = state.getNodeLockReason(id);
        const affordable = unlocked && !maxed && state.canAffordNode(id);
        this.el.dttName.textContent = node.name;
        this.el.dttLv.textContent = `Lv.${lv}/${node.maxLevel}`;
        this.el.dttEffect.textContent = node.effectText(lv);
        this.el.dttCost.className = 'dtt-cost mono';
        if (maxed) {
          this.el.dttCost.textContent = '최고 레벨 달성';
        } else if (!unlocked) {
          this.el.dttCost.textContent = `🔒 ${lockReason}`;
          this.el.dttCost.classList.add('locked');
        } else if (affordable) {
          if (this.buyMode === 'max') {
            const mb = this._calcMaxBuy(id);
            this.el.dttCost.textContent = mb.count > 1 ? `클릭해 +${mb.count} 구매 · ⚡${fmt(mb.volts)}` : `클릭해 강화 · ⚡${fmt(cost)}`;
          } else {
            this.el.dttCost.textContent = `클릭해 강화 · ⚡${fmt(cost)}`;
          }
          this.el.dttCost.classList.add('ready');
        } else {
          this.el.dttCost.textContent = `필요 비용 · ⚡${fmt(cost)}`;
        }
      }

      const clampedY = Math.max(16, Math.min(window.innerHeight - 118, this.hoveredAnchorY - 46));
      this.el.dockTooltip.style.top = `${Math.round(clampedY)}px`;
      this.el.dockTooltip.classList.remove('hidden');
    },

    renderDock(force = false) {
      if (!this.el.dockList) return;
      const state = window.ZAP.State;
      const cfg = window.ZAP.CONFIG;
      const fmt = window.ZAP.formatNum;
      const stats = state.getStats();
      const curTier = state.getSkillLevel('weaponTier');
      const theme = state.data.settings.theme === 'dark' ? 'dark' : 'light';

      const weaponKey = `${curTier}|${theme}`;
      if (this.el.dockWeaponCanvas && (force || weaponKey !== this.lastDockWeaponKey)) {
        this.lastDockWeaponKey = weaponKey;
        window.ZAP.Renderer.drawWeaponThumb(this.el.dockWeaponCanvas, curTier);
      }

      if (this.el.dockSpecStrip) {
        this.el.dockSpecStrip.textContent = `⚔ ${fmt(stats.baseDamage)}`;
      }

      let sig = `${this.buyMode}|${theme}|${state.data.stageIndex}|${state.data.unlockedStage}|${curTier}|`;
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

      const frag = document.createDocumentFragment();
      // Fixed, predictable 8-Icon Rail (Zero jumping, zero scrolling!)
      for (const node of cfg.SKILL_NODES) {
        if (node.id === 'weaponTier') continue;
        const lv = state.getSkillLevel(node.id);
        const unlocked = state.isNodeUnlocked(node.id);
        const maxed = lv >= node.maxLevel;
        const affordable = unlocked && !maxed && state.canAffordNode(node.id);
        const cost = state.getNodeCost(node.id);
        const branchCol = cfg.BRANCH_COLORS[node.branch] || 'var(--ink)';

        const btn = document.createElement('button');
        btn.type = 'button';
        let cls = 'dock-tile';
        if (!unlocked) cls += ' locked';
        else if (maxed) cls += ' maxed';
        else if (affordable) cls += ' affordable';
        btn.className = cls;
        btn.style.setProperty('--branch-col', branchCol);
        btn.setAttribute('aria-label', node.name);

        const pct = Math.min(100, Math.round((lv / node.maxLevel) * 100));
        const svgMarkup = SKILL_ICON_SVGS[node.id] || `<span class="mono" style="font-size:16px;font-weight:900;">${node.icon}</span>`;
        const cornerBadge = !unlocked
          ? `<span class="tile-corner-badge lock" aria-hidden="true">${LOCK_BADGE_SVG}</span>`
          : maxed
            ? '<span class="tile-corner-badge check" aria-hidden="true">✓</span>'
            : '';

        btn.innerHTML = `
          <span class="dock-tile-svg">${svgMarkup}</span>
          ${unlocked && !maxed ? `<span class="tile-prog-track"><span class="tile-prog-fill" style="width:${pct}%"></span></span>` : ''}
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
              `${node.name} +${bought}!`,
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
