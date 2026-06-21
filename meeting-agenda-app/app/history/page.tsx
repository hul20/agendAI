"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { format } from "date-fns";

interface MeetingRecord {
  id: string;
  senderName: string;
  meetingDate: string;
  attendees: string;
  generatedAgenda: string;
  status: string;
  createdAt: string;
}

export default function HistoryPage() {
  const [records, setRecords] = useState<MeetingRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchRecords() {
      try {
        const res = await fetch("/api/records");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load history");
        setRecords(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load");
      } finally {
        setIsLoading(false);
      }
    }
    fetchRecords();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "sent": return <Badge variant="success">Sent</Badge>;
      case "generated": return <Badge variant="accent">Generated</Badge>;
      default: return <Badge variant="warning">Pending</Badge>;
    }
  };

  const formatDate = (dateStr: string) => {
    try { return format(new Date(dateStr), "MMM d, yyyy"); }
    catch { return dateStr || "—"; }
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-4xl mx-auto px-6 py-10 w-full">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-1.5">
            Past Agendas
          </h1>
          <p className="text-[var(--text-muted)] text-sm">
            View and revisit all your generated meeting agendas
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-5 animate-shimmer">
                <div className="h-4 w-48 bg-[var(--bg-elevated)] rounded mb-2.5" />
                <div className="h-3 w-32 bg-[var(--bg-elevated)] rounded" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-16 animate-fade-in">
            <div className="w-14 h-14 bg-[var(--error)]/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-[var(--error)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <p className="text-[var(--text-muted)]">{error}</p>
          </div>
        ) : records.length === 0 ? (
          <div className="text-center py-20 animate-fade-in">
            <div className="w-20 h-20 bg-[var(--bg-surface)] border border-[var(--border)] rounded-full flex items-center justify-center mx-auto mb-5">
              <svg className="w-10 h-10 text-[var(--text-muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">No agendas yet</h3>
            <p className="text-[var(--text-muted)] mb-6 text-sm">Create your first AI-powered meeting agenda</p>
            <Link href="/new">
              <Button variant="primary">+ New Agenda</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-2.5">
            {records.map((record, index) => (
              <Link key={record.id} href={`/agenda/${record.id}`} className="block">
                <div
                  className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl px-5 py-4 hover:border-[var(--accent)]/40 hover:shadow-lg hover:shadow-[var(--accent)]/5 transition-all duration-200 group animate-fade-in"
                  style={{ animationDelay: `${index * 40}ms` }}
                >
                  <div className="flex items-center justify-between">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-light)] transition-colors truncate">
                          {record.senderName || "Untitled"}
                        </h3>
                        {getStatusBadge(record.status)}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
                        <span className="flex items-center gap-1">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          {formatDate(record.meetingDate)}
                        </span>
                        {record.attendees && (
                          <span className="flex items-center gap-1">
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {record.attendees.split(",").length} attendee
                            {record.attendees.split(",").length !== 1 ? "s" : ""}
                          </span>
                        )}
                      </div>
                    </div>
                    <svg className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent)] transition-colors flex-shrink-0 ml-4"
                      fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
