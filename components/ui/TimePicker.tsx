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
        <label htmlFor={id} className="text-xs font-semibold text-slate-700">
          {label}
          {required && <span className="text-[#183345] ml-0.5">*</span>}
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
          "bg-white border border-slate-200 rounded-lg px-3 py-2",
          "text-slate-950 text-left flex items-center justify-between text-sm",
          "transition-[border-color,box-shadow] duration-200 ease-out",
          "hover:border-slate-300",
          "focus:border-[#183345] focus:ring-2 focus:ring-[#183345]/10 focus:outline-none",
          open && "border-[#183345] ring-2 ring-[#183345]/10",
          error && "border-red-400 focus:border-red-500 focus:ring-red-500/10"
        )}
      >
        <span className="flex items-center gap-2">
          <svg className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className={value ? "text-slate-950" : "text-slate-400"}>
            {value ? displayValue : "Select time"}
          </span>
        </span>
        <svg
          className={cn("w-4 h-4 text-slate-400 transition-transform duration-200", open && "rotate-180")}
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className={cn(
          "absolute z-50 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl",
          "p-4 flex gap-4 animate-fade-in"
        )}
          style={{ minWidth: 260 }}
        >
          {/* Hours */}
          <div className="flex flex-col gap-1">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-1 text-center">Hour</p>
            <div className="flex flex-col overflow-y-auto gap-0.5" style={{ maxHeight: 168, scrollbarWidth: "none" }}>
              {HOURS.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => setHour(h)}
                  className={cn(
                    "px-4 py-1.5 rounded-lg text-sm font-medium transition-all text-center whitespace-nowrap",
                    hour === h
                      ? "bg-[#183345] text-white shadow-sm"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>

          <div className="w-px bg-slate-200" />

          {/* Minutes */}
          <div className="flex flex-col gap-1">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-1 text-center">Min</p>
            <div className="flex flex-col gap-1">
              {MINUTES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMinute(m)}
                  className={cn(
                    "px-4 py-1.5 rounded-lg text-sm font-medium transition-all",
                    minute === m
                      ? "bg-[#183345] text-white shadow-sm"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  :{m}
                </button>
              ))}
            </div>
          </div>

          <div className="w-px bg-slate-200" />

          {/* AM/PM */}
          <div className="flex flex-col gap-1">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mb-1 text-center">Period</p>
            <div className="flex flex-col gap-1">
              {(["AM", "PM"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={cn(
                    "px-4 py-1.5 rounded-lg text-sm font-semibold transition-all",
                    period === p
                      ? "bg-[#183345] text-white shadow-sm"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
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
              className="mt-3 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#e8f1f5] text-[#183345] hover:bg-[#d0e4ed] transition-all"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="text-xs text-red-600 mt-0.5" role="alert">{error}</p>
      )}
    </div>
  );
}
