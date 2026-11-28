// BAYOU BLITZ: Nutria Nightmare — Main Game Loop, Multi-Act Progression, Boss Chase & UI Wiring
import { HorrorAudio } from './audio.js';
import { NutriaPlayer } from './player.js';
import { ParticleSystem } from './particles.js';
import { BayouRenderer, VIEW_W, VIEW_H } from './renderer.js';
import { createLevelById, ZONE_LIST } from './levels.js';
import { getGroundY } from './physics.js';

const canvas = document.getElementById('game-canvas');
const titleScreen = document.getElementById('title-screen');
const pauseScreen = document.getElementById('pause-screen');
const gameoverScreen = document.getElementById('gameover-screen');
const clearScreen = document.getElementById('clear-screen');
const atmosphereOverlay = document.getElementById('atmosphere-overlay');

const btnStart = document.getElementById('btn-start');
const btnResume = document.getElementById('btn-resume');
const btnPauseRestart = document.getElementById('btn-pause-restart');
const btnPauseZones = document.getElementById('btn-pause-zones');
const btnGameoverRetry = document.getElementById('btn-gameover-retry');
const btnGameoverZones = document.getElementById('btn-gameover-zones');
const btnNextAct = document.getElementById('btn-next-act');
const btnPlayAgain = document.getElementById('btn-play-again');
const btnClearZones = document.getElementById('btn-clear-zones');
const btnZones = document.getElementById('btn-zones');
const btnMute = document.getElementById('btn-mute');
const btnCrt = document.getElementById('btn-crt');
const btnRestart = document.getElementById('btn-restart');
const zoneCards = document.querySelectorAll('.zone-card');

const audio = new HorrorAudio();
const particles = new ParticleSystem();
const renderer = new BayouRenderer(canvas);

// Input state (Keyboard + Mobile Touch)
const input = { left: false, right: false, down: false, jump: false };

const keyMap = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowDown: 'down',
  KeyS: 'down',
  Space: 'jump',
  KeyZ: 'jump',
  KeyW: 'jump',
  ArrowUp: 'jump',
};

window.addEventListener('keydown', (e) => {
  const mapped = keyMap[e.code];
  if (mapped) {
    e.preventDefault();
    input[mapped] = true;
  }
  if (e.code === 'KeyM') {
    toggleMuteUI();
  } else if (e.code === 'KeyC') {
    toggleCrtUI();
  } else if (e.code === 'KeyR' && mode === 'playing') {
    startNewRun();
  } else if ((e.code === 'Escape' || e.code === 'KeyP') && (mode === 'playing' || mode === 'paused')) {
    togglePause();
  } else if (e.code === 'Enter' && mode === 'title') {
    startNewRun();
  }
});

window.addEventListener('keyup', (e) => {
  const mapped = keyMap[e.code];
  if (mapped) {
    input[mapped] = false;
  }
});

// Wire mobile touch buttons
document.querySelectorAll('.touch-btn').forEach((btn) => {
  const key = btn.dataset.key;
  const press = (e) => {
    e.preventDefault();
    input[key] = true;
    btn.classList.add('pressed');
  };
  const release = (e) => {
    e.preventDefault();
    input[key] = false;
    btn.classList.remove('pressed');
  };
  btn.addEventListener('touchstart', press, { passive: false });
  btn.addEventListener('touchend', release, { passive: false });
  btn.addEventListener('touchcancel', release, { passive: false });
  btn.addEventListener('mousedown', press);
  btn.addEventListener('mouseup', release);
  btn.addEventListener('mouseleave', release);
});

// Game State
const MAX_LIVES = 3;
let mode = 'title'; // 'title' | 'playing' | 'paused' | 'gameover' | 'clear'
let selectedZoneId = 1;
let level = createLevelById(selectedZoneId);
let player = new NutriaPlayer(level.spawn.x, level.spawn.y);
let lives = MAX_LIVES;
let boudinCount = 0;
let kills = 0;
let runTime = 0;
let scatteredBoudin = [];
let respawnPoint = { x: level.spawn.x, y: level.spawn.y };
let camX = 0;
let camY = 40;
let shakeMag = 0;
let hitStop = 0;
let jumpscareTimer = 0;
let pendingRespawn = false;
let bannerTimer = 0;
let smokerSpin = 0;
let actClearTimer = 0;

let ghostGator = {
  active: false,
  x: 0,
  y: 220,
  speed: 235,
  defeated: false,
};

function addShake(amount) {
  shakeMag = Math.max(shakeMag, amount);
}

function toggleMuteUI() {
  audio.init();
  const muted = audio.toggleMute();
  btnMute.textContent = muted ? 'AUDIO: OFF' : 'AUDIO: ON';
}

function toggleCrtUI() {
  atmosphereOverlay.classList.toggle('hidden');
  btnCrt.textContent = atmosphereOverlay.classList.contains('hidden') ? 'VIGNETTE: OFF' : 'VIGNETTE: ON';
}

function togglePause() {
  if (mode === 'playing') {
    mode = 'paused';
    pauseScreen.classList.add('active');
  } else if (mode === 'paused') {
    mode = 'playing';
    pauseScreen.classList.remove('active');
  }
}

function selectZonePreview(zoneId) {
  selectedZoneId = zoneId;
  zoneCards.forEach((c) => {
    c.classList.toggle('active', Number(c.dataset.zone) === zoneId);
  });
  if (mode === 'title') {
    level = createLevelById(selectedZoneId);
    player = new NutriaPlayer(level.spawn.x, level.spawn.y);
  }
}

function returnToZoneSelect() {
  mode = 'title';
  audio.setChaseMode(false);
  pauseScreen.classList.remove('active');
  gameoverScreen.classList.remove('active');
  clearScreen.classList.remove('active');
  titleScreen.classList.add('active');
  selectZonePreview(selectedZoneId);
}

function startNewRun(zoneId = selectedZoneId) {
  selectedZoneId = zoneId;
  zoneCards.forEach((c) => {
    c.classList.toggle('active', Number(c.dataset.zone) === selectedZoneId);
  });

  audio.init();
  audio.setZone(selectedZoneId);
  audio.setChaseMode(false);
  audio.startMusic();

  level = createLevelById(selectedZoneId);
  respawnPoint = { x: level.spawn.x, y: level.spawn.y };
  player = new NutriaPlayer(respawnPoint.x, respawnPoint.y);
  lives = MAX_LIVES;
  boudinCount = 0;
  kills = 0;
  runTime = 0;
  scatteredBoudin = [];
  particles.clear();
  camX = 0;
  camY = 36;
  shakeMag = 0;
  hitStop = 0;
  jumpscareTimer = 0;
  pendingRespawn = false;
  bannerTimer = 2.8;
  smokerSpin = 0;
  actClearTimer = 0;
  ghostGator = { active: false, x: 0, y: 220, speed: 235, defeated: false };

  titleScreen.classList.remove('active');
  pauseScreen.classList.remove('active');
  gameoverScreen.classList.remove('active');
  clearScreen.classList.remove('active');
  mode = 'playing';

  // Dramatic opening thunder flash!
  renderer.triggerLightning(audio, addShake, false);
}

function triggerDeath() {
  if (pendingRespawn || mode !== 'playing') return;
  pendingRespawn = true;
  lives = Math.max(0, lives - 1);
  jumpscareTimer = 0.65;
  audio.playJumpscare();
  addShake(9);
}

function respawnAtCheckpoint() {
  pendingRespawn = false;
  jumpscareTimer = 0;

  if (lives <= 0) {
    mode = 'gameover';
    audio.setChaseMode(false);
    gameoverScreen.classList.add('active');
    return;
  }

  boudinCount = 0;
  scatteredBoudin = [];

  // Reset collapsed planks so checkpoint run is always passable!
  for (let i = 0; i < level.platforms.length; i++) {
    const p = level.platforms[i];
    p.triggered = false;
    p.timer = 0;
    p.collapsed = false;
  }

  // Reset Ghost Gator if respawning before or during chase
  ghostGator.active = false;
  ghostGator.defeated = false;
  audio.setChaseMode(false);

  player.reset(respawnPoint.x, respawnPoint.y - 6);
  player.invulnTimer = 1.6;
  camX = Math.max(0, player.x - 150);
  renderer.triggerLightning(audio, addShake, false);
}

function damagePlayer(fromX) {
  if (player.invulnTimer > 0 || pendingRespawn) return;

  if (boudinCount > 0) {
    // Classic Sonic Boudin-Ball Scatter Shield!
    const toDrop = Math.min(boudinCount, 24);
    boudinCount = 0;
    for (let i = 0; i < toDrop; i++) {
      const spread = -Math.PI * 0.85 + (i / Math.max(1, toDrop - 1)) * Math.PI * 0.7;
      const spd = 115 + (i % 3) * 45 + Math.random() * 25;
      scatteredBoudin.push({
        x: player.x,
        y: player.y - 10,
        vx: Math.cos(spread) * spd,
        vy: Math.sin(spread) * spd - 65,
        life: 5.5,
        pickupDelay: 0.45,
        collected: false,
      });
    }
    player.takeKnockback(fromX);
    audio.playBoudinScatter();
    renderer.triggerLightning(audio, addShake, false);
    hitStop = 0.06;
  } else {
    // 0 Boudin Balls = Horror Jumpscare & Respawn!
    triggerDeath();
  }
}

function updateWorld(dt) {
  if (bannerTimer > 0) bannerTimer = Math.max(0, bannerTimer - dt);

  if (pendingRespawn) {
    jumpscareTimer -= dt;
    if (jumpscareTimer <= 0) {
      respawnAtCheckpoint();
    }
    return;
  }

  // Victory spin-down before Act Clear modal
  if (actClearTimer > 0) {
    actClearTimer -= dt;
    smokerSpin += dt;
    if (Math.random() < 0.55) {
      particles.spawnSmoke(level.goal.x + 8, level.goal.y - 42, '#ffd166');
      particles.spawnBoudinSparkle(level.goal.x, level.goal.y - 24);
    }
    player.vx *= Math.max(0, 1 - dt * 3);
    player.x += player.vx * dt;
    particles.update(dt);
    if (actClearTimer <= 0) {
      showActClear();
    }
    return;
  }

  runTime += dt;

  // Update player
  player.update(dt, input, level, audio, particles, {
    shake: addShake,
    onPitDeath: triggerDeath,
  });

  // Collapsing wooden boardwalk planks
  for (let i = 0; i < level.platforms.length; i++) {
    const p = level.platforms[i];
    if (p.triggered && !p.collapsed) {
      p.timer -= dt;
      if (p.timer <= 0) {
        p.collapsed = true;
        particles.spawnPlankDebris(p.x, p.y, p.w);
        if (player.onPlatform === p) {
          player.onPlatform = null;
          player.grounded = false;
        }
      }
    }
  }

  // Crawfish-boiler Speed Pads
  for (let i = 0; i < level.speedPads.length; i++) {
    const sp = level.speedPads[i];
    if (Math.abs(player.x - (sp.x + 15)) < 20 && Math.abs(player.y - sp.y) < 18 && player.grounded) {
      if (player.vx < sp.boost) {
        player.vx = sp.boost;
        player.facing = 1;
        player.rolling = true;
        audio.playSpinLaunch();
        addShake(3);
        for (let k = 0; k < 8; k++) particles.spawnMudSpark(sp.x + 12, sp.y - 4, -1, true);
      }
    }
  }

  // Glowing Swamp Toad Springs
  for (let i = 0; i < level.springs.length; i++) {
    const s = level.springs[i];
    if (s.bounceTimer > 0) s.bounceTimer = Math.max(0, s.bounceTimer - dt);
    if (Math.abs(player.x - s.x) < 16 && Math.abs(player.y - s.y) < 16 && player.vy >= -40) {
      player.grounded = false;
      player.onPlatform = null;
      player.rolling = true;
      player.vy = s.power;
      s.bounceTimer = 0.25;
      audio.playSpring();
      particles.spawnBoudinSparkle(s.x, s.y - 6);
    }
  }

  // Oil Lantern Checkpoints
  for (let i = 0; i < level.checkpoints.length; i++) {
    const cp = level.checkpoints[i];
    if (!cp.lit && Math.abs(player.x - cp.x) < 22 && Math.abs(player.y - cp.y) < 36) {
      cp.lit = true;
      respawnPoint = { x: cp.x, y: cp.y };
      audio.playCheckpoint();
      particles.spawnBoudinSparkle(cp.x, cp.y - 14);
    }
  }

  // Collect world Boudin Balls
  const pickupR = player.activeLoop ? 22 : 19;
  const pickupR2 = pickupR * pickupR;
  for (let i = 0; i < level.boudin.length; i++) {
    const b = level.boudin[i];
    if (b.collected) continue;
    const dx = player.x - b.x;
    const dy = (player.y - 10) - b.y;
    if (dx * dx + dy * dy < pickupR2) {
      b.collected = true;
      boudinCount++;
      player.boudinCombo++;
      player.boudinComboTimer = 0.7;
      audio.playBoudin(player.boudinCombo);
      particles.spawnBoudinSparkle(b.x, b.y);
    }
  }

  // Update & re-collect scattered Boudin Balls
  for (let i = scatteredBoudin.length - 1; i >= 0; i--) {
    const b = scatteredBoudin[i];
    b.life -= dt;
    b.pickupDelay = Math.max(0, b.pickupDelay - dt);
    if (b.life <= 0) {
      scatteredBoudin.splice(i, 1);
      continue;
    }
    b.vy += 580 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    const gy = getGroundY(level, b.x);
    if (gy !== null && b.y >= gy - 5 && b.vy > 0) {
      b.y = gy - 5;
      b.vy = -b.vy * 0.62;
      b.vx *= 0.84;
    }
    if (b.pickupDelay <= 0) {
      const dx = player.x - b.x;
      const dy = (player.y - 10) - b.y;
      if (dx * dx + dy * dy < 18 * 18) {
        boudinCount++;
        audio.playBoudin(0);
        particles.spawnBoudinSparkle(b.x, b.y);
        scatteredBoudin.splice(i, 1);
      }
    }
  }

  // Update Swamp Horror Enemies & combat collisions
  for (let i = 0; i < level.enemies.length; i++) {
    const e = level.enemies[i];
    if (!e.alive) continue;

    if (e.type === 'gator') {
      e.x += e.dir * e.speed * dt;
      if (e.x < e.homeX - e.patrol) e.dir = 1;
      if (e.x > e.homeX + e.patrol) e.dir = -1;
      const gy = getGroundY(level, e.x);
      if (gy !== null) e.y = gy;
    } else if (e.type === 'bat') {
      e.y = e.homeY + Math.sin(runTime * 3.4 + e.phase) * e.amp;
      e.x = e.homeX + Math.cos(runTime * 1.9 + e.phase) * 28;
    } else if (e.type === 'hand') {
      const dist = Math.abs(player.x - e.x);
      const targetRise = dist < 130 ? (Math.sin(runTime * 4 + e.phase) > -0.2 ? 1 : 0.25) : 0;
      e.rise += (targetRise - e.rise) * Math.min(1, dt * 7);
    }

    // Check collision with player
    const hitW = e.type === 'gator' ? 18 : 13;
    const hitH = e.type === 'gator' ? 14 : 14;
    const ey = e.type === 'bat' ? e.y : e.y - 8;
    if (e.type === 'hand' && e.rise < 0.45) continue;

    if (Math.abs(player.x - e.x) < hitW && Math.abs((player.y - 10) - ey) < hitH) {
      if (player.isAttacking() && e.type !== 'hand') {
        // SMASH MONSTER!
        e.alive = false;
        kills++;
        if (!player.grounded) {
          player.vy = -275; // Classic Sonic enemy bounce!
        }
        audio.playEnemySmash();
        particles.spawnEnemyPoof(e.x, ey);
        addShake(3);
        hitStop = 0.04;
      } else {
        damagePlayer(e.x);
      }
    }
  }

  // --- ZONE BOSS CLIMAX CHASE! ---
  if (!ghostGator.active && !ghostGator.defeated && player.x >= level.chaseTriggerX) {
    ghostGator.active = true;
    ghostGator.x = player.x - 195;
    ghostGator.y = player.y;
    audio.setChaseMode(true);
    if (level.bossType === 'banshee') audio.playBansheeWail();
    else if (level.bossType === 'rougarou') audio.playRougarouHowl();
    else audio.playGatorRoar();
    renderer.triggerLightning(audio, addShake, true);
  }

  if (ghostGator.active) {
    // Menacing rubber-band chase speed (scales up slightly across Acts 1 -> 3!)
    const actBonus = (level.id - 1) * 16;
    const distBehind = player.x - ghostGator.x;
    const chaseSpeed = (distBehind > 190 ? 335 : (distBehind > 110 ? 255 : 225)) + actBonus;
    ghostGator.x += chaseSpeed * dt;
    const gy = getGroundY(level, ghostGator.x);
    const targetY = gy !== null ? gy : player.y;
    ghostGator.y += (targetY - ghostGator.y) * Math.min(1, dt * 8);

    if (Math.random() < 0.45) {
      const smokeCol = level.bossType === 'banshee' ? '#8fffc8' : (level.bossType === 'rougarou' ? '#ff5568' : '#a6d8eb');
      particles.spawnSmoke(ghostGator.x - 32, ghostGator.y - 14, smokeCol);
    }

    // Contact collision!
    if (Math.abs(player.x - (ghostGator.x + 12)) < 24 && Math.abs((player.y - 10) - (ghostGator.y - 16)) < 22) {
      triggerDeath();
    }
  }

  // --- BOUDIN SMOKER SHRINE (LEVEL GOAL!) ---
  if (Math.random() < 0.25) {
    particles.spawnSmoke(level.goal.x + 8, level.goal.y - 42, '#cfd6e6');
  }
  if (player.x >= level.goal.x - 18) {
    actClearTimer = 1.65;
    smokerSpin = 0.01;
    if (ghostGator.active) {
      ghostGator.active = false;
      ghostGator.defeated = true;
      particles.spawnEnemyPoof(ghostGator.x, ghostGator.y - 16);
    }
    audio.setChaseMode(false);
    audio.playActClear();
    renderer.triggerLightning(audio, addShake, true);
  }

  particles.update(dt);
}

function showActClear() {
  mode = 'clear';
  const mins = Math.floor(runTime / 60);
  const secs = Math.floor(runTime % 60);
  const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const mph = Math.round(player.topSpeed * 0.16);
  const timeBonus = Math.max(500, Math.round(6500 - runTime * 42));
  const totalScore = timeBonus + boudinCount * 100 + kills * 250;

  let rank = 'C';
  if (totalScore >= 8500 && runTime < 85) rank = 'S';
  else if (totalScore >= 6500) rank = 'A';
  else if (totalScore >= 4500) rank = 'B';

  const hasNext = selectedZoneId < ZONE_LIST.length;
  document.getElementById('clear-badge').textContent = hasNext
    ? `SURVIVED ${level.name}`
    : 'ALL 3 HAUNTED ZONES CONQUERED!';
  document.getElementById('clear-heading').textContent = hasNext
    ? `ACT ${level.id} COMPLETE`
    : 'BAYOU LEGEND!';

  if (hasNext) {
    btnNextAct.classList.remove('hidden-btn');
    btnNextAct.textContent = `NEXT: ACT ${selectedZoneId + 1} →`;
  } else {
    btnNextAct.classList.add('hidden-btn');
  }

  document.getElementById('stat-time').textContent = timeStr;
  document.getElementById('stat-boudin').textContent = String(boudinCount);
  document.getElementById('stat-kills').textContent = String(kills);
  document.getElementById('stat-speed').textContent = `${mph} MPH`;
  document.getElementById('stat-score').textContent = totalScore.toLocaleString();
  document.getElementById('clear-rank').textContent = rank;

  clearScreen.classList.add('active');
}

// Camera tracking with Sonic-style speed look-ahead
function updateCamera(dt) {
  const lookAhead = player.facing * 52 + player.vx * 0.16;
  const targetX = Math.max(0, Math.min(level.length - VIEW_W, player.x - VIEW_W * 0.38 + lookAhead));
  const targetY = Math.max(-20, Math.min(130, player.y - VIEW_H * 0.64));

  camX += (targetX - camX) * Math.min(1, dt * 8.5);
  camY += (targetY - camY) * Math.min(1, dt * 6.5);

  if (shakeMag > 0.1) {
    shakeMag *= Math.pow(0.05, dt);
  } else {
    shakeMag = 0;
  }
}

// Wire buttons & 3-Zone Selector
zoneCards.forEach((card) => {
  card.addEventListener('click', () => {
    selectZonePreview(Number(card.dataset.zone));
  });
});

btnStart.addEventListener('click', () => startNewRun(selectedZoneId));
btnResume.addEventListener('click', togglePause);
btnPauseRestart.addEventListener('click', () => startNewRun(selectedZoneId));
btnPauseZones.addEventListener('click', returnToZoneSelect);
btnGameoverRetry.addEventListener('click', () => startNewRun(selectedZoneId));
btnGameoverZones.addEventListener('click', returnToZoneSelect);
btnNextAct.addEventListener('click', () => startNewRun(Math.min(ZONE_LIST.length, selectedZoneId + 1)));
btnPlayAgain.addEventListener('click', () => startNewRun(selectedZoneId));
btnClearZones.addEventListener('click', returnToZoneSelect);
btnZones.addEventListener('click', returnToZoneSelect);
btnMute.addEventListener('click', toggleMuteUI);
btnCrt.addEventListener('click', toggleCrtUI);
btnRestart.addEventListener('click', () => {
  if (mode !== 'title') startNewRun(selectedZoneId);
});

// Fixed-timestep 60 FPS main loop
let lastTime = null;
let accumulator = 0;
const STEP = 1 / 60;
let idleTime = 0;

function frame(now) {
  if (lastTime === null) lastTime = now;
  const rawDt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
  lastTime = now;

  if (mode === 'title') {
    idleTime += rawDt;
    // Live spooky animated swamp backdrop behind the title screen!
    camX = (idleTime * 28) % 2400;
    camY = 38;
    renderer.updateAtmosphere(rawDt, null, null, false);
    renderer.render({
      level,
      player,
      camX,
      camY,
      shakeX: 0,
      shakeY: 0,
      time: idleTime,
      boudinCount: 0,
      lives: MAX_LIVES,
      maxLives: MAX_LIVES,
      scatteredBoudin: [],
      particles,
      ghostGator,
      jumpscareTimer: 0,
      bannerTimer: 0,
      chaseActive: false,
      smokerSpin: 0,
    });
  } else if (mode === 'playing') {
    if (hitStop > 0) {
      hitStop -= rawDt;
    } else {
      accumulator += rawDt;
      while (accumulator >= STEP) {
        updateWorld(STEP);
        updateCamera(STEP);
        renderer.updateAtmosphere(STEP, audio, addShake, ghostGator.active);
        accumulator -= STEP;
      }
    }

    const sx = (Math.random() - 0.5) * 2 * shakeMag;
    const sy = (Math.random() - 0.5) * 2 * shakeMag;

    renderer.render({
      level,
      player,
      camX,
      camY,
      shakeX: sx,
      shakeY: sy,
      time: runTime,
      boudinCount,
      lives,
      maxLives: MAX_LIVES,
      scatteredBoudin,
      particles,
      ghostGator,
      jumpscareTimer,
      bannerTimer,
      chaseActive: ghostGator.active,
      smokerSpin,
    });
  }

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
