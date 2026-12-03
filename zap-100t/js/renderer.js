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
    'ZONE 01 // BEDROOM',
    'ZONE 02 // HAN RIVER',
    'ZONE 03 // WETLAND',
    'ZONE 04 // AMAZON',
    'ZONE 05 // STRATOSPHERE',
    'ZONE 06 // PLANETARY',
  ];

  const Renderer = {
    canvas: null,
    ctx: null,
    dpr: 1,
    _gridCanvas: null,
    _gridKey: '',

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
      this.ctx = canvas.getContext('2d');
      this.resize();
    },

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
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
        ctx.fillText(ZONE_CODES[stage.id] || ZONE_CODES[0], w * 0.5, h - 14);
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

      // 4. Orbital Plasma Beams & Sculpted Tier 7+ Vertical Sky-Ion Strikes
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
      const fastSwarm = mCount > 55;
      const fastNormal = mCount > 105;
      for (let i = 0; i < mCount; i++) {
        const m = eng.mosquitoes[i];
        if (m.type === 'boss') continue;
        if ((fastSwarm && m.type === 'swarm') || (fastNormal && m.type === 'normal')) this._drawFastSwarmMosquito(ctx, m, pal);
        else this._drawFlyingMosquito(ctx, m, eng.time, pal);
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

      // 15. Elastic Pop-In Comic Typography!
      for (const t of eng.texts) {
        const alpha = Math.max(0, t.life / t.maxLife);
        // Elastic pop-in curve: 0.45 -> 1.24 -> 1.0 in first 85ms!
        const age = t.age || 0;
        let popScale = 1;
        if (age < 0.05) popScale = 0.5 + (age / 0.05) * 0.74;
        else if (age < 0.11) popScale = 1.24 - ((age - 0.05) / 0.06) * 0.24;

        ctx.save();
        ctx.translate(t.x, t.y);
        if (t.rot) ctx.rotate(t.rot);
        ctx.scale(popScale, popScale);
        ctx.globalAlpha = Math.min(1, alpha * 1.45);
        ctx.textAlign = 'center';
        ctx.font = t.isComic
          ? `900 ${t.size}px "Noto Sans KR", sans-serif`
          : `800 ${t.size}px "JetBrains Mono", "Noto Sans KR", sans-serif`;
        const isBrightText = t.color === '#ffca00' || t.color === '#ffe135' || t.color === '#d97706';
        ctx.lineWidth = t.isComic ? 4.2 : 2.8;
        ctx.strokeStyle = isBrightText ? '#141414' : pal.surface;
        ctx.lineJoin = 'round';
        ctx.strokeText(t.text, 0, 0);
        ctx.fillStyle = t.color === '#141414' ? pal.ink : t.color;
        ctx.fillText(t.text, 0, 0);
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
      if (mk.kind === 'boss_crater') {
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

    // T3 Bug Spray: Billowing Cyan Watercolor Toxic Mist Cloud
    _drawSprayCloud(ctx, sc, time, pal) {
      const a = Math.max(0, Math.min(1, sc.life / sc.maxLife));
      const fade = a < 0.35 ? a / 0.35 : 1;
      ctx.save();
      ctx.translate(sc.x, sc.y);
      ctx.globalAlpha = fade * (pal.dark ? 0.36 : 0.42);
      const grad = ctx.createRadialGradient(0, 0, sc.r * 0.1, 0, 0, sc.r);
      grad.addColorStop(0, 'rgba(0, 150, 199, 0.34)');
      grad.addColorStop(0.65, 'rgba(56, 189, 248, 0.16)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, sc.r, 0, Math.PI * 2);
      ctx.fill();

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

    // UV Lamp with Smooth Expanding UV Light Ripples (ZERO cheap dashed circles!)
    _drawUVLamp(ctx, lamp, time, pal) {
      const maxR = lamp.radius * 0.68;
      ctx.save();
      const grad = ctx.createRadialGradient(lamp.x, lamp.y, 4, lamp.x, lamp.y, maxR);
      grad.addColorStop(0, 'rgba(124, 58, 237, 0.16)');
      grad.addColorStop(0.6, 'rgba(124, 58, 237, 0.05)');
      grad.addColorStop(1, 'rgba(124, 58, 237, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(lamp.x, lamp.y, maxR, 0, Math.PI * 2);
      ctx.fill();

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

    // Mosquito Coil with Swirling Emerald Smoke Ribbons (ZERO cheap dashed circles!)
    _drawCoil(ctx, coil, pal) {
      ctx.save();
      ctx.translate(coil.x, coil.y);
      const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, coil.radius);
      grad.addColorStop(0, 'rgba(16, 185, 129, 0.15)');
      grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, coil.radius, 0, Math.PI * 2);
      ctx.fill();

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
    _drawFlyingMosquito(ctx, m, time, pal) {
      const hoverY = Math.sin(m.hoverPhase) * 3.8;
      const drawX = m.x;
      const drawY = m.y + hoverY;
      const facingLeft = m.vx < -4;
      const tilt = Math.max(-0.28, Math.min(0.28, m.vy * 0.002));

      // 1. Subtle dashed airborne flight trail (`- - -`)
      if (m.trail && m.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = m.type === 'golden' ? 'rgba(245, 158, 11, 0.45)' : m.type === 'bomb' ? 'rgba(229, 56, 59, 0.35)' : pal.inkSoft;
        ctx.lineWidth = m.type === 'golden' ? 1.6 : 0.95;
        ctx.setLineDash([3, 5]);
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.moveTo(m.trail[0].x, m.trail[0].y);
        for (let i = 1; i < m.trail.length; i++) ctx.lineTo(m.trail[i].x, m.trail[i].y);
        ctx.lineTo(drawX, drawY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Tactical Bomb-on-Boss 6.5x Blast-Zone Preview Ring when a Boss is active!
      if (m.type === 'bomb' && window.ZAP.Engine.boss && !window.ZAP.Engine.boss.dead) {
        const boss = window.ZAP.Engine.boss;
        const inRange = Math.hypot(boss.x - drawX, boss.y - drawY) <= 135 + boss.radius;
        ctx.save();
        ctx.translate(drawX, drawY);
        ctx.strokeStyle = inRange ? pal.red : 'rgba(229, 56, 59, 0.34)';
        ctx.lineWidth = inRange ? 2.4 : 1.3;
        ctx.setLineDash(inRange ? [8, 5] : [5, 7]);
        ctx.beginPath();
        ctx.arc(0, 0, 135, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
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

      // 2. Distant soft floor shadow far below (+30px) for genuine floating height
      ctx.save();
      ctx.fillStyle = pal.airShadow;
      const shadowScale = 0.85 - Math.sin(m.hoverPhase) * 0.08;
      ctx.beginPath();
      ctx.ellipse(drawX + 3, m.y + 30, m.radius * 0.8 * shadowScale, m.radius * 0.2 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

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
        // Thin waist + volatile yellow-black banded abdomen!
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-1.4, -1.4);
        ctx.bezierCurveTo(-7.2, -2.4, -14.5, 0.8, -17.6, 5.4);
        ctx.bezierCurveTo(-13.2, 6.6, -6.2, 4.4, -1.4, 1.2);
        ctx.closePath();
        ctx.clip();
        ctx.fillStyle = pal.volt;
        ctx.fillRect(-19, -5, 20, 14);
        ctx.fillStyle = '#141414';
        ctx.fillRect(-13, -5, 2.8, 14);
        ctx.fillRect(-7.5, -5, 2.8, 14);
        ctx.restore();
        ctx.strokeStyle = pal.red;
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        ctx.moveTo(-1.4, -1.4);
        ctx.bezierCurveTo(-7.2, -2.4, -14.5, 0.8, -17.6, 5.4);
        ctx.bezierCurveTo(-13.2, 6.6, -6.2, 4.4, -1.4, 1.2);
        ctx.closePath();
        ctx.stroke();
      } else {
        // True needle-slender segmented mosquito abdomen (long & graceful!)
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

        // Crisp fine abdominal segment bands (classic mosquito stripes)
        ctx.strokeStyle = m.type === 'golden' ? '#fef3c7' : pal.surface;
        ctx.lineWidth = 0.85;
        const bands = [
          [-4.8, -0.7, -5.6, 1.7],
          [-8.2, 0.3, -9.0, 2.7],
          [-11.6, 1.5, -12.3, 3.6],
          [-14.6, 2.8, -15.1, 4.3],
        ];
        ctx.beginPath();
        for (const b of bands) {
          ctx.moveTo(b[0], b[1]); ctx.lineTo(b[2], b[3]);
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

        // Crisp Golden PARRY Timing Ring + Counter Cue around Boss during Dash Telegraph!
        const teleRatio = Math.max(0, Math.min(1, m.dashTelegraph / 0.6));
        const parryR = m.radius * (1.2 + teleRatio * 0.85);
        ctx.save();
        ctx.translate(drawX, drawY);
        ctx.strokeStyle = '#ffca00';
        ctx.lineWidth = 3.2;
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        ctx.arc(0, 0, parryR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#141414';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, parryR + 2.2, 0, Math.PI * 2);
        ctx.stroke();

        // Compact high-contrast Paper & Ink COUNTER! cue pill above boss
        const isEn = window.ZAP.I18N && window.ZAP.I18N.getLang() === 'en';
        const cueLabel = isEn ? 'COUNTER! CLICK' : '카운터! 클릭';
        const pillY = -m.radius * 1.48 - 10;
        ctx.font = '900 10.5px "JetBrains Mono", "Noto Sans KR", sans-serif';
        const tw = ctx.measureText(cueLabel).width + 14;
        ctx.fillStyle = '#ffca00';
        ctx.strokeStyle = '#141414';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-tw / 2, pillY - 10, tw, 19, 5);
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

      ctx.save();
      ctx.translate(x, y);

      // Custom Sculpted Weapon-Class Range Field (ZERO cheap dashed debug circles!)
      if (radius > 4) {
        this._drawWeaponRangeField(ctx, radius, weapon, eng, pal);
        // Subtle Peripheral "Pulse Ready" Glint OR Live Recharge Arc right on the Cursor Ring!
        if (eng.mode === 'playing') {
          const empCd = Math.max(0.01, window.ZAP.State.getStats().empCooldown);
          if (eng.empTimer <= 0) {
            ctx.save();
            ctx.rotate(eng.time * 0.9);
            const rr = radius + 4;
            const gCol = weapon.tier >= 3 ? pal.volt : pal.red;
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
            ctx.strokeStyle = weapon.tier >= 3 ? pal.volt : pal.red;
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

      if (weapon.tier === 0) {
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
      } else if (weapon.tier === 1) {
        // Fast-swipe comic motion swoosh arc behind plastic swatter!
        if (eng.mouse.speed > 18) {
          ctx.save();
          const swAng = Math.atan2(eng.mouse.vy, eng.mouse.vx) + Math.PI;
          ctx.strokeStyle = pal.inkSoft;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(0, 0, 42, swAng - 0.6, swAng + 0.6);
          ctx.stroke();
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.arc(0, 0, 50, swAng - 0.4, swAng + 0.4);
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
        ctx.roundRect(-24, -29, 48, 46, 9);
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = pal.surface;
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(-3.5, 17); ctx.lineTo(3.5, 17);
        ctx.lineTo(5.5, 58); ctx.quadraticCurveTo(0, 64, -5.5, 58);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pal.paper;
        ctx.beginPath();
        ctx.arc(0, 54, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#10b981';
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-24, -29, 48, 46, 9);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pal.paper;
        ctx.beginPath();
        ctx.roundRect(-18.5, -23.5, 37, 35, 5);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        for (let gx = -12; gx <= 12; gx += 6) { ctx.moveTo(gx, -23.5); ctx.lineTo(gx, 11.5); }
        for (let gy = -17.5; gy <= 6; gy += 6) { ctx.moveTo(-18.5, gy); ctx.lineTo(18.5, gy); }
        ctx.stroke();
      } else if (weapon.tier === 2) {
        // Bespoke Watercolor Aerosol Mist Plume (ZERO cheap dashed pie-slice!)
        ctx.save();
        const mistGrad = ctx.createRadialGradient(-28, -28, 4, -26, -26, 36);
        mistGrad.addColorStop(0, 'rgba(0, 150, 199, 0.22)');
        mistGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.11)');
        mistGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = mistGrad;
        ctx.beginPath();
        ctx.arc(-28, -28, 36, 0, Math.PI * 2);
        ctx.fill();

        const puffs = [[-16, -20, 4.2], [-27, -28, 5.5], [-39, -33, 6.2], [-24, -18, 3.6], [-34, -22, 4.4], [-42, -24, 3.8]];
        ctx.strokeStyle = 'rgba(0, 150, 199, 0.42)';
        ctx.lineWidth = 1.1;
        for (let i = 0; i < puffs.length; i++) {
          const [px, py, pr] = puffs[i];
          const drift = Math.sin(eng.time * 9 + i * 1.7) * 2.2;
          ctx.beginPath();
          ctx.arc(px + drift, py - drift * 0.6, pr * (0.9 + slap * 0.25), 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();

        ctx.save();
        ctx.translate(10, 12);
        ctx.rotate(-0.42 - slap * 0.12);
        ctx.fillStyle = pal.shadow;
        ctx.beginPath();
        ctx.roundRect(-9, -15, 24, 44, 5);
        ctx.fill();

        ctx.fillStyle = pal.surface;
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(-12, -16, 24, 42, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pal.cyan;
        ctx.fillRect(-11, -5, 22, 16);
        ctx.fillStyle = pal.ink;
        ctx.fillRect(-11, 12, 22, 4);
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 7px "JetBrains Mono", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('KILL', 0, 5.5);

        ctx.fillStyle = pal.surface;
        ctx.beginPath();
        ctx.arc(0, -16, 11.5, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        const pressY = slap * 2.5;
        ctx.fillStyle = pal.red;
        ctx.beginPath();
        ctx.roundRect(-4.5, -31 + pressY, 9, 8, 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-3.5, -27 + pressY, 1.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (weapon.tier === 3) {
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

        // Crisp "220V" stencil badge on handle!
        ctx.fillStyle = pal.volt;
        ctx.font = '900 6px "JetBrains Mono", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('220V', 0, 39.5 + 24);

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

        if (Math.random() < 0.7) {
          const sx = (Math.random() - 0.5) * 26;
          const sy = -6 + (Math.random() - 0.5) * 32;
          ctx.strokeStyle = pal.ink;
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + (Math.random() - 0.5) * 18, sy + (Math.random() - 0.5) * 18);
          ctx.stroke();
          ctx.strokeStyle = pal.volt;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      } else if (weapon.tier === 4) {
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
        ctx.lineTo(-6, -2 + (Math.random() - 0.5) * 18);
        ctx.lineTo(6, -2 + (Math.random() - 0.5) * 18);
        ctx.lineTo(17, -2);
        ctx.stroke();
        ctx.strokeStyle = pal.volt;
        ctx.lineWidth = 2.0;
        ctx.stroke();
      } else if (weapon.tier === 5) {
        for (let ring = 0; ring < 3; ring++) {
          ctx.save();
          ctx.rotate(eng.time * (ring % 2 === 0 ? 2.4 : -3.1) + ring * 1.05);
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
        ctx.arc(0, 0, 9.5 + Math.sin(eng.time * 16) * 1.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (weapon.tier === 6) {
        // ---- TIER 7: 궤도 이온 포격기 (Sculpted Soft Radiant Sky-Beam Column!) ----
        if (radius > 4) {
          const colW = 24;
          const colGrad = ctx.createLinearGradient(-colW, 0, colW, 0);
          colGrad.addColorStop(0, 'rgba(255, 202, 0, 0)');
          colGrad.addColorStop(0.5, pal.dark ? 'rgba(255, 225, 53, 0.14)' : 'rgba(255, 202, 0, 0.2)');
          colGrad.addColorStop(1, 'rgba(255, 202, 0, 0)');
          ctx.fillStyle = colGrad;
          ctx.fillRect(-colW, -y, colW * 2, y);
          // Delicate central laser sighting hairline
          ctx.strokeStyle = pal.dark ? 'rgba(255, 255, 255, 0.28)' : 'rgba(20, 20, 20, 0.16)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, -y); ctx.lineTo(0, -14);
          ctx.stroke();
        }

        ctx.save();
        ctx.rotate(eng.time * 1.3);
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
      } else if (weapon.tier === 7) {
        // ---- TIER 8: 성층권 전자기 링 (Counter-Rotating Dual EMP Ring + 4 Tesla Electrodes!) ----
        ctx.save();
        ctx.rotate(eng.time * 1.8);
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.arc(0, 0, 36, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = pal.cyan;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([12, 8]);
        ctx.stroke();
        ctx.setLineDash([]);

        // 4 Electrode pods arcing around the ring
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2;
          const ex = Math.cos(a) * 36;
          const ey = Math.sin(a) * 36;
          ctx.fillStyle = pal.volt;
          ctx.strokeStyle = pal.ink;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ex, ey, 6.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();

        // Inner counter-rotating octagon
        ctx.save();
        ctx.rotate(-eng.time * 2.5);
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          if (i === 0) ctx.moveTo(Math.cos(a) * 20, Math.sin(a) * 20);
          else ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = pal.cyan;
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (weapon.tier === 8) {
        // ---- TIER 9: 반물질 살충 블랙홀 (Pitch-Black Singularity + Tilted Accretion Disk + Gravity Spiral!) ----
        // Swirling gravitational pull arcs
        ctx.save();
        ctx.rotate(-eng.time * 3.2);
        ctx.strokeStyle = pal.inkSoft;
        ctx.lineWidth = 1.6;
        for (let i = 0; i < 4; i++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath();
          ctx.arc(10, 0, 28, 0.2, 1.55);
          ctx.stroke();
        }
        ctx.restore();

        // Tilted bright violet-white accretion ring
        ctx.save();
        ctx.rotate(-0.32 + Math.sin(eng.time * 2) * 0.08);
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, 38, 12, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#a78bfa';
        ctx.lineWidth = 2.6;
        ctx.stroke();
        ctx.restore();

        // Pitch-black singularity event horizon
        ctx.fillStyle = '#09090b';
        ctx.strokeStyle = pal.volt;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        // ---- TIER 10: 태양열 멸종 코어 (12-Ray Geometric Solar Mandala!) ----
        ctx.save();
        ctx.rotate(eng.time * 1.4);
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

        // Counter-rotating crimson inner corona ring
        ctx.save();
        ctx.rotate(-eng.time * 2.6);
        ctx.strokeStyle = pal.red;
        ctx.lineWidth = 2.6;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Blazing white-ink sun core
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#141414';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, 13 + Math.sin(eng.time * 16) * 1.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    },

    // ================= AAA SCULPTED WEAPON-CLASS RANGE FIELD (ZERO CHEAP DASHED CIRCLES!) =================
    _drawWeaponRangeField(ctx, radius, weapon, eng, pal) {
      const fever = eng.feverActive;
      const t = eng.time;
      ctx.save();

      // 1. Subtle radial presence tint (super clean paper wash — heavier golden aura in Overdrive!)
      const grad = ctx.createRadialGradient(0, 0, radius * 0.25, 0, 0, radius);
      if (fever) {
        grad.addColorStop(0, 'rgba(255, 202, 0, 0.02)');
        grad.addColorStop(0.75, 'rgba(255, 202, 0, 0.09)');
        grad.addColorStop(1, 'rgba(229, 56, 59, 0.16)');
      } else if (weapon.tier === 2) {
        grad.addColorStop(0, 'rgba(0, 150, 199, 0.01)');
        grad.addColorStop(0.78, 'rgba(0, 150, 199, 0.07)');
        grad.addColorStop(1, 'rgba(0, 150, 199, 0.02)');
      } else if (weapon.tier >= 8) {
        grad.addColorStop(0, 'rgba(124, 58, 237, 0.06)');
        grad.addColorStop(0.8, 'rgba(20, 20, 20, 0.05)');
        grad.addColorStop(1, 'rgba(20, 20, 20, 0)');
      } else {
        grad.addColorStop(0, 'rgba(20, 20, 20, 0)');
        grad.addColorStop(0.84, pal.dark ? 'rgba(243, 242, 236, 0.03)' : 'rgba(20, 20, 20, 0.025)');
        grad.addColorStop(1, pal.dark ? 'rgba(243, 242, 236, 0.07)' : 'rgba(20, 20, 20, 0.06)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();

      // 2. Tier-Specific Graphic Boundary Design!
      if (weapon.tier <= 1) {
        // Tier 1-2 (맨손 / 파리채): Hairline soft ring + 4 crisp minimalist rotating corner brackets
        ctx.strokeStyle = pal.inkFaint;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate(t * 0.55);
        ctx.strokeStyle = fever ? pal.red : pal.inkSoft;
        ctx.lineWidth = 2.0;
        ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(0, 0, radius, a - 0.18, a + 0.18);
          ctx.stroke();
        }
      } else if (weapon.tier === 2) {
        // Tier 3 (살충 스프레이): Organic breathing mist vapor arcs!
        ctx.rotate(t * 0.4);
        ctx.strokeStyle = 'rgba(0, 150, 199, 0.36)';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const wobble = Math.sin(t * 3 + i * 1.3) * 3.5;
          ctx.beginPath();
          ctx.arc(0, 0, radius + wobble, a, a + 0.52);
          ctx.stroke();
        }
      } else if (weapon.tier <= 5) {
        // Tier 4-6 (전기모기채 / 테슬라채 / 플라즈마 돔): Sleek double electromagnetic ring + dancing perimeter sparks!
        ctx.strokeStyle = fever ? 'rgba(229, 56, 59, 0.45)' : pal.inkSoft;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();

        // 4 Rotating solid high-voltage accent segments
        ctx.save();
        ctx.rotate(t * 1.1);
        ctx.strokeStyle = fever ? pal.red : pal.ink;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(0, 0, radius, a - 0.25, a + 0.25);
          ctx.stroke();
        }
        ctx.restore();

        // Live crackling micro-arcs hugging the circumference!
        ctx.strokeStyle = pal.volt;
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
      } else {
        // Tier 7-10 (궤도 이온포 / 전자기 링 / 블랙홀 / 태양 코어): Precision Architectural Drafting Compass!
        ctx.strokeStyle = fever ? 'rgba(229, 56, 59, 0.35)' : pal.inkSoft;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();

        // Precision degree ticks every 30°
        ctx.save();
        ctx.rotate(t * 0.25);
        ctx.strokeStyle = fever ? pal.red : pal.inkSoft;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const tickLen = i % 3 === 0 ? 9 : 4.5;
          ctx.moveTo(Math.cos(a) * (radius - tickLen), Math.sin(a) * (radius - tickLen));
          ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
        }
        ctx.stroke();
        ctx.restore();

        // Counter-rotating bold technical caliper arcs (clean solid beveled geometry!)
        ctx.save();
        ctx.rotate(-t * 0.85);
        ctx.strokeStyle = fever ? pal.red : pal.ink;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'butt';
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(0, 0, radius + 3, a - 0.22, a + 0.22);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3. Overdrive Signature Serrated Energy Ticks (Replaces cheap red dashed circle!)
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

    // Public Helper: Draw live crisp miniature weapon illustration inside the 7-Tier Roadmap!
    drawWeaponThumb(canvas, tierIdx) {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = 66, h = 54;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const pal = this._palette();
      const weapon = window.ZAP.CONFIG.WEAPON_TIERS[tierIdx];
      if (!weapon) return;

      ctx.clearRect(0, 0, w, h);
      const fakeEng = {
        time: 0.6,
        feverActive: false,
        mouse: { vx: 0, vy: 0, speed: 0, slapAnim: 0 },
      };
      ctx.save();
      ctx.translate(w / 2, tierIdx === 1 || tierIdx === 3 || tierIdx === 4 ? h * 0.44 : h * 0.52);
      const scaleMap = [0.68, 0.52, 0.62, 0.48, 0.5, 0.54, 0.48, 0.46, 0.48, 0.45];
      const sc = scaleMap[tierIdx] || 0.5;
      ctx.scale(sc, sc);
      this._drawWeaponCursor(ctx, 0, 0, 0, weapon, fakeEng, pal);
      ctx.restore();
    },
  };

  window.ZAP.Renderer = Renderer;
})();
