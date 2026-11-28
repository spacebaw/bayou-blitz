// Terrain heightmap, slope math, platforms, water zones, and loop-de-loop helpers

export function isInPit(level, x) {
  for (let i = 0; i < level.pits.length; i++) {
    const p = level.pits[i];
    if (x > p.x1 && x < p.x2) return true;
  }
  return false;
}

export function getGroundY(level, x) {
  if (isInPit(level, x)) return null;
  const pts = level.terrain;
  if (x <= pts[0].x) return pts[0].y;
  const last = pts[pts.length - 1];
  if (x >= last.x) return last.y;

  // Binary search segment
  let lo = 0;
  let hi = pts.length - 2;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (x < pts[mid].x) {
      hi = mid - 1;
    } else if (x > pts[mid + 1].x) {
      lo = mid + 1;
    } else {
      lo = mid;
      break;
    }
  }

  const a = pts[lo];
  const b = pts[lo + 1];
  const span = b.x - a.x;
  if (span <= 0.0001) return a.y;
  const t = Math.max(0, Math.min(1, (x - a.x) / span));

  if (a.curve === 'linear') {
    return a.y + (b.y - a.y) * t;
  }
  // Smooth cosine interpolation for juicy Sonic-style hills and mud bowls
  const mu = (1 - Math.cos(t * Math.PI)) * 0.5;
  return a.y + (b.y - a.y) * mu;
}

export function getGroundAngle(level, x) {
  const eps = 3;
  const y1 = getGroundY(level, x - eps);
  const y2 = getGroundY(level, x + eps);
  if (y1 === null || y2 === null) return 0;
  return Math.atan2(y2 - y1, eps * 2);
}

export function getWaterY(level, x) {
  for (let i = 0; i < level.waterZones.length; i++) {
    const w = level.waterZones[i];
    if (x >= w.x1 && x <= w.x2) return w.y;
  }
  return null;
}

// Find highest valid one-way platform the player's feet just crossed
export function findLandingPlatform(level, x, prevFeetY, currFeetY) {
  let best = null;
  for (let i = 0; i < level.platforms.length; i++) {
    const p = level.platforms[i];
    if (p.collapsed) continue;
    if (x < p.x - 6 || x > p.x + p.w + 6) continue;
    const py = p.y;
    if (prevFeetY <= py + 6 && currFeetY >= py - 2) {
      if (!best || py < best.y) {
        best = p;
      }
    }
  }
  return best;
}

export function getPlatformUnder(level, x, feetY) {
  for (let i = 0; i < level.platforms.length; i++) {
    const p = level.platforms[i];
    if (p.collapsed) continue;
    if (x >= p.x - 6 && x <= p.x + p.w + 6) {
      if (Math.abs(feetY - p.y) <= 6) {
        return p;
      }
    }
  }
  return null;
}
