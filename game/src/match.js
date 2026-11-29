// The match: rounds, timer, banners and the winner. A match is best of
// three rounds; each round runs a 60-second timer, and a round ends on a
// KO or on time, where the fighter with more health takes it. The match
// owns the phase the screen shows — intro, fight, KO slow-mo, round end,
// match end — and the renderer reads it.

import { MATCH, FIXED_STEP } from './config.js';
import { Fighter, STATE } from './fighter.js';

export const PHASE = {
  INTRO: 'intro',
  FIGHT: 'fight',
  KO: 'ko',
  ROUND_END: 'roundEnd',
  MATCH_END: 'matchEnd',
};

export class Match {
  constructor() {
    this.p1 = new Fighter('kestrel', 420, 1);
    this.p2 = new Fighter('brine', 860, -1);
    this.round = 1;
    this.phase = PHASE.INTRO;
    this.phaseTime = 0;
    this.timer = MATCH.roundTimeSeconds;
    this.banner = 'ROUND 1';
    this.subBanner = 'First to 2 rounds';
    this.winner = null;
    this.lastHit = null;
  }

  resetMatch() {
    this.p1.roundsWon = 0;
    this.p2.roundsWon = 0;
    this.round = 1;
    this.winner = null;
    this.startRound();
  }

  startRound() {
    this.p1.reset(420, 1);
    this.p2.reset(860, -1);
    this.phase = PHASE.INTRO;
    this.phaseTime = 0;
    this.timer = MATCH.roundTimeSeconds;
    this.banner = `ROUND ${this.round}`;
    this.subBanner = this.round === 1 ? 'First to 2 rounds' : `${this.p1.def.name} ${this.p1.roundsWon} — ${this.p2.roundsWon} ${this.p2.def.name}`;
    this.lastHit = null;
  }

  update(dt) {
    this.phaseTime += dt;
    if (this.phase === PHASE.INTRO) {
      if (this.phaseTime >= MATCH.roundIntroSeconds) {
        this.phase = PHASE.FIGHT;
        this.phaseTime = 0;
        this.banner = 'FIGHT!';
        this.subBanner = '';
      }
      return;
    }
    if (this.phase === PHASE.FIGHT) {
      this.timer -= dt;
      if (this.timer <= 0) {
        this.timer = 0;
        this.endRound(this.p1.health === this.p2.health ? null : this.p1.health > this.p2.health ? this.p1 : this.p2, 'TIME UP');
      }
      return;
    }
    if (this.phase === PHASE.KO) {
      if (this.phaseTime >= MATCH.koSlowSeconds) {
        this.phase = PHASE.ROUND_END;
        this.phaseTime = 0;
      }
      return;
    }
    if (this.phase === PHASE.ROUND_END) {
      if (this.phaseTime >= MATCH.roundEndSeconds) {
        if (this.winner) {
          this.phase = PHASE.MATCH_END;
          this.phaseTime = 0;
        } else {
          this.round += 1;
          this.startRound();
        }
      }
    }
  }

  // A fighter's health hit zero: freeze the action, crown the round, and
  // check whether the match is over.
  onKnockout(loser, winner) {
    if (this.phase !== PHASE.FIGHT) return;
    this.phase = PHASE.KO;
    this.phaseTime = 0;
    this.banner = 'K.O.!';
    this.subBanner = `${winner.def.name} takes the round`;
    this.awardRound(winner);
  }

  endRound(winner, reason) {
    if (this.phase !== PHASE.FIGHT) return;
    if (!winner) {
      this.phase = PHASE.ROUND_END;
      this.phaseTime = 0;
      this.banner = 'DRAW';
      this.subBanner = 'Nobody takes the round';
      return;
    }
    this.phase = PHASE.KO;
    this.phaseTime = 0;
    this.banner = reason;
    this.subBanner = `${winner.def.name} takes the round`;
    this.awardRound(winner);
  }

  awardRound(winner) {
    winner.roundsWon += 1;
    winner.setState(STATE.WIN);
    if (winner.roundsWon >= MATCH.roundsToWin) {
      this.winner = winner;
    }
  }

  get fighting() {
    return this.phase === PHASE.FIGHT;
  }
}
