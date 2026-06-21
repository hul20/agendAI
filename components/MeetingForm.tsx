"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import TimePicker from "@/components/ui/TimePicker";
import DurationSlider, { formatDuration } from "@/components/ui/DurationSlider";
import RecipientInput from "@/components/ui/RecipientInput";
import { getProfile } from "@/lib/account";
import { addRecipients } from "@/lib/recipients";

export default function MeetingForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    senderName: "",
    meetingDate: "",
    meetingTime: "09:00",
    meetingDuration: 45,
    attendees: "",
    meetingDetails: "",
    createCalendarEvent: true,
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const profile = getProfile();
    if (profile?.name) {
      setFormData((prev) => ({ ...prev, senderName: profile.name }));
    }
  }, []);

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.senderName.trim()) errors.senderName = "Required";
    if (!formData.meetingDate) errors.meetingDate = "Required";

    if (!formData.attendees.trim()) {
      errors.attendees = "Required";
    } else {
      const emails = formData.attendees.split(",").map((e) => e.trim()).filter(Boolean);
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const invalidEmails = emails.filter((e) => !emailRegex.test(e));
      if (invalidEmails.length > 0) {
        errors.attendees = `Invalid: ${invalidEmails.join(", ")}`;
      }
    }

    if (!formData.meetingDetails.trim()) {
      errors.meetingDetails = "Required";
    } else if (formData.meetingDetails.length > 5000) {
      errors.meetingDetails = "Too long (max 5000 chars)";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validateForm()) return;
    setIsSubmitting(true);

    try {
      const payload = {
        ...formData,
        meetingDuration: formatDuration(formData.meetingDuration),
      };

      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate agenda");

      const emails = formData.attendees.split(",").map((e) => e.trim()).filter(Boolean);
      addRecipients(emails);

      // Persist calendar preference so the agenda page can pass it to the send flow
      try {
        localStorage.setItem(
          `agendai_cal_${data.recordId}`,
          JSON.stringify(formData.createCalendarEvent)
        );
      } catch {}

      router.push(`/agenda/${data.recordId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col h-full overflow-hidden" noValidate>
      {/* Action Header */}
      <div className="flex justify-between items-center mb-5 shrink-0">
        <div>
          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 animate-fade-in">
              <svg className="mt-0.5 size-4 shrink-0 text-red-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}
        </div>
        <Button
          type="submit"
          size="md"
          isLoading={isSubmitting}
          id="generate-agenda-btn"
        >
          {isSubmitting ? "Generating..." : "Generate Agenda"}
        </Button>
      </div>

      {/* Grid Layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-5 min-h-0">

        {/* ─── Left Column: Meeting Setup ─── */}
        <div className="lg:col-span-1 flex flex-col gap-5">
          {/* Setup Card */}
          <div className="form-card">
            <h2 className="form-card-title">
              <span className="form-card-dot" />
              Meeting Setup
            </h2>

            <div className="space-y-4">
              <Input
                label="Your Name"
                name="senderName"
                placeholder="e.g. Cameron"
                value={formData.senderName}
                onChange={handleChange}
                error={fieldErrors.senderName}
                required
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Date"
                  name="meetingDate"
                  type="date"
                  value={formData.meetingDate}
                  onChange={handleChange}
                  error={fieldErrors.meetingDate}
                  required
                />
                <TimePicker
                  label="Time"
                  value={formData.meetingTime}
                  onChange={(val) => setFormData((prev) => ({ ...prev, meetingTime: val }))}
                  required
                />
              </div>

              <div className="pt-1">
                <DurationSlider
                  value={formData.meetingDuration}
                  onChange={(minutes) => setFormData((prev) => ({ ...prev, meetingDuration: minutes }))}
                />
              </div>
            </div>
          </div>

          {/* Integration Card */}
          <div className="form-card">
            <h2 className="form-card-title">
              <span className="form-card-dot" />
              Integrations
            </h2>

            {/* Google Calendar Toggle */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="4" width="18" height="18" rx="3" stroke="#64748b" strokeWidth="1.5"/>
                    <path d="M3 9h18" stroke="#64748b" strokeWidth="1.5"/>
                    <path d="M8 2v4M16 2v4" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round"/>
                    <circle cx="12" cy="15" r="2" fill="#183345"/>
                  </svg>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 leading-tight">
                    Google Calendar
                  </p>
                  <p className="text-xs text-slate-500 leading-tight mt-0.5">
                    Create event with Meet link
                  </p>
                </div>
              </div>

              {/* Toggle Switch */}
              <button
                type="button"
                role="switch"
                aria-checked={formData.createCalendarEvent}
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    createCalendarEvent: !prev.createCalendarEvent,
                  }))
                }
                className="toggle-switch"
                data-state={formData.createCalendarEvent ? "checked" : "unchecked"}
              >
                <span className="toggle-thumb" />
              </button>
            </div>
          </div>
        </div>

        {/* ─── Right Column: Context & Participants ─── */}
        <div className="lg:col-span-2 flex flex-col min-h-0">
          <div className="form-card flex flex-col h-full min-h-0">
            <h2 className="form-card-title shrink-0">
              <span className="form-card-dot" />
              Context & Participants
            </h2>

            <div className="flex flex-col h-full min-h-0 gap-5">
              {/* Attendees */}
              <div className="shrink-0">
                <RecipientInput
                  label="Recipients"
                  value={formData.attendees}
                  onChange={(val) => {
                    setFormData((prev) => ({ ...prev, attendees: val }));
                    if (fieldErrors.attendees) setFieldErrors((prev) => ({ ...prev, attendees: "" }));
                  }}
                  error={fieldErrors.attendees}
                  helperText="Press Enter to add email"
                />
              </div>

              {/* Textarea filling remaining space */}
              <div className="flex flex-col flex-1 min-h-0">
                <div className="flex justify-between items-end mb-1.5 shrink-0">
                  <label className="text-xs font-semibold text-slate-700">
                    Meeting Context
                  </label>
                  <span className="text-xs text-slate-400 font-mono">
                    {formData.meetingDetails.length}/5000
                  </span>
                </div>
                <textarea
                  name="meetingDetails"
                  value={formData.meetingDetails}
                  onChange={handleChange}
                  placeholder="What is this meeting about? Who is presenting? What needs to be decided?"
                  className="form-textarea flex-1 min-h-0"
                  aria-invalid={fieldErrors.meetingDetails ? "true" : undefined}
                />
                {fieldErrors.meetingDetails && (
                  <p className="text-xs text-red-600 mt-1.5 shrink-0 animate-fade-in" role="alert">
                    {fieldErrors.meetingDetails}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

      </div>
    </form>
  );
}
