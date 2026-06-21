"use client";

import { useState, useEffect } from "react";
import { getProfile, saveProfile } from "@/lib/account";
import Button from "@/components/ui/Button";

interface ProfileSetupModalProps {
  isOpen: boolean;
  onClose: (name: string) => void;
  isEdit?: boolean;
}

export default function ProfileSetupModal({
  isOpen,
  onClose,
  isEdit = false,
}: ProfileSetupModalProps) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen && isEdit) {
      const profile = getProfile();
      if (profile) setName(profile.name);
    }
  }, [isOpen, isEdit]);

  if (!isOpen) return null;

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Please enter your name");
      return;
    }
    if (trimmed.length > 100) {
      setError("Name is too long");
      return;
    }
    saveProfile({ name: trimmed, createdAt: new Date().toISOString() });
    onClose(trimmed);
    setError("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSave();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />

      {/* Modal */}
      <div className="relative bg-white border border-slate-200 rounded-xl p-8 w-full max-w-sm shadow-xl animate-slide-up">
        {/* Icon */}
        <div className="w-14 h-14 bg-[#e8f1f5] rounded-xl flex items-center justify-center mx-auto mb-5">
          <svg className="w-7 h-7 text-[#183345]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>

        <h2 className="text-xl font-bold text-slate-950 text-center mb-1 font-heading">
          {isEdit ? "Edit your profile" : "Welcome to AgendAI"}
        </h2>
        <p className="text-sm text-slate-500 text-center mb-6">
          {isEdit
            ? "Update your name below"
            : "Enter your name — it'll auto-fill on every agenda you create"}
        </p>

        <div className="flex flex-col gap-1.5 mb-5">
          <label className="text-xs font-semibold text-slate-700">
            Your name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            onKeyDown={handleKeyDown}
            placeholder="e.g. Julian Bilan"
            autoFocus
            className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-950 placeholder:text-slate-400 focus:border-[#183345] focus:ring-2 focus:ring-[#183345]/10 focus:outline-none transition-all"
          />
          {error && (
            <p className="text-xs text-red-600" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="flex gap-3">
          {isEdit && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => onClose(getProfile()?.name ?? "")}
              className="flex-1"
            >
              Cancel
            </Button>
          )}
          <Button
            type="button"
            variant="primary"
            onClick={handleSave}
            className={isEdit ? "flex-1" : "w-full"}
          >
            {isEdit ? "Save" : "Get Started →"}
          </Button>
        </div>
      </div>
    </div>
  );
}
