// Keyboard and mouse input for Ember Clash. The keyboard is the fight:
// two players share one keyboard, so each side keeps its own held keys and
// its own just-pressed edges. Buffered presses survive a few frames so an
// input that lands during recovery still comes out when the fighter recovers.

import { KEYS } from './config.js';

const BUFFER_FRAMES = 8;

function emptySide() {
  return {
    held: new Set(),
    pressed: new Set(),
    buffer: [],
  };
}

export class Input {
  constructor() {
    this.p1 = emptySide();
    this.p2 = emptySide();
    this.mouse = { x: 0, y: 0, clicked: false };
    this.anyKeyPressed = false;
    this.codeToSide = new Map();
    for (const [code] of Object.entries(KEYS.p1)) this.codeToSide.set(KEYS.p1[code], 'p1');
    for (const [code] of Object.entries(KEYS.p2)) this.codeToSide.set(KEYS.p2[code], 'p2');
    this.onKeyDown = (event) => this.handleKey(event, true);
    this.onKeyUp = (event) => this.handleKey(event, false);
    this.onMouseMove = (event) => {
      const rect = event.target.getBoundingClientRect();
      this.mouse.x = event.clientX - rect.left;
      this.mouse.y = event.clientY - rect.top;
    };
    this.onMouseDown = (event) => {
      this.onMouseMove(event);
      this.mouse.clicked = true;
    };
  }

  attach(canvas) {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    canvas.addEventListener('mousemove', this.onMouseMove);
    canvas.addEventListener('mousedown', this.onMouseDown);
  }

  detach(canvas) {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    canvas.removeEventListener('mousemove', this.onMouseMove);
    canvas.removeEventListener('mousedown', this.onMouseDown);
  }

  handleKey(event, down) {
    const side = this.codeToSide.get(event.code);
    if (!side) return;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    const state = this[side];
    const action = Object.keys(KEYS[side]).find((key) => KEYS[side][key] === event.code);
    if (down) {
      if (!state.held.has(action)) {
        state.pressed.add(action);
        state.buffer.push({ action, frames: BUFFER_FRAMES });
        this.anyKeyPressed = true;
      }
      state.held.add(action);
    } else {
      state.held.delete(action);
    }
  }

  // Scripted input for the attract demo and the screenshot scenes: pretend
  // a key was pressed this frame without a real keyboard.
  press(side, action) {
    const state = this[side];
    state.pressed.add(action);
    state.held.add(action);
    state.buffer.push({ action, frames: BUFFER_FRAMES });
  }

  release(side, action) {
    this[side].held.delete(action);
  }

  held(side, action) {
    return this[side].held.has(action);
  }

  // A buffered action is still live if it was pressed recently; fighters
  // consume it when they act on it.
  consumeBuffered(side, action) {
    const state = this[side];
    const index = state.buffer.findIndex((entry) => entry.action === action);
    if (index === -1) return false;
    state.buffer.splice(index, 1);
    state.pressed.delete(action);
    return true;
  }

  pressedNow(side, action) {
    return this[side].pressed.has(action);
  }

  // End of frame: pressed edges clear, buffers age, mouse clicks clear.
  endFrame() {
    for (const side of [this.p1, this.p2]) {
      side.pressed.clear();
      for (const entry of side.buffer) entry.frames -= 1;
      side.buffer = side.buffer.filter((entry) => entry.frames > 0);
    }
    this.mouse.clicked = false;
    this.anyKeyPressed = false;
  }

  consumeClick() {
    const clicked = this.mouse.clicked;
    this.mouse.clicked = false;
    return clicked;
  }
}
