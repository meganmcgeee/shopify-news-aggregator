import { db } from "./src/db/index";
import { articles } from "./src/db/schema";
import { isNull, and } from "drizzle-orm";
import { summarizeArticles } from "./src/lib/summarizer";
import * as dotenv from "dotenv";
dotenv.config();

async function main() {
  console.log("Starting summary repair...");

  // 1. Fetch articles with missing summaries
  const missing = await db.query.articles.findMany({
    where: isNull(articles.summary),
    limit: 15, // Process in small batches to avoid AI timeouts
  });

  if (missing.length === 0) {
    console.log("No missing summaries found.");
    return;
  }

  console.log(`Found ${missing.length} articles to summarize.`);

  // 2. Generate summaries
  const batchSummary = await summarizeArticles(
    missing.map(a => ({ title: a.title, content: a.content || "", source: a.source, url: a.url }))
  );

  if (!batchSummary || !batchSummary.individualSummaries) {
    console.error("AI failed to generate summaries.");
    return;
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

  console.log(`Successfully repaired ${updatedCount} articles.`);
}

// Helper to make 'eq' available since it wasn't imported correctly in the logic above
import { eq } from "drizzle-orm";

main().catch(console.error);
