import type { Opportunity, OpportunityCategory } from "@/data/orchestration";

export type TrendQuery = {
  query: string;
  movement: "breakout" | "rising" | "related" | "steady";
  intent: "research" | "implementation" | "purchase" | "risk";
};

export type TrendItem = {
  title: string;
  approxTraffic: string;
  trafficValue: number;
  newsTitles: string[];
};

export type TrendCluster = {
  id: string;
  category: OpportunityCategory;
  seedTopic: string;
  summary: string;
  relatedQueries: TrendQuery[];
  adjacentTopics: string[];
  demandMovement: "accelerating" | "building" | "early";
  underservedGap: string;
  realTrendItems: TrendItem[];
};

export type SignalSynthesis = {
  trendCluster: TrendCluster;
  opportunity: Opportunity;
  searchThemes: string[];
  relatedSearchMovement: string[];
  synthesis: string;
  source: "real-google-trends-rss-and-suggest";
  fetchedAt: string;
};

export const categorySeeds: Record<OpportunityCategory, string[]> = {
  AI: ["AI policy template", "AI vendor approval"],
  Healthcare: ["AI HIPAA compliance", "healthcare referral leakage"],
  Finance: ["embedded finance compliance", "vendor risk scorecard"],
  Retail: ["retail shrink reduction", "retail loss prevention analytics"],
  Crypto: ["crypto tax reporting", "crypto accounting compliance"],
  Ecommerce: ["reduce ecommerce returns", "returns reason analysis"],
  Compliance: ["AI governance checklist", "AI compliance template"],
  SaaS: ["SaaS churn reduction", "customer retention analytics"],
  "Local Services": ["missed call text back service", "AI phone answering dental office"],
  Domains: ["domain portfolio audit", "unused domain valuation"],
  Manufacturing: ["manufacturing quoting automation", "inventory spreadsheet automation"],
  Automation: ["back office automation", "workflow automation small business"]
};

export async function ingestRealSearchSignals(selectedCategories: string[]) {
  const categories = normalizeCategories(selectedCategories);
  const [trendItems, relatedQueryGroups] = await Promise.all([
    fetchGoogleTrendsRss(),
    fetchRelatedQueryGroups(categories)
  ]);

  return synthesizeSignalOpportunitiesFromSearch(categories, trendItems, relatedQueryGroups);
}

async function fetchGoogleTrendsRss(): Promise<TrendItem[]> {
  const response = await fetch("https://trends.google.com/trending/rss?geo=US", {
    headers: {
      "user-agent": "AetherKairo/0.1 opportunity-intelligence"
    },
    next: { revalidate: 900 }
  });

  if (!response.ok) {
    throw new Error(`Google Trends RSS request failed with ${response.status}`);
  }

  return parseGoogleTrendsRss(await response.text());
}

async function fetchRelatedQueryGroups(categories: OpportunityCategory[]) {
  const seeds = categories.flatMap((category) =>
    categorySeeds[category].slice(0, categories.length > 3 ? 1 : 2).map((seed) => ({ category, seed }))
  );

  const groups = await Promise.all(
    seeds.map(async ({ category, seed }) => {
      const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=en&q=${encodeURIComponent(seed)}`;
      const response = await fetch(url, {
        headers: {
          "user-agent": "AetherKairo/0.1 opportunity-intelligence"
        },
        next: { revalidate: 900 }
      });

      if (!response.ok) {
        throw new Error(`Google Suggest request failed for "${seed}" with ${response.status}`);
      }

      const data = (await response.json()) as [string, string[]];
      return {
        category,
        seed,
        suggestions: Array.isArray(data[1]) ? data[1].slice(0, 8) : []
      };
    })
  );

  return groups;
}

function synthesizeSignalOpportunitiesFromSearch(
  categories: OpportunityCategory[],
  trendItems: TrendItem[],
  relatedQueryGroups: Array<{ category: OpportunityCategory; seed: string; suggestions: string[] }>
): SignalSynthesis[] {
  return relatedQueryGroups
    .filter((group) => group.suggestions.length)
    .map((group, index) => {
      const categoryTrendItems = matchTrendItems(group.category, trendItems);
      const relatedQueries = group.suggestions.slice(0, 5).map((query, queryIndex) => ({
        query,
        movement: inferMovement(query, queryIndex, categoryTrendItems),
        intent: inferIntent(query)
      }));
      const demandMovement = inferDemandMovement(relatedQueries, categoryTrendItems);
      const opportunity = trendClusterToOpportunity({
        id: `REAL-${group.category.replace(/\s+/g, "-").toUpperCase()}-${index + 1}`,
        category: group.category,
        seedTopic: group.seed,
        summary: summarizeSearchCluster(group.seed, group.suggestions, categoryTrendItems),
        relatedQueries,
        adjacentTopics: inferAdjacentTopics(group.suggestions),
        demandMovement,
        underservedGap: inferUnderservedGap(group.category, group.seed),
        realTrendItems: categoryTrendItems.slice(0, 3)
      });

      return {
        trendCluster: {
          id: opportunity.id,
          category: group.category,
          seedTopic: group.seed,
          summary: summarizeSearchCluster(group.seed, group.suggestions, categoryTrendItems),
          relatedQueries,
          adjacentTopics: inferAdjacentTopics(group.suggestions),
          demandMovement,
          underservedGap: inferUnderservedGap(group.category, group.seed),
          realTrendItems: categoryTrendItems.slice(0, 3)
        },
        opportunity,
        searchThemes: group.suggestions.slice(0, 4),
        relatedSearchMovement: relatedQueries.map(
          (query) => `${query.query} - ${query.movement} / ${query.intent}`
        ),
        synthesis: `${group.seed} search behavior suggests ${inferUnderservedGap(
          group.category,
          group.seed
        ).toLowerCase()}`,
        source: "real-google-trends-rss-and-suggest",
        fetchedAt: new Date().toISOString()
      };
    });
}

function trendClusterToOpportunity(cluster: TrendCluster): Opportunity {
  const accelerating = cluster.demandMovement === "accelerating";
  const building = cluster.demandMovement === "building";
  const score = accelerating ? 94 : building ? 88 : 81;
  const confidence = accelerating ? 87 : building ? 82 : 75;
  const momentum = accelerating ? 92 : building ? 84 : 73;
  const title = titleFromCluster(cluster);

  return {
    id: `SIG-${cluster.id}`,
    title,
    elevatorPitch: cluster.summary,
    category: cluster.category,
    quickRoiScore: Math.min(99, score + 1),
    longRoiScore: Math.min(99, score + (accelerating ? 1 : 4)),
    opportunityScore: score,
    timeTo10k: accelerating ? "2-4 weeks" : "1-3 months",
    timeTo100k: building ? "3-6 months" : "1-3 months",
    timeTo1m: accelerating || building ? "12-24 months" : "24+ months",
    timeToLaunch: accelerating ? "2-4 weeks" : "1-3 months",
    capitalRequirement: "Low",
    launchDifficulty: accelerating ? "Moderate" : "Hard",
    competitionDensity: "Moderate",
    momentum,
    confidence,
    suggestedNextStep: "Validate the search-intent cluster with buyer conversations and a narrow landing brief.",
    signal: `Real related searches: ${cluster.relatedQueries.map((query) => query.query).join(", ")}.`,
    risk: "Search-intent movement is real, but budget authority and willingness to pay still need validation.",
    staff: {
      signal: `Ingested real related searches for "${cluster.seedTopic}" and compared them with current US trending searches.`,
      watch: "Validate whether search acceleration reflects budgeted demand or research-only curiosity.",
      forge: "Shape a narrow implementation offer that answers the highest-intent searches directly.",
      relay: `Link adjacent topics: ${cluster.adjacentTopics.join(", ")}.`,
      vault: "Store this search cluster as provenance for future trend re-scans.",
      adviser: "Prioritize if related searches remain implementation-oriented after validation outreach."
    }
  };
}

function parseGoogleTrendsRss(xml: string): TrendItem[] {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((match) => {
    const item = match[1];
    const approxTraffic = decodeXml(extractTag(item, "ht:approx_traffic") || "");
    const newsTitles = [...item.matchAll(/<ht:news_item_title>([\s\S]*?)<\/ht:news_item_title>/g)]
      .map((newsMatch) => decodeXml(newsMatch[1]))
      .filter(Boolean);

    return {
      title: decodeXml(extractTag(item, "title") || ""),
      approxTraffic,
      trafficValue: parseTraffic(approxTraffic),
      newsTitles
    };
  });
}

function extractTag(xml: string, tag: string) {
  return xml.match(new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`))?.[1];
}

function decodeXml(value: string) {
  return value
    .replace(/<!\[CDATA\[(.*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function parseTraffic(value: string) {
  const normalized = value.replace("+", "").trim().toUpperCase();
  const multiplier = normalized.endsWith("M") ? 1_000_000 : normalized.endsWith("K") ? 1_000 : 1;
  const numeric = Number.parseFloat(normalized.replace(/[KM]/g, ""));
  return Number.isFinite(numeric) ? Math.round(numeric * multiplier) : 0;
}

function normalizeCategories(selectedCategories: string[]): OpportunityCategory[] {
  if (selectedCategories.includes("All")) return Object.keys(categorySeeds) as OpportunityCategory[];
  return selectedCategories.filter((category): category is OpportunityCategory => category in categorySeeds);
}

function matchTrendItems(category: OpportunityCategory, trendItems: TrendItem[]) {
  const keywords = categorySeeds[category].flatMap((seed) => seed.toLowerCase().split(/\s+/));
  return trendItems
    .filter((item) => {
      const haystack = `${item.title} ${item.newsTitles.join(" ")}`.toLowerCase();
      return keywords.some((keyword) => keyword.length > 3 && haystack.includes(keyword));
    })
    .sort((a, b) => b.trafficValue - a.trafficValue);
}

function inferMovement(
  query: string,
  index: number,
  categoryTrendItems: TrendItem[]
): TrendQuery["movement"] {
  if (categoryTrendItems.length && index < 2) return "breakout";
  if (categoryTrendItems.length) return "rising";
  if (/(near me|template|checklist|software|service|compliance|automation|policy)/i.test(query)) {
    return "related";
  }
  return "steady";
}

function inferIntent(query: string): TrendQuery["intent"] {
  if (/(template|checklist|how to|examples|guide)/i.test(query)) return "implementation";
  if (/(software|service|tool|platform|near me|cost|pricing)/i.test(query)) return "purchase";
  if (/(compliance|risk|legal|hipaa|tax|policy)/i.test(query)) return "risk";
  return "research";
}

function inferDemandMovement(queries: TrendQuery[], trendItems: TrendItem[]): TrendCluster["demandMovement"] {
  const risingCount = queries.filter((query) => query.movement === "rising" || query.movement === "breakout").length;
  const intentCount = queries.filter((query) => query.intent !== "research").length;
  if (trendItems.length || risingCount >= 3 || intentCount >= 4) return "accelerating";
  if (risingCount >= 2 || intentCount >= 2) return "building";
  return "early";
}

function summarizeSearchCluster(seed: string, suggestions: string[], trendItems: TrendItem[]) {
  const trendContext = trendItems.length
    ? ` Current Google Trends RSS also shows related public attention around ${trendItems
        .slice(0, 2)
        .map((item) => item.title)
        .join(" and ")}.`
    : "";

  return `Real related searches around "${seed}" cluster around ${suggestions
    .slice(0, 3)
    .join(", ")}.${trendContext}`;
}

function inferAdjacentTopics(suggestions: string[]) {
  return Array.from(
    new Set(
      suggestions
        .flatMap((suggestion) => suggestion.toLowerCase().split(/\s+/))
        .filter((word) => word.length > 5)
        .slice(0, 5)
    )
  );
}

function inferUnderservedGap(category: OpportunityCategory, seed: string) {
  const categoryGap: Partial<Record<OpportunityCategory, string>> = {
    AI: "operators need practical AI approval workflows, not another model catalog",
    Healthcare: "healthcare SMBs need implementable governance and workflow support",
    Compliance: "teams need templates and operating procedures before enterprise platforms",
    Manufacturing: "small manufacturers need back-office throughput relief before robotics",
    "Local Services": "service businesses need measurable lead recovery rather than generic AI reception",
    Finance: "vertical platforms need risk scorecards before mature governance programs",
    Ecommerce: "premium brands need diagnostic analysis before buying broad retention software"
  };

  return categoryGap[category] ?? `buyers searching for ${seed} need a narrower implementation layer`;
}

function titleFromCluster(cluster: TrendCluster) {
  const titleMap: Partial<Record<OpportunityCategory, string>> = {
    AI: "AI procurement operating policy kits",
    Healthcare: "Healthcare AI governance implementation layer",
    Compliance: "AI compliance implementation templates for SMB operators",
    Manufacturing: "Small-manufacturer workflow automation diagnostics",
    "Local Services": "Missed-call recovery systems for appointment-heavy services",
    Finance: "Embedded finance vendor-risk scorecards",
    Ecommerce: "Returns intelligence diagnostics for premium ecommerce brands"
  };

  return titleMap[cluster.category] ?? `${cluster.seedTopic} implementation opportunity`;
}
