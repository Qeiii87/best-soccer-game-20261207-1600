// Harbor Cup: the match itself — its clock, its score, its phases (title,
// kickoff, play, goal celebration, full time) and the two things a player
// does with the ball: pass it to a teammate or shoot it at the goal.
import { BALL, MATCH, PITCH, PLAYER, TEAMS } from './config.js';
import { createBall, createPlayer, kickBall, movePlayer, nearestPlayer, placeFormation, updateBall } from './physics.js';
import { chooseControlledPlayer, tryTackle, updateAiPlayer } from './ai.js';

export function createMatch(audio) {
  const players = [];
  for (const [teamKey, team] of Object.entries(TEAMS)) {
    for (let i = 0; i < 5; i++) {
      const spot = { role: '', number: 0, x: 0, y: 0 };
      players.push(createPlayer(team, spot, i));
    }
  }
  // Formation spots, mirrored for the away team.
  const spots = [
    { role: 'GK', x: 0.045, y: 0.5, number: 1 },
    { role: 'DF', x: 0.22, y: 0.28, number: 4 },
    { role: 'DF', x: 0.22, y: 0.72, number: 2 },
    { role: 'MF', x: 0.46, y: 0.5, number: 8 },
    { role: 'FW', x: 0.68, y: 0.5, number: 9 },
  ];
  for (const team of [TEAMS.home, TEAMS.away]) {
    const mine = players.filter((p) => p.team === team);
    mine.forEach((p, i) => {
      const s = spots[i];
      const fx = team.attackRight ? s.x : 1 - s.x;
      p.role = s.role;
      p.number = s.number;
      p.homeX = PITCH.x + fx * PITCH.w;
      p.homeY = PITCH.y + s.y * PITCH.h;
      p.x = p.homeX;
      p.y = p.homeY;
    });
  }

  const match = {
    phase: 'title',
    players,
    ball: createBall(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2),
    score: { home: 0, away: 0 },
    clock: 0,
    phaseTimer: 0,
    goalScorer: null,
    lastGoalTeam: null,
    controlled: null,
    crowdExcitement: 0,
    audio,
    stats: { passes: 0, shots: 0, tackles: 0 },
  };
  match.controlled = players.find((p) => p.team === TEAMS.home && p.role === 'FW');
  match.controlled.controlled = true;
  return match;
}

export function startMatch(match) {
  resetPositions(match);
  match.score.home = 0;
  match.score.away = 0;
  match.clock = 0;
  match.phase = 'kickoff';
  match.phaseTimer = MATCH.kickoffPauseSeconds;
  match.goalScorer = null;
  match.lastGoalTeam = null;
  match.stats = { passes: 0, shots: 0, tackles: 0 };
  match.audio.whistle(1);
}

export function resetPositions(match) {
  placeFormation(match.players.filter((p) => p.team === TEAMS.home), TEAMS.home);
  placeFormation(match.players.filter((p) => p.team === TEAMS.away), TEAMS.away);
  const ball = match.ball;
  ball.x = PITCH.x + PITCH.w / 2;
  ball.y = PITCH.y + PITCH.h / 2;
  ball.z = 0;
  ball.vx = 0;
  ball.vy = 0;
  ball.vz = 0;
  ball.owner = null;
  ball.trail.length = 0;
  for (const p of match.players) p.stamina = PLAYER.staminaMax;
}

function kickoffOwner(match) {
  // The team that conceded kicks off; at the start, the home forward does.
  const team = match.lastGoalTeam === TEAMS.home ? TEAMS.away : TEAMS.home;
  const forward = match.players.find((p) => p.team === team && p.role === 'FW');
  match.ball.owner = forward;
  forward.hasBall = true;
  return forward;
}

// The on-screen clock: real seconds scaled to a 90-minute match.
export function clockText(match) {
  const shown = Math.min(90, Math.floor((match.clock / MATCH.lengthSeconds) * 90));
  const minutes = Math.floor(shown);
  const seconds = Math.floor(((match.clock / MATCH.lengthSeconds) * 90 - minutes) * 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function winnerText(match) {
  if (match.score.home > match.score.away) return `${TEAMS.home.name} win the Harbor Cup!`;
  if (match.score.away > match.score.home) return `${TEAMS.away.name} win the Harbor Cup!`;
  return 'Dead level — the Harbor Cup is shared!';
}

function goalCenter(team) {
  return team.attackRight
    ? { x: PITCH.x + PITCH.w, y: PITCH.y + PITCH.h / 2 }
    : { x: PITCH.x, y: PITCH.y + PITCH.h / 2 };
}

function findPassTarget(match, from, aimX, aimY) {
  const mates = match.players.filter((p) => p.team === from.team && p !== from);
  let best = null;
  let bestScore = Infinity;
  for (const mate of mates) {
    const dx = mate.x - from.x;
    const dy = mate.y - from.y;
    const d = Math.hypot(dx, dy);
    if (d < 20) continue;
    const ax = aimX - from.x;
    const ay = aimY - from.y;
    const aimLen = Math.hypot(ax, ay) || 1;
    const align = (dx * ax + dy * ay) / (d * aimLen);
    const score = d * (1.6 - align);
    if (score < bestScore) {
      bestScore = score;
      best = mate;
    }
  }
  return best;
}

function doPass(match, from, aimX, aimY) {
  const target = findPassTarget(match, from, aimX, aimY);
  if (!target) return;
  const lead = PLAYER.passLead;
  const tx = target.x + target.vx * lead;
  const ty = target.y + target.vy * lead;
  const dist = Math.hypot(tx - from.x, ty - from.y);
  const speed = Math.min(BALL.passSpeed + dist * 0.9, 640);
  kickBall(match.ball, from.x, from.y, tx, ty, speed, 0.12);
  from.hasBall = false;
  match.ball.lastTouch = from;
  match.stats.passes++;
  match.audio.pass();
}

function doShoot(match, from, aimX, aimY) {
  const goal = goalCenter(from.team);
  const gx = goal.x;
  const spread = (aimY - (PITCH.y + PITCH.h / 2)) * 0.25;
  const gy = PITCH.y + PITCH.h / 2 + Math.max(-PITCH.goalHalf + 12, Math.min(PITCH.goalHalf - 12, spread));
  const dist = Math.hypot(gx - from.x, gy - from.y);
  const power = Math.min(1, 0.55 + dist / 900);
  const speed = BALL.maxShotSpeed * (0.75 + power * 0.45);
  kickBall(match.ball, from.x, from.y, gx, gy, speed, 0.55 + power * 0.45);
  from.hasBall = false;
  match.ball.lastTouch = from;
  match.stats.shots++;
  match.audio.kick(power);
}

function claimLooseBall(match) {
  const ball = match.ball;
  if (ball.owner || ball.z > 26) return;
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > 420) return;
  const { player, distance: d } = nearestPlayer(match.players, ball.x, ball.y);
  if (player && d < PLAYER.radius + BALL.radius + 8) {
    ball.owner = player;
    player.hasBall = true;
    ball.lastTouch = player;
  }
}

function checkGoal(match) {
  const ball = match.ball;
  if (ball.owner) return;
  const midY = PITCH.y + PITCH.h / 2;
  const inMouth = Math.abs(ball.y - midY) < PITCH.goalHalf - 4;
  if (!inMouth || ball.z > 40) return;
  if (ball.x < PITCH.x - 4) {
    awardGoal(match, TEAMS.away);
  } else if (ball.x > PITCH.x + PITCH.w + 4) {
    awardGoal(match, TEAMS.home);
  }
}

function awardGoal(match, team) {
  if (team === TEAMS.home) match.score.home++;
  else match.score.away++;
  match.lastGoalTeam = team;
  match.goalScorer = match.ball.lastTouch;
  match.phase = 'goal';
  match.phaseTimer = MATCH.goalCelebrationSeconds;
  match.crowdExcitement = 1;
  match.audio.goalCheer();
}

function switchControlIfNeeded(match) {
  const ball = match.ball;
  if (ball.owner && ball.owner.team === TEAMS.home && ball.owner.role !== 'GK') {
    if (match.controlled !== ball.owner) {
      match.controlled.controlled = false;
      match.controlled = ball.owner;
      match.controlled.controlled = true;
    }
    return;
  }
  if (!ball.owner || ball.owner.team !== TEAMS.home) {
    const next = chooseControlledPlayer(
      match.players.filter((p) => p.team === TEAMS.home),
      ball,
    );
    if (next && next !== match.controlled) {
      match.controlled.controlled = false;
      match.controlled = next;
      match.controlled.controlled = true;
    }
  }
}

export function updateMatch(match, input, dt) {
  match.crowdExcitement = Math.max(0, match.crowdExcitement - dt * 0.25);

  if (match.phase === 'title') {
    if (input.consumeStart()) startMatch(match);
    return;
  }
  if (match.phase === 'fulltime') {
    if (input.consumeRestart()) startMatch(match);
    return;
  }
  if (match.phase === 'kickoff') {
    match.phaseTimer -= dt;
    if (match.phaseTimer <= 0) {
      kickoffOwner(match);
      match.phase = 'play';
    }
    return;
  }
  if (match.phase === 'goal') {
    match.phaseTimer -= dt;
    updateBall(match.ball, dt);
    if (match.phaseTimer <= 0) {
      resetPositions(match);
      match.phase = 'kickoff';
      match.phaseTimer = MATCH.kickoffPauseSeconds;
    }
    return;
  }

  // phase === 'play'
  match.clock += dt;
  if (match.clock >= MATCH.lengthSeconds) {
    match.phase = 'fulltime';
    match.audio.whistle(3);
    return;
  }

  const me = match.controlled;
  movePlayer(me, dt, input.moveX, input.moveY, input.sprint);
  if (me.hasBall) {
    if (input.consumePass()) {
      doPass(match, me, input.mouseX, input.mouseY);
    } else if (input.consumeShoot()) {
      doShoot(match, me, input.mouseX, input.mouseY);
    }
  } else {
    input.consumePass();
    input.consumeShoot();
  }

  for (const p of match.players) {
    if (p === me) continue;
    updateAiPlayer(p, match.ball, match.players, dt);
  }
  for (const p of match.players) {
    if (p.team !== TEAMS.home && tryTackle(p, match.ball, dt)) {
      match.stats.tackles++;
      match.audio.tackle();
    }
    if (p.team === TEAMS.home && p !== me && tryTackle(p, match.ball, dt)) {
      match.stats.tackles++;
    }
  }
  updateBall(match.ball, dt);
  claimLooseBall(match);
  checkGoal(match);
  switchControlIfNeeded(match);
}
