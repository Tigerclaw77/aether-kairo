"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type StatusDotProps = {
  tone?: "blue" | "gold" | "silver" | "mint" | "ember";
  className?: string;
};

const tones = {
  blue: "bg-aether-blue shadow-[0_0_18px_rgba(118,169,255,0.55)]",
  gold: "bg-aether-gold shadow-[0_0_18px_rgba(214,180,105,0.5)]",
  silver: "bg-aether-silver shadow-[0_0_18px_rgba(199,209,220,0.4)]",
  mint: "bg-aether-mint shadow-[0_0_18px_rgba(128,201,188,0.45)]",
  ember: "bg-aether-ember shadow-[0_0_18px_rgba(199,131,88,0.45)]"
};

export function StatusDot({ tone = "silver", className }: StatusDotProps) {
  return (
    <span className={cn("relative flex h-2.5 w-2.5", className)}>
      <motion.span
        className={cn("absolute inline-flex h-full w-full rounded-full opacity-60", tones[tone])}
        animate={{ scale: [1, 1.9, 1], opacity: [0.45, 0, 0.45] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      />
      <span className={cn("relative inline-flex h-2.5 w-2.5 rounded-full", tones[tone])} />
    </span>
  );
}
