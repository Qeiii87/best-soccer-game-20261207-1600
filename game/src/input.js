// Harbor Cup: keyboard and mouse input. The controlled striker moves with
// WASD or the arrow keys, Shift sprints, Space passes, X or K shoots, and
// the mouse does the same work: click to pass toward the pointer, right
// click (or C) to shoot toward it. Enter starts, R restarts after full time.
export function createInput(canvas) {
  const keys = new Set();
  const state = {
    moveX: 0,
    moveY: 0,
    sprint: false,
    passPressed: false,
    shootPressed: false,
    mouseX: 0,
    mouseY: 0,
    mousePass: false,
    mouseShoot: false,
    startPressed: false,
    restartPressed: false,
  };

  const KEYMAP = {
    KeyW: 'up', ArrowUp: 'up',
    KeyS: 'down', ArrowDown: 'down',
    KeyA: 'left', ArrowLeft: 'left',
    KeyD: 'right', ArrowRight: 'right',
  };

  function recomputeMove() {
    let x = 0;
    let y = 0;
    if (keys.has('left')) x -= 1;
    if (keys.has('right')) x += 1;
    if (keys.has('up')) y -= 1;
    if (keys.has('down')) y += 1;
    const len = Math.hypot(x, y);
    state.moveX = len > 0 ? x / len : 0;
    state.moveY = len > 0 ? y / len : 0;
    state.sprint = keys.has('ShiftLeft') || keys.has('ShiftRight');
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const dir = KEYMAP[event.code];
    if (dir) {
      keys.add(dir);
      recomputeMove();
      event.preventDefault();
      return;
    }
    if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') {
      keys.add(event.code);
      recomputeMove();
      return;
    }
    if (event.code === 'Space') {
      state.passPressed = true;
      event.preventDefault();
    }
    if (event.code === 'KeyX' || event.code === 'KeyK' || event.code === 'KeyC') {
      state.shootPressed = true;
    }
    if (event.code === 'Enter') state.startPressed = true;
    if (event.code === 'KeyR') state.restartPressed = true;
  });

  window.addEventListener('keyup', (event) => {
    const dir = KEYMAP[event.code];
    if (dir) {
      keys.delete(dir);
      recomputeMove();
    }
    if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') {
      keys.delete(event.code);
      recomputeMove();
    }
  });

  function pointerPosition(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    state.mouseX = (event.clientX - rect.left) * scaleX;
    state.mouseY = (event.clientY - rect.top) * scaleY;
  }

  canvas.addEventListener('pointermove', pointerPosition);
  canvas.addEventListener('pointerdown', (event) => {
    pointerPosition(event);
    if (event.button === 0) state.mousePass = true;
    if (event.button === 2) state.mouseShoot = true;
    event.preventDefault();
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  window.addEventListener('blur', () => {
    keys.clear();
    recomputeMove();
  });

  // One-shot flags are consumed by the match loop each frame.
  state.consumePass = function consumePass() {
    const pressed = state.passPressed || state.mousePass;
    state.passPressed = false;
    state.mousePass = false;
    return pressed;
  };
  state.consumeShoot = function consumeShoot() {
    const pressed = state.shootPressed || state.mouseShoot;
    state.shootPressed = false;
    state.mouseShoot = false;
    return pressed;
  };
  state.consumeStart = function consumeStart() {
    const pressed = state.startPressed;
    state.startPressed = false;
    return pressed;
  };
  state.consumeRestart = function consumeRestart() {
    const pressed = state.restartPressed;
    state.restartPressed = false;
    return pressed;
  };

  return state;
}
