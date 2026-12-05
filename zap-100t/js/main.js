// ZAP 100T — Clean Entry Point & Input Wiring
(function () {
  function boot() {
    const canvas = document.getElementById('game-canvas');
    const State = window.ZAP.State;
    const Engine = window.ZAP.Engine;
    const Renderer = window.ZAP.Renderer;
    const UI = window.ZAP.UI;
    const Audio = window.ZAP.Audio;

    State.init();
    Renderer.init(canvas);
    const initialSize = Renderer.resize();
    Engine.init(initialSize.width, initialSize.height);
    UI.init();

    let canvasRect = canvas.getBoundingClientRect();

    function syncPlayfieldSize() {
      const sz = Renderer.resize();
      Engine.resize(sz.width, sz.height);
      canvasRect = canvas.getBoundingClientRect();
    }
    window.ZAP.syncPlayfieldSize = syncPlayfieldSize;

    Engine.onToast = (msg, kind) => UI.showToast(msg, kind);
    Engine.onAchievement = (ach) => {
      Audio.playAchievement();
      UI.showAchievementToast(ach);
    };
    Engine.onModeChange = (mode, runSummary) => {
      UI.setMode(mode, runSummary);
      UI.updateHUD();
    };
    Engine.onVictory = () => {
      Audio.playBossKill();
      Engine._checkAchievements();
      UI.openModal('victory');
    };

    // Zero-reflow pointer coordinate mapping (eliminates 500Hz+ getBoundingClientRect layout thrash!)
    function toCanvasCoords(e) {
      if (e.target === canvas && typeof e.offsetX === 'number') {
        return [e.offsetX, e.offsetY];
      }
      return [e.clientX - canvasRect.left, e.clientY - canvasRect.top];
    }

    canvas.addEventListener('pointermove', (e) => {
      if (Engine.mode !== 'playing') return;
      const [x, y] = toCanvasCoords(e);
      Engine.setCursor(x, y);
    });

    canvas.addEventListener('pointerleave', () => {
      Engine.mouse.active = false;
    });

    canvas.addEventListener('pointerdown', (e) => {
      Audio.unlock();
      if (Engine.mode !== 'playing') return;
      const [x, y] = toCanvasCoords(e);
      Engine.setCursor(x, y);
      if (e.button === 0 || e.pointerType !== 'mouse') {
        Engine.triggerPulse();
      }
    });

    window.addEventListener('keydown', (e) => {
      const inTextInput = e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') && e.target.type !== 'checkbox' && e.target.type !== 'range';
      if (inTextInput) {
        if (e.code === 'Escape') UI.closeModal();
        return;
      }

      if (e.code === 'Escape') {
        if (UI.activeModal) UI.closeModal();
        else if (Engine.mode === 'meta') Engine.openHomeScreen();
        else if (Engine.mode === 'playing') Engine.endRun('manual_retreat');
      } else if (e.code === 'Space') {
        if (!UI.activeModal) {
          e.preventDefault();
          Audio.unlock();
          if (Engine.mode === 'home') {
            // Brief 750ms grace delay after run end so frantic Boss-fight Space taps never skip the Home Receipt!
            if (performance.now() - (Engine.homeEnteredAt || 0) >= 750) {
              Audio.playUiClick('launch');
              Engine.startRun();
            }
          } else if (Engine.mode === 'meta') {
            Audio.playUiClick('launch');
            Engine.startRun();
          } else {
            Engine.triggerPulse();
          }
        }
      } else if (e.code === 'KeyE') {
        if (!UI.activeModal) {
          if (Engine.mode === 'playing') {
            e.preventDefault();
            Audio.unlock();
            UI.buyQuickUpgrade();
          } else if (Engine.mode === 'meta') {
            e.preventDefault();
            Audio.unlock();
            UI.buyPathTechByIndex(2);
          }
        }
      } else if (e.code === 'KeyQ') {
        if (!UI.activeModal) {
          if (Engine.mode === 'playing') {
            e.preventDefault();
            Audio.unlock();
            UI.buyWeaponEvolution();
          } else if (Engine.mode === 'meta') {
            e.preventDefault();
            Audio.unlock();
            UI.buyPathTechByIndex(0);
          }
        }
      } else if (e.code === 'KeyW') {
        if (!UI.activeModal && Engine.mode === 'meta') {
          e.preventDefault();
          Audio.unlock();
          UI.buyPathTechByIndex(1);
        }
      } else if (e.code === 'KeyR') {
        if (!UI.activeModal && Engine.mode === 'meta') {
          e.preventDefault();
          Audio.unlock();
          UI.buyPathTechByIndex(3);
        }
      } else if (e.code === 'Tab') {
        if (!UI.activeModal && Engine.mode === 'playing') {
          e.preventDefault();
          Audio.unlock();
          UI.toggleBuyMode();
        }
      } else if (e.code >= 'Digit1' && e.code <= 'Digit8') {
        if (!UI.activeModal) {
          const idx = Number(e.code.charAt(5)) - 1;
          if (Engine.mode === 'playing') {
            e.preventDefault();
            Audio.unlock();
            UI.buySkillByIndex(idx);
          } else if (Engine.mode === 'meta') {
            e.preventDefault();
            Audio.unlock();
            UI.buyMetaByIndex(idx);
          }
        }
      }
    });

    window.addEventListener('resize', syncPlayfieldSize);
    setInterval(() => State.save(), 5000);
    window.addEventListener('beforeunload', () => State.save());

    let lastTime = performance.now();
    let hudAcc = 0;

    function frame(now) {
      const dtRaw = (now - lastTime) / 1000;
      const dt = dtRaw > 0.05 ? 0.05 : dtRaw < 0 ? 0 : dtRaw;
      lastTime = now;

      const t0 = performance.now();
      Engine.update(dt);
      Renderer.render();
      if (Engine.mode === 'playing' && Renderer.recordFrameTime) {
        Renderer.recordFrameTime(performance.now() - t0);
      }

      if (Engine.mode === 'playing') {
        hudAcc += dt;
        if (hudAcc >= 0.095) {
          hudAcc = 0;
          UI.updateHUD();
        }
      }

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
