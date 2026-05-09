import { AlertTriangle, Database, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { alerts, memoryReferences, systemState } from "@/data/orchestration";

export function RightSidebar() {
  return (
    <aside className="space-y-4">
      <Panel className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="aether-kicker">Operations State</p>
            <h2 className="mt-2 text-lg font-semibold text-slate-100">{systemState.readiness}</h2>
          </div>
          <ShieldCheck className="h-5 w-5 text-aether-mint" />
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3">
          <StateMetric label="Objectives" value={systemState.activeObjectives} />
          <StateMetric label="Momentum" value={systemState.momentumShifts} />
          <StateMetric label="Changes" value={systemState.watchedChanges} />
          <StateMetric label="Escalations" value={systemState.escalations} />
          <StateMetric label="Window" value={systemState.synthesisWindow} />
          <StateMetric label="Memos" value={systemState.decisionMemos} />
        </dl>

        <div className="mt-4 rounded-lg border border-aether-blue/20 bg-aether-blue/10 p-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs uppercase tracking-[0.18em] text-blue-100/75">Continuity</p>
            <span className="text-xs text-blue-100/60">{systemState.lastSweep}</span>
          </div>
          <p className="mt-1 text-sm text-blue-50">{systemState.continuity}</p>
          <p className="mt-2 text-xs leading-5 text-blue-100/70">{systemState.orchestrationMode}</p>
        </div>
      </Panel>

      <Panel className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="aether-kicker">Watchlist</p>
            <h2 className="mt-2 text-lg font-semibold text-slate-100">Objective Escalations</h2>
          </div>
          <AlertTriangle className="h-5 w-5 text-aether-gold" />
        </div>

        <div className="mt-5 space-y-3">
          {alerts.map((alert) => (
            <div key={alert.label} className="rounded-lg border border-white/8 bg-black/20 p-3">
              <div className="flex items-center justify-between gap-3">
                <Badge tone={alert.severity === "Opportunity" ? "mint" : "gold"}>
                  {alert.severity}
                </Badge>
                <span className="text-xs text-slate-500">{alert.unit}</span>
              </div>
              <p className="mt-3 text-sm leading-5 text-slate-300">{alert.label}</p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="aether-kicker">Memory Layer</p>
            <h2 className="mt-2 text-lg font-semibold text-slate-100">Objective Recall</h2>
          </div>
          <Database className="h-5 w-5 text-aether-silver" />
        </div>

        <ul className="mt-5 space-y-3">
          {memoryReferences.map((reference) => (
            <li
              key={reference.title}
              className="rounded-md border border-white/8 bg-white/[0.025] px-3 py-3"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-200">{reference.title}</p>
                <span className="text-xs text-slate-500">{reference.unit}</span>
              </div>
              <p className="mt-2 text-xs leading-5 text-slate-400">{reference.detail}</p>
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
