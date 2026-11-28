// Modern HD Illustrated Character, Creature & Prop Renderer for BAYOU BLITZ
// Renders smooth, anti-aliased, shaded, rim-lit, articulated 2D indie-game artwork
// in logical world coordinates scaled 3x to native 1440x810 HD.

export function drawNutriaHD(ctx, player, time) {
  const speed = player.getSpeed();
  const absVx = Math.abs(player.vx);

  // High-speed cinematic ember/motion afterimages
  for (let i = 0; i < player.afterimages.length; i++) {
    const img = player.afterimages[i];
    ctx.save();
    ctx.globalAlpha = img.alpha * 0.42;
    ctx.translate(img.x, img.y - 10);
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 12);
    g.addColorStop(0, 'rgba(255, 190, 75, 0.9)');
    g.addColorStop(0.6, 'rgba(225, 85, 25, 0.5)');
    g.addColorStop(1, 'rgba(180, 30, 20, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Invulnerability blink
  if (player.invulnTimer > 0 && Math.floor(time * 20) % 2 === 0) return;

  ctx.save();
  ctx.translate(player.x, player.y);

  // Soft grounded contact shadow
  if (player.grounded) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 0.5, 11, 2.6, player.angle, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- SPIN-BALL / ROLL / JUMP / SPIN-DASH ---
  if (player.spindashing || player.rolling || !player.grounded || player.activeLoop) {
    const hot = speed > 245 || player.spindashing || !!player.activeLoop;
    drawNutriaSpinBallHD(ctx, player.spinFrame * 0.45, hot, speed, player.spindashing);
    ctx.restore();
    return;
  }

  // --- STANDING / RUNNING / CROUCHING / HURT NUTRIA ---
  ctx.rotate(player.angle);
  ctx.scale(player.facing, 1);

  const isRunning = absVx >= 14;
  const isSprinting = absVx > 245;
  const runPhase = time * (10 + absVx * 0.055);
  const breath = Math.sin(time * 3.6) * 0.6;
  const crouchSquash = player.crouching ? 0.72 : 1.0;
  const lean = player.hurt ? -0.35 : (isSprinting ? 0.34 : (isRunning ? 0.18 : 0.03));

  ctx.save();
  ctx.scale(1, crouchSquash);
  ctx.translate(0, -10 + (isRunning ? Math.abs(Math.sin(runPhase)) * -1.4 : breath * 0.5));
  ctx.rotate(lean);

  // 1. Dynamic whip-like scaly Louisiana nutria tail
  const tailWave = Math.sin(time * (isRunning ? 16 : 4)) * (isRunning ? 2.5 : 1.5);
  ctx.strokeStyle = '#36232b';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, 3);
  ctx.bezierCurveTo(-15, 4 + tailWave, -21, 1 - tailWave, -26, 2 + tailWave * 0.6);
  ctx.stroke();

  ctx.strokeStyle = '#7d5963';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-8, 2.7);
  ctx.bezierCurveTo(-15, 3.6 + tailWave, -21, 0.7 - tailWave, -25.5, 1.8 + tailWave * 0.6);
  ctx.stroke();

  // 2. Back leg (animated run cycle or hyper-speed kinetic blur!)
  if (isSprinting) {
    drawSprintBlurFeet(ctx, time);
  } else {
    const legA = isRunning ? Math.sin(runPhase) * 6 : 0;
    const legB = isRunning ? Math.sin(runPhase + Math.PI) * 6 : 0;
    drawWebbedLeg(ctx, -3 + legB, 5.5, '#2b1b16', '#3d2822');
    drawWebbedLeg(ctx, 3 + legA, 6, '#3d251b', '#543528');
  }

  // 3. Plush wet-fur Torso with rich painterly radial shading & moonlight rim
  const bodyGrad = ctx.createRadialGradient(2, -3, 1, -1, 1, 12);
  bodyGrad.addColorStop(0, '#9e6b47');
  bodyGrad.addColorStop(0.55, '#663f28');
  bodyGrad.addColorStop(1, '#2b1812');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(-1, 1.5, 9.5, 6.8, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Soft moonlight rim light along the nutria's back
  ctx.strokeStyle = 'rgba(195, 220, 245, 0.38)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(-1, 1.5, 8.8, Math.PI * 1.1, Math.PI * 1.85);
  ctx.stroke();

  // Spiky wet fur tufts on back
  ctx.fillStyle = '#4f2f1e';
  for (let i = 0; i < 3; i++) {
    const fx = -7 + i * 3.5;
    const fy = -3.8 - i * 0.4;
    ctx.beginPath();
    ctx.moveTo(fx, fy + 2);
    ctx.lineTo(fx - 2.2, fy - 2.2);
    ctx.lineTo(fx + 2.4, fy + 0.5);
    ctx.closePath();
    ctx.fill();
  }

  // Warm tan belly patch
  ctx.fillStyle = '#b0825b';
  ctx.beginPath();
  ctx.ellipse(2.5, 3.6, 5.5, 3.2, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // 4. Expressive Sculpted Nutria Head
  ctx.save();
  ctx.translate(6.5, -3.5);
  ctx.rotate(player.hurt ? -0.25 : 0);

  // Back ear
  ctx.fillStyle = '#3b2318';
  ctx.beginPath();
  ctx.ellipse(-3.2, -5.2, 2.3, 2.7, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Head silhouette with fur shading
  const headGrad = ctx.createRadialGradient(1.5, -1.5, 1, 0, 0, 8.5);
  headGrad.addColorStop(0, '#ad7850');
  headGrad.addColorStop(0.55, '#6e452c');
  headGrad.addColorStop(1, '#301c15');
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(0.5, 0, 7.6, 6.2, 0.08, 0, Math.PI * 2);
  ctx.fill();

  // Front rounded ear with inner pink shadow
  ctx.fillStyle = '#4d2e1f';
  ctx.beginPath();
  ctx.ellipse(-4.4, -4.4, 2.5, 2.8, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#875757';
  ctx.beginPath();
  ctx.ellipse(-4.1, -4.3, 1.3, 1.5, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Chunky nutria muzzle
  ctx.fillStyle = '#bd8e66';
  ctx.beginPath();
  ctx.ellipse(5.8, 1.2, 3.6, 2.9, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // SIGNATURE GLEAMING BRIGHT ORANGE LOUISIANA NUTRIA BUCK TEETH!
  ctx.fillStyle = '#e85d12';
  ctx.beginPath();
  ctx.roundRect(5.2, 3.1, 2.8, 3.8, 0.8);
  ctx.fill();
  ctx.fillStyle = '#ff9824';
  ctx.fillRect(5.5, 3.3, 2.0, 2.8);
  ctx.fillStyle = '#fff0b3';
  ctx.fillRect(5.8, 3.5, 0.9, 1.4);
  // Center tooth split line
  ctx.strokeStyle = '#5c1d07';
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  ctx.moveTo(6.6, 3.2);
  ctx.lineTo(6.6, 6.8);
  ctx.stroke();

  // Wet twitching nose
  ctx.fillStyle = '#29171e';
  ctx.beginPath();
  ctx.ellipse(8.8, 0.2, 1.8, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.arc(9.1, -0.2, 0.55, 0, Math.PI * 2);
  ctx.fill();

  // Fierce glowing amber-white eye (turns red-rimmed when hurt!)
  ctx.fillStyle = '#12080d';
  ctx.beginPath();
  ctx.ellipse(3.0, -1.6, 2.5, 2.7, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = player.hurt ? '#ff3b47' : '#ffe38a';
  ctx.beginPath();
  ctx.ellipse(3.3, -1.6, 1.8, 2.1, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#12080d';
  ctx.beginPath();
  ctx.arc(3.8, -1.6, 0.95, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(3.4, -2.2, 0.55, 0, Math.PI * 2);
  ctx.fill();

  // Determined brow ridge
  ctx.strokeStyle = '#29150f';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(0.8, -4.0);
  ctx.lineTo(5.2, -3.1);
  ctx.stroke();

  // Long expressive whiskers
  ctx.strokeStyle = 'rgba(235, 224, 210, 0.65)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(7.4, 1.0); ctx.lineTo(12.2, -0.3);
  ctx.moveTo(7.4, 1.6); ctx.lineTo(12.5, 1.8);
  ctx.moveTo(7.2, 2.2); ctx.lineTo(11.6, 3.6);
  ctx.stroke();

  ctx.restore(); // end head

  // 5. Front paw
  ctx.fillStyle = '#472a1d';
  ctx.beginPath();
  ctx.ellipse(5.5, 4.5, 2.6, 1.6, 0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

function drawWebbedLeg(ctx, x, y, darkCol, midCol) {
  ctx.fillStyle = darkCol;
  ctx.beginPath();
  ctx.ellipse(x, y, 3.2, 3.5, 0.15, 0, Math.PI * 2);
  ctx.fill();
  // Webbed hind foot
  ctx.fillStyle = midCol;
  ctx.beginPath();
  ctx.ellipse(x + 2.2, y + 3.1, 4.4, 1.6, 0.05, 0, Math.PI * 2);
  ctx.fill();
}

function drawSprintBlurFeet(ctx, time) {
  ctx.save();
  ctx.translate(0, 7.2);
  const rot = time * 26;
  // Sonic-style glowing golden figure-8 motion blur!
  const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, 9);
  grad.addColorStop(0, 'rgba(255, 225, 120, 0.95)');
  grad.addColorStop(0.6, 'rgba(255, 115, 28, 0.78)');
  grad.addColorStop(1, 'rgba(180, 40, 15, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9.5, 4.6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#fff0b3';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(Math.cos(rot) * 2.5, 0, 5.5, 2.5, 0.25, 0, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawNutriaSpinBallHD(ctx, angle, hot, speed, spindashing) {
  ctx.save();
  ctx.translate(0, -10);

  // Outer blazing kinetic aura when rolling fast or revving!
  if (hot) {
    const auraR = spindashing ? 16 : 14 + Math.min(4, speed * 0.01);
    const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, auraR);
    aura.addColorStop(0, 'rgba(255, 215, 95, 0.55)');
    aura.addColorStop(0.6, 'rgba(255, 100, 22, 0.35)');
    aura.addColorStop(1, 'rgba(255, 50, 10, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.rotate(angle);

  // Spiked wet-fur outer silhouette (8 sweeping aerodynamic fur blades!)
  ctx.fillStyle = hot ? '#8f431a' : '#3a2217';
  ctx.beginPath();
  const spikes = 8;
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2;
    const r = i % 2 === 0 ? 11.8 : 8.2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // Inner spinning fur gradient sphere
  const core = ctx.createRadialGradient(-2, -2, 1, 0, 0, 9.5);
  core.addColorStop(0, hot ? '#ffbe4f' : '#9c6a45');
  core.addColorStop(0.55, hot ? '#c45b1b' : '#5e3824');
  core.addColorStop(1, '#26140f');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(0, 0, 9.2, 0, Math.PI * 2);
  ctx.fill();

  // Swirling motion-blur arcs inside the spin-ball
  ctx.strokeStyle = hot ? 'rgba(255, 240, 175, 0.85)' : 'rgba(195, 148, 108, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const startA = (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.arc(0, 0, 6.2, startA, startA + 1.15);
    ctx.stroke();
  }

  // Rim highlight
  ctx.strokeStyle = hot ? '#ffe58f' : 'rgba(220, 200, 180, 0.45)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(0, 0, 9.3, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

// --- HD CRISPY GOLDEN-FRIED BOUDIN BALL ---
export function drawBoudinHD(ctx, x, y, time, isScattered) {
  const bob = isScattered ? 0 : Math.sin(time * 4.2 + x * 0.04) * 2.2;
  const by = y + bob;

  ctx.save();
  ctx.translate(x, by);

  // Soft pulsing golden aura
  const pulse = 1 + Math.sin(time * 6 + x) * 0.12;
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 13 * pulse);
  glow.addColorStop(0, 'rgba(255, 205, 85, 0.55)');
  glow.addColorStop(0.55, 'rgba(255, 130, 25, 0.2)');
  glow.addColorStop(1, 'rgba(255, 90, 10, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 13 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Curling translucent steam wisp rising off the hot boudin!
  if (!isScattered) {
    const sw = Math.sin(time * 5 + x * 0.1) * 1.6;
    ctx.strokeStyle = 'rgba(235, 240, 255, 0.35)';
    ctx.lineWidth = 1.1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -6.5);
    ctx.quadraticCurveTo(sw, -10.5, -sw * 0.6, -14.5);
    ctx.stroke();
  }

  // Rich bumpy golden-fried crust body
  const crust = ctx.createRadialGradient(-2, -2.2, 0.8, 0, 0, 6.6);
  crust.addColorStop(0, '#fff2ad');
  crust.addColorStop(0.32, '#f5a928');
  crust.addColorStop(0.75, '#b85012');
  crust.addColorStop(1, '#541b07');
  ctx.fillStyle = crust;
  ctx.beginPath();
  ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
  ctx.fill();

  // Crispy breading bumps & dark Cajun seasoning flecks
  ctx.fillStyle = '#6b2509';
  ctx.beginPath();
  ctx.arc(-2.1, 1.4, 0.85, 0, Math.PI * 2);
  ctx.arc(2.3, -0.6, 0.75, 0, Math.PI * 2);
  ctx.arc(0.4, 2.7, 0.8, 0, Math.PI * 2);
  ctx.arc(-1.0, -2.5, 0.65, 0, Math.PI * 2);
  ctx.fill();

  // Hot frying oil specular highlight
  ctx.fillStyle = 'rgba(255, 252, 224, 0.85)';
  ctx.beginPath();
  ctx.ellipse(-2.0, -2.3, 2.1, 1.15, -0.5, 0, Math.PI * 2);
  ctx.fill();

  // Crisp dark outline for high-speed readability
  ctx.strokeStyle = 'rgba(42, 14, 5, 0.75)';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

// --- HD ZOMBIE GATOR (High-contrast swamp predator with glowing eye & bone ridges!) ---
export function drawZombieGatorHD(ctx, e, time) {
  ctx.save();
  ctx.translate(e.x, e.y - 7);
  ctx.scale(e.dir * 1.16, 1.16);

  const chomp = (Math.sin(time * 7 + e.homeX) + 1) * 0.5;
  const walk = Math.sin(time * 9 + e.homeX) * 2.2;

  // Subtle eerie bioluminescent danger aura so gators pop cleanly out of the swamp dark!
  const aura = ctx.createRadialGradient(4, -2, 2, 2, -1, 24);
  aura.addColorStop(0, 'rgba(130, 235, 145, 0.28)');
  aura.addColorStop(0.65, 'rgba(255, 55, 75, 0.12)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.ellipse(2, -1, 24, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.ellipse(0, 6.5, 20, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Whipping scaly tail
  ctx.fillStyle = '#36694a';
  ctx.beginPath();
  ctx.moveTo(-10, -1);
  ctx.quadraticCurveTo(-22, -3 + walk * 0.5, -28, 2);
  ctx.quadraticCurveTo(-18, 5.5, -10, 4);
  ctx.closePath();
  ctx.fill();

  // Armored mossy back & body (brighter pale-emerald scales for instant visibility!)
  const bodyGrad = ctx.createLinearGradient(0, -8, 0, 6);
  bodyGrad.addColorStop(0, '#89cf95');
  bodyGrad.addColorStop(0.45, '#46875c');
  bodyGrad.addColorStop(1, '#1a3827');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(-1, 0, 14.5, 6.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp bright rim outline along back
  ctx.strokeStyle = 'rgba(185, 248, 195, 0.65)';
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.ellipse(-1, 0, 14.5, 6.4, 0, Math.PI * 1.05, Math.PI * 1.92);
  ctx.stroke();

  // Bright gleaming bone scutes along ridge
  ctx.fillStyle = '#f2eed8';
  for (let rx = -12; rx <= 4; rx += 4.5) {
    ctx.beginPath();
    ctx.moveTo(rx, -4.5);
    ctx.lineTo(rx + 2, -9.0);
    ctx.lineTo(rx + 4, -4.5);
    ctx.closePath();
    ctx.fill();
  }

  // Legs
  ctx.fillStyle = '#2d593e';
  ctx.beginPath();
  ctx.ellipse(-7 + walk, 5, 3.4, 2.3, 0, 0, Math.PI * 2);
  ctx.ellipse(6 - walk, 5, 3.4, 2.3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Snapping Head & Jaws!
  ctx.save();
  ctx.translate(10, -2);
  // Lower jaw
  ctx.save();
  ctx.rotate(chomp * 0.36);
  ctx.fillStyle = '#386e4c';
  ctx.beginPath();
  ctx.roundRect(0, 1, 13.5, 3.8, 1.5);
  ctx.fill();
  // Bright white lower teeth
  ctx.fillStyle = '#ffffff';
  for (let tx = 2; tx <= 11; tx += 3) {
    ctx.beginPath();
    ctx.moveTo(tx, 1); ctx.lineTo(tx + 1, -2.0); ctx.lineTo(tx + 2, 1);
    ctx.fill();
  }
  ctx.restore();

  // Upper skull & snout
  ctx.save();
  ctx.rotate(-chomp * 0.28);
  const snoutGrad = ctx.createLinearGradient(0, -5, 0, 2);
  snoutGrad.addColorStop(0, '#8dd49a');
  snoutGrad.addColorStop(1, '#3b734e');
  ctx.fillStyle = snoutGrad;
  ctx.beginPath();
  ctx.roundRect(-2, -4.8, 16.5, 5.6, 2);
  ctx.fill();
  // Bright white upper fangs
  ctx.fillStyle = '#ffffff';
  for (let tx = 3; tx <= 12.5; tx += 3) {
    ctx.beginPath();
    ctx.moveTo(tx, 0.8); ctx.lineTo(tx + 1.1, 3.8); ctx.lineTo(tx + 2.2, 0.8);
    ctx.fill();
  }
  // Blazing glowing crimson zombie eye + lens halo!
  const eyeGlow = ctx.createRadialGradient(3, -4, 0.5, 3, -4, 7);
  eyeGlow.addColorStop(0, 'rgba(255, 45, 65, 0.9)');
  eyeGlow.addColorStop(1, 'rgba(255, 20, 40, 0)');
  ctx.fillStyle = eyeGlow;
  ctx.beginPath();
  ctx.arc(3, -4, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#120408';
  ctx.beginPath();
  ctx.arc(2.6, -4.0, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff2942';
  ctx.beginPath();
  ctx.arc(2.9, -4.0, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff9d6';
  ctx.beginPath();
  ctx.arc(3.3, -4.2, 0.75, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
  ctx.restore();
}

// --- HD RED-EYED SWAMP BAT ---
export function drawSwampBatHD(ctx, e, time) {
  ctx.save();
  ctx.translate(e.x, e.y);
  const flap = Math.sin(time * 16 + e.phase) * 7;

  // Articulated leather wings
  const wingGrad = ctx.createLinearGradient(0, -8, 0, 8);
  wingGrad.addColorStop(0, '#44325e');
  wingGrad.addColorStop(1, '#160f21');
  ctx.fillStyle = wingGrad;

  // Left wing
  ctx.beginPath();
  ctx.moveTo(-2, 0);
  ctx.quadraticCurveTo(-11, -10 + flap, -16, -2 + flap);
  ctx.quadraticCurveTo(-10, 4 + flap * 0.4, -2, 3);
  ctx.closePath();
  ctx.fill();

  // Right wing
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.quadraticCurveTo(11, -10 + flap, 16, -2 + flap);
  ctx.quadraticCurveTo(10, 4 + flap * 0.4, 2, 3);
  ctx.closePath();
  ctx.fill();

  // Fuzzy dark body & pointed ears
  ctx.fillStyle = '#231833';
  ctx.beginPath();
  ctx.ellipse(0, 0.5, 4.6, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-3.5, -3); ctx.lineTo(-4.8, -7.8); ctx.lineTo(-1, -4);
  ctx.moveTo(3.5, -3); ctx.lineTo(4.8, -7.8); ctx.lineTo(1, -4);
  ctx.fill();

  // Glowing blood-red eyes
  ctx.fillStyle = '#ff243b';
  ctx.beginPath();
  ctx.arc(-1.8, -0.8, 1.15, 0, Math.PI * 2);
  ctx.arc(1.8, -0.8, 1.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff5cc';
  ctx.beginPath();
  ctx.arc(-1.8, -1.0, 0.45, 0, Math.PI * 2);
  ctx.arc(1.8, -1.0, 0.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// --- HD SKELETAL SWAMP HAND ---
export function drawSkeleHandHD(ctx, e, time) {
  if (e.rise <= 0.04) return;
  ctx.save();
  const offsetY = (1 - e.rise) * 18;
  ctx.translate(e.x, e.y - 2 + offsetY);

  // Spectral eerie teal aura
  const g = ctx.createRadialGradient(0, -10, 1, 0, -10, 14);
  g.addColorStop(0, 'rgba(110, 240, 175, 0.35)');
  g.addColorStop(1, 'rgba(50, 140, 110, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -10, 14, 0, Math.PI * 2);
  ctx.fill();

  // Bony forearm & clawing fingers
  ctx.strokeStyle = '#dcd9cc';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.lineTo(0, -8);
  ctx.stroke();

  const curl = Math.sin(time * 5 + e.phase) * 1.2;
  ctx.lineWidth = 1.65;
  const fingers = [
    [-5.5, -14 + curl, -7, -18],
    [-2.2, -16 - curl, -2.5, -21],
    [1.6, -16 + curl, 2.2, -21],
    [5.2, -14 - curl, 6.8, -17.5],
  ];
  fingers.forEach(([mx, my, tx, ty]) => {
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.quadraticCurveTo(mx, my, tx, ty);
    ctx.stroke();
  });

  // Palm bone
  ctx.fillStyle = '#c8c4b4';
  ctx.beginPath();
  ctx.ellipse(0, -9.5, 4.2, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// --- HD BLOATED BIOLUMINESCENT SWAMP TOAD (SPRING!) ---
export function drawBounceToadHD(ctx, s, time) {
  ctx.save();
  ctx.translate(s.x, s.y);
  const bouncing = s.bounceTimer > 0;
  const sx = bouncing ? 1.28 : 1 + Math.sin(time * 4 + s.x) * 0.04;
  const sy = bouncing ? 0.72 : 1 - Math.sin(time * 4 + s.x) * 0.04;
  ctx.scale(sx, sy);

  // Glowing bioluminescent aura
  const glow = ctx.createRadialGradient(0, -5, 2, 0, -5, 16);
  glow.addColorStop(0, 'rgba(120, 255, 155, 0.45)');
  glow.addColorStop(1, 'rgba(40, 180, 90, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -5, 16, 0, Math.PI * 2);
  ctx.fill();

  // Squat glossy body
  const body = ctx.createRadialGradient(0, -7, 1, 0, -4, 11);
  body.addColorStop(0, '#9dffb3');
  body.addColorStop(0.5, '#3b8c4c');
  body.addColorStop(1, '#14301d');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, -5, 10.5, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Translucent pulsing vocal sac
  ctx.fillStyle = 'rgba(210, 255, 195, 0.72)';
  ctx.beginPath();
  ctx.ellipse(0, -5.8, 6.2, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Golden reptile eyes
  [-4.6, 4.6].forEach((ex) => {
    ctx.fillStyle = '#1b3d23';
    ctx.beginPath();
    ctx.arc(ex, -10.5, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(ex, -10.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#12080a';
    ctx.fillRect(ex - 1.2, -10.9, 2.4, 0.8);
  });

  ctx.restore();
}

// --- HD HANGING BAYOU LANTERN CHECKPOINT ---
export function drawLanternHD(ctx, cp, time) {
  ctx.save();
  ctx.translate(cp.x, cp.y);

  // Weathered cypress post with curved iron bracket
  ctx.fillStyle = '#2e1d15';
  ctx.fillRect(-2.2, -26, 4.4, 26);
  ctx.fillStyle = '#4f3426';
  ctx.fillRect(-1.5, -26, 1.5, 26);

  // Curved wrought-iron arm
  ctx.strokeStyle = '#3f495c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.quadraticCurveTo(6, -29, 9, -24);
  ctx.stroke();

  // Gently swinging lantern cage
  const sway = Math.sin(time * 2.4 + cp.x * 0.02) * 0.09;
  ctx.save();
  ctx.translate(9, -24);
  ctx.rotate(sway);

  if (cp.lit) {
    const glow = ctx.createRadialGradient(0, 5, 1, 0, 5, 22);
    glow.addColorStop(0, 'rgba(165, 255, 185, 0.85)');
    glow.addColorStop(0.5, 'rgba(72, 232, 140, 0.35)');
    glow.addColorStop(1, 'rgba(40, 180, 110, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 5, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lantern cap & base
  ctx.fillStyle = '#252c3b';
  ctx.beginPath();
  ctx.moveTo(-4, 2); ctx.lineTo(0, -1.5); ctx.lineTo(4, 2); ctx.closePath();
  ctx.fill();
  ctx.fillRect(-3.6, 8.5, 7.2, 2);

  // Glass chamber
  ctx.fillStyle = cp.lit ? '#baffc9' : 'rgba(60, 75, 95, 0.55)';
  ctx.fillRect(-3, 2, 6, 6.5);
  if (cp.lit) {
    ctx.fillStyle = '#fff9c4';
    ctx.beginPath();
    ctx.ellipse(0, 5.4, 1.6, 2.4 + Math.sin(time * 18) * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cage bars
  ctx.strokeStyle = '#181e29';
  ctx.lineWidth = 0.9;
  ctx.strokeRect(-3.2, 2, 6.4, 6.5);

  ctx.restore();
  ctx.restore();
}

// --- HD COLOSSAL ALBINO GHOST GATOR BOSS ---
export function drawGhostGatorHD(ctx, gator, time) {
  ctx.save();
  const bob = Math.sin(time * 8.5) * 3.5;
  const chomp = (Math.sin(time * 11) + 1) * 0.5;
  ctx.translate(gator.x, gator.y - 18 + bob);

  // Massive ghostly cyan/bone aura
  const aura = ctx.createRadialGradient(8, 0, 6, 4, 0, 56);
  aura.addColorStop(0, 'rgba(195, 245, 255, 0.42)');
  aura.addColorStop(0.55, 'rgba(105, 195, 230, 0.18)');
  aura.addColorStop(1, 'rgba(60, 120, 160, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(4, 0, 56, 0, Math.PI * 2);
  ctx.fill();

  // Ethereal trailing tail
  const tailGrad = ctx.createLinearGradient(-56, 0, 0, 0);
  tailGrad.addColorStop(0, 'rgba(180, 225, 245, 0)');
  tailGrad.addColorStop(1, 'rgba(225, 240, 250, 0.9)');
  ctx.fillStyle = tailGrad;
  ctx.beginPath();
  ctx.moveTo(-56, 2 + Math.sin(time * 12) * 4);
  ctx.quadraticCurveTo(-28, -11, 2, -9);
  ctx.lineTo(2, 11);
  ctx.quadraticCurveTo(-28, 12, -56, 2 + Math.sin(time * 12) * 4);
  ctx.closePath();
  ctx.fill();

  // Colossal Pale Albino Body
  const bodyGrad = ctx.createLinearGradient(0, -14, 0, 14);
  bodyGrad.addColorStop(0, '#ffffff');
  bodyGrad.addColorStop(0.55, '#c8dceb');
  bodyGrad.addColorStop(1, '#5d7c94');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(-6, 0, 26, 12.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Jagged bone dorsal plates
  ctx.fillStyle = '#eef8ff';
  for (let rx = -28; rx <= 6; rx += 7) {
    ctx.beginPath();
    ctx.moveTo(rx, -10);
    ctx.lineTo(rx + 3.5, -17.5);
    ctx.lineTo(rx + 6.5, -9.5);
    ctx.closePath();
    ctx.fill();
  }

  // Exposed spectral rib scars
  ctx.strokeStyle = 'rgba(42, 68, 92, 0.55)';
  ctx.lineWidth = 1.6;
  for (let rx = -16; rx <= 2; rx += 5) {
    ctx.beginPath();
    ctx.moveTo(rx, -4);
    ctx.quadraticCurveTo(rx - 2, 3, rx + 1, 9);
    ctx.stroke();
  }

  // Massive Snapping Skull & Jaws!
  ctx.save();
  ctx.translate(14, -2);

  // Glowing crimson hell-throat
  ctx.fillStyle = '#730b1e';
  ctx.beginPath();
  ctx.ellipse(10, 2, 14, 7 + chomp * 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d91c38';
  ctx.beginPath();
  ctx.ellipse(8, 2, 9, 4 + chomp * 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lower jaw
  ctx.save();
  ctx.rotate(0.18 + chomp * 0.34);
  ctx.fillStyle = '#c5d7e6';
  ctx.beginPath();
  ctx.roundRect(-2, 3, 27, 6.8, 3);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (let tx = 4; tx <= 21; tx += 4.2) {
    ctx.beginPath();
    ctx.moveTo(tx, 3); ctx.lineTo(tx + 1.5, -2.5); ctx.lineTo(tx + 3, 3);
    ctx.fill();
  }
  ctx.restore();

  // Upper skull & snout
  ctx.save();
  ctx.rotate(-0.12 - chomp * 0.28);
  const skullGrad = ctx.createLinearGradient(0, -12, 0, 2);
  skullGrad.addColorStop(0, '#ffffff');
  skullGrad.addColorStop(1, '#adc7db');
  ctx.fillStyle = skullGrad;
  ctx.beginPath();
  ctx.roundRect(-4, -10.5, 31, 11.5, 4);
  ctx.fill();

  // Razor upper fangs
  ctx.fillStyle = '#ffffff';
  for (let tx = 3; tx <= 23; tx += 4.2) {
    ctx.beginPath();
    ctx.moveTo(tx, 0.8); ctx.lineTo(tx + 1.6, 6.8); ctx.lineTo(tx + 3.2, 0.8);
    ctx.fill();
  }

  // Blazing blood-red boss eye with horror glare!
  ctx.fillStyle = '#17040a';
  ctx.beginPath();
  ctx.ellipse(5.5, -7.2, 4.5, 3.6, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff1c38';
  ctx.beginPath();
  ctx.ellipse(6.0, -7.2, 3.1, 2.4, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff8d4';
  ctx.beginPath();
  ctx.arc(6.6, -7.4, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
  ctx.restore();
}

// --- HD CAST-IRON CAJUN BOUDIN SMOKER SHRINE (GOAL!) ---
export function drawSmokerShrineHD(ctx, goal, time, smokerSpin) {
  ctx.save();
  const bounce = smokerSpin > 0 ? Math.sin(smokerSpin * 26) * 3 : 0;
  ctx.translate(goal.x, goal.y + bounce);

  // Warm golden beacon aura
  const beacon = ctx.createRadialGradient(0, -24, 4, 0, -24, 54);
  beacon.addColorStop(0, 'rgba(255, 195, 75, 0.5)');
  beacon.addColorStop(0.55, 'rgba(255, 105, 25, 0.2)');
  beacon.addColorStop(1, 'rgba(255, 80, 10, 0)');
  ctx.fillStyle = beacon;
  ctx.beginPath();
  ctx.arc(0, -24, 54, 0, Math.PI * 2);
  ctx.fill();

  // Iron legs
  ctx.strokeStyle = '#1c222e';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-11, -12); ctx.lineTo(-13, 0);
  ctx.moveTo(11, -12); ctx.lineTo(13, 0);
  ctx.stroke();

  // Chimney pipe
  const pipeGrad = ctx.createLinearGradient(6, -44, 13, -44);
  pipeGrad.addColorStop(0, '#4f5a70');
  pipeGrad.addColorStop(0.5, '#252c3b');
  pipeGrad.addColorStop(1, '#12161f');
  ctx.fillStyle = pipeGrad;
  ctx.fillRect(7, -44, 6.5, 22);
  ctx.fillStyle = '#384154';
  ctx.fillRect(5.5, -45.5, 9.5, 2.5);

  // Heavy riveted cast-iron smoker drum
  const drumGrad = ctx.createLinearGradient(0, -30, 0, -10);
  drumGrad.addColorStop(0, '#546078');
  drumGrad.addColorStop(0.35, '#2c3342');
  drumGrad.addColorStop(1, '#121620');
  ctx.fillStyle = drumGrad;
  ctx.beginPath();
  ctx.roundRect(-16, -29, 32, 19, 6);
  ctx.fill();
  ctx.strokeStyle = '#0c0f17';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Glowing hot Cajun firebox grate!
  const firePulse = 0.85 + Math.sin(time * 14) * 0.15;
  const fireGrad = ctx.createLinearGradient(0, -21, 0, -14);
  fireGrad.addColorStop(0, `rgba(255, 235, 130, ${firePulse})`);
  fireGrad.addColorStop(0.5, `rgba(255, 115, 25, ${firePulse})`);
  fireGrad.addColorStop(1, 'rgba(180, 30, 10, 0.9)');
  ctx.fillStyle = fireGrad;
  ctx.beginPath();
  ctx.roundRect(-10, -20.5, 20, 6.5, 2);
  ctx.fill();

  // Grate bars
  ctx.fillStyle = '#181d29';
  for (let gx = -6; gx <= 6; gx += 4) {
    ctx.fillRect(gx - 0.7, -20.5, 1.4, 6.5);
  }

  // Floating golden Boudin Shrine Crown above smoker!
  drawBoudinHD(ctx, 0, -38 + Math.sin(time * 4.5) * 2.5, time, false);

  ctx.restore();
}

// --- HD ACT 2 BOSS: THE MANCHAC BANSHEE (Shrieking Spectral Swamp Wraith) ---
export function drawBansheeHD(ctx, boss, time) {
  ctx.save();
  const hover = Math.sin(time * 7.5) * 6;
  ctx.translate(boss.x + 8, boss.y - 26 + hover);

  // Eerie glowing emerald-spectral halo
  const aura = ctx.createRadialGradient(0, 0, 5, 0, 0, 54);
  aura.addColorStop(0, 'rgba(130, 255, 195, 0.5)');
  aura.addColorStop(0.55, 'rgba(42, 185, 130, 0.22)');
  aura.addColorStop(1, 'rgba(15, 95, 75, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 54, 0, Math.PI * 2);
  ctx.fill();

  // Flowing tattered ghostly shroud ribbons streaming behind
  for (let i = 0; i < 4; i++) {
    const wave = Math.sin(time * 12 + i * 1.4) * 5;
    const g = ctx.createLinearGradient(-52, 0, 8, 0);
    g.addColorStop(0, 'rgba(120, 255, 195, 0)');
    g.addColorStop(1, i % 2 === 0 ? 'rgba(205, 255, 232, 0.72)' : 'rgba(65, 180, 140, 0.55)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(4, -10 + i * 6);
    ctx.quadraticCurveTo(-22, -12 + i * 8 + wave, -52 - i * 4, -2 + i * 7 - wave);
    ctx.quadraticCurveTo(-24, 4 + i * 7 + wave, 6, -3 + i * 6);
    ctx.closePath();
    ctx.fill();
  }

  // Cloaked floating torso
  const robe = ctx.createLinearGradient(0, -18, 0, 22);
  robe.addColorStop(0, '#dcfff0');
  robe.addColorStop(0.5, '#58b895');
  robe.addColorStop(1, 'rgba(18, 55, 48, 0.1)');
  ctx.fillStyle = robe;
  ctx.beginPath();
  ctx.moveTo(2, -16);
  ctx.quadraticCurveTo(14, -4, 10, 18);
  ctx.quadraticCurveTo(-6, 12, -18, 22);
  ctx.quadraticCurveTo(-14, -6, 2, -16);
  ctx.closePath();
  ctx.fill();

  // Reaching ghostly clawed arm lunging right!
  const reach = Math.sin(time * 14) * 3;
  ctx.strokeStyle = '#c8ffe6';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(6, -3);
  ctx.quadraticCurveTo(18, -8 + reach, 28, -4 + reach);
  ctx.stroke();
  // Razor ghostly fingernails
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = '#ffffff';
  for (let f = -1; f <= 1; f++) {
    ctx.beginPath();
    ctx.moveTo(27, -4 + reach);
    ctx.lineTo(34, -4 + reach + f * 3.8);
    ctx.stroke();
  }

  // Shrieking spectral skull-like visage
  ctx.fillStyle = '#e8fff5';
  ctx.beginPath();
  ctx.ellipse(6, -12, 8.5, 10.5, 0.12, 0, Math.PI * 2);
  ctx.fill();

  // Flowing ghostly hair tendrils
  ctx.strokeStyle = 'rgba(180, 255, 225, 0.85)';
  ctx.lineWidth = 2;
  for (let h = 0; h < 4; h++) {
    const hw = Math.sin(time * 15 + h) * 3;
    ctx.beginPath();
    ctx.moveTo(2, -20 + h * 3);
    ctx.quadraticCurveTo(-12, -22 + h * 4 + hw, -26, -15 + h * 5 - hw);
    ctx.stroke();
  }

  // Hollow wailing mouth & blazing spectral eyes
  ctx.fillStyle = '#061a14';
  ctx.beginPath();
  ctx.ellipse(9.5, -6.5, 3.6, 5.2 + Math.sin(time * 22) * 1.1, 0.08, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#061a14';
  ctx.beginPath();
  ctx.ellipse(8.2, -14.2, 2.8, 2.2, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7dffb3';
  ctx.beginPath();
  ctx.arc(8.8, -14.2, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(9.1, -14.4, 0.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// --- HD ACT 3 BOSS: THE BLOODMOON ROUGAROU (Colossal Cajun Swamp Werewolf) ---
export function drawRougarouBossHD(ctx, boss, time) {
  ctx.save();
  const stride = time * 14;
  const bound = Math.abs(Math.sin(stride)) * -7;
  ctx.translate(boss.x + 6, boss.y - 22 + bound);

  // Fiery crimson bloodmoon menace aura
  const aura = ctx.createRadialGradient(4, 0, 6, 4, 0, 58);
  aura.addColorStop(0, 'rgba(255, 45, 70, 0.42)');
  aura.addColorStop(0.55, 'rgba(155, 18, 42, 0.2)');
  aura.addColorStop(1, 'rgba(70, 5, 22, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(4, 0, 58, 0, Math.PI * 2);
  ctx.fill();

  // Pumping beastly hind legs
  const legA = Math.sin(stride) * 11;
  const legB = Math.sin(stride + Math.PI) * 11;
  ctx.strokeStyle = '#180d16';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, 8); ctx.lineTo(-14 + legB, 22);
  ctx.moveTo(-4, 8); ctx.lineTo(-4 + legA, 22);
  ctx.stroke();

  // Hulking shaggy werewolf torso with crimson rim light
  const furGrad = ctx.createRadialGradient(4, -6, 2, -2, 0, 26);
  furGrad.addColorStop(0, '#4f2836');
  furGrad.addColorStop(0.55, '#24121d');
  furGrad.addColorStop(1, '#0b060d');
  ctx.fillStyle = furGrad;
  ctx.beginPath();
  ctx.ellipse(-2, -2, 20, 15, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Jagged dorsal mane spikes
  ctx.fillStyle = '#1a0c15';
  for (let i = 0; i < 5; i++) {
    const sx = -18 + i * 6.5;
    const sy = -11 - i * 1.4;
    ctx.beginPath();
    ctx.moveTo(sx, sy + 5);
    ctx.lineTo(sx - 4, sy - 6);
    ctx.lineTo(sx + 5, sy + 1);
    ctx.closePath();
    ctx.fill();
  }

  // Crimson rim highlight along arched werewolf spine
  ctx.strokeStyle = 'rgba(255, 75, 95, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(-2, -2, 18.5, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();

  // Slashing muscular claw arm lunging forward!
  const slash = Math.sin(stride + 0.6) * 6;
  ctx.strokeStyle = '#291320';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(8, -2);
  ctx.quadraticCurveTo(22, -6 + slash, 30, 4 + slash);
  ctx.stroke();

  // Blazing blood-stained claws
  ctx.strokeStyle = '#ffeef2';
  ctx.lineWidth = 1.8;
  for (let c = -1; c <= 1; c++) {
    ctx.beginPath();
    ctx.moveTo(29, 4 + slash + c * 2);
    ctx.lineTo(37, 7 + slash + c * 4.5);
    ctx.stroke();
  }

  // Snarling Wolf Skull & Jaws!
  ctx.save();
  ctx.translate(14, -12);
  ctx.rotate(0.12 + Math.sin(stride) * 0.08);

  // Tall pointed werewolf ears
  ctx.fillStyle = '#1b0d16';
  ctx.beginPath();
  ctx.moveTo(-5, -5); ctx.lineTo(-9, -18); ctx.lineTo(0, -8);
  ctx.moveTo(1, -6); ctx.lineTo(0, -19); ctx.lineTo(6, -7);
  ctx.fill();

  // Head & elongated wolf snout
  ctx.fillStyle = '#2e1623';
  ctx.beginPath();
  ctx.ellipse(2, -1, 10, 8.5, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(6, -5.5, 14, 7.2, 3);
  ctx.fill();

  // Open snarling lower jaw with razor fangs
  ctx.fillStyle = '#7a0c20';
  ctx.beginPath();
  ctx.ellipse(13, 3.5, 7, 4.2, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#210f1a';
  ctx.beginPath();
  ctx.roundRect(6, 4.5, 13, 3.8, 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  for (let fx = 9; fx <= 17; fx += 3.5) {
    ctx.beginPath();
    ctx.moveTo(fx, 1.4); ctx.lineTo(fx + 1.2, 5.2); ctx.lineTo(fx + 2.4, 1.4);
    ctx.fill();
  }

  // Blazing Bloodmoon Wolf Eye!
  ctx.fillStyle = '#ff1c38';
  ctx.beginPath();
  ctx.ellipse(5.5, -3.5, 3.2, 2.0, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff5c2';
  ctx.beginPath();
  ctx.arc(6.2, -3.6, 1.0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}
