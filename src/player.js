// Nutria Rat Controller — Classic Sonic Momentum Physics + Bayou Horror Mechanics
import {
  getGroundY,
  getGroundAngle,
  getWaterY,
  findLandingPlatform,
  getPlatformUnder,
} from './physics.js';

export class NutriaPlayer {
  constructor(spawnX, spawnY) {
    this.reset(spawnX, spawnY);
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1; // 1 right, -1 left
    this.angle = 0;
    this.grounded = false;
    this.onPlatform = null;

    // Sonic states
    this.rolling = false;
    this.crouching = false;
    this.spindashing = false;
    this.spindashCharge = 0;
    this.hurt = false;
    this.hurtTimer = 0;
    this.invulnTimer = 0;
    this.inWater = false;

    // Loop-de-loop state
    this.activeLoop = null;
    this.loopTheta = 0;
    this.loopDir = 1;
    this.loopSpeed = 0;
    this.loopCooldown = 0;

    // Platforming feel helpers
    this.coyoteTimer = 0;
    this.jumpBuffer = 0;
    this.prevJumpDown = false;
    this.animTime = 0;
    this.spinFrame = 0;
    this.afterimages = [];
    this.boudinCombo = 0;
    this.boudinComboTimer = 0;
    this.topSpeed = 0;
    this.lightRadius = 92;
  }

  isAttacking() {
    return this.rolling || (!this.grounded && !this.hurt) || this.activeLoop !== null;
  }

  getSpeed() {
    if (this.activeLoop) return Math.abs(this.loopSpeed);
    return Math.hypot(this.vx, this.vy);
  }

  update(dt, input, level, audio, particles, callbacks) {
    this.animTime += dt;
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.loopCooldown > 0) this.loopCooldown = Math.max(0, this.loopCooldown - dt);
    if (this.boudinComboTimer > 0) {
      this.boudinComboTimer -= dt;
      if (this.boudinComboTimer <= 0) this.boudinCombo = 0;
    }

    const jumpPressed = input.jump && !this.prevJumpDown;
    const jumpReleased = !input.jump && this.prevJumpDown;
    this.prevJumpDown = input.jump;

    if (jumpPressed) {
      this.jumpBuffer = 0.16;
    } else if (this.jumpBuffer > 0) {
      this.jumpBuffer -= dt;
    }

    // Track top speed (converted to fun MPH for HUD/stats)
    const speedNow = this.getSpeed();
    if (speedNow > this.topSpeed) this.topSpeed = speedNow;

    // Speed = Light mechanic! Standing still tightens the darkness; rolling fast widens it
    const targetLight = 84 + Math.min(1, speedNow / 380) * 112 + (this.spindashing ? 32 : 0);
    this.lightRadius += (targetLight - this.lightRadius) * Math.min(1, dt * 6);

    // Trail afterimages at high speed
    if (speedNow > 280 || this.activeLoop) {
      if (Math.floor(this.animTime * 45) % 2 === 0) {
        this.afterimages.push({
          x: this.x,
          y: this.y,
          facing: this.facing,
          rolling: this.rolling || !this.grounded || !!this.activeLoop,
          angle: this.angle,
          alpha: 0.48,
        });
        if (this.afterimages.length > 7) this.afterimages.shift();
      }
    }
    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      this.afterimages[i].alpha -= dt * 2.4;
      if (this.afterimages[i].alpha <= 0) this.afterimages.splice(i, 1);
    }

    // --- ACTIVE LOOP-DE-LOOP ---
    if (this.activeLoop) {
      this.updateLoop(dt, level, particles);
      return;
    }

    // --- WATER CHECK ---
    const waterY = getWaterY(level, this.x);
    const wasInWater = this.inWater;
    this.inWater = waterY !== null && this.y > waterY + 2;
    if (this.inWater !== wasInWater) {
      audio.playSplash();
      particles.spawnSplash(this.x, waterY || this.y, 12);
    }

    // Physics constants (adjusted when submerged in swamp water)
    const waterFactor = this.inWater ? 0.68 : 1.0;
    const ACCEL = 540 * waterFactor;
    const AIR_ACCEL = 420 * waterFactor;
    const DECEL = 980 * waterFactor;
    const FRICTION = 340 * waterFactor;
    const ROLL_FRICTION = 95 * waterFactor;
    const MAX_RUN = 345 * waterFactor;
    const MAX_ROLL = 560 * waterFactor;
    const GRAVITY = this.inWater ? 500 : 875;
    const JUMP_VEL = this.inWater ? -315 : -415;

    // --- HURT STATE ---
    if (this.hurt) {
      this.hurtTimer -= dt;
      this.vy += GRAVITY * 0.85 * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      const gy = getGroundY(level, this.x);
      if (gy !== null && this.y >= gy && this.vy > 0) {
        this.y = gy;
        this.vy = 0;
        this.vx *= 0.35;
        this.grounded = true;
        this.hurt = false;
      } else if (this.hurtTimer <= 0) {
        this.hurt = false;
      }
      this.clampWorld(level);
      return;
    }

    // --- GROUNDED MOVEMENT ---
    if (this.grounded) {
      this.coyoteTimer = 0.14;

      // Update ground slope angle
      if (this.onPlatform) {
        this.angle = 0;
      } else {
        this.angle = getGroundAngle(level, this.x);
      }

      // Spin-Dash charging (Down held while nearly stopped)
      if (this.spindashing) {
        this.vx = 0;
        this.spindashCharge = Math.max(0.6, this.spindashCharge - dt * 0.45);
        this.spinFrame += dt * 28;
        if (Math.random() < 0.65) {
          particles.spawnMudSpark(this.x - this.facing * 8, this.y - 2, -this.facing, true);
        }
        if (jumpPressed) {
          this.spindashCharge = Math.min(4.0, this.spindashCharge + 1.05);
          audio.playSpinRev(this.spindashCharge);
          for (let i = 0; i < 6; i++) {
            particles.spawnMudSpark(this.x - this.facing * 6, this.y - 3, -this.facing, true);
          }
        }
        if (!input.down) {
          // LAUNCH!
          const launchSpeed = 275 + this.spindashCharge * 62;
          this.vx = this.facing * launchSpeed;
          this.spindashing = false;
          this.crouching = false;
          this.rolling = true;
          this.spindashCharge = 0;
          audio.playSpinLaunch();
          callbacks.shake(4);
          for (let i = 0; i < 12; i++) {
            particles.spawnMudSpark(this.x - this.facing * 6, this.y - 4, -this.facing, true);
          }
        }
      } else if (this.rolling) {
        // Slope physics: huge acceleration going downhill!
        const sinA = Math.sin(this.angle);
        const slopePush = sinA * (Math.sign(this.vx) === Math.sign(sinA) ? 620 : 280);
        this.vx += slopePush * dt;

        // Slight braking if pushing opposite
        if (input.left && this.vx > 0) this.vx -= 340 * dt;
        if (input.right && this.vx < 0) this.vx += 340 * dt;

        // Low rolling friction
        if (Math.abs(this.vx) <= ROLL_FRICTION * dt) {
          this.vx = 0;
        } else {
          this.vx -= Math.sign(this.vx) * ROLL_FRICTION * dt;
        }

        // Clamp max roll speed
        if (Math.abs(this.vx) > MAX_ROLL) {
          this.vx = Math.sign(this.vx) * MAX_ROLL;
        }

        // Emit speed embers & mud sparks when rolling fast!
        if (Math.abs(this.vx) > 190 && Math.random() < 0.55) {
          particles.spawnMudSpark(this.x - Math.sign(this.vx) * 6, this.y - 2, -Math.sign(this.vx), Math.abs(this.vx) > 290);
        }

        // Uncurl when too slow
        if (Math.abs(this.vx) < 55 && !input.down) {
          this.rolling = false;
        }
      } else {
        // Normal running / crouching
        const wantsCrouch = input.down && Math.abs(this.vx) < 75;
        if (input.down && Math.abs(this.vx) >= 75) {
          this.rolling = true;
          this.crouching = false;
          audio.playRollStart();
        } else if (wantsCrouch) {
          this.crouching = true;
          this.vx *= Math.max(0, 1 - dt * 10);
          if (jumpPressed) {
            this.spindashing = true;
            this.spindashCharge = 1.2;
            this.jumpBuffer = 0;
            audio.playSpinRev(1);
          }
        } else {
          this.crouching = false;

          // Slope influence on normal run
          this.vx += Math.sin(this.angle) * 260 * dt;

          if (input.right) {
            this.facing = 1;
            if (this.vx < 0) {
              this.vx += DECEL * dt;
              if (Math.random() < 0.4) particles.spawnMudSpark(this.x + 6, this.y - 2, 1, false);
            } else if (this.vx < MAX_RUN) {
              this.vx = Math.min(MAX_RUN, this.vx + ACCEL * dt);
            }
          } else if (input.left) {
            this.facing = -1;
            if (this.vx > 0) {
              this.vx -= DECEL * dt;
              if (Math.random() < 0.4) particles.spawnMudSpark(this.x - 6, this.y - 2, -1, false);
            } else if (this.vx > -MAX_RUN) {
              this.vx = Math.max(-MAX_RUN, this.vx - ACCEL * dt);
            }
          } else {
            if (Math.abs(this.vx) <= FRICTION * dt) {
              this.vx = 0;
            } else {
              this.vx -= Math.sign(this.vx) * FRICTION * dt;
            }
          }
        }
      }

      // Jump from ground (not while spin-dashing!)
      if (!this.spindashing && this.jumpBuffer > 0) {
        this.grounded = false;
        this.onPlatform = null;
        this.coyoteTimer = 0;
        this.jumpBuffer = 0;
        this.rolling = true; // Nutria curls into attack ball when jumping!
        this.crouching = false;
        // Slight slope-assisted jump launch
        this.vy = JUMP_VEL * Math.cos(this.angle * 0.45);
        this.vx += Math.sin(this.angle) * 60;
        audio.playJump();
        particles.spawnMudSpark(this.x, this.y - 2, -this.facing, false);
      }
    } else {
      // --- AIRBORNE MOVEMENT ---
      if (this.coyoteTimer > 0) {
        this.coyoteTimer -= dt;
        if (this.jumpBuffer > 0) {
          this.coyoteTimer = 0;
          this.jumpBuffer = 0;
          this.rolling = true;
          this.vy = JUMP_VEL;
          audio.playJump();
        }
      }

      if (input.right) {
        this.facing = 1;
        if (this.vx < MAX_RUN) this.vx = Math.min(MAX_RUN, this.vx + AIR_ACCEL * dt);
      } else if (input.left) {
        this.facing = -1;
        if (this.vx > -MAX_RUN) this.vx = Math.max(-MAX_RUN, this.vx - AIR_ACCEL * dt);
      }

      // Generous variable jump height cut (even a quick tap gives a strong, high hop!)
      if (jumpReleased && this.vy < -235) {
        this.vy = -235;
      }

      this.vy = Math.min(540, this.vy + GRAVITY * dt);
      this.angle *= 0.85;
    }

    // --- INTEGRATE POSITION ---
    const prevY = this.y;
    if (this.grounded) {
      // Move along terrain tangent when grounded
      this.x += this.vx * Math.cos(this.angle) * dt;
    } else {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
    }

    // --- CHECK CYPRESS ROOT LOOP ENTRY ---
    if (this.grounded && this.loopCooldown <= 0 && !this.onPlatform) {
      for (let i = 0; i < level.loops.length; i++) {
        const lp = level.loops[i];
        if (Math.abs(this.x - lp.cx) < 20 && Math.abs(this.vx) >= lp.minSpeed) {
          this.activeLoop = lp;
          this.loopDir = this.vx >= 0 ? 1 : -1;
          this.loopTheta = Math.PI / 2;
          this.loopSpeed = Math.max(Math.abs(this.vx), 285);
          this.rolling = true;
          this.x = lp.cx;
          this.y = lp.cy + lp.r;
          audio.playSpinLaunch();
          callbacks.shake(3);
          return;
        }
      }
    }

    // --- TERRAIN & PLATFORM SNAP / LANDING ---
    if (this.grounded) {
      if (this.onPlatform) {
        const plat = getPlatformUnder(level, this.x, this.y);
        if (!plat) {
          this.onPlatform = null;
          this.grounded = false;
          this.vy = 0;
        } else {
          this.y = plat.y;
          if (plat.collapsible && !plat.triggered) {
            plat.triggered = true;
            plat.timer = 0.34;
          }
        }
      } else {
        const gy = getGroundY(level, this.x);
        if (gy === null) {
          // Ran off edge into a pit!
          this.grounded = false;
          this.vy = Math.sin(this.angle) * Math.abs(this.vx);
        } else if (gy - this.y > 18) {
          // Launched off a steep crest/ramp!
          this.grounded = false;
          this.vy = Math.min(-45, Math.sin(this.angle) * Math.abs(this.vx));
        } else {
          this.y = gy;
        }
      }
    } else {
      // Airborne landing check: only when moving downward
      if (this.vy >= 0) {
        const plat = findLandingPlatform(level, this.x, prevY, this.y);
        if (plat) {
          this.y = plat.y;
          this.vy = 0;
          this.grounded = true;
          this.onPlatform = plat;
          this.angle = 0;
          if (!input.down) this.rolling = false;
          if (plat.collapsible && !plat.triggered) {
            plat.triggered = true;
            plat.timer = 0.34;
          }
        } else {
          const gy = getGroundY(level, this.x);
          if (gy !== null && this.y >= gy && prevY <= gy + 26) {
            this.y = gy;
            const landAngle = getGroundAngle(level, this.x);
            // Convert vertical landing velocity into downhill slope boost!
            if (Math.abs(landAngle) > 0.18) {
              this.vx += Math.sin(landAngle) * this.vy * 0.55;
            }
            this.vy = 0;
            this.grounded = true;
            this.onPlatform = null;
            this.angle = landAngle;
            if (!input.down) this.rolling = false;
          }
        }
      }
    }

    // Spin ball animation rate
    if (this.rolling || !this.grounded) {
      this.spinFrame += dt * (14 + Math.abs(this.vx) * 0.045);
    }

    this.clampWorld(level);

    // Fell into a bottomless bayou chasm
    if (this.y > level.deathY) {
      callbacks.onPitDeath();
    }
  }

  updateLoop(dt, level, particles) {
    const lp = this.activeLoop;
    const angularVel = this.loopSpeed / lp.r;
    // Dir 1: theta goes PI/2 -> -3*PI/2 (clockwise in screen coords -> right, up, top, left, exit right)
    this.loopTheta -= this.loopDir * angularVel * dt;

    const innerR = lp.r - 10;
    const centerX = lp.cx + Math.cos(this.loopTheta) * innerR;
    const centerY = lp.cy + Math.sin(this.loopTheta) * innerR;
    // Spin-ball visual center & pickup hitbox sit at (this.x, this.y - 10),
    // so offsetting y by +10 keeps the rolling nutria flush along the inner loop ring!
    this.x = centerX;
    this.y = centerY + 10;
    this.angle = this.loopTheta - (this.loopDir === 1 ? Math.PI / 2 : -Math.PI / 2);
    this.spinFrame += dt * 32;

    if (Math.random() < 0.7) {
      const trackX = lp.cx + Math.cos(this.loopTheta) * lp.r;
      const trackY = lp.cy + Math.sin(this.loopTheta) * lp.r;
      particles.spawnMudSpark(trackX, trackY, -this.loopDir, true);
    }

    const doneRight = this.loopDir === 1 && this.loopTheta <= -1.5 * Math.PI;
    const doneLeft = this.loopDir === -1 && this.loopTheta >= 2.5 * Math.PI;
    if (doneRight || doneLeft) {
      this.x = lp.cx + this.loopDir * 14;
      const gy = getGroundY(level, this.x);
      this.y = gy !== null ? gy : lp.cy + lp.r;
      this.vx = this.loopDir * Math.min(520, this.loopSpeed + 45);
      this.vy = 0;
      this.grounded = true;
      this.angle = 0;
      this.activeLoop = null;
      this.loopCooldown = 0.6;
    }
  }

  clampWorld(level) {
    if (this.x < 16) {
      this.x = 16;
      if (this.vx < 0) this.vx = 0;
    }
    if (this.x > level.length - 16) {
      this.x = level.length - 16;
      if (this.vx > 0) this.vx = 0;
    }
  }

  takeKnockback(fromX) {
    const dir = this.x >= fromX ? 1 : -1;
    this.activeLoop = null;
    this.grounded = false;
    this.onPlatform = null;
    this.rolling = false;
    this.spindashing = false;
    this.hurt = true;
    this.hurtTimer = 0.65;
    this.invulnTimer = 2.2;
    this.vx = dir * 155;
    this.vy = -225;
  }
}
