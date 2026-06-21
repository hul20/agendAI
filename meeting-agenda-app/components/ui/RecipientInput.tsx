"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { getRecipients } from "@/lib/recipients";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface RecipientInputProps {
  label?: string;
  value: string; // comma-separated emails
  onChange: (value: string) => void;
  error?: string;
  helperText?: string;
  id?: string;
}

export default function RecipientInput({
  label,
  value,
  onChange,
  error,
  helperText,
  id = "recipients",
}: RecipientInputProps) {
  const [inputValue, setInputValue] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const tags = value
    ? value
        .split(",")
        .map((e) => e.trim())
        .filter(Boolean)
    : [];

  const emitTags = (newTags: string[]) => {
    onChange(newTags.join(", "));
  };

  const addTag = useCallback(
    (email: string) => {
      const cleaned = email.trim().toLowerCase();
      if (!cleaned) return;
      if (!EMAIL_REGEX.test(cleaned)) return;
      if (tags.includes(cleaned)) {
        setInputValue("");
        return;
      }
      emitTags([...tags, cleaned]);
      setInputValue("");
      setShowSuggestions(false);
      setHighlightIndex(-1);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tags]
  );

  const removeTag = (index: number) => {
    const newTags = tags.filter((_, i) => i !== index);
    emitTags(newTags);
  };

  // Update suggestions when input changes
  useEffect(() => {
    if (!inputValue.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    const past = getRecipients();
    const filtered = past.filter(
      (r) =>
        r.includes(inputValue.toLowerCase()) &&
        !tags.includes(r)
    );
    setSuggestions(filtered.slice(0, 6));
    setShowSuggestions(filtered.length > 0);
    setHighlightIndex(-1);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputValue]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (highlightIndex >= 0 && suggestions[highlightIndex]) {
        addTag(suggestions[highlightIndex]);
      } else {
        addTag(inputValue);
      }
    } else if (e.key === "Backspace" && !inputValue) {
      removeTag(tags.length - 1);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIndex((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIndex((i) => Math.max(i - 1, -1));
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    // Small delay so click on suggestion fires first
    setTimeout(() => {
      if (inputValue.trim() && EMAIL_REGEX.test(inputValue.trim())) {
        addTag(inputValue);
      }
    }, 120);
  };

  return (
    <div className="flex flex-col gap-1.5" ref={containerRef}>
      {label && (
        <label
          htmlFor={id}
          className="text-sm font-medium text-[var(--text-primary)]"
        >
          {label}
        </label>
      )}

      {/* Tag container */}
      <div
        className={cn(
          "bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl px-3 py-2 min-h-[48px]",
          "flex flex-wrap gap-1.5 items-center cursor-text",
          "transition-[border-color,box-shadow] duration-250 ease-out",
          "hover:border-[color-mix(in_srgb,var(--border)_50%,var(--text-muted)_50%)]",
          "focus-within:border-[var(--accent)] focus-within:shadow-[0_0_0_3px_var(--accent-glow)]",
          error && "border-[var(--error)] focus-within:border-[var(--error)] focus-within:shadow-[var(--error)]/10"
        )}
        onClick={() => inputRef.current?.focus()}
      >
        {/* Tags */}
        {tags.map((tag, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-1 bg-[var(--accent)]/15 text-[var(--accent-light)] text-xs font-medium px-2.5 py-1 rounded-lg"
          >
            {tag}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeTag(i);
              }}
              className="hover:text-[var(--error)] transition-colors ml-0.5"
              aria-label={`Remove ${tag}`}
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </span>
        ))}

        {/* Input */}
        <input
          ref={inputRef}
          id={id}
          type="email"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (inputValue && suggestions.length > 0) setShowSuggestions(true);
          }}
          onBlur={handleBlur}
          placeholder={tags.length === 0 ? "Type an email and press Enter or comma…" : "Add more…"}
          className="flex-1 min-w-[140px] bg-transparent text-[var(--text-primary)] placeholder:text-[var(--text-muted)] text-sm outline-none py-1"
          autoComplete="off"
        />
      </div>

      {/* Suggestions dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="relative z-50">
          <div className="absolute top-0 left-0 right-0 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl shadow-xl overflow-hidden animate-fade-in">
            <div className="px-3 py-1.5 border-b border-[var(--border)]">
              <span className="text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-wider">
                Past recipients
              </span>
            </div>
            {suggestions.map((s, i) => (
              <button
                key={s}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault(); // prevent blur firing first
                  addTag(s);
                }}
                className={cn(
                  "w-full text-left px-3 py-2 text-sm flex items-center gap-2 transition-colors",
                  i === highlightIndex
                    ? "bg-[var(--accent)]/10 text-[var(--accent-light)]"
                    : "text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
                )}
              >
                <svg className="w-3.5 h-3.5 text-[var(--text-muted)] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                </svg>
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {error && (
        <p className="text-sm text-[var(--error)] mt-0.5" role="alert">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p className="text-sm text-[var(--text-muted)] mt-0.5">{helperText}</p>
      )}
    </div>
  );
}
