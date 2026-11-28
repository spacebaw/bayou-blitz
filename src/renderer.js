// Modern HD Atmospheric Bayou Renderer (Native 1440x810 Retina/HD)
// Features painted horror sky, smooth sculpted terrain & cypress root loops,
// multi-layer volumetric mist, gnarled cypress trees with swaying Spanish moss,
// sunken bayou cabins, reflective swamp water, blooming lightning & dynamic lighting.
import { getGroundY, isInPit } from './physics.js';
import {
  drawNutriaHD,
  drawBoudinHD,
  drawZombieGatorHD,
  drawSwampBatHD,
  drawSkeleHandHD,
  drawBounceToadHD,
  drawLanternHD,
  drawGhostGatorHD,
  drawBansheeHD,
  drawRougarouBossHD,
  drawSmokerShrineHD,
} from './art.js';

export const VIEW_W = 480;
export const VIEW_H = 270;
export const HD_SCALE = 3; // 480x270 logical -> 1440x810 crisp HD!

export class BayouRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';

    // Half-res smooth lighting canvas (720x405 -> buttery smooth volumetric gradients at 60fps!)
    this.lightW = 720;
    this.lightH = 405;
    this.lightCanvas = document.createElement('canvas');
    this.lightCanvas.width = this.lightW;
    this.lightCanvas.height = this.lightH;
    this.lightCtx = this.lightCanvas.getContext('2d');

    // Load generated painted art assets for all 3 zones (with graceful procedural fallbacks)
    const loadSky = (src) => {
      const entry = { img: new Image(), loaded: false };
      entry.img.onload = () => { entry.loaded = true; };
      entry.img.src = src;
      return entry;
    };
    this.skies = {
      act1: loadSky('./assets/bayou-sky.jpg'),
      act2: loadSky('./assets/manchac-sky.jpg'),
      act3: loadSky('./assets/bloodmoon-sky.jpg'),
    };

    this.jumpscareImg = new Image();
    this.jumpscareLoaded = false;
    this.jumpscareImg.onload = () => { this.jumpscareLoaded = true; };
    this.jumpscareImg.src = './assets/jumpscare-gator.jpg';

    // Multi-depth rain streaks (far misty rain + near fast bright rain)
    this.raindrops = [];
    for (let i = 0; i < 165; i++) {
      const near = i > 105;
      this.raindrops.push({
        x: Math.random() * VIEW_W,
        y: Math.random() * VIEW_H,
        len: near ? 12 + Math.random() * 10 : 6 + Math.random() * 6,
        speed: near ? 310 + Math.random() * 140 : 190 + Math.random() * 80,
        alpha: near ? 0.36 : 0.16,
        width: near ? 1.25 : 0.7,
      });
    }

    // Drifting ghostly swamp fireflies
    this.fireflies = [];
    for (let i = 0; i < 32; i++) {
      this.fireflies.push({
        x: Math.random() * 4800,
        y: 65 + Math.random() * 165,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 1.4,
      });
    }

    // Blinking crimson eyes peering from deep cypress shadows
    this.bgEyes = [];
    for (let i = 0; i < 24; i++) {
      this.bgEyes.push({
        x: 140 + i * 235 + ((i * 73) % 85),
        y: 72 + ((i * 47) % 102),
        phase: i * 1.7,
      });
    }

    // Storm & Lightning state
    this.lightningAlpha = 0;
    this.lightningTimer = 2.6;
    this.lightningBolt = null;
    this.rougarouReveal = 0;
  }

  triggerLightning(audio, shakeCb, strong = false) {
    this.lightningAlpha = strong ? 1.0 : 0.88;
    this.rougarouReveal = strong ? 0.65 : 0.34;

    const startX = 65 + Math.random() * (VIEW_W - 130);
    const segments = [];
    let cx = startX;
    let cy = 0;
    while (cy < VIEW_H * 0.76) {
      const nx = cx + (Math.random() - 0.5) * 32;
      const ny = cy + 14 + Math.random() * 18;
      segments.push({ x1: cx, y1: cy, x2: nx, y2: ny, main: true });
      if (Math.random() < 0.42) {
        const bx = cx + (Math.random() - 0.5) * 48;
        const by = cy + 18 + Math.random() * 20;
        segments.push({ x1: cx, y1: cy, x2: bx, y2: by, main: false });
        if (Math.random() < 0.4) {
          segments.push({
            x1: bx,
            y1: by,
            x2: bx + (Math.random() - 0.5) * 28,
            y2: by + 12 + Math.random() * 12,
            main: false,
          });
        }
      }
      cx = nx;
      cy = ny;
    }
    this.lightningBolt = segments;
    if (audio) audio.playThunder(strong ? 1.15 : 0.8);
    if (shakeCb) shakeCb(strong ? 5.5 : 3.2);
  }

  updateAtmosphere(dt, audio, shakeCb, chaseActive) {
    for (let i = 0; i < this.raindrops.length; i++) {
      const r = this.raindrops[i];
      r.x -= r.speed * 0.34 * dt;
      r.y += r.speed * dt;
      if (r.y > VIEW_H + 10) {
        r.y = -14;
        r.x = Math.random() * (VIEW_W + 100);
      }
      if (r.x < -24) r.x += VIEW_W + 70;
    }

    if (this.lightningAlpha > 0) {
      this.lightningAlpha = Math.max(0, this.lightningAlpha - dt * 3.1);
      if (this.lightningAlpha < 0.16) this.lightningBolt = null;
    }
    if (this.rougarouReveal > 0) {
      this.rougarouReveal = Math.max(0, this.rougarouReveal - dt);
    }

    this.lightningTimer -= dt * (chaseActive ? 1.9 : 1.0);
    if (this.lightningTimer <= 0) {
      this.triggerLightning(audio, shakeCb, chaseActive || Math.random() < 0.38);
      this.lightningTimer = (chaseActive ? 2.2 : 4.2) + Math.random() * (chaseActive ? 2.6 : 5.0);
    }
  }

  render(state) {
    const {
      level,
      player,
      camX,
      camY,
      shakeX,
      shakeY,
      time,
      boudinCount,
      lives = 3,
      maxLives = 3,
      scatteredBoudin,
      particles,
      ghostGator,
      jumpscareTimer,
      bannerTimer,
      chaseActive,
      smokerSpin,
    } = state;

    const ctx = this.ctx;
    const safeT = Math.max(0, time);
    const vx = camX + shakeX;
    const vy = camY + shakeY;

    ctx.save();
    ctx.scale(HD_SCALE, HD_SCALE);

    // 1. PAINTED BAYOU SKY, BLOOD MOON & MULTI-LAYER PARALLAX SWAMP
    this.drawSkyAndParallax(ctx, level, vx, vy, safeT);

    // 2. WORLD SPACE SCENE
    ctx.save();
    ctx.translate(-vx, -vy);

    // Back side of sculpted Cypress Root Loops
    this.drawLoops(ctx, level, vx, false, safeT);

    // Sculpted muddy bayou terrain + grass & roots
    this.drawTerrain(ctx, level, vx, vy, safeT);

    // Weathered boardwalks & high canopy bridges
    this.drawPlatforms(ctx, level, vx, safeT);

    // Glowing Crawfish Steam Speed Pads
    this.drawSpeedPads(ctx, level, vx, safeT);

    // Hanging Bayou Oil Lantern Checkpoints
    for (let i = 0; i < level.checkpoints.length; i++) {
      const cp = level.checkpoints[i];
      if (cp.x < vx - 40 || cp.x > vx + VIEW_W + 40) continue;
      drawLanternHD(ctx, cp, safeT);
    }

    // Cast-Iron Boudin Smoker Shrine
    if (level.goal.x > vx - 70 && level.goal.x < vx + VIEW_W + 70) {
      drawSmokerShrineHD(ctx, level.goal, safeT, smokerSpin);
    }

    // Bioluminescent Swamp Toad Springs
    for (let i = 0; i < level.springs.length; i++) {
      const s = level.springs[i];
      if (s.x < vx - 30 || s.x > vx + VIEW_W + 30) continue;
      drawBounceToadHD(ctx, s, safeT);
    }

    // Swamp Horrors (Zombie Gators, Bats, Skeletal Hands)
    for (let i = 0; i < level.enemies.length; i++) {
      const e = level.enemies[i];
      if (!e.alive) continue;
      if (e.x < vx - 55 || e.x > vx + VIEW_W + 55) continue;
      if (e.type === 'gator') drawZombieGatorHD(ctx, e, safeT);
      else if (e.type === 'bat') drawSwampBatHD(ctx, e, safeT);
      else if (e.type === 'hand') drawSkeleHandHD(ctx, e, safeT);
    }

    // Glowing Golden Boudin Balls
    for (let i = 0; i < level.boudin.length; i++) {
      const b = level.boudin[i];
      if (b.collected || b.x < vx - 24 || b.x > vx + VIEW_W + 24) continue;
      drawBoudinHD(ctx, b.x, b.y, safeT, false);
    }
    for (let i = 0; i < scatteredBoudin.length; i++) {
      const b = scatteredBoudin[i];
      if (b.x < vx - 24 || b.x > vx + VIEW_W + 24) continue;
      if (b.life < 1.5 && Math.floor(safeT * 18) % 2 === 0) continue;
      drawBoudinHD(ctx, b.x, b.y, safeT, true);
    }

    // HD Articulated Louisiana Nutria Rat
    drawNutriaHD(ctx, player, safeT);

    // Front moss/vine rim of Cypress Root Loops
    this.drawLoops(ctx, level, vx, true, safeT);

    // Zone Climax Pursuit Boss (Ghost Gator / Manchac Banshee / Bloodmoon Rougarou)
    if (ghostGator && ghostGator.active) {
      if (level.bossType === 'banshee') drawBansheeHD(ctx, ghostGator, safeT);
      else if (level.bossType === 'rougarou') drawRougarouBossHD(ctx, ghostGator, safeT);
      else drawGhostGatorHD(ctx, ghostGator, safeT);
    }

    // Reflective Translucent Deadwater
    this.drawWaterZones(ctx, level, vx, safeT);

    // HD Glowing Particles
    this.drawParticles(ctx, particles);

    ctx.restore(); // end world space

    // 3. MULTI-DEPTH DRIVING RAIN & LOW VOLUMETRIC FOG
    this.drawForegroundMistAndRain(ctx, level, vx, safeT);

    // 4. VOLUMETRIC DARKNESS + SPEED-LIGHT + BOUDIN BLOOM
    this.drawLightingMask(ctx, state, vx, vy, safeT);

    // 5. LIGHTNING SCREEN FLASH
    if (this.lightningAlpha > 0.04) {
      ctx.fillStyle = `rgba(205, 232, 255, ${this.lightningAlpha * 0.38})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }

    // 6. JUMPSCARE HORROR FLASH!
    if (jumpscareTimer > 0) {
      this.drawJumpscare(ctx, jumpscareTimer);
    }

    ctx.restore(); // end 3x world scale -> draw ultra-crisp native 1440x810 HUD!

    // 7. MODERN HD HUD & CINEMATIC ZONE BANNER (1440x810 native!)
    this.drawModernHUD(ctx, level, boudinCount, lives, maxLives, safeT, player, chaseActive, bannerTimer);
  }

  drawSkyAndParallax(ctx, level, vx, vy, time) {
    const flash = this.lightningAlpha;
    const theme = level.theme;
    const sky = this.skies[level.skyKey] || this.skies.act1;

    // Layer 0: Painted AAA Horror Bayou Sky (or rich fallback gradient)
    if (sky && sky.loaded) {
      // Smooth continuous pan across the wide painted bayou vista (no wrap jump!)
      const pan = Math.max(0, Math.min(64, (vx / Math.max(1, level.length)) * 64));
      ctx.drawImage(sky.img, -pan, -6, VIEW_W + 72, VIEW_H + 14);
      if (flash > 0.15) {
        ctx.fillStyle = `rgba(150, 200, 255, ${flash * 0.28})`;
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      } else {
        ctx.fillStyle = 'rgba(4, 7, 15, 0.16)';
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      }
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
      grad.addColorStop(0, flash > 0.3 ? '#3b4e73' : '#050812');
      grad.addColorStop(0.55, flash > 0.3 ? '#22334d' : '#0f1a2c');
      grad.addColorStop(1, '#12262b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }

    // Atmospheric Blood Moon crimson god-ray shimmer (blends with painted sky!)
    const moonX = 365 - (vx * 0.012) % 45;
    const moonY = 52;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 6, moonX, moonY, 85);
    moonGlow.addColorStop(0, 'rgba(255, 65, 65, 0.22)');
    moonGlow.addColorStop(0.5, 'rgba(175, 22, 38, 0.1)');
    moonGlow.addColorStop(1, 'rgba(120, 10, 24, 0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 85, 0, Math.PI * 2);
    ctx.fill();

    // Blooming Forked Lightning Bolt across the storm sky!
    if (this.lightningBolt) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Wide electric blue outer bloom
      ctx.strokeStyle = `rgba(110, 185, 255, ${this.lightningAlpha * 0.55})`;
      ctx.lineWidth = 6;
      ctx.beginPath();
      for (const s of this.lightningBolt) {
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
      }
      ctx.stroke();

      // White-hot core bolt
      ctx.strokeStyle = `rgba(245, 252, 255, ${Math.min(1, this.lightningAlpha * 1.2)})`;
      for (const s of this.lightningBolt) {
        ctx.lineWidth = s.main ? 2.1 : 1.0;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x2, s.y2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Layer 1: Far Gnarled Cypress Forest silhouettes (framed cleanly to reveal painted sky!)
    const farOff = vx * 0.15;
    const farTreeCol = flash > 0.25 ? 'rgba(26, 40, 56, 0.65)' : (theme ? theme.treeFar : 'rgba(6, 12, 22, 0.56)');
    for (let i = -1; i < 5; i++) {
      const bx = i * 160 - (farOff % 160);
      this.drawCypressTree(ctx, bx + 28, VIEW_H + 6, 128 + ((i * 37) % 44), 0.7, farTreeCol, time, i);
    }

    // HORROR EASTER EGG: Sculpted towering ROUGAROU silhouette revealed ONLY in lightning!
    if (this.rougarouReveal > 0) {
      const rx = 305 - (vx * 0.1) % 160;
      const ry = 104;
      ctx.save();
      ctx.globalAlpha = Math.min(0.95, this.rougarouReveal * 2.1);
      ctx.fillStyle = '#04050a';
      // Hulking werewolf shoulders & tattered fur silhouette
      ctx.beginPath();
      ctx.moveTo(rx - 22, ry + 85);
      ctx.quadraticCurveTo(rx - 28, ry + 32, rx - 15, ry + 18);
      ctx.lineTo(rx - 14, ry - 4); // pointed wolf ear L
      ctx.lineTo(rx - 5, ry + 4);
      ctx.lineTo(rx + 5, ry + 4);
      ctx.lineTo(rx + 14, ry - 4); // pointed wolf ear R
      ctx.lineTo(rx + 15, ry + 18);
      ctx.quadraticCurveTo(rx + 28, ry + 32, rx + 22, ry + 85);
      ctx.closePath();
      ctx.fill();
      // Outstretched clawed arms
      ctx.strokeStyle = '#04050a';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rx - 16, ry + 26); ctx.quadraticCurveTo(rx - 36, ry + 38, rx - 32, ry + 62);
      ctx.moveTo(rx + 16, ry + 26); ctx.quadraticCurveTo(rx + 36, ry + 38, rx + 32, ry + 62);
      ctx.stroke();
      // Piercing blazing crimson Rougarou eyes!
      ctx.fillStyle = '#ff1c38';
      ctx.beginPath();
      ctx.ellipse(rx - 5, ry + 11, 2.6, 1.3, 0.25, 0, Math.PI * 2);
      ctx.ellipse(rx + 5, ry + 11, 2.6, 1.3, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Soft far mist bank separating far & mid forest layers
    const mist1 = ctx.createLinearGradient(0, VIEW_H - 115, 0, VIEW_H);
    mist1.addColorStop(0, 'rgba(32, 62, 74, 0)');
    mist1.addColorStop(0.55, 'rgba(36, 74, 82, 0.22)');
    mist1.addColorStop(1, 'rgba(14, 30, 36, 0.45)');
    ctx.fillStyle = mist1;
    ctx.fillRect(0, VIEW_H - 115, VIEW_W, 115);

    // Layer 2: Midground Ancient Moss-Draped Cypress Trunks (parallax 0.36)
    const midOff = vx * 0.36;
    const midCol = flash > 0.22 ? 'rgba(28, 44, 54, 0.78)' : (theme ? theme.treeMid : 'rgba(8, 15, 23, 0.72)');
    for (let i = -1; i < 4; i++) {
      const tx = i * 205 - (midOff % 205);
      this.drawCypressTree(ctx, tx + 42, VIEW_H + 14, 248, 0.96, midCol, time, i + 10);
    }

    // Glowing fireflies & blinking predator eyes in the mid-swamp dark
    for (let i = 0; i < this.fireflies.length; i++) {
      const f = this.fireflies[i];
      const fx = ((f.x - vx * 0.42 + Math.sin(time * f.speed + f.phase) * 14) % (VIEW_W + 60) + (VIEW_W + 60)) % (VIEW_W + 60) - 30;
      const fy = f.y + Math.cos(time * f.speed * 1.3 + f.phase) * 9;
      const pulse = 0.25 + 0.75 * ((Math.sin(time * 3 + f.phase) + 1) * 0.5);
      ctx.fillStyle = `rgba(135, 245, 165, ${pulse * 0.55})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 1.35, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < this.bgEyes.length; i++) {
      const e = this.bgEyes[i];
      const sx = e.x - vx * 0.36;
      if (sx < -12 || sx > VIEW_W + 12) continue;
      if (Math.sin(time * 1.4 + e.phase) > -0.62) {
        ctx.fillStyle = 'rgba(255, 35, 55, 0.9)';
        ctx.beginPath();
        ctx.ellipse(sx, e.y, 1.6, 0.9, 0.15, 0, Math.PI * 2);
        ctx.ellipse(sx + 5.5, e.y, 1.6, 0.9, -0.15, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawCypressTree(ctx, x, baseY, h, scale, color, time, seed) {
    ctx.save();
    ctx.fillStyle = color;
    const w = 16 * scale;

    // Flared Louisiana bald-cypress buttress trunk
    ctx.beginPath();
    ctx.moveTo(x - w * 1.35, baseY);
    ctx.quadraticCurveTo(x - w * 0.55, baseY - h * 0.28, x - w * 0.42, baseY - h);
    ctx.lineTo(x + w * 0.42, baseY - h);
    ctx.quadraticCurveTo(x + w * 0.55, baseY - h * 0.28, x + w * 1.35, baseY);
    ctx.closePath();
    ctx.fill();

    // Twisted sweeping dead branches
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    const bY1 = baseY - h * 0.78;
    const bY2 = baseY - h * 0.64;
    ctx.lineWidth = 4.2 * scale;
    ctx.beginPath();
    ctx.moveTo(x, bY1);
    ctx.quadraticCurveTo(x - 24 * scale, bY1 - 12 * scale, x - 44 * scale, bY1 + 2 * scale);
    ctx.moveTo(x, bY2);
    ctx.quadraticCurveTo(x + 26 * scale, bY2 - 14 * scale, x + 48 * scale, bY2 - 2 * scale);
    ctx.stroke();

    // Gently wind-swaying Spanish moss curtains!
    const sway = Math.sin(time * 1.9 + seed) * 3.2;
    ctx.fillStyle = 'rgba(22, 42, 44, 0.85)';
    const mossOffsets = [-34, -22, -12, 16, 28, 38];
    mossOffsets.forEach((ox, idx) => {
      const mx = x + ox * scale;
      const my = (ox < 0 ? bY1 : bY2) + (idx % 2) * 3;
      const mLen = (26 + ((seed * 13 + idx * 17) % 28)) * scale;
      ctx.beginPath();
      ctx.moveTo(mx - 3 * scale, my);
      ctx.quadraticCurveTo(mx + sway, my + mLen * 0.6, mx + sway * 1.4, my + mLen);
      ctx.quadraticCurveTo(mx + 3 * scale + sway * 0.6, my + mLen * 0.5, mx + 3 * scale, my);
      ctx.closePath();
      ctx.fill();
    });

    ctx.restore();
  }

  drawBayouCabin(ctx, x, y, flash, phase) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.04); // creepy sinking tilt!

    // Wooden stilts
    ctx.fillStyle = '#090e16';
    ctx.fillRect(-16, 14, 2.5, 48);
    ctx.fillRect(0, 14, 2.5, 48);
    ctx.fillRect(14, 14, 2.5, 48);

    // Cabin walls & pitched tin roof
    ctx.fillStyle = flash > 0.25 ? '#1b2636' : '#0b111c';
    ctx.fillRect(-19, -4, 38, 19);
    ctx.beginPath();
    ctx.moveTo(-24, -4);
    ctx.lineTo(0, -18);
    ctx.lineTo(24, -4);
    ctx.closePath();
    ctx.fill();

    // Creepy flickering warm amber cabin window!
    const flicker = 0.55 + Math.sin(phase * 9) * 0.25;
    ctx.fillStyle = `rgba(255, 168, 55, ${flicker * 0.65})`;
    ctx.fillRect(-5, 1, 8, 8);
    ctx.fillStyle = '#0b111c';
    ctx.fillRect(-1.5, 1, 1, 8);
    ctx.fillRect(-5, 4.5, 8, 1);

    ctx.restore();
  }

  // --- SMOOTH SCULPTED SWAMP TERRAIN ---
  drawTerrain(ctx, level, vx, vy, time) {
    const startX = Math.max(0, Math.floor(vx / 6) * 6 - 12);
    const endX = Math.min(level.length, vx + VIEW_W + 18);
    const bottomY = vy + VIEW_H + 55;

    // Split visible terrain into continuous spans between pits
    const spans = [];
    let current = [];
    for (let x = startX; x <= endX; x += 6) {
      if (isInPit(level, x)) {
        if (current.length > 1) spans.push(current);
        current = [];
      } else {
        const gy = getGroundY(level, x);
        if (gy !== null) current.push({ x, y: gy });
      }
    }
    if (current.length > 1) spans.push(current);

    const th = level.theme;
    for (const pts of spans) {
      // 1. Deep layered bayou mud & dark root soil fill
      const earthGrad = ctx.createLinearGradient(0, vy + 120, 0, bottomY);
      earthGrad.addColorStop(0, th ? th.earthTop : '#2a1e1c');
      earthGrad.addColorStop(0.28, th ? th.earthMid : '#1a1317');
      earthGrad.addColorStop(1, th ? th.earthBot : '#09070d');

      ctx.fillStyle = earthGrad;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.lineTo(pts[pts.length - 1].x, bottomY);
      ctx.lineTo(pts[0].x, bottomY);
      ctx.closePath();
      ctx.fill();

      // 2. Organic layered bayou mud strata, buried cypress roots & embedded swamp stones
      ctx.save();
      ctx.clip();

      // Subtle layered horizontal soil bands following the terrain contour
      const strataOffsets = [
        { dy: 14, col: 'rgba(54, 36, 29, 0.42)', lw: 10 },
        { dy: 34, col: 'rgba(38, 25, 24, 0.48)', lw: 14 },
        { dy: 62, col: 'rgba(20, 14, 20, 0.55)', lw: 20 },
      ];
      for (const st of strataOffsets) {
        ctx.strokeStyle = st.col;
        ctx.lineWidth = st.lw;
        ctx.beginPath();
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          const wave = Math.sin(p.x * 0.025 + st.dy) * 4;
          if (i === 0) ctx.moveTo(p.x, p.y + st.dy + wave);
          else ctx.lineTo(p.x, p.y + st.dy + wave);
        }
        ctx.stroke();
      }

      // Irregular gnarled buried roots & mossy rocks anchored deterministically by world X
      const firstBucket = Math.floor(pts[0].x / 54);
      const lastBucket = Math.ceil(pts[pts.length - 1].x / 54);
      for (let b = firstBucket; b <= lastBucket; b++) {
        const rx = b * 54 + ((b * 29) & 15);
        const ry = getGroundY(level, rx);
        if (ry === null) continue;
        const hash = Math.abs(Math.sin(b * 12.9898) * 43758.5453) % 1;

        // Embedded dark swamp stone
        ctx.fillStyle = 'rgba(44, 52, 58, 0.45)';
        ctx.beginPath();
        ctx.ellipse(rx + 14, ry + 18 + hash * 16, 8 + hash * 7, 4 + hash * 3, (hash - 0.5) * 0.5, 0, Math.PI * 2);
        ctx.fill();

        // Occasional diagonal tangled cypress root
        if (hash > 0.35) {
          ctx.strokeStyle = 'rgba(74, 48, 34, 0.48)';
          ctx.lineWidth = 2.6;
          ctx.lineCap = 'round';
          const dir = hash > 0.65 ? 1 : -1;
          ctx.beginPath();
          ctx.moveTo(rx, ry + 5);
          ctx.quadraticCurveTo(rx + dir * 18, ry + 20, rx + dir * 34, ry + 40 + hash * 18);
          ctx.stroke();
          // Smaller branching rootlet
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(rx + dir * 14, ry + 18);
          ctx.lineTo(rx + dir * 6, ry + 34);
          ctx.stroke();
        }
      }
      ctx.restore();

      // 3. Thick overhanging mossy swamp turf crust
      ctx.strokeStyle = th ? th.crustBark : '#3d281f';
      ctx.lineWidth = 8.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y + 4);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y + 4);
      ctx.stroke();

      ctx.strokeStyle = th ? th.grass : '#254f36';
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y + 1.5);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y + 1.5);
      ctx.stroke();

      // Wet specular moonlight rim along top surface
      ctx.strokeStyle = this.lightningAlpha > 0.25 ? (th ? th.rimFlash : '#9cd4ba') : (th ? th.rim : '#539468');
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();

      // 4. Swaying blades of swamp grass & ferns along the ground edge
      ctx.strokeStyle = th ? th.blade : '#346e48';
      ctx.lineWidth = 1.1;
      for (let i = 0; i < pts.length; i += 2) {
        const p = pts[i];
        const bend = Math.sin(time * 4.5 + p.x * 0.08) * 2.2 - 1.5;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y + 0.5);
        ctx.quadraticCurveTo(p.x + bend * 0.5, p.y - 3, p.x + bend, p.y - 5.5);
        ctx.stroke();
      }
    }
  }

  // --- SCULPTED 360° TWISTED CYPRESS ROOT LOOPS ---
  drawLoops(ctx, level, vx, isFront, time) {
    for (let i = 0; i < level.loops.length; i++) {
      const lp = level.loops[i];
      if (lp.cx + lp.r + 35 < vx || lp.cx - lp.r - 35 > vx + VIEW_W) continue;

      ctx.save();
      if (!isFront) {
        // Heavy timber support buttresses plunging into the mud
        const postGrad = ctx.createLinearGradient(lp.cx - lp.r, lp.cy, lp.cx + lp.r, lp.cy);
        postGrad.addColorStop(0, '#1f1514');
        postGrad.addColorStop(0.5, '#3b261e');
        postGrad.addColorStop(1, '#1a1213');
        ctx.fillStyle = postGrad;
        ctx.fillRect(lp.cx - lp.r - 14, lp.cy + 4, 12, 130);
        ctx.fillRect(lp.cx + lp.r + 2, lp.cy + 4, 12, 130);

        // Outer gnarled cypress root ring
        ctx.beginPath();
        ctx.arc(lp.cx, lp.cy, lp.r + 7, 0, Math.PI * 2);
        ctx.lineWidth = 18;
        ctx.strokeStyle = '#1b1212';
        ctx.stroke();

        const th = level.theme;
        ctx.beginPath();
        ctx.arc(lp.cx, lp.cy, lp.r + 6, 0, Math.PI * 2);
        ctx.lineWidth = 13;
        ctx.strokeStyle = th ? th.loopOuter : '#472d21';
        ctx.stroke();

        // Braided lighter vine highlight
        ctx.beginPath();
        ctx.arc(lp.cx, lp.cy, lp.r + 4, 0, Math.PI * 2);
        ctx.lineWidth = 4;
        ctx.setLineDash([12, 8]);
        ctx.strokeStyle = th ? th.loopStripe : '#6b4530';
        ctx.stroke();
        ctx.setLineDash([]);

        // Inner mossy track edge
        ctx.beginPath();
        ctx.arc(lp.cx, lp.cy, lp.r - 2, 0, Math.PI * 2);
        ctx.lineWidth = 4;
        ctx.strokeStyle = th ? th.loopInner : '#2d6342';
        ctx.stroke();
      } else {
        // Glowing bioluminescent swamp mushrooms/spores marking the loop rim!
        const th = level.theme;
        for (let a = 0; a < 12; a++) {
          const ang = (a / 12) * Math.PI * 2;
          const mx = lp.cx + Math.cos(ang) * (lp.r + 6);
          const my = lp.cy + Math.sin(ang) * (lp.r + 6);
          const pulse = 0.55 + Math.sin(time * 5 + a) * 0.35;
          ctx.fillStyle = th ? th.loopSpore : `rgba(110, 240, 164, ${pulse})`;
          ctx.globalAlpha = pulse;
          ctx.beginPath();
          ctx.arc(mx, my, 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }
  }

  // --- WEATHERED BOARDWALKS & HIGH CANOPY BRIDGES ---
  drawPlatforms(ctx, level, vx, time) {
    for (let i = 0; i < level.platforms.length; i++) {
      const p = level.platforms[i];
      if (p.collapsed) continue;
      if (p.x + p.w < vx - 24 || p.x > vx + VIEW_W + 24) continue;

      const shakeOff = p.triggered ? Math.sin(time * 75) * 2.2 : 0;
      const py = p.y + shakeOff;

      // Cypress support pilings with water-rot gradient
      if (!p.canopy) {
        const postG = ctx.createLinearGradient(0, py, 0, py + 140);
        postG.addColorStop(0, '#36231b');
        postG.addColorStop(1, '#0c0d12');
        ctx.fillStyle = postG;
        ctx.fillRect(p.x + 8, py + 7, 5.5, 135);
        ctx.fillRect(p.x + p.w - 13.5, py + 7, 5.5, 135);
      }

      // Plank deck with rich wood gradient
      const deckGrad = ctx.createLinearGradient(0, py, 0, py + 9);
      if (p.collapsible) {
        deckGrad.addColorStop(0, '#a34c2c');
        deckGrad.addColorStop(0.5, '#5e281a');
        deckGrad.addColorStop(1, '#26100b');
      } else if (p.canopy) {
        deckGrad.addColorStop(0, '#4f7d52');
        deckGrad.addColorStop(0.45, '#3b2b20');
        deckGrad.addColorStop(1, '#1a1310');
      } else {
        deckGrad.addColorStop(0, '#785038');
        deckGrad.addColorStop(0.5, '#472d20');
        deckGrad.addColorStop(1, '#1c120e');
      }

      ctx.fillStyle = deckGrad;
      ctx.beginPath();
      ctx.roundRect(p.x, py, p.w, 8.5, 2);
      ctx.fill();

      // Individual plank seams & iron nail heads
      ctx.strokeStyle = 'rgba(14, 9, 8, 0.72)';
      ctx.lineWidth = 1;
      for (let sx = p.x + 14; sx < p.x + p.w - 6; sx += 14) {
        ctx.beginPath();
        ctx.moveTo(sx, py);
        ctx.lineTo(sx, py + 8.5);
        ctx.stroke();
        ctx.fillStyle = '#141720';
        ctx.beginPath();
        ctx.arc(sx - 4, py + 3, 0.85, 0, Math.PI * 2);
        ctx.fill();
      }

      // Hanging moss wisps under canopy bridges
      if (p.canopy) {
        ctx.fillStyle = 'rgba(42, 92, 58, 0.65)';
        for (let mx = p.x + 10; mx < p.x + p.w - 10; mx += 22) {
          const sway = Math.sin(time * 3 + mx) * 1.6;
          ctx.beginPath();
          ctx.moveTo(mx - 2, py + 8);
          ctx.quadraticCurveTo(mx + sway, py + 14, mx + sway * 1.2, py + 19);
          ctx.quadraticCurveTo(mx + 2, py + 13, mx + 2, py + 8);
          ctx.fill();
        }
      }

      // Wet moonlight rim on top edge
      ctx.strokeStyle = p.collapsible ? 'rgba(255, 145, 85, 0.7)' : 'rgba(170, 215, 190, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.x + 1, py + 0.5);
      ctx.lineTo(p.x + p.w - 1, py + 0.5);
      ctx.stroke();
    }
  }

  // --- GLOWING CRAWFISH STEAM SPEED BOOSTERS ---
  drawSpeedPads(ctx, level, vx, time) {
    for (let i = 0; i < level.speedPads.length; i++) {
      const sp = level.speedPads[i];
      if (sp.x + 40 < vx || sp.x - 10 > vx + VIEW_W) continue;

      ctx.save();
      ctx.translate(sp.x, sp.y - 4);
      ctx.fillStyle = '#1b2230';
      ctx.beginPath();
      ctx.roundRect(0, 0, 32, 5.5, 2);
      ctx.fill();

      // Animated glowing chevron arrows >>>
      for (let c = 0; c < 3; c++) {
        const active = Math.floor(time * 12) % 3 === c;
        ctx.strokeStyle = active ? '#fff4b8' : '#ff7b1c';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const cx = 6 + c * 8.5;
        ctx.beginPath();
        ctx.moveTo(cx, 1);
        ctx.lineTo(cx + 3.5, 2.75);
        ctx.lineTo(cx, 4.5);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // --- REFLECTIVE MURKY DEADWATER ---
  drawWaterZones(ctx, level, vx, time) {
    const th = level.theme;
    for (let i = 0; i < level.waterZones.length; i++) {
      const w = level.waterZones[i];
      if (w.x2 < vx || w.x1 > vx + VIEW_W) continue;
      const xStart = Math.max(w.x1, vx - 10);
      const xEnd = Math.min(w.x2, vx + VIEW_W + 10);
      const width = xEnd - xStart;

      // Deep gradient swamp water
      const wg = ctx.createLinearGradient(0, w.y, 0, w.y + 120);
      wg.addColorStop(0, th ? th.waterTop : 'rgba(24, 78, 76, 0.54)');
      wg.addColorStop(0.35, th ? th.waterMid : 'rgba(10, 38, 42, 0.74)');
      wg.addColorStop(1, 'rgba(3, 12, 18, 0.92)');
      ctx.fillStyle = wg;
      ctx.fillRect(xStart, w.y, width, 150);

      // Animated reflective sine wave shimmer
      ctx.strokeStyle = this.lightningAlpha > 0.25
        ? 'rgba(210, 240, 255, 0.85)'
        : (th ? th.waterShimmer : 'rgba(135, 215, 195, 0.55)');
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let rx = xStart; rx <= xEnd; rx += 6) {
        const wy = w.y + Math.sin(time * 4.5 + rx * 0.09) * 1.4;
        if (rx === xStart) ctx.moveTo(rx, wy);
        else ctx.lineTo(rx, wy);
      }
      ctx.stroke();

      // Moon reflection glints on the water
      ctx.fillStyle = th ? th.moonTint : 'rgba(215, 55, 65, 0.2)';
      for (let rx = Math.floor(xStart / 28) * 28; rx < xEnd; rx += 28) {
        const shimmer = Math.sin(time * 3.5 + rx) * 4;
        ctx.fillRect(rx + shimmer, w.y + 4, 14, 1.5);
        ctx.fillRect(rx - shimmer, w.y + 10, 9, 1.2);
      }

      // Rising glowing swamp-gas bubbles
      for (let bx = Math.floor(xStart / 54) * 54; bx < xEnd; bx += 54) {
        const lift = (time * 20 + bx) % 30;
        const alpha = 1 - lift / 30;
        ctx.strokeStyle = `rgba(120, 240, 165, ${alpha * 0.7})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(bx + 12 + Math.sin(time * 4 + bx) * 2, w.y + 30 - lift, 1.6, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  drawParticles(ctx, particles) {
    for (let i = 0; i < particles.list.length; i++) {
      const p = particles.list[i];
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.save();
      ctx.globalAlpha = p.kind === 'smoke' ? alpha * 0.42 : alpha;
      if (p.glow) {
        ctx.globalCompositeOperation = 'lighter';
      }
      ctx.fillStyle = p.color;
      ctx.beginPath();
      if (p.kind === 'splinter') {
        ctx.fillRect(p.x, p.y, p.size * 1.6, p.size * 0.7);
      } else {
        ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawForegroundMistAndRain(ctx, level, vx, time) {
    const fogCol = level.theme ? level.theme.fogColor : 'rgba(65, 110, 115, 0.16)';
    // Low rolling volumetric fog wisps across the bottom edge
    for (let i = 0; i < 4; i++) {
      const fx = ((i * 170 - vx * 0.55 - time * 18) % (VIEW_W + 220) + (VIEW_W + 220)) % (VIEW_W + 220) - 110;
      const fy = VIEW_H - 18 + (i % 2) * 10;
      const fog = ctx.createRadialGradient(fx, fy, 8, fx, fy, 110);
      fog.addColorStop(0, fogCol);
      fog.addColorStop(1, 'rgba(30, 55, 65, 0)');
      ctx.fillStyle = fog;
      ctx.beginPath();
      ctx.ellipse(fx, fy, 110, 32, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Multi-depth angled driving storm rain
    ctx.lineCap = 'round';
    for (let i = 0; i < this.raindrops.length; i++) {
      const r = this.raindrops[i];
      const boost = this.lightningAlpha > 0.25 ? 1.8 : 1.0;
      ctx.strokeStyle = `rgba(185, 215, 240, ${Math.min(0.75, r.alpha * boost)})`;
      ctx.lineWidth = r.width;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x - r.len * 0.34, r.y + r.len);
      ctx.stroke();
    }
  }

  // --- VOLUMETRIC DYNAMIC DARKNESS + COLORED LIGHTING ---
  drawLightingMask(ctx, state, vx, vy, time) {
    const { level, player, scatteredBoudin, ghostGator } = state;
    const lctx = this.lightCtx;
    const sxScale = this.lightW / VIEW_W;
    const syScale = this.lightH / VIEW_H;

    const darkness = Math.max(0.04, 0.58 - this.lightningAlpha * 0.56);
    lctx.globalCompositeOperation = 'source-over';
    lctx.clearRect(0, 0, this.lightW, this.lightH);
    // Gradient darkness: lets the painted blood-moon sky breathe while keeping the swamp floor ominous!
    const darkGrad = lctx.createLinearGradient(0, 0, 0, this.lightH);
    darkGrad.addColorStop(0, `rgba(4, 7, 16, ${darkness * 0.52})`);
    darkGrad.addColorStop(0.55, `rgba(3, 6, 15, ${darkness * 0.88})`);
    darkGrad.addColorStop(1, `rgba(2, 4, 12, ${darkness})`);
    lctx.fillStyle = darkGrad;
    lctx.fillRect(0, 0, this.lightW, this.lightH);

    lctx.globalCompositeOperation = 'destination-out';
    const punch = (wx, wy, r, strength = 1.0) => {
      const sx = wx * sxScale;
      const sy = wy * syScale;
      const sr = r * sxScale;
      if (sx + sr < 0 || sx - sr > this.lightW || sy + sr < 0 || sy - sr > this.lightH) return;
      const g = lctx.createRadialGradient(sx, sy, sr * 0.08, sx, sy, sr);
      g.addColorStop(0, `rgba(255,255,255,${strength})`);
      g.addColorStop(0.5, `rgba(255,255,255,${strength * 0.62})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      lctx.fillStyle = g;
      lctx.beginPath();
      lctx.arc(sx, sy, sr, 0, Math.PI * 2);
      lctx.fill();
    };

    // Player Speed-Light!
    const px = player.x - vx;
    const py = player.y - 10 - vy;
    punch(px, py, player.lightRadius + Math.sin(time * 14) * 2.5, 1.0);

    // Warm light around every Boudin Ball
    for (let i = 0; i < level.boudin.length; i++) {
      const b = level.boudin[i];
      if (!b.collected) punch(b.x - vx, b.y - vy, 30, 0.82);
    }
    for (let i = 0; i < scatteredBoudin.length; i++) {
      const b = scatteredBoudin[i];
      punch(b.x - vx, b.y - vy, 28, 0.88);
    }

    // Lit Lantern Checkpoints
    for (let i = 0; i < level.checkpoints.length; i++) {
      const cp = level.checkpoints[i];
      punch(cp.x - vx + 9, cp.y - 18 - vy, cp.lit ? 92 + Math.sin(time * 8 + i) * 4 : 26, cp.lit ? 0.96 : 0.42);
    }

    // Bioluminescent Bounce Toads
    for (let i = 0; i < level.springs.length; i++) {
      const s = level.springs[i];
      punch(s.x - vx, s.y - 5 - vy, 38, 0.72);
    }

    // Make Zombie Gators & Swamp Bats clearly visible in the dark swamp!
    for (let i = 0; i < level.enemies.length; i++) {
      const e = level.enemies[i];
      if (!e.alive) continue;
      if (e.type === 'gator') {
        punch(e.x - vx, e.y - 8 - vy, 46, 0.84);
      } else if (e.type === 'bat') {
        punch(e.x - vx, e.y - vy, 26, 0.62);
      }
    }

    // Boudin Smoker Shrine
    punch(level.goal.x - vx, level.goal.y - 22 - vy, 125, 1.0);

    // Albino Ghost Gator eerie spectral glare
    if (ghostGator && ghostGator.active) {
      punch(ghostGator.x - vx, ghostGator.y - 18 - vy, 110, 0.95);
    }

    // Composite smooth darkness over the world
    ctx.drawImage(this.lightCanvas, 0, 0, VIEW_W, VIEW_H);

    // Warm additive golden-ember bloom around fast-moving Nutria
    const speed = player.getSpeed();
    if (speed > 210) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const intensity = Math.min(0.32, (speed - 200) / 700);
      const bloom = ctx.createRadialGradient(px, py, 2, px, py, 44);
      bloom.addColorStop(0, `rgba(255, 165, 55, ${intensity})`);
      bloom.addColorStop(1, 'rgba(255, 80, 15, 0)');
      ctx.fillStyle = bloom;
      ctx.beginPath();
      ctx.arc(px, py, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawJumpscare(ctx, jumpscareTimer) {
    const jx = (Math.random() - 0.5) * 18;
    const jy = (Math.random() - 0.5) * 14;
    const zoom = 1.06 + (0.65 - jumpscareTimer) * 0.22;
    ctx.save();
    ctx.fillStyle = jumpscareTimer % 0.1 > 0.05 ? '#240308' : '#050104';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.translate(VIEW_W / 2 + jx, VIEW_H / 2 + jy);
    ctx.scale(zoom, zoom);
    if (this.jumpscareLoaded) {
      ctx.drawImage(this.jumpscareImg, -VIEW_W / 2, -VIEW_H / 2, VIEW_W, VIEW_H);
    } else {
      // Fallback horror crimson eyes flash
      ctx.fillStyle = '#ff1c38';
      ctx.beginPath();
      ctx.arc(-55, -20, 24, 0, Math.PI * 2);
      ctx.arc(55, -20, 24, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawHeartIcon(ctx, cx, cy, size, filled, pulse = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);
    const s = size;

    ctx.beginPath();
    ctx.moveTo(0, s * 0.42);
    ctx.bezierCurveTo(-s * 0.62, -s * 0.04, -s * 0.62, -s * 0.56, -s * 0.24, -s * 0.56);
    ctx.bezierCurveTo(-s * 0.06, -s * 0.56, 0, -s * 0.36, 0, -s * 0.28);
    ctx.bezierCurveTo(0, -s * 0.36, s * 0.06, -s * 0.56, s * 0.24, -s * 0.56);
    ctx.bezierCurveTo(s * 0.62, -s * 0.56, s * 0.62, -s * 0.04, 0, s * 0.42);
    ctx.closePath();

    if (filled) {
      // Soft crimson glow behind filled heart
      ctx.shadowColor = 'rgba(255, 45, 75, 0.75)';
      ctx.shadowBlur = 12;
      const g = ctx.createLinearGradient(0, -s * 0.55, 0, s * 0.42);
      g.addColorStop(0, '#ff6b7d');
      g.addColorStop(0.5, '#e61e39');
      g.addColorStop(1, '#8c0a1f');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Specular gloss highlight
      ctx.fillStyle = 'rgba(255, 235, 240, 0.6)';
      ctx.beginPath();
      ctx.ellipse(-s * 0.22, -s * 0.28, s * 0.12, s * 0.07, -0.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 185, 195, 0.75)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(20, 24, 38, 0.65)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(130, 148, 178, 0.35)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.restore();
  }

  // --- SLEEK MODERN HD HUD (Native 1440x810!) ---
  drawModernHUD(ctx, level, boudinCount, lives, maxLives, time, player, chaseActive, bannerTimer) {
    ctx.save();

    // Top-center sleek 3-Heart Lives Counter Pill
    const heartW = 196;
    const heartH = 54;
    const heartX = Math.round((1440 - heartW) / 2);
    const heartY = 20;
    const lowLives = lives === 1;

    ctx.fillStyle = lowLives && Math.floor(time * 6) % 2 === 0
      ? 'rgba(72, 12, 22, 0.8)'
      : 'rgba(7, 11, 22, 0.72)';
    ctx.beginPath();
    ctx.roundRect(heartX, heartY, heartW, heartH, 27);
    ctx.fill();
    ctx.strokeStyle = lowLives ? 'rgba(255, 65, 85, 0.65)' : 'rgba(140, 172, 210, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    for (let i = 0; i < maxLives; i++) {
      const filled = i < lives;
      const hx = heartX + 48 + i * 50;
      const hy = heartY + 29;
      const pulse = filled && lowLives ? 1 + Math.sin(time * 10) * 0.1 : 1;
      this.drawHeartIcon(ctx, hx, hy, 28, filled, pulse);
    }

    // Sleek dark-glass HUD panel top-left
    const x = 22;
    const y = 20;
    const w = 310;
    const h = 104;

    ctx.fillStyle = 'rgba(7, 11, 22, 0.72)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(140, 172, 210, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Glowing Boudin icon inside HUD
    ctx.save();
    ctx.translate(x + 30, y + 32);
    ctx.scale(2.1, 2.1);
    drawBoudinHD(ctx, 0, 0, time, true);
    ctx.restore();

    const dangerZero = boudinCount === 0 && Math.floor(time * 6) % 2 === 0;
    ctx.font = '800 13px "Outfit", sans-serif';
    ctx.fillStyle = dangerZero ? '#ff4252' : '#9aa8c4';
    ctx.fillText('BOUDIN', x + 56, y + 26);

    ctx.font = '800 26px "Outfit", sans-serif';
    ctx.fillStyle = dangerZero ? '#ff384c' : '#ffbe4f';
    ctx.fillText(String(boudinCount).padStart(2, '0'), x + 56, y + 52);

    // Vertical divider
    ctx.fillStyle = 'rgba(140, 172, 210, 0.2)';
    ctx.fillRect(x + 150, y + 16, 1.5, 42);

    // Timer
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    ctx.font = '800 13px "Outfit", sans-serif';
    ctx.fillStyle = '#9aa8c4';
    ctx.fillText('TIME', x + 168, y + 26);
    ctx.font = '800 24px "Outfit", sans-serif';
    ctx.fillStyle = '#f2efe9';
    ctx.fillText(timeStr, x + 168, y + 52);

    // Smooth glowing Speedometer Bar
    const spdRatio = Math.min(1, player.getSpeed() / 430);
    const mph = Math.round(player.getSpeed() * 0.16);
    ctx.font = '700 11px "Outfit", sans-serif';
    ctx.fillStyle = '#8b9ab8';
    ctx.fillText('SPEED', x + 18, y + 86);

    ctx.fillStyle = 'rgba(18, 26, 44, 0.9)';
    ctx.beginPath();
    ctx.roundRect(x + 68, y + 74, 176, 14, 7);
    ctx.fill();

    if (spdRatio > 0.01) {
      const barGrad = ctx.createLinearGradient(x + 68, 0, x + 244, 0);
      barGrad.addColorStop(0, '#55d98d');
      barGrad.addColorStop(0.55, '#ffbe4f');
      barGrad.addColorStop(1, '#ff4d24');
      ctx.fillStyle = barGrad;
      ctx.beginPath();
      ctx.roundRect(x + 68, y + 74, Math.max(10, 176 * spdRatio), 14, 7);
      ctx.fill();
    }

    ctx.font = '800 12px "Outfit", sans-serif';
    ctx.fillStyle = spdRatio > 0.65 ? '#ffbe4f' : '#c6d1e6';
    ctx.fillText(`${mph} MPH`, x + 252, y + 86);

    // BOSS CHASE ALERT BAR
    if (chaseActive) {
      const pulse = 0.65 + Math.sin(time * 12) * 0.35;
      ctx.fillStyle = `rgba(155, 14, 28, ${0.65 + pulse * 0.25})`;
      ctx.beginPath();
      ctx.roundRect(470, 728, 500, 52, 10);
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 85, 98, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = '900 20px "Cinzel", Georgia, serif';
      ctx.fillStyle = '#fff3d6';
      ctx.textAlign = 'center';
      ctx.fillText(`RUN! ${level.bossName || 'GHOST GATOR'}!`, 720, 761);
      ctx.textAlign = 'left';
    }

    // CINEMATIC ZONE INTRO CARD
    if (bannerTimer > 0) {
      const alpha = Math.min(1, bannerTimer < 0.6 ? bannerTimer / 0.6 : 1);
      const slide = bannerTimer < 0.6 ? (1 - bannerTimer / 0.6) * 90 : 0;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(6, 10, 20, 0.86)';
      ctx.beginPath();
      ctx.roundRect(400 - slide, 265, 640, 128, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 190, 79, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Crimson accent stripe
      ctx.fillStyle = '#c9222b';
      ctx.beginPath();
      ctx.roundRect(400 - slide, 265, 10, 128, [12, 0, 0, 12]);
      ctx.fill();

      ctx.font = '800 13px "Outfit", sans-serif';
      ctx.fillStyle = '#6ef0a4';
      ctx.fillText(level.zoneLabel || 'ZONE 1  •  ACT 1', 434 - slide, 300);

      ctx.font = '900 32px "Cinzel", Georgia, serif';
      ctx.fillStyle = '#ffbe4f';
      ctx.fillText(level.name || 'ATCHAFALAYA DEADWATER', 434 - slide, 342);

      ctx.font = '600 16px "Outfit", sans-serif';
      ctx.fillStyle = '#d4dce8';
      ctx.fillText(level.subtitle || 'The Flooded Boardwalk', 434 - slide, 372);
      ctx.restore();
    }

    ctx.restore();
  }
}
