// 16-Bit Pixel Art Sprite Generator for BAYOU BLITZ: Nutria Nightmare
// Every sprite is rendered pixel-by-pixel into crisp offscreen canvases.

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function drawPixelGrid(grid, palette, scale = 1) {
  const h = grid.length;
  const w = grid[0].length;
  const c = makeCanvas(w * scale, h * scale);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < h; y++) {
    const row = grid[y];
    for (let x = 0; x < w; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const col = palette[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
  return c;
}

// Shared 16-bit horror palette
const NUTRIA_PAL = {
  'o': '#120d14', // dark ink outline
  'd': '#3b261c', // wet dark brown fur
  'm': '#5e3c29', // mid nutria fur
  'l': '#825539', // highlight fur
  'b': '#a67956', // tan belly/muzzle
  't': '#ff7b1c', // signature bright orange nutria buck teeth!
  'T': '#ffb84d', // tooth shine
  'e': '#fff2b2', // bright eye glow
  'r': '#ff3647', // red scared/fierce eye glint
  'p': '#754e59', // scaly tail / nose pink-grey
  's': '#47303b', // dark tail shadow
  'w': '#2a1f2d', // webbed hind feet
  'g': '#f7b538', // speed ember gold
  'f': '#ff541a', // speed ember flame
};

// 24x24 Nutria Idle
const NUTRIA_IDLE_1 = [
  '........................',
  '........................',
  '...........oooo.........',
  '..........odmmdo........',
  '.........odlmmmdoo......',
  '........odmmmmmllmo.....',
  '........odmmoeermbo.....',
  '........odmmobbbmbo.....',
  '.......oodmmobTTppo.....',
  '......odmmdmobtto.......',
  '.....odlmmddooooo.......',
  '....odmmmmmmbbo.........',
  '...odmmmmmmbbbo.........',
  '..oodmmmmmmbbo..........',
  '.oppoodmmmmmbo..........',
  'opssoodmmmdmmo..........',
  '.ooo..odddoodo..........',
  '......owwo.owwo.........',
  '.....owwwo.owwwo........',
  '.....ooooo.ooooo........',
  '........................',
  '........................',
  '........................',
  '........................',
];

const NUTRIA_IDLE_2 = [
  '........................',
  '........................',
  '........................',
  '...........oooo.........',
  '..........odmmdo........',
  '.........odlmmmdoo......',
  '........odmmmmmllmo.....',
  '........odmmorrembo.....',
  '........odmmobbbmbo.....',
  '.......oodmmobTTppo.....',
  '......odmmdmobtto.......',
  '.....odlmmddooooo.......',
  '....odmmmmmmbbo.........',
  '..oodmmmmmmbbbo.........',
  '.oppsodmmmmmbbo.........',
  'opsso.odmmmdmmo.........',
  '.ooo..odddoodo..........',
  '......owwo.owwo.........',
  '.....owwwo.owwwo........',
  '.....ooooo.ooooo........',
  '........................',
  '........................',
  '........................',
  '........................',
];

// Leaning forward fast run frames (4 frames)
const NUTRIA_RUN_1 = [
  '........................',
  '........................',
  '.............oooo.......',
  '............odmmdo......',
  '...........odlmmmdoo....',
  '..........odmmmmmllmo...',
  '.........odmmmoeermbo...',
  '........odmmmobbbbmbo...',
  '.......odlmmmobTTppoo...',
  '.....oodmmmmmobtto......',
  '...ooppdmmmmmoooo.......',
  '..oppsodmmmmbbbo........',
  '.opss.odmmmmbbbo........',
  '.ooo...odmmmdoo.........',
  '.......oddo.oddo........',
  '......owwo...owwo.......',
  '.....owwo.....owwwo.....',
  '.....ooo.......oooo.....',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const NUTRIA_RUN_2 = [
  '........................',
  '.............oooo.......',
  '............odmmdo......',
  '...........odlmmmdoo....',
  '..........odmmmmmllmo...',
  '.........odmmmoeermbo...',
  '........odmmmobbbbmbo...',
  '.......odlmmmobTTppoo...',
  '.....oodmmmmmobtto......',
  '..oooppdmmmmmoooo.......',
  '.oppss.odmmmbbbo........',
  '.oooo..odmmmbbbo........',
  '........odmmdoo.........',
  '........oddddo..........',
  '.......owwowwo..........',
  '.......oww.owwo.........',
  '.......ooo..ooo.........',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const NUTRIA_RUN_3 = [
  '........................',
  '........................',
  '..............oooo......',
  '.............odmmdo.....',
  '............odlmmmdoo...',
  '...........odmmmmmllmo..',
  '..........odmmmoeermbo..',
  '.........odmmmobbbbmbo..',
  '........odlmmmobTTppoo..',
  '......oodmmmmmobtto.....',
  '..oooppdmmmmmoooo.......',
  '.oppss.odmmmbbbo........',
  '.oooo...odmmbbbo........',
  '........odmmmdo.........',
  '.......oddo..oddo.......',
  '......owwwo...owwo......',
  '......oooo.....ooo......',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

// Hyper-speed sprint frame (Sonic-style blurred orange-gold feet!)
const NUTRIA_SPRINT_1 = [
  '........................',
  '........................',
  '..............oooo......',
  '.............odmmdo.....',
  '............odlmmmdoo...',
  '..........oodmmmmmllmo..',
  '........oodmmmoeerrmbo..',
  '......oodlmmmmobbbbmbo..',
  '...oooppdmmmmmobTTppoo..',
  '.ooppsssodmmmmobtto.....',
  '.oooo...odmmmmmoooo.....',
  '........odmmmmbbbo......',
  '........odmmmmdoo.......',
  '.......ogfgfgfgfo.......',
  '......ofgfgfgfgfgo......',
  '......ogfofgfofgfo......',
  '.......oooooooooo.......',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const NUTRIA_SPRINT_2 = [
  '........................',
  '........................',
  '..............oooo......',
  '.............odmmdo.....',
  '............odlmmmdoo...',
  '..........oodmmmmmllmo..',
  '........oodmmmoeerrmbo..',
  '......oodlmmmmobbbbmbo..',
  '..ooopppdmmmmmobTTppoo..',
  '.oppsss.odmmmmobtto.....',
  '.oooo...odmmmmmoooo.....',
  '........odmmmmbbbo......',
  '........odmmmmdoo.......',
  '.......ofgfgfgfgo.......',
  '......ogfgfofgfgfo......',
  '......ofgofggfofgo......',
  '.......oooooooooo.......',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

// Crouch / Look down
const NUTRIA_CROUCH = [
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '.........oooooo.........',
  '.......oodmllmmdo.......',
  '......odlmmmmmmmdoo.....',
  '.....odmmmmmmmoermbo....',
  '...oodmmmmmmmmobbbmbo...',
  '..oppdmmmmmmmmobTTppoo..',
  '.opssodmmmmmmmobtto.....',
  '.ooo.oodmmmmmmoooo......',
  '.....owwwo..owwwo.......',
  '.....ooooo..ooooo.......',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

// Hurt / knocked back
const NUTRIA_HURT = [
  '........................',
  '........................',
  '.......oooo.............',
  '......odmmdo............',
  '.....odlmmmdoo..........',
  '....odmmmmmllmo.........',
  '....odmmoerermbo........',
  '....odmmobbbbmbo........',
  '....odmmobTTtppo........',
  '.....odmmobttto.........',
  '....odlmmmoooo..oo......',
  '...odmmmmmbbo..opso.....',
  '..odmmmmmmbbboopso......',
  '..owwodmmmmmbbpoo.......',
  '.owwo..odmmmdoo.........',
  '.ooo...owwwo............',
  '.......oooo.............',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

// 20x20 Mud-Spiked Rolling Nutria Ball (4 rotation frames, optional ember rim)
function buildSpinBallFrames(hot = false) {
  const pal = {
    ...NUTRIA_PAL,
    'x': hot ? '#ff7a1a' : '#825539',
    'y': hot ? '#ffd166' : '#a67956',
  };
  const frames = [
    [
      '.......oo...........',
      '......oxxo..........',
      '....ooxmmxoo...oo...',
      '...oxmmmmmmxo.oxxo..',
      '..oxmlmmmmmmxoxmo...',
      '..omllmmddmmmmmo....',
      '.oxmmlmddddmmmmxo...',
      '.ommmmddmmddmmmyo...',
      'oxmmmmddmmddmmmmxo..',
      'oxmllmmddddmmllmxo..',
      '.ommmmmddddmmmmmo...',
      '.oxmmmmmmmmmmmlxo...',
      '..ommmmmlmmmmmmmo...',
      '..oxmmxoxmmmlmmxo...',
      '...oxxo..oxmmmxo....',
      '....oo....ooxxoo....',
      '............oxxo....',
      '.............oo.....',
    ],
    [
      '..........oo........',
      '.........oxxo.......',
      '...oo...ooxmxoo.....',
      '..oxxo.oxmmmmmxo....',
      '...omxoxmmmmmlmxo...',
      '....ommmmmddmmllmo..',
      '...oxmmmmddddmlmmxo.',
      '...oymmmddmmddmmmmo.',
      '..oxmmmmddmmddmmmmxo',
      '..oxmllmmddddmmllmxo',
      '...ommmmmddddmmmmmo.',
      '...oxlmmmmmmmmmmmxo.',
      '...ommmmmmmlmmmmmo..',
      '...oxmmlmmxoxmmxo...',
      '....oxmmmxo..oxxo...',
      '....ooxxoo....oo....',
      '....oxxo............',
      '.....oo.............',
    ],
    [
      '.....oo.............',
      '....oxxo............',
      '....ooxxoo....oo....',
      '....oxmmmxo..oxxo...',
      '...oxmmlmmxoxmmxo...',
      '...ommmmmmmlmmmmmo..',
      '...oxlmmmmmmmmmmmxo.',
      '...ommmmmddddmmmmmo.',
      '..oxmllmmddddmmllmxo',
      '..oxmmmmddmmddmmmmxo',
      '...oymmmddmmddmmmmo.',
      '...oxmmmmddddmlmmxo.',
      '....ommmmmddmmllmo..',
      '...omxoxmmmmmlmxo...',
      '..oxxo.oxmmmmmxo....',
      '...oo...ooxmxoo.....',
      '.........oxxo.......',
      '..........oo........',
    ],
    [
      '.............oo.....',
      '............oxxo....',
      '....oo....ooxxoo....',
      '...oxxo..oxmmmxo....',
      '..oxmmxoxmmmlmmxo...',
      '..ommmmmlmmmmmmmo...',
      '.oxmmmmmmmmmmmlxo...',
      '.ommmmmddddmmmmmo...',
      'oxmllmmddddmmllmxo..',
      'oxmmmmddmmddmmmmxo..',
      '.ommmmddmmddmmmyo...',
      '.oxmmlmddddmmmmxo...',
      '..omllmmddmmmmmo....',
      '..oxmlmmmmmmxoxmo...',
      '...oxmmmmmmxo.oxxo..',
      '....ooxmmxoo...oo...',
      '......oxxo..........',
      '.......oo...........',
    ],
  ];
  return frames.map((g) => drawPixelGrid(g, pal, 1));
}

// 14x14 Crispy Golden-Fried Boudin Ball (3 shimmer + steam frames)
const BOUDIN_PAL = {
  'o': '#240f08',
  'd': '#8a3912', // crispy dark crust
  'm': '#c96518', // golden fried crust
  'l': '#f5a623', // bright golden highlight
  'h': '#fff0a8', // hot oil glint
  's': '#cfd6e6', // steam wisp
  'p': '#5c210b', // Cajun spice fleck
};

const BOUDIN_FRAMES = [
  [
    '.....s........',
    '......s.......',
    '....oooooo....',
    '...odmllmdo...',
    '..odmlhhlmdo..',
    '..odmhlmmpdo..',
    '..odmmpmmmdo..',
    '..odmpmmmmdo..',
    '..oddmpmmddo..',
    '...oddddddo...',
    '....oooooo....',
    '..............',
  ],
  [
    '.......s......',
    '......s.......',
    '....oooooo....',
    '...odmllmdo...',
    '..odmllhlmdo..',
    '..odmhlmmpdo..',
    '..odmmpmmmdo..',
    '..odmpmllmdo..',
    '..oddmpmmddo..',
    '...oddddddo...',
    '....oooooo....',
    '..............',
  ],
  [
    '......s.......',
    '.....s........',
    '....oooooo....',
    '...odmllmdo...',
    '..odmlhllmdo..',
    '..odmllmmmdo..',
    '..odmmpmmmdo..',
    '..odmpmmmmdo..',
    '..oddmpmmddo..',
    '...oddddddo...',
    '....oooooo....',
    '..............',
  ],
];

// 32x16 Zombie Gator (2 chomp/crawl frames)
const GATOR_PAL = {
  'o': '#0c1110',
  'd': '#1d362c', // rotted dark swamp scales
  'm': '#2f5744', // mossy gator scales
  'l': '#558766', // bony ridge highlight
  'b': '#c9c4a5', // exposed bone / teeth
  'r': '#ff2b3d', // glowing red eye
  'w': '#ff99a2', // eye core
  'g': '#881b2d', // bloody gums
};

const GATOR_1 = [
  '................................',
  '..................oooo..........',
  '.................odlmdo.........',
  '.........oo.oo..odmrwmdo........',
  '....oo..odlodlo.odmmmmmdooooo...',
  '..oodlo.odmmmdooodmmmmmmmmmmmo..',
  '.odmmmdoodmmmmmmmmmmmmmmggbbbo..',
  'odmmmmmmmmmmmmmmmmmmmmmggggbbo..',
  'odddmmmmmmmmmmmmmmmmmmmoooooo...',
  '.oooodddmmmmmmmmmmmdddo.........',
  '....odddooooooddddooo...........',
  '...odddo.....odddo..............',
  '...oooo......oooo...............',
  '................................',
];

const GATOR_2 = [
  '................................',
  '..................oooo..........',
  '.................odlmdo....oo...',
  '.........oo.oo..odmrwmdo..obbo..',
  '....oo..odlodlo.odmmmmmdoobmmo..',
  '..oodlo.odmmmdooodmmmmmmmmmmmo..',
  '.odmmmdoodmmmmmmmmmmmmmmggggo...',
  'odmmmmmmmmmmmmmmmmmmmmmggbbbo...',
  'odddmmmmmmmmmmmmmmmmmmmoooooo...',
  '.oooodddmmmmmmmmmmmdddo.........',
  '.....odddoooooddddooo...........',
  '....odddo.....odddo.............',
  '....oooo......oooo..............',
  '................................',
];

// 18x14 Red-Eyed Swamp Bat (2 wing flap frames)
const BAT_PAL = {
  'o': '#0b0812',
  'd': '#241a33',
  'm': '#3d2c54',
  'r': '#ff2b3d',
  'w': '#ffd9dc',
};

const BAT_1 = [
  '..oo..........oo..',
  '.oddo...oo...oddo.',
  'odmmdo.oddo.odmmdo',
  'odmmmdodmmdodmmmdo',
  'odmmmmmrwrmmmmmmdo',
  '.odmmmmmmmmmmmmdo.',
  '..oddo.oddo.oddo..',
  '...oo...oo...oo...',
];

const BAT_2 = [
  '........oo........',
  '.......oddo.......',
  '......odmmdo......',
  '..oo.odmrwmdo.oo..',
  '.odmmdmmmmmmmdmdo.',
  'odmmmmmmmmmmmmmmdo',
  'oddo.oddooodo.oddo',
  '.oo...oo..oo...oo.',
];

// 18x14 Bloated Glowing Swamp Toad (Bounce Spring!)
const TOAD_PAL = {
  'o': '#0c120d',
  'd': '#244729',
  'm': '#3e7a42',
  'l': '#7be082', // glowing bioluminescent sac
  'h': '#d6ffcf',
  'y': '#ffd166',
  'r': '#ff4433',
};

const TOAD_IDLE = [
  '.....oo....oo.....',
  '....oyro..oyro....',
  '...odmmdoodmmdo...',
  '..odmmllllllmmdo..',
  '.odmmllhhhlllmdo..',
  'odmmmlllllllmmmmdo',
  'oddddmmmmmmmmddddo',
  'odddooddddddoodddo',
  '.ooo..oooooo..ooo.',
];

const TOAD_BOUNCE = [
  '....oo......oo....',
  '...oyro....oyro...',
  '..odmmdoooodmmdo..',
  '.odmmllhhhhllmmdo.',
  'odmmllhhhhhhllmmdo',
  'odmmllllllllllmmdo',
  'odddddmmmmmmdddddo',
  '.oooo........oooo.',
  '..................',
];

// 16x22 Skeletal Swamp Hand (rises from dark water!)
const HAND_PAL = {
  'o': '#0c0d14',
  'd': '#7a7e8a',
  'm': '#b8bcc7',
  'l': '#eae6d9',
  'g': '#3c6e58',
};

const SKELE_HAND = [
  '..oo..oo..oo....',
  '.olmo.olmo.olmo.',
  '.odmo.odmo.odmo.',
  '.olmo.olmo.olmo.',
  '..odmoodmoodmo..',
  '..olmmmmmmmmmo..',
  '...odmmlmmmmo...',
  '...odmmmmmdo....',
  '....odmllmdo....',
  '....odmggmdo....',
  '....odmmmmmo....',
  '.....odmmmo.....',
  '.....odggdo.....',
  '.....oddddo.....',
  '......oooo......',
];

// 14x26 Lantern Checkpoint (unlit & lit)
const LANTERN_PAL = {
  'o': '#0a0b12',
  'i': '#3f4759', // rusted iron
  's': '#6d778c', // metal highlight
  'w': '#473021', // wooden post
  'd': '#261810',
  'g': '#47e88d', // eerie green-gold flame
  'y': '#fff2a6', // hot flame core
  'u': '#283042', // unlit glass
};

const LANTERN_UNLIT = [
  '.....oooo.....',
  '....oissio....',
  '....oiiiiio...',
  '...oiuuuuio...',
  '...oiuuuuio...',
  '...oiuuuuio...',
  '....oiiiiio...',
  '.....owwo.....',
  '.....owdo.....',
  '.....owwo.....',
  '.....owdo.....',
  '.....owwo.....',
  '.....owdo.....',
  '.....owwo.....',
  '.....owdo.....',
  '.....owwo.....',
  '....oowwoo....',
  '....oooooo....',
];

const LANTERN_LIT = [
  '.....oooo.....',
  '....oissio....',
  '....oiiiiio...',
  '...oiggygio...',
  '...oigyygio...',
  '...oiggggio...',
  '....oiiiiio...',
  '.....owwo.....',
  '.....owdo.....',
  '.....owwo.....',
  '.....owdo.....',
  '.....owwo.....',
  '.....owdo.....',
  '.....owwo.....',
  '.....owdo.....',
  '.....owwo.....',
  '....oowwoo....',
  '....oooooo....',
];

// 64x36 ALBINO GHOST GATOR BOSS (Procedural pixel art!)
function buildGhostGatorSprites() {
  const frames = [];
  for (let f = 0; f < 2; f++) {
    const c = makeCanvas(72, 38);
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const jawOpen = f === 1 ? 6 : 2;

    // Spectral tail & body silhouette
    ctx.fillStyle = '#0e131c';
    ctx.fillRect(0, 12, 54, 18);
    ctx.fillStyle = '#c9d6e3';
    ctx.fillRect(2, 13, 50, 15);
    ctx.fillStyle = '#eef5fc';
    ctx.fillRect(4, 14, 46, 7);

    // Jagged dorsal bone plates
    for (let x = 4; x < 48; x += 7) {
      ctx.fillStyle = '#0e131c';
      ctx.fillRect(x, 8, 5, 5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 1, 9, 3, 4);
      ctx.fillStyle = '#8aa8c4';
      ctx.fillRect(x + 2, 11, 2, 2);
    }

    // Exposed ghostly rib scars
    ctx.fillStyle = '#4e6782';
    for (let x = 14; x < 42; x += 5) {
      ctx.fillRect(x, 19, 2, 7);
    }

    // Upper skull & snout (facing RIGHT!)
    ctx.fillStyle = '#0e131c';
    ctx.fillRect(40, 6, 30, 14);
    ctx.fillStyle = '#e8f1fa';
    ctx.fillRect(42, 8, 26, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(44, 8, 22, 4);

    // Glowing blood-red eye socket
    ctx.fillStyle = '#120810';
    ctx.fillRect(46, 9, 7, 5);
    ctx.fillStyle = '#ff1e38';
    ctx.fillRect(47, 10, 5, 3);
    ctx.fillStyle = '#fff0b8';
    ctx.fillRect(49, 11, 2, 1);

    // Upper jagged fangs
    ctx.fillStyle = '#ffffff';
    for (let tx = 48; tx <= 66; tx += 4) {
      ctx.fillRect(tx, 18, 2, 4);
    }

    // Bloody gaping throat
    ctx.fillStyle = '#5c0c1c';
    ctx.fillRect(44, 18, 22, 6 + jawOpen);
    ctx.fillStyle = '#a31730';
    ctx.fillRect(46, 19, 17, 4 + jawOpen - 1);

    // Lower jaw (animated snapping!)
    const ly = 23 + jawOpen;
    ctx.fillStyle = '#0e131c';
    ctx.fillRect(40, ly, 29, 8);
    ctx.fillStyle = '#c9d6e3';
    ctx.fillRect(42, ly + 1, 25, 5);
    // Lower fangs
    ctx.fillStyle = '#ffffff';
    for (let tx = 50; tx <= 66; tx += 4) {
      ctx.fillRect(tx, ly - 3, 2, 4);
    }

    // Spectral misty legs
    ctx.fillStyle = '#8aa8c4';
    ctx.fillRect(14, 27, 8, 8);
    ctx.fillRect(34, 27, 8, 8);
    ctx.fillStyle = '#eef5fc';
    ctx.fillRect(16, 28, 5, 5);
    ctx.fillRect(36, 28, 5, 5);

    frames.push(c);
  }
  return frames;
}

// 36x44 Cast-Iron Cajun Boudin Smoker Shrine (Goal Post!)
function buildSmokerShrine() {
  const c = makeCanvas(36, 44);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // Chimney pipe
  ctx.fillStyle = '#141721';
  ctx.fillRect(23, 2, 7, 18);
  ctx.fillStyle = '#3c4559';
  ctx.fillRect(24, 3, 4, 16);
  ctx.fillStyle = '#6c7a96';
  ctx.fillRect(25, 3, 1, 16);

  // Smoker barrel body
  ctx.fillStyle = '#0f111a';
  ctx.fillRect(4, 16, 28, 18);
  ctx.fillStyle = '#292f3d';
  ctx.fillRect(6, 18, 24, 14);
  ctx.fillStyle = '#485269';
  ctx.fillRect(7, 19, 22, 4);

  // Glowing firebox grate (hot Cajun embers!)
  ctx.fillStyle = '#ff4d1a';
  ctx.fillRect(10, 25, 16, 5);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(12, 26, 12, 3);
  ctx.fillStyle = '#292f3d';
  ctx.fillRect(14, 25, 2, 5);
  ctx.fillRect(20, 25, 2, 5);

  // Golden boudin emblem on top
  ctx.fillStyle = '#f7b538';
  ctx.fillRect(12, 11, 8, 5);
  ctx.fillStyle = '#fff0a8';
  ctx.fillRect(14, 12, 3, 2);

  // Legs
  ctx.fillStyle = '#141721';
  ctx.fillRect(7, 34, 4, 9);
  ctx.fillRect(25, 34, 4, 9);
  ctx.fillStyle = '#3c4559';
  ctx.fillRect(8, 34, 2, 8);
  ctx.fillRect(26, 34, 2, 8);

  return c;
}

// 120x80 Pixel-Art Jumpscare Face (screaming Swamp Terror / Rougarou-Gator!)
function buildJumpscareSprite() {
  const c = makeCanvas(120, 80);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = '#090205';
  ctx.fillRect(0, 0, 120, 80);

  // Jagged skull/beast head silhouette
  ctx.fillStyle = '#d8e3ed';
  ctx.fillRect(24, 8, 72, 62);
  ctx.fillStyle = '#9aaec2';
  ctx.fillRect(20, 18, 80, 44);
  ctx.fillStyle = '#eef5fc';
  ctx.fillRect(28, 12, 64, 22);

  // Deep hollow eye sockets
  ctx.fillStyle = '#090205';
  ctx.fillRect(30, 18, 22, 16);
  ctx.fillRect(68, 18, 22, 16);

  // Blazing blood-red irises + white pinpoint pupils
  ctx.fillStyle = '#ff1934';
  ctx.fillRect(34, 21, 14, 10);
  ctx.fillRect(72, 21, 14, 10);
  ctx.fillStyle = '#fff6cc';
  ctx.fillRect(39, 24, 4, 4);
  ctx.fillRect(77, 24, 4, 4);

  // Gaping screaming maw
  ctx.fillStyle = '#1c0308';
  ctx.fillRect(28, 42, 64, 30);
  ctx.fillStyle = '#6e0b1a';
  ctx.fillRect(34, 48, 52, 20);

  // Razor-sharp jagged teeth top & bottom
  ctx.fillStyle = '#ffffff';
  for (let x = 30; x <= 84; x += 6) {
    ctx.fillRect(x, 42, 4, 9);
    ctx.fillRect(x + 1, 51, 2, 4);
    ctx.fillRect(x + 2, 63, 4, 9);
    ctx.fillRect(x + 3, 59, 2, 4);
  }

  return c;
}

export function createSprites() {
  return {
    nutria: {
      idle: [
        drawPixelGrid(NUTRIA_IDLE_1, NUTRIA_PAL),
        drawPixelGrid(NUTRIA_IDLE_2, NUTRIA_PAL),
      ],
      run: [
        drawPixelGrid(NUTRIA_RUN_1, NUTRIA_PAL),
        drawPixelGrid(NUTRIA_RUN_2, NUTRIA_PAL),
        drawPixelGrid(NUTRIA_RUN_3, NUTRIA_PAL),
        drawPixelGrid(NUTRIA_RUN_2, NUTRIA_PAL),
      ],
      sprint: [
        drawPixelGrid(NUTRIA_SPRINT_1, NUTRIA_PAL),
        drawPixelGrid(NUTRIA_SPRINT_2, NUTRIA_PAL),
      ],
      crouch: drawPixelGrid(NUTRIA_CROUCH, NUTRIA_PAL),
      hurt: drawPixelGrid(NUTRIA_HURT, NUTRIA_PAL),
      ball: buildSpinBallFrames(false),
      ballHot: buildSpinBallFrames(true),
    },
    boudin: BOUDIN_FRAMES.map((g) => drawPixelGrid(g, BOUDIN_PAL)),
    gator: [
      drawPixelGrid(GATOR_1, GATOR_PAL),
      drawPixelGrid(GATOR_2, GATOR_PAL),
    ],
    bat: [
      drawPixelGrid(BAT_1, BAT_PAL),
      drawPixelGrid(BAT_2, BAT_PAL),
    ],
    toad: {
      idle: drawPixelGrid(TOAD_IDLE, TOAD_PAL),
      bounce: drawPixelGrid(TOAD_BOUNCE, TOAD_PAL),
    },
    hand: drawPixelGrid(SKELE_HAND, HAND_PAL),
    lantern: {
      unlit: drawPixelGrid(LANTERN_UNLIT, LANTERN_PAL),
      lit: drawPixelGrid(LANTERN_LIT, LANTERN_PAL),
    },
    ghostGator: buildGhostGatorSprites(),
    smoker: buildSmokerShrine(),
    jumpscare: buildJumpscareSprite(),
  };
}
