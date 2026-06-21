"use client";

import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "accent" | "muted";
  className?: string;
}

const variantStyles = {
  default:
    "bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border)]",
  success:
    "bg-[var(--success)]/15 text-[var(--success)] border-[var(--success)]/30",
  warning:
    "bg-[var(--warning)]/15 text-[var(--warning)] border-[var(--warning)]/30",
  accent:
    "bg-[var(--accent)]/15 text-[var(--accent-light)] border-[var(--accent)]/30",
  muted:
    "bg-[var(--bg-elevated)] text-[var(--text-muted)] border-[var(--border)]",
};

export default function Badge({
  children,
  variant = "default",
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full border transition-colors",
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
