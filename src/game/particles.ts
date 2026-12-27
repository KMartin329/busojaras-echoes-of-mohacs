import { dist } from '../engine/math';
import {
  BONFIRE_X,
  BONFIRE_Y,
  FloatingText,
  Footprint,
  Particle,
  RIVER_SHORE_X,
  SpringBlossom,
  StoneBrazier,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './types';

/**
 * Self-contained visual particle, footprint, spring blossom, and floating-text system.
 */
export class ParticleSystem {
  public particles: Particle[] = [];
  public footprints: Footprint[] = [];
  public floatingTexts: FloatingText[] = [];
  public blossoms: SpringBlossom[] = [];

  private footprintTimer = 0;
  private footprintLeft = true;

  public reset(): void {
    this.particles = [];
    this.footprints = [];
    this.floatingTexts = [];
    this.footprintTimer = 0;
    this.initBlossoms();
  }

  public initBlossoms(): void {
    this.blossoms = [];
    const petalColors = ['#ffd6e0', '#fff0b3', '#ffb3c6', '#ffe066', '#e6f5b0'];
    for (let i = 0; i < 72; i++) {
      const a = (i * 2.39996) % (Math.PI * 2);
      const r = 82 + Math.sqrt(i / 72) * 410;
      const bx = BONFIRE_X + Math.cos(a) * r;
      const by = BONFIRE_Y + Math.sin(a) * r * 0.72;
      if (bx > 70 && bx < RIVER_SHORE_X - 45 && by > 65 && by < WORLD_HEIGHT - 65) {
        this.blossoms.push({
          x: bx,
          y: by,
          color: petalColors[i % petalColors.length],
          size: 5 + (i % 4) * 1.8,
          bloom: 0,
          petals: 5 + (i % 2),
          angle: a,
        });
      }
    }
  }

  public recordStep(dt: number, x: number, y: number, vx: number, vy: number): void {
    const speedMag = Math.hypot(vx, vy);
    if (speedMag <= 25) return;
    this.footprintTimer += dt * (speedMag / 55);
    if (this.footprintTimer >= 1) {
      this.footprintTimer = 0;
      const moveAng = Math.atan2(vy, vx);
      const side = this.footprintLeft ? 1 : -1;
      this.footprintLeft = !this.footprintLeft;
      this.footprints.push({
        x: x + Math.cos(moveAng + Math.PI / 2) * 7 * side,
        y: y + 12 + Math.sin(moveAng + Math.PI / 2) * 5 * side,
        angle: moveAng,
        alpha: 0.42,
        isLeft: this.footprintLeft,
      });
      if (this.footprints.length > 90) this.footprints.shift();
    }
  }

  public spawnAmbient(
    dt: number,
    bonfireRatio: number,
    visualThaw: number,
    braziers: StoneBrazier[]
  ): void {
    // Rising embers from central Máglya
    const emberChance = 0.35 + bonfireRatio * 0.55;
    if (Math.random() < emberChance * dt * 60) {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * 24;
      this.particles.push({
        x: BONFIRE_X + Math.cos(angle) * r,
        y: BONFIRE_Y + Math.sin(angle) * r * 0.65 - 10,
        vx: (Math.random() - 0.5) * 32,
        vy: -36 - Math.random() * 58,
        size: 2.2 + Math.random() * 3.4,
        color: Math.random() < 0.5 ? '#ffbe44' : '#ff6b35',
        alpha: 0.95,
        life: 0,
        maxLife: 1.0 + Math.random() * 0.9,
        kind: 'ember',
        rotation: 0,
        vRot: 0,
      });
    }

    // Lit brazier embers
    for (const b of braziers) {
      if (b.lit && Math.random() < 0.16 * dt * 60) {
        this.particles.push({
          x: b.x + (Math.random() - 0.5) * 14,
          y: b.y - 10,
          vx: (Math.random() - 0.5) * 18,
          vy: -28 - Math.random() * 32,
          size: 2 + Math.random() * 2.2,
          color: '#ffaa44',
          alpha: 0.9,
          life: 0,
          maxLife: 0.8 + Math.random() * 0.5,
          kind: 'ember',
          rotation: 0,
          vRot: 0,
        });
      }
    }

    // Drifting February snowflakes (dwindle as Spring Thaw approaches 100%)
    const snowRate = Math.max(0.04, 1 - visualThaw * 0.95);
    if (Math.random() < snowRate * 0.55 * dt * 60) {
      this.particles.push({
        x: Math.random() * (WORLD_WIDTH + 120),
        y: -10,
        vx: -28 - Math.random() * 35,
        vy: 38 + Math.random() * 44,
        size: 1.6 + Math.random() * 2.6,
        color: '#dceeff',
        alpha: 0.55 + Math.random() * 0.35,
        life: 0,
        maxLife: 6.5,
        kind: 'snow',
        rotation: 0,
        vRot: 0,
      });
    }
  }

  public spawnSpringPetal(): void {
    const petalColors = ['#ffd6e0', '#ffe066', '#ffb3c6', '#fff3c4', '#c5f2b3'];
    this.particles.push({
      x: Math.random() * WORLD_WIDTH,
      y: -12,
      vx: -24 - Math.random() * 40,
      vy: 45 + Math.random() * 55,
      size: 5 + Math.random() * 5,
      color: petalColors[Math.floor(Math.random() * petalColors.length)],
      alpha: 0.95,
      life: 0,
      maxLife: 4.5,
      kind: 'petal',
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 4,
    });
  }

  public spawnRing(
    x: number,
    y: number,
    count: number,
    color: string,
    kind: Particle['kind'],
    speed: number
  ): void {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const spd = speed * (0.45 + Math.random() * 0.75);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 2.5 + Math.random() * 3.8,
        color,
        alpha: 1,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.45,
        kind,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 8,
      });
    }
  }

  public spawnTrail(x: number, y: number, color: string, kind: Particle['kind']): void {
    this.particles.push({
      x: x + (Math.random() - 0.5) * 8,
      y: y + (Math.random() - 0.5) * 8,
      vx: (Math.random() - 0.5) * 20,
      vy: (Math.random() - 0.5) * 20,
      size: 2.4 + Math.random() * 2.2,
      color,
      alpha: 0.85,
      life: 0,
      maxLife: 0.35 + Math.random() * 0.2,
      kind,
      rotation: 0,
      vRot: 0,
    });
  }

  public addFloatingText(
    x: number,
    y: number,
    text: string,
    color: string,
    scale = 1
  ): void {
    this.floatingTexts.push({
      x,
      y,
      vy: -42,
      text,
      color,
      scale,
      life: 0,
      maxLife: 1.05,
    });
  }

  public updateParticles(dt: number, worldTime: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life += dt;
      if (pt.kind === 'snow' || pt.kind === 'petal') {
        pt.x += (pt.vx + Math.sin(worldTime * 2 + i) * 18) * dt;
        pt.y += pt.vy * dt;
      } else {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= Math.pow(0.18, dt);
        pt.vy *= Math.pow(0.18, dt);
      }
      pt.rotation += pt.vRot * dt;
      if (pt.life >= pt.maxLife || pt.y > WORLD_HEIGHT + 24 || pt.x < -40) {
        this.particles.splice(i, 1);
      }
    }
    if (this.particles.length > 360) {
      this.particles.splice(0, this.particles.length - 360);
    }
  }

  public updateFootprints(dt: number): void {
    for (let i = this.footprints.length - 1; i >= 0; i--) {
      this.footprints[i].alpha -= dt * 0.045;
      if (this.footprints[i].alpha <= 0) {
        this.footprints.splice(i, 1);
      }
    }
  }

  public updateBlossoms(dt: number, visualThaw: number): void {
    const thawRadius = 86 + visualThaw * 610;
    for (const fl of this.blossoms) {
      const d = dist(fl.x, fl.y, BONFIRE_X, BONFIRE_Y);
      if (d < thawRadius * 0.92 && visualThaw > 0.28) {
        fl.bloom = Math.min(1, fl.bloom + dt * 0.85);
      } else {
        fl.bloom = Math.max(0, fl.bloom - dt * 0.4);
      }
    }
  }

  public updateFloatingTexts(dt: number): void {
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life += dt;
      ft.y += ft.vy * dt;
      ft.vy *= Math.pow(0.35, dt);
      if (ft.life >= ft.maxLife) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }
}
