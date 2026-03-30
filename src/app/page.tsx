"use client";

import { useRef, useCallback, useState, useEffect } from "react";
import type p5Type from "p5";
import { Canvas } from "@/components/Canvas";
import { ControlOverlay } from "@/components/ControlOverlay";
import { useParams } from "@/hooks/useParams";
import type { MouseState, BurstState } from "@/lib/params";

const PANEL_WIDTH = 420;

export default function Home() {
  const { params, updateParam, updateColor, setSeed, reset } = useParams();
  const p5Ref = useRef<p5Type | null>(null);
  const mouseRef = useRef<MouseState>({
    x: 0,
    y: 0,
    active: false,
    pressed: false,
  });
  const burstRef = useRef<BurstState>({
    x: 0,
    y: 0,
    frame: 0,
    active: false,
  });
  const paramsRef = useRef(params);
  paramsRef.current = params;

  const [showControls, setShowControls] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [flash, setFlash] = useState<{ text: string; key: number } | null>(
    null
  );
  const flashCounter = useRef(0);

  const handleExport = useCallback(() => {
    const seed = paramsRef.current.seed;
    p5Ref.current?.saveCanvas(`vortera-${seed}`, "png");
  }, []);

  // Detect mobile viewport
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Dismiss intro hint on first interaction or after timeout
  useEffect(() => {
    const dismiss = () => setShowHint(false);
    window.addEventListener("mousemove", dismiss, { once: true });
    window.addEventListener("click", dismiss, { once: true });
    window.addEventListener("touchstart", dismiss, { once: true });
    window.addEventListener("keydown", dismiss, { once: true });
    const timer = setTimeout(dismiss, 4500);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("mousemove", dismiss);
      window.removeEventListener("click", dismiss);
      window.removeEventListener("keydown", dismiss);
    };
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;

      if (e.code === "Space") {
        e.preventDefault();
        setShowControls((v) => !v);
      }
      if (e.code === "Escape") {
        setShowControls(false);
      }
      if (e.code === "KeyS" && !e.metaKey && !e.ctrlKey) {
        setSeed(Math.floor(Math.random() * 999999) + 1);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [setSeed, handleExport, reset]);

  // Scroll wheel changes symmetry (when controls are hidden)
  useEffect(() => {
    const handler = (e: WheelEvent) => {
      if (showControls && e.clientX < PANEL_WIDTH) return;
      e.preventDefault();
      const delta = e.deltaY > 0 ? -1 : 1;
      const current = paramsRef.current.symmetry;
      const next = Math.max(3, Math.min(24, current + delta));
      if (next !== current) {
        updateParam("symmetry", next);
        flashCounter.current++;
        setFlash({ text: `${next}\u00d7`, key: flashCounter.current });
      }
    };
    window.addEventListener("wheel", handler, { passive: false });
    return () => window.removeEventListener("wheel", handler);
  }, [showControls, updateParam]);

  // Auto-clear flash after animation
  useEffect(() => {
    if (!flash) return;
    const timer = setTimeout(() => setFlash(null), 1200);
    return () => clearTimeout(timer);
  }, [flash]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#060608] cursor-crosshair">
      {/* Fullscreen canvas */}
      <Canvas
        params={params}
        p5InstanceRef={p5Ref}
        mouseRef={mouseRef}
        burstRef={burstRef}
        controlsVisible={showControls}
        panelWidth={PANEL_WIDTH}
        isMobile={isMobile}
      />



      {/* Intro hint */}
      {showHint && (
        <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center">
          <p className="animate-hint font-display text-2xl lowercase tracking-[0.3em] text-white/25">
            touch the void
          </p>
        </div>
      )}

      {/* Symmetry flash */}
      {flash && (
        <div
          key={flash.key}
          className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center"
        >
          <span className="animate-flash font-display text-6xl tracking-wider text-white/20">
            {flash.text}
          </span>
        </div>
      )}

      {/* Controls pill — top left */}
      {!showControls && !showHint && (
        <button
          onClick={() => setShowControls(true)}
          className="animate-space-hint fixed top-6 left-6 z-20 flex cursor-pointer items-center gap-3 rounded-full border border-white/[0.06] bg-white/[0.03] px-5 py-2.5 transition-all hover:bg-white/[0.06]"
        >
          <kbd className="hidden sm:inline rounded border border-white/10 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[9px] text-white/25">
            Space
          </kbd>
          <span className="text-[9px] tracking-[0.1em] uppercase text-white/15">
            controls
          </span>
        </button>
      )}

      {/* Control panel */}
      <ControlOverlay
        visible={showControls}
        params={params}
        onParamChange={updateParam}
        onColorChange={updateColor}
        onSeedChange={setSeed}
        onReset={reset}
        onExport={handleExport}
        onClose={() => setShowControls(false)}
      />
    </div>
  );
}
