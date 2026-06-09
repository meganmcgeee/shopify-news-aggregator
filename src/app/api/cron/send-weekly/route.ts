import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { articles, deliveryLogs } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { summarizeArticles } from "@/lib/summarizer";
import { sendWeeklySummary } from "@/lib/email";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (
    cronSecret && // Only check if a secret is actually configured
    process.env.NODE_ENV !== "development" &&
    authHeader !== `Bearer ${cronSecret}`
  ) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    // 1. Fetch unsent articles
    const unsentArticles = await db.query.articles.findMany({
      where: eq(articles.sentToEmail, false),
    });

    if (unsentArticles.length === 0) {
      return NextResponse.json({ success: true, message: "No new articles to send." });
    }

    // 2. Summarize
    const summaryData = await summarizeArticles(
      unsentArticles.map((a) => ({ title: a.title, content: a.content || "", source: a.source, url: a.url }))
    );

    if (!summaryData) {
      throw new Error("Summarization failed");
    }

    // 3. Prepare payload for email
    const emailPayload = {
      theme: summaryData.weeklyOutlook.theme,
      top3Takeaways: summaryData.weeklyOutlook.top3Takeaways,
      developerNotes: summaryData.weeklyOutlook.developerNotes,
      items: unsentArticles.map((a) => {
        const individualSummary = summaryData.individualSummaries.find(
          (s: any) => s.url === a.url
        );
        return {
          title: a.title,
          url: a.url,
          source: a.source,
          summary: individualSummary?.technicalSummary || "Summary not available",
          merchantImpact: individualSummary?.merchantImpact || "",
          useCases: individualSummary?.useCases || "",
        };
      }),
    };

    // 4. Send Email
    const emailResult = await sendWeeklySummary(emailPayload);

    if (emailResult.success) {
      // 5. Mark as sent
      for (const article of unsentArticles) {
        await db
          .update(articles)
          .set({ sentToEmail: true })
          .where(eq(articles.id, article.id));
      }

      // 6. Log success
      await db.insert(deliveryLogs).values({
        status: "success",
        articlesCount: unsentArticles.length,
      });

      return NextResponse.json({ success: true, count: unsentArticles.length });
    } else {
      await db.insert(deliveryLogs).values({
        status: "failed",
        articlesCount: unsentArticles.length,
        error: JSON.stringify(emailResult.error),
      });
      return NextResponse.json({ success: false, error: "Email delivery failed" }, { status: 500 });
    }
  } catch (error: any) {
    console.error("Weekly summary route failed:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
