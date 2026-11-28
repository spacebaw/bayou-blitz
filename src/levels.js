// All 3 Handcrafted Acts of BAYOU BLITZ: Nutria Nightmare
// Act 1: Atchafalaya Deadwater (Flooded Boardwalk) — Boss: Albino Ghost Gator
// Act 2: Manchac Ghost Town (Haunted Sugar Mill) — Boss: The Manchac Banshee
// Act 3: Bayou Bloodmoon (Cursed Cypress Tunnels) — Boss: The Bloodmoon Rougarou
import { getGroundY } from './physics.js';
import { createLevel1 } from './level1.js';

export const ZONE_LIST = [
  {
    id: 1,
    zoneLabel: 'ZONE 1 • ACT 1',
    name: 'ATCHAFALAYA DEADWATER',
    subtitle: 'The Flooded Boardwalk',
    bossName: 'ALBINO GHOST GATOR',
    bossType: 'ghostGator',
    skyKey: 'act1',
    theme: {
      earthTop: '#2a1e1c',
      earthMid: '#1a1317',
      earthBot: '#09070d',
      crustBark: '#3d281f',
      grass: '#254f36',
      rim: '#539468',
      rimFlash: '#9cd4ba',
      blade: '#346e48',
      loopOuter: '#472d21',
      loopStripe: '#6b4530',
      loopInner: '#2d6342',
      loopSpore: 'rgba(110, 240, 164, 0.85)',
      waterTop: 'rgba(24, 78, 76, 0.54)',
      waterMid: 'rgba(10, 38, 42, 0.74)',
      waterShimmer: 'rgba(135, 215, 195, 0.55)',
      moonTint: 'rgba(215, 55, 65, 0.2)',
      fogColor: 'rgba(65, 110, 115, 0.16)',
      treeFar: 'rgba(6, 12, 22, 0.56)',
      treeMid: 'rgba(8, 15, 23, 0.72)',
      darkTint: [3, 6, 15],
      musicKey: 'act1',
    },
  },
  {
    id: 2,
    zoneLabel: 'ZONE 2 • ACT 2',
    name: 'MANCHAC GHOST TOWN',
    subtitle: 'The Haunted Sugar Mill',
    bossName: 'THE MANCHAC BANSHEE',
    bossType: 'banshee',
    skyKey: 'act2',
    theme: {
      earthTop: '#2e2524',
      earthMid: '#1c181d',
      earthBot: '#0a090f',
      crustBark: '#4f3328',
      grass: '#35523b',
      rim: '#7cb585',
      rimFlash: '#c7ffe0',
      blade: '#4a7048',
      loopOuter: '#543528',   // Rusted iron & charred mill wheel!
      loopStripe: '#8c5338',
      loopInner: '#3b6b5c',
      loopSpore: 'rgba(120, 255, 185, 0.9)',
      waterTop: 'rgba(28, 92, 74, 0.56)',
      waterMid: 'rgba(12, 46, 38, 0.78)',
      waterShimmer: 'rgba(145, 245, 195, 0.58)',
      moonTint: 'rgba(120, 245, 165, 0.22)',
      fogColor: 'rgba(72, 130, 102, 0.19)',
      treeFar: 'rgba(10, 18, 22, 0.56)',
      treeMid: 'rgba(12, 20, 22, 0.74)',
      darkTint: [4, 12, 14],
      musicKey: 'act2',
    },
  },
  {
    id: 3,
    zoneLabel: 'ZONE 3 • ACT 3',
    name: 'BAYOU BLOODMOON',
    subtitle: 'The Cursed Cypress Tunnels',
    bossName: 'BLOODMOON ROUGAROU',
    bossType: 'rougarou',
    skyKey: 'act3',
    theme: {
      earthTop: '#2b1b26',
      earthMid: '#18101c',
      earthBot: '#08050d',
      crustBark: '#4a2638',
      grass: '#3b2c4d',
      rim: '#b56be8',
      rimFlash: '#ffb8c9',
      blade: '#634380',
      loopOuter: '#3c2038',   // Bioluminescent cursed cypress roots!
      loopStripe: '#753c6b',
      loopInner: '#59337d',
      loopSpore: 'rgba(215, 130, 255, 0.95)',
      waterTop: 'rgba(78, 20, 42, 0.56)',
      waterMid: 'rgba(38, 10, 24, 0.8)',
      waterShimmer: 'rgba(255, 95, 115, 0.55)',
      moonTint: 'rgba(255, 45, 65, 0.3)',
      fogColor: 'rgba(125, 45, 88, 0.19)',
      treeFar: 'rgba(18, 8, 20, 0.56)',
      treeMid: 'rgba(22, 10, 24, 0.74)',
      darkTint: [12, 3, 14],
      musicKey: 'act3',
    },
  },
];

function attachHelpers(level, meta) {
  level.id = meta.id;
  level.zoneLabel = meta.zoneLabel;
  level.name = meta.name;
  level.subtitle = meta.subtitle;
  level.bossName = meta.bossName;
  level.bossType = meta.bossType;
  level.skyKey = meta.skyKey;
  level.theme = meta.theme;
  return level;
}

// --- ACT 2: MANCHAC GHOST TOWN — THE HAUNTED SUGAR MILL ---
function createLevel2() {
  const terrain = [
    { x: 0, y: 205 },
    { x: 340, y: 205 },
    // Fast sugar-mill rail chute drop!
    { x: 760, y: 295 },
    { x: 1120, y: 295 },
    { x: 1460, y: 220 },
    // Flat iron runway into Mill-Wheel Loop #1 (cx = 1920, y = 220)
    { x: 2220, y: 220 },
    // Mill flume canyon (pits bridged by collapsing catwalks & high rafters)
    { x: 2980, y: 240 },
    // Big sweeping sugar-cane roller hill + speed valley
    { x: 3420, y: 325 },
    { x: 3860, y: 215 },
    { x: 4320, y: 215 },
    // Checkpoint #1 & Mill-Wheel Loop #2 (cx = 4740, y = 230)
    { x: 4520, y: 230 },
    { x: 5020, y: 230 },
    // Flooded toxic mill runoff basin (low path underwater, high rafters overhead!)
    { x: 5340, y: 330 },
    { x: 6150, y: 335 },
    { x: 6680, y: 320 },
    { x: 7020, y: 225 },
    // Mill-Wheel Loop #3 (cx = 7420, y = 225)
    { x: 7740, y: 225 },
    // Checkpoint #2 right before the Manchac Banshee Chase!
    { x: 8160, y: 210 },
    // BANSHEE CHASE ACROSS COLLAPSING MILL TRESTLES!
    { x: 8560, y: 285 },
    { x: 8920, y: 230 },
    { x: 9420, y: 230 },
    { x: 9820, y: 295 },
    { x: 10240, y: 220 },
    { x: 10760, y: 220 },
    // Huge final mill-roof ramp launch!
    { x: 11100, y: 270 },
    { x: 11420, y: 185, curve: 'linear' },
    { x: 11520, y: 210 },
    { x: 12200, y: 210 },
  ];

  const pits = [
    { x1: 2380, x2: 2900 },
    { x1: 9000, x2: 9360 },
    { x1: 10340, x2: 10680 },
  ];

  const waterZones = [
    { x1: 5220, x2: 6880, y: 292 },
  ];

  const loops = [
    { id: 1, cx: 1920, cy: 220 - 66, r: 66, minSpeed: 185 },
    { id: 2, cx: 4740, cy: 230 - 74, r: 74, minSpeed: 195 },
    { id: 3, cx: 7420, cy: 225 - 70, r: 70, minSpeed: 195 },
  ];

  const platforms = [
    // Opening high mill rafters
    { x: 980, y: 190, w: 150, canopy: true },
    { x: 1210, y: 148, w: 180, canopy: true },

    // Collapsing iron catwalk over Flume Pit #1 (2380 - 2900)
    { x: 2370, y: 212, w: 120, collapsible: true },
    { x: 2540, y: 204, w: 120, collapsible: true },
    { x: 2710, y: 210, w: 120, collapsible: true },
    { x: 2860, y: 222, w: 95, collapsible: false },
    // High safe rafters over Flume Pit #1
    { x: 2440, y: 128, w: 210, canopy: true },
    { x: 2710, y: 132, w: 190, canopy: true },

    // Multi-tier Mill Decks over Flooded Basin (5220 - 6880)
    { x: 5280, y: 228, w: 180, collapsible: false },
    { x: 5520, y: 220, w: 130, collapsible: true },
    { x: 5710, y: 218, w: 180, collapsible: false },
    { x: 5950, y: 222, w: 130, collapsible: true },
    { x: 6140, y: 214, w: 175, collapsible: false },
    { x: 6380, y: 222, w: 135, collapsible: true },
    { x: 6580, y: 220, w: 185, collapsible: false },

    // High Rafters over Flooded Basin
    { x: 5450, y: 134, w: 200, canopy: true },
    { x: 5740, y: 124, w: 210, canopy: true },
    { x: 6040, y: 130, w: 205, canopy: true },
    { x: 6340, y: 136, w: 195, canopy: true },

    // Chase Trestle Pit #2 (9000 - 9360)
    { x: 8990, y: 222, w: 115, collapsible: true },
    { x: 9145, y: 216, w: 115, collapsible: true },
    { x: 9290, y: 222, w: 100, collapsible: true },

    // Chase Trestle Pit #3 (10340 - 10680)
    { x: 10330, y: 214, w: 115, collapsible: true },
    { x: 10485, y: 208, w: 115, collapsible: true },
    { x: 10630, y: 214, w: 100, collapsible: true },
  ];

  const level = {
    length: 12200,
    deathY: 430,
    spawn: { x: 110, y: 203 },
    chaseTriggerX: 8180,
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
    goal: { x: 11720, y: 210 },
  };

  const gY = (x) => getGroundY(level, x) ?? 230;

  // Crawfish-boiler steam pads
  [370, 1610, 3110, 4440, 7120, 8280, 9520, 10860].forEach((x) => {
    level.speedPads.push({ x, y: gY(x), boost: 445 });
  });

  // Glowing Bounce Toads
  [
    { x: 910, y: gY(910), power: -440 },
    { x: 2320, y: gY(2320), power: -450 },
    { x: 5210, y: gY(5210), power: -445 },
    { x: 5830, y: gY(5830), power: -440 },
    { x: 6460, y: gY(6460), power: -440 },
    { x: 8945, y: gY(8945), power: -425 },
    { x: 10285, y: gY(10285), power: -425 },
  ].forEach((s) => level.springs.push({ ...s, bounceTimer: 0 }));

  // Lantern Checkpoints
  level.checkpoints = [
    { x: 120, y: gY(120), lit: true },
    { x: 4220, y: gY(4220), lit: false },
    { x: 7980, y: gY(7980), lit: false },
  ];

  const addBoudinLine = (startX, count, spacing, yFn) => {
    for (let i = 0; i < count; i++) {
      const bx = startX + i * spacing;
      level.boudin.push({ x: bx, y: yFn(bx, i), collected: false });
    }
  };

  // Boudin trails & loop rings
  addBoudinLine(230, 5, 28, (x) => gY(x) - 18);
  addBoudinLine(480, 8, 34, (x) => gY(x) - 16);
  addBoudinLine(1235, 5, 28, () => 128);
  addBoudinLine(2470, 6, 30, () => 108);
  addBoudinLine(3240, 10, 36, (x, i) => gY(x) - 22 - Math.sin((i / 9) * Math.PI) * 26);
  addBoudinLine(5480, 5, 30, () => 114);
  addBoudinLine(5770, 6, 30, () => 104);
  addBoudinLine(6075, 5, 30, () => 110);
  addBoudinLine(5620, 5, 32, (x) => gY(x) - 18);
  addBoudinLine(6220, 5, 32, (x) => gY(x) - 18);

  // Fill all 3 Mill-Wheel Loops with 12 glowing boudin balls each!
  for (const lp of loops) {
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      level.boudin.push({
        x: lp.cx + Math.cos(ang) * (lp.r - 10),
        y: lp.cy + Math.sin(ang) * (lp.r - 10),
        collected: false,
      });
    }
  }

  // Banshee Chase guiding boudin arcs
  addBoudinLine(8400, 7, 34, (x) => gY(x) - 18);
  addBoudinLine(9020, 6, 48, (x, i) => 186 - Math.sin((i / 5) * Math.PI) * 28);
  addBoudinLine(9620, 7, 36, (x) => gY(x) - 18);
  addBoudinLine(10360, 6, 48, (x, i) => 178 - Math.sin((i / 5) * Math.PI) * 26);
  addBoudinLine(11180, 8, 34, (x, i) => gY(x) - 20 - i * 4);

  // Enemies
  const addGator = (x, patrol = 75) => level.enemies.push({ type: 'gator', x, y: gY(x), homeX: x, patrol, dir: -1, speed: 56, alive: true });
  const addBat = (x, y, amp = 24) => level.enemies.push({ type: 'bat', x, y, homeX: x, homeY: y, amp, phase: x * 0.02, alive: true });
  const addHand = (x) => level.enemies.push({ type: 'hand', x, y: gY(x), rise: 0, phase: x * 0.015, alive: true });

  [1040, 1520, 3550, 4050, 5580, 6100, 6620, 7840, 8750, 9950].forEach((x) => addGator(x, 80));
  [
    [1340, 120], [2620, 165], [2820, 118], [3620, 210],
    [5620, 108], [5920, 100], [6260, 112], [7050, 175],
    [9180, 165], [10520, 158],
  ].forEach(([x, y]) => addBat(x, y, 24));
  [5420, 5740, 6020, 6360, 6720].forEach((x) => addHand(x));

  level.goal.y = gY(level.goal.x);
  return level;
}

// --- ACT 3: BAYOU BLOODMOON — THE CURSED CYPRESS TUNNELS ---
function createLevel3() {
  const terrain = [
    { x: 0, y: 200 },
    { x: 300, y: 200 },
    // Steep cursed tomb plunge right into back-to-back DOUBLE CYPRESS LOOPS!
    { x: 680, y: 280 },
    { x: 960, y: 245 },
    // Double Loop Runway! Loop #1 (cx = 1320, y = 245) -> Loop #2 (cx = 1860, y = 245)
    { x: 2180, y: 245 },
    // Deep Bloodmoon Flooded Crypt Valley
    { x: 2560, y: 335 },
    { x: 3320, y: 340 },
    { x: 3920, y: 325 },
    { x: 4260, y: 220 },
    // Tombstone Chasm #1 (4420 - 4980)
    { x: 5040, y: 225 },
    // Checkpoint #1 + Giant Bloodmoon Half-Pipe!
    { x: 5460, y: 225 },
    { x: 5880, y: 335 },
    { x: 6320, y: 215 },
    // Giant Loop #3 (cx = 6780, y = 235)
    { x: 6520, y: 235 },
    { x: 7140, y: 235 },
    // Tombstone Chasm #2 (7280 - 7820)
    { x: 7900, y: 220 },
    // Checkpoint #2 right before the FINAL BLOODMOON ROUGAROU CHASE!
    { x: 8340, y: 210 },
    // FINAL ROUGAROU GAUNTLET: huge hills, Loop #4 mid-chase (cx = 9640, y = 240!), collapsing crypts!
    { x: 8740, y: 295 },
    { x: 9120, y: 240 },
    { x: 10020, y: 240 },
    { x: 10520, y: 225 },
    { x: 10940, y: 295 },
    { x: 11380, y: 220 },
    // Epic Final Ramp Jump to the Grand Boudin Smoker Shrine!
    { x: 11720, y: 278 },
    { x: 12080, y: 180, curve: 'linear' },
    { x: 12180, y: 208 },
    { x: 12900, y: 208 },
  ];

  const pits = [
    { x1: 4440, x2: 4960 },
    { x1: 7280, x2: 7800 },
    { x1: 10080, x2: 10440 },
  ];

  const waterZones = [
    { x1: 2460, x2: 4140, y: 295 },
    { x1: 10840, x2: 11140, y: 278 },
  ];

  // FOUR giant glowing Bioluminescent Cypress Loops (including a back-to-back double & a mid-chase loop!)
  const loops = [
    { id: 1, cx: 1320, cy: 245 - 68, r: 68, minSpeed: 185 },
    { id: 2, cx: 1860, cy: 245 - 74, r: 74, minSpeed: 195 },
    { id: 3, cx: 6780, cy: 235 - 76, r: 76, minSpeed: 195 },
    { id: 4, cx: 9640, cy: 240 - 72, r: 72, minSpeed: 190 },
  ];

  const platforms = [
    // Flooded Crypt Multi-Tier Bridges (2460 - 4140)
    { x: 2520, y: 232, w: 165, collapsible: false },
    { x: 2750, y: 226, w: 125, collapsible: true },
    { x: 2940, y: 220, w: 160, collapsible: false },
    { x: 3170, y: 228, w: 125, collapsible: true },
    { x: 3360, y: 220, w: 165, collapsible: false },
    { x: 3590, y: 226, w: 130, collapsible: true },
    { x: 3790, y: 222, w: 170, collapsible: false },

    // High Cursed Canopy above Flooded Crypt
    { x: 2680, y: 138, w: 190, canopy: true },
    { x: 2960, y: 126, w: 205, canopy: true },
    { x: 3260, y: 132, w: 200, canopy: true },
    { x: 3560, y: 138, w: 195, canopy: true },

    // Collapsing Tomb Slabs over Chasm #1 (4440 - 4960)
    { x: 4430, y: 214, w: 115, collapsible: true },
    { x: 4595, y: 206, w: 115, collapsible: true },
    { x: 4760, y: 214, w: 115, collapsible: true },
    { x: 4910, y: 220, w: 95, collapsible: true },
    { x: 4540, y: 128, w: 260, canopy: true },

    // Collapsing Tomb Slabs over Chasm #2 (7280 - 7800)
    { x: 7270, y: 224, w: 115, collapsible: true },
    { x: 7435, y: 216, w: 115, collapsible: true },
    { x: 7600, y: 220, w: 115, collapsible: true },
    { x: 7750, y: 222, w: 95, collapsible: true },
    { x: 7380, y: 132, w: 260, canopy: true },

    // Rougarou Chase Chasm #3 (10080 - 10440)
    { x: 10070, y: 228, w: 115, collapsible: true },
    { x: 10225, y: 220, w: 115, collapsible: true },
    { x: 10370, y: 224, w: 100, collapsible: true },
  ];

  const level = {
    length: 12900,
    deathY: 440,
    spawn: { x: 110, y: 198 },
    chaseTriggerX: 8380,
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
    goal: { x: 12420, y: 208 },
  };

  const gY = (x) => getGroundY(level, x) ?? 230;

  // High-velocity Steam Boosters (keeps pace blistering!)
  [330, 1020, 1580, 5480, 6460, 8450, 9280, 10600, 11460].forEach((x) => {
    level.speedPads.push({ x, y: gY(x), boost: 465 });
  });

  // Bioluminescent Bounce Toads
  [
    { x: 2430, y: gY(2430), power: -450 },
    { x: 3060, y: gY(3060), power: -445 },
    { x: 3710, y: gY(3710), power: -445 },
    { x: 4380, y: gY(4380), power: -450 },
    { x: 7220, y: gY(7220), power: -450 },
    { x: 10025, y: gY(10025), power: -435 },
  ].forEach((s) => level.springs.push({ ...s, bounceTimer: 0 }));

  // Lantern Checkpoints
  level.checkpoints = [
    { x: 120, y: gY(120), lit: true },
    { x: 5220, y: gY(5220), lit: false },
    { x: 8160, y: gY(8160), lit: false },
  ];

  const addBoudinLine = (startX, count, spacing, yFn) => {
    for (let i = 0; i < count; i++) {
      const bx = startX + i * spacing;
      level.boudin.push({ x: bx, y: yFn(bx, i), collected: false });
    }
  };

  // Boudin lines guiding every jump & plunge!
  addBoudinLine(210, 4, 28, (x) => gY(x) - 18);
  addBoudinLine(420, 7, 34, (x) => gY(x) - 16);
  addBoudinLine(2710, 5, 30, () => 118);
  addBoudinLine(2990, 6, 30, () => 106);
  addBoudinLine(3290, 6, 30, () => 112);
  addBoudinLine(4570, 7, 32, () => 108);
  addBoudinLine(5620, 11, 38, (x, i) => gY(x) - 22 - Math.sin((i / 10) * Math.PI) * 32);
  addBoudinLine(7410, 7, 32, () => 112);

  // Fill ALL 4 Loops with 12 glowing boudin balls each!
  for (const lp of loops) {
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      level.boudin.push({
        x: lp.cx + Math.cos(ang) * (lp.r - 10),
        y: lp.cy + Math.sin(ang) * (lp.r - 10),
        collected: false,
      });
    }
  }

  // Final Rougarou Chase guiding trails
  addBoudinLine(8620, 7, 36, (x) => gY(x) - 18);
  addBoudinLine(10100, 6, 48, (x, i) => 188 - Math.sin((i / 5) * Math.PI) * 28);
  addBoudinLine(10780, 7, 36, (x) => gY(x) - 18);
  addBoudinLine(11780, 9, 34, (x, i) => gY(x) - 20 - i * 4.2);

  // Dense Final-Zone Enemies
  const addGator = (x, patrol = 80) => level.enemies.push({ type: 'gator', x, y: gY(x), homeX: x, patrol, dir: -1, speed: 62, alive: true });
  const addBat = (x, y, amp = 26) => level.enemies.push({ type: 'bat', x, y, homeX: x, homeY: y, amp, phase: x * 0.02, alive: true });
  const addHand = (x) => level.enemies.push({ type: 'hand', x, y: gY(x), rise: 0, phase: x * 0.015, alive: true });

  [820, 2280, 2860, 3480, 4020, 5140, 6080, 7060, 8040, 8920, 11180].forEach((x) => addGator(x, 80));
  [
    [1590, 170], [2840, 108], [3140, 102], [3440, 112],
    [4680, 165], [5920, 215], [7520, 165], [9160, 185], [10260, 170],
  ].forEach(([x, y]) => addBat(x, y, 26));
  [2640, 2960, 3260, 3620, 3910, 10980].forEach((x) => addHand(x));

  level.goal.y = gY(level.goal.x);
  return level;
}

export function createLevelById(id) {
  const meta = ZONE_LIST.find((z) => z.id === id) || ZONE_LIST[0];
  let level;
  if (meta.id === 2) level = createLevel2();
  else if (meta.id === 3) level = createLevel3();
  else level = createLevel1();
  return attachHelpers(level, meta);
}
