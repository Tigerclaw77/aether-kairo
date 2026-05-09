import { Activity, Database, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { opportunities, systemState, terminalEvents } from "@/data/orchestration";

export function RightSidebar() {
  const exceptional = opportunities.filter((opportunity) => opportunity.opportunityScore >= 95).length;
  const strong = opportunities.filter(
    (opportunity) => opportunity.opportunityScore >= 85 && opportunity.opportunityScore < 95
  ).length;

  return (
    <aside className="space-y-4">
      <Panel className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="aether-kicker">Terminal State</p>
            <h2 className="mt-2 text-lg font-semibold text-slate-100">{systemState.readiness}</h2>
          </div>
          <ShieldCheck className="h-5 w-5 text-aether-mint" />
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3">
          <StateMetric label="Signals" value={systemState.indexedSignals} />
          <StateMetric label="Ranked" value={systemState.rankedOpportunities} />
          <StateMetric label="Suppressed" value={systemState.suppressed} />
          <StateMetric label="Sweep" value={systemState.lastSweep} />
        </dl>

        <div className="mt-4 rounded-lg border border-aether-blue/20 bg-aether-blue/10 p-3">
          <p className="text-xs uppercase tracking-[0.18em] text-blue-100/75">Mode</p>
          <p className="mt-1 text-sm text-blue-50">{systemState.scanMode}</p>
          <p className="mt-2 text-xs leading-5 text-blue-100/70">{systemState.orchestrationMode}</p>
        </div>
      </Panel>

      <Panel className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="aether-kicker">Score Bands</p>
            <h2 className="mt-2 text-lg font-semibold text-slate-100">Prioritization Logic</h2>
          </div>
          <Activity className="h-5 w-5 text-aether-gold" />
        </div>

        <div className="mt-5 space-y-3">
          <ScoreBand label="95-100" description="Exceptional asymmetric opportunity" tone="gold" count={exceptional} />
          <ScoreBand label="85-94" description="Strong opportunity" tone="mint" count={strong} />
          <ScoreBand label="75-84" description="Watchlist or plausible opportunity" tone="yellow" />
          <ScoreBand label="Below 75" description="Lower-confidence or lower-priority" tone="silver" />
        </div>
      </Panel>

      <Panel className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="aether-kicker">Staff Log</p>
            <h2 className="mt-2 text-lg font-semibold text-slate-100">Scan Interpretation</h2>
          </div>
          <Database className="h-5 w-5 text-aether-silver" />
        </div>

        <ul className="mt-5 space-y-3">
          {terminalEvents.map((event) => (
            <li key={event} className="rounded-md border border-white/8 bg-white/[0.025] px-3 py-3">
              <p className="text-xs leading-5 text-slate-400">{event}</p>
            </li>
          ))}
        </ul>
      </Panel>
    </aside>
  );
}

function StateMetric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-white/8 bg-white/[0.035] p-3">
      <dt className="text-[0.65rem] uppercase tracking-[0.18em] text-slate-500">{label}</dt>
      <dd className="mt-1 text-lg font-semibold text-slate-100">{value}</dd>
    </div>
  );
}

function ScoreBand({
  label,
  description,
  tone,
  count
}: {
  label: string;
  description: string;
  tone: "gold" | "mint" | "yellow" | "silver";
  count?: number;
}) {
  return (
    <div className="rounded-lg border border-white/8 bg-black/20 p-3">
      <div className="flex items-center justify-between gap-3">
        <Badge tone={tone}>{label}</Badge>
        {typeof count === "number" ? <span className="text-xs text-slate-500">{count} found</span> : null}
      </div>
      <p className="mt-3 text-sm leading-5 text-slate-300">{description}</p>
    </div>
  );
}
