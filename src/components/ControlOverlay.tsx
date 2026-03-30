"use client";

import { MandalaParams } from "@/lib/params";

interface ControlOverlayProps {
  visible: boolean;
  params: MandalaParams;
  onParamChange: <K extends keyof MandalaParams>(
    key: K,
    value: MandalaParams[K]
  ) => void;
  onColorChange: (index: 0 | 1 | 2, value: string) => void;
  onSeedChange: (seed: number) => void;
  onReset: () => void;
  onExport: () => void;
  onClose: () => void;
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-8">
      <div className="mb-4 flex items-center gap-3">
        <h3 className="shrink-0 text-[10px] font-medium tracking-[0.15em] uppercase text-white/25">
          {title}
        </h3>
        <div className="h-px flex-1 bg-white/[0.04]" />
      </div>
      {children}
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="group mb-5">
      <div className="mb-1.5 flex items-baseline justify-between">
        <label className="text-[10px] font-medium tracking-[0.06em] uppercase text-white/20 transition-colors group-hover:text-white/35">
          {label}
        </label>
        <span className="font-mono text-[10px] text-white/25">
          {step < 1
            ? value.toFixed(String(step).split(".")[1]?.length || 1)
            : value}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full"
      />
    </div>
  );
}

const COLOR_LABELS = ["Primary", "Secondary", "Accent"] as const;

export function ControlOverlay({
  visible,
  params,
  onParamChange,
  onColorChange,
  onSeedChange,
  onReset,
  onExport,
  onClose,
}: ControlOverlayProps) {
  return (
    <aside
      className={`fixed left-0 top-0 z-40 h-screen w-full sm:w-[420px] transition-transform duration-500 ${
        visible ? "translate-x-0" : "-translate-x-full"
      }`}
      style={{ transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)" }}
    >
      <div className="flex h-full flex-col border-r border-white/[0.04] bg-[rgba(10,10,14,0.97)] shadow-[8px_0_60px_rgba(0,0,0,0.5)]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-2">
          <div>
            <h1 className="font-display text-xl font-light tracking-wide text-white/50">
              Vortera
            </h1>
            <p className="mt-0.5 text-[10px] tracking-[0.1em] text-white/15">
              Generative mandala art
            </p>
          </div>
          <button
            onClick={onClose}
            className="cursor-pointer rounded-lg bg-white/[0.04] px-2.5 py-1 text-[10px] tracking-[0.1em] uppercase text-white/20 transition-all hover:bg-white/[0.08] hover:text-white/40"
          >
            Esc
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-6 pt-4 pb-4">
          {/* Seed */}
          <Section title="Seed">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onSeedChange(Math.max(1, params.seed - 1))}
                className="cursor-pointer rounded-lg bg-white/[0.04] px-2.5 py-2 text-xs text-white/30 transition-all hover:bg-white/[0.08] hover:text-white/50"
              >
                &larr;
              </button>
              <input
                type="number"
                value={params.seed}
                onChange={(e) => {
                  const v = parseInt(e.target.value);
                  if (v > 0) onSeedChange(v);
                }}
                className="w-0 flex-1 rounded-lg border border-white/[0.06] bg-white/[0.04] px-3 py-2 text-center font-mono text-sm text-white/60 transition-colors focus:border-white/15 focus:outline-none"
              />
              <button
                onClick={() => onSeedChange(params.seed + 1)}
                className="cursor-pointer rounded-lg bg-white/[0.04] px-2.5 py-2 text-xs text-white/30 transition-all hover:bg-white/[0.08] hover:text-white/50"
              >
                &rarr;
              </button>
              <button
                onClick={() =>
                  onSeedChange(Math.floor(Math.random() * 999999) + 1)
                }
                className="cursor-pointer rounded-lg bg-accent/10 px-3 py-2 text-[10px] tracking-wide text-accent/60 transition-all hover:bg-accent/20 hover:text-accent/80"
              >
                Shuffle
              </button>
            </div>
          </Section>

          {/* Form */}
          <Section title="Form">
            <Slider
              label="Symmetry"
              value={params.symmetry}
              min={3}
              max={24}
              step={1}
              onChange={(v) => onParamChange("symmetry", v)}
            />
            <Slider
              label="Layers"
              value={params.layers}
              min={1}
              max={8}
              step={1}
              onChange={(v) => onParamChange("layers", v)}
            />
            <Slider
              label="Particles"
              value={params.particleCount}
              min={500}
              max={2000}
              step={500}
              onChange={(v) => onParamChange("particleCount", v)}
            />
          </Section>

          {/* Motion */}
          <Section title="Motion">
            <Slider
              label="Noise Scale"
              value={params.noiseScale}
              min={0.001}
              max={0.02}
              step={0.001}
              onChange={(v) => onParamChange("noiseScale", v)}
            />
            <Slider
              label="Flow Speed"
              value={params.speed}
              min={0.1}
              max={2}
              step={0.1}
              onChange={(v) => onParamChange("speed", v)}
            />
            <Slider
              label="Trail Length"
              value={params.trailLength}
              min={2}
              max={20}
              step={1}
              onChange={(v) => onParamChange("trailLength", v)}
            />
          </Section>

          {/* Palette */}
          <Section title="Palette">
            <div className="flex items-center gap-4">
              {COLOR_LABELS.map((label, i) => (
                <label
                  key={label}
                  className="group flex cursor-pointer items-center gap-2"
                >
                  <div className="relative">
                    <div
                      className="h-8 w-8 rounded-full border border-white/10 transition-transform group-hover:scale-110"
                      style={{ background: params.colors[i] }}
                    />
                    <input
                      type="color"
                      value={params.colors[i]}
                      onChange={(e) =>
                        onColorChange(i as 0 | 1 | 2, e.target.value)
                      }
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                  </div>
                  <span className="text-[10px] text-white/15 transition-colors group-hover:text-white/30">
                    {label}
                  </span>
                </label>
              ))}
            </div>
          </Section>

          {/* Actions */}
        </div>

        {/* Export + shortcuts — pinned to bottom */}
        <div className="border-t border-white/[0.04] px-6 pt-6 pb-8">
          <button
            onClick={onExport}
            className="hidden sm:block mb-6 w-full cursor-pointer rounded-lg bg-accent/10 py-3.5 text-[10px] tracking-[0.08em] uppercase text-accent/60 transition-all hover:bg-accent/20 hover:text-accent/80"
          >
            Export PNG
          </button>
          {/* Desktop shortcuts */}
          <div className="hidden sm:grid grid-cols-2 gap-x-6 gap-y-4 text-[9px] text-white/15">
            <div>
              <kbd className="mr-1 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-white/25">
                S
              </kbd>
              shuffle seed
            </div>
            <div>
              <kbd className="mr-1 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-white/25">
                Click + Hold
              </kbd>
              attract
            </div>
            <div>
              <kbd className="mr-1 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-white/25">
                Scroll
              </kbd>
              symmetry
            </div>
            <div>
              <kbd className="mr-1 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-white/25">
                2&times;click
              </kbd>
              burst
            </div>
          </div>
          {/* Mobile shortcuts */}
          <div className="grid sm:hidden grid-cols-2 gap-x-6 gap-y-4 text-[9px] text-white/15">
            <div>
              <kbd className="mr-1 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-white/25">
                Touch + Drag
              </kbd>
              attract
            </div>
            <div>
              <kbd className="mr-1 rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-white/25">
                2&times;tap
              </kbd>
              burst
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
