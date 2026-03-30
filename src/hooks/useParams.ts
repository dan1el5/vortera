"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { MandalaParams, DEFAULT_PARAMS } from "@/lib/params";

// Deterministic seeded random for generating palettes
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function snap(value: number, step: number): number {
  return Math.round(value / step) * step;
}

function generateFromSeed(seed: number): Omit<MandalaParams, "seed"> {
  const rand = seededRandom(seed);

  // Palette — HSL harmony
  const baseHue = rand() * 360;
  const spread = 30 + rand() * 90;
  const sat = 50 + rand() * 30;
  const lit = 55 + rand() * 15;
  const colors: [string, string, string] = [
    hslToHex(baseHue % 360, sat, lit),
    hslToHex((baseHue + spread) % 360, sat - 5, lit + 5),
    hslToHex((baseHue + spread * 2) % 360, sat - 10, lit - 5),
  ];

  // Structure — ranges tuned for good-looking mandalas
  const symmetry = Math.floor(4 + rand() * 14);                // 4-17
  const layers = Math.floor(2 + rand() * 5);                   // 2-6
  const particleCount = snap(1000 + rand() * 1000, 500);       // 1000-2000

  // Motion — avoid extremes
  const noiseScale = snap(0.002 + rand() * 0.01, 0.001);       // 0.002-0.012
  const speed = snap(0.3 + rand() * 1.2, 0.1);                 // 0.3-1.5
  const trailLength = Math.floor(4 + rand() * 12);             // 4-15

  return { symmetry, layers, particleCount, noiseScale, speed, trailLength, colors };
}

export function useParams() {
  const [params, setParams] = useState<MandalaParams>({ ...DEFAULT_PARAMS });

  // Randomize seed on first client mount
  const initialized = useRef(false);
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    const seed = Math.floor(Math.random() * 999999) + 1;
    setParams({ seed, ...generateFromSeed(seed) });
  }, []);

  const updateParam = useCallback(
    <K extends keyof MandalaParams>(key: K, value: MandalaParams[K]) => {
      setParams((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const updateColor = useCallback((index: 0 | 1 | 2, value: string) => {
    setParams((prev) => {
      const colors = [...prev.colors] as [string, string, string];
      colors[index] = value;
      return { ...prev, colors };
    });
  }, []);

  const setSeed = useCallback((seed: number) => {
    setParams({ seed, ...generateFromSeed(seed) });
  }, []);

  const reset = useCallback(() => {
    setParams({ ...DEFAULT_PARAMS });
  }, []);

  return { params, updateParam, updateColor, setSeed, reset };
}
