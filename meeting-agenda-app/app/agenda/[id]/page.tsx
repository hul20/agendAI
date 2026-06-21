"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import AgendaEditor from "@/components/AgendaEditor";
import AgendaPreview from "@/components/AgendaPreview";
import RevisionChat from "@/components/RevisionChat";
import SendModal from "@/components/SendModal";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { format } from "date-fns";

interface MeetingRecord {
  id: string;
  senderName: string;
  meetingDate: string;
  meetingTime: string;
  meetingDuration: string;
  attendees: string;
  meetingDetails: string;
  generatedAgenda: string;
  status: string;
}

export default function AgendaPage() {
  const params = useParams();
  const router = useRouter();
  const recordId = params.id as string;

  const [record, setRecord] = useState<MeetingRecord | null>(null);
  const [agenda, setAgenda] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [createCalendarEvent, setCreateCalendarEvent] = useState(true);
  const [activeTab, setActiveTab] = useState<"editor" | "preview">("editor");

  // ─── Resizable split state ───
  // splitRatio: fraction [0.2 … 0.8] that the LEFT panel occupies
  const [splitRatio, setSplitRatio] = useState(0.5);
  const isDragging = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const startDrag = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isDragging.current = true;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }, []);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const raw = (e.clientX - rect.left) / rect.width;
      setSplitRatio(Math.min(0.78, Math.max(0.22, raw)));
    };
    const onMouseUp = () => {
      if (!isDragging.current) return;
      isDragging.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, []);

  // ─── Data fetching ───
  const fetchRecord = useCallback(async () => {
    try {
      const res = await fetch(`/api/record/${recordId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load record");
      setRecord(data);
      setAgenda(data.generatedAgenda || "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setIsLoading(false);
    }
  }, [recordId]);

  useEffect(() => {
    fetchRecord();
    // Read calendar preference from localStorage
    try {
      const stored = localStorage.getItem(`agendai_cal_${recordId}`);
      if (stored !== null) {
        setCreateCalendarEvent(JSON.parse(stored));
      }
    } catch {}
  }, [fetchRecord, recordId]);

  const handleAgendaRevised = (newAgenda: string) => setAgenda(newAgenda);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "sent":
        return <Badge variant="success">Sent</Badge>;
      case "generated":
        return <Badge variant="accent">Generated</Badge>;
      default:
        return <Badge variant="warning">Pending</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4 animate-fade-in">
          <div className="w-12 h-12 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-[var(--text-muted)]">Loading agenda...</p>
        </div>
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center space-y-4 animate-fade-in">
          <div className="w-16 h-16 bg-[var(--error)]/10 rounded-full flex items-center justify-center mx-auto">
            <svg className="w-8 h-8 text-[var(--error)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-[var(--text-primary)]">Unable to Load Agenda</h2>
          <p className="text-[var(--text-muted)]">{error || "Record not found"}</p>
          <Button onClick={() => router.push("/new")} variant="secondary">← Create New Agenda</Button>
        </div>
      </div>
    );
  }

  const formattedDate = (() => {
    try { return format(new Date(record.meetingDate), "MMMM d, yyyy"); }
    catch { return record.meetingDate; }
  })();

  return (
    <div className="h-screen flex flex-col overflow-hidden">

      {/* ─── Top Bar ─── */}
      <header className="border-b border-[var(--border)] bg-[var(--bg-surface)]/50 backdrop-blur-md z-40 flex-shrink-0">
        <div className="px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/new"
              className="text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back
            </Link>
            <div className="hidden sm:flex items-center gap-3">
              <span className="text-[var(--text-primary)] font-medium">{record.senderName}</span>
              <span className="text-[var(--border)]">•</span>
              <span className="text-[var(--text-muted)] text-sm">{formattedDate}</span>
              {getStatusBadge(record.status)}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isSaving && (
              <span className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 animate-fade-in">
                <div className="w-2 h-2 bg-[var(--accent)] rounded-full animate-pulse" />
                Saving...
              </span>
            )}
            <Button
              onClick={() => setShowSendModal(true)}
              variant="success" size="md"
              disabled={!agenda.trim() || record.status === "sent"}
              id="send-agenda-btn"
            >
              {record.status === "sent" ? "✓ Sent" : "Send Agenda"}
            </Button>
          </div>
        </div>
      </header>

      {/* ─── Mobile Tabs ─── */}
      <div className="sm:hidden border-b border-[var(--border)] bg-[var(--bg-surface)] flex-shrink-0">
        <div className="flex">
          {(["editor", "preview"] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 text-sm font-medium capitalize transition-colors ${
                activeTab === tab
                  ? "text-[var(--accent)] border-b-2 border-[var(--accent)]"
                  : "text-[var(--text-muted)]"
              }`}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* ─── Split Panel Area ─── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Desktop: resizable side-by-side */}
        <div
          ref={containerRef}
          className="hidden sm:flex flex-1 overflow-hidden"
          style={{ minHeight: 0 }}
        >
          {/* LEFT — Editor */}
          <div
            className="flex flex-col overflow-hidden flex-shrink-0"
            style={{ width: `${splitRatio * 100}%` }}
          >
            <div className="flex items-center justify-between px-4 pt-4 pb-2 flex-shrink-0">
              <h2 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse inline-block" />
                Edit Agenda
              </h2>
              <Badge variant="accent">
                <span className="flex items-center gap-1 text-xs">AI Active</span>
              </Badge>
            </div>
            <div className="flex-1 overflow-auto px-4 pb-4">
              <div className="h-full bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl ring-2 ring-[var(--accent)]/30 shadow-[0_0_30px_rgba(108,99,255,0.07)] overflow-hidden">
                <AgendaEditor
                  value={agenda}
                  onChange={setAgenda}
                  recordId={recordId}
                  isSaving={isSaving}
                  onSaveStatusChange={setIsSaving}
                />
              </div>
            </div>
          </div>

          {/* DRAG HANDLE */}
          <div
            onMouseDown={startDrag}
            className="w-1.5 flex-shrink-0 cursor-col-resize flex items-center justify-center group relative"
            style={{ background: "var(--border)" }}
          >
            {/* Grab dots */}
            <div className="absolute flex flex-col gap-1 items-center pointer-events-none">
              {[0,1,2].map(i => (
                <div key={i} className="w-1 h-1 rounded-full bg-[var(--text-muted)] group-hover:bg-[var(--accent)] transition-colors" />
              ))}
            </div>
            {/* Wider invisible hit area */}
            <div className="absolute inset-y-0 -left-2 -right-2" />
          </div>

          {/* RIGHT — Preview */}
          <div className="flex flex-col overflow-hidden flex-1 min-w-0">
            <div className="flex items-center px-4 pt-4 pb-2 flex-shrink-0">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">Preview</h2>
            </div>
            <div className="flex-1 overflow-auto px-4 pb-4">
              <div className="h-full bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl p-6 overflow-auto">
                <AgendaPreview markdown={agenda} />
              </div>
            </div>
          </div>
        </div>

        {/* Mobile: single panel */}
        <div className="sm:hidden flex-1 overflow-auto p-4">
          {activeTab === "editor" ? (
            <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl ring-2 ring-[var(--accent)]/30 overflow-hidden">
              <AgendaEditor
                value={agenda}
                onChange={setAgenda}
                recordId={recordId}
                isSaving={isSaving}
                onSaveStatusChange={setIsSaving}
              />
            </div>
          ) : (
            <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl p-5">
              <AgendaPreview markdown={agenda} />
            </div>
          )}
        </div>

        {/* ─── AI Revision Chat — pinned at bottom ─── */}
        <div className="flex-shrink-0 border-t border-[var(--border)] bg-[var(--bg-surface)]/80 backdrop-blur-md px-4 sm:px-6 py-3">
          <div className="flex items-center gap-2 mb-2">
            <svg className="w-4 h-4 text-[var(--accent)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Refine with AI</h2>
          </div>
          <RevisionChat
            recordId={recordId}
            currentAgenda={agenda}
            onAgendaRevised={handleAgendaRevised}
          />
        </div>
      </div>

      {/* ─── Send Modal ─── */}
      <SendModal
        isOpen={showSendModal}
        onClose={() => setShowSendModal(false)}
        recordId={recordId}
        agenda={agenda}
        senderName={record.senderName}
        meetingDate={record.meetingDate}
        meetingTime={record.meetingTime}
        meetingDuration={record.meetingDuration}
        meetingDetails={record.meetingDetails}
        attendees={record.attendees}
        createCalendarEvent={createCalendarEvent}
      />
    </div>
  );
}
