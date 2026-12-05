// ZAP 100T — Minimalist Paper & Ink Airborne Illustration Renderer
// Truly flying mosquitoes (curved buzz trails, 3/4 side-airborne silhouette, trailing legs, wing-blur fans, distant ground shadow, tumbling detached wings!)
window.ZAP = window.ZAP || {};

(function () {
  const ZONE_PAPER_LIGHT = [
    [246, 245, 240], // Z1 Warm Bedroom Cream
    [240, 245, 247], // Z2 Cool Han River Mist
    [241, 245, 238], // Z3 Misty Wetland Sage
    [247, 243, 232], // Z4 Humid Rainforest Parchment
    [238, 242, 249], // Z5 Stratosphere Cobalt Paper
    [248, 240, 237], // Z6 Solar Extinction Ivory
  ];
  const ZONE_PAPER_DARK = [
    [18, 19, 22],
    [15, 20, 25],
    [16, 21, 18],
    [23, 20, 16],
    [15, 18, 27],
    [25, 17, 18],
  ];
  const ZONE_CODES = [
    '01 // 자취방 여름밤',
    '02 // 한강 치맥 공원',
    '03 // 시골 논두렁 습지',
    '04 // 아마존 열대우림',
    '05 // 지구 성층권 그리드',
    '06 // 전 지구 멸종 프로토콜',
  ];
  const ZONE_CODES_EN = [
    '01 // MIDNIGHT STUDIO',
    '02 // HAN RIVER PARK',
    '03 // MISTY WETLANDS',
    '04 // AMAZON RAINFOREST',
    '05 // STRATOSPHERE GRID',
    '06 // PLANETARY PROTOCOL',
  ];

  // Pre-allocated constants (ZERO per-frame array allocations!)
  const DASH_EMPTY = [];
  const DASH_TRAIL = [3, 5];
  const DASH_BOMB_IN = [8, 5];
  const DASH_BOMB_OUT = [5, 7];
  const MOSQ_BANDS = [
    -4.8, -0.7, -5.6, 1.7,
    -8.2, 0.3, -9.0, 2.7,
    -11.6, 1.5, -12.3, 3.6,
    -14.6, 2.8, -15.1, 4.3,
  ];

  const Renderer = {
    canvas: null,
    ctx: null,
    dpr: 1,
    _dprCap: 1.5,
    _slowFrames: 0,
    _frameSamples: 0,
    _frameTimeSum: 0,
    _gridCanvas: null,
    _gridKey: '',
    _glowSprites: {},
    _palmCraterSprite: null,

    _getGlowSprite(key, stops) {
      let sp = this._glowSprites[key];
      if (sp) return sp;
      const sz = 128;
      const half = sz * 0.5;
      sp = document.createElement('canvas');
      sp.width = sz;
      sp.height = sz;
      const g = sp.getContext('2d');
      const grad = g.createRadialGradient(half, half, 2, half, half, half);
      for (let i = 0; i < stops.length; i++) {
        grad.addColorStop(stops[i][0], stops[i][1]);
      }
      g.fillStyle = grad;
      g.beginPath();
      g.arc(half, half, half - 0.5, 0, Math.PI * 2);
      g.fill();
      this._glowSprites[key] = sp;
      return sp;
    },

    _getPalmCraterSprite() {
      if (this._palmCraterSprite) return this._palmCraterSprite;
      const sz = 160;
      const half = sz * 0.5;
      const c = document.createElement('canvas');
      c.width = sz;
      c.height = sz;
      const g = c.getContext('2d');
      g.translate(half, half);
      g.save();
      g.scale(1.45, 1.45);
      this._drawAnatomicalHand(g, 'rgba(255, 202, 0, 0.34)', '#b45309', 1);
      g.restore();
      g.strokeStyle = '#b45309';
      g.lineWidth = 1.6;
      g.lineCap = 'round';
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        g.beginPath();
        g.moveTo(Math.cos(ang) * 32, Math.sin(ang) * 32);
        g.lineTo(Math.cos(ang) * (46 + (i % 2) * 12), Math.sin(ang) * (46 + (i % 2) * 12));
        g.stroke();
      }
      this._palmCraterSprite = c;
      return c;
    },

    recordFrameTime(ms) {
      if (this._dprCap <= 1.0) return;
      this._frameSamples++;
      this._frameTimeSum += ms;
      if (ms > 19) this._slowFrames++;
      if (this._frameSamples >= 60) {
        const avg = this._frameTimeSum / this._frameSamples;
        if (avg > 17 || this._slowFrames >= 24) {
          this._dprCap = 1.0;
          if (window.ZAP.syncPlayfieldSize) window.ZAP.syncPlayfieldSize();
        }
        this._frameSamples = 0;
        this._frameTimeSum = 0;
        this._slowFrames = 0;
      }
    },

    _zonePaperColor(stageId, crossfade, dark) {
      const tbl = dark ? ZONE_PAPER_DARK : ZONE_PAPER_LIGHT;
      const to = tbl[stageId] || tbl[0];
      if (!crossfade) return `rgb(${to[0]},${to[1]},${to[2]})`;
      const from = tbl[crossfade.fromId] || tbl[0];
      const p = Math.max(0, Math.min(1, crossfade.t / crossfade.dur));
      const r = Math.round(from[0] + (to[0] - from[0]) * p);
      const g = Math.round(from[1] + (to[1] - from[1]) * p);
      const b = Math.round(from[2] + (to[2] - from[2]) * p);
      return `rgb(${r},${g},${b})`;
    },

    init(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.resize();
    },

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, this._dprCap);
      const parent = this.canvas.parentElement;
      const rect = parent ? parent.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(320, Math.floor(rect.height));
      this.canvas.width = Math.floor(w * this.dpr);
      this.canvas.height = Math.floor(h * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      return { width: w, height: h };
    },

    _palette() {
      const dark = window.ZAP.State.data.settings.theme === 'dark';
      return dark
        ? {
            dark: true,
            paper: '#121316',
            ink: '#f3f2ec',
            inkSoft: 'rgba(243, 242, 236, 0.32)',
            inkFaint: 'rgba(243, 242, 236, 0.055)',
            airShadow: 'rgba(0, 0, 0, 0.25)',
            surface: '#1b1d22',
            shadow: 'rgba(0, 0, 0, 0.4)',
            wingFill: 'rgba(243, 242, 236, 0.24)',
            handFill: '#24262c',
            volt: '#ffe135',
            red: '#ff4d5a',
            cyan: '#38bdf8',
          }
        : {
            dark: false,
            paper: '#f6f5f0',
            ink: '#141414',
            inkSoft: 'rgba(20, 20, 20, 0.28)',
            inkFaint: 'rgba(20, 20, 20, 0.048)',
            airShadow: 'rgba(20, 20, 20, 0.06)',
            surface: '#ffffff',
            shadow: 'rgba(20, 20, 20, 0.14)',
            wingFill: 'rgba(255, 255, 255, 0.72)',
            handFill: '#ffffff',
            volt: '#ffca00',
            red: '#e5383b',
            cyan: '#0096c7',
          };
    },

    render() {
      const ctx = this.ctx;
      const eng = window.ZAP.Engine;
      const state = window.ZAP.State;
      const stage = state.getStage();
      const stats = state.getStats();
      const pal = this._palette();
      const w = eng.width;
      const h = eng.height;

      ctx.save();

      if (eng.shakeMag > 0.2) {
        ctx.translate((Math.random() - 0.5) * 2 * eng.shakeMag, (Math.random() - 0.5) * 2 * eng.shakeMag);
      }

      // 1. Clean Open-Air Paper Canvas (with ultra-subtle single-map Zone tint cross-fade!)
      ctx.fillStyle = this._zonePaperColor(stage.id, eng.bgCrossfade, pal.dark);
      ctx.fillRect(-24, -24, w + 48, h + 48);

      // 2. Pure Gallery-Grade Paper Drafting Grid (Zero crude map doodles!)
      this._drawPaperGrid(ctx, w, h, pal);
      if (eng.bgCrossfade) {
        const p = Math.max(0, Math.min(1, eng.bgCrossfade.t / eng.bgCrossfade.dur));
        // Crisp subtle editorial zone stamp fading gently in the background on zone breakthrough!
        const stampAlpha = Math.sin(p * Math.PI) * 0.14;
        if (stampAlpha > 0.01) {
          ctx.save();
          ctx.globalAlpha = stampAlpha;
          ctx.font = `900 ${Math.min(54, Math.floor(w * 0.055))}px "Noto Sans KR", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = pal.ink;
          ctx.fillText(eng.bgCrossfade.label, w / 2, h * 0.5);
          ctx.restore();
        }
      }

      // Quiet editorial architectural drafting stamp in open bottom-center paper margin
      if (eng.mode === 'playing') {
        ctx.save();
        ctx.font = '800 10.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = pal.inkFaint;
        ctx.globalAlpha = 1.9;
        const isEn = window.ZAP.I18N && window.ZAP.I18N.getLang() === 'en';
        const codeTbl = isEn ? ZONE_CODES_EN : ZONE_CODES;
        ctx.fillText(codeTbl[stage.id] || codeTbl[0], w * 0.5, h - 14);
        ctx.restore();
      }
      this._drawAirSpecs(ctx, eng.airSpecs, pal);
      if (eng.mode === 'playing' && eng.inkMarks && eng.inkMarks.length > 0) {
        for (let i = 0; i < eng.inkMarks.length; i++) {
          this._drawInkMark(ctx, eng.inkMarks[i], pal);
        }
      }

      // Home / Permanent Lab Screens: serene ambient flying mosquitoes only (clean editorial backdrop!)
      if (eng.mode !== 'playing') {
        for (let i = 0; i < eng.mosquitoes.length; i++) {
          this._drawFlyingMosquito(ctx, eng.mosquitoes[i], eng.time, pal);
        }
        ctx.restore();
        return;
      }

      // Bold Minimalist Editorial Poster Watermark during 220V OVERDRIVE!
      if (eng.feverActive) {
        ctx.save();
        ctx.font = `900 ${Math.min(110, Math.floor(w * 0.09))}px "JetBrains Mono", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = pal.dark ? 'rgba(255, 225, 53, 0.055)' : 'rgba(20, 20, 20, 0.045)';
        ctx.fillText('220V OVERDRIVE', w / 2, h / 2);
        ctx.restore();
      }

      // 3. UV Lamps, Coils, Turrets, Weapon Specials (Spray Clouds / Void Wells), & Non-Blocking Boss Drop-Zone Reticle!
      for (const lamp of eng.uvLamps) this._drawUVLamp(ctx, lamp, eng.time, pal);
      if (eng.sprayClouds) {
        for (const sc of eng.sprayClouds) this._drawSprayCloud(ctx, sc, eng.time, pal);
      }
      if (eng.voidWells) {
        for (const vw of eng.voidWells) this._drawVoidWell(ctx, vw, eng.time, pal);
      }
      for (const coil of eng.coils) this._drawCoil(ctx, coil, pal);
      for (const turret of eng.turrets) this._drawTurret(ctx, turret, pal);
      if (eng.breach) this._drawWindowBreach(ctx, eng.breach, eng.time, pal);
      if (eng.bossIncomingTimer > 0) {
        this._drawBossDropTelegraph(ctx, w * 0.5, Math.max(210, h * 0.28), eng.bossIncomingTimer / 0.45, eng.time, pal);
      }
      if (eng.afterimages && eng.afterimages.length > 0) {
        for (const ai of eng.afterimages) {
          const aa = Math.max(0, ai.life / ai.maxLife);
          ctx.save();
          ctx.translate(ai.x, ai.y);
          ctx.scale(ai.facingLeft ? -1 : 1, 1);
          ctx.globalAlpha = aa * 0.42;
          ctx.strokeStyle = ai.color;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.ellipse(0, 0, ai.radius * 0.9, ai.radius * 0.46, -0.2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(ai.radius * 0.5, 0); ctx.lineTo(-ai.radius * 1.1, -ai.radius * 0.5);
          ctx.moveTo(ai.radius * 0.5, 0); ctx.lineTo(-ai.radius * 0.9, ai.radius * 0.4);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 4. Orbital Plasma Beams, Sculpted Sky-Ion Strikes, & 4-Path Brainrot Ultimates!
      for (const b of eng.orbitalBeams) {
        ctx.save();
        const beamGrad = ctx.createLinearGradient(b.x - b.width, 0, b.x + b.width, 0);
        beamGrad.addColorStop(0, 'rgba(255, 202, 0, 0)');
        beamGrad.addColorStop(0.3, pal.dark ? 'rgba(255, 225, 53, 0.25)' : 'rgba(255, 202, 0, 0.34)');
        beamGrad.addColorStop(0.5, pal.surface);
        beamGrad.addColorStop(0.7, pal.dark ? 'rgba(255, 225, 53, 0.25)' : 'rgba(255, 202, 0, 0.34)');
        beamGrad.addColorStop(1, 'rgba(255, 202, 0, 0)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(b.x - b.width, 0, b.width * 2, h);
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(b.x - b.width * 0.22, 0); ctx.lineTo(b.x - b.width * 0.22, h);
        ctx.moveTo(b.x + b.width * 0.22, 0); ctx.lineTo(b.x + b.width * 0.22, h);
        ctx.stroke();
        ctx.restore();
      }
      if (eng.buddhaPalms && eng.buddhaPalms.length > 0) {
        for (const bp of eng.buddhaPalms) this._drawBuddhaPalm(ctx, bp, eng.time, pal);
      }
      if (eng.excaliburSlashes && eng.excaliburSlashes.length > 0) {
        for (const es of eng.excaliburSlashes) this._drawExcaliburSlash(ctx, es, eng.time, pal);
      }
      if (eng.orbitalSwatters && eng.orbitalSwatters.length > 0) {
        for (const os of eng.orbitalSwatters) this._drawOrbitalSwatter(ctx, os, eng.time, pal);
      }
      for (const sb of eng.ionSkyBeams) {
        const a = Math.max(0, sb.life / sb.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        // Soft tapered sky corona
        const bw = 16 * a;
        const g = ctx.createLinearGradient(sb.x - bw, 0, sb.x + bw, 0);
        g.addColorStop(0, 'rgba(255, 202, 0, 0)');
        g.addColorStop(0.5, 'rgba(255, 202, 0, 0.42)');
        g.addColorStop(1, 'rgba(255, 202, 0, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(sb.x - bw, 0, bw * 2, sb.y);
        // Razor ink-cased central ion lance
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 4.8 * a;
        ctx.beginPath();
        ctx.moveTo(sb.x, 0); ctx.lineTo(sb.x, sb.y);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.8 * a;
        ctx.stroke();
        // Ground-contact splash ring & cross flare!
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(sb.x, sb.y, (1 - a) * 24 + 6, (1 - a) * 8 + 2.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 5. Tumbling 3D-Flipping Veined Wings & Sculpted S-Curve Rising Ink Smoke Wisps
      for (const fd of eng.fallingDebris) {
        this._drawFallingDebris(ctx, fd, pal);
      }
      for (const sw of eng.smokeWisps) {
        this._drawSmokeWisp(ctx, sw, pal);
      }

      // 6. Double-Edge Kinetic Shock-Rings (Leading ink edge + accent echo + tapered burst rays!)
      for (const r of eng.rings) {
        const alpha = Math.max(0, r.life / r.maxLife);
        const col = r.color === '#141414' ? pal.ink : r.color;
        ctx.save();
        ctx.globalAlpha = alpha;
        // Leading crisp outer arc
        ctx.strokeStyle = col;
        ctx.lineWidth = r.width * alpha + 0.8;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.stroke();

        // Trailing subtle inner echo ring
        if (r.r > 18) {
          ctx.globalAlpha = alpha * 0.42;
          ctx.strokeStyle = pal.ink;
          ctx.lineWidth = Math.max(0.8, r.width * alpha * 0.45);
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.r * 0.84, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Tapered manga kinetic spikes (only for spiky impact/blast pulses!)
        if (r.isSpiky && r.r > 12) {
          ctx.globalAlpha = alpha * 0.85;
          ctx.fillStyle = col;
          const rays = 12;
          for (let i = 0; i < rays; i++) {
            const a = (i / rays) * Math.PI * 2 + (i % 2) * 0.08;
            const r1 = r.r * 0.86;
            const r2 = r.r * (i % 2 === 0 ? 1.18 : 1.04);
            const spread = 0.045 * alpha;
            ctx.beginPath();
            ctx.moveTo(r.x + Math.cos(a - spread) * r1, r.y + Math.sin(a - spread) * r1);
            ctx.lineTo(r.x + Math.cos(a) * r2, r.y + Math.sin(a) * r2);
            ctx.lineTo(r.x + Math.cos(a + spread) * r1, r.y + Math.sin(a + spread) * r1);
            ctx.closePath();
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // 7. Static Volt Diamonds with Sleek Tapered Vacuum Comet-Tails!
      for (const o of eng.orbs) {
        if (o.trail && o.trail.length > 1) {
          ctx.save();
          ctx.lineCap = 'round';
          for (let i = 1; i < o.trail.length; i++) {
            const frac = i / o.trail.length;
            ctx.strokeStyle = o.color;
            ctx.globalAlpha = frac * 0.55;
            ctx.lineWidth = frac * o.r * 1.15;
            ctx.beginPath();
            ctx.moveTo(o.trail[i - 1].x, o.trail[i - 1].y);
            ctx.lineTo(o.trail[i].x, o.trail[i].y);
            ctx.stroke();
          }
          ctx.restore();
        }
        ctx.save();
        ctx.translate(o.x, o.y);
        ctx.fillStyle = o.color;
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -o.r * 1.35);
        ctx.lineTo(o.r * 1.05, 0);
        ctx.lineTo(0, o.r * 1.35);
        ctx.lineTo(-o.r * 1.05, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // 8. Homing Missiles & Drifting 220V Overcharge Capacitors!
      for (const ms of eng.missiles) {
        this._drawMissile(ctx, ms, pal);
      }
      for (const cap of eng.capacitors) {
        this._drawCapacitor(ctx, cap, eng.time, pal);
      }

      // 9. Truly Airborne Flying Mosquitoes (Smart LOD for locked 60fps!) — Boss renders cleanly on top!
      const mCount = eng.mosquitoes.length;
      const fastSwarm = mCount > 28;
      const fastNormal = mCount > 52;
      const skipNormalDetails = mCount > 36;
      for (let i = 0; i < mCount; i++) {
        const m = eng.mosquitoes[i];
        if (m.type === 'boss') continue;
        if ((fastSwarm && m.type === 'swarm') || (fastNormal && m.type === 'normal')) this._drawFastSwarmMosquito(ctx, m, pal);
        else this._drawFlyingMosquito(ctx, m, eng.time, pal, skipNormalDetails);
      }
      if (eng.boss && !eng.boss.dead) {
        this._drawBoss(ctx, eng.boss, eng.time, pal);
      }

      // 10. Autonomous Mini Zapper Drones (Contract C-05)
      for (const dr of eng.drones) {
        this._drawDrone(ctx, dr, eng.time, pal);
      }

      // 11. Velocity-Stretched Shard Sparks, Watercolor Mist & Manga Impact Star-Flashes!
      for (const p of eng.particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        if (p.kind === 'mist') {
          ctx.globalAlpha = alpha * 0.34;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * (1.6 - alpha * 0.5), 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'shard') {
          // Razor-sharp velocity-stretched directional needle streak!
          const ang = Math.atan2(p.vy, p.vx);
          const spd = Math.hypot(p.vx, p.vy);
          const len = Math.max(4, (p.len || 10) * alpha * Math.min(1.6, spd / 120 + 0.5));
          const w2 = Math.max(0.8, p.r * 0.55 * alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate(ang);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color === '#141414' ? pal.ink : p.color;
          ctx.beginPath();
          ctx.moveTo(len, 0);
          ctx.lineTo(0, -w2);
          ctx.lineTo(-len * 0.65, 0);
          ctx.lineTo(0, w2);
          ctx.closePath();
          ctx.fill();
          if (p.color === '#ffca00' || p.color === '#f59e0b') {
            ctx.strokeStyle = '#141414';
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        } else {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color === '#141414' ? pal.ink : p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * (alpha + 0.25), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Crisp 2-frame Manga Impact Star-Flashes!
      for (const fl of eng.flashes) {
        this._drawImpactFlash(ctx, fl, pal);
      }

      // 12. AAA Fractal Branching Tapered Lightning Bolts & Wire-Mesh Fry Sparks!
      for (const b of eng.bolts) {
        this._drawFractalBolt(ctx, b, pal);
      }
      for (const sp of eng.meshSparks) {
        const a = Math.max(0, sp.life / sp.maxLife);
        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.globalAlpha = a;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 1.4;
        // Sharp 4-point electric needle flare
        ctx.beginPath();
        const L = 13 * a + 4;
        const W = 2.4 * a + 0.8;
        ctx.moveTo(0, -L); ctx.lineTo(W, -W); ctx.lineTo(L, 0); ctx.lineTo(W, W);
        ctx.lineTo(0, L); ctx.lineTo(-W, W); ctx.lineTo(-L, 0); ctx.lineTo(-W, -W);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // 13. Orbiting Tesla Satellites
      const effR = stats.zapRadius * (eng.feverActive ? 1.4 : 1);
      if (stats.orbitTeslaCount > 0 && eng.mouse.active) {
        const orbitR = effR + 46;
        for (let i = 0; i < stats.orbitTeslaCount; i++) {
          const ang = eng.orbitAngle + (i / stats.orbitTeslaCount) * Math.PI * 2;
          const ox = eng.mouse.x + Math.cos(ang) * orbitR;
          const oy = eng.mouse.y + Math.sin(ang) * orbitR;
          ctx.save();
          ctx.fillStyle = pal.volt;
          ctx.strokeStyle = pal.ink;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ox, oy, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      // 14. Sculpted Curved Wind-Vortex Arcs + 10-Tier Cursor Weapon!
      if (eng.mouse.active) {
        if (stats.vortexLevel > 0 && eng.mouse.speed > 14) {
          ctx.save();
          ctx.translate(eng.mouse.x, eng.mouse.y);
          ctx.rotate(eng.time * 5.2);
          const vr = stats.vortexRadius * 0.72;
          ctx.strokeStyle = pal.inkSoft;
          ctx.lineCap = 'round';
          for (let i = 0; i < 3; i++) {
            ctx.rotate((Math.PI * 2) / 3);
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(0, 0, vr, 0, 0.75);
            ctx.stroke();
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.arc(0, 0, vr * 0.85, 0.3, 1.0);
            ctx.stroke();
          }
          ctx.restore();
        }
        this._drawCursorTrail(ctx, eng.mouse.trail, pal);
        this._drawWeaponCursor(ctx, eng.mouse.x, eng.mouse.y, effR, stats.weapon, eng, pal);
      }

      // 15. Elastic Pop-In Comic Typography (Cached font parsing!)
      if (eng.texts.length > 0) {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.lineJoin = 'round';
        let lastFont = '';
        for (let i = 0; i < eng.texts.length; i++) {
          const t = eng.texts[i];
          const alpha = Math.max(0, t.life / t.maxLife);
          const age = t.age || 0;
          let popScale = 1;
          if (age < 0.05) popScale = 0.5 + (age / 0.05) * 0.74;
          else if (age < 0.11) popScale = 1.24 - ((age - 0.05) / 0.06) * 0.24;

          ctx.save();
          ctx.translate(t.x, t.y);
          if (t.rot) ctx.rotate(t.rot);
          ctx.scale(popScale, popScale);
          ctx.globalAlpha = Math.min(1, alpha * 1.45);
          const fontStr = t.isComic
            ? `400 ${Math.round(t.size * 1.1)}px "Do Hyeon", "Noto Sans KR", sans-serif`
            : `800 ${t.size}px "JetBrains Mono", "Noto Sans KR", sans-serif`;
          if (fontStr !== lastFont) {
            ctx.font = fontStr;
            lastFont = fontStr;
          }
          const isBrightText = t.color === '#ffca00' || t.color === '#ffe135' || t.color === '#d97706';
          ctx.lineWidth = t.isComic ? 4.2 : 2.8;
          ctx.strokeStyle = isBrightText ? '#141414' : pal.surface;
          ctx.strokeText(t.text, 0, 0);
          ctx.fillStyle = t.color === '#141414' ? pal.ink : t.color;
          ctx.fillText(t.text, 0, 0);
          ctx.restore();
        }
        ctx.restore();
      }

      // 16. Subtle Outer-Corner Manga Kinetic Speed-Lines during OVERDRIVE or 100+ COMBO!
      if (eng.feverActive || eng.combo >= 100) {
        ctx.save();
        const cx = w * 0.5;
        const cy = h * 0.5;
        const diag = Math.hypot(cx, cy);
        const lineCount = eng.feverActive ? 22 : 14;
        ctx.strokeStyle = eng.feverActive ? pal.volt : pal.ink;
        ctx.globalAlpha = eng.feverActive ? (pal.dark ? 0.22 : 0.26) : (pal.dark ? 0.10 : 0.08);
        ctx.lineCap = 'round';
        for (let i = 0; i < lineCount; i++) {
          const a = (i / lineCount) * Math.PI * 2 + Math.floor(eng.time * 16) * 0.17;
          const rIn = diag * (0.84 + ((i * 7) % 5) * 0.025);
          const rOut = diag * 1.06;
          ctx.lineWidth = i % 3 === 0 ? 2.4 : 1.3;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
          ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 17. Crisp Brief Impact Screen Flash
      if (eng.screenFlash > 0.01) {
        ctx.fillStyle = pal.volt;
        ctx.globalAlpha = eng.screenFlash * 0.35;
        ctx.fillRect(-20, -20, w + 40, h + 40);
      }

      ctx.restore();
    },

    _tracePolyline(ctx, pts) {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    },

    _drawPaperGrid(ctx, w, h, pal) {
      const key = `${w}x${h}|${pal.dark ? 1 : 0}`;
      if (!this._gridCanvas || this._gridKey !== key) {
        this._gridKey = key;
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const g = c.getContext('2d');
        const step = 44;
        const dotCol = pal.dark ? 'rgba(243, 242, 236, 0.075)' : 'rgba(20, 20, 20, 0.068)';
        const crossCol = pal.dark ? 'rgba(243, 242, 236, 0.11)' : 'rgba(20, 20, 20, 0.10)';
        g.fillStyle = dotCol;
        g.strokeStyle = crossCol;
        g.lineWidth = 1;
        let ix = 0;
        for (let x = step * 0.5; x < w; x += step, ix++) {
          let iy = 0;
          for (let y = step * 0.5; y < h; y += step, iy++) {
            if (ix % 4 === 1 && iy % 4 === 1) {
              g.beginPath();
              g.moveTo(x - 3.5, y); g.lineTo(x + 3.5, y);
              g.moveTo(x, y - 3.5); g.lineTo(x, y + 3.5);
              g.stroke();
            } else {
              g.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
            }
          }
        }
        // Ultra-subtle tactile paper edge vignette for gallery depth
        const vg = g.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.36, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
        vg.addColorStop(0, 'rgba(0,0,0,0)');
        vg.addColorStop(1, pal.dark ? 'rgba(0, 0, 0, 0.24)' : 'rgba(20, 20, 20, 0.035)');
        g.fillStyle = vg;
        g.fillRect(0, 0, w, h);

        this._gridCanvas = c;
      }
      ctx.drawImage(this._gridCanvas, 0, 0);
    },

    _drawAirSpecs(ctx, specs, pal) {
      ctx.save();
      ctx.fillStyle = pal.inkFaint;
      for (const sp of specs) {
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    // Tactile Fading Paper Ink Splats & Electric Scorch Marks (Paper & Ink tactile juice!)
    _drawInkMark(ctx, mk, pal) {
      const a = Math.max(0, Math.min(1, mk.life / mk.maxLife));
      const fade = a < 0.35 ? a / 0.35 : 1;
      ctx.save();
      ctx.translate(mk.x, mk.y);
      ctx.rotate(mk.rot);
      if (mk.kind === 'palm_crater') {
        // Cached Offscreen Buddha Palm Handprint Crater (1 single drawImage — 20x faster!)
        ctx.globalAlpha = fade * (pal.dark ? 0.38 : 0.28);
        const sp = this._getPalmCraterSprite();
        const sz = 160 * mk.scale;
        ctx.drawImage(sp, -sz * 0.5, -sz * 0.5, sz, sz);
      } else if (mk.kind === 'boss_crater') {
        ctx.globalAlpha = fade * (pal.dark ? 0.34 : 0.24);
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, 26 * mk.scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = pal.ink;
        ctx.beginPath();
        ctx.arc(0, 0, 12 * mk.scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineCap = 'round';
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * 14 * mk.scale, Math.sin(ang) * 14 * mk.scale);
          ctx.lineTo(Math.cos(ang) * 34 * mk.scale, Math.sin(ang) * 34 * mk.scale);
          ctx.stroke();
        }
        for (const d of mk.drops) {
          ctx.fillStyle = pal.red;
          ctx.beginPath();
          ctx.arc(d.dx, d.dy, d.r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (mk.kind === 'scorch') {
        ctx.globalAlpha = fade * (pal.dark ? 0.26 : 0.16);
        ctx.fillStyle = pal.ink;
        ctx.beginPath();
        ctx.arc(0, 0, 5.2 * mk.scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 1.2;
        ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          const ang = (i / 4) * Math.PI * 2 + 0.3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * 4 * mk.scale, Math.sin(ang) * 4 * mk.scale);
          ctx.lineTo(Math.cos(ang) * 10.5 * mk.scale, Math.sin(ang) * 10.5 * mk.scale);
          ctx.stroke();
        }
        for (const d of mk.drops) {
          ctx.beginPath();
          ctx.arc(d.dx, d.dy, d.r * 0.75, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Minimalist crimson + ink slap micro-splat on drafting paper
        ctx.globalAlpha = fade * (pal.dark ? 0.34 : 0.22);
        ctx.fillStyle = pal.red;
        ctx.beginPath();
        ctx.ellipse(0, 0, 4.4 * mk.scale, 3.1 * mk.scale, 0.3, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < mk.drops.length; i++) {
          const d = mk.drops[i];
          ctx.fillStyle = i % 2 === 0 ? pal.red : pal.ink;
          ctx.beginPath();
          ctx.arc(d.dx, d.dy, d.r * 0.85, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    },

    // Spray Path Clouds: Toxic Mist (T1-T2), Flamethrower Efkilla Fire Cloud (T3), Atmospheric Sterilizer Vortex (T4-T5)!
    _drawSprayCloud(ctx, sc, time, pal) {
      const a = Math.max(0, Math.min(1, sc.life / sc.maxLife));
      const fade = a < 0.35 ? a / 0.35 : 1;
      const variant = sc.variant || 'mist';
      ctx.save();
      ctx.translate(sc.x, sc.y);
      ctx.globalAlpha = fade * (pal.dark ? 0.40 : 0.46);
      const sp = variant === 'flame'
        ? this._getGlowSprite('spray_flame', [[0, 'rgba(255, 202, 0, 0.44)'], [0.55, 'rgba(234, 88, 12, 0.28)'], [1, 'rgba(229, 56, 59, 0)']])
        : variant === 'sterilize'
          ? this._getGlowSprite('spray_ster', [[0, 'rgba(255, 202, 0, 0.26)'], [0.48, 'rgba(16, 185, 129, 0.28)'], [0.82, 'rgba(0, 150, 199, 0.16)'], [1, 'rgba(16, 185, 129, 0)']])
          : this._getGlowSprite('spray_mist', [[0, 'rgba(0, 150, 199, 0.34)'], [0.65, 'rgba(56, 189, 248, 0.16)'], [1, 'rgba(56, 189, 248, 0)']]);
      ctx.drawImage(sp, -sc.r, -sc.r, sc.r * 2, sc.r * 2);

      if (variant === 'flame') {
        // Flickering comic flame puffs & embers
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2 + time * 1.4;
          const dist = sc.r * (0.28 + (i % 3) * 0.2);
          const fx = Math.cos(ang) * dist;
          const fy = Math.sin(ang) * dist - Math.abs(Math.sin(time * 9 + i)) * 6;
          const pr = 11 + Math.sin(time * 12 + i * 1.3) * 3.5;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(234, 88, 12, 0.36)' : 'rgba(255, 202, 0, 0.36)';
          ctx.strokeStyle = '#c2410c';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(fx, fy - pr * 1.35);
          ctx.quadraticCurveTo(fx + pr, fy + pr * 0.2, fx, fy + pr * 0.85);
          ctx.quadraticCurveTo(fx - pr, fy + pr * 0.2, fx, fy - pr * 1.35);
          ctx.fill();
          ctx.stroke();
        }
      } else if (variant === 'sterilize') {
        // Swirling orbital atmospheric sterilizer vortex rings!
        ctx.save();
        ctx.rotate(time * 1.15);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2.0;
        ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath();
          ctx.arc(0, 0, sc.r * 0.82, 0.15, 1.15);
          ctx.stroke();
        }
        ctx.strokeStyle = '#ffca00';
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 4; i++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath();
          ctx.arc(0, 0, sc.r * 0.5, 0.4, 1.3);
          ctx.stroke();
        }
        ctx.restore();
      } else {
        ctx.strokeStyle = pal.cyan;
        ctx.lineWidth = 1.35;
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2 + time * 0.65;
          const dist = sc.r * (0.36 + (i % 2) * 0.24);
          const pr = 9 + Math.sin(time * 4 + i * 1.4) * 3;
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * dist, Math.sin(ang) * dist, pr, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    },

    // Palm Path T4 금강 여래신장 & T5 우주 대여래신장: Colossal Golden Buddha Palm Slam!
    _drawBuddhaPalm(ctx, bp, time, pal) {
      const p = 1 - Math.max(0, Math.min(1, bp.life / bp.maxLife));
      const slamP = Math.min(1, p / 0.16);
      const fade = p > 0.55 ? Math.max(0, 1 - (p - 0.55) / 0.45) : 1;
      const isCosmic = !!bp.cosmic;

      ctx.save();
      ctx.translate(bp.x, bp.y);

      // Vertical heavenly light beam descending from the sky during slam impact
      if (p < 0.45) {
        const beamA = (1 - p / 0.45) * 0.42;
        const bw = bp.r * (isCosmic ? 0.72 : 0.55);
        const bg = ctx.createLinearGradient(-bw, 0, bw, 0);
        bg.addColorStop(0, 'rgba(255, 202, 0, 0)');
        bg.addColorStop(0.5, isCosmic ? `rgba(255, 202, 0, ${beamA})` : `rgba(245, 158, 11, ${beamA})`);
        bg.addColorStop(1, 'rgba(255, 202, 0, 0)');
        ctx.fillStyle = bg;
        ctx.fillRect(-bw, -bp.y - 40, bw * 2, bp.y + 40);
      }

      // Rotating Sacred Golden Mandala Halo Ring
      ctx.save();
      ctx.globalAlpha = fade * 0.85;
      ctx.rotate(time * (isCosmic ? 1.8 : 1.1));
      const haloR = bp.r * (0.48 + slamP * 0.42);
      ctx.strokeStyle = isCosmic ? '#ffca00' : '#f59e0b';
      ctx.lineWidth = isCosmic ? 3.8 : 2.8;
      ctx.beginPath();
      ctx.arc(0, 0, haloR, 0, Math.PI * 2);
      ctx.stroke();

      // Lotus petals / cosmic solar rays around halo
      const rays = isCosmic ? 16 : 12;
      ctx.fillStyle = isCosmic ? 'rgba(255, 202, 0, 0.25)' : 'rgba(245, 158, 11, 0.20)';
      ctx.strokeStyle = '#141414';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < rays; i++) {
        const a = (i / rays) * Math.PI * 2;
        const tip = haloR + (isCosmic ? 22 : 14);
        ctx.beginPath();
        ctx.moveTo(Math.cos(a - 0.08) * haloR, Math.sin(a - 0.08) * haloR);
        ctx.lineTo(Math.cos(a) * tip, Math.sin(a) * tip);
        ctx.lineTo(Math.cos(a + 0.08) * haloR, Math.sin(a + 0.08) * haloR);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // Colossal Descending Golden Hand Silhouette!
      const dropY = (1 - slamP) * -170;
      const palmScale = (isCosmic ? 3.45 : 2.65) * (1.75 - slamP * 0.75);
      ctx.save();
      ctx.translate(0, dropY);
      ctx.scale(palmScale, palmScale);
      ctx.globalAlpha = fade * (0.55 + slamP * 0.42);
      // Warm golden outer glow
      this._drawAnatomicalHand(ctx, isCosmic ? '#ffca00' : '#fbbf24', '#141414', 1);
      // Inner sacred wheel crest on palm center
      ctx.strokeStyle = isCosmic ? '#e5383b' : '#b45309';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(-1, 6, 6.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = isCosmic ? '#141414' : '#ffffff';
      ctx.beginPath();
      ctx.arc(-1, 6, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore();
    },

    // Swatter Path T4 엑스칼리버 대파리채: Sweeping Emerald-Gold Excalibur Sword Wave!
    _drawExcaliburSlash(ctx, es, time, pal) {
      const a = Math.max(0, Math.min(1, es.life / es.maxLife));
      const p = 1 - a;
      const dist = p * es.len * 0.85;

      ctx.save();
      ctx.translate(es.x, es.y);
      ctx.rotate(es.ang);
      ctx.globalAlpha = Math.min(1, a * 1.45);

      // Sweeping golden-emerald crescent blade wave
      ctx.save();
      ctx.translate(dist, 0);
      const bladeH = 74 + p * 36;
      const bladeW = 36 + a * 18;
      ctx.fillStyle = '#ffca00';
      ctx.strokeStyle = '#141414';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(bladeW, 0);
      ctx.quadraticCurveTo(bladeW * 0.15, -bladeH * 0.72, -bladeW * 0.85, -bladeH);
      ctx.quadraticCurveTo(-bladeW * 0.1, -bladeH * 0.28, -bladeW * 0.15, 0);
      ctx.quadraticCurveTo(-bladeW * 0.1, bladeH * 0.28, -bladeW * 0.85, bladeH);
      ctx.quadraticCurveTo(bladeW * 0.15, bladeH * 0.72, bladeW, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner blazing emerald energy ridge
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.moveTo(bladeW * 0.72, 0);
      ctx.quadraticCurveTo(0, -bladeH * 0.45, -bladeW * 0.45, -bladeH * 0.62);
      ctx.quadraticCurveTo(-bladeW * 0.02, 0, -bladeW * 0.45, bladeH * 0.62);
      ctx.quadraticCurveTo(0, bladeH * 0.45, bladeW * 0.72, 0);
      ctx.closePath();
      ctx.fill();

      // Crisp manga speed-lines trailing behind the slash!
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.6;
      for (let i = -2; i <= 2; i++) {
        const sy = i * 24;
        ctx.beginPath();
        ctx.moveTo(-bladeW * 0.4, sy);
        ctx.lineTo(-bladeW * 2.1 - Math.abs(i) * 8, sy);
        ctx.stroke();
      }
      ctx.restore();

      ctx.restore();
    },

    // Swatter Path T5 궤도 파리채 군단: Giant Orbital Fly Swatters Slamming From the Sky!
    _drawOrbitalSwatter(ctx, os, time, pal) {
      ctx.save();
      ctx.translate(os.x, os.y);

      if (os.delay > 0) {
        // Pre-drop orbital lock reticle pulsing on paper
        const pulse = 1 + Math.sin(time * 24) * 0.12;
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2.0;
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(0, 0, 32 * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-40, 0); ctx.lineTo(40, 0);
        ctx.moveTo(0, -40); ctx.lineTo(0, 40);
        ctx.stroke();
        ctx.restore();
        return;
      }

      const fade = os.hit ? Math.max(0, Math.min(1, os.life / 0.45)) : 1;
      const fall = os.fall;

      // Ground impact shadow expanding as giant swatter falls
      ctx.fillStyle = pal.shadow;
      ctx.globalAlpha = fade * (0.45 - fall * 0.3);
      ctx.beginPath();
      ctx.ellipse(0, 6, 56 * (1 - fall * 0.45), 24 * (1 - fall * 0.45), 0, 0, Math.PI * 2);
      ctx.fill();

      // Giant plummeting golden-emerald orbital fly swatter!
      const dropY = -fall * 480;
      ctx.save();
      ctx.translate(0, dropY);
      ctx.globalAlpha = fade;
      const sc = os.hit ? 1.85 + Math.sin(fade * Math.PI) * 0.18 : 1.95;
      ctx.scale(sc, sc * (os.hit ? 0.78 : 1.05));

      // Vertical sky entry speed-lines while falling
      if (fall > 0.05) {
        ctx.strokeStyle = '#ffca00';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-22, -32); ctx.lineTo(-22, -92);
        ctx.moveTo(0, -36); ctx.lineTo(0, -110);
        ctx.moveTo(22, -32); ctx.lineTo(22, -92);
        ctx.stroke();
      }

      // Golden metallic handle
      ctx.fillStyle = '#ffca00';
      ctx.strokeStyle = '#141414';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.roundRect(-3.5, 16, 7, 32, 3);
      ctx.fill();
      ctx.stroke();

      // Emerald-Gold colossal swatter head
      ctx.fillStyle = '#10b981';
      ctx.strokeStyle = '#141414';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-25, -28, 50, 44, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = pal.paper;
      ctx.beginPath();
      ctx.roundRect(-19, -22, 38, 32, 4);
      ctx.fill();
      ctx.stroke();

      // Grid mesh + golden star crest
      ctx.strokeStyle = '#141414';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      for (let gx = -12; gx <= 12; gx += 6) { ctx.moveTo(gx, -22); ctx.lineTo(gx, 10); }
      for (let gy = -16; gy <= 4; gy += 6) { ctx.moveTo(-19, gy); ctx.lineTo(19, gy); }
      ctx.stroke();
      ctx.restore();

      ctx.restore();
    },

    // T9 Void Hole: Ink-Black Gravitational Singularity & Rotating Event Horizon
    _drawVoidWell(ctx, vw, time, pal) {
      const a = Math.max(0, Math.min(1, vw.life / vw.maxLife));
      ctx.save();
      ctx.translate(vw.x, vw.y);
      ctx.globalAlpha = Math.min(1, a * 1.5);
      // Swirling pull rings
      ctx.save();
      ctx.rotate(-time * 4.5);
      ctx.strokeStyle = '#7c3aed';
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.arc(0, 0, vw.r * (0.3 + a * 0.45), 0, 1.05);
        ctx.stroke();
      }
      ctx.restore();

      // Core singularity orb
      const coreR = 14 + (1 - a) * 14;
      ctx.fillStyle = '#141414';
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    },

    // 3D-Flipping Veined Detached Wing & Sharp Charred Debris
    _drawFallingDebris(ctx, fd, pal) {
      const alpha = Math.max(0, fd.life / fd.maxLife);
      ctx.save();
      ctx.translate(fd.x, fd.y);
      ctx.rotate(fd.rot);
      ctx.globalAlpha = alpha * 0.82;
      if (fd.kind === 'wing') {
        // 3D flutter foreshortening!
        const flipY = 0.25 + Math.abs(Math.cos(fd.rot * 1.8)) * 0.75;
        ctx.scale(fd.scale, fd.scale * flipY);
        ctx.fillStyle = pal.wingFill;
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.moveTo(-7, 0);
        ctx.quadraticCurveTo(0, -3.2, 7.5, -0.5);
        ctx.quadraticCurveTo(0, 2.2, -7, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = pal.inkSoft;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(-6, 0); ctx.lineTo(6.5, -0.4);
        ctx.stroke();
      } else if (fd.kind === 'drop') {
        ctx.scale(fd.scale, fd.scale);
        ctx.fillStyle = pal.red;
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(0, -3.8);
        ctx.quadraticCurveTo(2.8, 0, 0, 3.2);
        ctx.quadraticCurveTo(-2.8, 0, 0, -3.8);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.scale(fd.scale, fd.scale);
        ctx.fillStyle = pal.ink;
        ctx.beginPath();
        ctx.moveTo(-3, -1); ctx.lineTo(2, -2.5); ctx.lineTo(3, 1.5); ctx.lineTo(-1.5, 2.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    },

    // Sculpted S-Curve Rising Ink Smoke Ribbon!
    _drawSmokeWisp(ctx, sw, pal) {
      const alpha = Math.max(0, sw.life / sw.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.45;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = Math.max(0.8, 2.0 * alpha);
      ctx.lineCap = 'round';
      const w1 = Math.sin(sw.phase) * sw.amp;
      const w2 = Math.cos(sw.phase * 1.15) * sw.amp;
      ctx.beginPath();
      ctx.moveTo(sw.x, sw.y);
      ctx.bezierCurveTo(
        sw.x + w1, sw.y - sw.len * 0.35,
        sw.x - w2, sw.y - sw.len * 0.72,
        sw.x + w1 * 0.4, sw.y - sw.len
      );
      ctx.stroke();
      ctx.restore();
    },

    // Crisp 2-Frame Manga Asymmetric Impact Star-Flash!
    _drawImpactFlash(ctx, fl, pal) {
      const a = Math.max(0, fl.life / fl.maxLife);
      const sc = 0.7 + (1 - a) * 0.55;
      ctx.save();
      ctx.translate(fl.x, fl.y);
      ctx.rotate(fl.rot);
      ctx.scale(sc, sc);
      ctx.globalAlpha = a;

      if (fl.kind === 'puff') {
        ctx.strokeStyle = pal.cyan;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, fl.size * 0.7, 0, Math.PI * 2);
        ctx.stroke();
      } else if (fl.kind === 'cross') {
        // Blinding 4-point electric needle cross + crisp ink border!
        const L = fl.size * 1.15;
        const W = fl.size * 0.22;
        ctx.fillStyle = fl.color;
        ctx.strokeStyle = '#141414';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -L); ctx.lineTo(W, -W); ctx.lineTo(L, 0); ctx.lineTo(W, W);
        ctx.lineTo(0, L); ctx.lineTo(-W, W); ctx.lineTo(-L, 0); ctx.lineTo(-W, -W);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, W * 0.9, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Asymmetric spiky manga slap/kill impact star!
        ctx.fillStyle = fl.color;
        ctx.strokeStyle = '#141414';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        const spikes = 7;
        for (let i = 0; i < spikes * 2; i++) {
          const ang = (i / (spikes * 2)) * Math.PI * 2;
          const r = i % 2 === 0 ? fl.size * (0.85 + (i % 4 === 0 ? 0.35 : 0)) : fl.size * 0.32;
          if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
          else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    },

    // Ultra-Fast Single-Path Fractal Branching Lightning Renderer (7x fewer draw calls!)
    _drawFractalBolt(ctx, b, pal) {
      const alpha = Math.max(0, b.life / b.maxLife);
      const pts = b.pts;
      if (!pts || pts.length < 2) return;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Trace main polyline ONCE, then layer halo + ink contour + vivid color + white core!
      this._tracePolyline(ctx, pts);

      ctx.globalAlpha = alpha * 0.28;
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.width * 3.6;
      ctx.stroke();

      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#141414';
      ctx.lineWidth = Math.max(1.8, b.width * 1.9);
      ctx.stroke();

      ctx.strokeStyle = b.color;
      ctx.lineWidth = Math.max(1.1, b.width * 1.15);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(0.6, b.width * 0.45);
      ctx.stroke();

      // Organic micro-branch forks
      if (b.forks && b.forks.length > 0 && alpha > 0.28) {
        ctx.globalAlpha = alpha * 0.85;
        for (let i = 0; i < b.forks.length; i++) {
          this._tracePolyline(ctx, b.forks[i]);
          ctx.strokeStyle = '#141414';
          ctx.lineWidth = Math.max(1.3, b.width * 1.0);
          ctx.stroke();
          ctx.strokeStyle = b.color;
          ctx.lineWidth = Math.max(0.75, b.width * 0.58);
          ctx.stroke();
        }
      }

      // Crisp 4-point impact spark glint at contact endpoint
      if (b.endX !== undefined && alpha > 0.35) {
        ctx.translate(b.endX, b.endY);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#141414';
        ctx.lineWidth = 1.1;
        const s = (b.width * 2.2 + 2.5) * alpha;
        ctx.beginPath();
        ctx.moveTo(0, -s); ctx.lineTo(s * 0.25, -s * 0.25); ctx.lineTo(s, 0); ctx.lineTo(s * 0.25, s * 0.25);
        ctx.lineTo(0, s); ctx.lineTo(-s * 0.25, s * 0.25); ctx.lineTo(-s, 0); ctx.lineTo(-s * 0.25, -s * 0.25);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    },

    _drawMissile(ctx, ms, pal) {
      if (ms.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = pal.red;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.55;
        this._tracePolyline(ctx, ms.trail);
        ctx.stroke();
        ctx.restore();
      }
      ctx.save();
      ctx.translate(ms.x, ms.y);
      ctx.rotate(Math.atan2(ms.vy, ms.vx));
      ctx.fillStyle = pal.red;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(7, 0);
      ctx.lineTo(-4, -3.5);
      ctx.lineTo(-2, 0);
      ctx.lineTo(-4, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    },

    _drawDrone(ctx, dr, time, pal) {
      const bob = Math.sin(dr.phase) * 3;
      const dx = dr.x;
      const dy = dr.y + bob;

      // Soft ground shadow far below
      ctx.save();
      ctx.fillStyle = pal.airShadow;
      ctx.beginPath();
      ctx.ellipse(dx + 3, dr.y + 26, 11, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(Math.max(-0.32, Math.min(0.32, dr.vx * 0.0012)));

      // Connected twin rotor struts & spinning quad-style rotors
      const rotorW = 6.5 + Math.sin(time * 46 + dr.phase) * 3.5;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-10, -4); ctx.lineTo(-15, -7);
      ctx.moveTo(10, -4); ctx.lineTo(15, -7);
      ctx.stroke();

      ctx.strokeStyle = pal.cyan;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(-15 - rotorW, -7); ctx.lineTo(-15 + rotorW, -7);
      ctx.moveTo(15 - rotorW, -7); ctx.lineTo(15 + rotorW, -7);
      ctx.stroke();

      // Stubby tactical handle nub at base
      ctx.fillStyle = pal.ink;
      ctx.beginPath();
      ctx.roundRect(-2.8, 12, 5.6, 6.5, 2);
      ctx.fill();

      // Yellow electric racket outer frame
      ctx.fillStyle = pal.volt;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11.5, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner crisp cyan-tinted mesh cavity + fine electric wire grid
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(0, 0, 7.8, 10.2, 0, 0, Math.PI * 2);
      ctx.fillStyle = pal.dark ? 'rgba(56, 189, 248, 0.16)' : 'rgba(255, 255, 255, 0.92)';
      ctx.fill();
      ctx.clip();
      ctx.strokeStyle = pal.cyan;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      for (let gx = -6; gx <= 6; gx += 4) { ctx.moveTo(gx, -11); ctx.lineTo(gx, 11); }
      for (let gy = -8; gy <= 8; gy += 4) { ctx.moveTo(-9, gy); ctx.lineTo(9, gy); }
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 7.8, 10.2, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Tiny central electric core glint
      ctx.fillStyle = pal.volt;
      ctx.strokeStyle = '#141414';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    },

    // UV Lamp with Smooth Expanding UV Light Ripples (Cached Offscreen Glow!)
    _drawUVLamp(ctx, lamp, time, pal) {
      const maxR = lamp.radius * 0.68;
      ctx.save();
      const uvSp = this._getGlowSprite('uv_glow', [[0, 'rgba(124, 58, 237, 0.16)'], [0.6, 'rgba(124, 58, 237, 0.05)'], [1, 'rgba(124, 58, 237, 0)']]);
      ctx.drawImage(uvSp, lamp.x - maxR, lamp.y - maxR, maxR * 2, maxR * 2);

      // Two gently breathing concentric solid UV light waves
      for (let w = 0; w < 2; w++) {
        const p = (time * 0.55 + lamp.phase * 0.3 + w * 0.5) % 1;
        ctx.strokeStyle = 'rgba(124, 58, 237, 0.42)';
        ctx.globalAlpha = (1 - p) * 0.7;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(lamp.x, lamp.y, 18 + p * (maxR - 18), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      ctx.fillStyle = pal.surface;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(lamp.x - 10, lamp.y - 16, 20, 32, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7c3aed';
      ctx.beginPath();
      ctx.roundRect(lamp.x - 4, lamp.y - 11, 8, 22, 3);
      ctx.fill();
      ctx.restore();
    },

    // Mosquito Coil with Swirling Emerald Smoke Ribbons (Cached Offscreen Glow!)
    _drawCoil(ctx, coil, pal) {
      ctx.save();
      ctx.translate(coil.x, coil.y);
      const coilSp = this._getGlowSprite('coil_glow', [[0, 'rgba(16, 185, 129, 0.15)'], [1, 'rgba(16, 185, 129, 0)']]);
      ctx.drawImage(coilSp, -coil.radius, -coil.radius, coil.radius * 2, coil.radius * 2);

      // 3 smooth curving emerald smoke ribbon arcs rotating around perimeter
      ctx.save();
      ctx.rotate(-coil.angle * 0.65);
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.48)';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.arc(0, 0, coil.radius * 0.94, 0, 1.05);
        ctx.stroke();
      }
      ctx.restore();

      ctx.rotate(coil.angle);
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let t = 0; t < Math.PI * 4.5; t += 0.22) {
        const r = t * 1.6;
        if (t === 0) ctx.moveTo(Math.cos(t) * r, Math.sin(t) * r);
        else ctx.lineTo(Math.cos(t) * r, Math.sin(t) * r);
      }
      ctx.stroke();
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      const tipT = Math.PI * 4.5;
      ctx.fillStyle = pal.red;
      ctx.beginPath();
      ctx.arc(Math.cos(tipT) * tipT * 1.6, Math.sin(tipT) * tipT * 1.6, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    _drawTurret(ctx, turret, pal) {
      ctx.save();
      ctx.translate(turret.x, turret.y);
      ctx.fillStyle = pal.surface;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
        else ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.rotate(turret.angle);
      ctx.fillStyle = pal.ink;
      ctx.fillRect(0, -3.2, 18, 6.4);
      ctx.fillStyle = pal.red;
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    },

    // Ultra-fast LOD Mosquito Glyph for 150~500 simultaneous "와르르" swarm floods (identical ink silhouette, 5x faster!)
    _drawFastSwarmMosquito(ctx, m, pal) {
      const hoverY = Math.sin(m.hoverPhase) * 3.0;
      const facingLeft = m.vx < -4;
      const sc = m.radius / 11.5;
      const flap = Math.sin(m.wingPhase);
      const col = m.hitFlash > 0 ? pal.red : pal.ink;

      ctx.save();
      ctx.translate(m.x, m.y + hoverY);
      ctx.scale(facingLeft ? -sc : sc, sc);

      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineCap = 'round';

      // Hair-thin 3-leg airborne silhouette + needle proboscis + narrow abdomen
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      // Front, mid, curled hind legs
      ctx.moveTo(3, 0); ctx.lineTo(9, -2); ctx.lineTo(12, 9);
      ctx.moveTo(1, 0); ctx.lineTo(-2, 14);
      ctx.moveTo(-1, 0); ctx.lineTo(-8, -3); ctx.lineTo(-18, 8); ctx.lineTo(-23, 6);
      // Long proboscis & slender abdomen
      ctx.moveTo(6, 0); ctx.lineTo(16, 4);
      ctx.moveTo(-1, -1); ctx.lineTo(-15, 4.5);
      ctx.stroke();

      // Tiny humpback thorax dot
      ctx.beginPath();
      ctx.arc(1.5, -1.6, 2.7, 0, Math.PI * 2);
      ctx.fill();

      // Narrow fluttering wing stroke
      ctx.strokeStyle = m.electricShock > 0 ? pal.volt : pal.inkSoft;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(1, -3.5);
      ctx.lineTo(-14, -6 - flap * 4.5);
      ctx.stroke();

      ctx.restore();
    },

    // ================= ICONIC SLENDER, LONG-LEGGED AIRBORNE MOSQUITO =================
    _drawFlyingMosquito(ctx, m, time, pal, skipNormalDetails = false) {
      const hoverY = Math.sin(m.hoverPhase) * 3.8;
      const drawX = m.x;
      const drawY = m.y + hoverY;
      const facingLeft = m.vx < -4;
      const tilt = Math.max(-0.28, Math.min(0.28, m.vy * 0.002));
      const isSpecial = m.type !== 'normal';

      // 1. Subtle dashed airborne flight trail (`- - -`) — Pre-allocated dash arrays, skipped on normal crowds!
      if ((isSpecial || !skipNormalDetails) && m.trail && m.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = m.type === 'golden' ? 'rgba(245, 158, 11, 0.45)' : m.type === 'bomb' ? 'rgba(229, 56, 59, 0.35)' : pal.inkSoft;
        ctx.lineWidth = m.type === 'golden' ? 1.6 : 0.95;
        ctx.setLineDash(DASH_TRAIL);
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.moveTo(m.trail[0].x, m.trail[0].y);
        for (let i = 1; i < m.trail.length; i++) ctx.lineTo(m.trail[i].x, m.trail[i].y);
        ctx.lineTo(drawX, drawY);
        ctx.stroke();
        ctx.setLineDash(DASH_EMPTY);
        ctx.restore();
      }

      // Tactical Bomb-on-Boss 6.5x Blast-Zone Preview Ring when a Boss is active!
      if (m.type === 'bomb' && window.ZAP.Engine.boss && !window.ZAP.Engine.boss.dead) {
        const boss = window.ZAP.Engine.boss;
        const bdx = boss.x - drawX, bdy = boss.y - drawY;
        const brr = 135 + boss.radius;
        const inRange = bdx * bdx + bdy * bdy <= brr * brr;
        ctx.save();
        ctx.translate(drawX, drawY);
        ctx.strokeStyle = inRange ? pal.red : 'rgba(229, 56, 59, 0.34)';
        ctx.lineWidth = inRange ? 2.4 : 1.3;
        ctx.setLineDash(inRange ? DASH_BOMB_IN : DASH_BOMB_OUT);
        ctx.beginPath();
        ctx.arc(0, 0, 135, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash(DASH_EMPTY);
        if (inRange) {
          ctx.fillStyle = 'rgba(229, 56, 59, 0.08)';
          ctx.fill();
          ctx.font = '900 10px "JetBrains Mono", sans-serif';
          ctx.fillStyle = '#ffca00';
          ctx.strokeStyle = '#141414';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.roundRect(-22, -m.radius - 26, 44, 16, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#141414';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('6.5×!', 0, -m.radius - 18);
        }
        ctx.restore();
      }

      // 2. Distant soft floor shadow far below (+30px) — Zero extra save/restore!
      if (isSpecial || !skipNormalDetails) {
        ctx.fillStyle = pal.airShadow;
        const shadowScale = 0.85 - Math.sin(m.hoverPhase) * 0.08;
        ctx.beginPath();
        ctx.ellipse(drawX + 3, m.y + 30, m.radius * 0.8 * shadowScale, m.radius * 0.2 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      const jitterX = m.electricShock > 0 ? (Math.random() - 0.5) * 4.5 : 0;
      const jitterY = m.electricShock > 0 ? (Math.random() - 0.5) * 4.5 : 0;
      ctx.translate(drawX + jitterX, drawY + jitterY);
      const sc = (m.radius / 12.2) * (m.depthScale || 1);
      ctx.scale(facingLeft ? -sc : sc, sc);
      ctx.rotate(facingLeft ? -tilt : tilt);

      const flap = Math.sin(m.wingPhase);
      const sway = Math.sin(m.hoverPhase * 1.3) * 1.4;
      const isFlash = m.hitFlash > 0;
      const strokeCol = isFlash ? pal.red : pal.ink;

      // Golden mosquito sparkles
      if (m.type === 'golden') {
        ctx.save();
        ctx.fillStyle = '#f59e0b';
        for (let i = 0; i < 3; i++) {
          const sa = time * 4.5 + (i * Math.PI * 2) / 3;
          const sx = Math.cos(sa) * 20;
          const sy = Math.sin(sa) * 13;
          ctx.beginPath();
          ctx.moveTo(sx, sy - 3.2); ctx.lineTo(sx + 1, sy - 1);
          ctx.lineTo(sx + 3.2, sy); ctx.lineTo(sx + 1, sy + 1);
          ctx.lineTo(sx, sy + 3.2); ctx.lineTo(sx - 1, sy + 1);
          ctx.lineTo(sx - 3.2, sy); ctx.lineTo(sx - 1, sy - 1);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Volatile BOMB Mosquito: Crisp Radial Static-Heat Warning Sparks (NO dashed circle!)
      if (m.type === 'bomb') {
        const bp = 1 + Math.sin(time * 14 + m.hoverPhase) * 0.16;
        ctx.save();
        ctx.translate(-6, 2);
        ctx.rotate(time * 2.2);
        ctx.strokeStyle = pal.red;
        ctx.lineWidth = 1.35;
        ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const r1 = 10.5 * bp;
          const r2 = 14.5 * bp;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
          ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Electric X-Ray Shock Halo when zapped by 220V current!
      if (m.electricShock > 0) {
        ctx.save();
        ctx.strokeStyle = pal.volt;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let s = 0; s < 6; s++) {
          const sa = (s / 6) * Math.PI * 2 + time * 24;
          const r1 = 10;
          const r2 = 17 + (s % 2) * 5;
          ctx.moveTo(Math.cos(sa) * r1, Math.sin(sa) * r1);
          ctx.lineTo(Math.cos(sa + 0.12) * r2, Math.sin(sa + 0.12) * r2);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 3. Far-side Slender Lance Wing (swept cleanly back from top of humpback!)
      ctx.save();
      ctx.translate(0.5, -3.8);
      ctx.rotate(-0.42 + flap * 0.42);
      ctx.fillStyle = pal.wingFill;
      ctx.strokeStyle = pal.inkSoft;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-8, -5.2, -16.5, -3.2);
      ctx.quadraticCurveTo(-8.5, -0.4, 0, 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 4. Far-side Hair-Thin Jointed Legs (lighter ink for 3D depth)
      ctx.strokeStyle = pal.inkSoft;
      ctx.lineWidth = 0.75;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      // Far front leg
      ctx.moveTo(3.2, 0.2); ctx.lineTo(8.5, -1.8); ctx.lineTo(10.8, 8.2); ctx.lineTo(13.8, 11.2);
      // Far mid leg
      ctx.moveTo(1.2, 0.4); ctx.lineTo(2.4, 6.2); ctx.lineTo(-1.2, 14.5 + sway * 0.4); ctx.lineTo(-3.8, 17.2 + sway * 0.4);
      // Far hind leg (classic trailing upturned curl!)
      ctx.moveTo(-1.0, 0.2); ctx.lineTo(-7.5, -2.8); ctx.lineTo(-17.8, 8.2 + sway * 0.6); ctx.lineTo(-23.2, 6.0 + sway * 0.6);
      ctx.stroke();

      // 5. Near-side Iconic Extra-Long, High-Knee Spindly Mosquito Legs!
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      // Near front leg: sharp forward-up knee -> dangling foreleg -> tiny hooked foot
      ctx.moveTo(3.6, 0.4);
      ctx.lineTo(9.8, -2.6);
      ctx.lineTo(12.2, 9.2);
      ctx.lineTo(15.6, 12.6);
      // Near mid leg: angled knee -> long steep hanging shin
      ctx.moveTo(1.4, 0.7);
      ctx.lineTo(3.0, 7.0);
      ctx.lineTo(-2.2, 16.4 + sway * 0.5);
      ctx.lineTo(-5.5, 19.0 + sway * 0.5);
      // Near hind leg: signature high back-knee -> long trailing leg -> upturned mosquito tip!
      ctx.moveTo(-0.8, 0.4);
      ctx.lineTo(-8.6, -3.4);
      ctx.lineTo(-19.5, 9.4 + sway * 0.8);
      ctx.lineTo(-25.4, 6.8 + sway * 0.8);
      ctx.stroke();

      // 6. Ultra-Slender Segmented Mosquito Abdomen (thin waist -> long tapered rod!)
      if (m.type === 'fat') {
        // Thin mosquito waist opening into a heavy pendulous crimson blood sac + pointed tip!
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-1.2, -1.2);
        ctx.lineTo(-4.8, 0.5);
        ctx.stroke();

        ctx.fillStyle = isFlash ? '#ffffff' : pal.red;
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        ctx.moveTo(-4.0, -0.4);
        ctx.bezierCurveTo(-7.5, -2.5, -14.8, 0.4, -17.2, 5.2);
        ctx.bezierCurveTo(-13.2, 7.6, -6.2, 6.2, -4.0, 1.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Shiny blood highlight
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.ellipse(-9.5, 1.4, 2.8, 1.0, 0.25, 0, Math.PI * 2);
        ctx.fill();
      } else if (m.type === 'bomb') {
        // Zero-clip volatile yellow-black banded abdomen (10x faster than ctx.clip() in Skia!)
        ctx.fillStyle = pal.volt;
        ctx.strokeStyle = pal.red;
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        ctx.moveTo(-1.4, -1.4);
        ctx.bezierCurveTo(-7.2, -2.4, -14.5, 0.8, -17.6, 5.4);
        ctx.bezierCurveTo(-13.2, 6.6, -6.2, 4.4, -1.4, 1.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#141414';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-6.2, -1.0); ctx.lineTo(-7.0, 3.0);
        ctx.moveTo(-11.4, 0.4); ctx.lineTo(-12.2, 4.6);
        ctx.stroke();
      } else {
        // True needle-slender segmented mosquito abdomen (ZERO per-frame array alloc!)
        ctx.fillStyle = isFlash ? '#ffffff' : m.type === 'golden' ? '#fbbf24' : pal.ink;
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(-1.2, -1.5);
        ctx.quadraticCurveTo(-9.0, -0.5, -17.6, 5.0);
        ctx.quadraticCurveTo(-9.6, 3.8, -1.4, 0.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Crisp fine abdominal segment bands (flat constant coordinates!)
        ctx.strokeStyle = m.type === 'golden' ? '#fef3c7' : pal.surface;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        for (let bi = 0; bi < MOSQ_BANDS.length; bi += 4) {
          ctx.moveTo(MOSQ_BANDS[bi], MOSQ_BANDS[bi + 1]);
          ctx.lineTo(MOSQ_BANDS[bi + 2], MOSQ_BANDS[bi + 3]);
        }
        ctx.stroke();
      }

      // 7. Prominent Arched Humpback Thorax (the unmistakable mosquito hunch!)
      ctx.fillStyle = isFlash ? '#ffffff' : m.type === 'golden' ? '#f59e0b' : pal.ink;
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.ellipse(1.6, -2.0, 3.6, 2.7, -0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // 8. Petite Head tucked low-front + Eye + Feathered Antennae + LONG SYRINGE PROBOSCIS!
      ctx.fillStyle = isFlash ? '#ffffff' : pal.ink;
      ctx.beginPath();
      ctx.arc(5.8, -0.3, 1.85, 0, Math.PI * 2);
      ctx.fill();

      // Tiny crisp eye glint
      ctx.fillStyle = m.type === 'bomb' ? pal.volt : pal.surface;
      ctx.beginPath();
      ctx.arc(6.5, -0.8, 0.65, 0, Math.PI * 2);
      ctx.fill();

      // Delicate V-shaped Feathered Antennae (더듬이)
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(6.9, -1.7); ctx.lineTo(11.6, -5.6);
      ctx.moveTo(7.2, -1.2); ctx.lineTo(12.6, -3.2);
      // Tiny feather barbs on top antenna
      ctx.moveTo(9.0, -3.4); ctx.lineTo(9.4, -4.9);
      ctx.moveTo(10.4, -4.6); ctx.lineTo(10.8, -5.9);
      ctx.stroke();

      // LONG RAZOR-SHARP SYRINGE PROBOSCIS (침!)
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(7.3, 0.3);
      ctx.lineTo(18.2, 4.6);
      ctx.stroke();
      // Tiny maxillary palps flanking base of proboscis
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(7.4, -0.1); ctx.lineTo(10.2, 0.7);
      ctx.stroke();

      // 9. Near-side Narrow Elongated Spear Wing (vibrating cleanly — NO chunky fly halo!)
      ctx.save();
      ctx.translate(1.2, -3.8);
      // Subtle rapid-flutter motion echo line
      ctx.strokeStyle = pal.inkSoft;
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(-4, -5.8);
      ctx.quadraticCurveTo(-11, -8.5, -16, -6.5);
      ctx.stroke();

      ctx.rotate(-0.18 - flap * 0.56);
      ctx.fillStyle = isFlash ? '#ffffff' : pal.wingFill;
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-8.5, -4.6, -17.5, -1.8);
      ctx.quadraticCurveTo(-9.0, 0.9, 0, 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Delicate center wing vein
      ctx.strokeStyle = pal.inkSoft;
      ctx.lineWidth = 0.55;
      ctx.beginPath();
      ctx.moveTo(-0.5, 0);
      ctx.lineTo(-15.5, -1.7);
      ctx.stroke();
      ctx.restore();

      ctx.restore();

      // Dizzy spiral above sprayed mosquitoes!
      if (m.dizzyTimer > 0) {
        ctx.save();
        ctx.translate(drawX, drawY - m.radius - 10);
        ctx.rotate(time * 9);
        ctx.strokeStyle = pal.cyan;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let t = 0; t < Math.PI * 3.5; t += 0.35) {
          const r = t * 0.75;
          if (t === 0) ctx.moveTo(Math.cos(t) * r, Math.sin(t) * r);
          else ctx.lineTo(Math.cos(t) * r, Math.sin(t) * r);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Crisp HP bar only when damaged on special types
      if (m.hp < m.maxHp && (m.type === 'fat' || m.type === 'golden' || m.type === 'bomb')) {
        const bw = m.radius * 2.1;
        ctx.fillStyle = pal.surface;
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 1.4;
        ctx.fillRect(drawX - bw / 2, drawY - m.radius - 13, bw, 4.5);
        ctx.fillStyle = m.type === 'golden' ? '#f59e0b' : m.type === 'bomb' ? pal.volt : pal.red;
        ctx.fillRect(drawX - bw / 2, drawY - m.radius - 13, bw * Math.max(0, m.hp / m.maxHp), 4.5);
        ctx.strokeRect(drawX - bw / 2, drawY - m.radius - 13, bw, 4.5);
      }
    },

    // Zone Boss Theme Palette (shared by Canvas + Boss HUD!)
    BOSS_THEMES: [
      { accent: '#e5383b', tagBg: '#e5383b', tagInk: '#ffffff' }, // Z1 Bloated Crimson King
      { accent: '#d97706', tagBg: '#ffca00', tagInk: '#141414' }, // Z2 Gold-Chevron Captain
      { accent: '#10b981', tagBg: '#10b981', tagInk: '#141414' }, // Z3 Wetland Adidas Tiger
      { accent: '#059669', tagBg: '#10b981', tagInk: '#141414' }, // Z4 Amazon Rhino Titan
      { accent: '#7c3aed', tagBg: '#7c3aed', tagInk: '#ffffff' }, // Z5 Stratosphere Queen
      { accent: '#e5383b', tagBg: '#ffca00', tagInk: '#141414' }, // Z6 Solar Omega Giga
    ],

    // ================= 6 BESPOKE ZONE BOSS ILLUSTRATIONS (Z1 Bedroom -> Z6 Solar Omega!) =================
    _drawBoss(ctx, m, time, pal, isPortrait = false) {
      const bid = m.stageId !== undefined ? m.stageId : (window.ZAP.State.data.stageIndex || 0);
      const hoverY = isPortrait ? 0 : Math.sin(m.hoverPhase) * 6.5;
      const drawX = m.x;
      const drawY = m.y + hoverY;
      const facingLeft = isPortrait ? false : m.vx < -8;
      const dark = pal.dark;
      const outline = dark ? '#f3f2ec' : '#141414';

      const bossConfigs = [
        // Z1: 방구석 대왕 집모기 (Bloated Crimson Blood King)
        {
          scale: 0.96,
          reticleCol: pal.red,
          legBase: dark ? '#8c6b58' : '#3a2b22',
          legStripe: null,
          wingTint: dark ? 'rgba(255, 220, 210, 0.24)' : 'rgba(255, 250, 245, 0.78)',
          accent: pal.red,
        },
        // Z2: 여의도 산모기 대장 (Sleek Tactical Gold-Chevron Captain)
        {
          scale: 1.03,
          reticleCol: '#f59e0b',
          legBase: dark ? '#334155' : '#1e293b',
          legStripe: '#ffca00',
          wingTint: dark ? 'rgba(255, 225, 110, 0.24)' : 'rgba(255, 232, 130, 0.34)',
          accent: '#ffca00',
        },
        // Z3: 논두렁 아디다스 산모기 (Iconic Classic Black & White Adidas Tiger!)
        {
          scale: 1.10,
          reticleCol: '#10b981',
          legBase: dark ? '#27272a' : '#141414',
          legStripe: '#ffffff',
          wingTint: dark ? 'rgba(210, 255, 238, 0.22)' : 'rgba(255, 255, 255, 0.78)',
          accent: '#10b981',
        },
        // Z4: 아마존 타이탄 아디다스 (Horned Armored Emerald Rainforest Behemoth)
        {
          scale: 1.16,
          reticleCol: '#10b981',
          legBase: dark ? '#1f2924' : '#141414',
          legStripe: '#10b981',
          wingTint: dark ? 'rgba(52, 211, 153, 0.24)' : 'rgba(16, 185, 129, 0.28)',
          accent: '#f59e0b',
        },
        // Z5: 성층권 퀸 모스키토 (Crowned Violet-Cyan Stratosphere Queen)
        {
          scale: 1.20,
          reticleCol: dark ? '#a78bfa' : '#7c3aed',
          legBase: dark ? '#5b21b6' : '#2e1065',
          legStripe: '#38bdf8',
          wingTint: dark ? 'rgba(56, 189, 248, 0.28)' : 'rgba(56, 189, 248, 0.32)',
          accent: '#7c3aed',
        },
        // Z6: 오메가 기가 아디다스 (Solar-Reactor Planetary Omega Titan)
        {
          scale: 1.28,
          reticleCol: '#ffca00',
          legBase: dark ? '#27272a' : '#141414',
          legStripe: '#ffca00',
          wingTint: dark ? 'rgba(255, 210, 50, 0.30)' : 'rgba(255, 202, 0, 0.34)',
          accent: '#ffca00',
        },
      ];
      const bc = bossConfigs[bid] || bossConfigs[2];

      // Distant soft floor shadow far below boss
      if (!isPortrait) {
        ctx.save();
        ctx.fillStyle = pal.airShadow;
        ctx.beginPath();
        ctx.ellipse(drawX + 6, m.y + 62 * bc.scale, 42 * bc.scale, 10 * bc.scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Boss Telegraphed Hazard Lane + Animated Sliding Chevrons + Diamond Target Lock!
      if (!isPortrait && m.dashTelegraph > 0) {
        const dx = m.dashTargetX - drawX;
        const dy = m.dashTargetY - drawY;
        const dist = Math.hypot(dx, dy) || 1;
        const ang = Math.atan2(dy, dx);
        ctx.save();
        ctx.translate(drawX, drawY);
        ctx.rotate(ang);
        ctx.fillStyle = 'rgba(229, 56, 59, 0.11)';
        ctx.beginPath();
        ctx.moveTo(0, -14); ctx.lineTo(dist, -5);
        ctx.lineTo(dist, 5); ctx.lineTo(0, 14);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(229, 56, 59, 0.55)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -14); ctx.lineTo(dist, -5);
        ctx.moveTo(0, 14); ctx.lineTo(dist, 5);
        ctx.stroke();
        ctx.strokeStyle = pal.red;
        ctx.lineWidth = 2.2;
        const slide = (time * 180) % 36;
        for (let cx = slide; cx < dist - 14; cx += 36) {
          ctx.beginPath();
          ctx.moveTo(cx - 6, -7); ctx.lineTo(cx + 4, 0); ctx.lineTo(cx - 6, 7);
          ctx.stroke();
        }
        ctx.restore();

        ctx.save();
        ctx.translate(m.dashTargetX, m.dashTargetY);
        ctx.rotate(time * 3);
        const s = 12 + m.dashTelegraph * 14;
        ctx.strokeStyle = pal.red;
        ctx.lineWidth = 2;
        ctx.strokeRect(-s / 2, -s / 2, s, s);
        ctx.restore();

        // Crisp Double-Contracting Golden PARRY Timing Ring + High-Contrast Counter Cue!
        const teleRatio = Math.max(0, Math.min(1, m.dashTelegraph / 0.55));
        const parryR = m.radius * (1.16 + teleRatio * 0.92);
        const empReady = (window.ZAP.Engine.empTimer || 0) <= 0.04;
        ctx.save();
        ctx.translate(drawX, drawY);
        ctx.fillStyle = empReady ? 'rgba(255, 202, 0, 0.14)' : 'rgba(229, 56, 59, 0.08)';
        ctx.beginPath();
        ctx.arc(0, 0, parryR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = empReady ? '#ffca00' : '#f59e0b';
        ctx.lineWidth = empReady ? 3.8 : 2.6;
        ctx.globalAlpha = 0.95;
        ctx.beginPath();
        ctx.arc(0, 0, parryR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#141414';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, parryR + 2.6, 0, Math.PI * 2);
        ctx.stroke();
        // Fixed inner target ring showing exact parry collision lock
        ctx.strokeStyle = '#141414';
        ctx.lineWidth = 1.3;
        ctx.setLineDash(DASH_BOMB_IN);
        ctx.beginPath();
        ctx.arc(0, 0, m.radius * 1.16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash(DASH_EMPTY);

        // Compact high-contrast Paper & Ink COUNTER! cue pill above boss
        const isEn = window.ZAP.I18N && window.ZAP.I18N.getLang() === 'en';
        const cueLabel = isEn ? 'COUNTER! CLICK' : '카운터! 클릭';
        const pillY = -m.radius * 1.5 - 11;
        ctx.font = '900 11px "JetBrains Mono", "Noto Sans KR", sans-serif';
        const tw = ctx.measureText(cueLabel).width + 16;
        ctx.fillStyle = '#ffca00';
        ctx.strokeStyle = '#141414';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-tw / 2, pillY - 10, tw, 20, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#141414';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(cueLabel, 0, pillY);
        ctx.restore();
      }

      ctx.save();
      ctx.translate(drawX, drawY);

      // Boss Rocket Escape Speed-Lines
      if (!isPortrait && m.escaping) {
        ctx.save();
        ctx.strokeStyle = pal.red;
        ctx.lineCap = 'round';
        for (let k = -2; k <= 2; k++) {
          ctx.globalAlpha = 0.72 - Math.abs(k) * 0.14;
          ctx.lineWidth = k === 0 ? 3.2 : 1.8;
          ctx.beginPath();
          ctx.moveTo(k * 16, 18);
          ctx.lineTo(k * 19, 105 + Math.abs(k) * 18);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Unique Boss Environmental Auras (behind body!)
      if (!m.escaping) {
        if (bid === 2) {
          // Z3 Wetland Swamp Mist Halo + Drifting Emerald Spores!
          ctx.save();
          ctx.rotate(time * 0.7);
          ctx.strokeStyle = 'rgba(16, 185, 129, 0.52)';
          ctx.lineWidth = 2.6;
          ctx.lineCap = 'round';
          for (let i = 0; i < 3; i++) {
            ctx.rotate((Math.PI * 2) / 3);
            ctx.beginPath();
            ctx.arc(0, 0, m.radius * 1.28, 0, 0.85);
            ctx.stroke();
            ctx.fillStyle = '#10b981';
            ctx.beginPath();
            ctx.arc(Math.cos(0.95) * m.radius * 1.28, Math.sin(0.95) * m.radius * 1.28, 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        } else if (bid === 4) {
          // Z5 Stratosphere Queen: Dual Tilted Ionic Orbital Guard Rings + Orbiting Cyan Pearls!
          ctx.save();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.1;
          ctx.globalAlpha = 0.82;
          ctx.save();
          ctx.rotate(time * 0.85);
          ctx.beginPath();
          ctx.ellipse(0, 0, m.radius * 1.56, m.radius * 0.54, 0.4, 0, Math.PI * 2);
          ctx.stroke();
          // Orbiting pearl along ring 1
          const p1 = time * 2.4;
          const r1x = Math.cos(p1) * m.radius * 1.56;
          const r1y = Math.sin(p1) * m.radius * 0.54;
          const ox1 = r1x * Math.cos(0.4) - r1y * Math.sin(0.4);
          const oy1 = r1x * Math.sin(0.4) + r1y * Math.cos(0.4);
          ctx.fillStyle = '#38bdf8';
          ctx.strokeStyle = outline;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(ox1, oy1, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();

          ctx.save();
          ctx.strokeStyle = dark ? '#a78bfa' : '#7c3aed';
          ctx.lineWidth = 2.0;
          ctx.rotate(-time * 0.7);
          ctx.beginPath();
          ctx.ellipse(0, 0, m.radius * 1.46, m.radius * 0.50, -0.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          ctx.restore();
        } else if (bid === 5) {
          // Z6 Omega Giga Adidas: Blazing Planetary Solar Corona + Orbiting Solar Flares!
          ctx.save();
          ctx.rotate(time * 0.65);
          ctx.strokeStyle = '#ffca00';
          ctx.lineWidth = 2.8;
          ctx.lineCap = 'round';
          for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            const r1 = m.radius * 1.12;
            const r2 = m.radius * (i % 2 === 0 ? 1.66 : 1.38);
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
            ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
            ctx.stroke();
          }
          ctx.strokeStyle = pal.red;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(0, 0, m.radius * 1.24, 0, Math.PI * 2);
          ctx.stroke();
          // 4 orbiting solar flare nodes
          for (let k = 0; k < 4; k++) {
            const ka = (k / 4) * Math.PI * 2 - time * 1.5;
            ctx.fillStyle = k % 2 === 0 ? '#ffca00' : pal.red;
            ctx.strokeStyle = outline;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(Math.cos(ka) * m.radius * 1.24, Math.sin(ka) * m.radius * 1.24, 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      // Z4 Amazon Titan Emerald Carapace Hex-Shield Visual + Break Cue!
      if (!isPortrait && m.shieldTimer > 0 && !m.escaping) {
        ctx.save();
        ctx.rotate(time * 1.4);
        const sr = m.radius * 1.32;
        ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          if (i === 0) ctx.moveTo(Math.cos(a) * sr, Math.sin(a) * sr);
          else ctx.lineTo(Math.cos(a) * sr, Math.sin(a) * sr);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Compact SHIELD BREAK cue above Boss
        ctx.save();
        const isEn = window.ZAP.I18N && window.ZAP.I18N.getLang() === 'en';
        const sLabel = isEn ? 'SHIELD! SLAM' : '실드! 클릭파괴';
        const pillY = -m.radius * 1.48 - 10;
        ctx.font = '900 10px "JetBrains Mono", "Noto Sans KR", sans-serif';
        const sw = ctx.measureText(sLabel).width + 14;
        ctx.fillStyle = '#10b981';
        ctx.strokeStyle = '#141414';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-sw / 2, pillY - 9, sw, 18, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#141414';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sLabel, 0, pillY);
        ctx.restore();
      }

      // Boss Phase-2 Rage Crimson Aura Streaks (< 50% HP)
      if (!isPortrait && m.phase2 && !m.escaping) {
        ctx.save();
        ctx.rotate(-time * 2.4);
        ctx.strokeStyle = pal.red;
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 2.4;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const r1 = m.radius * 1.18;
          const r2 = m.radius * (1.58 + (i % 2) * 0.18);
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
          ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Boss Architectural Corner-Lock Reticle (Zone-tinted!)
      if (!isPortrait) {
        const pulse = 1 + Math.sin(time * 6) * 0.05;
        const br = m.radius * 1.44 * pulse;
        ctx.save();
        ctx.rotate(time * 0.45);
        ctx.strokeStyle = m.phase2 ? pal.red : bc.reticleCol;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'square';
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
          ctx.beginPath();
          ctx.arc(0, 0, br, a - 0.24, a + 0.24);
          ctx.stroke();
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (br - 7), Math.sin(a) * (br - 7));
          ctx.lineTo(Math.cos(a) * (br + 3), Math.sin(a) * (br + 3));
          ctx.stroke();
          ctx.lineWidth = 2.4;
        }
        ctx.restore();
      }

      ctx.scale((facingLeft ? -1 : 1) * bc.scale, bc.scale);
      if (!isPortrait) ctx.rotate(Math.max(-0.2, Math.min(0.2, m.vy * 0.0016)));

      const flap = isPortrait ? 0.22 : Math.sin(m.wingPhase);
      const isFlash = !isPortrait && m.hitFlash > 0;

      // Helper for Lance / Double / Serrated Boss Wings
      const drawBossWing = (ox, oy, rot, lenScale, isFront) => {
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(rot);
        ctx.fillStyle = isFlash && isFront ? 'rgba(255,255,255,0.88)' : bc.wingTint;
        ctx.strokeStyle = isFront ? outline : pal.inkSoft;
        ctx.lineWidth = isFront ? 1.9 : 1.35;
        ctx.beginPath();
        if (bid === 5) {
          // Z6 Serrated Plasma Wing!
          ctx.moveTo(0, 0);
          ctx.lineTo(-22 * lenScale, -18);
          ctx.lineTo(-34 * lenScale, -10);
          ctx.lineTo(-64 * lenScale, -14);
          ctx.lineTo(-42 * lenScale, 2);
          ctx.lineTo(-56 * lenScale, 8);
          ctx.lineTo(0, 4);
        } else {
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(-26 * lenScale, -16, -58 * lenScale, -6);
          ctx.quadraticCurveTo(-30 * lenScale, 5, 0, 3);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Wing accent vein
        ctx.strokeStyle = bid === 5 ? '#ffca00' : bid === 4 ? '#38bdf8' : bid === 3 ? '#10b981' : bid === 1 ? '#f59e0b' : pal.inkSoft;
        ctx.lineWidth = isFront ? 1.25 : 0.85;
        ctx.beginPath();
        ctx.moveTo(-2, 0); ctx.lineTo(-50 * lenScale, -5);
        ctx.stroke();
        ctx.restore();
      };

      // Back Wing(s) — Z4 Titan & Z5 Queen have majestic DOUBLE pairs of wings!
      drawBossWing(2, -13, -0.42 + flap * 0.4, bid === 4 ? 1.12 : bid === 5 ? 1.16 : 0.96, false);
      if (bid === 3 || bid === 4) {
        drawBossWing(-2, -10, -0.72 + flap * 0.34, 0.88, false);
      }

      // 6 Sculpted Boss Legs (Theme-contrasted in Dark Mode too!)
      const legChains = [
        [[11, 1], [29, -8], [36, 28], [46, 36]],
        [[4, 2], [9, 22], [-7, 48], [-17, 55]],
        [[-3, 1], [-26, -11], [-58, 28], [-74, 20]],
        [[-5, 0], [-22, -7], [-50, 22], [-64, 15]],
      ];
      for (const pts of legChains) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]);
        if (dark) {
          ctx.strokeStyle = 'rgba(243, 242, 236, 0.42)';
          ctx.lineWidth = (bid === 3 || bid === 5 ? 4.6 : 3.8) + 2.0;
          ctx.stroke();
        }
        ctx.strokeStyle = bc.legBase;
        ctx.lineWidth = bid === 3 || bid === 5 ? 4.4 : 3.6;
        ctx.stroke();
        if (bc.legStripe) {
          ctx.strokeStyle = bc.legStripe;
          ctx.lineWidth = 2.0;
          ctx.setLineDash([5, 6]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      // ==================== DISTINCT ABDOMEN PER BOSS ====================
      if (bid === 0) {
        // Z1: Heavy Plump Pulsing Crimson Blood-Sac Belly (Drank Your Blood All Night!)
        const thump = isPortrait ? 1 : 1 + Math.sin(time * 9) * 0.045;
        ctx.save();
        ctx.scale(thump, thump);
        ctx.fillStyle = isFlash ? '#ffffff' : pal.red;
        ctx.strokeStyle = outline;
        ctx.lineWidth = 2.7;
        ctx.beginPath();
        ctx.moveTo(-4, -5);
        ctx.bezierCurveTo(-18, -17, -48, -6, -57, 16);
        ctx.bezierCurveTo(-41, 33, -11, 24, -4, 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Curved blood-sac ribs for extra visual character
        ctx.strokeStyle = 'rgba(85, 8, 12, 0.35)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-18, -8); ctx.quadraticCurveTo(-22, 6, -16, 17);
        ctx.moveTo(-32, -6); ctx.quadraticCurveTo(-36, 9, -29, 22);
        ctx.moveTo(-45, 1); ctx.quadraticCurveTo(-48, 12, -42, 22);
        ctx.stroke();
        // Glossy double blood sheen highlight
        ctx.fillStyle = 'rgba(255,255,255,0.74)';
        ctx.beginPath();
        ctx.ellipse(-28, 1.5, 11, 3.8, -0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-42, 8.5, 4, 1.8, -0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (bid === 1) {
        // Z2: Sleek Gold-Banded Captain Abdomen!
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-4, -5);
        ctx.quadraticCurveTo(-28, -4, -56, 14);
        ctx.quadraticCurveTo(-28, 13, -4, 4);
        ctx.closePath();
        ctx.clip();
        ctx.fillStyle = isFlash ? pal.red : dark ? '#334155' : '#1e293b';
        ctx.fillRect(-62, -12, 64, 34);
        ctx.fillStyle = '#ffca00';
        for (let sx = -48; sx <= -10; sx += 11) ctx.fillRect(sx, -12, 4.6, 34);
        ctx.restore();
        ctx.strokeStyle = outline;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-4, -5);
        ctx.quadraticCurveTo(-28, -4, -56, 14);
        ctx.quadraticCurveTo(-28, 13, -4, 4);
        ctx.closePath();
        ctx.stroke();
      } else if (bid === 3) {
        // Z4: Heavy Spiked Emerald-and-Amber Armored Jungle Titan Abdomen!
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-4, -6);
        ctx.bezierCurveTo(-22, -12, -46, -2, -62, 18);
        ctx.bezierCurveTo(-42, 22, -16, 14, -4, 5);
        ctx.closePath();
        ctx.clip();
        ctx.fillStyle = isFlash ? pal.red : dark ? '#1c2620' : '#141414';
        ctx.fillRect(-66, -16, 68, 44);
        ctx.fillStyle = '#10b981';
        for (let sx = -54; sx <= -10; sx += 12) ctx.fillRect(sx, -16, 5.5, 44);
        ctx.fillStyle = '#f59e0b';
        for (let sx = -48; sx <= -12; sx += 12) ctx.fillRect(sx, 2, 2.6, 22);
        ctx.restore();
        ctx.strokeStyle = outline;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-4, -6);
        ctx.bezierCurveTo(-22, -12, -46, -2, -62, 18);
        ctx.bezierCurveTo(-42, 22, -16, 14, -4, 5);
        ctx.closePath();
        ctx.stroke();
        // Spiky carapace ridge spikes along upper tail!
        ctx.fillStyle = '#10b981';
        for (const [sx, sy] of [[-16, -8], [-29, -5], [-42, 1]]) {
          ctx.beginPath();
          ctx.moveTo(sx + 4, sy + 2); ctx.lineTo(sx - 2, sy - 9); ctx.lineTo(sx - 5, sy + 3);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else if (bid === 4) {
        // Z5: Jeweled Royal Violet & Electric Cyan Elongated Queen Abdomen!
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-4, -5);
        ctx.quadraticCurveTo(-30, -3, -64, 15);
        ctx.quadraticCurveTo(-32, 14, -4, 4);
        ctx.closePath();
        ctx.clip();
        ctx.fillStyle = isFlash ? '#ffffff' : '#5b21b6';
        ctx.fillRect(-68, -12, 70, 36);
        ctx.fillStyle = '#38bdf8';
        for (let sx = -56; sx <= -10; sx += 10) ctx.fillRect(sx, -12, 3.6, 36);
        ctx.restore();
        ctx.strokeStyle = outline;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-4, -5);
        ctx.quadraticCurveTo(-30, -3, -64, 15);
        ctx.quadraticCurveTo(-32, 14, -4, 4);
        ctx.closePath();
        ctx.stroke();
        // Glowing Queen Cyan-Gold Tail Gem
        ctx.fillStyle = '#ffca00';
        ctx.beginPath();
        ctx.arc(-60, 14, 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(-60, 14, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Z3 (Classic Adidas) & Z6 (Solar Omega Adidas): Tapered Striped Exoskeleton!
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-4, -5);
        ctx.quadraticCurveTo(-28, -2, -58, 17);
        ctx.quadraticCurveTo(-30, 15, -4, 4);
        ctx.closePath();
        ctx.clip();
        ctx.fillStyle = isFlash ? pal.red : dark ? '#242730' : '#141414';
        ctx.fillRect(-64, -12, 66, 38);
        ctx.fillStyle = bid === 5 ? '#ffca00' : '#ffffff';
        for (let sx = -52; sx <= -8; sx += 9) ctx.fillRect(sx, -12, 4.2, 38);
        ctx.restore();
        ctx.strokeStyle = outline;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-4, -5);
        ctx.quadraticCurveTo(-28, -2, -58, 17);
        ctx.quadraticCurveTo(-30, 15, -4, 4);
        ctx.closePath();
        ctx.stroke();
      }

      // ==================== DISTINCT THORAX & EMBLEM PER BOSS ====================
      const thoraxFill = isFlash ? pal.red
        : bid === 0 ? (dark ? '#5c4336' : '#3a2b22')
        : bid === 1 ? (dark ? '#334155' : '#1e293b')
        : bid === 4 ? '#4c1d95'
        : (dark ? '#242730' : '#141414');
      ctx.fillStyle = thoraxFill;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(5, -6, bid === 3 || bid === 5 ? 14 : 12.5, bid === 3 || bid === 5 ? 10.5 : 9.5, -0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (bid === 0) {
        // Z1 House-Mosquito Subtle Warm Tan Thorax Ribbing
        ctx.strokeStyle = 'rgba(245, 222, 195, 0.45)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-2, -9); ctx.lineTo(10, -11);
        ctx.moveTo(-1, -5); ctx.lineTo(11, -7);
        ctx.stroke();
      } else if (bid === 1) {
        // Z2 Gold Captain Chevrons (`>>`) on Thorax!
        ctx.strokeStyle = '#ffca00';
        ctx.lineWidth = 2.7;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-1, -10); ctx.lineTo(4.5, -6); ctx.lineTo(-1, -2);
        ctx.moveTo(5.5, -10); ctx.lineTo(11, -6); ctx.lineTo(5.5, -2);
        ctx.stroke();
      } else if (bid === 2) {
        // Z3 Classic Aedes Triple White Dorsal Stripes!
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-5, -10); ctx.lineTo(12, -12);
        ctx.moveTo(-4, -6.5); ctx.lineTo(14, -8.5);
        ctx.moveTo(-2, -3); ctx.lineTo(12, -5);
        ctx.stroke();
      } else if (bid === 3) {
        // Z4 Emerald Armored Shoulder Plate!
        ctx.fillStyle = '#10b981';
        ctx.strokeStyle = outline;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.ellipse(5, -10, 11.5, 5.4, -0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (bid === 4) {
        // Z5 Cyan Diamond Brooch on Queen Thorax!
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(5, -12.5); ctx.lineTo(10.5, -6); ctx.lineTo(5, 0.5); ctx.lineTo(-0.5, -6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (bid === 5) {
        // Z6 Blazing Pulsing Solar Reactor Core Inside Thorax!!
        const cr = 5.5 + (isPortrait ? 0.5 : Math.sin(time * 16) * 1.4);
        ctx.fillStyle = '#e5383b';
        ctx.beginPath();
        ctx.arc(5, -6, cr + 3.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffca00';
        ctx.beginPath();
        ctx.arc(5, -6, cr, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(5, -6, cr * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }

      // ==================== DISTINCT HEAD, CROWN / HORN, EYES & PROBOSCIS ====================
      ctx.fillStyle = bid === 4 ? '#4c1d95' : bid === 0 ? (dark ? '#5c4336' : '#3a2b22') : (dark ? '#242730' : '#141414');
      ctx.beginPath();
      ctx.arc(19, -1, 6.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = bid === 5 ? '#ffca00' : outline;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Head Special Crown / Horn / Officer Cap!
      if (bid === 1) {
        // Z2 Tactical Officer Peaked Cap + Gold Emblem & Brim!
        ctx.fillStyle = dark ? '#334155' : '#1e293b';
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(13, -7); ctx.lineTo(15, -14); ctx.lineTo(25, -13); ctx.lineTo(24, -6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Gold visor brim
        ctx.fillStyle = '#ffca00';
        ctx.beginPath();
        ctx.moveTo(14, -7); ctx.lineTo(30, -9.5); ctx.lineTo(26, -4.5); ctx.lineTo(15, -5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Tiny gold star pip on cap front
        ctx.fillStyle = '#ffca00';
        ctx.beginPath();
        ctx.arc(20.5, -10.2, 1.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (bid === 3) {
        // Z4 Amazon Titan Giant Curved Rhino-Beetle Horn!
        ctx.fillStyle = '#f59e0b';
        ctx.strokeStyle = outline;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(22, -6);
        ctx.quadraticCurveTo(35, -15, 39, -25);
        ctx.quadraticCurveTo(28, -14, 18, -8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (bid === 4) {
        // Z5 Stratosphere Queen Floating 3-Pointed Royal Gold Crown + Cyan Center Jewel!
        const cFloat = isPortrait ? 0 : Math.sin(time * 6) * 2;
        ctx.fillStyle = '#ffca00';
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(12, -11 + cFloat);
        ctx.lineTo(13, -21 + cFloat);
        ctx.lineTo(17, -15 + cFloat);
        ctx.lineTo(20, -24 + cFloat);
        ctx.lineTo(23, -15 + cFloat);
        ctx.lineTo(27, -20 + cFloat);
        ctx.lineTo(26, -11 + cFloat);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(19.6, -15.2 + cFloat, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (bid === 5) {
        // Z6 Omega Giga Twin Crimson-Gold Crown Horns!
        ctx.fillStyle = '#e5383b';
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(15, -7); ctx.lineTo(9, -23); ctx.lineTo(20, -10);
        ctx.lineTo(28, -24); ctx.lineTo(25, -6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Gold horn edge glint
        ctx.strokeStyle = '#ffca00';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(11.5, -19); ctx.lineTo(18, -11);
        ctx.moveTo(26.5, -20); ctx.lineTo(23.5, -9);
        ctx.stroke();
      }

      // Fierce Glowing Boss Eye (Zone-specific hue!)
      ctx.fillStyle = bid === 1 ? '#ffca00' : bid === 3 ? '#f59e0b' : bid === 4 ? '#38bdf8' : bid === 5 ? '#ffca00' : pal.red;
      ctx.beginPath();
      ctx.ellipse(21.5, -2.5, 3.3, 2.1, -0.25, 0, Math.PI * 2);
      ctx.fill();
      // White fierce pupil glint
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(22.6, -3.1, 0.9, 0, Math.PI * 2);
      ctx.fill();

      // Antennae
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(23, -6); ctx.lineTo(38, -18);
      ctx.moveTo(24, -4); ctx.lineTo(41, -11);
      ctx.stroke();

      // Deadly Syringe Proboscis (Z1 Blood Drop / Z4 Venom Drop / Z6 Triple-Barbed Omega Lance!)
      ctx.strokeStyle = bid === 5 ? pal.red : outline;
      ctx.lineWidth = bid === 5 ? 3.5 : 2.8;
      const tipX = (bid === 5 ? 68 : 62) + (isPortrait ? 0 : Math.sin(time * 22) * 2);
      ctx.beginPath();
      ctx.moveTo(25, 1.5);
      ctx.lineTo(tipX, 16);
      if (bid === 5) {
        ctx.moveTo(tipX - 12, 12); ctx.lineTo(tipX - 20, 6);
        ctx.moveTo(tipX - 12, 12); ctx.lineTo(tipX - 18, 19);
      }
      ctx.stroke();

      // Z1 Glistening Crimson Blood Drop / Z4 Emerald Venom Drop hanging from needle tip!
      if (bid === 0 || bid === 3) {
        const dropBob = isPortrait ? 0 : Math.sin(time * 8) * 1.2;
        ctx.fillStyle = bid === 0 ? pal.red : '#10b981';
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(tipX, 16.5 + dropBob);
        ctx.quadraticCurveTo(tipX + 3.8, 22 + dropBob, tipX, 24.5 + dropBob);
        ctx.quadraticCurveTo(tipX - 3.8, 22 + dropBob, tipX, 16.5 + dropBob);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Front Wing(s)
      drawBossWing(4, -13, -0.18 - flap * 0.54, bid === 4 ? 1.12 : bid === 5 ? 1.18 : 1.0, true);
      if (bid === 3 || bid === 4) {
        drawBossWing(1, -10, -0.45 - flap * 0.44, 0.88, true);
      }

      // Stunned Orbiting Golden Stars after a COUNTER!! Parry!
      if (!isPortrait && m.stunTimer > 0) {
        ctx.save();
        ctx.translate(14, -28);
        for (let s = 0; s < 3; s++) {
          const sa = time * 8 + (s * Math.PI * 2) / 3;
          const sx = Math.cos(sa) * 18;
          const sy = Math.sin(sa) * 6;
          ctx.fillStyle = '#ffca00';
          ctx.strokeStyle = '#141414';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(sx, sy - 5.2); ctx.lineTo(sx + 1.8, sy - 1.6);
          ctx.lineTo(sx + 5.2, sy); ctx.lineTo(sx + 1.8, sy + 1.6);
          ctx.lineTo(sx, sy + 5.2); ctx.lineTo(sx - 1.8, sy + 1.6);
          ctx.lineTo(sx - 5.2, sy); ctx.lineTo(sx - 1.8, sy - 1.6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.restore();
    },

    // Non-blocking 0.45s Architectural Drop-Zone Reticle right before a Boss slams in!
    _drawBossDropTelegraph(ctx, x, y, frac, time, pal) {
      const p = 1 - Math.max(0, Math.min(1, frac));
      const r = 84 - p * 44;
      ctx.save();
      ctx.translate(x, y);
      // Faint vertical drop laser guide from sky
      ctx.strokeStyle = pal.red;
      ctx.globalAlpha = 0.25 + p * 0.4;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(0, -y);
      ctx.lineTo(0, 0);
      ctx.stroke();
      ctx.setLineDash([]);

      // Contracting crimson crosshair lock
      ctx.rotate(time * 3.2);
      ctx.globalAlpha = 0.55 + p * 0.45;
      ctx.lineWidth = 2.6;
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        ctx.beginPath();
        ctx.arc(0, 0, r, a - 0.28, a + 0.28);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (r - 10), Math.sin(a) * (r - 10));
        ctx.lineTo(Math.cos(a) * (r + 5), Math.sin(a) * (r + 5));
        ctx.stroke();
      }
      ctx.restore();
    },

    // Public Helper: Draw live crisp miniature Boss Portrait inside Boss HUD & Run Receipt!
    drawBossPortrait(canvas, stageId) {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || Number(canvas.getAttribute('width')) || 52;
      const h = canvas.clientHeight || Number(canvas.getAttribute('height')) || 38;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const pal = this._palette();

      ctx.clearRect(0, 0, w, h);
      const mock = {
        type: 'boss',
        stageId: stageId || 0,
        x: 0,
        y: 0,
        vx: 100,
        vy: 0,
        radius: 26,
        hp: 100,
        maxHp: 100,
        wingPhase: 0.4,
        hoverPhase: 0.2,
        hitFlash: 0,
        phase2: false,
        escaping: false,
        dashTelegraph: 0,
      };
      ctx.save();
      ctx.translate(w * 0.48, h * 0.54);
      const sc = Math.min(w / 155, h / 115);
      ctx.scale(sc, sc);
      this._drawBoss(ctx, mock, 0.8, pal, true);
      ctx.restore();
    },

    _drawCursorTrail(ctx, trail, pal) {
      if (trail.length < 2) return;
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1];
        const b = trail[i];
        ctx.strokeStyle = pal.ink;
        ctx.globalAlpha = (i / trail.length) * 0.14;
        ctx.lineWidth = (i / trail.length) * 5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.restore();
    },

    _drawAnatomicalHand(ctx, fillCol, strokeCol, mirror = 1) {
      ctx.save();
      ctx.scale(mirror, 1);
      ctx.fillStyle = fillCol;
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 2.4;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      ctx.beginPath();
      ctx.moveTo(-10, 26);
      ctx.lineTo(-12, 13);
      ctx.bezierCurveTo(-17, 10, -23, 5, -26, -1);
      ctx.bezierCurveTo(-28, -5, -24, -8, -20, -5);
      ctx.bezierCurveTo(-17, -3, -15, -1, -13, 1);
      ctx.lineTo(-13, -17);
      ctx.bezierCurveTo(-13, -22, -7, -22, -7, -17);
      ctx.lineTo(-6.5, -5);
      ctx.lineTo(-5.5, -23);
      ctx.bezierCurveTo(-5.5, -28, 0.8, -28, 0.8, -23);
      ctx.lineTo(1, -5.5);
      ctx.lineTo(2.5, -20.5);
      ctx.bezierCurveTo(2.5, -25.5, 8.5, -25.5, 8.5, -20.5);
      ctx.lineTo(8, -4);
      ctx.lineTo(10, -14.5);
      ctx.bezierCurveTo(10, -19, 15.5, -19, 15.5, -14.5);
      ctx.lineTo(14.5, 5);
      ctx.bezierCurveTo(14.5, 13, 11, 18, 9, 26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-9, 11); ctx.quadraticCurveTo(-5, 3, -10, -1);
      ctx.moveTo(-6, 1); ctx.quadraticCurveTo(2, -1, 10, 2);
      // Crisp wrist cuff band + delicate fingertip nail arcs
      ctx.moveTo(-9, 22); ctx.lineTo(8, 22);
      ctx.stroke();

      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.arc(-10, -17.5, 2.0, Math.PI, 0);
      ctx.arc(-2.3, -23.5, 2.1, Math.PI, 0);
      ctx.arc(5.5, -21, 2.0, Math.PI, 0);
      ctx.arc(12.7, -15, 1.8, Math.PI, 0);
      ctx.stroke();
      ctx.restore();
    },

    _drawWeaponCursor(ctx, x, y, radius, weapon, eng, pal) {
      const fever = eng.feverActive;
      const tilt = Math.max(-0.32, Math.min(0.32, eng.mouse.vx * 0.013));
      const slap = eng.mouse.slapAnim;
      const path = weapon.pathId || 'palm';
      const tier = weapon.tier || 0;
      const t = eng.time;

      ctx.save();
      ctx.translate(x, y);

      // Custom Sculpted Weapon-Class Range Field (ZERO cheap dashed debug circles!)
      if (radius > 4) {
        this._drawWeaponRangeField(ctx, radius, weapon, eng, pal);
        // Subtle Peripheral "Pulse Ready" Glint OR Live Recharge Arc right on the Cursor Ring!
        if (eng.mode === 'playing') {
          const empCd = Math.max(0.01, window.ZAP.State.getStats().empCooldown);
          const gCol = weapon.accent || (tier >= 3 ? pal.volt : pal.red);
          if (eng.empTimer <= 0) {
            ctx.save();
            ctx.rotate(t * 0.9);
            const rr = radius + 4;
            ctx.fillStyle = gCol;
            ctx.strokeStyle = pal.ink;
            ctx.lineWidth = 1.1;
            for (let i = 0; i < 4; i++) {
              const a = (i * Math.PI) / 2 + Math.PI / 4;
              const gx = Math.cos(a) * rr;
              const gy = Math.sin(a) * rr;
              ctx.beginPath();
              ctx.moveTo(gx, gy - 3.6);
              ctx.lineTo(gx + 3.6, gy);
              ctx.lineTo(gx, gy + 3.6);
              ctx.lineTo(gx - 3.6, gy);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            }
            ctx.restore();
          } else {
            const charge = Math.max(0, Math.min(1, 1 - eng.empTimer / empCd));
            ctx.save();
            ctx.strokeStyle = gCol;
            ctx.globalAlpha = 0.65;
            ctx.lineWidth = 2.2;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(0, 0, radius + 3.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * charge);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // ==================== PATH 1: PALM (맨손 -> 철사장 -> 천수관음 -> 금강 여래신장 -> 우주 대여래신장) ====================
      if (path === 'palm') {
        if (tier === 0) {
          ctx.rotate(tilt);
          if (slap > 0.02) {
            const offset = (1 - Math.sin(slap * Math.PI)) * 22;
            ctx.save();
            ctx.translate(-offset - 4, 2);
            ctx.rotate(-0.18 * (1 - slap));
            this._drawAnatomicalHand(ctx, pal.handFill, pal.ink, -1);
            ctx.restore();
            ctx.save();
            ctx.translate(offset + 4, 2);
            ctx.rotate(0.18 * (1 - slap));
            this._drawAnatomicalHand(ctx, pal.handFill, pal.ink, 1);
            ctx.restore();
          } else {
            ctx.save();
            ctx.translate(4, 6);
            this._drawAnatomicalHand(ctx, pal.shadow, 'transparent', 1);
            ctx.restore();
            this._drawAnatomicalHand(ctx, pal.handFill, pal.ink, 1);
          }
        } else if (tier === 1) {
          // T2 철사장 강타: Superheated Crimson Iron Palm + Red Qi Aura!
          ctx.rotate(tilt);
          const sc = 1.06 + slap * 0.14;
          ctx.scale(sc, sc);
          // Steaming crimson qi aura ring
          ctx.save();
          ctx.strokeStyle = 'rgba(229, 56, 59, 0.55)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(0, -1, 31 + Math.sin(t * 14) * 2.2, 0, Math.PI * 2);
          ctx.stroke();
          // Heat shimmer wisps
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 1.5;
          for (let i = -1; i <= 1; i++) {
            const hx = i * 13;
            const hy = -28 - ((t * 28 + i * 7) % 10);
            ctx.beginPath();
            ctx.moveTo(hx, hy + 8);
            ctx.quadraticCurveTo(hx + 3, hy + 4, hx - 2, hy);
            ctx.stroke();
          }
          ctx.restore();
          ctx.save();
          ctx.translate(4, 5);
          this._drawAnatomicalHand(ctx, pal.shadow, 'transparent', 1);
          ctx.restore();
          this._drawAnatomicalHand(ctx, '#ef4444', '#141414', 1);
          // Iron palm center ember mark
          ctx.fillStyle = '#ffca00';
          ctx.strokeStyle = '#141414';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.arc(-1, 6, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (tier === 2) {
          // T3 천수관음 연타: Thousand-Arm Fan of 6 Translucent Afterimage Palms!
          ctx.rotate(tilt * 0.6);
          const fanAngles = [-1.15, -0.76, -0.38, 0.38, 0.76, 1.15];
          const pulse = Math.sin(t * 12) * 3.5 + slap * 9;
          for (let i = 0; i < fanAngles.length; i++) {
            const ang = fanAngles[i];
            ctx.save();
            ctx.rotate(ang);
            ctx.translate(0, -12 - pulse * (i % 2 === 0 ? 1 : 0.65));
            ctx.scale(0.68, 0.68);
            ctx.globalAlpha = i === 0 || i === 5 ? 0.52 : 0.72;
            this._drawAnatomicalHand(ctx, i % 2 === 0 ? '#fbbf24' : '#f87171', '#141414', i < 3 ? -1 : 1);
            ctx.restore();
          }
          // Golden nimbus behind center palm
          ctx.strokeStyle = '#d97706';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.arc(0, 4, 24, 0, Math.PI * 2);
          ctx.stroke();
          ctx.save();
          ctx.scale(1.04 + slap * 0.12, 1.04 + slap * 0.12);
          this._drawAnatomicalHand(ctx, '#ffca00', '#141414', 1);
          ctx.restore();
        } else if (tier === 3) {
          // T4 금강 여래신장: Radiant Golden Buddha Palm + Sacred Lotus Mandala Halo!
          ctx.save();
          ctx.rotate(t * 1.15);
          ctx.strokeStyle = '#d97706';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(0, 0, 34, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = 'rgba(255, 202, 0, 0.25)';
          ctx.strokeStyle = '#141414';
          ctx.lineWidth = 1.3;
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a - 0.14) * 31, Math.sin(a - 0.14) * 31);
            ctx.lineTo(Math.cos(a) * 42, Math.sin(a) * 42);
            ctx.lineTo(Math.cos(a + 0.14) * 31, Math.sin(a + 0.14) * 31);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();

          ctx.rotate(tilt * 0.5);
          const sc = 1.12 + slap * 0.18;
          ctx.scale(sc, sc);
          this._drawAnatomicalHand(ctx, '#ffca00', '#141414', 1);
          // Golden Dharma Wheel crest on palm center
          ctx.strokeStyle = '#b45309';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(-1, 6, 6.2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(-1, 6, 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // T5 우주 대여래신장: Cosmic Obsidian-Gold Buddha Palm + 12-Ray Solar Mandala + Orbiting Stars!
          ctx.save();
          ctx.rotate(t * 1.3);
          ctx.fillStyle = pal.volt;
          ctx.strokeStyle = '#141414';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          for (let i = 0; i < 24; i++) {
            const a = (i / 24) * Math.PI * 2;
            const r = i % 2 === 0 ? 44 : 30;
            if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();

          // Counter-rotating cosmic ring + star sparks
          ctx.save();
          ctx.rotate(-t * 2.2);
          ctx.strokeStyle = '#e5383b';
          ctx.lineWidth = 2.2;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.arc(0, 0, 35, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();

          ctx.rotate(tilt * 0.4);
          const sc = 1.16 + slap * 0.2;
          ctx.scale(sc, sc);
          this._drawAnatomicalHand(ctx, '#141414', '#ffca00', 1);
          // Blazing cosmic sun core in center of the obsidian palm!
          ctx.fillStyle = '#ffca00';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(-1, 6, 6.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      // ==================== PATH 2: SWATTER (파리채 -> 쌍수 쇠파리채 -> 회전 믹서 -> 엑스칼리버 -> 궤도 군단) ====================
      else if (path === 'swatter') {
        const drawSwatterBlade = (frameCol, meshCol, scaleX = 1, scaleY = 1) => {
          ctx.save();
          ctx.scale(scaleX, scaleY);
          ctx.fillStyle = pal.surface;
          ctx.strokeStyle = pal.ink;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(-3.2, 16); ctx.lineTo(3.2, 16);
          ctx.lineTo(5, 52); ctx.quadraticCurveTo(0, 57, -5, 52);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = frameCol;
          ctx.strokeStyle = pal.ink;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.roundRect(-23, -28, 46, 44, 8);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = pal.paper;
          ctx.beginPath();
          ctx.roundRect(-17.5, -22.5, 35, 33, 4.5);
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = meshCol || pal.ink;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          for (let gx = -12; gx <= 12; gx += 6) { ctx.moveTo(gx, -22.5); ctx.lineTo(gx, 10.5); }
          for (let gy = -16.5; gy <= 5; gy += 6) { ctx.moveTo(-17.5, gy); ctx.lineTo(17.5, gy); }
          ctx.stroke();
          ctx.restore();
        };

        if (tier === 0) {
          // T1 시장표 파리채
          if (eng.mouse.speed > 18) {
            ctx.save();
            const swAng = Math.atan2(eng.mouse.vy, eng.mouse.vx) + Math.PI;
            ctx.strokeStyle = pal.inkSoft;
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(0, 0, 42, swAng - 0.6, swAng + 0.6);
            ctx.stroke();
            ctx.restore();
          }
          const squash = 1 - slap * 0.24;
          ctx.rotate(tilt - 0.12 + slap * 0.28);
          ctx.scale(1 + slap * 0.15, squash);
          ctx.save();
          ctx.translate(4, 6);
          ctx.fillStyle = pal.shadow;
          ctx.beginPath();
          ctx.roundRect(-23, -28, 46, 44, 8);
          ctx.fill();
          ctx.restore();
          drawSwatterBlade('#10b981', pal.ink, 1, 1);
        } else if (tier === 1) {
          // T2 쌍수 쇠파리채: Crossed Twin Metallic Steel Swatters snapping in X-formation!
          const snap = 0.42 - slap * 0.26;
          ctx.rotate(tilt * 0.7);
          ctx.save();
          ctx.translate(-8, 2);
          ctx.rotate(-snap);
          drawSwatterBlade('#0d9488', '#334155', 0.86, 0.86);
          ctx.restore();
          ctx.save();
          ctx.translate(8, 2);
          ctx.rotate(snap);
          drawSwatterBlade('#94a3b8', '#0f172a', 0.86, 0.86);
          ctx.restore();
        } else if (tier === 2) {
          // T3 회전 믹서 파리채: 3 High-Speed Cyclone Swatter Blades!
          ctx.save();
          ctx.rotate(t * (7.5 + slap * 10));
          for (let i = 0; i < 3; i++) {
            ctx.save();
            ctx.rotate((i * Math.PI * 2) / 3);
            ctx.translate(0, -24);
            ctx.fillStyle = i === 0 ? '#059669' : '#10b981';
            ctx.strokeStyle = pal.ink;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.roundRect(-14, -18, 28, 30, 6);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = pal.paper;
            ctx.beginPath();
            ctx.roundRect(-10, -14, 20, 22, 3);
            ctx.fill();
            ctx.stroke();
            ctx.strokeStyle = pal.ink;
            ctx.lineWidth = 0.95;
            ctx.beginPath();
            ctx.moveTo(-4, -14); ctx.lineTo(-4, 8);
            ctx.moveTo(4, -14); ctx.lineTo(4, 8);
            ctx.moveTo(-10, -6); ctx.lineTo(10, -6);
            ctx.moveTo(-10, 1); ctx.lineTo(10, 1);
            ctx.stroke();
            ctx.restore();
          }
          ctx.restore();
          // Central steel turbine hub
          ctx.fillStyle = '#ffca00';
          ctx.strokeStyle = '#141414';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(0, 0, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#141414';
          ctx.beginPath();
          ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
          ctx.fill();
        } else if (tier === 3) {
          // T4 엑스칼리버 대파리채: Majestic Golden-Emerald Broadsword Mesh Blade!
          ctx.rotate(tilt - 0.18 + slap * 0.42);
          ctx.scale(1.06 + slap * 0.14, 1.06 - slap * 0.08);
          // Broadsword emerald-gold frame blade
          ctx.fillStyle = '#ffca00';
          ctx.strokeStyle = '#141414';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(0, -46);
          ctx.lineTo(16, -30);
          ctx.lineTo(14, 14);
          ctx.lineTo(-14, 14);
          ctx.lineTo(-16, -30);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Inner emerald-steel mesh blade core
          ctx.fillStyle = '#10b981';
          ctx.beginPath();
          ctx.moveTo(0, -39);
          ctx.lineTo(10.5, -27);
          ctx.lineTo(9.5, 11);
          ctx.lineTo(-9.5, 11);
          ctx.lineTo(-10.5, -27);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Fine diamond mesh pattern on sword blade!
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.moveTo(0, -37); ctx.lineTo(0, 11);
          for (let gy = -24; gy <= 6; gy += 7) { ctx.moveTo(-9, gy); ctx.lineTo(9, gy); }
          ctx.stroke();

          // Ornate golden crossguard
          ctx.fillStyle = '#ffca00';
          ctx.strokeStyle = '#141414';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.roundRect(-24, 12, 48, 8.5, 3);
          ctx.fill();
          ctx.stroke();

          // Grip + pommel jewel
          ctx.fillStyle = '#141414';
          ctx.beginPath();
          ctx.roundRect(-4.5, 20, 9, 20, 2.5);
          ctx.fill();
          ctx.fillStyle = '#ffca00';
          ctx.beginPath();
          ctx.arc(0, 43, 6.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          // T5 궤도 파리채 군단: Crowned Golden Swatter Core + 4 Orbiting Mini-Swatter Drones!
          ctx.save();
          ctx.rotate(t * 2.2);
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(0, 0, 34, 0, Math.PI * 2);
          ctx.stroke();
          for (let i = 0; i < 4; i++) {
            const a = (i / 4) * Math.PI * 2;
            ctx.save();
            ctx.translate(Math.cos(a) * 34, Math.sin(a) * 34);
            ctx.rotate(a + Math.PI / 2);
            ctx.fillStyle = '#10b981';
            ctx.strokeStyle = '#141414';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.roundRect(-8.5, -10, 17, 17, 3.5);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#ffca00';
            ctx.fillRect(-2, 7, 4, 8);
            ctx.restore();
          }
          ctx.restore();

          // Center Golden Crowned Excalibur Crest
          ctx.fillStyle = '#ffca00';
          ctx.strokeStyle = '#141414';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.roundRect(-16, -18, 32, 32, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#10b981';
          ctx.beginPath();
          ctx.roundRect(-10.5, -12.5, 21, 21, 3);
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-4, -12); ctx.lineTo(-4, 8);
          ctx.moveTo(4, -12); ctx.lineTo(4, 8);
          ctx.moveTo(-10, -2); ctx.lineTo(10, -2);
          ctx.stroke();
        }
      }

      // ==================== PATH 3: SPRAY (스프레이 -> 쌍열 연막 -> 화염방사 에프킬라 -> 방역 제트 -> 대기권 멸균) ====================
      else if (path === 'spray') {
        const drawCanister = (labelCol, labelText, nozCol) => {
          ctx.fillStyle = pal.surface;
          ctx.strokeStyle = pal.ink;
          ctx.lineWidth = 2.3;
          ctx.beginPath();
          ctx.roundRect(-12, -16, 24, 42, 4);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = labelCol;
          ctx.fillRect(-11, -5, 22, 16);
          ctx.fillStyle = pal.ink;
          ctx.fillRect(-11, 12, 22, 4);
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 6.8px "JetBrains Mono", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(labelText, 0, 5.5);

          ctx.fillStyle = pal.surface;
          ctx.beginPath();
          ctx.arc(0, -16, 11.5, Math.PI, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          const pressY = slap * 2.5;
          ctx.fillStyle = nozCol || pal.red;
          ctx.beginPath();
          ctx.roundRect(-4.5, -31 + pressY, 9, 8, 2);
          ctx.fill();
          ctx.stroke();
        };

        if (tier === 0) {
          // T1 살충 스프레이
          ctx.save();
          const mistGrad = ctx.createRadialGradient(-26, -26, 4, -26, -26, 34);
          mistGrad.addColorStop(0, 'rgba(0, 150, 199, 0.24)');
          mistGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.fillStyle = mistGrad;
          ctx.beginPath();
          ctx.arc(-26, -26, 34, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(0, 150, 199, 0.45)';
          ctx.lineWidth = 1.1;
          for (let i = 0; i < 5; i++) {
            const drift = Math.sin(t * 9 + i * 1.7) * 2;
            ctx.beginPath();
            ctx.arc(-18 - i * 5.5 + drift, -20 - i * 3 - drift * 0.5, 3.8 + i * 0.6, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();

          ctx.save();
          ctx.translate(10, 12);
          ctx.rotate(-0.42 - slap * 0.12);
          drawCanister(pal.cyan, 'KILL', pal.red);
          ctx.restore();
        } else if (tier === 1) {
          // T2 쌍열 연막 분사기: Twin V-angled Pressurized Fogger Canisters!
          ctx.save();
          const g = ctx.createRadialGradient(0, -30, 5, 0, -28, 38);
          g.addColorStop(0, 'rgba(2, 132, 199, 0.28)');
          g.addColorStop(1, 'rgba(16, 185, 129, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, -28, 38, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          ctx.save();
          ctx.translate(-11, 10);
          ctx.rotate(-0.34);
          ctx.scale(0.84, 0.84);
          drawCanister('#0284c7', 'FOG', '#0ea5e9');
          ctx.restore();
          ctx.save();
          ctx.translate(11, 10);
          ctx.rotate(0.34);
          ctx.scale(0.84, 0.84);
          drawCanister('#0d9488', 'X2', '#10b981');
          ctx.restore();
        } else if (tier === 2) {
          // T3 화염방사 에프킬라: Aerosol Can + Red Flick-Lighter Igniting a Roaring Flame Cone!!
          // Roaring comic flame plume shooting up-left!
          ctx.save();
          const flicker = 1 + Math.sin(t * 28) * 0.12 + slap * 0.28;
          ctx.translate(-14, -18);
          ctx.rotate(-0.62);
          ctx.scale(flicker, flicker);
          ctx.fillStyle = '#ea580c';
          ctx.strokeStyle = '#141414';
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(-18, -14, -44, -8);
          ctx.quadraticCurveTo(-30, -2, -48, 8);
          ctx.quadraticCurveTo(-24, 14, -36, 20);
          ctx.quadraticCurveTo(-14, 14, 0, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ffca00';
          ctx.beginPath();
          ctx.moveTo(-2, 0);
          ctx.quadraticCurveTo(-14, -8, -28, -2);
          ctx.quadraticCurveTo(-18, 6, -26, 10);
          ctx.quadraticCurveTo(-10, 8, -2, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          // Red Flick-Lighter held right in front of the nozzle!
          ctx.save();
          ctx.translate(-14, -6);
          ctx.rotate(-0.18);
          ctx.fillStyle = '#e5383b';
          ctx.strokeStyle = '#141414';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.roundRect(-4.5, 0, 9, 17, 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(-4, -5, 8, 5);
          ctx.strokeRect(-4, -5, 8, 5);
          ctx.restore();

          // Main Aerosol Can ("FIRE")
          ctx.save();
          ctx.translate(11, 12);
          ctx.rotate(-0.38 - slap * 0.1);
          drawCanister('#ea580c', 'FIRE', '#ffca00');
          ctx.restore();
        } else if (tier === 3) {
          // T4 방역 살포 제트: Heavy Industrial Rotary Pest Fogger Jet!
          ctx.save();
          ctx.rotate(t * 2.4);
          ctx.strokeStyle = '#0d9488';
          ctx.lineWidth = 2.4;
          ctx.lineCap = 'round';
          for (let i = 0; i < 4; i++) {
            const a = (i / 4) * Math.PI * 2;
            ctx.beginPath();
            ctx.arc(0, 0, 34, a, a + 0.85);
            ctx.stroke();
          }
          ctx.restore();

          // Pressurized industrial tank + twin jet nozzles
          ctx.fillStyle = '#0f766e';
          ctx.strokeStyle = '#141414';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.roundRect(-22, -11, 44, 22, 9);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#ffca00';
          ctx.fillRect(-10, -10, 20, 20);
          ctx.strokeRect(-10, -10, 20, 20);
          // Left & right brass spray nozzles
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath();
          ctx.moveTo(-22, -6); ctx.lineTo(-34, -12); ctx.lineTo(-34, 12); ctx.lineTo(-22, 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(22, -6); ctx.lineTo(34, -12); ctx.lineTo(34, 12); ctx.lineTo(22, 6);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Central bio-clean ring
          ctx.fillStyle = '#141414';
          ctx.beginPath();
          ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // T5 대기권 멸균 테라포밍: Planetary Atmospheric Sterilizer Halo!
          ctx.save();
          ctx.rotate(t * 1.6);
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.arc(0, 0, 36, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = '#ffca00';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([10, 7]);
          ctx.stroke();
          ctx.setLineDash([]);
          for (let i = 0; i < 4; i++) {
            const a = (i / 4) * Math.PI * 2;
            ctx.fillStyle = '#ffca00';
            ctx.strokeStyle = '#141414';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(Math.cos(a) * 36, Math.sin(a) * 36, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();

          // Inner planetary terraforming globe
          ctx.fillStyle = '#10b981';
          ctx.strokeStyle = '#141414';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(0, 0, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(0, 0, 17, 7, 0.25, 0, Math.PI * 2);
          ctx.moveTo(0, -17); ctx.lineTo(0, 17);
          ctx.stroke();
        }
      }

      // ==================== PATH 4: ZAPPER (220V -> 테슬라채 -> 플라즈마 돔 -> 궤도 이온 -> 태양열 제우스 코어) ====================
      else {
        if (tier === 0) {
          // T1 220V 전기모기채
          const sc = 1 - slap * 0.12;
          ctx.rotate(tilt - 0.14);
          ctx.scale(sc, sc);

          ctx.save();
          ctx.translate(5, 7);
          ctx.fillStyle = pal.shadow;
          ctx.beginPath();
          ctx.ellipse(0, -6, 28, 34, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          ctx.fillStyle = pal.ink;
          ctx.beginPath();
          ctx.roundRect(-6.5, 34, 13, 32, 6);
          ctx.fill();
          ctx.strokeStyle = pal.surface;
          ctx.lineWidth = 1.2;
          for (let gy = 48; gy <= 60; gy += 4) {
            ctx.beginPath(); ctx.moveTo(-4, gy); ctx.lineTo(4, gy); ctx.stroke();
          }
          ctx.fillStyle = pal.red;
          ctx.beginPath();
          ctx.arc(0, 41, 2.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = pal.volt;
          ctx.font = '900 6px "JetBrains Mono", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('220V', 0, 63.5);

          ctx.strokeStyle = pal.ink;
          ctx.lineWidth = 4.2;
          ctx.beginPath();
          ctx.moveTo(-4, 35); ctx.lineTo(-10, 24);
          ctx.moveTo(4, 35); ctx.lineTo(10, 24);
          ctx.stroke();

          ctx.fillStyle = pal.volt;
          ctx.strokeStyle = pal.ink;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.ellipse(0, -6, 28, 34, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = pal.dark ? 'rgba(18,19,22,0.72)' : 'rgba(246,245,240,0.86)';
          ctx.beginPath();
          ctx.ellipse(0, -6, 22, 28, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.save();
          ctx.beginPath();
          ctx.ellipse(0, -6, 21.5, 27.5, 0, 0, Math.PI * 2);
          ctx.clip();
          ctx.strokeStyle = pal.ink;
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          for (let gx = -18; gx <= 18; gx += 6) { ctx.moveTo(gx, -36); ctx.lineTo(gx, 24); }
          for (let gy = -30; gy <= 18; gy += 7) { ctx.moveTo(-24, gy); ctx.lineTo(24, gy); }
          ctx.stroke();
          ctx.restore();

          if (radius <= 4 || Math.random() < 0.7) {
            const sx = radius <= 4 ? -8 : (Math.random() - 0.5) * 26;
            const sy = radius <= 4 ? -6 : -6 + (Math.random() - 0.5) * 32;
            ctx.strokeStyle = pal.ink;
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + (radius <= 4 ? 16 : (Math.random() - 0.5) * 18), sy + (radius <= 4 ? -6 : (Math.random() - 0.5) * 18));
            ctx.stroke();
            ctx.strokeStyle = pal.volt;
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }
        } else if (tier === 1) {
          // T2 산업용 테슬라채
          ctx.rotate(tilt);
          ctx.fillStyle = pal.ink;
          ctx.beginPath();
          ctx.roundRect(-7, 30, 14, 30, 4);
          ctx.fill();

          ctx.fillStyle = pal.surface;
          ctx.strokeStyle = pal.ink;
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
            if (i === 0) ctx.moveTo(Math.cos(a) * 33, Math.sin(a) * 33 - 2);
            else ctx.lineTo(Math.cos(a) * 33, Math.sin(a) * 33 - 2);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          for (const side of [-1, 1]) {
            ctx.fillStyle = '#f59e0b';
            ctx.beginPath();
            ctx.roundRect(side * 22 - 5, -14, 10, 24, 3);
            ctx.fill();
            ctx.stroke();
          }

          ctx.strokeStyle = pal.ink;
          ctx.lineWidth = 4.2;
          ctx.beginPath();
          ctx.moveTo(-17, -2);
          ctx.lineTo(-6, -2 + (radius <= 4 ? -7 : (Math.random() - 0.5) * 18));
          ctx.lineTo(6, -2 + (radius <= 4 ? 7 : (Math.random() - 0.5) * 18));
          ctx.lineTo(17, -2);
          ctx.stroke();
          ctx.strokeStyle = pal.volt;
          ctx.lineWidth = 2.0;
          ctx.stroke();
        } else if (tier === 2) {
          // T3 휴대용 플라즈마 돔
          for (let ring = 0; ring < 3; ring++) {
            ctx.save();
            ctx.rotate(t * (ring % 2 === 0 ? 2.4 : -3.1) + ring * 1.05);
            ctx.strokeStyle = pal.ink;
            ctx.lineWidth = 3.2;
            ctx.beginPath();
            ctx.ellipse(0, 0, 35 - ring * 5, 16 + ring * 4, 0, 0, Math.PI * 2);
            ctx.stroke();
            if (ring === 1) {
              ctx.strokeStyle = pal.volt;
              ctx.lineWidth = 1.4;
              ctx.stroke();
            }
            ctx.restore();
          }
          ctx.fillStyle = pal.volt;
          ctx.strokeStyle = pal.ink;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(0, 0, 9.5 + Math.sin(t * 16) * 1.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (tier === 3) {
          // T4 궤도 이온 포격기
          if (radius > 4) {
            const colW = 24;
            const colGrad = ctx.createLinearGradient(-colW, 0, colW, 0);
            colGrad.addColorStop(0, 'rgba(255, 202, 0, 0)');
            colGrad.addColorStop(0.5, pal.dark ? 'rgba(255, 225, 53, 0.14)' : 'rgba(255, 202, 0, 0.2)');
            colGrad.addColorStop(1, 'rgba(255, 202, 0, 0)');
            ctx.fillStyle = colGrad;
            ctx.fillRect(-colW, -y, colW * 2, y);
            ctx.strokeStyle = pal.dark ? 'rgba(255, 255, 255, 0.28)' : 'rgba(20, 20, 20, 0.16)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, -y); ctx.lineTo(0, -14);
            ctx.stroke();
          }

          ctx.save();
          ctx.rotate(t * 1.3);
          ctx.strokeStyle = pal.ink;
          ctx.lineWidth = 2.6;
          for (let i = 0; i < 4; i++) {
            const a = (i / 4) * Math.PI * 2;
            ctx.beginPath();
            ctx.arc(0, 0, 34, a + 0.2, a + Math.PI / 2 - 0.2);
            ctx.stroke();
          }
          ctx.restore();

          ctx.strokeStyle = pal.red;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(-44, 0); ctx.lineTo(-14, 0);
          ctx.moveTo(14, 0); ctx.lineTo(44, 0);
          ctx.moveTo(0, -44); ctx.lineTo(0, -14);
          ctx.moveTo(0, 14); ctx.lineTo(0, 44);
          ctx.stroke();

          ctx.fillStyle = pal.volt;
          ctx.strokeStyle = pal.ink;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(0, 0, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          if (radius > 4) {
            ctx.fillStyle = pal.inkSoft;
            ctx.font = '800 9px "JetBrains Mono", sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(`X:${Math.round(x)} Y:${Math.round(y)}`, 42, -26);
            ctx.fillStyle = pal.red;
            ctx.fillText('ION LOCK', 42, -15);
          }
        } else {
          // T5 태양열 제우스 코어: 12-Ray Solar Mandala + Zeus Lightning Core!
          ctx.save();
          ctx.rotate(t * 1.4);
          ctx.fillStyle = pal.volt;
          ctx.strokeStyle = '#141414';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          const rays = 12;
          for (let i = 0; i < rays * 2; i++) {
            const a = (i / (rays * 2)) * Math.PI * 2;
            const r = i % 2 === 0 ? 40 : 22;
            if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();

          ctx.save();
          ctx.rotate(-t * 2.6);
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.6;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.arc(0, 0, 26, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();

          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#141414';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.arc(0, 0, 13 + Math.sin(t * 16) * 1.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      ctx.restore();
    },

    // ================= AAA SCULPTED WEAPON-CLASS RANGE FIELD (ZERO CHEAP DASHED CIRCLES!) =================
    _drawWeaponRangeField(ctx, radius, weapon, eng, pal) {
      const fever = eng.feverActive;
      const t = eng.time;
      const path = weapon.pathId || 'palm';
      const tier = weapon.tier || 0;
      ctx.save();

      // 1. Subtle radial presence tint (Cached Offscreen Glow — ZERO createRadialGradient per frame!)
      let auraKey = pal.dark ? 'rf_dark' : 'rf_light';
      let auraStops = pal.dark
        ? [[0, 'rgba(243, 242, 236, 0)'], [0.84, 'rgba(243, 242, 236, 0.03)'], [1, 'rgba(243, 242, 236, 0.07)']]
        : [[0, 'rgba(20, 20, 20, 0)'], [0.84, 'rgba(20, 20, 20, 0.025)'], [1, 'rgba(20, 20, 20, 0.06)']];
      if (fever) {
        auraKey = 'rf_fever';
        auraStops = [[0, 'rgba(255, 202, 0, 0.02)'], [0.75, 'rgba(255, 202, 0, 0.09)'], [1, 'rgba(229, 56, 59, 0.16)']];
      } else if (path === 'spray') {
        if (tier === 2) {
          auraKey = 'rf_flame';
          auraStops = [[0, 'rgba(234, 88, 12, 0.01)'], [0.78, 'rgba(234, 88, 12, 0.08)'], [1, 'rgba(255, 202, 0, 0.03)']];
        } else if (tier >= 3) {
          auraKey = 'rf_ster';
          auraStops = [[0, 'rgba(0, 150, 199, 0.01)'], [0.78, 'rgba(16, 185, 129, 0.08)'], [1, 'rgba(0, 150, 199, 0.02)']];
        } else {
          auraKey = 'rf_mist';
          auraStops = [[0, 'rgba(0, 150, 199, 0.01)'], [0.78, 'rgba(0, 150, 199, 0.07)'], [1, 'rgba(0, 150, 199, 0.02)']];
        }
      } else if (path === 'palm' && tier >= 3) {
        auraKey = 'rf_palm';
        auraStops = [[0, 'rgba(255, 202, 0, 0.02)'], [0.78, 'rgba(255, 202, 0, 0.09)'], [1, 'rgba(217, 119, 6, 0.06)']];
      } else if (path === 'swatter' && tier >= 3) {
        auraKey = 'rf_swat';
        auraStops = [[0, 'rgba(16, 185, 129, 0.01)'], [0.8, 'rgba(16, 185, 129, 0.08)'], [1, 'rgba(255, 202, 0, 0.05)']];
      }
      const auraSp = this._getGlowSprite(auraKey, auraStops);
      ctx.drawImage(auraSp, -radius, -radius, radius * 2, radius * 2);

      // 2. Path-Specific Graphic Boundary Design!
      if (path === 'spray') {
        ctx.rotate(t * 0.45);
        ctx.strokeStyle = tier === 2 ? 'rgba(234, 88, 12, 0.45)' : tier >= 3 ? 'rgba(16, 185, 129, 0.45)' : 'rgba(0, 150, 199, 0.38)';
        ctx.lineWidth = tier >= 3 ? 2.6 : 2.2;
        ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const wobble = Math.sin(t * 3 + i * 1.3) * 3.5;
          ctx.beginPath();
          ctx.arc(0, 0, radius + wobble, a, a + 0.54);
          ctx.stroke();
        }
      } else if (path === 'zapper') {
        ctx.strokeStyle = fever ? 'rgba(229, 56, 59, 0.45)' : pal.inkSoft;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.save();
        ctx.rotate(t * (tier >= 3 ? 0.85 : 1.15));
        ctx.strokeStyle = fever ? pal.red : pal.ink;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(0, 0, radius, a - 0.24, a + 0.24);
          ctx.stroke();
        }
        ctx.restore();

        // Live crackling electric arcs around the perimeter!
        ctx.strokeStyle = tier >= 4 ? '#38bdf8' : pal.volt;
        ctx.lineWidth = 1.8;
        for (let k = 0; k < 2; k++) {
          const baseA = t * 3.2 + k * Math.PI + Math.sin(t * 17 + k) * 0.4;
          ctx.beginPath();
          for (let s = 0; s <= 4; s++) {
            const a = baseA + s * 0.09;
            const rJit = radius + (s === 0 || s === 4 ? 0 : (Math.random() - 0.5) * 9);
            const px = Math.cos(a) * rJit;
            const py = Math.sin(a) * rJit;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
      } else if (tier >= 3) {
        // Palm T4-T5 (Golden Mandala Compass) / Swatter T4-T5 (Emerald-Gold Blade Calipers)
        ctx.strokeStyle = fever ? 'rgba(229, 56, 59, 0.4)' : (path === 'palm' ? 'rgba(217, 119, 6, 0.42)' : 'rgba(16, 185, 129, 0.42)');
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.save();
        ctx.rotate(t * 0.35);
        ctx.strokeStyle = fever ? pal.red : (path === 'palm' ? '#d97706' : '#10b981');
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const tickLen = i % 3 === 0 ? 10 : 5;
          ctx.moveTo(Math.cos(a) * (radius - tickLen), Math.sin(a) * (radius - tickLen));
          ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
        }
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.rotate(-t * 0.9);
        ctx.strokeStyle = fever ? pal.red : pal.ink;
        ctx.lineWidth = 2.6;
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(0, 0, radius + 3, a - 0.22, a + 0.22);
          ctx.stroke();
        }
        ctx.restore();
      } else {
        // Palm T1-T3 / Swatter T1-T3: Hairline soft ring + 4 crisp minimalist rotating corner brackets
        ctx.strokeStyle = pal.inkFaint;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate(t * 0.65);
        ctx.strokeStyle = fever ? pal.red : (path === 'swatter' ? 'rgba(16, 185, 129, 0.55)' : pal.inkSoft);
        ctx.lineWidth = 2.1;
        ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(0, 0, radius, a - 0.19, a + 0.19);
          ctx.stroke();
        }
      }

      // 3. Overdrive Signature Serrated Energy Ticks
      if (fever) {
        ctx.save();
        ctx.rotate(-t * 2.2);
        ctx.strokeStyle = pal.red;
        ctx.lineWidth = 2.0;
        const spikes = 24;
        ctx.beginPath();
        for (let i = 0; i < spikes; i++) {
          const a = (i / spikes) * Math.PI * 2;
          const out = i % 2 === 0 ? 8 : 4;
          ctx.moveTo(Math.cos(a) * (radius + 2), Math.sin(a) * (radius + 2));
          ctx.lineTo(Math.cos(a) * (radius + 2 + out), Math.sin(a) * (radius + 2 + out));
        }
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    },

    // Interactive Event: Open Window Crack pouring a river of mosquitoes!
    _drawWindowBreach(ctx, breach, time, pal) {
      ctx.save();
      ctx.translate(breach.x, breach.y);
      const pulse = 1 + Math.sin(time * 10) * 0.12;
      ctx.strokeStyle = pal.red;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -48);
      ctx.lineTo(breach.dirX * 8, -20);
      ctx.lineTo(-breach.dirX * 4, 0);
      ctx.lineTo(breach.dirX * 10, 22);
      ctx.lineTo(0, 48);
      ctx.stroke();

      // Animated directional inflow chevrons (`» »`)
      for (let i = 0; i < 3; i++) {
        const off = ((time * 48 + i * 20) % 60) * breach.dirX;
        const alpha = 1 - Math.abs(off) / 60;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(off - 6 * breach.dirX, -10 * pulse);
        ctx.lineTo(off + 4 * breach.dirX, 0);
        ctx.lineTo(off - 6 * breach.dirX, 10 * pulse);
        ctx.stroke();
      }
      ctx.restore();
    },

    // Interactive Event: Spinning 220V Overcharge Capacitor Orb!
    _drawCapacitor(ctx, cap, time, pal) {
      ctx.save();
      ctx.translate(cap.x, cap.y);
      const pulse = 1 + Math.sin(time * 12 + cap.phase) * 0.1;

      // Outer dashed spark ring
      ctx.save();
      ctx.rotate(time * 3);
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, (cap.r + 7) * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Yellow-ink high-voltage sphere
      ctx.fillStyle = pal.volt;
      ctx.strokeStyle = '#141414';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, cap.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Bold lightning bolt inside + "220V" tag below
      ctx.fillStyle = '#141414';
      ctx.beginPath();
      ctx.moveTo(2, -10); ctx.lineTo(-7, 2); ctx.lineTo(-1, 2);
      ctx.lineTo(-3, 10); ctx.lineTo(7, -2); ctx.lineTo(1, -2);
      ctx.closePath();
      ctx.fill();

      ctx.font = '900 9px "JetBrains Mono", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = pal.ink;
      ctx.fillText('220V', 0, cap.r + 16);
      ctx.restore();
    },

    // Public Helper: Draw live crisp miniature mosquito portrait inside Codex cards!
    drawCodexPortrait(canvas, speciesId) {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = 92, h = 62;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const pal = this._palette();

      ctx.clearRect(0, 0, w, h);
      const mock = {
        type: speciesId,
        x: w * 0.52,
        y: h * 0.48,
        vx: 90,
        vy: -8,
        radius: speciesId === 'boss' ? 17 : speciesId === 'swarm' ? 9.5 : speciesId === 'fat' ? 14 : 12.5,
        hp: 100,
        maxHp: 100,
        wingPhase: 0.4,
        hoverPhase: 0.5,
        depthScale: speciesId === 'boss' ? 0.55 : 1.15,
        hitFlash: 0,
        electricShock: 0,
        dizzyTimer: 0,
        trail: [],
      };

      if (speciesId === 'boss') {
        ctx.save();
        ctx.translate(w * 0.52, h * 0.5);
        ctx.scale(0.56, 0.56);
        mock.x = 0; mock.y = 0;
        this._drawBoss(ctx, mock, 1.0, pal);
        ctx.restore();
      } else if (speciesId === 'swarm') {
        for (const [ox, oy] of [[-14, -6], [6, 8], [16, -9]]) {
          this._drawFlyingMosquito(ctx, { ...mock, x: w * 0.5 + ox, y: h * 0.46 + oy, radius: 7.5 }, 1.0, pal);
        }
      } else {
        this._drawFlyingMosquito(ctx, mock, 1.0, pal);
      }
    },

    // Public Helper: Draw live crisp miniature weapon illustration for any of the 4 Paths x 5 Tiers!
    drawWeaponThumb(canvas, tierIdx, pathId = null) {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (!canvas._baseW) {
        canvas._baseW = Number(canvas.getAttribute('width')) || canvas.clientWidth || 66;
        canvas._baseH = Number(canvas.getAttribute('height')) || canvas.clientHeight || 54;
      }
      const w = canvas._baseW;
      const h = canvas._baseH;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const pal = this._palette();
      const tiers = window.ZAP.State ? window.ZAP.State.getWeaponTiers(pathId) : window.ZAP.CONFIG.WEAPON_TIERS;
      const clampedTier = Math.max(0, Math.min(tiers.length - 1, tierIdx || 0));
      const weapon = tiers[clampedTier];
      if (!weapon) return;

      ctx.clearRect(0, 0, w, h);
      const fakeEng = {
        time: 0.6,
        feverActive: false,
        mouse: { vx: 0, vy: 0, speed: 0, slapAnim: 0 },
      };
      const baseSc = Math.min(w / 66, h / 54);
      const p = weapon.pathId || 'palm';
      const needsLift = (p === 'swatter' && (clampedTier === 0 || clampedTier === 1)) || (p === 'zapper' && clampedTier <= 1);
      ctx.save();
      ctx.translate(w * 0.5, needsLift ? h * 0.43 : h * 0.52);
      const scaleByTier = p === 'palm'
        ? [0.68, 0.56, 0.44, 0.48, 0.44]
        : p === 'swatter'
          ? [0.50, 0.48, 0.48, 0.48, 0.46]
          : p === 'spray'
            ? [0.60, 0.52, 0.48, 0.54, 0.48]
            : [0.48, 0.50, 0.52, 0.48, 0.46];
      const sc = (scaleByTier[clampedTier] || 0.5) * baseSc;
      ctx.scale(sc, sc);
      this._drawWeaponCursor(ctx, 0, 0, 0, weapon, fakeEng, pal);
      ctx.restore();
    },
  };

  window.ZAP.Renderer = Renderer;
})();
