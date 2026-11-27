// Gobble Dash — tuning numbers in one place. The world scrolls left while the turkey
// runs right; lanes are three horizontal tracks the turkey hops between.
export const VIEW = { width: 1280, height: 720 };

export const LANES = [430, 530, 630]; // y of each lane's ground line
export const TURKEY_X = 260;

export const PLAYER = {
  width: 64,
  height: 72,
  jumpVelocity: 1000,
  gravity: 2000,
  laneTime: 0.16, // seconds to glide between lanes
  dashTime: 0.22, // seconds a dash lasts
  dashCooldown: 1.1,
};

export const STAGES = [
  {
    name: 'THE FARMYARD',
    sky: ['#f7b733', '#e88f2a'],
    ground: '#7a5230',
    grass: '#5d8a3c',
    speed: 300,
    spawnEvery: 0.95,
    length: 620, // metres of running before the next stage
    hint: 'Run! The farmer is coming for Thanksgiving dinner.',
  },
  {
    name: 'THE BARN',
    sky: ['#c96f2e', '#8a4a22'],
    ground: '#6b4423',
    grass: '#4a6b2f',
    speed: 380,
    spawnEvery: 0.78,
    length: 560,
    hint: 'Hay bales and pitchforks — keep moving!',
  },
  {
    name: 'THE KITCHEN',
    sky: ['#a34d1f', '#5f2410'],
    ground: '#54423a',
    grass: '#3d3230',
    speed: 460,
    spawnEvery: 0.62,
    length: 520,
    hint: 'The oven! The carving knife! Almost to the forest gate!',
  },
];

export const TOTAL_LENGTH = STAGES[0].length + STAGES[1].length + STAGES[2].length;

export const FARMER = {
  width: 84,
  height: 104,
  catchUp: 26, // px/s the farmer gains while the turkey stumbles
  fallBack: 60, // px/s the farmer loses while the turkey runs clean
  catchX: 150, // farmer x at which the turkey is caught
};

export const STEP = 1 / 60;
export const START_LIVES = 3;
export const SCORE_CORN = 100;
export const SCORE_METRE = 2;
export const SCORE_STAGE = 500;
export const SLOWMO_TIME = 3.0;
