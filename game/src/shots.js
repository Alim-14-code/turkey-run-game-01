// Gobble Dash — the screenshot scenes behind ?shot=title|play|kitchen|end. Each one plays
// the real rules forward from a fresh world for a fixed number of steps, steered by a
// simple autopilot (jump the hazard ahead, switch to the lane with the most corn, dash
// through gaps), so the frame is what a short game really looks like and the same seed
// always gives the same frame.
import { STEP, STAGES } from './config.js';
import { makeWorld, EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

const TITLE_STEPS = 3 * 60;
const PLAY_SECONDS = 24;
const KITCHEN_SECONDS = 52;
const END_LIMIT_SECONDS = 600;

/** The autopilot: look at the next hazard in the turkey's lane and jump early, or move
 * to the lane whose next hazard is farthest away. It plays to survive, so the play
 * and kitchen scenes show a healthy run with lives to spare. */
function nearestThreat(world, lane, fromX, toX) {
  let threat = null;
  for (const item of world.state.items) {
    if (!item.active) continue;
    if (item.kind === 'corn' || item.kind === 'feather' || item.kind === 'gravy') continue;
    if (item.lane !== lane) continue;
    if (item.x < fromX || item.x > toX) continue;
    if (!threat || item.x < threat.x) threat = item;
  }
  return threat;
}

function autopilot(world) {
  const state = world.state;
  const turkey = state.turkey;
  const threat = nearestThreat(world, turkey.lane, 220, 720);
  if (threat) {
    if (threat.jumpable) {
      // Jump late: the jump lasts about a second, and the hazard needs that long to
      // pass under the turkey — jumping the moment it appears lands the turkey right
      // back into it.
      if (!turkey.jumping && threat.x < 470) return 'jump';
    } else {
      // A wall the turkey cannot jump: move to the lane whose next hazard is farthest.
      let bestLane = turkey.lane;
      let bestGap = threat.x;
      for (const lane of [turkey.lane - 1, turkey.lane + 1]) {
        if (lane < 0 || lane > 2) continue;
        const other = nearestThreat(world, lane, 220, 720);
        const gap = other ? other.x : 9999;
        if (gap > bestGap) { bestGap = gap; bestLane = lane; }
      }
      if (bestLane < turkey.lane && !turkey.jumping) return 'up';
      if (bestLane > turkey.lane && !turkey.jumping) return 'down';
      if (!turkey.jumping && threat.x < 380) return 'jump';
    }
  }
  // Chase corn in reach.
  let corn = null;
  for (const item of state.items) {
    if (!item.active || item.kind !== 'corn') continue;
    if (item.x < 260 || item.x > 700) continue;
    if (!corn || item.x < corn.x) corn = item;
  }
  if (corn && corn.lane < turkey.lane && !turkey.jumping) return 'up';
  if (corn && corn.lane > turkey.lane && !turkey.jumping) return 'down';
  return null;
}

function runFor(world, seconds, pilot) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const action = pilot ? autopilot(world) : null;
    if (world.step(STEP, action) & EVENT_OVER) break;
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * title: fresh world on the title screen. play: 24 s into the farmyard with the farmer
 * close behind. kitchen: 58 s in, deep in the kitchen stage with ovens and knives.
 * end: the autopilot plays badly on purpose (no jumps) so the farmer catches the turkey.
 */
export function stageShot(name, world) {
  if (name === 'play') {
    runFor(world, PLAY_SECONDS, true);
    world.state.farmerX = 60;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'kitchen') {
    runFor(world, KITCHEN_SECONDS, true);
    world.state.farmerX = 20;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    runFor(world, END_LIMIT_SECONDS, false);
    const won = world.state.escaped;
    return { screen: won ? SCREEN_WIN : SCREEN_OVER };
  }
  // Title: no stepping — the title screen animates the turkey from the clock alone,
  // and a hazard reaching the turkey here would cost a life before the run starts.
  return { screen: SCREEN_TITLE };
}

export function shotWorld(seed) {
  return makeWorld(seed);
}

export { STAGES };
