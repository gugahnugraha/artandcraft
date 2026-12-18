import type { ReactNode } from "react";

type BadgeVariant = "neutral" | "accent" | "sage" | "dark" | "outline";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral: "bg-sand text-ink border-transparent",
  accent: "bg-accent/10 text-accent border-accent/20",
  sage: "bg-sage/10 text-sage border-sage/20",
  dark: "bg-ink text-surface border-transparent",
  outline: "bg-surface/90 text-ink border-line backdrop-blur-sm",
};

export function Badge({
  variant = "neutral",
  className = "",
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-tight ${BADGE_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
