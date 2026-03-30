import type p5 from "p5";
import { MandalaParams, MouseState, BurstState } from "@/lib/params";

interface Particle {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  colorIndex: number;
  layer: number;
  life: number;
  maxLife: number;
  weight: number;
  orbitSpeed: number;
}

interface Rgb {
  r: number;
  g: number;
  b: number;
}

function hexToRgb(hex: string): Rgb {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return { r, g, b };
}

export function createMandalaSketch(
  getParams: () => MandalaParams,
  getMouse: () => MouseState,
  getBurst: () => BurstState,
  onReady: (p: p5) => void
) {
  return (p: p5) => {
    let particles: Particle[] = [];
    let params: MandalaParams;
    let cx: number;
    let cy: number;
    let maxRadius: number;
    let currentSeed = 0;
    let currentLayers = 0;

    // Cached values recomputed when params change
    let cachedColors: Rgb[] = [];
    let cachedColorHexes: string[] = [];
    let symCos: Float64Array = new Float64Array(0);
    let symSin: Float64Array = new Float64Array(0);
    let cachedSymmetry = 0;

    const BG = { r: 6, g: 6, b: 8 };

    function cacheSymmetry(sym: number) {
      if (sym === cachedSymmetry) return;
      cachedSymmetry = sym;
      symCos = new Float64Array(sym);
      symSin = new Float64Array(sym);
      const step = (Math.PI * 2) / sym;
      for (let s = 0; s < sym; s++) {
        symCos[s] = Math.cos(step * s);
        symSin[s] = Math.sin(step * s);
      }
    }

    function cacheColors(colors: string[]) {
      if (
        colors[0] === cachedColorHexes[0] &&
        colors[1] === cachedColorHexes[1] &&
        colors[2] === cachedColorHexes[2]
      )
        return;
      cachedColorHexes = [...colors];
      cachedColors = colors.map(hexToRgb);
    }

    function initializeSystem() {
      params = getParams();
      cx = p.width / 2;
      cy = p.height / 2;
      maxRadius = Math.min(p.width / 2, p.height / 2) * 0.85;

      currentSeed = params.seed;
      currentLayers = params.layers;

      p.randomSeed(params.seed);
      p.noiseSeed(params.seed);

      cacheSymmetry(params.symmetry);
      cacheColors(params.colors);

      particles = [];
      for (let i = 0; i < params.particleCount; i++) {
        particles.push(createParticle());
      }

      p.background(BG.r, BG.g, BG.b);
    }

    function createParticle(): Particle {
      const layer = Math.floor(p.random(params.layers));
      const layerMin = (maxRadius / params.layers) * layer;
      const layerMax = (maxRadius / params.layers) * (layer + 1);
      const radius = p.random(layerMin + 8, layerMax - 8);
      const angle = p.random(p.TWO_PI);
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;

      return {
        x,
        y,
        prevX: x,
        prevY: y,
        colorIndex: Math.floor(p.random(3)),
        layer,
        life: 0,
        maxLife: Math.floor(p.random(120, 500)),
        weight: p.random(0.4, 1.6),
        orbitSpeed: p.random(0.3, 1.0) * (p.random() > 0.5 ? 1 : -1),
      };
    }

    // Reduced from 3 noise calls to 1 — major perf win
    function getFlowAngle(
      x: number,
      y: number,
      time: number,
      layer: number
    ): number {
      const ddx = x - cx;
      const ddy = y - cy;
      const dist = Math.sqrt(ddx * ddx + ddy * ddy);
      const baseAngle = Math.atan2(ddy, ddx);

      const ns = params.noiseScale;
      const n1 = p.noise(x * ns + layer * 50, y * ns, time * 0.15);

      const tangent = baseAngle + p.HALF_PI;
      const breathe = Math.sin(time * 0.5 + layer * 1.2) * 0.15;
      const radialPull = baseAngle * breathe;

      const orbitStrength = 0.75;
      const noiseAngle = (n1 - 0.5) * p.PI * 1.4;

      const distNorm = dist / maxRadius;
      const tightness = 1 - distNorm * 0.3;

      return (
        tangent * orbitStrength * tightness +
        noiseAngle * (1 - orbitStrength * 0.4) +
        radialPull
      );
    }

    p.setup = () => {
      const container = (p as unknown as { canvas: HTMLCanvasElement }).canvas
        ?.parentElement;
      const w = container ? container.clientWidth : p.windowWidth;
      const h = container ? container.clientHeight : p.windowHeight;
      const canvas = p.createCanvas(w, h);
      canvas.style("display", "block");
      initializeSystem();
      onReady(p);
    };

    p.draw = () => {
      params = getParams();
      const mouse = getMouse();
      const burst = getBurst();

      // Cache symmetry & colors when they change
      cacheSymmetry(params.symmetry);
      cacheColors(params.colors);

      cx = p.width / 2;

      cy = p.height / 2;

      // Reinitialize on seed or layer changes
      if (params.seed !== currentSeed || params.layers !== currentLayers) {
        currentSeed = params.seed;
        currentLayers = params.layers;
        p.randomSeed(params.seed);
        p.noiseSeed(params.seed);
        p.background(BG.r, BG.g, BG.b);
        particles = [];
        for (let i = 0; i < params.particleCount; i++) {
          particles.push(createParticle());
        }
      }

      const time = p.frameCount * params.speed * 0.008;

      // Fade overlay for trails
      p.noStroke();
      const fadeAlpha = p.map(params.trailLength, 2, 20, 40, 6);
      p.fill(BG.r, BG.g, BG.b, fadeAlpha);
      p.rect(0, 0, p.width, p.height);

      // Adjust particle count dynamically
      while (particles.length < params.particleCount) {
        particles.push(createParticle());
      }
      if (particles.length > params.particleCount) {
        particles.length = params.particleCount;
      }

      // Pre-check mouse/burst state to avoid per-particle branching
      const mouseActive = mouse.active;
      const mouseX = mouse.x;
      const mouseY = mouse.y;
      const mouseForce = mouse.pressed ? 2.0 : 0.3;
      const influenceRadius = maxRadius * 0.35;
      const influenceRadiusSq = influenceRadius * influenceRadius;

      const burstActive = burst.active;
      const burstAge = burstActive ? p.frameCount - burst.frame : 999;
      const burstRadius = maxRadius * 0.6;
      const burstRadiusSq = burstRadius * burstRadius;
      const burstDecay =
        burstAge < 45 ? Math.pow(1 - burstAge / 45, 2) : 0;

      const sym = params.symmetry;

      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        pt.prevX = pt.x;
        pt.prevY = pt.y;
        pt.life++;

        if (pt.life > pt.maxLife) {
          particles[i] = createParticle();
          continue;
        }

        const angle = getFlowAngle(pt.x, pt.y, time, pt.layer);
        const v =
          params.speed *
          pt.orbitSpeed *
          (0.6 + 0.4 * Math.sin(pt.layer * 0.9));

        let dx = Math.cos(angle) * v;
        let dy = Math.sin(angle) * v;

        // Mouse gravitational influence (use squared distance to skip sqrt)
        if (mouseActive) {
          const mdx = mouseX - pt.x;
          const mdy = mouseY - pt.y;
          const mDistSq = mdx * mdx + mdy * mdy;

          if (mDistSq < influenceRadiusSq && mDistSq > 1) {
            const mDist = Math.sqrt(mDistSq);
            const falloff = Math.pow(1 - mDist / influenceRadius, 2);
            dx += (mdx / mDist) * falloff * mouseForce;
            dy += (mdy / mDist) * falloff * mouseForce;
          }
        }

        // Burst impulse
        if (burstAge < 45) {
          const bdx = pt.x - burst.x;
          const bdy = pt.y - burst.y;
          const bDistSq = bdx * bdx + bdy * bdy;

          if (bDistSq < burstRadiusSq && bDistSq > 1) {
            const bDist = Math.sqrt(bDistSq);
            const falloff = Math.pow(1 - bDist / burstRadius, 1.5);
            dx += (bdx / bDist) * falloff * burstDecay * 4.0;
            dy += (bdy / bDist) * falloff * burstDecay * 4.0;
          }
        }

        pt.x += dx;
        pt.y += dy;

        // Soft boundary (squared distance avoids sqrt)
        const bcx = pt.x - cx;
        const bcy = pt.y - cy;
        const distSq = bcx * bcx + bcy * bcy;
        if (distSq > maxRadius * maxRadius || distSq < 16) {
          particles[i] = createParticle();
          continue;
        }

        // Life-based fade
        const lifeNorm = pt.life / pt.maxLife;
        const fade =
          lifeNorm < 0.1
            ? lifeNorm / 0.1
            : lifeNorm > 0.8
              ? (1 - lifeNorm) / 0.2
              : 1;

        const col = cachedColors[pt.colorIndex];
        const alpha = fade * 160;

        p.stroke(col.r, col.g, col.b, alpha);
        p.strokeWeight(pt.weight);

        // Radial symmetry — using pre-computed trig
        const relX = pt.x - cx;
        const relY = pt.y - cy;
        const relPX = pt.prevX - cx;
        const relPY = pt.prevY - cy;

        for (let s = 0; s < sym; s++) {
          const cosA = symCos[s];
          const sinA = symSin[s];

          const rx = cx + relX * cosA - relY * sinA;
          const ry = cy + relX * sinA + relY * cosA;
          const rpx = cx + relPX * cosA - relPY * sinA;
          const rpy = cy + relPX * sinA + relPY * cosA;

          p.line(rpx, rpy, rx, ry);

          // Mirror reflection
          p.line(cx - (rpx - cx), rpy, cx - (rx - cx), ry);
        }
      }

      // Center glow
      if (p.frameCount % 3 === 0) {
        const pulse = 3 + Math.sin(time * 3) * 1.5;
        const col = cachedColors[0];
        p.noStroke();
        p.fill(col.r, col.g, col.b, 15);
        p.ellipse(cx, cy, pulse * 3, pulse * 3);
        p.fill(col.r, col.g, col.b, 40);
        p.ellipse(cx, cy, pulse, pulse);
      }
    };

    p.windowResized = () => {
      const container = (p as unknown as { canvas: HTMLCanvasElement }).canvas
        ?.parentElement;
      const w = container ? container.clientWidth : p.windowWidth;
      const h = container ? container.clientHeight : p.windowHeight;
      p.resizeCanvas(w, h);
      initializeSystem();
    };
  };
}
