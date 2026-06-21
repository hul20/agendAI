"use client";

import { useState, useRef, useEffect } from "react";
import Button from "@/components/ui/Button";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface RevisionChatProps {
  recordId: string;
  currentAgenda: string;
  onAgendaRevised: (newAgenda: string) => void;
}

export default function RevisionChat({
  recordId,
  currentAgenda,
  onAgendaRevised,
}: RevisionChatProps) {
  const [instruction, setInstruction] = useState("");
  const [isRevising, setIsRevising] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  const handleRevise = async () => {
    if (!instruction.trim() || isRevising) return;

    setError(null);
    setIsRevising(true);

    const userMessage: ChatMessage = {
      role: "user",
      content: instruction.trim(),
      timestamp: new Date(),
    };

    setChatHistory((prev) => [...prev, userMessage]);
    setInstruction("");

    try {
      // Build conversation history for OpenAI (excluding timestamps)
      const history = chatHistory.map(({ role, content }) => ({
        role,
        content,
      }));

      const res = await fetch("/api/revise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recordId,
          currentAgenda,
          instruction: userMessage.content,
          history,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to revise agenda");
      }

      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: "Agenda revised successfully.",
        timestamp: new Date(),
      };

      setChatHistory((prev) => [...prev, assistantMessage]);
      onAgendaRevised(data.agenda);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Revision failed");
      setChatHistory((prev) => {
        const updated = [...prev];
        updated.push({
          role: "assistant",
          content: "Revision failed. Please try again.",
          timestamp: new Date(),
        });
        return updated;
      });
    } finally {
      setIsRevising(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleRevise();
    }
  };

  return (
    <div className="space-y-4">
      {/* Chat History */}
      {chatHistory.length > 0 && (
        <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
          {chatHistory.map((msg, i) => (
            <div
              key={i}
              className={`flex items-start gap-2 text-sm animate-fade-in ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.role === "assistant" && (
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--accent)]/10 flex items-center justify-center text-xs text-[var(--accent)]">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </span>
              )}
              <span
                className={`inline-block px-3 py-2 rounded-xl max-w-[80%] ${
                  msg.role === "user"
                    ? "bg-[var(--accent)]/15 text-[var(--accent-light)]"
                    : msg.content.includes("failed")
                    ? "bg-[var(--error)]/10 text-[var(--error)]"
                    : "bg-[var(--success)]/10 text-[var(--success)]"
                }`}
              >
                {msg.content}
              </span>
              {msg.role === "user" && (
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center text-xs text-[var(--text-muted)]">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </span>
              )}
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div
          className="text-sm text-[var(--error)] bg-[var(--error)]/10 px-3 py-2 rounded-xl animate-fade-in"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* Input Area */}
      <div className="flex gap-3">
        <textarea
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="e.g. Make this more formal, reduce to 45 mins, add a Q&A section..."
          className="flex-1 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl px-4 py-3 text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-all duration-200 focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] focus:outline-none resize-none text-sm"
          rows={2}
          maxLength={2000}
          disabled={isRevising}
          id="revision-instruction"
        />
        <Button
          onClick={handleRevise}
          variant="primary"
          size="md"
          isLoading={isRevising}
          disabled={!instruction.trim() || isRevising}
          className="self-end"
          id="revise-btn"
        >
          {isRevising ? "Revising..." : "Revise with AI"}
        </Button>
      </div>
      <p className="text-xs text-[var(--text-muted)]">
        Press Enter to send, Shift+Enter for new line
      </p>
    </div>
  );
}
