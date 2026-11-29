// Movement, gravity and hit detection. Physics owns the numbers: a fighter
// walks, jumps and falls here, fighters push each other apart so they never
// overlap, and an active attack box is tested against the other fighter's
// hurtbox exactly once per swing.

import { ARENA, FIXED_STEP } from './config.js';
import { STATE } from './fighter.js';

function clampFighter(f) {
  f.x = Math.max(ARENA.leftWall + f.halfWidth, Math.min(ARENA.rightWall - f.halfWidth, f.x));
}

function boxesOverlap(a, b) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

export class Physics {
  constructor() {
    this.hitstopFrames = 0;
    this.shakeFrames = 0;
    this.shakePower = 0;
  }

  // One fixed step for both fighters: read intents, move, land, push apart,
  // then resolve hits. Returns the hit that landed this step, if any.
  step(p1, p2, intents) {
    if (this.hitstopFrames > 0) {
      this.hitstopFrames -= 1;
      return null;
    }
    this.applyIntent(p1, intents.p1, p2);
    this.applyIntent(p2, intents.p2, p1);
    this.integrate(p1);
    this.integrate(p2);
    this.separate(p1, p2);
    const hit = this.resolveHits(p1, p2);
    if (hit) return hit;
    return this.resolveHits(p2, p1);
  }

  applyIntent(f, intent, opponent) {
    f.animTime += FIXED_STEP;
    if (f.state === STATE.KO || f.state === STATE.WIN) return;
    f.faceOpponent(opponent);

    if (f.state === STATE.ATTACK) {
      const phase = f.attackPhase();
      if (phase === 'done') {
        f.attack = null;
        f.setState(STATE.IDLE);
        f.vx = 0;
      }
      return;
    }
    if (f.state === STATE.HITSTUN) {
      if (f.stateFrames >= 14) {
        f.setState(STATE.IDLE);
        f.vx = 0;
      }
      return;
    }
    if (f.state === STATE.BLOCKSTUN) {
      if (f.stateFrames >= 8) {
        f.setState(STATE.IDLE);
        f.vx = 0;
      }
      return;
    }

    if (intent.attack) {
      f.startAttack(intent.attack);
      return;
    }
    if (intent.jump && f.onGround) {
      f.vy = -f.def.jumpSpeed;
      f.onGround = false;
      f.setState(STATE.JUMP);
      return;
    }
    if (intent.block && f.onGround) {
      f.setState(STATE.BLOCK);
      f.blocking = true;
      f.vx = 0;
      return;
    }
    f.blocking = false;
    if (intent.move !== 0 && f.onGround) {
      f.setState(STATE.WALK);
      f.vx = intent.move * f.def.walkSpeed;
      f.facing = intent.move;
      return;
    }
    if (f.onGround) {
      f.setState(STATE.IDLE);
      f.vx = 0;
    }
  }

  integrate(f) {
    f.stateFrames += 1;
    if (!f.onGround) {
      f.vy += ARENA.gravity * FIXED_STEP;
    }
    f.x += f.vx * FIXED_STEP;
    f.y += f.vy * FIXED_STEP;
    if (f.y >= ARENA.floorY) {
      f.y = ARENA.floorY;
      f.vy = 0;
      if (!f.onGround) {
        f.onGround = true;
        if (f.state === STATE.JUMP) f.setState(STATE.IDLE);
      }
    }
    if (f.onGround && !this.isLunging(f)) f.vx *= 0.8;
    clampFighter(f);
  }

  // A special's lunge carries the fighter forward through its startup and
  // active frames; ground friction must not bleed it away.
  isLunging(f) {
    return (
      f.state === STATE.ATTACK &&
      f.attack !== null &&
      f.attack.lunge !== undefined &&
      (f.attackPhase() === 'startup' || f.attackPhase() === 'active')
    );
  }

  // Fighters are solid: push them apart so their bodies never overlap.
  separate(a, b) {
    const overlap = a.halfWidth + b.halfWidth - Math.abs(a.x - b.x);
    if (overlap <= 0) return;
    const push = overlap / 2;
    if (a.x < b.x) {
      a.x -= push;
      b.x += push;
    } else {
      a.x += push;
      b.x -= push;
    }
    clampFighter(a);
    clampFighter(b);
  }

  resolveHits(attacker, defender) {
    const box = attacker.attackBox();
    if (!box || attacker.attackHitDone) return null;
    if (!boxesOverlap(box, defender.hurtBox())) return null;
    attacker.attackHitDone = true;
    const move = attacker.attack;
    const damage = defender.takeHit(move, attacker);
    this.hitstopFrames = move.hitstop;
    this.shakeFrames = 6;
    this.shakePower = move.damage >= 14 ? 9 : 5;
    return { attacker, defender, move, damage };
  }
}
