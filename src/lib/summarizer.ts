import { GoogleGenerativeAI } from "@google/generative-ai";

export async function summarizeArticles(articles: { title: string; content: string; source: string; url: string }[]) {
  if (articles.length === 0) return "No news to summarize.";

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" });

  const prompt = `
    You are an expert Shopify Platform Architect and E-commerce Consultant. 
    I will provide news exclusively from official Shopify Changelogs and official Shopify X (Twitter) accounts.
    
    Your goal is to provide a HIGHLY TECHNICAL and actionable summary of these updates.
    Focus on:
    1. **Platform Changes:** API updates, new CLI tools, or Shopify Admin changes found in the Changelog.
    2. **X.com Intelligence:** Summarize technical threads or announcements from official @ShopifyDevs or @Shopify accounts.
    3. **Business Impact:** How these changes affect merchants (e.g., lower costs, better conversion).
    4. **Action Required:** Specific technical steps developers or merchants need to take based on these updates.

    Format the output as a JSON object:
    {
      "individualSummaries": [
        { 
          "url": "...", // The exact URL provided for this item
          "title": "...", 
          "source": "...",
          "category": "...", // Choose from: 'AI', 'Core Platform', 'Marketing', 'API', 'Business'
          "technicalSummary": "...", 
          "merchantImpact": "...",
          "useCases": "2-3 specific, actionable Shopify store scenarios where this update applies",
          "actionRequired": "..." 
        }
      ],
      "weeklyOutlook": {
        "theme": "The main theme of this week's technical updates",
        "top3Takeaways": ["...", "...", "..."],
        "developerNotes": "Specific technical advice for the week"
      }
    }

    News Items:
    ${articles.map((a, i) => `${i + 1}. Source: ${a.source}\nTitle: ${a.title}\nURL: ${a.url}\nContent: ${a.content}`).join("\n\n")}
  `;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    // Basic cleanup of markdown JSON blocks if present
    const jsonStr = text.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Gemini summarization failed:", error);
    return null;
  }
}
