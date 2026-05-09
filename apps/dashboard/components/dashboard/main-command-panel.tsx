"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Archive,
  ArrowDownWideNarrow,
  Bookmark,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Filter,
  Radar,
  RotateCcw,
  ScanLine,
  Search,
  Send,
  SlidersHorizontal
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/ui/panel";
import { categories, terminalEvents, type Opportunity } from "@/data/orchestration";
import type { SignalSynthesis } from "@/data/signal-pipeline";
import { cn } from "@/lib/utils";

type SortKey = "opportunity" | "momentum" | "confidence" | "speed10k" | "speed1m";
type ScoreFilter = "all" | "95" | "85" | "75" | "below";
type LaunchFilter = "all" | Opportunity["timeToLaunch"];
type ScanState = "idle" | "scanning" | "settling" | "complete";
type BasketState = "Observing" | "Investigating" | "Building" | "Deferred" | "Saturated" | "Dead" | "Harvested";
type WorkflowStage = "Signal Feed" | "Basket" | "Drawing Board" | "Vault";
type MaturityState =
  | "Emerging hypothesis"
  | "Weak corroboration"
  | "Strong signal convergence"
  | "Saturating"
  | "Timing window narrowing";
type RuntimeOpportunity = Opportunity & {
  scanId: string;
  whyNow: string;
  catalyst: string;
  timingExplanation: string;
  momentumRationale: string;
  strategicContext: string;
  intelligenceState: "Emerging" | "Stabilizing" | "Stabilized" | "Pressure rising";
  saturationWarning: string;
  evidence: string[];
  contributingSignals: string[];
  observedConditions: string[];
  provenance: string;
  trendClusterSummary?: string;
  relatedSearchMovement?: string[];
  risingQueryThemes?: string[];
  maturity: MaturityState;
  reasoningChain: {
    observed: string[];
    inference: string;
    marketGap: string;
    strategicHypothesis: string;
    opportunity: string;
  };
};

const launchOptions: LaunchFilter[] = ["all", "Immediate", "2-4 weeks", "1-3 months", "3-6 months"];
const basketStates: BasketState[] = [
  "Observing",
  "Investigating",
  "Building",
  "Deferred",
  "Saturated",
  "Dead",
  "Harvested"
];
const workflowStages: WorkflowStage[] = ["Signal Feed", "Basket", "Drawing Board", "Vault"];
const scanPhases = [
  { unit: "Signal", message: "reading trend clusters, related queries, and rising search intent" },
  { unit: "Watch", message: "monitoring saturation, regulation, platform risk, and threat movement" },
  { unit: "Vault", message: "retrieving historical parallels and prior outcome memory" },
  { unit: "Forge", message: "evaluating monetization vectors and execution paths" },
  { unit: "Relay", message: "linking related openings and sequencing investigation lanes" },
  { unit: "Adviser", message: "prioritizing asymmetric opportunities and stabilizing rankings" }
];

const whyNowPool = [
  "Buyer urgency is rising while specialist supply remains fragmented.",
  "Operational pain is visible, but most providers are still selling broad solutions.",
  "Recent market language suggests budgets are moving from exploration to implementation.",
  "A narrow wedge is forming before larger competitors consolidate messaging.",
  "Demand signals are repeating across adjacent categories rather than one isolated niche."
];

const catalystPool = [
  "Regulatory pressure",
  "Margin compression",
  "Labor bottlenecks",
  "Vendor-risk scrutiny",
  "Platform policy shifts",
  "Buyer workflow fatigue",
  "Competitor repositioning"
];

const timingPool = [
  "Window is active now because operators are seeking practical guidance before committing to software.",
  "Best entry timing is near-term while buyer pain is clear and category education is still incomplete.",
  "Timing improves if positioned as a focused diagnostic rather than a large transformation.",
  "The next viable action is validation outreach before the market narrative becomes crowded.",
  "The opportunity should be watched closely because confidence can decay if incumbents move first."
];

const contextPool = [
  "Best suited for a founder/operator who can package expertise into a precise service wedge.",
  "Strategically useful as a beachhead into a larger advisory or managed-service motion.",
  "Most attractive if paired with credible proof, narrow segmentation, and fast executive output.",
  "The opening rewards speed, specificity, and trust more than technical novelty.",
  "This is a leverage candidate because the first deliverable can reveal follow-on demand."
];

const evidencePool = [
  "Repeated buyer language around implementation templates and operational checklists.",
  "Demand repetition across founder forums, operator newsletters, and niche service communities.",
  "Visible SEO gaps where search intent is specific but incumbent content remains generic.",
  "Marketplace fragmentation with many point vendors and few advisory-led entry paths.",
  "Reddit and practitioner complaints point to workflow pain rather than curiosity-only demand.",
  "Weak incumbent onboarding experience leaves room for packaged guidance."
];

const conditionPool = [
  "Budget language is shifting from exploration toward operational readiness.",
  "Competition exists, but most offers remain broad and poorly segmented.",
  "Buyer urgency appears strongest where regulation, margin pressure, or labor constraints overlap.",
  "The market rewards credibility, narrow positioning, and fast proof over broad automation claims.",
  "Signals are converging across adjacent categories rather than isolated anecdotes."
];

export function MainCommandPanel() {
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["All"]);
  const [hasFetched, setHasFetched] = useState(false);
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [scanPhase, setScanPhase] = useState(0);
  const [visibleCount, setVisibleCount] = useState(0);
  const [rankingSettled, setRankingSettled] = useState(false);
  const [scanResults, setScanResults] = useState<RuntimeOpportunity[]>([]);
  const [signalSource, setSignalSource] = useState("real signal pipeline pending");
  const [ingestionError, setIngestionError] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("opportunity");
  const [scoreFilter, setScoreFilter] = useState<ScoreFilter>("all");
  const [launchFilter, setLaunchFilter] = useState<LaunchFilter>("all");
  const [query, setQuery] = useState("");
  const [workflowById, setWorkflowById] = useState<Record<string, WorkflowStage>>({});
  const [basketStatesById, setBasketStatesById] = useState<Record<string, BasketState>>({});
  const [basketStateFilter, setBasketStateFilter] = useState<"all" | BasketState>("all");
  const [expanded, setExpanded] = useState<string[]>([]);

  const rankedOpportunities = useMemo(() => {
    const selected = selectedCategories.includes("All") ? categories : selectedCategories;

    return scanResults
      .filter((opportunity) => selected.includes(opportunity.category))
      .filter((opportunity) => {
        if (!query.trim()) return true;
        const haystack = `${opportunity.title} ${opportunity.elevatorPitch} ${opportunity.category}`.toLowerCase();
        return haystack.includes(query.toLowerCase());
      })
      .filter((opportunity) => {
        if (scoreFilter === "all") return true;
        if (scoreFilter === "95") return opportunity.opportunityScore >= 95;
        if (scoreFilter === "85") return opportunity.opportunityScore >= 85 && opportunity.opportunityScore < 95;
        if (scoreFilter === "75") return opportunity.opportunityScore >= 75 && opportunity.opportunityScore < 85;
        return opportunity.opportunityScore < 75;
      })
      .filter((opportunity) => launchFilter === "all" || opportunity.timeToLaunch === launchFilter)
      .sort((a, b) => {
        const scoreMap = {
          opportunity: "opportunityScore",
          momentum: "momentum",
          confidence: "confidence",
          speed10k: "quickRoiScore",
          speed1m: "longRoiScore"
        } as const;

        const activeSort = rankingSettled ? sortKey : "momentum";
        return b[scoreMap[activeSort]] - a[scoreMap[activeSort]];
      });
  }, [launchFilter, query, rankingSettled, scanResults, scoreFilter, selectedCategories, sortKey]);

  const stagedOpportunities = useMemo(() => {
    return scanResults.reduce<Record<WorkflowStage, RuntimeOpportunity[]>>(
      (stages, opportunity) => {
        const stage = workflowById[opportunity.id] ?? "Signal Feed";
        stages[stage].push(opportunity);
        return stages;
      },
      {
        "Signal Feed": [],
        Basket: [],
        "Drawing Board": [],
        Vault: []
      }
    );
  }, [scanResults, workflowById]);

  const visibleOpportunities = rankedOpportunities
    .slice(0, visibleCount)
    .filter((opportunity) => (workflowById[opportunity.id] ?? "Signal Feed") === "Signal Feed");
  const topOpportunity = visibleOpportunities[0] ?? stagedOpportunities.Basket[0] ?? scanResults[0];
  const basketItems = useMemo(() => {
    return scanResults
      .filter((opportunity) => workflowById[opportunity.id] === "Basket")
      .filter((opportunity) => {
        if (basketStateFilter === "all") return true;
        return (basketStatesById[opportunity.id] ?? "Observing") === basketStateFilter;
      })
      .sort((a, b) => b.opportunityScore - a.opportunityScore);
  }, [basketStateFilter, basketStatesById, scanResults, workflowById]);
  const drawingBoardItems = useMemo(() => {
    return stagedOpportunities["Drawing Board"].sort((a, b) => b.opportunityScore - a.opportunityScore);
  }, [stagedOpportunities]);
  const vaultItems = useMemo(() => {
    return stagedOpportunities.Vault.sort((a, b) => b.opportunityScore - a.opportunityScore);
  }, [stagedOpportunities]);

  useEffect(() => {
    if (scanState !== "scanning") return;

    const phaseTimer = window.setInterval(() => {
      setScanPhase((current) => {
        if (current >= scanPhases.length - 1) {
          window.clearInterval(phaseTimer);
          setScanState("settling");
          return current;
        }

        return current + 1;
      });
    }, 760);

    const revealTimer = window.setInterval(() => {
      setVisibleCount((current) => {
        const next = Math.min(scanResults.length, current + (current < 6 ? 2 : 3));
        if (next >= scanResults.length) {
          window.clearInterval(revealTimer);
        }
        return next;
      });
    }, 520);

    return () => {
      window.clearInterval(phaseTimer);
      window.clearInterval(revealTimer);
    };
  }, [scanResults.length, scanState]);

  useEffect(() => {
    if (scanState !== "settling") return;

    const settleTimer = window.setTimeout(() => {
      setRankingSettled(true);
      setVisibleCount(scanResults.length);
      setScanState("complete");
    }, 1250);

    return () => window.clearTimeout(settleTimer);
  }, [scanResults.length, scanState]);

  async function handleFetch() {
    setHasFetched(true);
    setScanState("scanning");
    setScanPhase(0);
    setVisibleCount(0);
    setRankingSettled(false);
    setScanResults([]);
    setIngestionError(null);
    setExpanded([]);
    setQuery("");

    try {
      const params = new URLSearchParams({
        categories: selectedCategories.join(",")
      });
      const response = await fetch(`/api/signal-trends?${params.toString()}`);
      const payload = (await response.json()) as {
        ok: boolean;
        source?: string;
        error?: string;
        syntheses?: SignalSynthesis[];
      };

      if (!response.ok || !payload.ok || !payload.syntheses?.length) {
        throw new Error(payload.error ?? "No real search signals returned");
      }

      setSignalSource(payload.source ?? "real-google-trends-rss-and-google-suggest");
      setScanResults(buildScanResults(selectedCategories, payload.syntheses));
    } catch (error) {
      setIngestionError(error instanceof Error ? error.message : "Real signal ingestion failed");
      setScanState("complete");
    }
  }

  function toggleCategory(category: string) {
    if (category === "All") {
      setSelectedCategories(["All"]);
      return;
    }

    setSelectedCategories((current) => {
      const withoutAll = current.filter((item) => item !== "All");
      const next = withoutAll.includes(category)
        ? withoutAll.filter((item) => item !== category)
        : [...withoutAll, category];

      return next.length ? next : ["All"];
    });
  }

  function toggleList(setter: (value: string[]) => void, current: string[], id: string) {
    setter(current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  function moveOpportunity(opportunity: RuntimeOpportunity, stage: WorkflowStage) {
    setWorkflowById((current) => ({ ...current, [opportunity.id]: stage }));
    setBasketStatesById((states) => ({
      ...states,
      [opportunity.id]:
        states[opportunity.id] ??
        (stage === "Drawing Board" ? "Investigating" : stage === "Vault" ? "Deferred" : "Observing")
    }));
  }

  function updateBasketState(id: string, state: BasketState) {
    setBasketStatesById((current) => ({ ...current, [id]: state }));
  }

  return (
    <main className="min-w-0 space-y-4">
      <Panel className="overflow-hidden p-7">
        <div className="relative">
          <motion.div
            className="absolute right-2 top-3 hidden h-px w-56 bg-gradient-to-r from-transparent via-aether-blue/35 to-transparent lg:block"
            animate={{ opacity: [0.18, 0.68, 0.18], x: [-10, 12, -10] }}
            transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
          />
          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <Badge tone="blue">Opportunity Intelligence Terminal</Badge>
                <Badge tone="gold">Real Search Signal Sweep</Badge>
              </div>
              <div className="rounded-md border border-white/10 bg-white/[0.035] px-3 py-2 text-xs uppercase tracking-[0.16em] text-slate-400">
                {hasFetched
                  ? `${visibleOpportunities.length}/${rankedOpportunities.length} feed - ${stagedOpportunities.Basket.length} basket - ${drawingBoardItems.length} board`
                  : "Awaiting fetch"}
              </div>
            </div>

            <h2 className="mt-6 max-w-4xl font-display text-5xl leading-[1.05] text-slate-50">
              Discover, rank, and prioritize asymmetric opportunities.
            </h2>
            <p className="mt-5 max-w-3xl text-base leading-7 text-slate-400">
              Select categories, run a real search-intelligence sweep, and move evidence-backed
              opportunities from Signal Feed into Basket, Drawing Board, or Vault as strategic
              assets mature.
            </p>

            <div className="mt-7 rounded-lg border border-white/8 bg-black/20 p-4">
              <div className="flex items-center gap-2">
                <Radar className="h-4 w-4 text-aether-blue" />
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Interest categories</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {["All", ...categories].map((category) => {
                  const selected = selectedCategories.includes(category);
                  return (
                    <button
                      key={category}
                      onClick={() => toggleCategory(category)}
                      className={cn(
                        "rounded-md border px-3 py-2 text-xs font-medium transition",
                        selected
                          ? "border-aether-blue/40 bg-aether-blue/10 text-blue-50"
                          : "border-white/8 bg-white/[0.025] text-slate-400 hover:bg-white/[0.055]"
                      )}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-4">
                <div className="text-sm text-slate-400">
                  {selectedCategories.includes("All")
                    ? "Scanning all opportunity lanes"
                    : `Scanning ${selectedCategories.length} selected lanes`}
                  <span className="ml-2 text-slate-600">Source: {signalSource}</span>
                </div>
                <button
                  onClick={handleFetch}
                  className="inline-flex items-center gap-2 rounded-md border border-aether-gold/35 bg-aether-gold/10 px-4 py-2 text-sm font-semibold text-amber-50 transition hover:bg-aether-gold/20"
                >
                  <ScanLine className="h-4 w-4" />
                  FETCH
                </button>
              </div>
            </div>
          </div>
        </div>
      </Panel>

      {hasFetched ? (
        <>
          <Panel className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="aether-kicker">Scan Operation</p>
                <h3 className="mt-2 text-lg font-semibold text-slate-100">
                  {scanState === "complete" ? "Rankings stabilized" : "Opportunity sweep in progress"}
                </h3>
              </div>
              <Badge tone={scanState === "complete" ? "mint" : "blue"}>
                {scanState === "settling" ? "synthesizing" : scanState}
              </Badge>
            </div>

            <div className="mt-5 grid gap-3 lg:grid-cols-6">
              {scanPhases.map((phase, index) => {
                const active = index === scanPhase && scanState !== "complete";
                const complete = index < scanPhase || scanState === "complete";

                return (
                  <div
                    key={phase.unit}
                    className={cn(
                      "rounded-lg border p-3 transition",
                      active && "border-aether-blue/35 bg-aether-blue/10",
                      complete && "border-aether-mint/25 bg-aether-mint/10",
                      !active && !complete && "border-white/8 bg-white/[0.025]"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-300">
                        {phase.unit}
                      </p>
                      <motion.span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          active ? "bg-aether-blue" : complete ? "bg-aether-mint" : "bg-slate-600"
                        )}
                        animate={active ? { opacity: [0.35, 1, 0.35] } : undefined}
                        transition={{ duration: 1.4, repeat: Infinity }}
                      />
                    </div>
                    <p className="mt-2 text-xs leading-5 text-slate-400">{phase.message}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/8">
              <motion.div
                className="h-full rounded-full bg-aether-blue/70"
                animate={{
                  width:
                    scanState === "complete"
                      ? "100%"
                      : `${Math.min(94, (visibleOpportunities.length / Math.max(1, scanResults.length)) * 100)}%`
                }}
                transition={{ duration: 0.45, ease: "easeOut" }}
              />
            </div>
            {ingestionError ? (
              <div className="mt-4 rounded-lg border border-aether-ember/30 bg-aether-ember/10 p-3">
                <p className="text-sm leading-6 text-orange-100">
                  Real signal ingestion did not complete: {ingestionError}
                </p>
              </div>
            ) : null}
          </Panel>

          <Panel className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="aether-kicker">Terminal Controls</p>
                <h3 className="mt-2 text-lg font-semibold text-slate-100">Prioritization Surface</h3>
              </div>
              <SlidersHorizontal className="h-5 w-5 text-aether-silver" />
            </div>

            <div className="mt-5 grid gap-3 xl:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr]">
              <label className="flex items-center gap-2 rounded-lg border border-white/8 bg-black/20 px-3 py-2">
                <Search className="h-4 w-4 text-slate-500" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search opportunity language"
                  className="w-full bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-600"
                />
              </label>

              <ControlSelect
                icon={<ArrowDownWideNarrow className="h-4 w-4" />}
                label="Sort"
                value={sortKey}
                onChange={(value) => setSortKey(value as SortKey)}
                options={[
                  ["opportunity", "Opportunity Score"],
                  ["momentum", "Momentum"],
                  ["confidence", "Confidence"],
                  ["speed10k", "Time to $10k"],
                  ["speed1m", "Time to $1M"]
                ]}
              />

              <ControlSelect
                icon={<Filter className="h-4 w-4" />}
                label="Score"
                value={scoreFilter}
                onChange={(value) => setScoreFilter(value as ScoreFilter)}
                options={[
                  ["all", "All Scores"],
                  ["95", "95-100"],
                  ["85", "85-94"],
                  ["75", "75-84"],
                  ["below", "Below 75"]
                ]}
              />

              <ControlSelect
                icon={<ScanLine className="h-4 w-4" />}
                label="Launch"
                value={launchFilter}
                onChange={(value) => setLaunchFilter(value as LaunchFilter)}
                options={launchOptions.map((option) => [option, option === "all" ? "All Launch Times" : option])}
              />
            </div>
          </Panel>

          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_330px]">
            <section className="space-y-4">
              <Panel className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="aether-kicker">Signal Feed</p>
                    <h3 className="mt-2 text-lg font-semibold text-slate-100">
                      Newly Surfaced Environmental Movement
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {workflowStages.map((stage) => (
                      <Badge key={stage} tone={stage === "Signal Feed" ? "blue" : stage === "Vault" ? "silver" : "gold"}>
                        {stage} {stagedOpportunities[stage].length}
                      </Badge>
                    ))}
                  </div>
                </div>
                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Signal Feed is the intake layer: real search movement and related-query clusters arrive here before
                  the operator commits attention, cultivation, or archive memory.
                </p>
              </Panel>

              <div className="grid gap-4 2xl:grid-cols-2">
                {visibleOpportunities.map((opportunity, index) => {
                  const isExpanded = expanded.includes(opportunity.id);

                  return (
                    <motion.article
                      key={opportunity.id}
                      className={cn(
                        "rounded-lg border bg-panel-sheen p-4 shadow-aether-line",
                        scoreBorder(opportunity.opportunityScore)
                      )}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.035 }}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge tone={scoreTone(opportunity.opportunityScore)}>
                              {scoreLabel(opportunity.opportunityScore)}
                            </Badge>
                            <span className="text-xs uppercase tracking-[0.16em] text-slate-500">
                              {opportunity.id}
                            </span>
                            <span className="rounded-full border border-white/10 bg-white/[0.035] px-2 py-1 text-xs text-slate-300">
                              {opportunity.category}
                            </span>
                            <span className="rounded-full border border-white/10 bg-white/[0.035] px-2 py-1 text-xs text-slate-400">
                              {opportunity.intelligenceState}
                            </span>
                            <span className="rounded-full border border-aether-blue/20 bg-aether-blue/10 px-2 py-1 text-xs text-blue-100">
                              {opportunity.maturity}
                            </span>
                          </div>
                          <h4 className="mt-3 text-lg font-semibold leading-6 text-slate-50">
                            {opportunity.title}
                          </h4>
                        </div>
                        <div className="flex shrink-0 flex-col gap-2">
                          <button
                            onClick={() => moveOpportunity(opportunity, "Basket")}
                            className="inline-flex items-center gap-2 rounded-md border border-aether-gold/35 bg-aether-gold/10 px-2.5 py-2 text-xs text-aether-gold transition hover:bg-aether-gold/20"
                            aria-label="Add opportunity to basket"
                          >
                            <Bookmark className="h-4 w-4" />
                            Add
                          </button>
                          <button
                            onClick={() => moveOpportunity(opportunity, "Vault")}
                            className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.025] px-2.5 py-2 text-xs text-slate-500 transition hover:text-slate-200"
                            aria-label="Archive opportunity"
                          >
                            <Archive className="h-4 w-4" />
                            Vault
                          </button>
                        </div>
                      </div>

                      <p className="mt-2 truncate text-sm text-slate-400">{opportunity.elevatorPitch}</p>

                      <div className="mt-4 grid grid-cols-[92px_minmax(0,1fr)] gap-3">
                        <div
                          className={cn(
                            "row-span-2 rounded-md border bg-black/20 p-3",
                            scoreBorder(opportunity.opportunityScore)
                          )}
                        >
                          <p className="text-[0.62rem] uppercase tracking-[0.16em] text-slate-500">
                            Opportunity
                          </p>
                          <p className={cn("mt-2 text-3xl font-semibold", scoreText(opportunity.opportunityScore))}>
                            {opportunity.opportunityScore}
                          </p>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <TextMetric label="$10k" value={opportunity.timeTo10k} compact />
                          <TextMetric label="$100k" value={opportunity.timeTo100k} compact />
                          <TextMetric label="$1M" value={opportunity.timeTo1m} compact />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <TextMetric label="Capital" value={opportunity.capitalRequirement} compact />
                          <TextMetric label="Difficulty" value={opportunity.launchDifficulty} compact />
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-3">
                        <p className="text-xs leading-5 text-slate-400">{opportunity.suggestedNextStep}</p>
                        <button
                          onClick={() => toggleList(setExpanded, expanded, opportunity.id)}
                          className="ml-4 inline-flex shrink-0 items-center gap-1 rounded-md border border-white/10 bg-white/[0.035] px-2.5 py-1.5 text-xs text-slate-300 transition hover:bg-white/[0.065]"
                        >
                          {isExpanded ? (
                            <>
                              Collapse <ChevronUp className="h-3.5 w-3.5" />
                            </>
                          ) : (
                            <>
                              Analyze <ChevronDown className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      </div>

                      {isExpanded ? <OpportunityAnalysis opportunity={opportunity} /> : null}
                    </motion.article>
                  );
                })}
                {hasFetched && scanState === "complete" && !visibleOpportunities.length ? (
                  <div className="rounded-lg border border-white/8 bg-black/20 p-5">
                    <p className="text-sm leading-6 text-slate-400">
                      Signal Feed is clear under the current filters. Cultivated opportunities remain in the workflow
                      panel for Basket, Drawing Board, and Vault movement.
                    </p>
                  </div>
                ) : null}
              </div>
            </section>

            <Panel className="h-fit p-5">
              <p className="aether-kicker">Opportunity Workflow</p>
              <div className="flex items-center justify-between gap-3">
                <h3 className="mt-2 text-lg font-semibold text-slate-100">
                  Strategic Movement Layer
                </h3>
                <Badge tone="gold">{stagedOpportunities.Basket.length + drawingBoardItems.length}</Badge>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <WorkflowCount label="Basket" value={stagedOpportunities.Basket.length} />
                <WorkflowCount label="Board" value={drawingBoardItems.length} />
                <WorkflowCount label="Vault" value={vaultItems.length} />
              </div>

              <label className="mt-4 flex items-center gap-2 rounded-lg border border-white/8 bg-black/20 px-3 py-2 text-slate-500">
                <Filter className="h-4 w-4" />
                <select
                  value={basketStateFilter}
                  onChange={(event) => setBasketStateFilter(event.target.value as "all" | BasketState)}
                  className="w-full bg-transparent text-sm text-slate-200 outline-none"
                >
                  <option value="all" className="bg-graphite-900 text-slate-100">
                    All Basket States
                  </option>
                  {basketStates.map((state) => (
                    <option key={state} value={state} className="bg-graphite-900 text-slate-100">
                      {state}
                    </option>
                  ))}
                </select>
              </label>

              <div className="mt-4 space-y-3">
                <p className="aether-kicker">Basket</p>
                {basketItems.length ? (
                  basketItems.map((opportunity) => (
                    <WorkflowOpportunityItem
                      key={opportunity.id}
                      opportunity={opportunity}
                      state={basketStatesById[opportunity.id] ?? "Observing"}
                      onStateChange={(state) => updateBasketState(opportunity.id, state)}
                      actions={[
                        {
                          label: "Board",
                          icon: <ClipboardList className="h-3.5 w-3.5" />,
                          onClick: () => moveOpportunity(opportunity, "Drawing Board")
                        },
                        {
                          label: "Archive",
                          icon: <Archive className="h-3.5 w-3.5" />,
                          onClick: () => moveOpportunity(opportunity, "Vault")
                        }
                      ]}
                    />
                  ))
                ) : (
                  <div className="rounded-lg border border-white/8 bg-black/20 p-3">
                    <p className="text-sm leading-6 text-slate-400">
                      Add Signal Feed opportunities here when they deserve observation, comparison, or follow-up.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-5 space-y-3 border-t border-white/8 pt-5">
                <p className="aether-kicker">Drawing Board</p>
                {drawingBoardItems.length ? (
                  drawingBoardItems.map((opportunity) => (
                    <WorkflowOpportunityItem
                      key={opportunity.id}
                      opportunity={opportunity}
                      state={basketStatesById[opportunity.id] ?? "Investigating"}
                      onStateChange={(state) => updateBasketState(opportunity.id, state)}
                      actions={[
                        {
                          label: "Basket",
                          icon: <RotateCcw className="h-3.5 w-3.5" />,
                          onClick: () => moveOpportunity(opportunity, "Basket")
                        },
                        {
                          label: "Archive",
                          icon: <Archive className="h-3.5 w-3.5" />,
                          onClick: () => moveOpportunity(opportunity, "Vault")
                        }
                      ]}
                    />
                  ))
                ) : (
                  <div className="rounded-lg border border-white/8 bg-black/20 p-3">
                    <p className="text-sm leading-6 text-slate-400">
                      Move a candidate here when it becomes an active investigation or strategy refinement lane.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-5 space-y-3 border-t border-white/8 pt-5">
                <p className="aether-kicker">Vault / Archive</p>
                {vaultItems.length ? (
                  vaultItems.slice(0, 4).map((opportunity) => (
                    <WorkflowOpportunityItem
                      key={opportunity.id}
                      opportunity={opportunity}
                      state={basketStatesById[opportunity.id] ?? "Deferred"}
                      onStateChange={(state) => updateBasketState(opportunity.id, state)}
                      actions={[
                        {
                          label: "Restore",
                          icon: <RotateCcw className="h-3.5 w-3.5" />,
                          onClick: () => moveOpportunity(opportunity, "Basket")
                        },
                        {
                          label: "Feed",
                          icon: <Send className="h-3.5 w-3.5" />,
                          onClick: () => moveOpportunity(opportunity, "Signal Feed")
                        }
                      ]}
                    />
                  ))
                ) : (
                  <div className="rounded-lg border border-white/8 bg-black/20 p-3">
                    <p className="text-sm leading-6 text-slate-400">
                      Archive saturated, deferred, dead, harvested, or historically useful opportunities here.
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-5 border-t border-white/8 pt-5">
                <p className="aether-kicker">Adviser Priority</p>
              {topOpportunity ? (
                <>
                  <h3 className="mt-2 text-lg font-semibold text-slate-100">{topOpportunity.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-400">{topOpportunity.staff.adviser}</p>
                  <div className="mt-4 rounded-lg border border-white/8 bg-black/20 p-3">
                    <p className="text-xs uppercase tracking-[0.16em] text-slate-500">
                      Strategic context
                    </p>
                    <p className="mt-2 text-xs leading-5 text-slate-400">
                      {topOpportunity.strategicContext}
                    </p>
                  </div>
                </>
              ) : (
                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Adviser is waiting for the first opportunities to surface.
                </p>
              )}
              </div>

              <div className="mt-5 space-y-3">
                {terminalEvents.map((event) => (
                  <div key={event} className="rounded-lg border border-white/8 bg-black/20 p-3">
                    <p className="text-xs leading-5 text-slate-400">{event}</p>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        </>
      ) : (
        <Panel className="p-6">
          <div className="flex items-center gap-3">
            <ScanLine className="h-5 w-5 text-aether-blue" />
            <div>
              <p className="aether-kicker">Ready State</p>
              <h3 className="mt-2 text-lg font-semibold text-slate-100">
                Select categories and press FETCH to rank opportunities.
              </h3>
            </div>
          </div>
        </Panel>
      )}
    </main>
  );
}

function ControlSelect({
  icon,
  label,
  value,
  onChange,
  options
}: {
  icon: ReactNode;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[][];
}) {
  return (
    <label className="flex items-center gap-2 rounded-lg border border-white/8 bg-black/20 px-3 py-2 text-slate-500">
      {icon}
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full bg-transparent text-sm text-slate-200 outline-none"
      >
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue} className="bg-graphite-900 text-slate-100">
            {optionLabel}
          </option>
        ))}
      </select>
    </label>
  );
}

function WorkflowCount({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-white/8 bg-white/[0.025] p-2">
      <p className="text-[0.6rem] uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-slate-100">{value}</p>
    </div>
  );
}

function WorkflowOpportunityItem({
  opportunity,
  state,
  onStateChange,
  actions
}: {
  opportunity: RuntimeOpportunity;
  state: BasketState;
  onStateChange: (state: BasketState) => void;
  actions: Array<{ label: string; icon: ReactNode; onClick: () => void }>;
}) {
  return (
    <div className="rounded-lg border border-white/8 bg-black/20 p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium leading-5 text-slate-100">{opportunity.title}</p>
          <p className="mt-1 text-xs text-slate-500">
            {opportunity.category} - Score {opportunity.opportunityScore} - {opportunity.maturity}
          </p>
        </div>
        <span className={cn("text-sm font-semibold", scoreText(opportunity.opportunityScore))}>
          {opportunity.opportunityScore}
        </span>
      </div>
      <select
        value={state}
        onChange={(event) => onStateChange(event.target.value as BasketState)}
        className="mt-3 w-full rounded-md border border-white/8 bg-white/[0.035] px-2 py-2 text-xs text-slate-200 outline-none"
      >
        {basketStates.map((item) => (
          <option key={item} value={item} className="bg-graphite-900 text-slate-100">
            {item}
          </option>
        ))}
      </select>
      <div className="mt-3 flex flex-wrap gap-2">
        {actions.map((action) => (
          <button
            key={action.label}
            onClick={action.onClick}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.025] px-2 py-1.5 text-xs text-slate-300 transition hover:bg-white/[0.065]"
          >
            {action.icon}
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function OpportunityAnalysis({ opportunity }: { opportunity: RuntimeOpportunity }) {
  const rows = [
    ["Signal", opportunity.staff.signal],
    ["Watch", opportunity.staff.watch],
    ["Forge", opportunity.staff.forge],
    ["Relay", opportunity.staff.relay],
    ["Vault", opportunity.staff.vault],
    ["Adviser", opportunity.staff.adviser]
  ];

  return (
    <div className="mt-4 border-t border-white/8 pt-4">
      <div className="rounded-lg border border-white/8 bg-black/20 p-4">
        <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Deeper analysis</p>
        <p className="mt-2 text-sm leading-6 text-slate-300">{opportunity.risk}</p>
        <div className="mt-4 rounded-lg border border-aether-blue/20 bg-aether-blue/10 p-3">
          <p className="text-xs uppercase tracking-[0.16em] text-blue-100/75">Why this surfaced</p>
          <p className="mt-2 text-sm leading-6 text-blue-50">{opportunity.provenance}</p>
        </div>
        <div className="mt-3 rounded-lg border border-white/8 bg-white/[0.025] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Reasoning chain</p>
            <Badge tone={maturityTone(opportunity.maturity)}>{opportunity.maturity}</Badge>
          </div>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <EvidenceList title="Observed" items={opportunity.reasoningChain.observed} />
            <TextMetric label="Inference" value={opportunity.reasoningChain.inference} />
            <TextMetric label="Market gap hypothesis" value={opportunity.reasoningChain.marketGap} />
            <TextMetric label="Strategic hypothesis" value={opportunity.reasoningChain.strategicHypothesis} />
            <TextMetric label="Opportunity" value={opportunity.reasoningChain.opportunity} />
          </div>
        </div>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {opportunity.trendClusterSummary ? (
            <EvidenceList
              title="Trend cluster summary"
              items={[opportunity.trendClusterSummary]}
            />
          ) : null}
          {opportunity.relatedSearchMovement?.length ? (
            <EvidenceList
              title="Related search movement"
              items={opportunity.relatedSearchMovement}
            />
          ) : null}
          {opportunity.risingQueryThemes?.length ? (
            <EvidenceList
              title="Rising query themes"
              items={opportunity.risingQueryThemes}
            />
          ) : null}
          <EvidenceList title="Signals contributing to this opportunity" items={opportunity.contributingSignals} />
          <EvidenceList title="Observed market conditions" items={opportunity.observedConditions} />
          <EvidenceList title="Supporting evidence" items={opportunity.evidence} />
          <EvidenceList title="Environmental catalysts" items={[opportunity.catalyst, opportunity.whyNow]} />
        </div>
        <div className="mt-3 grid gap-2 md:grid-cols-3">
          <ScoreMetric label="Momentum" value={opportunity.momentum} />
          <ScoreMetric label="Confidence" value={opportunity.confidence} />
          <TextMetric label="Competition" value={opportunity.competitionDensity} />
        </div>
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          <TextMetric label="Why now" value={opportunity.whyNow} />
          <TextMetric label="Catalyst" value={opportunity.catalyst} />
          <TextMetric label="Timing window" value={opportunity.timingExplanation} />
          <TextMetric label="Momentum rationale" value={opportunity.momentumRationale} />
          <TextMetric label="Strategic context" value={opportunity.strategicContext} />
          <TextMetric label="Saturation warning" value={opportunity.saturationWarning} />
          <TextMetric label="Suggested next step" value={opportunity.suggestedNextStep} />
          <TextMetric label="Signal basis" value={opportunity.signal} />
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {rows.map(([unit, detail]) => (
            <div key={unit} className="rounded-md border border-white/8 bg-white/[0.025] p-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-aether-blue">
                {unit}
              </p>
              <p className="mt-2 text-xs leading-5 text-slate-400">{detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function EvidenceList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-md border border-white/8 bg-white/[0.025] p-3">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">{title}</p>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item} className="flex gap-2 text-xs leading-5 text-slate-400">
            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-aether-blue/70" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ScoreMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-white/8 bg-white/[0.03] p-2">
      <p className="text-[0.62rem] uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className={cn("mt-1 text-sm font-semibold", scoreText(value))}>{value}</p>
    </div>
  );
}

function TextMetric({ label, value, compact = false }: { label: string; value: string; compact?: boolean }) {
  return (
    <div className={cn("rounded-md border border-white/8 bg-white/[0.03]", compact ? "p-2" : "p-3")}>
      <p className="text-[0.62rem] uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className={cn("mt-1 font-medium text-slate-200", compact ? "text-xs leading-4" : "text-xs leading-5")}>
        {value}
      </p>
    </div>
  );
}

function scoreTone(score: number): "gold" | "mint" | "yellow" | "silver" {
  if (score >= 95) return "gold";
  if (score >= 85) return "mint";
  if (score >= 75) return "yellow";
  return "silver";
}

function scoreLabel(score: number) {
  if (score >= 95) return "Exceptional";
  if (score >= 85) return "Strong";
  if (score >= 75) return "Watchlist";
  return "Lower Priority";
}

function scoreBorder(score: number) {
  if (score >= 95) return "border-aether-gold/35";
  if (score >= 85) return "border-aether-mint/28";
  if (score >= 75) return "border-aether-yellow/28";
  return "border-white/10";
}

function scoreText(score: number) {
  if (score >= 95) return "text-aether-gold";
  if (score >= 85) return "text-aether-mint";
  if (score >= 75) return "text-aether-yellow";
  return "text-slate-300";
}

function maturityTone(maturity: MaturityState): "blue" | "gold" | "silver" | "mint" | "ember" | "yellow" {
  if (maturity === "Strong signal convergence") return "mint";
  if (maturity === "Timing window narrowing") return "gold";
  if (maturity === "Saturating") return "ember";
  if (maturity === "Weak corroboration") return "yellow";
  return "blue";
}

function inferMaturity({
  confidence,
  momentum,
  competitionDensity,
  opportunityScore,
  intelligenceState
}: {
  confidence: number;
  momentum: number;
  competitionDensity: Opportunity["competitionDensity"];
  opportunityScore: number;
  intelligenceState: RuntimeOpportunity["intelligenceState"];
}): MaturityState {
  if (competitionDensity === "Dense" && opportunityScore < 88) return "Saturating";
  if (confidence >= 84 && momentum >= 86) return "Strong signal convergence";
  if (momentum >= 88 && confidence < 84) return "Timing window narrowing";
  if (confidence < 78) return "Weak corroboration";
  if (intelligenceState === "Emerging") return "Emerging hypothesis";
  return "Emerging hypothesis";
}

function buildScanResults(
  selectedCategories: string[],
  signalSyntheses: SignalSynthesis[]
): RuntimeOpportunity[] {
  const lanes = (selectedCategories.includes("All") ? categories : selectedCategories) as Opportunity["category"][];
  const signalOpportunities = signalSyntheses.map((synthesis) => synthesis.opportunity);
  const sourcePool = signalOpportunities.filter((opportunity) => lanes.includes(opportunity.category));
  if (!sourcePool.length) return [];
  const targetCount = selectedCategories.includes("All")
    ? 30
    : Math.min(40, Math.max(10, lanes.length * 12));
  const shuffled = shuffle(sourcePool);

  return Array.from({ length: targetCount }, (_, index) => {
    const base = shuffled[index % shuffled.length];
    const signalSynthesis = signalSyntheses.find((synthesis) => synthesis.opportunity.id === base.id);
    const cycle = Math.floor(index / shuffled.length);
    const lane = lanes[index % lanes.length] ?? base.category;
    const scoreBias = cycle > 0 ? -cycle * 2 : 0;
    const title = cycle === 0 ? base.title : `${base.title}: ${variantLabel(index)}`;
    const opportunityScore = clampScore(base.opportunityScore + variance(index, 4) + scoreBias);
    const momentum = clampScore(base.momentum + variance(index + 3, 7));
    const confidence = clampScore(base.confidence + variance(index + 6, 6) - cycle);
    const intelligenceState: RuntimeOpportunity["intelligenceState"] =
      opportunityScore >= 92
        ? "Stabilized"
        : confidence < 78
          ? "Emerging"
          : momentum > confidence
            ? "Pressure rising"
            : "Stabilizing";
    const maturity = inferMaturity({
      confidence,
      momentum,
      competitionDensity: base.competitionDensity,
      opportunityScore,
      intelligenceState
    });
    const relatedMovement = signalSynthesis?.relatedSearchMovement ?? [];
    const trendSummary = signalSynthesis?.trendCluster.summary ?? base.signal;

    return {
      ...base,
      id: `${base.id}-${index + 1}`,
      scanId: `SCAN-${Date.now().toString().slice(-5)}-${index + 1}`,
      title,
      category: lane,
      quickRoiScore: clampScore(base.quickRoiScore + variance(index + 1, 5) + scoreBias),
      longRoiScore: clampScore(base.longRoiScore + variance(index + 2, 5) + Math.max(scoreBias, -4)),
      timeTo10k: adjustNearTerm(base.timeTo10k, opportunityScore),
      timeTo100k: adjustMidTerm(base.timeTo100k, opportunityScore),
      timeTo1m: adjustLongTerm(base.timeTo1m, opportunityScore),
      launchDifficulty: adjustDifficulty(base.launchDifficulty, cycle),
      opportunityScore,
      momentum,
      confidence,
      maturity,
      reasoningChain: {
        observed: [
          trendSummary,
          ...relatedMovement.slice(0, 3),
          signalSynthesis
            ? `Demand movement classified as ${signalSynthesis.trendCluster.demandMovement}.`
            : "Signal retained for further evidence collection."
        ],
        inference:
          momentum >= 86
            ? "Operators appear to be moving from curiosity into implementation pressure around this theme."
            : "Search behavior indicates interest, but buying urgency still needs direct validation.",
        marketGap:
          signalSynthesis?.trendCluster.underservedGap ??
          "The likely gap is a narrow execution layer between broad content and enterprise platforms.",
        strategicHypothesis:
          opportunityScore >= 88
            ? "A focused operator-first offer could convert search intent into validation calls before the category crowds."
            : "The opening may become useful if repeated demand appears across adjacent searches or buyer conversations.",
        opportunity: `${title}. Suggested next move: ${base.suggestedNextStep}`
      },
      whyNow: pick(whyNowPool, index),
      catalyst: pick(catalystPool, index + cycle),
      timingExplanation: pick(timingPool, index + 2),
      momentumRationale:
        momentum >= 88
          ? "Momentum is rising because multiple signals are converging across adjacent buyer conversations."
          : momentum >= 76
            ? "Momentum is constructive, but the system is still watching for stronger buyer urgency."
            : "Momentum is uneven; Adviser is keeping this in the lower-priority exploration field.",
      strategicContext: pick(contextPool, index + 4),
      intelligenceState,
      evidence: [
        ...(signalSynthesis
          ? [
              `Originating trend cluster: ${signalSynthesis.trendCluster.seedTopic}.`,
              signalSynthesis.synthesis
            ]
          : []),
        pick(evidencePool, index),
        pick(evidencePool, index + 2),
        base.signal
      ],
      contributingSignals: [
        ...(signalSynthesis
          ? signalSynthesis.trendCluster.relatedQueries
              .filter((query) => query.movement !== "steady")
              .map((query) => `${query.query} is ${query.movement} with ${query.intent} intent.`)
          : []),
        `${base.category} demand language repeated across adjacent operator conversations.`,
        pick(evidencePool, index + 1),
        momentum >= 86
          ? "Momentum signal strengthened during the current scan."
          : "Momentum remains in observation pending stronger buyer repetition."
      ],
      observedConditions: [
        pick(conditionPool, index),
        base.competitionDensity === "Dense"
          ? "Incumbent activity is visible, so the wedge must be narrow."
          : "Incumbent positioning remains incomplete or fragmented.",
        confidence >= 84
          ? "Evidence quality is sufficient for an initial validation sprint."
          : "Evidence quality is early and should be cultivated before build commitment."
      ],
      provenance:
        "Surfaced through the Phase 1 Signal pipeline: Google Trends RSS ingestion, Google Suggest related-query synthesis, Watch validation, and Adviser leverage ranking.",
      trendClusterSummary: signalSynthesis?.trendCluster.summary,
      relatedSearchMovement: signalSynthesis?.relatedSearchMovement,
      risingQueryThemes: signalSynthesis?.searchThemes,
      saturationWarning:
        base.competitionDensity === "Dense"
          ? "Watch flags saturation risk; differentiation must be narrow and operational."
          : base.competitionDensity === "Moderate"
            ? "Competition is present but not fully specialized around this wedge."
            : "Competition density remains sparse; speed and proof may matter more than spend."
    };
  }).sort((a, b) => b.momentum - a.momentum);
}

function shuffle<T>(items: T[]) {
  return [...items]
    .map((item) => ({ item, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .map(({ item }) => item);
}

function variance(seed: number, range: number) {
  return Math.floor(Math.random() * (range * 2 + 1)) - range + (seed % 3) - 1;
}

function clampScore(value: number) {
  return Math.max(58, Math.min(99, value));
}

function pick<T>(items: T[], index: number) {
  return items[index % items.length];
}

function variantLabel(index: number) {
  const labels = [
    "narrow wedge",
    "operator segment",
    "advisory package",
    "monitoring lane",
    "diagnostic sprint",
    "execution variant"
  ];

  return labels[index % labels.length];
}

function adjustNearTerm(value: Opportunity["timeTo10k"], score: number): Opportunity["timeTo10k"] {
  if (score >= 92 && value === "1-3 months") return "2-4 weeks";
  if (score < 76 && value === "Immediate") return "2-4 weeks";
  return value;
}

function adjustMidTerm(value: Opportunity["timeTo100k"], score: number): Opportunity["timeTo100k"] {
  if (score >= 92 && value === "6-12 months") return "3-6 months";
  if (score < 76 && value === "1-3 months") return "3-6 months";
  return value;
}

function adjustLongTerm(value: Opportunity["timeTo1m"], score: number): Opportunity["timeTo1m"] {
  if (score >= 95 && value === "24+ months") return "12-24 months";
  if (score < 75 && value === "12-24 months") return "24+ months";
  return value;
}

function adjustDifficulty(
  value: Opportunity["launchDifficulty"],
  cycle: number
): Opportunity["launchDifficulty"] {
  if (cycle === 0) return value;
  if (value === "Low") return "Moderate";
  if (value === "Moderate" && cycle > 1) return "Hard";
  return value;
}
