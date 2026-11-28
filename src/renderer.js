// 16-Bit Dark Bayou Renderer — Multi-layer parallax, thunder/lightning,
// dynamic speed-linked darkness lighting, rain, sprites, and Genesis HUD.
import { getGroundY, isInPit } from './physics.js';

export const VIEW_W = 480;
export const VIEW_H = 270;

export class BayouRenderer {
  constructor(canvas, sprites) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.sprites = sprites;

    // Offscreen darkness/lighting mask canvas
    this.lightCanvas = document.createElement('canvas');
    this.lightCanvas.width = VIEW_W;
    this.lightCanvas.height = VIEW_H;
    this.lightCtx = this.lightCanvas.getContext('2d');
    this.lightCtx.imageSmoothingEnabled = false;

    // Pre-generate deterministic rain & background eyes
    this.raindrops = [];
    for (let i = 0; i < 110; i++) {
      this.raindrops.push({
        x: Math.random() * VIEW_W,
        y: Math.random() * VIEW_H,
        len: 7 + Math.random() * 8,
        speed: 240 + Math.random() * 140,
      });
    }

    this.bgEyes = [];
    for (let i = 0; i < 24; i++) {
      this.bgEyes.push({
        x: 120 + i * 240 + ((i * 73) % 90),
        y: 65 + ((i * 47) % 105),
        phase: i * 1.7,
      });
    }

    // Lightning state
    this.lightningAlpha = 0;
    this.lightningTimer = 2.8;
    this.lightningBolt = null;
    this.rougarouReveal = 0;
  }

  triggerLightning(audio, shakeCb, strong = false) {
    this.lightningAlpha = strong ? 1.0 : 0.85;
    this.rougarouReveal = strong ? 0.55 : 0.28;
    // Generate jagged forked lightning bolt
    const startX = 70 + Math.random() * (VIEW_W - 140);
    const segments = [];
    let cx = startX;
    let cy = 0;
    while (cy < VIEW_H * 0.72) {
      const nx = cx + (Math.random() - 0.5) * 34;
      const ny = cy + 16 + Math.random() * 20;
      segments.push({ x1: cx, y1: cy, x2: nx, y2: ny, main: true });
      if (Math.random() < 0.35) {
        segments.push({
          x1: cx,
          y1: cy,
          x2: cx + (Math.random() - 0.5) * 44,
          y2: cy + 20 + Math.random() * 18,
          main: false,
        });
      }
      cx = nx;
      cy = ny;
    }
    this.lightningBolt = segments;
    if (audio) audio.playThunder(strong ? 1.1 : 0.78);
    if (shakeCb) shakeCb(strong ? 5 : 3);
  }

  updateAtmosphere(dt, audio, shakeCb, chaseActive) {
    // Rain motion
    for (let i = 0; i < this.raindrops.length; i++) {
      const r = this.raindrops[i];
      r.x -= r.speed * 0.32 * dt;
      r.y += r.speed * dt;
      if (r.y > VIEW_H) {
        r.y = -12;
        r.x = Math.random() * (VIEW_W + 90);
      }
      if (r.x < -20) r.x += VIEW_W + 60;
    }

    // Lightning decay & periodic strikes
    if (this.lightningAlpha > 0) {
      this.lightningAlpha = Math.max(0, this.lightningAlpha - dt * 3.4);
      if (this.lightningAlpha < 0.2) this.lightningBolt = null;
    }
    if (this.rougarouReveal > 0) {
      this.rougarouReveal = Math.max(0, this.rougarouReveal - dt);
    }

    this.lightningTimer -= dt * (chaseActive ? 1.85 : 1.0);
    if (this.lightningTimer <= 0) {
      this.triggerLightning(audio, shakeCb, chaseActive || Math.random() < 0.35);
      this.lightningTimer = (chaseActive ? 2.4 : 4.6) + Math.random() * (chaseActive ? 2.8 : 5.5);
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
      scatteredBoudin,
      particles,
      ghostGator,
      jumpscareTimer,
      bannerTimer,
      chaseActive,
      smokerSpin,
    } = state;

    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    const vx = Math.round(camX + shakeX);
    const vy = Math.round(camY + shakeY);

    // 1. STORM SKY & BLOOD MOON
    this.drawSkyAndParallax(ctx, vx, vy, time);

    // 2. WORLD SPACE ENTITIES & TERRAIN
    ctx.save();
    ctx.translate(-vx, -vy);

    // Back halves of Cypress Root Loops
    this.drawLoops(ctx, level, vx, false);

    // Swamp terrain heightmap
    this.drawTerrain(ctx, level, vx, vy);

    // Elevated boardwalks & collapsible planks
    this.drawPlatforms(ctx, level, vx, time);

    // Speed boosters (Crawfish Steam Vents)
    this.drawSpeedPads(ctx, level, vx, time);

    // Lantern Checkpoints
    this.drawCheckpoints(ctx, level, vx, time);

    // Boudin Smoker Shrine (Goal Post)
    this.drawSmokerShrine(ctx, level, vx, time, smokerSpin);

    // Bounce Toads (Springs)
    this.drawSprings(ctx, level, vx);

    // Enemies (Zombie Gators, Swamp Bats, Skeletal Hands)
    this.drawEnemies(ctx, level, vx, time);

    // Glowing Boudin Balls (world + scattered)
    this.drawBoudinBalls(ctx, level.boudin, vx, time, false);
    this.drawBoudinBalls(ctx, scatteredBoudin, vx, time, true);

    // Player (Nutria Rat + high-speed afterimages)
    this.drawPlayer(ctx, player, time);

    // Front loop accents (overlaps player nicely)
    this.drawLoops(ctx, level, vx, true);

    // ALBINO GHOST GATOR BOSS!
    if (ghostGator && ghostGator.active) {
      this.drawGhostGator(ctx, ghostGator, time);
    }

    // Flooded Deadwater surface (semi-transparent over lower path!)
    this.drawWaterZones(ctx, level, vx, time);

    // Pixel particles
    this.drawParticles(ctx, particles);

    ctx.restore();

    // 3. DRIVING RAIN & LOW SWAMP FOG
    this.drawRain(ctx);

    // 4. DYNAMIC HORROR DARKNESS + SPEED-LIGHTING + BOUDIN GLOWS
    this.drawLightingMask(ctx, state, vx, vy);

    // 5. LIGHTNING WHITE-OUT FLASH OVERLAY
    if (this.lightningAlpha > 0.05) {
      ctx.fillStyle = `rgba(215, 235, 255, ${this.lightningAlpha * 0.42})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }

    // 6. JUMPSCARE HORROR FLASH!
    if (jumpscareTimer > 0) {
      const jitterX = Math.round((Math.random() - 0.5) * 16);
      const jitterY = Math.round((Math.random() - 0.5) * 12);
      ctx.fillStyle = jumpscareTimer % 0.12 > 0.06 ? '#1c0206' : '#050103';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.drawImage(this.sprites.jumpscare, 40 + jitterX, 10 + jitterY, 400, 250);
    }

    // 7. 16-BIT GENESIS HUD & ZONE TITLE CARD
    this.drawHUD(ctx, boudinCount, time, player, chaseActive, bannerTimer);
  }

  drawSkyAndParallax(ctx, vx, vy, time) {
    // Sky gradient (dark bruised indigo -> sickly swamp horizon)
    const flash = this.lightningAlpha;
    const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    if (flash > 0.35) {
      grad.addColorStop(0, '#5a6e94');
      grad.addColorStop(0.55, '#2b3754');
      grad.addColorStop(1, '#141c2c');
    } else {
      grad.addColorStop(0, '#050710');
      grad.addColorStop(0.55, '#0d1324');
      grad.addColorStop(1, '#122126');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    // Blood Moon (parallax 0.03) — crisp pixel-art disc with crimson halo
    const moonX = Math.round(355 - vx * 0.015);
    const moonY = 50;
    const drawPixelDisc = (cx, cy, r, color) => {
      ctx.fillStyle = color;
      for (let dy = -r; dy <= r; dy += 2) {
        const halfW = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)) / 2) * 2;
        if (halfW > 0) ctx.fillRect(cx - halfW, cy + dy, halfW * 2, 2);
      }
    };
    drawPixelDisc(moonX, moonY, 30, 'rgba(180, 22, 34, 0.16)');
    drawPixelDisc(moonX, moonY, 22, 'rgba(210, 32, 44, 0.25)');
    drawPixelDisc(moonX, moonY, 16, '#8f1622');
    drawPixelDisc(moonX, moonY, 14, '#c92a35');
    drawPixelDisc(moonX - 2, moonY - 2, 10, '#e8483c');
    // Moon craters
    ctx.fillStyle = '#7a121d';
    ctx.fillRect(moonX + 3, moonY - 5, 5, 4);
    ctx.fillRect(moonX - 7, moonY + 2, 5, 4);
    ctx.fillRect(moonX + 1, moonY + 6, 4, 3);

    // Drifting storm cloud bands
    ctx.fillStyle = flash > 0.3 ? '#3b4a69' : '#0b101d';
    for (let i = 0; i < 6; i++) {
      const cx = Math.round(((i * 115 - vx * 0.06 - time * 8) % (VIEW_W + 140) + (VIEW_W + 140)) % (VIEW_W + 140) - 70);
      const cy = 22 + (i % 3) * 18;
      ctx.fillRect(cx, cy, 88, 10);
      ctx.fillRect(cx + 14, cy - 6, 54, 8);
    }

    // Forked Lightning Bolt in the sky!
    if (this.lightningBolt) {
      ctx.strokeStyle = '#ffffff';
      for (let i = 0; i < this.lightningBolt.length; i++) {
        const s = this.lightningBolt[i];
        ctx.lineWidth = s.main ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(Math.round(s.x1), Math.round(s.y1));
        ctx.lineTo(Math.round(s.x2), Math.round(s.y2));
        ctx.stroke();
      }
    }

    // Far Cypress Tree & Sunken Shack Silhouette Layer (parallax 0.16)
    const farOff = Math.round(vx * 0.16);
    ctx.fillStyle = flash > 0.25 ? '#1c2638' : '#090e18';
    for (let i = -1; i < 10; i++) {
      const baseX = i * 74 - (farOff % 74);
      const treeH = 120 + ((i * 37) % 45);
      // Wide cypress buttress trunk
      ctx.fillRect(baseX + 18, VIEW_H - treeH, 16, treeH);
      ctx.fillRect(baseX + 12, VIEW_H - 46, 28, 46);
      // Twisted dead canopy branches
      ctx.fillRect(baseX, VIEW_H - treeH + 10, 52, 8);
      ctx.fillRect(baseX + 6, VIEW_H - treeH - 4, 38, 12);
      // Hanging Spanish moss
      ctx.fillRect(baseX + 4, VIEW_H - treeH + 18, 4, 24);
      ctx.fillRect(baseX + 44, VIEW_H - treeH + 18, 5, 30);
    }

    // HORROR EASTER EGG: Towering Rougarou Silhouette revealed ONLY in lightning flashes!
    if (this.rougarouReveal > 0) {
      const rx = Math.round(290 - (vx * 0.12) % 180);
      const ry = 108;
      ctx.fillStyle = '#05040a';
      // Hulking werewolf shoulders, jagged ears & claws
      ctx.fillRect(rx - 18, ry + 16, 36, 60);
      ctx.fillRect(rx - 11, ry, 22, 18);
      ctx.fillRect(rx - 12, ry - 9, 5, 10); // left ear
      ctx.fillRect(rx + 7, ry - 9, 5, 10);  // right ear
      ctx.fillRect(rx - 26, ry + 26, 10, 32); // left claw arm
      ctx.fillRect(rx + 16, ry + 26, 10, 32); // right claw arm
      // Piercing blood-red Rougarou eyes!
      ctx.fillStyle = '#ff1f38';
      ctx.fillRect(rx - 6, ry + 6, 4, 3);
      ctx.fillRect(rx + 3, ry + 6, 4, 3);
    }

    // Midground Swamp Trees + Blinking Monster Eyes (parallax 0.35)
    const midOff = Math.round(vx * 0.35);
    for (let i = -1; i < 8; i++) {
      const tx = i * 96 - (midOff % 96);
      ctx.fillStyle = flash > 0.2 ? '#1f2b33' : '#0d151d';
      ctx.fillRect(tx + 24, 20, 22, VIEW_H);
      ctx.fillRect(tx + 16, VIEW_H - 60, 38, 60);
      // Swaying Spanish moss curtains
      const sway = Math.round(Math.sin(time * 2.2 + i) * 2);
      ctx.fillStyle = '#152424';
      ctx.fillRect(tx + 4 + sway, 26, 12, 54);
      ctx.fillRect(tx + 46 + sway, 32, 14, 62);
      ctx.fillRect(tx + 8 + sway, 80, 6, 20);
      ctx.fillRect(tx + 50 + sway, 94, 7, 18);
    }

    // Creepy blinking red eyes peering from the midground dark
    for (let i = 0; i < this.bgEyes.length; i++) {
      const e = this.bgEyes[i];
      const sx = Math.round(e.x - vx * 0.35);
      if (sx < -10 || sx > VIEW_W + 10) continue;
      const blink = Math.sin(time * 1.4 + e.phase);
      if (blink > -0.65) {
        ctx.fillStyle = '#ff263b';
        ctx.fillRect(sx, e.y, 2, 2);
        ctx.fillRect(sx + 5, e.y, 2, 2);
      }
    }

    // Rolling mist band near horizon
    ctx.fillStyle = 'rgba(42, 74, 76, 0.16)';
    for (let i = 0; i < 5; i++) {
      const mx = Math.round(((i * 130 - vx * 0.22 - time * 14) % (VIEW_W + 160) + (VIEW_W + 160)) % (VIEW_W + 160) - 80);
      ctx.fillRect(mx, VIEW_H - 72 + (i % 2) * 14, 120, 22);
    }
  }

  drawTerrain(ctx, level, vx, vy) {
    const startX = Math.max(0, Math.floor(vx / 4) * 4 - 8);
    const endX = Math.min(level.length, vx + VIEW_W + 12);
    const bottomY = vy + VIEW_H + 40;

    // Draw crisp 4px vertical columns for authentic 16-bit curved slope look!
    for (let x = startX; x < endX; x += 4) {
      if (isInPit(level, x)) continue;
      const gy = getGroundY(level, x);
      if (gy === null) continue;
      const iy = Math.round(gy);

      // Deep dark mud body
      ctx.fillStyle = '#141016';
      ctx.fillRect(x, iy + 10, 4, bottomY - iy);

      // Checkerboard 16-bit bayou clay/mud pattern (classic Sonic checkerboard horror twist!)
      const tileCol = (x >> 4) & 1;
      for (let py = iy + 12; py < Math.min(bottomY, iy + 140); py += 16) {
        const tileRow = ((py - iy) >> 4) & 1;
        ctx.fillStyle = (tileCol ^ tileRow) ? '#211921' : '#18121a';
        ctx.fillRect(x, py, 4, 16);
      }

      // Rotten cypress root rim
      ctx.fillStyle = '#3d2a20';
      ctx.fillRect(x, iy + 4, 4, 7);

      // Top mossy wet mud crust
      ctx.fillStyle = (x & 4) ? '#2c5439' : '#1f3f2d';
      ctx.fillRect(x, iy, 4, 5);

      // Wet highlight pixel on very top edge
      ctx.fillStyle = '#538a5e';
      ctx.fillRect(x, iy, 4, 1);
    }
  }

  drawLoops(ctx, level, vx, isFront) {
    for (let i = 0; i < level.loops.length; i++) {
      const lp = level.loops[i];
      if (lp.cx + lp.r + 30 < vx || lp.cx - lp.r - 30 > vx + VIEW_W) continue;

      ctx.save();
      const outerR = lp.r + 14;
      const innerR = lp.r - 4;

      if (!isFront) {
        // Twisted giant cypress root ring
        ctx.beginPath();
        ctx.arc(lp.cx, lp.cy, outerR, 0, Math.PI * 2);
        ctx.lineWidth = 18;
        ctx.strokeStyle = '#1b1314';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(lp.cx, lp.cy, lp.r + 5, 0, Math.PI * 2);
        ctx.lineWidth = 12;
        ctx.strokeStyle = '#3d281f';
        ctx.stroke();

        // Inner mossy track stripe
        ctx.beginPath();
        ctx.arc(lp.cx, lp.cy, innerR, 0, Math.PI * 2);
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#2d573a';
        ctx.stroke();

        // Support pilings down into the swamp
        ctx.fillStyle = '#241815';
        ctx.fillRect(lp.cx - outerR, lp.cy, 10, 120);
        ctx.fillRect(lp.cx + outerR - 10, lp.cy, 10, 120);
      } else {
        // Glowing directional swamp-moss chevron markers along the front lip
        ctx.fillStyle = '#7be082';
        for (let a = 0; a < 8; a++) {
          const ang = (a / 8) * Math.PI * 2;
          const mx = Math.round(lp.cx + Math.cos(ang) * (lp.r + 6));
          const my = Math.round(lp.cy + Math.sin(ang) * (lp.r + 6));
          ctx.fillRect(mx - 1, my - 1, 2, 2);
        }
      }
      ctx.restore();
    }
  }

  drawPlatforms(ctx, level, vx, time) {
    for (let i = 0; i < level.platforms.length; i++) {
      const p = level.platforms[i];
      if (p.collapsed) continue;
      if (p.x + p.w < vx - 20 || p.x > vx + VIEW_W + 20) continue;

      const shakeOff = p.triggered ? Math.round(Math.sin(time * 75) * 2) : 0;
      const py = Math.round(p.y + shakeOff);

      // Wooden pilings below boardwalks (unless high canopy)
      if (!p.canopy) {
        ctx.fillStyle = '#1c1518';
        ctx.fillRect(p.x + 6, py + 8, 6, 130);
        ctx.fillRect(p.x + p.w - 12, py + 8, 6, 130);
      }

      // Main plank beam
      ctx.fillStyle = '#120d11';
      ctx.fillRect(p.x - 1, py - 1, p.w + 2, 10);
      ctx.fillStyle = p.collapsible ? '#633326' : (p.canopy ? '#334d36' : '#4a3123');
      ctx.fillRect(p.x, py, p.w, 8);

      // Plank seams & rusty nails
      ctx.fillStyle = '#241612';
      for (let sx = p.x + 12; sx < p.x + p.w - 4; sx += 14) {
        ctx.fillRect(sx, py, 2, 8);
      }

      // Top highlight (cracked orange-red warning on collapsible planks!)
      ctx.fillStyle = p.collapsible ? '#d96b38' : (p.canopy ? '#5e915c' : '#7a543c');
      ctx.fillRect(p.x, py, p.w, 2);
    }
  }

  drawSpeedPads(ctx, level, vx, time) {
    for (let i = 0; i < level.speedPads.length; i++) {
      const sp = level.speedPads[i];
      if (sp.x + 36 < vx || sp.x - 10 > vx + VIEW_W) continue;
      const pulse = Math.floor(time * 12) % 2 === 0;
      ctx.fillStyle = '#161b26';
      ctx.fillRect(sp.x, sp.y - 5, 30, 6);
      ctx.fillStyle = pulse ? '#ff6a1a' : '#ffd166';
      // Flashing speed chevrons >>
      for (let c = 0; c < 3; c++) {
        const cx = sp.x + 4 + c * 8;
        ctx.fillRect(cx, sp.y - 4, 4, 2);
        ctx.fillRect(cx + 2, sp.y - 2, 4, 2);
      }
    }
  }

  drawCheckpoints(ctx, level, vx, time) {
    for (let i = 0; i < level.checkpoints.length; i++) {
      const cp = level.checkpoints[i];
      if (cp.x < vx - 30 || cp.x > vx + VIEW_W + 30) continue;
      const spr = cp.lit ? this.sprites.lantern.lit : this.sprites.lantern.unlit;
      ctx.drawImage(spr, Math.round(cp.x - 7), Math.round(cp.y - 18));
      if (cp.lit && Math.floor(time * 10) % 2 === 0) {
        ctx.fillStyle = '#fff2a6';
        ctx.fillRect(Math.round(cp.x - 1), Math.round(cp.y - 15), 2, 2);
      }
    }
  }

  drawSmokerShrine(ctx, level, vx, time, smokerSpin) {
    const g = level.goal;
    if (g.x < vx - 60 || g.x > vx + VIEW_W + 60) return;
    const bounce = smokerSpin > 0 ? Math.round(Math.sin(smokerSpin * 28) * 3) : 0;
    ctx.drawImage(this.sprites.smoker, Math.round(g.x - 18), Math.round(g.y - 43 + bounce));
    // Glowing sign above smoker
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(Math.round(g.x - 2), Math.round(g.y - 52 + Math.sin(time * 5) * 2), 4, 4);
  }

  drawSprings(ctx, level, vx) {
    for (let i = 0; i < level.springs.length; i++) {
      const s = level.springs[i];
      if (s.x < vx - 25 || s.x > vx + VIEW_W + 25) continue;
      const spr = s.bounceTimer > 0 ? this.sprites.toad.bounce : this.sprites.toad.idle;
      ctx.drawImage(spr, Math.round(s.x - 9), Math.round(s.y - 9));
    }
  }

  drawEnemies(ctx, level, vx, time) {
    for (let i = 0; i < level.enemies.length; i++) {
      const e = level.enemies[i];
      if (!e.alive) continue;
      if (e.x < vx - 48 || e.x > vx + VIEW_W + 48) continue;

      if (e.type === 'gator') {
        const frame = this.sprites.gator[Math.floor(time * 5 + i) % 2];
        ctx.save();
        ctx.translate(Math.round(e.x), Math.round(e.y - 7));
        ctx.scale(e.dir, 1);
        ctx.drawImage(frame, -16, -7);
        ctx.restore();
      } else if (e.type === 'bat') {
        const frame = this.sprites.bat[Math.floor(time * 9 + i) % 2];
        ctx.drawImage(frame, Math.round(e.x - 9), Math.round(e.y - 4));
      } else if (e.type === 'hand') {
        if (e.rise > 0.05) {
          const offsetY = Math.round((1 - e.rise) * 16);
          ctx.drawImage(this.sprites.hand, Math.round(e.x - 8), Math.round(e.y - 14 + offsetY));
        }
      }
    }
  }

  drawBoudinBalls(ctx, list, vx, time, isScattered) {
    const safeT = Math.max(0, time);
    const frameIdx = Math.floor(safeT * 6) % this.sprites.boudin.length;
    const spr = this.sprites.boudin[frameIdx];
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      if (b.collected) continue;
      if (b.x < vx - 20 || b.x > vx + VIEW_W + 20) continue;
      if (isScattered && b.life < 1.5 && Math.floor(safeT * 18) % 2 === 0) continue;
      const bob = isScattered ? 0 : Math.round(Math.sin(safeT * 4.5 + b.x * 0.04) * 2);
      ctx.drawImage(spr, Math.round(b.x - 7), Math.round(b.y - 7 + bob));
    }
  }

  drawPlayer(ctx, player, time) {
    // High-speed golden-crimson afterimages
    for (let i = 0; i < player.afterimages.length; i++) {
      const img = player.afterimages[i];
      ctx.save();
      ctx.globalAlpha = img.alpha * 0.55;
      ctx.translate(Math.round(img.x), Math.round(img.y - 10));
      if (img.rolling) {
        ctx.drawImage(this.sprites.nutria.ballHot[0], -10, -9);
      } else {
        ctx.scale(img.facing, 1);
        ctx.drawImage(this.sprites.nutria.sprint[0], -12, -14);
      }
      ctx.restore();
    }

    // Invulnerability blink after getting hit
    if (player.invulnTimer > 0 && Math.floor(time * 22) % 2 === 0) {
      return;
    }

    ctx.save();
    ctx.translate(Math.round(player.x), Math.round(player.y));

    const speed = player.getSpeed();
    if (player.hurt) {
      ctx.scale(player.facing, 1);
      ctx.drawImage(this.sprites.nutria.hurt, -12, -20);
    } else if (player.spindashing || player.rolling || !player.grounded || player.activeLoop) {
      const hot = speed > 270 || player.spindashing || !!player.activeLoop;
      const frames = hot ? this.sprites.nutria.ballHot : this.sprites.nutria.ball;
      const idx = Math.floor(player.spinFrame) % frames.length;
      ctx.translate(0, -9);
      ctx.drawImage(frames[idx], -10, -9);
    } else if (player.crouching) {
      ctx.rotate(player.angle);
      ctx.scale(player.facing, 1);
      ctx.drawImage(this.sprites.nutria.crouch, -12, -19);
    } else {
      ctx.rotate(player.angle);
      ctx.scale(player.facing, 1);
      let spr;
      if (Math.abs(player.vx) < 12) {
        spr = this.sprites.nutria.idle[Math.floor(time * 2.5) % 2];
      } else if (Math.abs(player.vx) > 250) {
        spr = this.sprites.nutria.sprint[Math.floor(time * 18) % 2];
      } else {
        const rate = 7 + Math.abs(player.vx) * 0.045;
        spr = this.sprites.nutria.run[Math.floor(time * rate) % this.sprites.nutria.run.length];
      }
      ctx.drawImage(spr, -12, -19);
    }

    ctx.restore();
  }

  drawGhostGator(ctx, gator, time) {
    const spr = this.sprites.ghostGator[Math.floor(time * 8) % 2];
    const bob = Math.round(Math.sin(time * 10) * 3);
    ctx.save();
    // Eerie spectral aura
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = '#9cf5ff';
    ctx.fillRect(Math.round(gator.x - 42), Math.round(gator.y - 38 + bob), 76, 40);
    ctx.globalAlpha = 0.94;
    ctx.drawImage(spr, Math.round(gator.x - 40), Math.round(gator.y - 36 + bob));
    ctx.restore();
  }

  drawWaterZones(ctx, level, vx, time) {
    for (let i = 0; i < level.waterZones.length; i++) {
      const w = level.waterZones[i];
      if (w.x2 < vx || w.x1 > vx + VIEW_W) continue;
      const xStart = Math.max(w.x1, vx - 8);
      const xEnd = Math.min(w.x2, vx + VIEW_W + 8);
      const width = xEnd - xStart;

      // Dark murky deadwater body
      ctx.fillStyle = 'rgba(11, 44, 48, 0.62)';
      ctx.fillRect(xStart, w.y, width, 180);

      // Animated pixel surface ripple
      ctx.fillStyle = 'rgba(108, 194, 174, 0.55)';
      for (let rx = Math.floor(xStart / 12) * 12; rx < xEnd; rx += 12) {
        const wave = Math.round(Math.sin(time * 5 + rx * 0.08) * 1);
        ctx.fillRect(rx, w.y + wave, 8, 2);
      }

      // Eerie swamp gas bubbles
      ctx.fillStyle = '#7be082';
      for (let bx = Math.floor(xStart / 56) * 56; bx < xEnd; bx += 56) {
        const lift = ((time * 22 + bx) % 26);
        ctx.fillRect(bx + 12, Math.round(w.y + 26 - lift), 2, 2);
      }
    }
  }

  drawParticles(ctx, particles) {
    for (let i = 0; i < particles.list.length; i++) {
      const p = particles.list[i];
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
  }

  drawRain(ctx) {
    ctx.strokeStyle = this.lightningAlpha > 0.3
      ? 'rgba(220, 240, 255, 0.55)'
      : 'rgba(145, 175, 205, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < this.raindrops.length; i++) {
      const r = this.raindrops[i];
      ctx.moveTo(Math.round(r.x), Math.round(r.y));
      ctx.lineTo(Math.round(r.x - r.len * 0.32), Math.round(r.y + r.len));
    }
    ctx.stroke();
  }

  drawLightingMask(ctx, state, vx, vy) {
    const { level, player, scatteredBoudin, ghostGator, time } = state;
    const lctx = this.lightCtx;

    // Base swamp darkness (clears dramatically during lightning strikes!)
    const darkness = Math.max(0.06, 0.78 - this.lightningAlpha * 0.74);

    lctx.globalCompositeOperation = 'source-over';
    lctx.clearRect(0, 0, VIEW_W, VIEW_H);
    lctx.fillStyle = `rgba(4, 6, 15, ${darkness})`;
    lctx.fillRect(0, 0, VIEW_W, VIEW_H);

    // Punch warm light circles out of the darkness
    lctx.globalCompositeOperation = 'destination-out';

    const punchLight = (sx, sy, radius, strength = 1.0) => {
      if (sx + radius < 0 || sx - radius > VIEW_W || sy + radius < 0 || sy - radius > VIEW_H) return;
      const g = lctx.createRadialGradient(sx, sy, radius * 0.12, sx, sy, radius);
      g.addColorStop(0, `rgba(255,255,255,${strength})`);
      g.addColorStop(0.55, `rgba(255,255,255,${strength * 0.65})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      lctx.fillStyle = g;
      lctx.fillRect(sx - radius, sy - radius, radius * 2, radius * 2);
    };

    // Player Speed-Light!
    const px = player.x - vx;
    const py = player.y - 10 - vy;
    const flicker = Math.sin(time * 16) * 2;
    punchLight(px, py, player.lightRadius + flicker, 1.0);

    // Warm glow around every visible Boudin Ball!
    for (let i = 0; i < level.boudin.length; i++) {
      const b = level.boudin[i];
      if (b.collected) continue;
      punchLight(b.x - vx, b.y - vy, 28, 0.78);
    }
    for (let i = 0; i < scatteredBoudin.length; i++) {
      const b = scatteredBoudin[i];
      punchLight(b.x - vx, b.y - vy, 26, 0.85);
    }

    // Lit Checkpoints
    for (let i = 0; i < level.checkpoints.length; i++) {
      const cp = level.checkpoints[i];
      if (cp.lit) {
        punchLight(cp.x - vx, cp.y - 12 - vy, 82 + Math.sin(time * 9 + i) * 4, 0.95);
      } else {
        punchLight(cp.x - vx, cp.y - 12 - vy, 26, 0.45);
      }
    }

    // Glowing Bounce Toads
    for (let i = 0; i < level.springs.length; i++) {
      const s = level.springs[i];
      punchLight(s.x - vx, s.y - 4 - vy, 34, 0.65);
    }

    // Smoker Shrine
    punchLight(level.goal.x - vx, level.goal.y - 20 - vy, 110, 1.0);

    // Albino Ghost Gator eerie spectral glare
    if (ghostGator && ghostGator.active) {
      punchLight(ghostGator.x - vx, ghostGator.y - 18 - vy, 95, 0.92);
    }

    // Composite darkness onto main canvas
    ctx.drawImage(this.lightCanvas, 0, 0);

    // Subtle warm ember tint around player when moving fast
    if (player.getSpeed() > 260) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(px, py, 2, px, py, 36);
      g.addColorStop(0, 'rgba(255, 145, 35, 0.25)');
      g.addColorStop(1, 'rgba(255, 80, 10, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(px - 36, py - 36, 72, 72);
      ctx.restore();
    }
  }

  drawHUD(ctx, boudinCount, time, player, chaseActive, bannerTimer) {
    // Crisp 16-bit HUD bar top-left
    ctx.save();
    ctx.fillStyle = 'rgba(7, 10, 18, 0.72)';
    ctx.fillRect(8, 8, 168, 42);
    ctx.strokeStyle = '#384666';
    ctx.lineWidth = 1;
    ctx.strokeRect(8.5, 8.5, 167, 41);

    // Boudin icon & count (flashes crimson at 0!)
    ctx.drawImage(this.sprites.boudin[0], 12, 11);
    const dangerZero = boudinCount === 0 && Math.floor(time * 7) % 2 === 0;
    ctx.font = 'bold 8px "Press Start 2P", monospace';
    ctx.fillStyle = dangerZero ? '#ff3347' : '#f7b538';
    ctx.fillText(`BOUDIN`, 29, 20);
    ctx.fillStyle = dangerZero ? '#ff3347' : '#ffffff';
    ctx.fillText(`${String(boudinCount).padStart(2, '0')}`, 92, 20);

    // Timer
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    ctx.fillStyle = '#8e9ab5';
    ctx.fillText(`TIME`, 14, 33);
    ctx.fillStyle = '#eae6d9';
    ctx.fillText(timeStr, 62, 33);

    // Speedometer bar
    const spdRatio = Math.min(1, player.getSpeed() / 430);
    ctx.fillStyle = '#8e9ab5';
    ctx.fillText(`SPD`, 14, 45);
    ctx.fillStyle = '#181e2e';
    ctx.fillRect(46, 39, 120, 6);
    ctx.fillStyle = spdRatio > 0.65 ? '#ff6a1a' : (spdRatio > 0.35 ? '#f7b538' : '#52b87a');
    ctx.fillRect(46, 39, Math.round(120 * spdRatio), 6);

    // ALBINO GHOST GATOR CHASE WARNING!
    if (chaseActive) {
      const flash = Math.floor(time * 8) % 2 === 0;
      ctx.fillStyle = flash ? 'rgba(175, 18, 32, 0.88)' : 'rgba(65, 8, 16, 0.85)';
      ctx.fillRect(156, 240, 168, 20);
      ctx.strokeStyle = '#ff4d5a';
      ctx.strokeRect(156.5, 240.5, 167, 19);
      ctx.fillStyle = '#fff3d1';
      ctx.font = 'bold 7px "Press Start 2P", monospace';
      ctx.fillText('RUN! GHOST GATOR!', 172, 253);
    }

    // Classic 16-bit Sonic-style Zone Title Card at level start
    if (bannerTimer > 0) {
      const slide = bannerTimer < 0.5 ? (1 - bannerTimer / 0.5) * 260 : 0;
      ctx.fillStyle = 'rgba(10, 13, 24, 0.9)';
      ctx.fillRect(92 - slide, 86, 296, 56);
      ctx.fillStyle = '#c9222b';
      ctx.fillRect(92 - slide, 86, 8, 56);
      ctx.fillStyle = '#f7b538';
      ctx.font = 'bold 10px "Press Start 2P", monospace';
      ctx.fillText('ATCHAFALAYA DEADWATER', 110 - slide, 108);
      ctx.fillStyle = '#eae6d9';
      ctx.font = 'bold 8px "Press Start 2P", monospace';
      ctx.fillText('ACT 1  -  FLOODED BOARDWALK', 110 - slide, 127);
    }

    ctx.restore();
  }
}
