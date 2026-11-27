// Gobble Dash — keyboard and mouse input. Arrow keys / WASD switch lanes, Space or
// ArrowUp jumps, Shift or click dashes, Enter starts or restarts, M mutes.
export const ACTION = { UP: 'up', DOWN: 'down', JUMP: 'jump', DASH: 'dash', START: 'start', MUTE: 'mute' };

const KEYS = {
  ArrowUp: ACTION.UP,
  KeyW: ACTION.UP,
  ArrowDown: ACTION.DOWN,
  KeyS: ACTION.DOWN,
  Space: ACTION.JUMP,
  ArrowLeft: ACTION.DASH,
  ShiftLeft: ACTION.DASH,
  ShiftRight: ACTION.DASH,
  Enter: ACTION.START,
  KeyM: ACTION.MUTE,
};

export function makeInput(canvas) {
  const pressed = new Set();
  const queue = [];
  let onAction = () => {};

  function push(action) {
    queue.push(action);
    onAction(action);
  }

  function keyDown(event) {
    const action = KEYS[event.code];
    if (!action) return;
    event.preventDefault();
    if (event.repeat) return;
    pressed.add(action);
    push(action);
  }

  function keyUp(event) {
    const action = KEYS[event.code];
    if (action) pressed.delete(action);
  }

  function pointerDown(event) {
    event.preventDefault();
    canvas.focus();
    push(ACTION.DASH);
  }

  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  canvas.addEventListener('pointerdown', pointerDown);

  return {
    set onAction(handler) { onAction = handler; },
    take() { return queue.splice(0, queue.length); },
    get held() { return pressed; },
  };
}
