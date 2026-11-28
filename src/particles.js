// Modern HD Particle System — Glowing embers, mud spray, water droplets, smoke puffs, plank splinters

export class ParticleSystem {
  constructor() {
    this.list = [];
  }

  clear() {
    this.list.length = 0;
  }

  add(p) {
    if (this.list.length > 340) this.list.shift();
    this.list.push(p);
  }

  spawnMudSpark(x, y, dirX = -1, hot = false) {
    const color = hot
      ? (Math.random() < 0.45 ? '#ffe38a' : '#ff7a1f')
      : (Math.random() < 0.5 ? '#593b27' : '#2f2018');
    this.add({
      x,
      y,
      vx: dirX * (38 + Math.random() * 95) + (Math.random() - 0.5) * 32,
      vy: -28 - Math.random() * 82,
      gravity: hot ? 120 : 390,
      life: 0.24 + Math.random() * 0.26,
      maxLife: 0.5,
      size: hot ? 1.8 + Math.random() * 1.4 : 1.6 + Math.random() * 1.5,
      color,
      glow: hot,
      kind: hot ? 'ember' : 'drop',
    });
  }

  spawnBoudinSparkle(x, y) {
    for (let i = 0; i < 11; i++) {
      const a = (Math.PI * 2 * i) / 11 + Math.random() * 0.35;
      const spd = 35 + Math.random() * 68;
      this.add({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 16,
        gravity: 75,
        life: 0.32 + Math.random() * 0.22,
        maxLife: 0.54,
        size: 1.5 + Math.random() * 1.5,
        color: i % 2 === 0 ? '#fff5bf' : '#ff9e2c',
        glow: true,
        kind: 'ember',
      });
    }
  }

  spawnSplash(x, y, count = 14) {
    for (let i = 0; i < count; i++) {
      this.add({
        x: x + (Math.random() - 0.5) * 12,
        y,
        vx: (Math.random() - 0.5) * 118,
        vy: -75 - Math.random() * 120,
        gravity: 430,
        life: 0.38 + Math.random() * 0.28,
        maxLife: 0.66,
        size: 1.4 + Math.random() * 1.4,
        color: i % 2 === 0 ? '#8ad6c8' : '#326b69',
        glow: false,
        kind: 'drop',
      });
    }
  }

  spawnEnemyPoof(x, y) {
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 110;
      const isGlow = i % 3 !== 2;
      this.add({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 22,
        gravity: 130,
        life: 0.4 + Math.random() * 0.34,
        maxLife: 0.74,
        size: isGlow ? 2.4 + Math.random() * 2 : 3.2 + Math.random() * 2.5,
        color: i % 3 === 0 ? '#ff3b4c' : (i % 3 === 1 ? '#7be89c' : 'rgba(200, 220, 215, 0.75)'),
        glow: isGlow,
        kind: isGlow ? 'ember' : 'smoke',
      });
    }
  }

  spawnPlankDebris(x, y, w) {
    for (let i = 0; i < 11; i++) {
      this.add({
        x: x + Math.random() * w,
        y: y + Math.random() * 4,
        vx: (Math.random() - 0.5) * 75,
        vy: -32 - Math.random() * 58,
        gravity: 470,
        life: 0.55 + Math.random() * 0.35,
        maxLife: 0.9,
        size: 2.6 + Math.random() * 1.6,
        color: i % 2 === 0 ? '#6e452d' : '#3d2418',
        glow: false,
        kind: 'splinter',
      });
    }
  }

  spawnSmoke(x, y, color = '#cfdbe8') {
    this.add({
      x: x + (Math.random() - 0.5) * 5,
      y,
      vx: -10 + (Math.random() - 0.5) * 16,
      vy: -22 - Math.random() * 24,
      gravity: -14,
      life: 0.75 + Math.random() * 0.5,
      maxLife: 1.25,
      size: 3.5 + Math.random() * 3.5,
      color,
      glow: false,
      kind: 'smoke',
    });
  }

  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const p = this.list[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.list.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'smoke') p.size += dt * 4.2;
    }
  }
}
