"use client";

import { MandalaParams } from "@/lib/params";
import { SeedControls } from "./SeedControls";
import { SliderControl } from "./SliderControl";
import { ColorPicker } from "./ColorPicker";

interface SidebarProps {
  params: MandalaParams;
  onParamChange: <K extends keyof MandalaParams>(
    key: K,
    value: MandalaParams[K]
  ) => void;
  onColorChange: (index: 0 | 1 | 2, value: string) => void;
  onSeedChange: (seed: number) => void;
  onReset: () => void;
  onExport: () => void;
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center gap-3">
      <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-text-muted">
        {children}
      </span>
      <div className="h-px flex-1 bg-border-subtle" />
    </div>
  );
}

export function Sidebar({
  params,
  onParamChange,
  onColorChange,
  onSeedChange,
  onReset,
  onExport,
}: SidebarProps) {
  return (
    <aside className="flex h-screen w-72 shrink-0 flex-col border-r border-border-subtle bg-surface-1">
      {/* Header */}
      <div className="px-5 pt-6 pb-4">
        <h1 className="font-display text-xl font-medium tracking-tight text-text-primary">
          Vortera
        </h1>
        <p className="mt-1 text-[11px] font-light leading-relaxed tracking-wide text-text-muted">
          Generative mandala art
        </p>
      </div>

      <div className="h-px bg-border-subtle" />

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-5 py-5">
        <SectionLabel>Seed</SectionLabel>
        <SeedControls seed={params.seed} onSeedChange={onSeedChange} />

        <SectionLabel>Form</SectionLabel>
        <div className="mb-6">
          <SliderControl
            label="Symmetry"
            value={params.symmetry}
            min={3}
            max={24}
            step={1}
            onChange={(v) => onParamChange("symmetry", v)}
          />
          <SliderControl
            label="Layers"
            value={params.layers}
            min={1}
            max={8}
            step={1}
            onChange={(v) => onParamChange("layers", v)}
          />
          <SliderControl
            label="Particles"
            value={params.particleCount}
            min={500}
            max={8000}
            step={500}
            onChange={(v) => onParamChange("particleCount", v)}
          />
        </div>

        <SectionLabel>Motion</SectionLabel>
        <div className="mb-6">
          <SliderControl
            label="Noise Scale"
            value={params.noiseScale}
            min={0.001}
            max={0.02}
            step={0.001}
            onChange={(v) => onParamChange("noiseScale", v)}
          />
          <SliderControl
            label="Flow Speed"
            value={params.speed}
            min={0.1}
            max={2.0}
            step={0.1}
            onChange={(v) => onParamChange("speed", v)}
          />
          <SliderControl
            label="Trail Length"
            value={params.trailLength}
            min={2}
            max={20}
            step={1}
            onChange={(v) => onParamChange("trailLength", v)}
          />
        </div>

        <SectionLabel>Palette</SectionLabel>
        <div className="mb-6">
          <ColorPicker
            label="Primary"
            value={params.colors[0]}
            onChange={(v) => onColorChange(0, v)}
          />
          <ColorPicker
            label="Secondary"
            value={params.colors[1]}
            onChange={(v) => onColorChange(1, v)}
          />
          <ColorPicker
            label="Accent"
            value={params.colors[2]}
            onChange={(v) => onColorChange(2, v)}
          />
        </div>
      </div>

      {/* Footer actions */}
      <div className="border-t border-border-subtle px-5 py-4">
        <div className="flex gap-2">
          <button
            onClick={onReset}
            className="flex-1 cursor-pointer rounded-md bg-surface-3 px-3 py-2 text-[11px] font-medium tracking-wide text-text-secondary transition-all hover:bg-surface-4 hover:text-text-primary active:scale-[0.97]"
          >
            Reset
          </button>
          <button
            onClick={onExport}
            className="flex-1 cursor-pointer rounded-md bg-accent/10 px-3 py-2 text-[11px] font-medium tracking-wide text-accent transition-all hover:bg-accent/20 active:scale-[0.97]"
          >
            Export PNG
          </button>
        </div>
      </div>
    </aside>
  );
}
