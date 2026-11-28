// Lightweight 16-Bit Pixel Particle System (mud, embers, splashes, ghost puffs, boudin sparkles)

export class ParticleSystem {
  constructor() {
    this.list = [];
  }

  clear() {
    this.list.length = 0;
  }

  add(p) {
    if (this.list.length > 260) this.list.shift();
    this.list.push(p);
  }

  spawnMudSpark(x, y, dirX = -1, hot = false) {
    const color = hot
      ? (Math.random() < 0.5 ? '#ffd166' : '#ff6b1a')
      : (Math.random() < 0.5 ? '#5c3c24' : '#3a281c');
    this.add({
      x,
      y,
      vx: dirX * (35 + Math.random() * 85) + (Math.random() - 0.5) * 30,
      vy: -25 - Math.random() * 75,
      gravity: hot ? 140 : 380,
      life: 0.22 + Math.random() * 0.22,
      maxLife: 0.44,
      size: hot ? 2 : 2 + (Math.random() < 0.35 ? 1 : 0),
      color,
      glow: hot,
    });
  }

  spawnBoudinSparkle(x, y) {
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
      const spd = 40 + Math.random() * 55;
      this.add({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 15,
        gravity: 90,
        life: 0.28 + Math.random() * 0.18,
        maxLife: 0.46,
        size: i % 2 === 0 ? 2 : 1,
        color: i % 2 === 0 ? '#fff0a8' : '#f79d26',
        glow: true,
      });
    }
  }

  spawnSplash(x, y, count = 10) {
    for (let i = 0; i < count; i++) {
      this.add({
        x: x + (Math.random() - 0.5) * 10,
        y,
        vx: (Math.random() - 0.5) * 110,
        vy: -70 - Math.random() * 110,
        gravity: 420,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        size: 2,
        color: i % 2 === 0 ? '#6aa69a' : '#2d5c5a',
        glow: false,
      });
    }
  }

  spawnEnemyPoof(x, y) {
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 95;
      this.add({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        gravity: 160,
        life: 0.35 + Math.random() * 0.3,
        maxLife: 0.65,
        size: Math.random() < 0.5 ? 3 : 2,
        color: i % 3 === 0 ? '#ff3b45' : (i % 3 === 1 ? '#7be082' : '#d6ded8'),
        glow: i % 3 !== 2,
      });
    }
  }

  spawnPlankDebris(x, y, w) {
    for (let i = 0; i < 8; i++) {
      this.add({
        x: x + Math.random() * w,
        y: y + Math.random() * 4,
        vx: (Math.random() - 0.5) * 70,
        vy: -30 - Math.random() * 50,
        gravity: 460,
        life: 0.5 + Math.random() * 0.35,
        maxLife: 0.85,
        size: 3,
        color: i % 2 === 0 ? '#5e3c29' : '#3a2419',
        glow: false,
      });
    }
  }

  spawnSmoke(x, y, color = '#cfd6e6') {
    this.add({
      x: x + (Math.random() - 0.5) * 4,
      y,
      vx: -8 + (Math.random() - 0.5) * 14,
      vy: -22 - Math.random() * 22,
      gravity: -10,
      life: 0.65 + Math.random() * 0.4,
      maxLife: 1.05,
      size: Math.random() < 0.5 ? 3 : 2,
      color,
      glow: false,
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
    }
  }
}
