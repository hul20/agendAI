"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { getProfile } from "@/lib/account";
import ProfileSetupModal from "@/components/ProfileSetupModal";

interface NavItemProps {
  href: string;
  icon: React.ReactNode;
  label: string;
  active: boolean;
}

function NavItem({ href, icon, label, active }: NavItemProps) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 mx-2",
        active
          ? "bg-white/15 text-white"
          : "text-white/60 hover:text-white hover:bg-white/8"
      )}
    >
      <span className="flex-shrink-0 w-5 h-5">{icon}</span>
      {label}
    </Link>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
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

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.location.href = "/login";
    } catch (e) {
      console.error(e);
    }
  };

  // ─── Hide sidebar on login screen ───
  if (pathname === "/login") {
    return <>{children}</>;
  }

  return (
    <div className="h-full flex overflow-hidden bg-[#f7f7f7] p-3 gap-3">
      {/* ─── Sidebar ─── */}
      <aside className="w-[230px] flex-shrink-0 h-full flex flex-col bg-[#183345] rounded-2xl overflow-hidden">
        {/* Logo */}
        <div className="h-14 flex items-center px-5 border-b border-white/10 flex-shrink-0">
          <Link href="/new" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
            <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <span className="text-base font-bold text-white tracking-tight font-heading">
              Agend<span className="text-white/60">AI</span>
            </span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
          <div className="px-4 mb-2">
            <span className="text-[10px] font-semibold text-white/40 uppercase tracking-widest">
              Workspace
            </span>
          </div>

          <NavItem
            href="/new"
            active={pathname === "/new" || pathname === "/"}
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

        {/* Account section */}
        <div className="flex-shrink-0 border-t border-white/10 p-3">
          {mounted && profile ? (
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-white/8 transition-colors group">
                {/* Avatar */}
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 text-xs font-bold text-white">
                  {initials}
                </div>
                {/* Name */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {profile.name}
                  </p>
                  <p className="text-[10px] text-white/40">My account</p>
                </div>
                {/* Edit */}
                <button
                  type="button"
                  onClick={openEditProfile}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-white/40 hover:text-white p-1 rounded-md hover:bg-white/10"
                  title="Edit profile"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left px-3 py-2 text-xs font-medium text-white/40 hover:text-white hover:bg-white/5 rounded-lg transition-colors flex items-center gap-2"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 px-2 py-2">
              <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <button
                type="button"
                onClick={() => { setIsEditModal(false); setShowProfileModal(true); }}
                className="text-sm text-white/60 hover:text-white hover:underline"
              >
                Set up profile
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* ─── Main content ─── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0 bg-white border border-slate-200 rounded-2xl shadow-sm">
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
