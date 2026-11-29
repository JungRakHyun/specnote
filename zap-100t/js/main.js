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

    function syncPlayfieldSize() {
      const sz = Renderer.resize();
      Engine.resize(sz.width, sz.height);
    }
    window.ZAP.syncPlayfieldSize = syncPlayfieldSize;

    Engine.onToast = (msg, kind) => UI.showToast(msg, kind);
    Engine.onModeChange = (mode, runSummary) => {
      UI.setMode(mode, runSummary);
      UI.updateHUD();
    };
    Engine.onVictory = () => {
      Audio.playBossKill();
      UI.openModal('victory');
    };

    function toCanvasCoords(e) {
      const rect = canvas.getBoundingClientRect();
      return [e.clientX - rect.left, e.clientY - rect.top];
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
            if (performance.now() - (Engine.homeEnteredAt || 0) >= 750) Engine.startRun();
          } else if (Engine.mode === 'meta') {
            Engine.startRun();
          } else {
            Engine.triggerPulse();
          }
        }
      } else if (e.code === 'KeyE') {
        if (!UI.activeModal && Engine.mode === 'playing') {
          e.preventDefault();
          Audio.unlock();
          UI.buyQuickUpgrade();
        }
      }
    });

    window.addEventListener('resize', syncPlayfieldSize);
    setInterval(() => State.save(), 5000);
    window.addEventListener('beforeunload', () => State.save());

    let lastTime = performance.now();
    let hudAcc = 0;

    function frame(now) {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      Engine.update(dt);
      Renderer.render();

      hudAcc += dt;
      if (hudAcc >= 0.08) {
        hudAcc = 0;
        UI.updateHUD();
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
