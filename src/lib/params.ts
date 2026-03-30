export interface MandalaParams {
  seed: number;
  symmetry: number;
  layers: number;
  noiseScale: number;
  speed: number;
  particleCount: number;
  trailLength: number;
  colors: [string, string, string];
}

export interface MouseState {
  x: number;
  y: number;
  active: boolean;
  pressed: boolean;
}

export interface BurstState {
  x: number;
  y: number;
  frame: number;
  active: boolean;
}

export const DEFAULT_PARAMS: MandalaParams = {
  seed: 12345,
  symmetry: 8,
  layers: 4,
  noiseScale: 0.005,
  speed: 0.5,
  particleCount: 3000,
  trailLength: 8,
  colors: ["#e8845f", "#7caad6", "#a3b87a"],
};
