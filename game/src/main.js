// Harbor Cup: the entry point. Wires the canvas, the input, the audio and
// the match together, runs the frame loop, and exposes a small debug hook
// (`window.__soccer`) the play-test driver uses to check the game state.
import { CANVAS } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createMatch, updateMatch } from './match.js';
import { render } from './render.js';
import { applyShotPreset } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS.width;
canvas.height = CANVAS.height;
const ctx = canvas.getContext('2d');

const audio = createAudio();
const input = createInput(canvas);
const match = createMatch(audio);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyShotPreset(match, shot, Number(params.get('seed') || 7));
}

// M toggles sound; a click on the title screen kicks off too.
window.addEventListener('keydown', (event) => {
  if (event.code === 'KeyM') audio.toggle();
});
canvas.addEventListener('pointerdown', () => {
  if (match.phase === 'title') input.startPressed = true;
});

let last = performance.now();
let time = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  time += dt;
  updateMatch(match, input, dt);
  render(ctx, match, time);
  requestAnimationFrame(frame);
}

// A hook for the automated play-test: phase, score, clock and ball state.
window.__soccer = {
  match,
  phase() { return match.phase; },
  score() { return { ...match.score }; },
  clock() { return match.clock; },
  ball() { return { x: match.ball.x, y: match.ball.y, owner: match.ball.owner ? match.ball.owner.number : null }; },
};

requestAnimationFrame(frame);
