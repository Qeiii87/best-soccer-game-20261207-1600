// Harbor Cup: the other nine players' brains. Teammates hold their shape,
// drift into space and call for the ball; opponents press the carrier,
// mark the nearest threat and cut the passing lane; goalkeepers hold the
// line and dive at a shot. Nobody chases blindly: each player weighs its
// home spot, the ball and the goal it defends.
import { PITCH, PLAYER } from './config.js';
import { distance, movePlayer, nearestPlayer } from './physics.js';

function steerToward(player, tx, ty, dt, sprint) {
  const dx = tx - player.x;
  const dy = ty - player.y;
  const d = Math.hypot(dx, dy);
  if (d < 4) {
    movePlayer(player, dt, 0, 0, false);
    return;
  }
  movePlayer(player, dt, dx / d, dy / d, sprint);
}

function goalCenter(team) {
  return team.attackRight
    ? { x: PITCH.x + PITCH.w, y: PITCH.y + PITCH.h / 2 }
    : { x: PITCH.x, y: PITCH.y + PITCH.h / 2 };
}

function ownGoalCenter(team) {
  return team.attackRight
    ? { x: PITCH.x, y: PITCH.y + PITCH.h / 2 }
    : { x: PITCH.x + PITCH.w, y: PITCH.y + PITCH.h / 2 };
}

// The goalkeeper shuffles along the goal line tracking the ball, and dives
// (a burst of speed) at a ball travelling toward the goal.
export function updateGoalkeeper(player, ball, dt) {
  const goal = ownGoalCenter(player.team);
  const lineX = goal.x + (player.team.attackRight ? -14 : 14);
  const targetY = PITCH.y + PITCH.h / 2 + (ball.y - (PITCH.y + PITCH.h / 2)) * 0.32;
  const ballComing = ball.owner === null
    && Math.hypot(ball.vx, ball.vy) > 260
    && ((player.team.attackRight && ball.vx < 0) || (!player.team.attackRight && ball.vx > 0));
  if (ballComing && Math.abs(ball.x - goal.x) < 420) {
    steerToward(player, ball.x, ball.y, dt, true);
  } else {
    steerToward(player, lineX, targetY, dt, false);
  }
}

// A defender presses the ball carrier when close, otherwise marks space
// between the ball and its own goal.
export function updateDefender(player, ball, opponents, dt) {
  const carrier = ball.owner;
  const myGoal = ownGoalCenter(player.team);
  if (carrier && carrier.team !== player.team) {
    const d = distance(player, carrier);
    if (d < 260) {
      steerToward(player, carrier.x, carrier.y, dt, d > 120);
      return;
    }
  }
  if (!carrier || carrier.team === player.team) {
    // Ball is loose or ours: push up to the midpoint between home and ball.
    steerToward(player, (player.homeX + ball.x) / 2, (player.homeY + ball.y) / 2, dt, false);
    return;
  }
  const gx = myGoal.x + (ball.x - myGoal.x) * 0.35;
  const gy = myGoal.y + (ball.y - myGoal.y) * 0.35;
  steerToward(player, gx, gy, dt, false);
}

// A midfielder supports the attack: ahead of the ball when we have it,
// goal-side when we do not.
export function updateMidfielder(player, ball, dt) {
  const carrier = ball.owner;
  const attacking = carrier && carrier.team === player.team;
  const dir = player.team.attackRight ? 1 : -1;
  if (attacking) {
    const aheadX = ball.x + dir * 150;
    const aheadY = ball.y + (player.homeY - ball.y) * 0.4;
    steerToward(player, aheadX, aheadY, dt, false);
  } else {
    steerToward(player, (player.homeX + ball.x) / 2, (player.homeY + ball.y) / 2, dt, false);
  }
}

// A forward makes runs: into the channel ahead of the carrier, or back to
// its spot when the other team has the ball.
export function updateForward(player, ball, dt) {
  const carrier = ball.owner;
  const dir = player.team.attackRight ? 1 : -1;
  if (carrier && carrier.team === player.team && carrier !== player) {
    const laneY = player.homeY < PITCH.y + PITCH.h / 2 ? PITCH.y + 150 : PITCH.y + PITCH.h - 150;
    steerToward(player, carrier.x + dir * 190, laneY, dt, false);
  } else if (carrier === player) {
    steerToward(player, goalCenter(player.team).x, goalCenter(player.team).y, dt, true);
  } else {
    steerToward(player, player.homeX, player.homeY, dt, false);
  }
}

export function updateAiPlayer(player, ball, allPlayers, dt) {
  if (player.controlled) return;
  if (player.role === 'GK') {
    updateGoalkeeper(player, ball, dt);
  } else if (player.role === 'DF') {
    updateDefender(player, ball, allPlayers, dt);
  } else if (player.role === 'MF') {
    updateMidfielder(player, ball, dt);
  } else {
    updateForward(player, ball, dt);
  }
}

// The player the human controls switches to the teammate nearest the ball
// whenever the other team takes it, so the human is always in the play.
export function chooseControlledPlayer(teamPlayers, ball) {
  const outfield = teamPlayers.filter((p) => p.role !== 'GK');
  if (ball.owner && ball.owner.team === teamPlayers[0].team) {
    return ball.owner.role === 'GK' ? outfield[0] : ball.owner;
  }
  const { player } = nearestPlayer(outfield, ball.x, ball.y);
  return player;
}

// A tackle: an opponent close to the carrier, off cooldown, wins the ball
// and the carrier stumbles for a beat.
export function tryTackle(defender, ball, dt) {
  defender.tackleTimer = Math.max(0, defender.tackleTimer - dt);
  const carrier = ball.owner;
  if (!carrier || carrier.team === defender.team) return false;
  if (defender.tackleTimer > 0) return false;
  if (distance(defender, carrier) > PLAYER.tackleRange + 6) return false;
  defender.tackleTimer = PLAYER.tackleCooldown;
  ball.owner = defender;
  defender.hasBall = true;
  carrier.hasBall = false;
  return true;
}
