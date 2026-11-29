// Ember Clash — bootstrap and game loop. The game has two screens: the
// title, where two CPU fighters spar behind the menu, and the fight, where
// two humans share one keyboard. The loop runs fixed 60 Hz steps so the
// fight plays the same on any machine, and a ?shot= URL freezes one staged
// frame for screenshots.

import { ARENA, FIXED_STEP } from './config.js';
import { Input } from './input.js';
import { Physics } from './physics.js';
import { Match, PHASE } from './match.js';
import { Particles } from './particles.js';
import { Renderer } from './render.js';
import { SoundBank } from './audio.js';
import { stageShot } from './shots.js';
import { STATE } from './fighter.js';

const MOVE_ACTIONS = ['special', 'uppercut', 'kick', 'jab'];

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.input = new Input();
    this.input.attach(canvas);
    this.physics = new Physics();
    this.match = new Match();
    this.particles = new Particles();
    this.renderer = new Renderer(canvas);
    this.sound = new SoundBank();
    this.screen = 'title';
    this.time = 0;
    this.cpuIdle = 0;
    this.startButton = { x: 490, y: 356, w: 300, h: 56 };
    this.rematchButton = { x: 490, y: 400, w: 300, h: 56 };
    this.shotMode = new URLSearchParams(window.location.search).get('shot');
    if (this.shotMode) {
      stageShot(this.shotMode, this);
      this.renderer.draw(this);
      return;
    }
    this.match.resetMatch();
    let last = performance.now();
    const frame = (now) => {
      const elapsed = Math.min(0.1, (now - last) / 1000);
      last = now;
      let steps = 0;
      let acc = elapsed;
      while (acc >= FIXED_STEP && steps < 5) {
        this.fixedStep(FIXED_STEP);
        acc -= FIXED_STEP;
        steps += 1;
      }
      this.renderer.draw(this);
      this.input.endFrame();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  // One fixed step: advance the match, read both players' intents (humans
  // on the fight screen, the CPU on the title screen), run physics, and
  // turn any hit into sparks, sound and possibly a KO.
  fixedStep(dt) {
    this.time += dt;
    const match = this.match;
    match.update(dt);
    if (this.screen === 'title') {
      if (match.phase === PHASE.FIGHT) {
        this.physics.step(match.p1, match.p2, {
          p1: this.cpuIntent(match.p1, match.p2),
          p2: this.cpuIntent(match.p2, match.p1),
        });
      }
      if (this.input.anyKeyPressed || this.startClicked()) {
        this.startFight();
      }
      this.particles.update(dt);
      return;
    }

    const hit = match.fighting
      ? this.physics.step(match.p1, match.p2, {
          p1: this.readIntent('p1'),
          p2: this.readIntent('p2'),
        })
      : null;
    if (hit) this.onHit(hit);
    if (match.phase === PHASE.MATCH_END && (this.input.anyKeyPressed || this.rematchClicked())) {
      this.match.resetMatch();
      this.screen = 'fight';
    }
    this.particles.update(dt);
    if (this.physics.shakeFrames > 0) this.physics.shakeFrames -= 1;
    if (match.phase === PHASE.INTRO && match.phaseTime < dt) this.sound.roundStart();
  }

  readIntent(side) {
    const input = this.input;
    const left = input.held(side, 'left');
    const right = input.held(side, 'right');
    let attack = null;
    for (const action of MOVE_ACTIONS) {
      if (input.consumeBuffered(side, action)) {
        attack = action;
        break;
      }
    }
    return {
      move: (right ? 1 : 0) - (left ? 1 : 0),
      jump: input.pressedNow(side, 'jump') || input.consumeBuffered(side, 'jump'),
      block: input.held(side, 'block'),
      attack,
    };
  }

  // The CPU reads the fight the way a beginner would: close the distance,
  // throw a move when in reach, sometimes block, rarely jump.
  cpuIntent(me, opponent) {
    const distance = Math.abs(me.x - opponent.x);
    const inReach = distance < 130;
    const roll = Math.random();
    if (me.state === STATE.ATTACK || me.state === STATE.HITSTUN || me.state === STATE.BLOCKSTUN) {
      return { move: 0, jump: false, block: false, attack: null };
    }
    if (inReach && roll < 0.12) {
      const pick = Math.random();
      const attack = pick < 0.45 ? 'jab' : pick < 0.75 ? 'kick' : pick < 0.9 ? 'uppercut' : 'special';
      return { move: 0, jump: false, block: false, attack };
    }
    if (inReach && roll < 0.2) return { move: 0, jump: false, block: true, attack: null };
    if (roll < 0.02) return { move: 0, jump: true, block: false, attack: null };
    return { move: opponent.x > me.x ? 1 : -1, jump: false, block: false, attack: null };
  }

  onHit(hit) {
    const { attacker, defender, move, damage } = hit;
    const impactX = defender.x - defender.facing * defender.halfWidth * 0.6;
    const impactY = ARENA.floorY - defender.height * 0.6;
    if (damage === 1) {
      this.particles.blockSpark(impactX, impactY);
      this.sound.block();
      return;
    }
    this.particles.hitSpark(impactX, impactY, attacker.def.accent, move.damage);
    this.sound.punch(move.damage);
    if (defender.health <= 0) {
      this.particles.koBurst(defender.x, ARENA.floorY - defender.height * 0.5);
      this.sound.ko();
      this.match.onKnockout(defender, attacker);
    }
  }

  startClicked() {
    const b = this.startButton;
    const m = this.input.mouse;
    if (m.clicked && m.x >= b.x && m.x <= b.x + b.w && m.y >= b.y && m.y <= b.y + b.h) {
      this.sound.unlock();
      this.sound.click();
      return true;
    }
    return false;
  }

  rematchClicked() {
    const b = this.rematchButton;
    const m = this.input.mouse;
    if (m.clicked && m.x >= b.x && m.x <= b.x + b.w && m.y >= b.y && m.y <= b.y + b.h) {
      this.sound.click();
      return true;
    }
    return false;
  }

  startFight() {
    this.sound.unlock();
    this.match.resetMatch();
    this.screen = 'fight';
    this.sound.roundStart();
  }
}

const canvas = document.getElementById('game');
canvas.width = ARENA.width;
canvas.height = ARENA.height;
const game = new Game(canvas);
window.__emberClash = game;
