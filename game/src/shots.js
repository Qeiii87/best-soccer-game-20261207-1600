// Harbor Cup: deterministic screenshot presets. `?shot=start` shows the
// title over the kickoff line-up, `?shot=play` a live mid-match moment,
// `?shot=goal` the goal celebration with the crowd jumping, and `?shot=end`
// the full-time screen. Each preset sets the match state directly from a
// seeded layout, so the same URL always renders the same frame.
import { PITCH, TEAMS } from './config.js';
import { makeRng } from './rng.js';

function spreadPlayers(match, rng) {
  const spots = [
    [0.16, 0.30], [0.30, 0.62], [0.38, 0.22], [0.44, 0.55], [0.58, 0.42],
    [0.72, 0.30], [0.66, 0.68], [0.80, 0.50], [0.86, 0.24], [0.90, 0.72],
  ];
  match.players.forEach((p, i) => {
    const s = spots[i % spots.length];
    p.x = PITCH.x + s[0] * PITCH.w + (rng() - 0.5) * 40;
    p.y = PITCH.y + s[1] * PITCH.h + (rng() - 0.5) * 40;
    p.facing = p.team.attackRight ? 0 : Math.PI;
  });
}

export function applyShotPreset(match, name, seed) {
  const rng = makeRng(seed || 7);
  if (name === 'start') {
    match.phase = 'title';
    match.score.home = 0;
    match.score.away = 0;
    match.clock = 0;
    match.ball.x = PITCH.x + PITCH.w / 2;
    match.ball.y = PITCH.y + PITCH.h / 2;
    match.ball.z = 0;
    match.ball.owner = null;
    spreadPlayers(match, rng);
    const forward = match.players.find((p) => p.team === TEAMS.home && p.role === 'FW');
    forward.x = PITCH.x + PITCH.w / 2 - 26;
    forward.y = PITCH.y + PITCH.h / 2 + 12;
    return true;
  }
  if (name === 'play') {
    match.phase = 'play';
    match.score.home = 1;
    match.score.away = 0;
    match.clock = 62;
    spreadPlayers(match, rng);
    const striker = match.players.find((p) => p.team === TEAMS.home && p.role === 'FW');
    striker.x = PITCH.x + PITCH.w * 0.74;
    striker.y = PITCH.y + PITCH.h * 0.44;
    striker.facing = -0.4;
    // Keep the nearest opponents off the striker for the first seconds, so
    // the frame still shows the striker on the ball when the shot is taken.
    for (const p of match.players) {
      if (p.team === TEAMS.home) continue;
      const dx = p.x - striker.x;
      const dy = p.y - striker.y;
      const d = Math.hypot(dx, dy);
      if (d < 340) {
        const push = 340 / Math.max(1, d);
        p.x = striker.x + dx * push;
        p.y = striker.y + dy * push;
      }
    }
    match.ball.owner = striker;
    striker.hasBall = true;
    match.ball.x = striker.x + 16;
    match.ball.y = striker.y - 6;
    const keeper = match.players.find((p) => p.team === TEAMS.away && p.role === 'GK');
    keeper.x = PITCH.x + PITCH.w - 20;
    keeper.y = PITCH.y + PITCH.h * 0.42;
    return true;
  }
  if (name === 'goal') {
    match.phase = 'goal';
    match.phaseTimer = 2.4;
    match.score.home = 2;
    match.score.away = 1;
    match.clock = 104;
    match.lastGoalTeam = TEAMS.home;
    match.crowdExcitement = 1;
    spreadPlayers(match, rng);
    match.ball.owner = null;
    match.ball.x = PITCH.x + PITCH.w + 12;
    match.ball.y = PITCH.y + PITCH.h / 2 - 8;
    match.ball.z = 0;
    match.ball.vx = 0;
    match.ball.vy = 0;
    const scorer = match.players.find((p) => p.team === TEAMS.home && p.role === 'FW');
    scorer.x = PITCH.x + PITCH.w * 0.82;
    scorer.y = PITCH.y + PITCH.h * 0.38;
    scorer.facing = 0;
    match.goalScorer = scorer;
    return true;
  }
  if (name === 'end') {
    match.phase = 'fulltime';
    match.score.home = 3;
    match.score.away = 2;
    match.clock = 150;
    match.stats = { passes: 41, shots: 9, tackles: 12 };
    spreadPlayers(match, rng);
    match.ball.owner = null;
    match.ball.x = PITCH.x + PITCH.w / 2;
    match.ball.y = PITCH.y + PITCH.h / 2;
    return true;
  }
  return false;
}
