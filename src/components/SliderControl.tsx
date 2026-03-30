"use client";

interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

export function SliderControl({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: SliderControlProps) {
  return (
    <div className="group mb-4">
      <div className="mb-2 flex items-baseline justify-between">
        <label className="text-[11px] font-medium uppercase tracking-[0.08em] text-text-muted transition-colors group-hover:text-text-secondary">
          {label}
        </label>
        <span className="font-mono text-[11px] font-light text-text-muted">
          {value}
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
