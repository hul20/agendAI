"use client";

import { useEffect, useRef, useCallback } from "react";
import dynamic from "next/dynamic";

// Dynamic import to avoid SSR issues — @uiw/react-md-editor uses `window`
const MDEditor = dynamic(() => import("@uiw/react-md-editor"), { ssr: false });

interface AgendaEditorProps {
  value: string;
  onChange: (value: string) => void;
  recordId: string;
  isSaving?: boolean;
  onSaveStatusChange?: (saving: boolean) => void;
}

export default function AgendaEditor({
  value,
  onChange,
  recordId,
  onSaveStatusChange,
}: AgendaEditorProps) {
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRef = useRef<string>(value);

  /**
   * Auto-save with 1.5s debounce.
   * Only saves if content actually changed since last save.
   */
  const debouncedSave = useCallback(
    (newValue: string) => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      saveTimeoutRef.current = setTimeout(async () => {
        if (newValue === lastSavedRef.current) return;

        onSaveStatusChange?.(true);
        try {
          const res = await fetch("/api/update-agenda", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ recordId, agenda: newValue }),
          });

          if (res.ok) {
            lastSavedRef.current = newValue;
          }
        } catch (error) {
          console.error("Auto-save failed:", error);
        } finally {
          onSaveStatusChange?.(false);
        }
      }, 1500);
    },
    [recordId, onSaveStatusChange]
  );

  const handleChange = (val?: string) => {
    const newValue = val ?? "";
    onChange(newValue);
    debouncedSave(newValue);
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // Update lastSavedRef when value is externally changed (e.g., after AI revision)
  useEffect(() => {
    lastSavedRef.current = value;
  }, [value]);

  return (
    <div data-color-mode="dark" className="w-full h-full flex flex-col">
      <MDEditor
        value={value}
        onChange={handleChange}
        height="100%"
        style={{ flex: 1, minHeight: 0 }}
        preview="edit"
        hideToolbar={false}
        visibleDragbar={false}
      />
    </div>
  );
}
