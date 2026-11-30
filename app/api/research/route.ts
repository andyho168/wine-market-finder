import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

type RequestBody = {
  wine?: string;
  vintage?: string;
  market?: string;
  currency?: string;
  bottleSize?: string;
  condition?: string;
  depth?: string;
};

function clean(value: unknown, max: number, fallback = ""): string {
  return typeof value === "string" ? value.trim().slice(0, max) : fallback;
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "The site owner has not configured OPENAI_API_KEY yet. Add it in the hosting provider’s environment-variable settings." },
        { status: 503 }
      );
    }

    const body = (await request.json()) as RequestBody;
    const wine = clean(body.wine, 180);
    const vintage = clean(body.vintage, 12);
    const market = clean(body.market, 80, "United States");
    const currency = clean(body.currency, 8, "USD");
    const bottleSize = clean(body.bottleSize, 40, "750ml");
    const condition = clean(body.condition, 600, "Not provided");
    const depth = clean(body.depth, 20, "Standard");

    if (!wine || !vintage) {
      return NextResponse.json({ error: "Please enter both a wine name and vintage." }, { status: 400 });
    }

    const openai = new OpenAI({ apiKey });
    const prompt = `Prepare a rigorous, current fine-wine market and drinking-window research brief.

WINE: ${wine}
VINTAGE: ${vintage}
TARGET MARKET: ${market}
DISPLAY CURRENCY: ${currency}
BOTTLE FORMAT: ${bottleSize}
USER CONDITION / PROVENANCE NOTES: ${condition}
DEPTH: ${depth}

You MUST use live web search. Prioritize primary or reputable sources: established merchants, auction houses with realized-price records, Liv-ex or other recognized market references where accessible, producer technical material, and named critics/publications. Do not invent data, source names, scores, prices, dates, or links. If evidence is sparse, say so.

Structure the answer in Markdown with these sections:
1. **Executive view** — identify the wine precisely; note any ambiguity.
2. **Market snapshot** — separate (a) current retail asking prices, (b) auction realized prices, and (c) other market indicators. For each observation give source, date/currency, bottle format, condition if known, and whether it is an asking price or completed transaction. Do not blend these categories.
3. **Price assessment** — provide observed low/high and average/median only if there are enough comparable observations and you can explain the sample. Otherwise say insufficient comparable data. Normalize to 750ml only when format conversion is defensible; show original format and conversion. Distinguish bottle-level price from case price and state whether buyer premium/tax/shipping is included or unknown. Give a cautious indicative range only when supported.
4. **Critic scores and commentary** — critic/publication, score, tasting note or concise characterization, and publication/tasting date where available. Do not conflate scores from different critics.
5. **Drinking window** — list critic-published windows with attribution separately from your synthesized assessment. State earliest reasonable opening, likely maturity/peak, and likely decline/end only when supported; otherwise mark unknown or low confidence. Explain storage assumptions.
6. **Serving guidance** — serving temperature and decanting guidance only where sourced or clearly labeled as a general recommendation.
7. **Confidence and caveats** — explain sample size, geographic limits, provenance/condition effects, source limitations, and the research date.

Be conservative. Never state that a wine is currently at peak merely because the calendar year falls inside a broad drinking window. Distinguish critic advice from your own synthesis. Avoid false precision. Include inline source links in the prose where possible.`;

    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-6.2-astra",
      tools: [{ type: "web_search", search_context_size: depth === "Deep dive" ? "high" : "medium" }],
      tool_choice: "required",
      input: prompt
    });

    const report = response.output_text?.trim();
    if (!report) {
      return NextResponse.json({ error: "The research service returned an empty report. Please try again." }, { status: 502 });
    }

    const sourceMap = new Map<string, string>();
    for (const item of response.output ?? []) {
      if (item.type !== "message") continue;
      for (const content of item.content ?? []) {
        if (content.type !== "output_text") continue;
        for (const annotation of content.annotations ?? []) {
          if (annotation.type === "url_citation" && annotation.url) {
            sourceMap.set(annotation.url, annotation.title || annotation.url);
          }
        }
      }
    }

    return NextResponse.json({
      report,
      sources: Array.from(sourceMap, ([url, title]) => ({ url, title })),
      researchedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error("Wine research request failed:", error);
    return NextResponse.json(
      { error: "The research request failed. Check the API configuration and try again." },
      { status: 500 }
    );
  }
}
