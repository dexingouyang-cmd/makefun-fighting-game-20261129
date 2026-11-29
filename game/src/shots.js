// Screenshot scenes behind ?shot=title|fight|clash|ko. Each scene plays the
// real rules forward from a fresh match with scripted inputs, for a fixed
// number of steps, so the frame is what a real game looks like at that
// moment — and the same scene always gives the same frame. Fight catches a
// round kick landing with sparks; clash catches both specials mid-lunge;
// ko catches the K.O. banner over the fallen fighter; title shows the start
// screen.

import { FIXED_STEP } from './config.js';

function stepMatch(game, steps, script) {
  for (let i = 0; i < steps; i += 1) {
    if (script) script(i, game);
    game.fixedStep(FIXED_STEP);
    game.input.endFrame();
  }
}

// Stage the fighters close enough to trade: the scripted walk-in only has
// to cover the last few steps, so the hit lands on schedule.
function faceOff(game, gap) {
  const mid = 640;
  game.match.p1.x = mid - gap / 2;
  game.match.p2.x = mid + gap / 2;
  game.match.p1.facing = 1;
  game.match.p2.facing = -1;
}

function holdWalk(game, side, action, frames) {
  return (i) => {
    if (i < frames) game.input.press(side, action);
  };
}

export function stageShot(name, game) {
  const match = game.match;
  game.screen = 'fight';
  match.resetMatch();

  if (name === 'title') {
    game.screen = 'title';
    return;
  }

  if (name === 'ko') {
    // Trade blows, wear Brine down, and finish with an uppercut.
    faceOff(game, 150);
    stepMatch(game, 96);
    stepMatch(game, 14, holdWalk(game, 'p1', 'right', 12));
    game.input.press('p1', 'kick');
    stepMatch(game, 30);
    stepMatch(game, 14, holdWalk(game, 'p1', 'right', 12));
    game.input.press('p1', 'uppercut');
    stepMatch(game, 40);
    match.p2.health = 12;
    stepMatch(game, 14, holdWalk(game, 'p1', 'right', 12));
    game.input.press('p1', 'uppercut');
    stepMatch(game, 70);
    return;
  }

  if (name === 'clash') {
    // Both fighters surge at once: catch them mid-lunge, before the hit.
    faceOff(game, 220);
    stepMatch(game, 96);
    game.input.press('p1', 'special');
    game.input.press('p2', 'special');
    stepMatch(game, 10);
    return;
  }

  // fight: close the last step and land a round kick with sparks flying.
  faceOff(game, 150);
  stepMatch(game, 96);
  stepMatch(game, 14, holdWalk(game, 'p1', 'right', 12));
  game.input.press('p1', 'kick');
  stepMatch(game, 16);
}
