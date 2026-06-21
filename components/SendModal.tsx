"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";

// ─── Datetime Helpers ───────────────────────────────────────────────────────

/** Parse "45 min", "1 hr", "1 hr 30 min" into total minutes */
function parseDurationMinutes(duration: string): number {
  if (!duration) return 60;
  let total = 0;
  const hrMatch  = duration.match(/(\d+)\s*hr/);
  const minMatch = duration.match(/(\d+)\s*min/);
  if (hrMatch)  total += parseInt(hrMatch[1],  10) * 60;
  if (minMatch) total += parseInt(minMatch[1], 10);
  return total || 60;
}

/**
 * Format a Date using the browser's local timezone offset.
 * e.g. "2026-06-23T09:00:00.000+08:00"
 */
function toLocalISO(d: Date): string {
  const pad  = (n: number, w = 2) => String(n).padStart(w, "0");
  const off  = -d.getTimezoneOffset(); // minutes east of UTC
  const sign = off >= 0 ? "+" : "-";
  const hh   = pad(Math.floor(Math.abs(off) / 60));
  const mm   = pad(Math.abs(off) % 60);
  const iso  = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}` +
    `${sign}${hh}:${mm}`;
  return iso;
}

/** Builds start/end ISO strings from form values using the browser's timezone. */
function buildEventTimes(date: string, time: string, duration: string) {
  try {
    if (!date || !time) return { startDateTime: null, endDateTime: null };
    const [year, month, day] = date.split("-").map(Number);
    const [hour, minute]     = time.split(":").map(Number);
    const start = new Date(year, month - 1, day, hour, minute, 0, 0);
    if (isNaN(start.getTime())) return { startDateTime: null, endDateTime: null };
    const end = new Date(start.getTime() + parseDurationMinutes(duration) * 60_000);
    return { startDateTime: toLocalISO(start), endDateTime: toLocalISO(end) };
  } catch {
    return { startDateTime: null, endDateTime: null };
  }
}

// ───────────────────────────────────────────────────────────────────────────


interface SendModalProps {
  isOpen: boolean;
  onClose: () => void;
  recordId: string;
  agenda: string;
  senderName: string;
  meetingDate: string;
  meetingTime: string;
  meetingDuration: string;
  meetingDetails?: string;
  attendees: string;
  createCalendarEvent?: boolean;
}

export default function SendModal({
  isOpen,
  onClose,
  recordId,
  agenda,
  senderName,
  meetingDate,
  meetingTime,
  meetingDuration,
  meetingDetails,
  attendees,
  createCalendarEvent = true,
}: SendModalProps) {
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const emailList = attendees
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);

  // Generate subject preview from the actual topic
  const cleanTopic = meetingDetails 
    ? meetingDetails.split('\n')[0].substring(0, 50).trim() + (meetingDetails.length > 50 ? '...' : '')
    : "Upcoming Meeting";
  const subject = `${cleanTopic} – ${meetingDate}`;

  const handleSend = async () => {
    setIsSending(true);
    setError(null);

    // Build ISO datetimes client-side so the browser's timezone offset is used
    const { startDateTime, endDateTime } = buildEventTimes(
      meetingDate,
      meetingTime ?? "",
      meetingDuration ?? ""
    );

    try {
      const res = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recordId,
          agenda,
          senderName,
          meetingDate,
          meetingTime,
          meetingDuration,
          meetingDetails,
          attendees,
          createCalendarEvent,
          startDateTime,
          endDateTime,
          subject,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to send email");
      }

      setIsSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send");
    } finally {
      setIsSending(false);
    }
  };

  const handleClose = () => {
    setIsSent(false);
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Send agenda confirmation"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in"
        onClick={handleClose}
      />

      {/* Modal Content */}
      <div className="relative bg-white border border-slate-200 rounded-xl p-6 w-full max-w-md animate-slide-up shadow-xl">
        {isSent ? (
          /* ─── Success State ─── */
          <div className="text-center space-y-4 py-6">
            {/* Checkmark animation (Quiet) */}
            <div className="mx-auto w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center animate-fade-in">
              <svg
                className="w-8 h-8 text-emerald-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={3}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            <h3 className="text-xl font-bold text-slate-950 font-heading">
              Agenda Sent
            </h3>
            <p className="text-slate-500 text-sm">
              Agenda sent to{" "}
              <span className="text-emerald-600 font-semibold">
                {emailList.length}
              </span>{" "}
              attendee{emailList.length !== 1 ? "s" : ""}
            </p>

            <Button onClick={handleClose} variant="secondary" className="mt-4 w-full">
              Close
            </Button>
          </div>
        ) : (
          /* ─── Confirmation State ─── */
          <div className="space-y-5">
            <div>
              <h3 className="text-lg font-bold text-slate-950 mb-1 font-heading">
                Send Agenda
              </h3>
              <p className="text-sm text-slate-500">
                Confirm the details below before sending
              </p>
            </div>

            {/* Subject Preview */}
            <div className="space-y-1.5">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
                Subject
              </p>
              <p className="text-sm font-medium text-slate-900 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
                {subject}
              </p>
            </div>

            {/* Attendees List */}
            <div className="space-y-1.5">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
                Recipients ({emailList.length})
              </p>
              <div className="bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 max-h-32 overflow-y-auto space-y-1">
                {emailList.map((email, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 py-0.5 text-sm text-slate-700"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#183345]" />
                    {email}
                  </div>
                ))}
              </div>
            </div>

            {/* Error */}
            {error && (
              <div
                className="text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg"
                role="alert"
              >
                {error}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button
                onClick={handleClose}
                variant="secondary"
                className="flex-1"
                disabled={isSending}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSend}
                variant="success"
                className="flex-1"
                isLoading={isSending}
                id="confirm-send-btn"
              >
                {isSending ? "Sending..." : "Confirm & Send"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
