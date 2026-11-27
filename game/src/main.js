// Gobble Dash — boots the canvas, runs the loop, and switches between the title,
// the run, the pause and the end screens. With ?shot=<name>&seed=<n> in the URL it
// stages that screenshot scene instead of starting the game.
import { VIEW, STEP } from './config.js';
import { makeWorld, EVENT_OVER, EVENT_ESCAPED, EVENT_STAGE } from './world.js';
import { drawGame, SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER, SCREEN_WIN, SCREEN_PAUSE } from './render.js';
import { makeInput, ACTION } from './input.js';
import { makeAudio } from './audio.js';
import { stageShot, shotWorld } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const audio = makeAudio();

const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1');
const world = shotName ? shotWorld(seed) : makeWorld((Math.random() * 1e9) | 0);

let screen = SCREEN_TITLE;
let best = 0;
try { best = Number(window.localStorage.getItem('gobble-dash-best') || '0') || 0; } catch { best = 0; }
world.state.best = best;

function announce(text) {
  status.textContent = text;
}

function saveBest() {
  if (world.state.score > best) {
    best = Math.floor(world.state.score);
    try { window.localStorage.setItem('gobble-dash-best', String(best)); } catch { /* storage unavailable */ }
    world.state.best = best;
  }
}

if (shotName) {
  // Screenshot mode: stage the scene, draw one frame, stop. No loop, no input.
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  world.state.best = shotName === 'title' ? 0 : Math.floor(world.state.score);
  drawGame(ctx, world, screen, 0.5);
  document.title = `Gobble Dash — shot ${shotName}`;
} else {
  const input = makeInput(canvas);
  let last = performance.now();
  let accumulator = 0;
  let elapsed = 0;
  let paused = false;
  let lastFlash = '';

  function startRun() {
    world.reset();
    world.state.best = best;
    screen = SCREEN_PLAY;
    audio.unlock();
    audio.gobble();
    announce('Run! Escape the farmer and reach the forest gate.');
  }

  function endRun() {
    saveBest();
    screen = world.state.escaped ? SCREEN_WIN : SCREEN_OVER;
    if (world.state.escaped) audio.win();
    announce(world.state.escaped
      ? `Escaped! Score ${Math.floor(world.state.score)}.`
      : `Caught! Score ${Math.floor(world.state.score)}. Press Enter to run again.`);
  }

  input.onAction = (action) => {
    if (action === ACTION.MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound muted.' : 'Sound on.');
      return;
    }
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER || screen === SCREEN_WIN) {
      if (action === ACTION.START || action === ACTION.DASH) startRun();
      return;
    }
    if (screen === SCREEN_PAUSE) {
      if (action === ACTION.START) { paused = false; screen = SCREEN_PLAY; }
      return;
    }
    if (action === ACTION.START) {
      paused = true;
      screen = SCREEN_PAUSE;
      announce('Paused. Press Enter to keep running.');
    }
  };

  function frame(now) {
    requestAnimationFrame(frame);
    const delta = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (screen !== SCREEN_PLAY || paused) {
      elapsed += delta;
      drawGame(ctx, world, screen, elapsed);
      return;
    }
    elapsed += delta;
    accumulator += delta;
    const actions = input.take();
    while (accumulator >= STEP) {
      accumulator -= STEP;
      const action = actions.shift() || null;
      const events = world.step(STEP, action);
      if (events & EVENT_STAGE) audio.stage();
      if (events & EVENT_ESCAPED) { endRun(); break; }
      if (events & EVENT_OVER) { audio.hurt(); endRun(); break; }
      if (action === 'jump') audio.hop();
      if (action === 'dash') audio.dash();
    }
    // One-shot feedback sounds for pickups: only when the flash text first appears.
    if (world.state.flash !== lastFlash) {
      if (world.state.flash === '+1 LIFE!') audio.feather();
      if (world.state.flash.startsWith('GRAVY TIME')) audio.gobble();
      if (world.state.flash.startsWith('OUCH!')) audio.hurt();
      lastFlash = world.state.flash;
    }
    drawGame(ctx, world, screen, elapsed);
  }

  drawGame(ctx, world, SCREEN_TITLE, 0);
  requestAnimationFrame(frame);
}
