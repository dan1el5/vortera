"use client";

import { useEffect, useRef, useCallback } from "react";
import type p5Type from "p5";
import { MandalaParams, MouseState, BurstState } from "@/lib/params";
import { createMandalaSketch } from "@/sketches/mandala";

interface CanvasProps {
  params: MandalaParams;
  p5InstanceRef: React.MutableRefObject<p5Type | null>;
  mouseRef: React.MutableRefObject<MouseState>;
  burstRef: React.MutableRefObject<BurstState>;
  controlsVisible: boolean;
  panelWidth: number;
  isMobile: boolean;
}

export function Canvas({
  params,
  p5InstanceRef,
  mouseRef,
  burstRef,
  controlsVisible,
  panelWidth,
  isMobile,
}: CanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const paramsRef = useRef(params);
  const sketchRef = useRef<p5Type | null>(null);

  paramsRef.current = params;

  const handleReady = useCallback(
    (p: p5Type) => {
      p5InstanceRef.current = p;
    },
    [p5InstanceRef]
  );

  useEffect(() => {
    if (!containerRef.current) return;

    let instance: p5Type | null = null;

    import("p5").then((mod) => {
      const p5 = mod.default;
      if (!containerRef.current) return;
      const sketch = createMandalaSketch(
        () => paramsRef.current,
        () => mouseRef.current,
        () => burstRef.current,
        handleReady
      );
      instance = new p5(sketch, containerRef.current);
      sketchRef.current = instance;
    });

    return () => {
      if (instance) {
        instance.remove();
        sketchRef.current = null;
        p5InstanceRef.current = null;
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Force seed reset on the p5 instance directly (safety net)
  useEffect(() => {
    const instance = sketchRef.current;
    if (!instance) return;
    instance.randomSeed(params.seed);
    instance.noiseSeed(params.seed);
    instance.background(6, 6, 8);
  }, [params.seed]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      mouseRef.current.x = e.clientX - rect.left;
      mouseRef.current.y = e.clientY - rect.top;
      mouseRef.current.active = true;
    },
    [mouseRef]
  );

  const handleMouseDown = useCallback(() => {
    mouseRef.current.pressed = true;
  }, [mouseRef]);

  const handleMouseUp = useCallback(() => {
    mouseRef.current.pressed = false;
  }, [mouseRef]);

  const handleMouseLeave = useCallback(() => {
    mouseRef.current.active = false;
    mouseRef.current.pressed = false;
  }, [mouseRef]);

  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const instance = sketchRef.current;
      if (!instance) return;
      burstRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        frame: instance.frameCount,
        active: true,
      };
    },
    [burstRef]
  );

  // Touch handlers
  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length !== 1) return;
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const touch = e.touches[0];
      mouseRef.current.x = touch.clientX - rect.left;
      mouseRef.current.y = touch.clientY - rect.top;
      mouseRef.current.active = true;
      mouseRef.current.pressed = true;
    },
    [mouseRef]
  );

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length !== 1) return;
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const touch = e.touches[0];
      mouseRef.current.x = touch.clientX - rect.left;
      mouseRef.current.y = touch.clientY - rect.top;
      mouseRef.current.active = true;
      mouseRef.current.pressed = true;

      // Double-tap detection for burst
      const now = Date.now();
      const lastTap = (handleTouchStart as unknown as { lastTap?: number }).lastTap || 0;
      if (now - lastTap < 300) {
        const instance = sketchRef.current;
        if (instance) {
          burstRef.current = {
            x: touch.clientX - rect.left,
            y: touch.clientY - rect.top,
            frame: instance.frameCount,
            active: true,
          };
        }
      }
      (handleTouchStart as unknown as { lastTap: number }).lastTap = now;
    },
    [controlsVisible, mouseRef, burstRef]
  );

  const handleTouchEnd = useCallback(() => {
    mouseRef.current.active = false;
    mouseRef.current.pressed = false;
  }, [mouseRef]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 transition-transform duration-500"
      style={{
        transform: controlsVisible && !isMobile ? `translateX(${panelWidth / 2}px)` : 'translateX(0)',
        transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      onMouseMove={handleMouseMove}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      onDoubleClick={handleDoubleClick}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    />
  );
}
