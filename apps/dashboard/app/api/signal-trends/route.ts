import { NextResponse } from "next/server";
import { ingestRealSearchSignals } from "@/data/signal-pipeline";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const categories = searchParams.get("categories")?.split(",").filter(Boolean) ?? ["All"];

  try {
    const syntheses = await ingestRealSearchSignals(categories);
    return NextResponse.json({
      ok: true,
      source: "real-google-trends-rss-and-google-suggest",
      fetchedAt: new Date().toISOString(),
      syntheses
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        source: "real-google-trends-rss-and-google-suggest",
        error: error instanceof Error ? error.message : "Signal ingestion failed"
      },
      { status: 502 }
    );
  }
}
