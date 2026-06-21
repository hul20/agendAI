"use client";

import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface TimePickerProps {
  label?: string;
  value: string; // HH:MM in 24h format (for form submission)
  onChange: (value: string) => void;
  error?: string;
  id?: string;
  required?: boolean;
}

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1); // 1–12
const MINUTES = ["00", "15", "30", "45"];

function to24h(hour: number, minute: string, period: "AM" | "PM"): string {
  let h = hour;
  if (period === "AM" && hour === 12) h = 0;
  if (period === "PM" && hour !== 12) h = hour + 12;
  return `${String(h).padStart(2, "0")}:${minute}`;
}

function toDisplay(value: string): { hour: number; minute: string; period: "AM" | "PM" } | null {
  if (!value) return null;
  const [hStr, mStr] = value.split(":");
  const h = parseInt(hStr, 10);
  const period: "AM" | "PM" = h < 12 ? "AM" : "PM";
  const hour = h === 0 ? 12 : h > 12 ? h - 12 : h;
  const minute = MINUTES.includes(mStr) ? mStr : "00";
  return { hour, minute, period };
}

export default function TimePicker({
  label,
  value,
  onChange,
  error,
  id = "time-picker",
  required,
}: TimePickerProps) {
  const parsed = toDisplay(value);
  const [hour, setHour] = useState<number>(parsed?.hour ?? 9);
  const [minute, setMinute] = useState<string>(parsed?.minute ?? "00");
  const [period, setPeriod] = useState<"AM" | "PM">(parsed?.period ?? "AM");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Emit 24h value whenever internal state changes
  useEffect(() => {
    onChange(to24h(hour, minute, period));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hour, minute, period]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const displayValue = `${hour}:${minute} ${period}`;

  return (
    <div className="flex flex-col gap-1.5" ref={ref}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-[var(--text-primary)]">
          {label}
          {required && <span className="text-[var(--accent)] ml-0.5">*</span>}
        </label>
      )}

      {/* Trigger button */}
      <button
        id={id}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          "bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl px-4 py-3",
          "text-[var(--text-primary)] text-left flex items-center justify-between text-sm",
          "transition-[border-color,box-shadow] duration-250 ease-out",
          "hover:border-[color-mix(in_srgb,var(--border)_50%,var(--text-muted)_50%)]",
          "focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-glow)] focus:outline-none",
          open && "border-[var(--accent)] shadow-[0_0_0_3px_var(--accent-glow)]",
          error && "border-[var(--error)] focus:border-[var(--error)] focus:shadow-[var(--error)]/10"
        )}
      >
        <span className="flex items-center gap-2">
          {/* Clock icon */}
          <svg className="w-4 h-4 text-[var(--text-muted)] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className={value ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"}>
            {value ? displayValue : "Select time"}
          </span>
        </span>
        <svg
          className={cn("w-4 h-4 text-[var(--text-muted)] transition-transform duration-200", open && "rotate-180")}
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className={cn(
          "absolute z-50 mt-1 bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl shadow-xl",
          "p-4 flex gap-4 animate-fade-in"
        )}
          style={{ minWidth: 260 }}
        >
          {/* Hours */}
          <div className="flex flex-col gap-1">
            <p className="text-xs text-[var(--text-muted)] font-medium mb-1 text-center">Hour</p>
            <div className="flex flex-col overflow-y-auto gap-0.5" style={{ maxHeight: 168, scrollbarWidth: "none" }}>
              {HOURS.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setHour(h)}
                  className={cn(
                    "px-4 py-1.5 rounded-lg text-sm font-medium transition-all text-center whitespace-nowrap",
                    hour === h
                      ? "bg-[var(--accent)] text-white shadow-sm"
                      : "text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>

          <div className="w-px bg-[var(--border)]" />

          {/* Minutes */}
          <div className="flex flex-col gap-1">
            <p className="text-xs text-[var(--text-muted)] font-medium mb-1 text-center">Min</p>
            <div className="flex flex-col gap-1">
              {MINUTES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMinute(m)}
                  className={cn(
                    "px-4 py-1.5 rounded-lg text-sm font-medium transition-all",
                    minute === m
                      ? "bg-[var(--accent)] text-white shadow-sm"
                      : "text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
                  )}
                >
                  :{m}
                </button>
              ))}
            </div>
          </div>

          <div className="w-px bg-[var(--border)]" />

          {/* AM/PM */}
          <div className="flex flex-col gap-1">
            <p className="text-xs text-[var(--text-muted)] font-medium mb-1 text-center">Period</p>
            <div className="flex flex-col gap-1">
              {(["AM", "PM"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={cn(
                    "px-4 py-1.5 rounded-lg text-sm font-semibold transition-all",
                    period === p
                      ? "bg-[var(--accent)] text-white shadow-sm"
                      : "text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
            {/* Done */}
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-3 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--accent)]/10 text-[var(--accent)] hover:bg-[var(--accent)]/20 transition-all"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="text-sm text-[var(--error)] mt-0.5" role="alert">{error}</p>
      )}
    </div>
  );
}
