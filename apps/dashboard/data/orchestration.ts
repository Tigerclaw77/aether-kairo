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
  | "Scanning"
  | "Watching"
  | "Positioning"
  | "Routing"
  | "Recalling"
  | "Prioritizing";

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

export type OpportunityCategory =
  | "AI"
  | "Healthcare"
  | "Finance"
  | "Retail"
  | "Crypto"
  | "Ecommerce"
  | "Compliance"
  | "SaaS"
  | "Local Services"
  | "Domains"
  | "Manufacturing"
  | "Automation";

export type Opportunity = {
  id: string;
  title: string;
  elevatorPitch: string;
  category: OpportunityCategory;
  quickRoiScore: number;
  longRoiScore: number;
  opportunityScore: number;
  timeTo10k: "Immediate" | "2-4 weeks" | "1-3 months" | "3-6 months";
  timeTo100k: "2-4 weeks" | "1-3 months" | "3-6 months" | "6-12 months";
  timeTo1m: "3-6 months" | "6-12 months" | "12-24 months" | "24+ months";
  timeToLaunch: "Immediate" | "2-4 weeks" | "1-3 months" | "3-6 months";
  capitalRequirement: "Low" | "Moderate" | "High";
  launchDifficulty: "Low" | "Moderate" | "Hard" | "Complex";
  competitionDensity: "Sparse" | "Moderate" | "Dense";
  momentum: number;
  confidence: number;
  suggestedNextStep: string;
  signal: string;
  risk: string;
  staff: {
    signal: string;
    watch: string;
    forge: string;
    relay: string;
    vault: string;
    adviser: string;
  };
};

export const categories: OpportunityCategory[] = [
  "AI",
  "Healthcare",
  "Finance",
  "Retail",
  "Crypto",
  "Ecommerce",
  "Compliance",
  "SaaS",
  "Local Services",
  "Domains",
  "Manufacturing",
  "Automation"
];

export const coreUnits: CoreUnit[] = [
  {
    name: "Signal",
    label: "Scout - Opportunity Discovery",
    role: "Surfaces weak signals, demand pockets, category shifts, and asymmetric openings.",
    temperament: "Exploratory, analytical, curious.",
    status: "Scanning",
    load: 82,
    accent: "mint",
    Icon: RadioTower
  },
  {
    name: "Watch",
    label: "Lookout - Monitoring & Alerts",
    role: "Flags saturation, regulatory movement, execution risk, and changing assumptions.",
    temperament: "Vigilant, cautious, precise.",
    status: "Watching",
    load: 69,
    accent: "blue",
    Icon: Eye
  },
  {
    name: "Forge",
    label: "Strategist - Planning & Creation",
    role: "Suggests monetization, positioning, launch paths, and execution angles.",
    temperament: "Constructive, strategic, decisive.",
    status: "Positioning",
    load: 77,
    accent: "ember",
    Icon: Hammer
  },
  {
    name: "Relay",
    label: "Coordinator - Workflow Orchestration",
    role: "Links related opportunities and sequences follow-up investigations.",
    temperament: "Connective, adaptive, timing-aware.",
    status: "Routing",
    load: 61,
    accent: "silver",
    Icon: Route
  },
  {
    name: "Vault",
    label: "Archivist - Memory & Records",
    role: "Recalls historical parallels, prior investigations, and pattern memory.",
    temperament: "Stable, persistent, grounded.",
    status: "Recalling",
    load: 53,
    accent: "gold",
    Icon: Archive
  },
  {
    name: "Adviser",
    label: "Executive Guidance & Synthesis",
    role: "Prioritizes leverage, synthesizes recommendations, and highlights asymmetric paths.",
    temperament: "Calm, intelligent, executive-level.",
    status: "Prioritizing",
    load: 88,
    accent: "gold",
    Icon: Compass
  }
];

export const opportunities: Opportunity[] = [
  {
    id: "OP-1007",
    title: "AI compliance readiness clinics for regional healthcare groups",
    elevatorPitch:
      "A focused advisory package helping clinics document AI use, vendor risk, and governance before state-level scrutiny intensifies.",
    category: "Compliance",
    quickRoiScore: 96,
    longRoiScore: 92,
    opportunityScore: 97,
    timeTo10k: "2-4 weeks",
    timeTo100k: "1-3 months",
    timeTo1m: "12-24 months",
    timeToLaunch: "2-4 weeks",
    capitalRequirement: "Low",
    launchDifficulty: "Moderate",
    competitionDensity: "Sparse",
    momentum: 94,
    confidence: 91,
    suggestedNextStep: "Draft a fixed-scope readiness assessment and test outreach with 12 regional operators.",
    signal: "Regulatory language and procurement questions are converging faster than advisory supply.",
    risk: "Trust-building matters; avoid selling tooling before advisory credibility is established.",
    staff: {
      signal: "Detected increasing AI governance language across healthcare RFPs.",
      watch: "Monitoring state guidance and vendor-risk disclosure requirements.",
      forge: "Recommends a productized readiness clinic with executive memo output.",
      relay: "Links this to municipal AI governance and compliance training opportunities.",
      vault: "Matches a prior compliance deadline wedge that opened a 21-day entry window.",
      adviser: "Ranked as the strongest asymmetric opportunity in the current scan."
    }
  },
  {
    id: "OP-1011",
    title: "Automation audits for small manufacturers with labor bottlenecks",
    elevatorPitch:
      "A diagnostic service that identifies low-risk automation points in quoting, inventory, scheduling, and QA handoffs.",
    category: "Manufacturing",
    quickRoiScore: 88,
    longRoiScore: 94,
    opportunityScore: 91,
    timeTo10k: "1-3 months",
    timeTo100k: "3-6 months",
    timeTo1m: "12-24 months",
    timeToLaunch: "1-3 months",
    capitalRequirement: "Moderate",
    launchDifficulty: "Hard",
    competitionDensity: "Moderate",
    momentum: 86,
    confidence: 84,
    suggestedNextStep: "Build a one-day audit framework and partner with two local industry associations.",
    signal: "Operator forums show repeated pain around back-office throughput, not factory-floor robotics.",
    risk: "Sales cycles can slow if framed as transformation instead of near-term capacity relief.",
    staff: {
      signal: "Found recurring demand for pragmatic automation outside enterprise software budgets.",
      watch: "Flags moderate consultant competition and slower owner-led buying cycles.",
      forge: "Suggests positioning around capacity recovery, not AI novelty.",
      relay: "Routes follow-up to Local Services and Automation clusters.",
      vault: "Recalls successful advisory-led entry in regional logistics operations.",
      adviser: "Strong long-score; prioritize after the compliance wedge."
    }
  },
  {
    id: "OP-1022",
    title: "Vertical SaaS churn rescue for niche subscription businesses",
    elevatorPitch:
      "A retention intelligence sprint for small SaaS teams that lack analytics staff but face rising cancellation pressure.",
    category: "SaaS",
    quickRoiScore: 84,
    longRoiScore: 89,
    opportunityScore: 86,
    timeTo10k: "2-4 weeks",
    timeTo100k: "1-3 months",
    timeTo1m: "12-24 months",
    timeToLaunch: "2-4 weeks",
    capitalRequirement: "Low",
    launchDifficulty: "Moderate",
    competitionDensity: "Moderate",
    momentum: 79,
    confidence: 82,
    suggestedNextStep: "Package a churn-pattern review with onboarding, pricing, and save-offer recommendations.",
    signal: "Founder-led SaaS teams are discussing churn diagnosis more than acquisition growth.",
    risk: "Crowded advice market; needs narrow vertical proof and fast diagnostic output.",
    staff: {
      signal: "Detected churn anxiety rising in bootstrapped SaaS communities.",
      watch: "Flags dense generic consulting competition.",
      forge: "Recommends a narrow retention sprint with a concrete board-ready report.",
      relay: "Links related Ecommerce subscription retention threads.",
      vault: "Recalls pricing-led retention wins from prior subscription audits.",
      adviser: "Good secondary opportunity if positioned by vertical."
    }
  },
  {
    id: "OP-1036",
    title: "Local services AI phone intake modernization",
    elevatorPitch:
      "A practical implementation package for clinics, trades, and appointment-heavy services losing leads through missed calls.",
    category: "Local Services",
    quickRoiScore: 91,
    longRoiScore: 83,
    opportunityScore: 89,
    timeTo10k: "Immediate",
    timeTo100k: "1-3 months",
    timeTo1m: "24+ months",
    timeToLaunch: "Immediate",
    capitalRequirement: "Low",
    launchDifficulty: "Low",
    competitionDensity: "Dense",
    momentum: 88,
    confidence: 80,
    suggestedNextStep: "Test a narrow missed-call recovery offer with dental and HVAC operators.",
    signal: "High-intent local buyers show persistent leakage around phone intake and follow-up.",
    risk: "Vendor market is noisy; differentiation must be operational setup and measured recovery.",
    staff: {
      signal: "Found strong demand in appointment-heavy local categories.",
      watch: "Flags saturation in generic AI receptionist offers.",
      forge: "Suggests missed-call recovery and booking-rate improvement positioning.",
      relay: "Routes related Healthcare and Local Services investigations together.",
      vault: "Recalls prior local automation offers won when framed around revenue recovery.",
      adviser: "Fast launch path, but competition lowers asymmetry."
    }
  },
  {
    id: "OP-1040",
    title: "Regulatory change briefings for crypto accounting teams",
    elevatorPitch:
      "A recurring executive briefing service translating fast-moving crypto tax and reporting changes into operational checklists.",
    category: "Crypto",
    quickRoiScore: 79,
    longRoiScore: 87,
    opportunityScore: 82,
    timeTo10k: "2-4 weeks",
    timeTo100k: "3-6 months",
    timeTo1m: "24+ months",
    timeToLaunch: "2-4 weeks",
    capitalRequirement: "Low",
    launchDifficulty: "Hard",
    competitionDensity: "Moderate",
    momentum: 81,
    confidence: 76,
    suggestedNextStep: "Interview five crypto-focused accounting practices before building briefing cadence.",
    signal: "Compliance teams are asking for interpretation velocity, not another news feed.",
    risk: "Requires expertise credibility and careful language around legal interpretation.",
    staff: {
      signal: "Detected repeated demand for operationalized regulatory interpretation.",
      watch: "Flags policy volatility and professional-liability sensitivity.",
      forge: "Recommends expert-backed briefings with checklist deliverables.",
      relay: "Links Compliance and Finance monitoring lanes.",
      vault: "Recalls newsletter-to-advisory transitions in tax planning niches.",
      adviser: "Watchlist opportunity; validate authority requirements first."
    }
  },
  {
    id: "OP-1054",
    title: "Domain portfolio cleanup for founder-owned microbrands",
    elevatorPitch:
      "A low-capital service that audits unused domains, identifies resale candidates, and consolidates brand risk.",
    category: "Domains",
    quickRoiScore: 76,
    longRoiScore: 71,
    opportunityScore: 74,
    timeTo10k: "Immediate",
    timeTo100k: "6-12 months",
    timeTo1m: "24+ months",
    timeToLaunch: "Immediate",
    capitalRequirement: "Low",
    launchDifficulty: "Low",
    competitionDensity: "Sparse",
    momentum: 58,
    confidence: 73,
    suggestedNextStep: "Prototype a portfolio audit report and test with founder communities.",
    signal: "Many operators hold neglected domain portfolios after product pivots.",
    risk: "Demand may be episodic and ticket sizes could stay small.",
    staff: {
      signal: "Found latent cleanup demand in founder communities.",
      watch: "Flags low urgency and inconsistent buyer motivation.",
      forge: "Suggests bundling brand-risk cleanup with resale triage.",
      relay: "Links to Ecommerce and SaaS founder operations lanes.",
      vault: "Recalls low-ticket service offers requiring high volume to scale.",
      adviser: "Lower-priority unless paired with broader founder operations service."
    }
  },
  {
    id: "OP-1062",
    title: "Retail shrink intelligence for independent specialty stores",
    elevatorPitch:
      "A lightweight operations review combining POS patterns, staffing windows, and layout fixes for stores without enterprise loss-prevention teams.",
    category: "Retail",
    quickRoiScore: 83,
    longRoiScore: 78,
    opportunityScore: 80,
    timeTo10k: "1-3 months",
    timeTo100k: "6-12 months",
    timeTo1m: "24+ months",
    timeToLaunch: "1-3 months",
    capitalRequirement: "Moderate",
    launchDifficulty: "Hard",
    competitionDensity: "Sparse",
    momentum: 74,
    confidence: 77,
    suggestedNextStep: "Create a shrink-pattern assessment and validate with three specialty retailers.",
    signal: "Independent operators are seeing margin pressure but lack analytical loss-prevention support.",
    risk: "Sensitive topic; trust and confidentiality are central to sales motion.",
    staff: {
      signal: "Identified margin leakage complaints in specialty retail forums.",
      watch: "Flags sensitivity around staff monitoring and loss attribution.",
      forge: "Suggests operational review language, not surveillance framing.",
      relay: "Routes to Local Services for referral-partner exploration.",
      vault: "Recalls prior retail analytics offers needed owner-level trust.",
      adviser: "Plausible watchlist opportunity with careful positioning."
    }
  },
  {
    id: "OP-1078",
    title: "Embedded finance vendor-risk scorecards for niche platforms",
    elevatorPitch:
      "A scorecard and monitoring service for vertical platforms adding payments, lending, or wallet features without mature risk operations.",
    category: "Finance",
    quickRoiScore: 87,
    longRoiScore: 93,
    opportunityScore: 90,
    timeTo10k: "1-3 months",
    timeTo100k: "3-6 months",
    timeTo1m: "12-24 months",
    timeToLaunch: "1-3 months",
    capitalRequirement: "Moderate",
    launchDifficulty: "Complex",
    competitionDensity: "Moderate",
    momentum: 89,
    confidence: 83,
    suggestedNextStep: "Map platform segments adding financial workflows and draft a risk-scorecard sample.",
    signal: "Vertical platforms are adding financial features faster than internal governance capacity.",
    risk: "Needs credible compliance expertise and precise scope boundaries.",
    staff: {
      signal: "Found embedded finance expansion across niche vertical SaaS categories.",
      watch: "Monitoring sponsor-bank scrutiny and partner-risk requirements.",
      forge: "Recommends a scorecard deliverable with quarterly monitoring.",
      relay: "Links Finance, Compliance, and SaaS investigations.",
      vault: "Recalls vendor-risk templates from prior compliance operations.",
      adviser: "High leverage if credibility can be established."
    }
  },
  {
    id: "OP-1083",
    title: "Ecommerce returns intelligence for premium accessory brands",
    elevatorPitch:
      "A focused analysis service that reduces avoidable returns through SKU patterning, sizing language, and post-purchase expectation design.",
    category: "Ecommerce",
    quickRoiScore: 82,
    longRoiScore: 84,
    opportunityScore: 83,
    timeTo10k: "2-4 weeks",
    timeTo100k: "3-6 months",
    timeTo1m: "24+ months",
    timeToLaunch: "2-4 weeks",
    capitalRequirement: "Low",
    launchDifficulty: "Moderate",
    competitionDensity: "Moderate",
    momentum: 76,
    confidence: 81,
    suggestedNextStep: "Build a return-pattern teardown using public reviews and anonymized sample data.",
    signal: "Premium small brands are squeezed by return costs but lack analyst capacity.",
    risk: "Requires access to clean return reasons to prove impact.",
    staff: {
      signal: "Detected repeated return-cost concerns among premium accessory operators.",
      watch: "Flags platform policy changes and data-access constraints.",
      forge: "Suggests SKU teardown plus copy and expectation fixes.",
      relay: "Links Ecommerce retention and retail margin threads.",
      vault: "Recalls conversion work improved when paired with post-purchase diagnostics.",
      adviser: "Useful mid-tier opportunity with fast proof potential."
    }
  },
  {
    id: "OP-1095",
    title: "AI procurement policy kits for mid-market legal teams",
    elevatorPitch:
      "A template-driven advisory product helping legal and operations teams approve AI vendors without slowing every department.",
    category: "AI",
    quickRoiScore: 89,
    longRoiScore: 91,
    opportunityScore: 92,
    timeTo10k: "2-4 weeks",
    timeTo100k: "1-3 months",
    timeTo1m: "12-24 months",
    timeToLaunch: "2-4 weeks",
    capitalRequirement: "Low",
    launchDifficulty: "Moderate",
    competitionDensity: "Moderate",
    momentum: 92,
    confidence: 86,
    suggestedNextStep: "Draft a procurement policy kit and validate with legal operations leaders.",
    signal: "Internal AI adoption is blocked by approval confusion, not lack of tools.",
    risk: "Must avoid overclaiming legal coverage; strongest as operations enablement.",
    staff: {
      signal: "Detected adoption blockers around procurement and vendor approval.",
      watch: "Flags policy sensitivity and evolving model-risk requirements.",
      forge: "Recommends template kit plus decision workflow.",
      relay: "Links AI, Compliance, and SaaS buyer lanes.",
      vault: "Recalls policy templates sold well when paired with training.",
      adviser: "Strong near-term opportunity adjacent to compliance readiness."
    }
  },
  {
    id: "OP-1104",
    title: "Healthcare referral leakage mapping for specialty clinics",
    elevatorPitch:
      "An operational analysis that identifies where specialty referrals stall and proposes scheduling, follow-up, and partner fixes.",
    category: "Healthcare",
    quickRoiScore: 86,
    longRoiScore: 88,
    opportunityScore: 87,
    timeTo10k: "1-3 months",
    timeTo100k: "3-6 months",
    timeTo1m: "12-24 months",
    timeToLaunch: "1-3 months",
    capitalRequirement: "Moderate",
    launchDifficulty: "Hard",
    competitionDensity: "Sparse",
    momentum: 80,
    confidence: 82,
    suggestedNextStep: "Define a referral leakage audit and test with two specialist clinic groups.",
    signal: "Specialty clinics are discussing lost referrals more than top-of-funnel marketing.",
    risk: "Data access and workflow sensitivity can slow delivery.",
    staff: {
      signal: "Found demand around referral conversion and scheduling breakdowns.",
      watch: "Flags patient-data handling and operational disruption risk.",
      forge: "Suggests a leakage map with partner outreach fixes.",
      relay: "Routes this near Local Services intake modernization.",
      vault: "Recalls clinics paid for workflow clarity before software replacement.",
      adviser: "Strategically interesting with credible healthcare access."
    }
  },
  {
    id: "OP-1117",
    title: "Back-office automation for independent insurance agencies",
    elevatorPitch:
      "A workflow redesign package for renewal reminders, document collection, and carrier follow-up in agencies too small for enterprise automation.",
    category: "Automation",
    quickRoiScore: 90,
    longRoiScore: 86,
    opportunityScore: 88,
    timeTo10k: "2-4 weeks",
    timeTo100k: "1-3 months",
    timeTo1m: "12-24 months",
    timeToLaunch: "2-4 weeks",
    capitalRequirement: "Low",
    launchDifficulty: "Moderate",
    competitionDensity: "Moderate",
    momentum: 85,
    confidence: 84,
    suggestedNextStep: "Interview agency owners and build a renewal-workflow teardown offer.",
    signal: "Independent agencies show recurring manual workload pain with clear operational savings.",
    risk: "Tool sprawl can complicate implementation unless the offer stays workflow-first.",
    staff: {
      signal: "Detected repeated renewal and document-collection bottlenecks.",
      watch: "Flags varied agency systems and implementation friction.",
      forge: "Recommends a workflow-first package with optional automation setup.",
      relay: "Links Finance, Local Services, and Automation lanes.",
      vault: "Recalls service businesses prefer measurable time recovery.",
      adviser: "Strong quick-score opportunity with practical launch path."
    }
  }
];

export const terminalEvents = [
  "Signal ingested Google Trends RSS movement and Google Suggest related searches.",
  "Signal synthesized opportunities from real related searches, RSS movement, and implementation-intent patterns.",
  "Watch suppressed 4 noisy trends due to saturation or weak buyer urgency.",
  "Vault matched trend-derived opportunities against prior pattern memory.",
  "Adviser elevated 3 asymmetric candidates for executive review."
];

export const systemState = {
  readiness: "Opportunity Terminal Active",
  scanMode: "Live Google Trends RSS and Suggest sweep",
  indexedSignals: 428,
  rankedOpportunities: opportunities.length,
  watchlisted: 0,
  suppressed: 4,
  lastSweep: "8 min ago",
  orchestrationMode: "Real Signal ingestion with local synthesis"
};
