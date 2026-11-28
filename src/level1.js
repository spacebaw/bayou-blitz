// Level 1: ATCHAFALAYA DEADWATER — ACT 1: THE FLOODED BOARDWALK
// Multi-tier Sonic layout with smooth hills, 2 giant Cypress Root Loops,
// flooded deadwater lower path, collapsing planks, and the Albino Ghost Gator chase!
import { getGroundY } from './physics.js';

export function createLevel1() {
  // Smooth continuous terrain heightmap (y increases downward; base ground ~220)
  const terrain = [
    { x: 0, y: 210 },
    { x: 380, y: 210 },
    // Opening downhill mud slide!
    { x: 760, y: 285 },
    { x: 1080, y: 285 },
    { x: 1380, y: 225 },
    { x: 1750, y: 225 },
    // Flat runway into Cypress Root Loop #1 (cx = 2250, y = 240)
    { x: 2020, y: 240 },
    { x: 2500, y: 240 },
    // Drop into the flooded Deadwater Marsh (low path underwater!)
    { x: 2760, y: 320 },
    { x: 3350, y: 330 },
    { x: 3920, y: 315 },
    // Climb back up to Checkpoint #1
    { x: 4240, y: 235 },
    { x: 4680, y: 235 },
    // Big Sonic mud half-pipe bowl!
    { x: 5050, y: 315 },
    { x: 5450, y: 215 },
    { x: 5680, y: 215 },
    // Chasm crossing area (ground sits low or absent via pits)
    { x: 6180, y: 235 },
    // Runway into Cypress Root Loop #2 (cx = 6750, y = 245)
    { x: 6420, y: 245 },
    { x: 7060, y: 245 },
    // Checkpoint #2 ridge before the Ghost Gator Chase
    { x: 7300, y: 215 },
    { x: 7750, y: 215 },
    // CHASE GAUNTLET: fast rolling hills & mud plunges!
    { x: 8120, y: 278 },
    { x: 8420, y: 245 },
    { x: 8780, y: 295 },
    { x: 9120, y: 235 },
    { x: 9480, y: 280 },
    { x: 9850, y: 235 },
    // Final big launch ramp toward the Boudin Smoker Shrine!
    { x: 10180, y: 275 },
    { x: 10460, y: 195, curve: 'linear' },
    { x: 10540, y: 215 },
    { x: 11200, y: 215 },
  ];

  // Bottomless swamp chasms (bridged by boardwalks / collapsing planks / springs)
  const pits = [
    { x1: 5720, x2: 6120 },
    { x1: 9160, x2: 9380 },
  ];

  // Flooded murky deadwater stretches (low-path drag + horror atmosphere!)
  const waterZones = [
    { x1: 2660, x2: 4160, y: 288 },
    { x1: 8680, x2: 8920, y: 278 },
  ];

  // Giant 360-degree twisted Cypress Root Loops
  const loops = [
    { id: 1, cx: 2250, cy: 240 - 68, r: 68, minSpeed: 185 },
    { id: 2, cx: 6750, cy: 245 - 74, r: 74, minSpeed: 195 },
  ];

  // Elevated boardwalks, high canopy paths & collapsing planks
  const platforms = [
    // Opening upper canopy reward path
    { x: 1120, y: 195, w: 130, canopy: true },
    { x: 1320, y: 155, w: 170, canopy: true },
    { x: 1560, y: 165, w: 150, canopy: true },

    // Multi-tier boardwalks over Deadwater Marsh (Mid Path)
    { x: 2680, y: 225, w: 170, collapsible: false },
    { x: 2910, y: 225, w: 120, collapsible: true },
    { x: 3090, y: 215, w: 160, collapsible: false },
    { x: 3320, y: 225, w: 130, collapsible: true },
    { x: 3520, y: 225, w: 170, collapsible: false },
    { x: 3760, y: 215, w: 140, collapsible: true },
    { x: 3960, y: 220, w: 170, collapsible: false },

    // High Canopy Path above Deadwater Marsh (fastest, rich in boudin!)
    { x: 2880, y: 140, w: 180, canopy: true },
    { x: 3140, y: 130, w: 190, canopy: true },
    { x: 3420, y: 135, w: 200, canopy: true },
    { x: 3720, y: 142, w: 190, canopy: true },

    // Collapsing rotten bridge over Chasm #1
    { x: 5710, y: 212, w: 110, collapsible: true },
    { x: 5865, y: 204, w: 110, collapsible: true },
    { x: 6015, y: 212, w: 115, collapsible: true },

    // High canopy reward above Chasm #1
    { x: 5790, y: 132, w: 240, canopy: true },

    // Chase Gauntlet boardwalks over Chasm #2
    { x: 9150, y: 228, w: 105, collapsible: true },
    { x: 9290, y: 222, w: 105, collapsible: true },
  ];

  // Helper object so we can query ground height while populating entities
  const level = {
    name: 'ATCHAFALAYA DEADWATER',
    act: 1,
    length: 11200,
    deathY: 420,
    spawn: { x: 110, y: 208 },
    chaseTriggerX: 7660,
    terrain,
    pits,
    waterZones,
    loops,
    platforms: platforms.map((p) => ({ ...p, triggered: false, timer: 0, collapsed: false })),
    speedPads: [],
    springs: [],
    checkpoints: [],
    boudin: [],
    enemies: [],
    goal: { x: 10740, y: 215 },
  };

  const gY = (x) => getGroundY(level, x) ?? 230;

  // Crawfish-Boiler Steam Speed Pads
  const padXs = [410, 1930, 4720, 6450, 7790, 8450, 9880];
  padXs.forEach((x) => {
    level.speedPads.push({ x, y: gY(x), boost: 430 });
  });

  // Glowing Bloated Swamp Toads (Bounce Springs!)
  const springDefs = [
    { x: 1050, y: gY(1050), power: -435 }, // Launches to opening canopy!
    { x: 2630, y: gY(2630), power: -440 }, // Launches to high marsh canopy!
    { x: 3180, y: gY(3180), power: -430 }, // Rescue spring from deadwater
    { x: 3820, y: gY(3820), power: -430 }, // Rescue spring from deadwater
    { x: 5640, y: gY(5640), power: -440 }, // Optional high leap over chasm #1
    { x: 9105, y: gY(9105), power: -410 }, // Quick leap over chase chasm #2
  ];
  springDefs.forEach((s) => {
    level.springs.push({ ...s, bounceTimer: 0 });
  });

  // Hanging Oil Lantern Checkpoints
  level.checkpoints = [
    { x: 120, y: gY(120), lit: true },
    { x: 4360, y: gY(4360), lit: false },
    { x: 7420, y: gY(7420), lit: false },
  ];

  // --- BOUDIN BALLS (Warm golden trails guiding Sonic speed lines!) ---
  const addBoudinLine = (startX, count, spacing, yFn) => {
    for (let i = 0; i < count; i++) {
      const bx = startX + i * spacing;
      level.boudin.push({ x: bx, y: yFn(bx, i), collected: false });
    }
  };

  // Opening dock & downhill mudslide trail
  addBoudinLine(240, 5, 28, (x) => gY(x) - 18);
  addBoudinLine(500, 8, 32, (x) => gY(x) - 16);
  // High opening canopy boudin jackpot
  addBoudinLine(1345, 5, 28, () => 136);
  addBoudinLine(1585, 4, 28, () => 146);
  // Mid path trail to Loop #1
  addBoudinLine(1500, 6, 30, (x) => gY(x) - 16);

  // Full glowing ring of boudin balls inside Cypress Root Loop #1!
  const lp1 = loops[0];
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    level.boudin.push({
      x: lp1.cx + Math.cos(ang) * (lp1.r - 10),
      y: lp1.cy + Math.sin(ang) * (lp1.r - 10),
      collected: false,
    });
  }

  // High Canopy Path boudin lines over Deadwater Marsh
  addBoudinLine(2910, 5, 28, () => 120);
  addBoudinLine(3175, 5, 28, () => 110);
  addBoudinLine(3455, 6, 28, () => 115);
  addBoudinLine(3755, 5, 28, () => 122);

  // Mid boardwalk arcs
  addBoudinLine(2715, 4, 30, () => 205);
  addBoudinLine(3550, 4, 30, () => 205);
  // Underwater low-path risky boudin cache
  addBoudinLine(3000, 5, 32, (x) => gY(x) - 16);
  addBoudinLine(3600, 5, 32, (x) => gY(x) - 16);

  // Half-pipe bowl boudin arc!
  addBoudinLine(4860, 11, 36, (x, i) => {
    const norm = (i - 5) / 5;
    return gY(x) - 22 - (1 - norm * norm) * 28;
  });

  // High reward over Chasm #1
  addBoudinLine(5820, 7, 28, () => 112);

  // Full glowing ring of boudin balls inside Cypress Root Loop #2!
  const lp2 = loops[1];
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    level.boudin.push({
      x: lp2.cx + Math.cos(ang) * (lp2.r - 10),
      y: lp2.cy + Math.sin(ang) * (lp2.r - 10),
      collected: false,
    });
  }

  // Ghost Gator Chase guiding trails (shows safe speed & jump arcs!)
  addBoudinLine(7900, 7, 34, (x) => gY(x) - 18);
  addBoudinLine(8550, 6, 36, (x) => gY(x) - 20);
  addBoudinLine(9180, 5, 42, (x, i) => 192 - Math.sin((i / 4) * Math.PI) * 26);
  addBoudinLine(9550, 6, 34, (x) => gY(x) - 18);
  // Final ramp launch arc!
  addBoudinLine(10240, 8, 34, (x, i) => gY(x) - 20 - i * 4);

  // --- SWAMP HORROR ENEMIES ---
  const addGator = (x, patrol = 75) => {
    level.enemies.push({
      type: 'gator',
      x,
      y: gY(x),
      homeX: x,
      patrol,
      dir: -1,
      speed: 48,
      alive: true,
    });
  };

  const addBat = (x, y, amp = 24) => {
    level.enemies.push({
      type: 'bat',
      x,
      y,
      homeX: x,
      homeY: y,
      amp,
      phase: x * 0.02,
      alive: true,
    });
  };

  const addHand = (x) => {
    level.enemies.push({
      type: 'hand',
      x,
      y: gY(x),
      rise: 0,
      phase: x * 0.015,
      alive: true,
    });
  };

  // Patrolling Zombie Gators
  addGator(930, 80);
  addGator(1620, 70);
  addGator(2890, 90);
  addGator(3440, 100);
  addGator(3980, 75);
  addGator(4580, 70);
  addGator(5250, 85);
  addGator(6310, 65);
  addGator(7200, 70);
  addGator(8310, 65);
  addGator(9680, 75);

  // Red-Eyed Swamp Bats guarding high routes & gaps
  addBat(1460, 128, 22);
  addBat(3050, 112, 24);
  addBat(3590, 108, 26);
  addBat(5140, 215, 28);
  addBat(5940, 168, 22);
  addBat(7120, 185, 24);
  addBat(8920, 210, 22);

  // Rising Skeletal Swamp Hands in the flooded Deadwater Marsh
  addHand(2810);
  addHand(3110);
  addHand(3310);
  addHand(3690);
  addHand(8790);

  // Set Goal Y cleanly on ground
  level.goal.y = gY(level.goal.x);

  return level;
}
