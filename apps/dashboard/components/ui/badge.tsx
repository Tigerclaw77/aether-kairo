import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BadgeProps = {
  children: ReactNode;
  tone?: "blue" | "gold" | "silver" | "mint" | "ember" | "yellow";
  className?: string;
};

const tones = {
  blue: "border-aether-blue/30 bg-aether-blue/10 text-blue-100",
  gold: "border-aether-gold/35 bg-aether-gold/10 text-amber-100",
  silver: "border-slate-300/20 bg-slate-300/10 text-slate-100",
  mint: "border-aether-mint/30 bg-aether-mint/10 text-teal-100",
  ember: "border-aether-ember/30 bg-aether-ember/10 text-orange-100",
  yellow: "border-aether-yellow/30 bg-aether-yellow/10 text-yellow-100"
};

export function Badge({ children, tone = "silver", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[0.65rem] font-medium uppercase tracking-[0.16em]",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
