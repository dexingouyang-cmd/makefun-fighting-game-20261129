// Everything the eye sees: the dusk rooftop stage, the two fighters drawn
// from code (no image assets), the health bars and timer, the round banners,
// and the title and match-end screens. The canvas is a fixed 1280x720 and
// CSS scales it to the window.

import { ARENA } from './config.js';
import { STATE } from './fighter.js';
import { PHASE } from './match.js';

const W = ARENA.width;
const H = ARENA.height;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.shakeX = 0;
    this.shakeY = 0;
  }

  draw(game) {
    const ctx = this.ctx;
    ctx.save();
    if (game.physics.shakeFrames > 0) {
      const p = game.physics.shakePower;
      this.shakeX = (Math.random() - 0.5) * p;
      this.shakeY = (Math.random() - 0.5) * p;
      ctx.translate(this.shakeX, this.shakeY);
    }
    this.drawStage(ctx, game.time);
    if (game.screen === 'title') {
      this.drawTitle(ctx, game);
    } else {
      this.drawFighters(ctx, game.match);
      this.drawParticles(ctx, game.particles);
      this.drawHud(ctx, game.match);
      this.drawBanner(ctx, game.match);
      if (game.match.phase === PHASE.MATCH_END) this.drawMatchEnd(ctx, game);
    }
    ctx.restore();
  }

  drawStage(ctx, time) {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#1b1035');
    sky.addColorStop(0.55, '#57204a');
    sky.addColorStop(0.78, '#b5502e');
    sky.addColorStop(1, '#2a1420');
    ctx.fillStyle = sky;
    ctx.fillRect(-20, -20, W + 40, H + 40);

    // Low sun and drifting clouds.
    ctx.fillStyle = '#ffb454';
    ctx.beginPath();
    ctx.arc(1000, 300, 64, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 180, 84, 0.25)';
    ctx.beginPath();
    ctx.arc(1000, 300, 96, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    for (let i = 0; i < 3; i += 1) {
      const cx = ((time * 12 + i * 430) % 1400) - 60;
      ctx.beginPath();
      ctx.ellipse(cx, 120 + i * 46, 90, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant rooftops, then the arena roof the fighters stand on.
    ctx.fillStyle = '#241631';
    const roofs = [0, 130, 300, 470, 640, 820, 990, 1150];
    for (let i = 0; i < roofs.length; i += 1) {
      const rw = 150 + ((i * 53) % 70);
      ctx.fillRect(roofs[i], 470 - (i % 3) * 26, rw, 200);
      ctx.fillRect(roofs[i] + 30, 440 - (i % 3) * 26, 26, 40);
    }
    ctx.fillStyle = '#3a2b4d';
    ctx.fillRect(-20, ARENA.floorY, W + 40, H - ARENA.floorY);
    ctx.fillStyle = '#4a3560';
    ctx.fillRect(-20, ARENA.floorY, W + 40, 10);
    ctx.fillStyle = 'rgba(255, 180, 84, 0.16)';
    ctx.fillRect(-20, ARENA.floorY + 10, W + 40, 4);

    // Paper lanterns strung high across the roof, clear of the health bars.
    ctx.strokeStyle = 'rgba(20, 10, 30, 0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 28);
    ctx.quadraticCurveTo(W / 2, 66, W, 28);
    ctx.stroke();
    const lanternColors = ['#e5484d', '#ffb454', '#2aa198'];
    for (let i = 0; i < 7; i += 1) {
      const lx = 90 + i * 183;
      const sag = 28 + Math.sin((lx / W) * Math.PI) * 30;
      ctx.fillStyle = lanternColors[i % 3];
      ctx.beginPath();
      ctx.ellipse(lx, sag + 16, 12, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(lx - 2, sag + 28, 4, 6);
    }
  }

  drawFighter(ctx, f) {
    const def = f.def;
    const dir = f.facing;
    const bob = f.state === STATE.IDLE || f.state === STATE.WALK ? Math.sin(f.animTime * 6) * 3 : 0;
    const crouch = f.state === STATE.BLOCK || f.state === STATE.BLOCKSTUN ? 14 : 0;
    const lean = f.state === STATE.HITSTUN ? -dir * 0.28 : f.state === STATE.WIN ? -0.12 : 0;
    const down = f.state === STATE.KO;
    const feetY = f.y;
    const topY = f.y - f.height + bob * 0.4 - crouch * 0.4;

    ctx.save();
    ctx.translate(f.x, feetY);
    ctx.rotate(lean);
    ctx.scale(dir, 1);

    if (down) {
      // Lying flat on the roof: body along the ground, head at one end,
      // crest drooped, a dizzy swirl above the head.
      ctx.fillStyle = def.dark;
      roundRect(ctx, -f.height * 0.42, -26, f.height * 0.72, 28, 12);
      ctx.fill();
      ctx.fillStyle = def.body;
      ctx.beginPath();
      ctx.arc(f.height * 0.38, -13, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = def.trim;
      ctx.beginPath();
      ctx.moveTo(f.height * 0.38 - 10, -26);
      ctx.lineTo(f.height * 0.38 + 14, -30);
      ctx.lineTo(f.height * 0.38 - 2, -14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = def.accent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(f.height * 0.38, -40, 7, f.animTime, f.animTime + Math.PI * 1.4);
      ctx.stroke();
      ctx.restore();
      return;
    }

    const h = f.height - crouch;
    const w = f.width;
    const hipY = -h * 0.42;
    const shoulderY = -h * 0.78;
    const headY = -h * 0.92;

    // Legs: walk cycle steps, jump tucks them, block plants them wide.
    // A round kick extends the lead leg forward instead.
    const step = f.state === STATE.WALK ? Math.sin(f.animTime * 12) * 12 : 0;
    ctx.strokeStyle = def.dark;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    const kicking = f.attack && f.attack.id === 'kick' && f.attackPhase() === 'active';
    ctx.beginPath();
    ctx.moveTo(0, hipY);
    if (kicking) ctx.lineTo(f.attack.range * 0.62, hipY + 4);
    else ctx.lineTo(-10 + step, 0);
    ctx.moveTo(0, hipY);
    ctx.lineTo(12 - step, 0);
    ctx.stroke();

    // Torso: lean forward in attack, upright otherwise.
    const torsoLean = f.state === STATE.ATTACK ? 0.22 : 0.05;
    ctx.fillStyle = def.body;
    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(torsoLean);
    roundRect(ctx, -w * 0.32, shoulderY - hipY, w * 0.64, h * 0.5, 10);
    ctx.fill();
    // Belt and chest mark.
    ctx.fillStyle = def.dark;
    ctx.fillRect(-w * 0.32, shoulderY - hipY + h * 0.32, w * 0.64, 8);
    ctx.fillStyle = def.accent;
    ctx.beginPath();
    ctx.arc(0, shoulderY - hipY + h * 0.18, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Head with each fighter's crest: Kestrel's swept wing, Brine's wave.
    ctx.fillStyle = def.body;
    ctx.beginPath();
    ctx.arc(6, headY, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = def.trim;
    if (def.id === 'kestrel') {
      ctx.beginPath();
      ctx.moveTo(-8, headY - 12);
      ctx.lineTo(26, headY - 26);
      ctx.lineTo(14, headY - 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = def.accent;
      ctx.beginPath();
      ctx.moveTo(20, headY - 4);
      ctx.lineTo(34, headY - 2);
      ctx.lineTo(20, headY + 4);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(-12, headY - 8);
      ctx.quadraticCurveTo(4, headY - 30, 22, headY - 10);
      ctx.quadraticCurveTo(8, headY - 16, -12, headY - 8);
      ctx.closePath();
      ctx.fill();
    }
    // Eye.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(13, headY - 2, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1025';
    ctx.beginPath();
    ctx.arc(14.5, headY - 2, 1.6, 0, Math.PI * 2);
    ctx.fill();

    this.drawArms(ctx, f, shoulderY, hipY);
    ctx.restore();
  }

  drawArms(ctx, f, shoulderY, hipY) {
    const def = f.def;
    const phase = f.attack ? f.attackPhase() : null;
    let reach = 0;
    let raised = 0;
    if (phase === 'startup') {
      reach = -8;
      raised = -6;
    } else if (phase === 'active') {
      reach = f.attack.range * 0.72;
      raised = f.attack.id === 'uppercut' ? -34 : 0;
    } else if (phase === 'recovery') {
      reach = 10;
    } else if (f.state === STATE.BLOCK || f.state === STATE.BLOCKSTUN) {
      reach = 6;
      raised = -4;
    } else if (f.state === STATE.WIN) {
      raised = -46;
    } else if (f.state === STATE.HITSTUN) {
      raised = 10;
    }
    const guardBob = f.state === STATE.IDLE ? Math.sin(f.animTime * 6) * 2 : 0;

    ctx.strokeStyle = def.body;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    // Rear arm guards the body.
    ctx.beginPath();
    ctx.moveTo(-4, shoulderY + 8);
    ctx.lineTo(8, shoulderY + 26 + guardBob);
    ctx.stroke();
    // Lead arm: the one that strikes.
    ctx.beginPath();
    ctx.moveTo(4, shoulderY + 4);
    if (raised < -20) {
      ctx.lineTo(16 + reach * 0.4, shoulderY - 30);
    } else {
      ctx.lineTo(18 + reach, shoulderY + 12 + raised + guardBob);
    }
    ctx.stroke();
    // Fist.
    ctx.fillStyle = def.dark;
    ctx.beginPath();
    if (raised < -20) ctx.arc(16 + reach * 0.4, shoulderY - 34, 8, 0, Math.PI * 2);
    else ctx.arc(20 + reach, shoulderY + 12 + raised + guardBob, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  drawFighters(ctx, match) {
    this.drawFighter(ctx, match.p1);
    this.drawFighter(ctx, match.p2);
  }

  drawParticles(ctx, particles) {
    for (const d of particles.dust) {
      ctx.fillStyle = `rgba(200, 180, 160, ${0.5 * (1 - d.age / d.life)})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const r of particles.rings) {
      ctx.strokeStyle = r.color;
      ctx.globalAlpha = 1 - r.age / r.life;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    for (const s of particles.sparks) {
      const a = 1 - s.age / s.life;
      ctx.fillStyle = s.color;
      ctx.globalAlpha = a;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(Math.atan2(s.vy, s.vx));
      ctx.fillRect(-s.size, -1.5, s.size * 2, 3);
      ctx.fillRect(-1.5, -s.size, 3, s.size * 2);
      ctx.restore();
      ctx.globalAlpha = 1;
    }
  }

  drawHealthBar(ctx, x, y, width, health, alignRight, color, dark) {
    ctx.fillStyle = 'rgba(10, 6, 18, 0.75)';
    roundRect(ctx, x - 4, y - 4, width + 8, 26, 6);
    ctx.fill();
    const inner = width * (health / 100);
    ctx.fillStyle = dark;
    ctx.fillRect(x, y, width, 18);
    ctx.fillStyle = health > 30 ? color : '#ff5d5d';
    if (alignRight) ctx.fillRect(x + width - inner, y, inner, 18);
    else ctx.fillRect(x, y, inner, 18);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(x, y, width, 4);
  }

  drawHud(ctx, match) {
    const p1 = match.p1;
    const p2 = match.p2;
    ctx.textBaseline = 'alphabetic';
    // Names and round pips.
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(p1.def.name, 44, 62);
    ctx.textAlign = 'right';
    ctx.fillText(p2.def.name, W - 44, 62);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = p1.def.trim;
    ctx.textAlign = 'left';
    ctx.fillText(p1.def.title, 44, 86);
    ctx.fillStyle = p2.def.trim;
    ctx.textAlign = 'right';
    ctx.fillText(p2.def.title, W - 44, 86);
    for (let i = 0; i < 2; i += 1) {
      ctx.fillStyle = i < p1.roundsWon ? '#ffd166' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(52 + i * 22, 100, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i < p2.roundsWon ? '#ffd166' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(W - 52 - i * 22, 100, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    this.drawHealthBar(ctx, 44, 108, 480, p1.health, false, p1.def.body, p1.def.dark);
    this.drawHealthBar(ctx, W - 44 - 480, 108, 480, p2.health, true, p2.def.body, p2.def.dark);

    // Timer in the middle.
    ctx.fillStyle = 'rgba(10, 6, 18, 0.75)';
    ctx.beginPath();
    ctx.arc(W / 2, 122, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(W / 2, 122, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(Math.ceil(match.timer)), W / 2, 133);

    // Round label under the timer.
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`ROUND ${match.round}`, W / 2, 176);
  }

  drawBanner(ctx, match) {
    if (match.phase === PHASE.FIGHT && match.phaseTime > 1.2) return;
    if (match.phase !== PHASE.INTRO && match.phase !== PHASE.FIGHT && match.phase !== PHASE.KO && match.phase !== PHASE.ROUND_END) return;
    const t = Math.min(1, match.phaseTime * 4);
    const scale = 0.7 + 0.3 * t;
    const alpha = Math.min(1, match.phaseTime * 5);
    ctx.save();
    ctx.translate(W / 2, 330);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.font = '900 96px system-ui, sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#1a1025';
    ctx.strokeText(match.banner, 0, 0);
    ctx.fillStyle = match.banner === 'K.O.!' ? '#ff5d5d' : '#ffffff';
    ctx.fillText(match.banner, 0, 0);
    if (match.subBanner) {
      ctx.font = '600 24px system-ui, sans-serif';
      ctx.fillStyle = '#ffd166';
      ctx.fillText(match.subBanner, 0, 44);
    }
    ctx.restore();
  }

  drawTitle(ctx, game) {
    ctx.fillStyle = 'rgba(12, 6, 24, 0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = '700 30px system-ui, sans-serif';
    ctx.fillText('A  D U E L  O N  T H E  R O O F T O P S', W / 2, 118);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 120px system-ui, sans-serif';
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#1a1025';
    ctx.strokeText('EMBER CLASH', W / 2, 230);
    ctx.fillText('EMBER CLASH', W / 2, 230);
    ctx.font = '600 26px system-ui, sans-serif';
    ctx.fillStyle = '#ffb454';
    ctx.fillText('Two fighters. One roof. First to two rounds.', W / 2, 278);

    // The two fighters, posed.
    this.drawTitleFighter(ctx, game.match.p1, 380, 560, 1);
    this.drawTitleFighter(ctx, game.match.p2, 900, 560, -1);
    ctx.font = '900 64px system-ui, sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText('VS', W / 2, 560);

    // Controls.
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('P1 — KESTREL   A/D move · W jump · S block · F jab · G kick · R uppercut · T surge', W / 2, 636);
    ctx.fillText('P2 — BRINE   ←/→ move · ↑ jump · ↓ block · K jab · L kick · I uppercut · O surge', W / 2, 666);

    // Start button (mouse) and the keyboard hint.
    const btn = game.startButton;
    const hover = game.input.mouse.x >= btn.x && game.input.mouse.x <= btn.x + btn.w && game.input.mouse.y >= btn.y && game.input.mouse.y <= btn.y + btn.h;
    ctx.fillStyle = hover ? '#ffd166' : '#e5484d';
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 12);
    ctx.fill();
    ctx.fillStyle = '#1a1025';
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.fillText('START FIGHT', W / 2, btn.y + 40);
  }

  drawTitleFighter(ctx, f, x, y, facing) {
    const saved = { x: f.x, y: f.y, facing: f.facing, state: f.state, animTime: f.animTime };
    f.x = x;
    f.y = y;
    f.facing = facing;
    f.state = STATE.IDLE;
    f.animTime = 0.4;
    this.drawFighter(ctx, f);
    Object.assign(f, saved);
  }

  drawMatchEnd(ctx, game) {
    const match = game.match;
    const winner = match.winner;
    ctx.fillStyle = 'rgba(12, 6, 24, 0.6)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = '700 28px system-ui, sans-serif';
    ctx.fillText('M A T C H  P O I N T', W / 2, 200);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 92px system-ui, sans-serif';
    ctx.strokeStyle = '#1a1025';
    ctx.lineWidth = 10;
    ctx.strokeText(`${winner.def.name} WINS`, W / 2, 300);
    ctx.fillText(`${winner.def.name} WINS`, W / 2, 300);
    ctx.font = '600 24px system-ui, sans-serif';
    ctx.fillStyle = winner.def.trim;
    ctx.fillText(`${winner.def.title} takes the roof — ${winner.roundsWon} rounds to ${winner === match.p1 ? match.p2.roundsWon : match.p1.roundsWon}`, W / 2, 348);
    const btn = game.rematchButton;
    const hover = game.input.mouse.x >= btn.x && game.input.mouse.x <= btn.x + btn.w && game.input.mouse.y >= btn.y && game.input.mouse.y <= btn.y + btn.h;
    ctx.fillStyle = hover ? '#ffd166' : '#e5484d';
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 12);
    ctx.fill();
    ctx.fillStyle = '#1a1025';
    ctx.font = '900 28px system-ui, sans-serif';
    ctx.fillText('REMATCH', W / 2, btn.y + 38);
  }
}
