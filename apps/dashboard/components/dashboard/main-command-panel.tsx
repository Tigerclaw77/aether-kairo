"use client";

import { motion } from "framer-motion";
import { ArrowRight, Clock3, GitBranch, Plus, Sparkles, Target, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { activeObjectives, coreUnits, objectiveTimeline, taskRoutes } from "@/data/orchestration";
import { cn } from "@/lib/utils";

const unitTone = Object.fromEntries(coreUnits.map((unit) => [unit.name, unit.accent]));

export function MainCommandPanel() {
  const primaryObjective = activeObjectives[0];

  return (
    <main className="min-w-0 space-y-4">
      <Panel className="overflow-hidden p-7">
        <div className="relative">
          <div className="absolute right-0 top-0 hidden h-40 w-40 rounded-full border border-aether-blue/15 lg:block" />
          <div className="absolute right-10 top-10 hidden h-20 w-20 rounded-full border border-aether-gold/20 lg:block" />
          <motion.div
            className="absolute right-2 top-3 hidden h-px w-48 bg-gradient-to-r from-transparent via-aether-blue/35 to-transparent lg:block"
            animate={{ opacity: [0.18, 0.65, 0.18], x: [-8, 8, -8] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          />
          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <Badge tone="blue">Objective Operations</Badge>
                <Badge tone="gold">Executive Mission Layer</Badge>
              </div>
              <button className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.045] px-3 py-2 text-xs font-medium text-slate-100 transition hover:bg-white/[0.07]">
                <Plus className="h-3.5 w-3.5" />
                New Objective
              </button>
            </div>

            <h2 className="mt-6 max-w-4xl font-display text-5xl leading-[1.05] text-slate-50">
              Objectives turn intelligence into coordinated pursuit.
            </h2>
            <p className="mt-5 max-w-3xl text-base leading-7 text-slate-400">
              Aether Kairo is a private operations layer for strategic hunts: define an
              objective, let the intelligence staff collect evidence, monitor change, recall
              precedent, build options, and synthesize executive guidance.
            </p>

            <div className="mt-7 rounded-lg border border-aether-gold/20 bg-aether-gold/10 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-amber-100/70">
                    Current Command Objective
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-slate-50">
                    {primaryObjective.title}
                  </h3>
                </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="gold">{primaryObjective.escalation}</Badge>
                <Badge tone="blue">{primaryObjective.lifecycle}</Badge>
              </div>
              </div>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
                {primaryObjective.thesis}
              </p>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                <TemporalStat label="Window" value={primaryObjective.window} />
                <TemporalStat label="Momentum" value={primaryObjective.momentum} />
                <TemporalStat label="Confidence" value={primaryObjective.confidenceTrend} />
              </div>
            </div>
          </div>
        </div>
      </Panel>

      <Panel className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="aether-kicker">Active Objectives</p>
            <h3 className="mt-2 text-lg font-semibold text-slate-100">
              Pursuits Under Coordination
            </h3>
          </div>
          <Target className="h-5 w-5 text-aether-gold" />
        </div>

        <div className="mt-5 grid gap-4 2xl:grid-cols-3">
          {activeObjectives.map((objective, index) => (
            <motion.article
              key={objective.id}
              className="rounded-lg border border-white/8 bg-black/20 p-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={objective.priority === "P1" ? "gold" : "silver"}>
                      {objective.priority}
                    </Badge>
                    <Badge tone={objective.risk === "Elevated" ? "ember" : "blue"}>
                      {objective.lifecycle}
                    </Badge>
                    <span className="text-xs uppercase tracking-[0.16em] text-slate-500">
                      {objective.id}
                    </span>
                  </div>
                  <h4 className="mt-3 text-base font-semibold leading-6 text-slate-100">
                    {objective.title}
                  </h4>
                </div>
                <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-xs text-slate-300">
                  {objective.urgency}
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-slate-400">{objective.thesis}</p>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <ObjectiveMetric label="Opportunity" value={objective.opportunityScore} />
                <ObjectiveMetric label="Confidence" value={`${objective.confidence}%`} />
                <ObjectiveMetric label="Risk" value={objective.risk} />
              </div>

              <div className="mt-4 rounded-md border border-white/8 bg-white/[0.025] p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-slate-500">
                    <TrendingUp className="h-3.5 w-3.5 text-aether-mint" />
                    Momentum
                  </div>
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      objective.momentum.startsWith("-") ? "text-aether-ember" : "text-aether-mint"
                    )}
                  >
                    {objective.momentum}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-400">{objective.momentumLabel}</p>
                <ConfidenceTrend value={objective.confidence} trend={objective.confidenceTrend} />
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Progress</span>
                  <span>{objective.progress}%</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/8">
                  <motion.div
                    className="h-full rounded-full bg-slate-200/75"
                    initial={{ width: 0 }}
                    animate={{ width: `${objective.progress}%` }}
                    transition={{ delay: 0.2 + index * 0.08, duration: 0.8 }}
                  />
                </div>
              </div>

              <div className="mt-4 border-t border-white/8 pt-3">
                <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Staff activity</p>
                <div className="mt-3 space-y-2">
                  {objective.units.map((unit) => (
                    <div key={`${objective.id}-${unit.name}`} className="flex gap-2">
                      <span
                        className={cn(
                          "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                          unitTone[unit.name] === "gold" && "bg-aether-gold",
                          unitTone[unit.name] === "blue" && "bg-aether-blue",
                          unitTone[unit.name] === "mint" && "bg-aether-mint",
                          unitTone[unit.name] === "ember" && "bg-aether-ember",
                          unitTone[unit.name] === "silver" && "bg-aether-silver"
                        )}
                      />
                      <p className="text-xs leading-5 text-slate-400">
                        <span className="font-semibold text-slate-300">{unit.name}</span>{" "}
                        {unit.contribution}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 border-t border-white/8 pt-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs uppercase tracking-[0.16em] text-slate-500">
                    Recent developments
                  </p>
                  <span className="text-xs text-slate-500">{objective.window}</span>
                </div>
                <ul className="mt-3 space-y-2">
                  {objective.recentDevelopments.map((development) => (
                    <li key={development} className="flex gap-2 text-xs leading-5 text-slate-400">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-aether-blue/70" />
                      <span>{development}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 border-t border-white/8 pt-3">
                <p className="text-xs uppercase tracking-[0.16em] text-slate-500">
                  Evolving recommendation
                </p>
                <p className="mt-2 text-sm leading-5 text-slate-300">{objective.recommendation}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
        <Panel className="p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="aether-kicker">Operational Timeline</p>
              <h3 className="mt-2 text-lg font-semibold text-slate-100">
                Unit Contributions Toward Objectives
              </h3>
            </div>
            <Sparkles className="h-5 w-5 text-aether-gold" />
          </div>

          <div className="relative mt-5 space-y-3 before:absolute before:bottom-2 before:left-[1.15rem] before:top-2 before:w-px before:bg-white/10">
            {objectiveTimeline.map((event, index) => (
              <motion.article
                key={`${event.objective}-${event.unit}-${event.time}`}
                className="relative ml-7 rounded-lg border border-white/8 bg-black/20 p-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
              >
                <span className="absolute -left-[2.1rem] top-5 h-2.5 w-2.5 rounded-full border border-aether-blue/50 bg-aether-blue/70 shadow-[0_0_18px_rgba(118,169,255,0.35)]" />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-aether-blue">
                      {event.unit}
                    </span>
                    <span className="text-xs uppercase tracking-[0.16em] text-slate-500">
                      {event.objective}
                    </span>
                    <span className="text-xs text-slate-500">{event.time}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={event.priority === "Critical" ? "gold" : "silver"}>
                      {event.phase}
                    </Badge>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-1 text-[0.65rem] uppercase tracking-[0.14em] text-slate-400">
                      {event.delta}
                    </span>
                  </div>
                </div>
                <h4 className="mt-3 font-medium text-slate-100">{event.title}</h4>
                <p className="mt-2 text-sm leading-6 text-slate-400">{event.detail}</p>
                <div className="mt-3 border-l border-aether-blue/25 pl-3">
                  <p className="text-xs leading-5 text-slate-400">{event.handoff}</p>
                </div>
                <p className="mt-3 text-xs text-slate-500">Confidence {event.confidence}</p>
              </motion.article>
            ))}
          </div>
        </Panel>

        <Panel className="p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="aether-kicker">Delegation Map</p>
              <h3 className="mt-2 text-lg font-semibold text-slate-100">Objective Routing</h3>
            </div>
            <GitBranch className="h-5 w-5 text-aether-silver" />
          </div>

          <div className="mt-6 space-y-5">
            {taskRoutes.map((routeGroup, index) => (
              <motion.div
                key={routeGroup.label}
                className="rounded-lg border border-white/8 bg-white/[0.03] p-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 + index * 0.08 }}
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.18em] text-slate-500">
                    {routeGroup.label}
                  </span>
                  <span className="text-xs text-slate-400">{routeGroup.route.length} units</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {routeGroup.route.map((unit, unitIndex) => (
                    <div key={`${unit}-${unitIndex}`} className="flex items-center gap-2">
                      <span
                        className={cn(
                          "rounded-md border px-3 py-2 text-xs font-medium text-slate-100",
                          unitTone[unit] === "gold" && "border-aether-gold/30 bg-aether-gold/10",
                          unitTone[unit] === "blue" && "border-aether-blue/30 bg-aether-blue/10",
                          unitTone[unit] === "mint" && "border-aether-mint/30 bg-aether-mint/10",
                          unitTone[unit] === "ember" && "border-aether-ember/30 bg-aether-ember/10",
                          unitTone[unit] === "silver" && "border-slate-300/20 bg-slate-300/10"
                        )}
                      >
                        {unit}
                      </span>
                      {unitIndex < routeGroup.route.length - 1 ? (
                        <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                      ) : null}
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-start gap-2 border-t border-white/8 pt-3">
                  <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-aether-gold" />
                  <p className="text-xs leading-5 text-slate-400">{routeGroup.outcome}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </Panel>
      </div>
    </main>
  );
}

function ObjectiveMetric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-md border border-white/8 bg-white/[0.03] p-2">
      <p className="text-[0.62rem] uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-100">{value}</p>
    </div>
  );
}

function TemporalStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-white/8 bg-black/20 p-3">
      <div className="flex items-center gap-2">
        <Clock3 className="h-3.5 w-3.5 text-aether-gold" />
        <p className="text-[0.62rem] uppercase tracking-[0.16em] text-slate-500">{label}</p>
      </div>
      <p className="mt-2 text-sm font-semibold text-slate-100">{value}</p>
    </div>
  );
}

function ConfidenceTrend({ value, trend }: { value: number; trend: string }) {
  const segments = [42, 58, 51, 64, value];

  return (
    <div className="mt-3">
      <div className="flex items-end gap-1">
        {segments.map((segment, index) => (
          <span
            key={`${segment}-${index}`}
            className="w-full rounded-sm bg-aether-blue/35"
            style={{ height: `${Math.max(12, segment / 2.6)}px` }}
          />
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
        <span>Confidence trend</span>
        <span className={trend.startsWith("-") ? "text-aether-ember" : "text-aether-mint"}>
          {trend}
        </span>
      </div>
    </div>
  );
}
