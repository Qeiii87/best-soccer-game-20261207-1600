// Harbor Cup: the ball and the players as moving bodies. The ball has a
// height (z) so a shot can rise over a defender and dip into the net; its
// shadow stays on the grass and shrinks as the ball climbs. Players run,
// tire and recover, and the ball is trapped, dribbled and tackled here.
import { BALL, PITCH, PLAYER } from './config.js';

export function createBall(x, y) {
  return {
    x, y,
    z: 0,
    vz: 0,
    vx: 0,
    vy: 0,
    owner: null,
    lastTouch: null,
    trail: [],
  };
}

export function createPlayer(team, spot, index) {
  return {
    team,
    index,
    role: spot.role,
    number: spot.number,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    homeX: 0,
    homeY: 0,
    stamina: PLAYER.staminaMax,
    sprinting: false,
    tackleTimer: 0,
    facing: team.attackRight ? 0 : Math.PI,
    hasBall: false,
  };
}

export function placeFormation(players, team) {
  for (const p of players) {
    p.x = p.homeX;
    p.y = p.homeY;
    p.vx = 0;
    p.vy = 0;
    p.hasBall = false;
    p.facing = team.attackRight ? 0 : Math.PI;
  }
}

// A shot's rise: vertical velocity against gravity, so a hard shot climbs
// over a defender and dips back onto the grass.
export function updateBall(ball, dt) {
  if (ball.owner) {
    const o = ball.owner;
    const ahead = BALL.dribbleOffset;
    ball.x = o.x + Math.cos(o.facing) * ahead;
    ball.y = o.y + Math.sin(o.facing) * ahead;
    ball.z = 0;
    ball.vx = 0;
    ball.vy = 0;
    ball.trail.length = 0;
    return;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;
  if (ball.z > 0) {
    ball.vz -= 520 * dt;
  } else {
    ball.z = 0;
    ball.vz = 0;
  }
  const drag = Math.pow(BALL.friction, dt * 60);
  ball.vx *= drag;
  ball.vy *= drag;
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed < BALL.stopSpeed && ball.z === 0) {
    ball.vx = 0;
    ball.vy = 0;
  }
  ball.trail.push({ x: ball.x, y: ball.y });
  if (ball.trail.length > 7) ball.trail.shift();
  bounceBallOffWalls(ball);
}

function bounceBallOffWalls(ball) {
  const top = PITCH.y + BALL.radius;
  const bottom = PITCH.y + PITCH.h - BALL.radius;
  const left = PITCH.x + BALL.radius;
  const right = PITCH.x + PITCH.w - BALL.radius;
  const inMouth = Math.abs(ball.y - (PITCH.y + PITCH.h / 2)) < PITCH.goalHalf;
  if (ball.y < top) {
    ball.y = top;
    ball.vy = Math.abs(ball.vy) * 0.55;
  }
  if (ball.y > bottom) {
    ball.y = bottom;
    ball.vy = -Math.abs(ball.vy) * 0.55;
  }
  // The goal mouths are open; everywhere else the ball rebounds off the ends.
  if (ball.x < left && !inMouth) {
    ball.x = left;
    ball.vx = Math.abs(ball.vx) * 0.55;
  }
  if (ball.x > right && !inMouth) {
    ball.x = right;
    ball.vx = -Math.abs(ball.vx) * 0.55;
  }
}

export function kickBall(ball, fromX, fromY, toX, toY, speed, lift) {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const dist = Math.hypot(dx, dy) || 1;
  ball.owner = null;
  ball.vx = (dx / dist) * speed;
  ball.vy = (dy / dist) * speed;
  ball.vz = lift * 260;
  ball.trail.length = 0;
}

export function movePlayer(player, dt, wantX, wantY, sprint) {
  const speed = sprint && player.stamina > 1
    ? PLAYER.sprintSpeed
    : PLAYER.walkSpeed;
  player.sprinting = sprint && player.stamina > 1 && (wantX !== 0 || wantY !== 0);
  if (player.sprinting) {
    player.stamina = Math.max(0, player.stamina - PLAYER.sprintDrain * dt);
  } else {
    player.stamina = Math.min(PLAYER.staminaMax, player.stamina + PLAYER.staminaRegen * dt);
  }
  player.vx += wantX * PLAYER.accel * dt;
  player.vy += wantY * PLAYER.accel * dt;
  const damp = Math.pow(PLAYER.drag, dt * 60);
  player.vx *= damp;
  player.vy *= damp;
  const v = Math.hypot(player.vx, player.vy);
  if (v > speed) {
    player.vx = (player.vx / v) * speed;
    player.vy = (player.vy / v) * speed;
  }
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  if (wantX !== 0 || wantY !== 0) {
    player.facing = Math.atan2(wantY, wantX);
  }
  clampPlayerToPitch(player);
}

function clampPlayerToPitch(player) {
  const margin = PLAYER.radius + 2;
  const left = PITCH.x - PITCH.goalDepth - margin;
  const right = PITCH.x + PITCH.w + PITCH.goalDepth + margin;
  const top = PITCH.y - margin;
  const bottom = PITCH.y + PITCH.h + margin;
  player.x = Math.min(right, Math.max(left, player.x));
  player.y = Math.min(bottom, Math.max(top, player.y));
}

export function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function nearestPlayer(players, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const p of players) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return { player: best, distance: bestD };
}
