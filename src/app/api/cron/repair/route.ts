import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { articles } from "@/db/schema";
import { isNull, eq } from "drizzle-orm";
import { summarizeArticles } from "@/lib/summarizer";

export async function GET(request: NextRequest) {
  try {
    console.log("Starting remote summary repair...");

    // 1. Fetch articles with missing summaries
    const missing = await db.query.articles.findMany({
      where: isNull(articles.summary),
      limit: 10, // Small batch for safety
    });

    if (missing.length === 0) {
      return NextResponse.json({ success: true, message: "All articles have summaries!" });
    }

    // 2. Generate summaries
    const batchSummary = await summarizeArticles(
      missing.map(a => ({ title: a.title, content: a.content || "", source: a.source, url: a.url }))
    );

    if (!batchSummary || !batchSummary.individualSummaries) {
      throw new Error("AI failed to generate summaries.");
    }

    // 3. Update DB
    let updatedCount = 0;
    for (const item of missing) {
      const aiData = batchSummary.individualSummaries.find((s: any) => s.url === item.url);
      if (aiData) {
        await db.update(articles)
          .set({
            category: aiData.category,
            summary: aiData.technicalSummary,
            useCases: aiData.useCases,
          })
          .where(eq(articles.id, item.id));
        updatedCount++;
      }
    }

    return NextResponse.json({ success: true, repaired: updatedCount });
  } catch (error: any) {
    console.error("Repair failed:", error.message);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
