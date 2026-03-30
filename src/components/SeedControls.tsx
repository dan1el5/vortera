"use client";

interface SeedControlsProps {
  seed: number;
  onSeedChange: (seed: number) => void;
}

export function SeedControls({ seed, onSeedChange }: SeedControlsProps) {
  return (
    <div className="mb-6">
      <input
        type="number"
        value={seed}
        onChange={(e) => {
          const v = parseInt(e.target.value);
          if (v > 0) onSeedChange(v);
        }}
        className="mb-3 w-full rounded-md border border-border bg-surface-2 px-3 py-2.5 text-center font-mono text-sm font-light text-text-primary transition-colors focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent-glow"
      />
      <div className="grid grid-cols-3 gap-1.5">
        <button
          onClick={() => onSeedChange(Math.max(1, seed - 1))}
          className="cursor-pointer rounded-md bg-surface-3 px-3 py-2 text-[11px] font-medium tracking-wide text-text-secondary transition-all hover:bg-surface-4 hover:text-text-primary active:scale-[0.97]"
        >
          &larr; Prev
        </button>
        <button
          onClick={() =>
            onSeedChange(Math.floor(Math.random() * 999999) + 1)
          }
          className="cursor-pointer rounded-md bg-surface-3 px-3 py-2 text-[11px] font-medium tracking-wide text-accent transition-all hover:bg-accent-glow hover:text-accent-hover active:scale-[0.97]"
        >
          Shuffle
        </button>
        <button
          onClick={() => onSeedChange(seed + 1)}
          className="cursor-pointer rounded-md bg-surface-3 px-3 py-2 text-[11px] font-medium tracking-wide text-text-secondary transition-all hover:bg-surface-4 hover:text-text-primary active:scale-[0.97]"
        >
          Next &rarr;
        </button>
      </div>
    </div>
  );
}
