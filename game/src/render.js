// Gobble Dash — every pixel is drawn in code: the turkey, the farmer, the farmyard,
// the barn, the kitchen, the oven and the carving knife. No image files.
import { VIEW, LANES, TURKEY_X, PLAYER, STAGES, FARMER } from './config.js';
import { KIND } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';
export const SCREEN_PAUSE = 'pause';

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawTurkey(ctx, x, groundY, scale, opts) {
  const { running, jumping, dashing, hurt, facing = 1 } = opts;
  const bob = running ? Math.sin(opts.time * 14) * 3 : 0;
  const bodyY = groundY - 34 + bob - (jumping ? 0 : 0);
  ctx.save();
  ctx.translate(x, bodyY);
  ctx.scale(facing, 1);
  if (hurt && Math.floor(opts.time * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  // Tail feathers fanned behind.
  ctx.fillStyle = '#8a4b1f';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.38 - Math.PI / 2);
    ellipse(ctx, 0, -34, 9, 26);
    ctx.restore();
  }
  ctx.fillStyle = '#c96a2e';
  for (let i = -1; i <= 1; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.3 - Math.PI / 2);
    ellipse(ctx, 0, -30, 6, 20);
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#7a4a21';
  ellipse(ctx, 0, 0, 26, 30);
  ctx.fillStyle = '#a0662f';
  ellipse(ctx, 4, -4, 18, 22);
  // Wing.
  ctx.fillStyle = '#5d3413';
  ctx.save();
  ctx.rotate(running ? Math.sin(opts.time * 14) * 0.5 : 0.15);
  ellipse(ctx, -6, 2, 16, 10);
  ctx.restore();
  // Head and beak.
  ctx.fillStyle = '#e8b48a';
  ellipse(ctx, 18, -34, 13, 12);
  ctx.fillStyle = '#d94f2b';
  ellipse(ctx, 30, -32, 8, 4);
  ctx.fillStyle = '#f7b733';
  ctx.beginPath();
  ctx.moveTo(28, -36);
  ctx.lineTo(42, -32);
  ctx.lineTo(28, -28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1c1c';
  ellipse(ctx, 22, -37, 2.5, 3.5);
  // Legs mid-stride.
  ctx.strokeStyle = '#f7b733';
  ctx.lineWidth = 4;
  const stride = running ? Math.sin(opts.time * 14) * 10 : 0;
  ctx.beginPath();
  ctx.moveTo(-6, 28);
  ctx.lineTo(-6 + stride, 40);
  ctx.moveTo(8, 28);
  ctx.lineTo(8 - stride, 40);
  ctx.stroke();
  if (dashing) {
    ctx.strokeStyle = 'rgba(247, 183, 51, 0.7)';
    ctx.lineWidth = 3;
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-30 - i * 14, -10 + i * 8);
      ctx.lineTo(-14 - i * 14, -10 + i * 8);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawFarmer(ctx, x, groundY, time, close) {
  ctx.save();
  ctx.translate(x, groundY);
  const stride = Math.sin(time * 12) * 8;
  // Overalls and shirt.
  ctx.fillStyle = '#3a5a8c';
  ctx.fillRect(-16, -58, 32, 56);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-16, -58, 32, 18);
  // Head, hat and beard.
  ctx.fillStyle = '#e8b48a';
  ellipse(ctx, 0, -72, 15, 14);
  ctx.fillStyle = '#f5f5f5';
  ellipse(ctx, 0, -60, 12, 7);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(-20, -88, 40, 8);
  ellipse(ctx, 0, -86, 20, 6);
  ctx.fillStyle = '#1c1c1c';
  ellipse(ctx, -6, -74, 2, 2.5);
  ellipse(ctx, 6, -74, 2, 2.5);
  // Arms reaching forward, legs running.
  ctx.strokeStyle = '#e8b48a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(10, -50);
  ctx.lineTo(34, -44 + stride * 0.4);
  ctx.moveTo(10, -44);
  ctx.lineTo(32, -34 - stride * 0.4);
  ctx.stroke();
  ctx.strokeStyle = '#2b2b2b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-8, -4);
  ctx.lineTo(-8 + stride, 0);
  ctx.moveTo(8, -4);
  ctx.lineTo(8 - stride, 0);
  ctx.stroke();
  if (close && x > 140) {
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('COME BACK HERE!', 10, -108);
  }
  ctx.restore();
}

function drawOven(ctx, x, groundY) {
  ctx.fillStyle = '#3c3c46';
  roundRect(ctx, x, groundY - 96, 110, 96, 8);
  ctx.fill();
  ctx.fillStyle = '#22222a';
  roundRect(ctx, x + 12, groundY - 82, 86, 52, 6);
  ctx.fill();
  // Fire glow inside the oven window.
  const glow = ctx.createLinearGradient(x, groundY - 82, x, groundY - 30);
  glow.addColorStop(0, '#ffdd55');
  glow.addColorStop(0.5, '#ff7b2f');
  glow.addColorStop(1, '#d9381e');
  ctx.fillStyle = glow;
  roundRect(ctx, x + 18, groundY - 76, 74, 40, 4);
  ctx.fill();
  ctx.fillStyle = '#c8c8d0';
  ctx.fillRect(x + 44, groundY - 22, 22, 6);
  ctx.fillStyle = '#ff5a2a';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', x + 55, groundY - 102);
}

function drawKnife(ctx, x, groundY, phase) {
  const swing = Math.sin(phase) * 0.7;
  ctx.save();
  ctx.translate(x + 15, groundY - 120);
  ctx.rotate(swing);
  // Blade.
  ctx.fillStyle = '#d7dce2';
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.lineTo(8, 0);
  ctx.lineTo(4, 78);
  ctx.lineTo(-4, 78);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8f979e';
  ctx.beginPath();
  ctx.moveTo(-8, 0);
  ctx.lineTo(0, 0);
  ctx.lineTo(0, 78);
  ctx.lineTo(-4, 78);
  ctx.closePath();
  ctx.fill();
  // Handle.
  ctx.fillStyle = '#5d3413';
  roundRect(ctx, -9, -26, 18, 28, 5);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ff5a2a';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', x + 15, groundY - 132);
}

function drawHay(ctx, x, groundY) {
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, x + 39, groundY - 26, 40, 28);
  ctx.fillStyle = '#b9832a';
  ellipse(ctx, x + 39, groundY - 20, 30, 18);
  ctx.strokeStyle = '#8a6420';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 12 + i * 14, groundY - 44);
    ctx.lineTo(x + 12 + i * 14, groundY - 10);
    ctx.stroke();
  }
}

function drawFence(ctx, x, groundY) {
  ctx.fillStyle = '#8a6420';
  ctx.fillRect(x, groundY - 62, 10, 62);
  ctx.fillRect(x + 16, groundY - 62, 10, 62);
  ctx.fillRect(x - 6, groundY - 52, 38, 8);
  ctx.fillRect(x - 6, groundY - 30, 38, 8);
}

function drawPumpkin(ctx, x, groundY, time) {
  const roll = (time * 2) % (Math.PI * 2);
  ctx.save();
  ctx.translate(x + 28, groundY - 28);
  ctx.rotate(roll * 0.2);
  ctx.fillStyle = '#e67e22';
  ellipse(ctx, 0, 0, 28, 26);
  ctx.fillStyle = '#d35400';
  ellipse(ctx, -10, 0, 8, 24);
  ellipse(ctx, 10, 0, 8, 24);
  ctx.fillStyle = '#5d8a3c';
  ctx.fillRect(-3, -32, 6, 10);
  ctx.restore();
}

function drawPuddle(ctx, x, groundY) {
  ctx.fillStyle = 'rgba(160, 110, 40, 0.75)';
  ellipse(ctx, x + 60, groundY - 6, 60, 10);
  ctx.fillStyle = 'rgba(220, 170, 80, 0.5)';
  ellipse(ctx, x + 45, groundY - 8, 26, 5);
}

function drawCorn(ctx, x, groundY, time) {
  const bob = Math.sin(time * 4 + x) * 4;
  ctx.fillStyle = '#f7d154';
  ellipse(ctx, x + 17, groundY - 46 + bob, 13, 20);
  ctx.fillStyle = '#e8b93a';
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 17 + i * 7, groundY - 62 + bob);
    ctx.lineTo(x + 17 + i * 7, groundY - 30 + bob);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d8a3c';
  ctx.beginPath();
  ctx.moveTo(x + 8, groundY - 26 + bob);
  ctx.lineTo(x + 26, groundY - 26 + bob);
  ctx.lineTo(x + 17, groundY - 14 + bob);
  ctx.closePath();
  ctx.fill();
}

function drawFeather(ctx, x, groundY, time) {
  const bob = Math.sin(time * 5 + x) * 5;
  ctx.fillStyle = '#f4e3c2';
  ctx.save();
  ctx.translate(x + 18, groundY - 50 + bob);
  ctx.rotate(0.5);
  ellipse(ctx, 0, 0, 9, 20);
  ctx.restore();
  ctx.fillStyle = '#c96a2e';
  ellipse(ctx, x + 18, groundY - 62 + bob, 4, 6);
}

function drawGravy(ctx, x, groundY, time) {
  const bob = Math.sin(time * 3 + x) * 4;
  ctx.fillStyle = '#e8e8f0';
  ellipse(ctx, x + 18, groundY - 30 + bob, 16, 12);
  ctx.fillStyle = '#a06a28';
  ellipse(ctx, x + 18, groundY - 34 + bob, 12, 6);
  ctx.fillStyle = '#5d3413';
  ctx.fillRect(x + 30, groundY - 44 + bob, 12, 4);
}

function drawItem(ctx, item, time) {
  const { x, y } = item;
  switch (item.kind) {
    case KIND.HAY: drawHay(ctx, x, y); break;
    case KIND.FENCE: drawFence(ctx, x, y); break;
    case KIND.PUMPKIN: drawPumpkin(ctx, x, y, time); break;
    case KIND.OVEN: drawOven(ctx, x, y); break;
    case KIND.KNIFE: drawKnife(ctx, x, y, item.phase); break;
    case KIND.PUDDLE: drawPuddle(ctx, x, y); break;
    case KIND.CORN: drawCorn(ctx, x, y, time); break;
    case KIND.FEATHER: drawFeather(ctx, x, y, time); break;
    case KIND.GRAVY: drawGravy(ctx, x, y, time); break;
    default: break;
  }
}

function drawBackground(ctx, stage, time, distance) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, stage.sky[0]);
  sky.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Sun and drifting clouds.
  ctx.fillStyle = '#ffe9a8';
  ellipse(ctx, 1080, 110, 52, 52);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 430 + 200 - distance * 0.6) % 1500 + 1500) % 1500 - 110;
    ellipse(ctx, cx, 90 + i * 46, 64, 20);
    ellipse(ctx, cx + 40, 98 + i * 46, 46, 16);
  }
  // Rolling hills, fence posts and trees scrolling past.
  ctx.fillStyle = stage.grass;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  for (let x = 0; x <= VIEW.width; x += 80) {
    ctx.lineTo(x, 470 + Math.sin((x + distance * 1.4) * 0.006) * 22);
  }
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.lineTo(0, VIEW.height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, 640, VIEW.width, 80);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  for (let x = 0; x < VIEW.width; x += 46) {
    ctx.fillRect(x, 648, 22, 5);
  }
  // Lane guides.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 3;
  ctx.setLineDash([18, 16]);
  for (const lane of LANES) {
    ctx.beginPath();
    ctx.moveTo(0, lane + 8);
    ctx.lineTo(VIEW.width, lane + 8);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  // Stage scenery: barn in stage 1, kitchen window in stage 2.
  if (stage.name === 'THE BARN') {
    ctx.fillStyle = '#8a2f22';
    ctx.fillRect(980, 300, 220, 170);
    ctx.fillStyle = '#5d1f16';
    ctx.beginPath();
    ctx.moveTo(960, 300);
    ctx.lineTo(1090, 220);
    ctx.lineTo(1220, 300);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7d154';
    ctx.fillRect(1052, 360, 76, 110);
  }
  if (stage.name === 'THE KITCHEN') {
    ctx.fillStyle = '#2b2b33';
    ctx.fillRect(60, 120, 300, 220);
    ctx.fillStyle = '#ffd27a';
    ctx.fillRect(80, 140, 260, 180);
    ctx.fillStyle = '#3c3c46';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KITCHEN', 210, 240);
  }
  // Forest gate at the very end of the run.
  if (distance > 1560) {
    const gateX = VIEW.width - (distance - 1560) * 14 - 60;
    ctx.fillStyle = '#3d6b2f';
    ctx.fillRect(gateX, 300, 24, 340);
    ctx.fillRect(gateX + 190, 300, 24, 340);
    ctx.fillStyle = '#5d8a3c';
    ctx.fillRect(gateX - 10, 280, 254, 26);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FOREST GATE — FREEDOM!', gateX + 107, 268);
  }
}

function drawHud(ctx, state) {
  const stage = STAGES[state.stage];
  ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
  roundRect(ctx, 16, 14, 560, 86, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'left';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`SCORE ${Math.floor(state.score)}`, 32, 48);
  ctx.font = '20px sans-serif';
  ctx.fillText(`${Math.floor(state.distance)} m  ·  ${stage.name}`, 32, 78);
  // Lives as hearts.
  for (let i = 0; i < 5; i += 1) {
    ctx.fillStyle = i < state.lives ? '#ff5a6e' : 'rgba(255, 255, 255, 0.25)';
    const hx = 620 + i * 36;
    ctx.beginPath();
    ctx.moveTo(hx, 52);
    ctx.bezierCurveTo(hx - 12, 38, hx - 22, 50, hx, 62);
    ctx.bezierCurveTo(hx + 22, 50, hx + 12, 38, hx, 52);
    ctx.fill();
  }
  // Progress bar to the forest gate.
  const progress = Math.min(1, state.distance / 1700);
  ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
  roundRect(ctx, 16, 112, 560, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#f7b733';
  roundRect(ctx, 16, 112, 560 * progress, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('TO THE FOREST GATE', 584, 126);
  if (state.slowmo > 0) {
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`GRAVY TIME ${state.slowmo.toFixed(1)}s`, VIEW.width / 2, 150);
  }
  if (state.flashTime > 0 && state.flash) {
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.flash, VIEW.width / 2, 190);
  }
}

function drawTitle(ctx, time, best) {
  ctx.fillStyle = 'rgba(20, 10, 4, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#f7b733';
  ctx.font = 'bold 84px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOBBLE DASH', VIEW.width / 2, 170);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText("Turkey's Great Escape", VIEW.width / 2, 222);
  ctx.font = '22px sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Thanksgiving is coming. The farmer is coming faster. RUN.', VIEW.width / 2, 262);
  drawTurkey(ctx, VIEW.width / 2, 420, 1, { running: true, jumping: false, dashing: false, hurt: false, time });
  ctx.fillStyle = '#fff';
  ctx.font = '20px sans-serif';
  ctx.fillText('↑ / W — switch lane up      ↓ / S — switch lane down', VIEW.width / 2, 500);
  ctx.fillText('SPACE — jump      CLICK / SHIFT — dash      M — mute', VIEW.width / 2, 532);
  ctx.fillText('Grab corn for points. Dodge ovens, knives, hay and pumpkins.', VIEW.width / 2, 564);
  ctx.fillText('Survive the farmyard, the barn and the kitchen to reach the forest gate!', VIEW.width / 2, 596);
  ctx.fillStyle = '#f7b733';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('Press ENTER or CLICK to start', VIEW.width / 2, 656);
  if (best > 0) {
    ctx.fillStyle = '#fff';
    ctx.font = '20px sans-serif';
    ctx.fillText(`Best score: ${Math.floor(best)}`, VIEW.width / 2, 690);
  }
}

function drawEnd(ctx, state, won) {
  ctx.fillStyle = won ? 'rgba(20, 60, 20, 0.55)' : 'rgba(40, 8, 4, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  if (won) {
    ctx.fillStyle = '#8be28b';
    ctx.font = 'bold 76px sans-serif';
    ctx.fillText('ESCAPED!', VIEW.width / 2, 220);
    ctx.fillStyle = '#fff';
    ctx.font = '30px sans-serif';
    ctx.fillText('The turkey made it to the forest. Thanksgiving is cancelled!', VIEW.width / 2, 280);
    drawTurkey(ctx, VIEW.width / 2, 460, 1, { running: true, jumping: false, dashing: false, hurt: false, time: 0 });
  } else {
    ctx.fillStyle = '#ff8a7a';
    ctx.font = 'bold 76px sans-serif';
    ctx.fillText('CAUGHT!', VIEW.width / 2, 220);
    ctx.fillStyle = '#fff';
    ctx.font = '30px sans-serif';
    ctx.fillText('The farmer got his Thanksgiving dinner after all.', VIEW.width / 2, 280);
    drawTurkey(ctx, VIEW.width / 2 - 160, 470, 1, { running: false, jumping: false, dashing: false, hurt: false, time: 0 });
    drawFarmer(ctx, VIEW.width / 2 + 60, 480, 0, false);
  }
  ctx.fillStyle = '#f7b733';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(`Score ${Math.floor(state.score)}  ·  ${Math.floor(state.distance)} m`, VIEW.width / 2, 560);
  ctx.fillStyle = '#fff';
  ctx.font = '24px sans-serif';
  ctx.fillText('Press ENTER or CLICK to run again', VIEW.width / 2, 620);
}

export function drawGame(ctx, world, screen, time) {
  const state = world.state;
  const stage = STAGES[state.stage];
  drawBackground(ctx, stage, time, state.distance);
  for (const item of state.items) {
    if (item.active) drawItem(ctx, item, time);
  }
  const turkey = state.turkey;
  const groundY = world.turkeyGroundY();
  drawTurkey(ctx, TURKEY_X, groundY, 1, {
    running: screen === SCREEN_PLAY && turkey.stumble <= 0,
    jumping: turkey.jumping,
    dashing: turkey.dash > 0,
    hurt: turkey.invincible > 0 && turkey.stumble > 0,
    time,
  });
  const farmerClose = state.farmerX > 40;
  drawFarmer(ctx, state.farmerX, LANES[1] + 34, time, farmerClose);
  if (screen === SCREEN_PLAY || screen === SCREEN_PAUSE) drawHud(ctx, state);
  if (screen === SCREEN_TITLE) drawTitle(ctx, time, state.best);
  if (screen === SCREEN_OVER) drawEnd(ctx, state, false);
  if (screen === SCREEN_WIN) drawEnd(ctx, state, true);
  if (screen === SCREEN_PAUSE) {
    ctx.fillStyle = 'rgba(20, 10, 4, 0.5)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', VIEW.width / 2, VIEW.height / 2);
    ctx.font = '24px sans-serif';
    ctx.fillText('Press ENTER to keep running', VIEW.width / 2, VIEW.height / 2 + 48);
  }
}
