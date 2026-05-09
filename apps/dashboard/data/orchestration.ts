import {
  Archive,
  Compass,
  Eye,
  Hammer,
  RadioTower,
  Route,
  type LucideIcon
} from "lucide-react";

export type UnitStatus =
  | "Scouting"
  | "Watching"
  | "Planning"
  | "Coordinating"
  | "Recalling"
  | "Advising";

export type Tone = "blue" | "gold" | "silver" | "mint" | "ember";

export type CoreUnit = {
  name: string;
  label: string;
  role: string;
  temperament: string;
  status: UnitStatus;
  load: number;
  accent: Tone;
  Icon: LucideIcon;
};

export const coreUnits: CoreUnit[] = [
  {
    name: "Signal",
    label: "Scout - Opportunity Discovery",
    role: "Surfaces emerging markets, weak signals, competitor movement, and unusual demand patterns.",
    temperament: "Exploratory, analytical, curious.",
    status: "Scouting",
    load: 74,
    accent: "mint",
    Icon: RadioTower
  },
  {
    name: "Watch",
    label: "Lookout - Monitoring & Alerts",
    role: "Tracks regulatory shifts, market movement, execution risk, and changing assumptions.",
    temperament: "Vigilant, cautious, precise.",
    status: "Watching",
    load: 68,
    accent: "blue",
    Icon: Eye
  },
  {
    name: "Forge",
    label: "Strategist - Planning & Creation",
    role: "Turns selected opportunities into plans, narratives, offers, and execution paths.",
    temperament: "Constructive, strategic, decisive.",
    status: "Planning",
    load: 81,
    accent: "ember",
    Icon: Hammer
  },
  {
    name: "Relay",
    label: "Coordinator - Workflow Orchestration",
    role: "Delegates work between units, sequences reviews, and keeps the intelligence loop moving.",
    temperament: "Connective, adaptive, timing-aware.",
    status: "Coordinating",
    load: 57,
    accent: "silver",
    Icon: Route
  },
  {
    name: "Vault",
    label: "Archivist - Memory & Records",
    role: "Recalls decisions, past patterns, source context, and institutional memory.",
    temperament: "Stable, persistent, grounded.",
    status: "Recalling",
    load: 49,
    accent: "gold",
    Icon: Archive
  },
  {
    name: "Adviser",
    label: "Executive Guidance & Synthesis",
    role: "Converts intelligence into recommended priorities, tradeoffs, and executive guidance.",
    temperament: "Calm, intelligent, executive-level.",
    status: "Advising",
    load: 86,
    accent: "gold",
    Icon: Compass
  }
];

export const activeObjectives = [
  {
    id: "OBJ-014",
    title: "Identify underserved AI compliance markets",
    status: "Active investigation",
    priority: "P1",
    owner: "Adviser",
    progress: 68,
    confidence: 91,
    confidenceTrend: "+6%",
    momentum: "+12%",
    momentumLabel: "Signal strength increased in the last 8 hours",
    opportunityScore: 86,
    risk: "Medium",
    urgency: "Action window narrowing",
    lifecycle: "Synthesis",
    window: "18 days",
    pressure: "Market saturation risk increasing",
    escalation: "Executive review in 14 min",
    thesis:
      "Mid-market healthcare and municipal operators are moving faster than advisory supply can absorb.",
    recommendation:
      "Adviser recommends selecting the healthcare compliance wedge before competitor messaging hardens.",
    nextDecision: "Choose first wedge market and outreach posture.",
    recentDevelopments: [
      "Signal strength increased 12% in the last 8 hours.",
      "Watch elevated regulatory monitoring priority after new state guidance.",
      "Forge prepared revised positioning around audit-readiness pressure."
    ],
    units: [
      { name: "Signal", contribution: "Found 11 demand clusters with low vendor density." },
      { name: "Watch", contribution: "Monitoring state-level compliance language and buyer urgency." },
      { name: "Vault", contribution: "Matched two prior advisory-entry windows." },
      { name: "Adviser", contribution: "Preparing wedge-market recommendation." }
    ]
  },
  {
    id: "OBJ-019",
    title: "Monitor contact lens pricing shifts",
    status: "Watching",
    priority: "P2",
    owner: "Watch",
    progress: 42,
    confidence: 78,
    confidenceTrend: "-4%",
    momentum: "+3%",
    momentumLabel: "Pricing movement is active but still uneven",
    opportunityScore: 72,
    risk: "Low",
    urgency: "Observe next 36 hours",
    lifecycle: "Monitoring",
    window: "42 days",
    pressure: "Confidence declining due to inconsistent regional movement",
    escalation: "No escalation",
    thesis:
      "Regional price compression may create acquisition or partnership openings for specialized operators.",
    recommendation:
      "Adviser recommends continued monitoring before committing Forge to a positioning package.",
    nextDecision: "Wait for two more pricing snapshots before positioning work.",
    recentDevelopments: [
      "Opportunity confidence declined due to competitor price matching.",
      "Watch found a second anomaly, but not enough geographic spread.",
      "Relay deferred Forge planning until the next market snapshot."
    ],
    units: [
      { name: "Watch", contribution: "Detected 4 pricing anomalies across discount channels." },
      { name: "Signal", contribution: "Scouting adjacent demand shifts in subscription models." },
      { name: "Relay", contribution: "Holding Forge until anomaly confidence improves." }
    ]
  },
  {
    id: "OBJ-023",
    title: "Evaluate acquisition opportunities",
    status: "Synthesis pending",
    priority: "P1",
    owner: "Forge",
    progress: 81,
    confidence: 84,
    confidenceTrend: "-7%",
    momentum: "-5%",
    momentumLabel: "Operational pressure increased after founder-risk review",
    opportunityScore: 79,
    risk: "Elevated",
    urgency: "Escalated review",
    lifecycle: "Risk Gate",
    window: "9 days",
    pressure: "Strategic value growing, execution risk rising",
    escalation: "Risk review requested",
    thesis:
      "Two fragmented service providers show strategic fit, but margin quality and leadership continuity require caution.",
    recommendation:
      "Adviser recommends pausing outreach until Watch completes continuity-risk review.",
    nextDecision: "Decide whether to commission deeper diligence package.",
    recentDevelopments: [
      "Vault identified a similar failed initiative from 2024.",
      "Watch elevated founder-dependency risk.",
      "Forge revised the acquisition screen to include retention stress tests."
    ],
    units: [
      { name: "Forge", contribution: "Drafted acquisition screen and integration hypothesis." },
      { name: "Vault", contribution: "Recalled failed roll-up pattern from prior market cycle." },
      { name: "Watch", contribution: "Flagged dependency risk around founder-led revenue." },
      { name: "Adviser", contribution: "Synthesizing go / no-go recommendation." }
    ]
  }
];

export const objectiveTimeline = [
  {
    objective: "OBJ-014",
    unit: "Watch",
    phase: "Escalation",
    priority: "High",
    time: "10:18",
    delta: "+2 priority",
    title: "Regulatory monitoring priority elevated",
    detail:
      "New state guidance compressed the likely advisory-entry window and increased buyer urgency.",
    handoff: "Relay moved Adviser synthesis ahead of the municipal comparison lane.",
    confidence: "94%"
  },
  {
    objective: "OBJ-023",
    unit: "Vault",
    phase: "Memory",
    priority: "High",
    time: "10:11",
    delta: "-7 confidence",
    title: "Failed 2024 initiative recalled",
    detail:
      "Vault identified a prior acquisition attempt with similar founder-led revenue fragility.",
    handoff: "Watch is reassessing risk before Forge advances the diligence package.",
    confidence: "90%"
  },
  {
    objective: "OBJ-014",
    unit: "Signal",
    phase: "Discovery",
    priority: "High",
    time: "09:42",
    delta: "+12 signal",
    title: "Underserved compliance pocket surfaced",
    detail:
      "Signal isolated healthcare operators with rising AI governance obligations and limited specialist advisory supply.",
    handoff: "Routed to Watch for regulatory acceleration and Vault for prior advisory-entry parallels.",
    confidence: "92%"
  },
  {
    objective: "OBJ-019",
    unit: "Watch",
    phase: "Monitoring",
    priority: "Medium",
    time: "09:47",
    delta: "-4 confidence",
    title: "Pricing anomaly confirmed",
    detail:
      "Watch detected a second discount cycle in contact lens bundles without matching supplier-cost movement.",
    handoff: "Relay is holding planning work until one more market snapshot lands.",
    confidence: "87%"
  },
  {
    objective: "OBJ-014",
    unit: "Vault",
    phase: "Recall",
    priority: "High",
    time: "09:51",
    delta: "+2 matches",
    title: "Historical pattern matched",
    detail:
      "Vault recovered a prior sequence where compliance deadlines opened a short advisory-led entry window.",
    handoff: "Linked evidence package to Adviser synthesis.",
    confidence: "95%"
  },
  {
    objective: "OBJ-023",
    unit: "Forge",
    phase: "Planning",
    priority: "High",
    time: "09:58",
    delta: "revised plan",
    title: "Acquisition screen drafted",
    detail:
      "Forge prepared a diligence screen covering margin durability, founder dependency, cross-sell paths, and integration risk.",
    handoff: "Sent to Watch for risk tracking and Adviser for prioritization.",
    confidence: "89%"
  },
  {
    objective: "OBJ-014",
    unit: "Adviser",
    phase: "Synthesis",
    priority: "Critical",
    time: "10:03",
    delta: "decision ready",
    title: "Objective recommendation formed",
    detail:
      "Adviser recommends pursuing healthcare compliance readiness first, with municipal AI governance held as second wedge.",
    handoff: "Decision brief ready for executive review.",
    confidence: "93%"
  }
];

export const taskRoutes = [
  {
    label: "Objective intake",
    route: ["Relay", "Signal", "Watch", "Vault"],
    outcome: "Convert a pursuit into collection lanes, monitoring scope, and memory search."
  },
  {
    label: "Strategy formation",
    route: ["Signal", "Vault", "Forge", "Adviser"],
    outcome: "Turn evidence into positioning, plan options, and executive recommendation."
  },
  {
    label: "Escalation path",
    route: ["Watch", "Relay", "Forge", "Adviser"],
    outcome: "Raise risk, re-sequence work, and decide whether to accelerate or pause."
  }
];

export const alerts = [
  {
    severity: "Escalation",
    label: "OBJ-023 confidence declined 7% after Vault recalled a failed 2024 initiative.",
    unit: "Watch"
  },
  {
    severity: "Opportunity",
    label: "OBJ-014 signal strength increased 12% as regulatory urgency compressed the window.",
    unit: "Signal"
  },
  {
    severity: "Decision",
    label: "Adviser recommends action before market saturation increases.",
    unit: "Adviser"
  }
];

export const memoryReferences = [
  {
    title: "Compliance wedge pattern",
    detail: "Prior advisory entry succeeded when regulation moved faster than buyer capability.",
    unit: "Vault"
  },
  {
    title: "Pricing compression archive",
    detail: "Historical retail compression produced partnership openings before acquisitions became attractive.",
    unit: "Vault"
  },
  {
    title: "Acquisition caution record",
    detail: "Founder-led revenue concentration previously degraded post-close retention.",
    unit: "Watch"
  }
];

export const systemState = {
  readiness: "Objective Desk Active",
  continuity: "Live reassessment",
  lastSweep: "8 min ago",
  coordinationLatency: "184 ms",
  activeObjectives: 3,
  activeThreads: 12,
  watchedChanges: 27,
  momentumShifts: 6,
  decisionMemos: 4,
  synthesisWindow: "14 min",
  escalations: 2,
  orchestrationMode: "Mock objective operations"
};
