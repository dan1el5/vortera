"use client";

interface ColorPickerProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function ColorPicker({ label, value, onChange }: ColorPickerProps) {
  return (
    <div className="group flex items-center gap-3 py-1.5">
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-6 w-6 shrink-0"
      />
      <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-text-muted transition-colors group-hover:text-text-secondary">
        {label}
      </span>
      <span className="ml-auto font-mono text-[10px] font-light text-text-muted">
        {value}
      </span>
    </div>
  );
}
