"use client";

import { cn } from "@/lib/utils";

const MIN = 15;
const MAX = 90;
const STEP = 15;

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
}

interface DurationSliderProps {
  value: number; // minutes
  onChange: (minutes: number) => void;
  label?: string;
  id?: string;
}

const TICK_VALUES = [15, 30, 45, 60, 75, 90];

export default function DurationSlider({
  value,
  onChange,
  label = "Meeting Duration",
  id = "duration-slider",
}: DurationSliderProps) {
  const fillPct = ((value - MIN) / (MAX - MIN)) * 100;

  return (
    <div className="flex flex-col gap-3">
      {label && (
        <div className="flex items-center justify-between">
          <label
            htmlFor={id}
            className="text-sm font-medium text-[var(--text-primary)]"
          >
            {label}
          </label>
          <span className="text-sm font-semibold text-[var(--accent)] bg-[var(--accent)]/10 px-3 py-0.5 rounded-full">
            {formatDuration(value)}
          </span>
        </div>
      )}

      <div className="relative pt-1 pb-5">
        {/* Track */}
        <div className="relative h-2 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)]">
          {/* Fill */}
          <div
            className="absolute left-0 top-0 h-full rounded-full bg-[var(--accent)]"
            style={{ width: `${fillPct}%`, transition: "width 200ms ease-out" }}
          />
        </div>

        {/* Range input (transparent, on top) */}
        <input
          id={id}
          type="range"
          min={MIN}
          max={MAX}
          step={STEP}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className={cn(
            "absolute inset-0 w-full opacity-0 cursor-pointer h-2 top-1",
          )}
          style={{ zIndex: 2 }}
        />

        {/* Thumb visual */}
        <div
          className="absolute top-0 w-4 h-4 -mt-1 -ml-2 rounded-full bg-white border-2 border-[var(--accent)] shadow-md pointer-events-none"
          style={{ left: `${fillPct}%`, zIndex: 1, transition: "left 200ms ease-out" }}
        />

        {/* Tick labels */}
        <div className="absolute bottom-0 left-0 right-0 flex justify-between px-0">
          {TICK_VALUES.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => onChange(v)}
              className={cn(
                "text-[10px] transition-colors cursor-pointer",
                value === v
                  ? "text-[var(--accent)] font-semibold"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              )}
            >
              {formatDuration(v)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
