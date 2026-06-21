"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { getProfile } from "@/lib/account";
import ProfileSetupModal from "@/components/ProfileSetupModal";
import { useTheme } from "@/components/ThemeProvider";

interface NavItemProps {
  href: string;
  icon: React.ReactNode;
  label: string;
  active: boolean;
  isPrimary?: boolean;
}

function NavItem({ href, icon, label, active, isPrimary }: NavItemProps) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 mx-2",
        isPrimary
          ? active
            ? "bg-[var(--accent)] text-white shadow-lg shadow-[var(--accent)]/20"
            : "bg-[var(--accent)]/10 text-[var(--accent)] hover:bg-[var(--accent)]/20"
          : active
          ? "bg-[var(--bg-elevated)] text-[var(--text-primary)]"
          : "text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
      )}
    >
      <span className={cn("flex-shrink-0 w-5 h-5", active && !isPrimary && "text-[var(--accent)]")}>
        {icon}
      </span>
      {label}
    </Link>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [profile, setProfile] = useState<{ name: string } | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [isEditModal, setIsEditModal] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const p = getProfile();
    if (!p) {
      setIsEditModal(false);
      setShowProfileModal(true);
    } else {
      setProfile(p);
    }
  }, []);

  const handleProfileSave = (name: string) => {
    setProfile({ name });
    setShowProfileModal(false);
  };

  const openEditProfile = () => {
    setIsEditModal(true);
    setShowProfileModal(true);
  };

  const initials = profile?.name
    ? profile.name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  return (
    <div className="h-full flex overflow-hidden bg-[var(--bg-base)] p-3 gap-3">
      {/* ─── Sidebar ─── */}
      <aside className="w-[230px] flex-shrink-0 h-full flex flex-col bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl shadow-sm overflow-hidden">
        {/* Logo */}
        <div className="h-14 flex items-center px-5 border-b border-[var(--border)] flex-shrink-0">
          <Link href="/new" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
            <div className="w-7 h-7 bg-[var(--accent)] rounded-lg flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <span className="text-base font-bold text-[var(--text-primary)] tracking-tight">
              Agend<span className="text-[var(--accent)]">AI</span>
            </span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
          <div className="px-4 mb-2">
            <span className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-widest">
              Workspace
            </span>
          </div>

          <NavItem
            href="/new"
            active={pathname === "/new" || pathname === "/"}
            isPrimary
            label="New Agenda"
            icon={
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            }
          />

          <NavItem
            href="/history"
            active={pathname === "/history" || pathname.startsWith("/agenda")}
            label="Past Agendas"
            icon={
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
          />
        </nav>

        {/* Tools Section (Theme Toggle) */}
        <div className="px-2 py-2">
          <button
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-all"
          >
            <span className="flex items-center gap-3">
              {theme === "dark" ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              )}
              {theme === "dark" ? "Dark Mode" : "Light Mode"}
            </span>
          </button>
        </div>

        {/* Account section */}
        <div className="flex-shrink-0 border-t border-[var(--border)] p-3">
          {mounted && profile ? (
            <div className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-[var(--bg-elevated)] transition-colors group">
              {/* Avatar (Solid blue, no gradient) */}
              <div className="w-8 h-8 rounded-full bg-[var(--accent)] flex items-center justify-center flex-shrink-0 text-xs font-bold text-white">
                {initials}
              </div>
              {/* Name */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                  {profile.name}
                </p>
                <p className="text-[10px] text-[var(--text-muted)]">My account</p>
              </div>
              {/* Edit */}
              <button
                type="button"
                onClick={openEditProfile}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 rounded-lg hover:bg-[var(--border)]"
                title="Edit profile"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 px-2 py-2">
              <div className="w-8 h-8 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-[var(--text-muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <button
                type="button"
                onClick={() => { setIsEditModal(false); setShowProfileModal(true); }}
                className="text-sm text-[var(--accent)] hover:underline"
              >
                Set up profile
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* ─── Main content ─── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0 bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl shadow-sm">
        {children}
      </div>

      {/* ─── Profile Modal ─── */}
      <ProfileSetupModal
        isOpen={showProfileModal}
        isEdit={isEditModal}
        onClose={handleProfileSave}
      />
    </div>
  );
}
