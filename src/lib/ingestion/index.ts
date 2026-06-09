import { db } from "@/db";
import { articles } from "@/db/schema";
import { fetchXNews } from "./x";
import { fetchShopifyOfficialNews } from "./shopify";
import { eq } from "drizzle-orm";
import { summarizeArticles } from "../summarizer";

export async function runFullIngestion() {
  console.log("Starting full ingestion (Hyper-focus: X & Shopify Official)...");

  const results = await Promise.allSettled([
    fetchXNews(),
    fetchShopifyOfficialNews(),
  ]);

  const allNews = results.flatMap((result) => {
    if (result.status === "fulfilled") {
      return result.value;
    } else {
      console.error("Ingestion source failed:", result.reason);
      return [];
    }
  });

  const newArticles = [];
  
  for (const item of allNews) {
    try {
      const existing = await db.query.articles.findFirst({
        where: eq(articles.url, item.url),
      });

      if (!existing) {
        newArticles.push(item);
      }
    } catch (error) {
      console.error(`Error checking duplicate for ${item.url}:`, error);
    }
  }

  if (newArticles.length === 0) {
    console.log("No new articles to ingest.");
    return { newCount: 0 };
  }

  console.log(`Generating AI summaries and use-cases for ${newArticles.length} new items...`);
  
  // 1. Summarize the batch of new articles
  const batchSummary = await summarizeArticles(
    newArticles.map(a => ({ title: a.title, content: a.content || "", source: a.source, url: a.url }))
  );

  let successCount = 0;
  for (const item of newArticles) {
    try {
      // Use URL for reliable matching
      const aiData = batchSummary?.individualSummaries?.find((s: any) => s.url === item.url);
      
      await db.insert(articles).values({
        title: item.title,
        url: item.url,
        source: item.source,
        content: item.content,
        publishedAt: item.publishedAt,
        category: aiData?.category || "General",
        summary: aiData?.technicalSummary || "Summary processing...",
        useCases: aiData?.useCases || "Identifying use cases...",
      });
      successCount++;
    } catch (error) {
      console.error(`Failed to save article ${item.url}:`, error);
    }
  }

  console.log(`Ingestion finished. Added ${successCount} new technical updates.`);
  return { newCount: successCount };
}
