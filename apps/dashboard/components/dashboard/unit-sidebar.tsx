"use client";

import { motion } from "framer-motion";
import { coreUnits } from "@/data/orchestration";
import { StatusDot } from "@/components/dashboard/status-dot";

export function UnitSidebar() {
  return (
    <aside className="aether-panel flex min-h-[calc(100vh-2rem)] flex-col rounded-lg p-5">
      <div className="border-b border-white/10 pb-6">
        <p className="aether-kicker">Aether Kairo</p>
        <h1 className="mt-3 font-display text-[2.35rem] leading-none text-slate-50">
          Opportunity Staff
        </h1>
        <p className="mt-4 text-sm leading-6 text-slate-400">
          A coordinated intelligence staff scanning categories, ranking leverage, recalling
          patterns, and turning openings into next moves.
        </p>
      </div>

      <div className="mt-6 space-y-3.5">
        {coreUnits.map((unit, index) => (
          <motion.div
            key={unit.name}
            className="group rounded-lg border border-white/8 bg-white/[0.032] p-3.5 transition duration-300 hover:border-white/16 hover:bg-white/[0.055]"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.06 }}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/10 bg-black/20">
                <unit.Icon className="h-4 w-4 text-slate-200" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-base font-semibold text-slate-100">{unit.name}</h2>
                  <StatusDot tone={unit.accent} />
                </div>
                <p className="mt-1 text-[0.68rem] font-semibold uppercase tracking-[0.15em] text-slate-400">
                  {unit.label}
                </p>
                <p className="mt-2 text-xs leading-5 text-slate-400">{unit.role}</p>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-[0.68rem] uppercase tracking-[0.16em] text-slate-500">
                    {unit.status}
                  </span>
                  <span className="text-xs text-slate-400">{unit.load}% focus</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/8">
                  <motion.div
                    className="h-full rounded-full bg-slate-200/70"
                    initial={{ width: 0 }}
                    animate={{ width: `${unit.load}%` }}
                    transition={{ delay: 0.2 + index * 0.05, duration: 0.8, ease: "easeOut" }}
                  />
                </div>
                <p className="mt-2 text-[0.72rem] leading-5 text-slate-500">{unit.temperament}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </aside>
  );
}
