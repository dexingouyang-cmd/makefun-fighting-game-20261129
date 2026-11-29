// One fighter: body, state machine and moves. A fighter is always in exactly
// one state — idle, walk, jump, block, attack, hitstun, blockstun, ko or win —
// and every transition goes through here, so the match never sees a fighter
// doing two things at once.

import { ARENA, FIGHTERS, MOVES } from './config.js';

export const STATE = {
  IDLE: 'idle',
  WALK: 'walk',
  JUMP: 'jump',
  BLOCK: 'block',
  ATTACK: 'attack',
  HITSTUN: 'hitstun',
  BLOCKSTUN: 'blockstun',
  KO: 'ko',
  WIN: 'win',
};

const HITSTUN_FRAMES = 14;
const BLOCKSTUN_FRAMES = 8;
const CHIP_DAMAGE = 1;

export class Fighter {
  constructor(id, x, facing) {
    const def = FIGHTERS[id];
    this.def = def;
    this.x = x;
    this.y = ARENA.floorY;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.health = 100;
    this.state = STATE.IDLE;
    this.stateFrames = 0;
    this.attack = null;
    this.attackHitDone = false;
    this.onGround = true;
    this.roundsWon = 0;
    this.animTime = Math.random() * 10;
    this.blocking = false;
  }

  get width() {
    return this.def.width;
  }

  get height() {
    return this.def.height;
  }

  get halfWidth() {
    return this.width / 2;
  }

  get frontX() {
    return this.x + this.facing * this.halfWidth;
  }

  get alive() {
    return this.health > 0 && this.state !== STATE.KO;
  }

  reset(x, facing) {
    this.x = x;
    this.y = ARENA.floorY;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.health = 100;
    this.state = STATE.IDLE;
    this.stateFrames = 0;
    this.attack = null;
    this.attackHitDone = false;
    this.onGround = true;
    this.blocking = false;
  }

  setState(state) {
    this.state = state;
    this.stateFrames = 0;
  }

  get busy() {
    return (
      this.state === STATE.ATTACK ||
      this.state === STATE.HITSTUN ||
      this.state === STATE.BLOCKSTUN ||
      this.state === STATE.KO
    );
  }

  // Start a move: the fighter commits to its startup, active and recovery
  // frames and cannot cancel out of it. The special also lunges forward.
  startAttack(moveId) {
    const move = MOVES[moveId];
    this.attack = move;
    this.attackHitDone = false;
    this.setState(STATE.ATTACK);
    if (move.lunge) this.vx = this.facing * move.lunge;
    else this.vx = 0;
  }

  attackPhase() {
    if (!this.attack) return null;
    const f = this.stateFrames;
    if (f < this.attack.startup) return 'startup';
    if (f < this.attack.startup + this.attack.active) return 'active';
    if (f < this.attack.startup + this.attack.active + this.attack.recovery) return 'recovery';
    return 'done';
  }

  // The active hitbox: a box in front of the fighter, high for uppercuts,
  // low for kicks, mid for jabs and specials.
  attackBox() {
    if (!this.attack || this.attackPhase() !== 'active') return null;
    const move = this.attack;
    const top = ARENA.floorY - this.height * move.height - 26;
    const bottom = ARENA.floorY - this.height * move.height + 26;
    const near = this.frontX;
    const far = this.frontX + this.facing * move.range;
    return {
      left: Math.min(near, far),
      right: Math.max(near, far),
      top,
      bottom,
    };
  }

  hurtBox() {
    return {
      left: this.x - this.halfWidth,
      right: this.x + this.halfWidth,
      top: this.y - this.height,
      bottom: this.y,
    };
  }

  // Taking a hit: a blocking fighter standing on the ground eats chip
  // damage and blockstun; anyone else takes the full hit, knockback and
  // hitstun, and launches if the move launches.
  takeHit(move, attacker) {
    if (!this.alive) return 0;
    if (this.state === STATE.BLOCK && this.onGround && this.facing === -attacker.facing) {
      this.health = Math.max(0, this.health - CHIP_DAMAGE);
      this.setState(STATE.BLOCKSTUN);
      this.stateFrames = 0;
      this.vx = attacker.facing * move.knockback * 0.4;
      return CHIP_DAMAGE;
    }
    this.health = Math.max(0, this.health - move.damage);
    this.setState(STATE.HITSTUN);
    this.stateFrames = 0;
    this.vx = attacker.facing * move.knockback;
    if (move.launches) {
      this.vy = -620;
      this.onGround = false;
    }
    if (this.health <= 0) {
      this.setState(STATE.KO);
      this.vy = -520;
      this.onGround = false;
    }
    return move.damage;
  }

  faceOpponent(opponent) {
    if (this.state === STATE.KO) return;
    this.facing = opponent.x >= this.x ? 1 : -1;
  }
}
