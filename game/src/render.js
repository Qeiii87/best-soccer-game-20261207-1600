// Harbor Cup: everything the eye sees, drawn on one canvas. A striped
// pitch with its marked areas, two netted goals, readable kits with
// numbers, a ball that reads at speed (trail, shadow, height), a broadcast
// scoreboard with the clock, a crowd that jumps when a goal goes in, and
// the title, goal and full-time screens.
import { BALL, CANVAS, CROWD, PITCH, PLAYER, TEAMS } from './config.js';
import { clockText, winnerText } from './match.js';

const STRIPES = 14;

function drawStands(ctx, match, time) {
  const rows = CROWD.rowsTop;
  const cols = CROWD.cols;
  const topY = 96;
  const bottomY = 690;
  const rowH = 18;
  const colW = (CANVAS.width - 40) / cols;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const seed = (r * 977 + c * 131) % CROWD.palette.length;
      const color = CROWD.palette[seed];
      const jump = match.crowdExcitement > 0.05
        ? Math.abs(Math.sin(time * 9 + c * 0.7 + r)) * 7 * match.crowdExcitement
        : 0;
      const wave = Math.sin(time * 1.4 + c * 0.12) * 1.2;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(20 + c * colW + colW / 2, topY + r * rowH + wave - jump, 4.4, 0, Math.PI * 2);
      ctx.arc(20 + c * colW + colW / 2, bottomY + r * rowH + wave - jump, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, 88, CANVAS.width, 4);
  ctx.fillRect(0, 682, CANVAS.width, 4);
}

function drawPitch(ctx) {
  // Mowing stripes.
  for (let i = 0; i < STRIPES; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2f9e4f' : '#2a8f47';
    const x = PITCH.x + (i * PITCH.w) / STRIPES;
    ctx.fillRect(x, PITCH.y, PITCH.w / STRIPES + 1, PITCH.h);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  // Halfway line and centre circle.
  ctx.beginPath();
  ctx.moveTo(PITCH.x + PITCH.w / 2, PITCH.y);
  ctx.lineTo(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2, PITCH.centerRadius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath();
  ctx.arc(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2, 4, 0, Math.PI * 2);
  ctx.fill();
  // Penalty boxes, six-yard boxes and arcs, both ends.
  for (const side of [0, 1]) {
    const left = side === 0;
    const x0 = left ? PITCH.x : PITCH.x + PITCH.w;
    const dir = left ? 1 : -1;
    ctx.strokeRect(
      left ? x0 : x0 - PITCH.boxDepth,
      PITCH.y + PITCH.h / 2 - PITCH.boxHalf,
      PITCH.boxDepth,
      PITCH.boxHalf * 2,
    );
    ctx.strokeRect(
      left ? x0 : x0 - PITCH.sixYardDepth,
      PITCH.y + PITCH.h / 2 - PITCH.sixYardHalf,
      PITCH.sixYardDepth,
      PITCH.sixYardHalf * 2,
    );
    ctx.beginPath();
    ctx.arc(
      left ? x0 + PITCH.boxDepth : x0 - PITCH.boxDepth,
      PITCH.y + PITCH.h / 2,
      64,
      left ? -Math.PI / 3 : Math.PI - Math.PI / 3,
      left ? Math.PI / 3 : Math.PI + Math.PI / 3,
    );
    ctx.stroke();
    // Penalty spot.
    ctx.beginPath();
    ctx.arc(left ? x0 + 82 : x0 - 82, PITCH.y + PITCH.h / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    // Corner arcs.
    for (const cy of [PITCH.y, PITCH.y + PITCH.h]) {
      ctx.beginPath();
      ctx.arc(x0, cy, PITCH.cornerRadius, left ? 0 : Math.PI / 2, left ? Math.PI / 2 : Math.PI);
      ctx.stroke();
    }
  }
}

function drawGoal(ctx, left) {
  const x0 = left ? PITCH.x - PITCH.goalDepth : PITCH.x + PITCH.w;
  const y0 = PITCH.y + PITCH.h / 2 - PITCH.goalHalf;
  const w = PITCH.goalDepth;
  const h = PITCH.goalHalf * 2;
  // Net.
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fillRect(left ? x0 : x0, y0, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    const gx = x0 + (i * w) / 6;
    ctx.beginPath();
    ctx.moveTo(gx, y0);
    ctx.lineTo(gx, y0 + h);
    ctx.stroke();
  }
  for (let i = 1; i < 8; i++) {
    const gy = y0 + (i * h) / 8;
    ctx.beginPath();
    ctx.moveTo(x0, gy);
    ctx.lineTo(x0 + w, gy);
    ctx.stroke();
  }
  // Posts and crossbar.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(left ? PITCH.x : PITCH.x + PITCH.w, y0);
  ctx.lineTo(left ? PITCH.x : PITCH.x + PITCH.w, y0 + h);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x0, y0 + h);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(left ? PITCH.x : PITCH.x + PITCH.w, y0);
  ctx.moveTo(x0, y0 + h);
  ctx.lineTo(left ? PITCH.x : PITCH.x + PITCH.w, y0 + h);
  ctx.stroke();
}

function drawPlayer(ctx, player, time) {
  const team = player.team;
  const bob = player.sprinting ? Math.sin(time * 18 + player.number) * 1.5 : 0;
  // Controlled-player ring.
  if (player.controlled) {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(player.x, player.y + bob, PLAYER.radius + 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(player.x, player.y - PLAYER.radius - 16 + bob);
    ctx.lineTo(player.x - 7, player.y - PLAYER.radius - 26 + bob);
    ctx.lineTo(player.x + 7, player.y - PLAYER.radius - 26 + bob);
    ctx.closePath();
    ctx.fill();
  }
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(player.x + 2, player.y + PLAYER.radius - 2, PLAYER.radius * 0.9, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Shirt.
  ctx.fillStyle = team.shirt;
  ctx.strokeStyle = team.trim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(player.x, player.y + bob, PLAYER.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Facing tick.
  ctx.strokeStyle = team.trim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(player.x, player.y + bob);
  ctx.lineTo(
    player.x + Math.cos(player.facing) * (PLAYER.radius + 4),
    player.y + bob + Math.sin(player.facing) * (PLAYER.radius + 4),
  );
  ctx.stroke();
  // Number.
  ctx.fillStyle = team.shorts === '#ffffff' ? '#222222' : '#ffffff';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(player.number), player.x, player.y + bob + 0.5);
  // Stamina bar under the controlled player.
  if (player.controlled) {
    const w = 44;
    const x = player.x - w / 2;
    const y = player.y + PLAYER.radius + 8;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(x - 1, y - 1, w + 2, 7);
    ctx.fillStyle = player.stamina > 35 ? '#7ee081' : '#ffb703';
    ctx.fillRect(x, y, w * (player.stamina / 100), 5);
  }
}

function drawBall(ctx, ball) {
  // Motion trail.
  for (let i = 0; i < ball.trail.length; i++) {
    const t = ball.trail[i];
    const alpha = (i / ball.trail.length) * 0.25;
    ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(t.x, t.y - ball.z, BALL.radius * (0.5 + (i / ball.trail.length) * 0.4), 0, Math.PI * 2);
    ctx.fill();
  }
  // Shadow shrinks as the ball rises.
  const shadowScale = Math.max(0.45, 1 - ball.z / 90);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 4, BALL.radius * shadowScale, 3.5 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ball.
  const by = ball.y - ball.z;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#1c1c1c';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(ball.x, by, BALL.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(ball.x, by, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ball.x - 5, by - 4, 1.8, 0, Math.PI * 2);
  ctx.arc(ball.x + 5, by - 4, 1.8, 0, Math.PI * 2);
  ctx.arc(ball.x - 5, by + 5, 1.8, 0, Math.PI * 2);
  ctx.arc(ball.x + 5, by + 5, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawScoreboard(ctx, match) {
  const w = 520;
  const h = 64;
  const x = (CANVAS.width - w) / 2;
  const y = 14;
  ctx.fillStyle = 'rgba(10,14,24,0.92)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('HARBOR CUP  •  FINAL', CANVAS.width / 2, y + 13);
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = TEAMS.home.shirt;
  ctx.fillText(TEAMS.home.short, x + 78, y + 40);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${match.score.home}  –  ${match.score.away}`, CANVAS.width / 2, y + 40);
  ctx.fillStyle = TEAMS.away.shirt;
  ctx.fillText(TEAMS.away.short, x + w - 118, y + 40);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px system-ui, monospace';
  ctx.fillText(clockText(match), x + w - 46, y + 40);
  ctx.fillStyle = '#9fb3c8';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('WASD move  •  Shift sprint  •  Space pass  •  X shoot  •  Click pass / right-click shoot', 24, CANVAS.height - 12);
  ctx.textAlign = 'right';
  ctx.fillText('M mute  •  R restart', CANVAS.width - 24, CANVAS.height - 12);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function banner(ctx, title, sub) {
  const w = 560;
  const h = 150;
  const x = (CANVAS.width - w) / 2;
  const y = (CANVAS.height - h) / 2 - 40;
  ctx.fillStyle = 'rgba(8,12,22,0.88)';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 16);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText(title, CANVAS.width / 2, y + 58);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(sub, CANVAS.width / 2, y + 112);
}

export function render(ctx, match, time) {
  ctx.fillStyle = '#10151f';
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  drawStands(ctx, match, time);
  drawPitch(ctx);
  drawGoal(ctx, true);
  drawGoal(ctx, false);
  // Players sorted so lower ones draw over higher ones.
  const sorted = [...match.players].sort((a, b) => a.y - b.y);
  for (const p of sorted) drawPlayer(ctx, p, time);
  drawBall(ctx, match.ball);
  drawScoreboard(ctx, match);

  if (match.phase === 'title') {
    ctx.fillStyle = 'rgba(8,12,22,0.55)';
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
    banner(ctx, 'HARBOR CUP', 'Coral Strikers  vs  Tide Rovers');
    ctx.fillStyle = '#ffffff';
    ctx.font = '22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Press ENTER or click to kick off — first to the final whistle wins', CANVAS.width / 2, CANVAS.height / 2 + 90);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillStyle = '#9fb3c8';
    ctx.fillText('You are Coral #9. Pass with Space, shoot with X, sprint with Shift.', CANVAS.width / 2, CANVAS.height / 2 + 122);
  } else if (match.phase === 'goal') {
    const team = match.lastGoalTeam;
    banner(ctx, 'GOAL!', `${team.name} score — ${match.score.home} : ${match.score.away}`);
  } else if (match.phase === 'fulltime') {
    ctx.fillStyle = 'rgba(8,12,22,0.6)';
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
    banner(ctx, 'FULL TIME', winnerText(match));
    ctx.fillStyle = '#ffffff';
    ctx.font = '22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `${TEAMS.home.name} ${match.score.home} — ${match.score.away} ${TEAMS.away.name}   •   Passes ${match.stats.passes}  Shots ${match.stats.shots}  Tackles ${match.stats.tackles}`,
      CANVAS.width / 2,
      CANVAS.height / 2 + 90,
    );
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillStyle = '#9fb3c8';
    ctx.fillText('Press R to play again', CANVAS.width / 2, CANVAS.height / 2 + 122);
  } else if (match.phase === 'kickoff') {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KICK OFF', CANVAS.width / 2, PITCH.y + PITCH.h / 2 - 120);
  }
}
