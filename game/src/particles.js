// Hit sparks, dust and KO bursts. Particles are pure feedback: a spark
// star at the point of impact, dust where feet land, and a slow ring when
// a fighter goes down. Nothing here touches the rules.

import { ARENA } from './config.js';

function randomSpread() {
  return (Math.random() - 0.5) * 2;
}

export class Particles {
  constructor() {
    this.sparks = [];
    this.dust = [];
    this.rings = [];
  }

  hitSpark(x, y, color, power) {
    const count = power >= 14 ? 16 : 10;
    for (let i = 0; i < count; i += 1) {
      this.sparks.push({
        x,
        y,
        vx: randomSpread() * 420,
        vy: randomSpread() * 420 - 80,
        life: 0.28 + Math.random() * 0.14,
        age: 0,
        size: 2 + Math.random() * 4,
        color,
      });
    }
    this.rings.push({ x, y, radius: 6, life: 0.3, age: 0, color });
  }

  blockSpark(x, y) {
    for (let i = 0; i < 6; i += 1) {
      this.sparks.push({
        x,
        y,
        vx: randomSpread() * 200,
        vy: randomSpread() * 200,
        life: 0.2,
        age: 0,
        size: 2 + Math.random() * 2,
        color: '#9fd8ff',
      });
    }
  }

  footDust(x) {
    this.dust.push({
      x: x + randomSpread() * 18,
      y: ARENA.floorY,
      vx: randomSpread() * 40,
      vy: -30 - Math.random() * 40,
      life: 0.45,
      age: 0,
      size: 3 + Math.random() * 4,
    });
  }

  koBurst(x, y) {
    for (let i = 0; i < 26; i += 1) {
      this.sparks.push({
        x,
        y,
        vx: randomSpread() * 560,
        vy: randomSpread() * 560 - 160,
        life: 0.5 + Math.random() * 0.3,
        age: 0,
        size: 3 + Math.random() * 5,
        color: i % 3 === 0 ? '#ffd166' : i % 3 === 1 ? '#e5484d' : '#ffffff',
      });
    }
    this.rings.push({ x, y, radius: 10, life: 0.6, age: 0, color: '#ffd166' });
  }

  update(dt) {
    for (const list of [this.sparks, this.dust]) {
      for (const p of list) {
        p.age += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 900 * dt;
      }
    }
    for (const ring of this.rings) {
      ring.age += dt;
      ring.radius += 320 * dt;
    }
    this.sparks = this.sparks.filter((p) => p.age < p.life);
    this.dust = this.dust.filter((p) => p.age < p.life);
    this.rings = this.rings.filter((r) => r.age < r.life);
  }

  clear() {
    this.sparks = [];
    this.dust = [];
    this.rings = [];
  }
}
