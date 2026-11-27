// Gobble Dash — the world: the turkey, the farmer behind it, the hazards and pickups
// scrolling in, the three stages from farmyard to kitchen, and the win/lose rules.
import {
  LANES, TURKEY_X, PLAYER, STAGES, TOTAL_LENGTH, FARMER, STEP,
  START_LIVES, SCORE_CORN, SCORE_METRE, SCORE_STAGE, SLOWMO_TIME,
} from './config.js';
import { makeRandom } from './random.js';

export const KIND = {
  HAY: 'hay', FENCE: 'fence', PUMPKIN: 'pumpkin',
  OVEN: 'oven', KNIFE: 'knife', PUDDLE: 'puddle',
  CORN: 'corn', FEATHER: 'feather', GRAVY: 'gravy',
};
export const HAZARDS = [KIND.HAY, KIND.FENCE, KIND.PUMPKIN, KIND.OVEN, KIND.KNIFE, KIND.PUDDLE];
export const EVENT_OVER = 1;
export const EVENT_STAGE = 2;
export const EVENT_ESCAPED = 4;

const HAZARD_TABLE = [
  { kind: KIND.HAY, width: 78, height: 54, jumpable: true },
  { kind: KIND.FENCE, width: 26, height: 62, jumpable: true },
  { kind: KIND.PUMPKIN, width: 56, height: 56, jumpable: true, rolls: true },
  { kind: KIND.OVEN, width: 110, height: 96, jumpable: false },
  { kind: KIND.KNIFE, width: 30, height: 120, jumpable: false, swings: true },
  { kind: KIND.PUDDLE, width: 120, height: 18, jumpable: true, slips: true },
];

function stageHazards(stageIndex) {
  if (stageIndex === 0) return [KIND.HAY, KIND.FENCE, KIND.PUMPKIN, KIND.PUDDLE];
  if (stageIndex === 1) return [KIND.HAY, KIND.FENCE, KIND.PUMPKIN, KIND.PUDDLE, KIND.OVEN];
  return [KIND.HAY, KIND.FENCE, KIND.PUMPKIN, KIND.PUDDLE, KIND.OVEN, KIND.KNIFE];
}

function makeTurkey() {
  return {
    lane: 1,
    laneFrom: 1,
    laneBlend: 1,
    y: 0, // jump height above the lane ground, px
    vy: 0,
    jumping: false,
    dash: 0,
    dashCooldown: 0,
    stumble: 0,
    invincible: 0,
  };
}

export function makeWorld(seed) {
  const random = makeRandom(seed);
  const state = {
    time: 0,
    distance: 0,
    score: 0,
    lives: START_LIVES,
    stage: 0,
    stageStart: 0,
    speed: STAGES[0].speed,
    farmerX: -40,
    slowmo: 0,
    over: false,
    escaped: false,
    caught: false,
    best: 0,
    turkey: makeTurkey(),
    items: [],
    spawnTimer: 0.6,
    flash: '',
    flashTime: 0,
  };

  function stageOf(distance) {
    if (distance >= STAGES[0].length + STAGES[1].length) return 2;
    if (distance >= STAGES[0].length) return 1;
    return 0;
  }

  function spawnItem() {
    const stage = STAGES[state.stage];
    const table = stageHazards(state.stage);
    const kind = random.pick(table);
    const def = HAZARD_TABLE.find((entry) => entry.kind === kind);
    const lane = Math.floor(random.next() * 3);
    state.items.push({
      kind, lane,
      x: 1280 + random.range(0, 160),
      y: LANES[lane],
      width: def.width,
      height: def.height,
      jumpable: def.jumpable,
      rolls: !!def.rolls,
      swings: !!def.swings,
      slips: !!def.slips,
      phase: random.range(0, Math.PI * 2),
      active: true,
      passed: false,
    });
    // Corn trails ride the open lanes so the player always has somewhere safe to go.
    if (random.next() < 0.55) {
      const cornLane = (lane + 1 + Math.floor(random.next() * 2)) % 3;
      for (let i = 0; i < 3; i += 1) {
        state.items.push({
          kind: KIND.CORN, lane: cornLane,
          x: 1280 + 220 + i * 52,
          y: LANES[cornLane],
          width: 34, height: 40, active: true, passed: false,
        });
      }
    }
    if (random.next() < 0.08) {
      state.items.push({
        kind: random.next() < 0.5 ? KIND.FEATHER : KIND.GRAVY,
        lane: Math.floor(random.next() * 3),
        x: 1280 + 420,
        y: LANES[Math.floor(random.next() * 3)],
        width: 36, height: 36, active: true, passed: false,
      });
    }
  }

  function turkeyGroundY() {
    const turkey = state.turkey;
    const from = LANES[turkey.laneFrom];
    const to = LANES[turkey.lane];
    const ground = from + (to - from) * turkey.laneBlend;
    return ground - turkey.y;
  }

  function overlaps(item) {
    const turkey = state.turkey;
    const top = turkeyGroundY() - PLAYER.height;
    const left = TURKEY_X;
    const itemTop = item.y - item.height;
    const itemLeft = item.x;
    const vertical = top < itemTop + item.height - 6 && top + PLAYER.height > itemTop + 6;
    const horizontal = left < itemLeft + item.width - 10 && left + PLAYER.width > itemLeft + 10;
    return vertical && horizontal;
  }

  function hurt() {
    const turkey = state.turkey;
    if (turkey.invincible > 0 || state.over) return;
    state.lives -= 1;
    turkey.stumble = 0.9;
    turkey.invincible = 1.6;
    state.flash = state.lives > 0 ? 'OUCH! The farmer gains on you!' : '';
    state.flashTime = 1.2;
    if (state.lives <= 0) {
      state.over = true;
      state.caught = true;
    }
  }

  function step(dt, action) {
    if (state.over) return 0;
    const turkey = state.turkey;
    const slowed = state.slowmo > 0;
    const speedScale = slowed ? 0.55 : 1;
    const stage = STAGES[state.stage];
    state.time += dt;
    state.speed = stage.speed * speedScale;
    state.distance += (state.speed * dt) / 14; // ~14 px per metre
    state.score += SCORE_METRE * (state.speed * dt) / 14;

    // Lane gliding, jumping and dashing.
    if (turkey.laneBlend < 1) turkey.laneBlend = Math.min(1, turkey.laneBlend + dt / PLAYER.laneTime);
    if (action === 'up' && turkey.lane > 0 && !turkey.jumping) {
      turkey.laneFrom = turkey.lane; turkey.lane -= 1; turkey.laneBlend = 0;
    }
    if (action === 'down' && turkey.lane < 2 && !turkey.jumping) {
      turkey.laneFrom = turkey.lane; turkey.lane += 1; turkey.laneBlend = 0;
    }
    if (action === 'jump' && !turkey.jumping) {
      turkey.jumping = true; turkey.vy = PLAYER.jumpVelocity;
    }
    if (action === 'dash' && turkey.dash <= 0 && turkey.dashCooldown <= 0) {
      turkey.dash = PLAYER.dashTime; turkey.dashCooldown = PLAYER.dashCooldown;
    }
    if (turkey.jumping) {
      turkey.vy -= PLAYER.gravity * dt;
      turkey.y += turkey.vy * dt;
      if (turkey.y <= 0) { turkey.y = 0; turkey.vy = 0; turkey.jumping = false; }
    }
    if (turkey.dash > 0) turkey.dash -= dt;
    if (turkey.dashCooldown > 0) turkey.dashCooldown -= dt;
    if (turkey.stumble > 0) turkey.stumble -= dt;
    if (turkey.invincible > 0) turkey.invincible -= dt;
    if (state.slowmo > 0) state.slowmo -= dt;
    if (state.flashTime > 0) state.flashTime -= dt;

    // The farmer gains while the turkey stumbles, falls back while it runs clean.
    const farmerTarget = turkey.stumble > 0 ? state.farmerX + FARMER.catchUp * dt : state.farmerX - FARMER.fallBack * dt;
    state.farmerX = Math.max(-140, Math.min(FARMER.catchX + 40, farmerTarget));
    if (state.farmerX >= FARMER.catchX) {
      state.lives = 0;
      state.over = true;
      state.caught = true;
      return EVENT_OVER;
    }

    // Spawn and scroll items.
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnItem();
      state.spawnTimer = stage.spawnEvery * (0.75 + random.next() * 0.5);
    }
    const scroll = state.speed * dt * (turkey.dash > 0 ? 1.7 : 1);
    let events = 0;
    for (const item of state.items) {
      if (!item.active) continue;
      item.x -= scroll * (item.rolls ? 1.35 : 1);
      if (item.swings) item.phase += dt * 3.2;
      if (item.x + item.width < 0) { item.active = false; continue; }
      if (!item.passed && item.x + item.width < TURKEY_X) {
        item.passed = true;
        if (HAZARDS.includes(item.kind)) state.score += 25;
      }
      if (!overlaps(item)) continue;
      if (item.kind === KIND.CORN) {
        item.active = false; state.score += SCORE_CORN;
      } else if (item.kind === KIND.FEATHER) {
        item.active = false; state.lives = Math.min(5, state.lives + 1); state.flash = '+1 LIFE!'; state.flashTime = 1.2;
      } else if (item.kind === KIND.GRAVY) {
        item.active = false; state.slowmo = SLOWMO_TIME; state.flash = 'GRAVY TIME — everything slows down!'; state.flashTime = 1.4;
      } else if (item.slips) {
        item.active = false; turkey.stumble = 0.7; state.flash = 'SLIP! Gravy puddle!'; state.flashTime = 1.0;
      } else if (item.jumpable && turkey.jumping && turkey.y > 46) {
        // Cleared cleanly over the top.
      } else {
        item.active = false;
        hurt();
        if (state.over) return EVENT_OVER;
      }
    }
    state.items = state.items.filter((item) => item.active);

    // Stage changes and the escape.
    const nextStage = stageOf(state.distance);
    if (nextStage !== state.stage) {
      state.stage = nextStage;
      state.stageStart = state.distance;
      state.score += SCORE_STAGE;
      state.flash = `${STAGES[nextStage].name} — ${STAGES[nextStage].hint}`;
      state.flashTime = 2.2;
      events |= EVENT_STAGE;
    }
    if (state.distance >= TOTAL_LENGTH) {
      state.over = true;
      state.escaped = true;
      state.score += 1000;
      return events | EVENT_ESCAPED;
    }
    return events;
  }

  function reset() {
    const fresh = makeWorld(1);
    Object.assign(state, fresh);
    state.turkey = makeTurkey();
    state.items = [];
  }

  return {
    state,
    step,
    reset,
    turkeyGroundY,
    setSeed(seed) { random.next = makeRandom(seed).next; },
  };
}
