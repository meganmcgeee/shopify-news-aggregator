import { db } from "@/db";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function fetchXNews() {
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!geminiKey) {
    console.warn("GEMINI_API_KEY is not set");
    return [];
  }

  // 1. Fetch tracked accounts from DB
  const accounts = await db.query.trackedAccounts.findMany({
    where: (table, { eq }) => eq(table.isActive, true),
  });

  if (accounts.length === 0) {
    console.log("No tracked accounts found.");
    return [];
  }

  const handles = accounts.map((a) => a.handle);
  const genAI = new GoogleGenerativeAI(geminiKey);
  
  // Use gemini-3.5-flash with search tool
  const model = genAI.getGenerativeModel({ 
    model: "gemini-3.5-flash",
    tools: [
      // @ts-ignore - The SDK types might not catch this yet but it's supported in the API
      { googleSearch: {} } 
    ]
  } as any);

  const prompt = `
    Find the latest 3-5 technical updates or significant Shopify-related posts from these X (Twitter) handles: ${handles.map(h => `@${h}`).join(", ")}.
    
    Search for recent announcements, technical threads, or developer-focused news from these specific people on X.com.
    
    Return the result as a JSON array of objects with this exact structure:
    [
      {
        "title": "Short summary of the tweet",
        "url": "https://x.com/username/status/123",
        "content": "The actual text of the tweet",
        "publishedAt": "ISO date string (use the most accurate date available, or current date if unknown)",
        "handle": "username"
      }
    ]
    
    ONLY return the JSON array.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Cleanup JSON
    const jsonStr = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const items = JSON.parse(jsonStr);

    if (!Array.isArray(items)) {
      console.error("Gemini search response is not an array:", items);
      return [];
    }

    return items.map((item: any) => ({
      title: item.title,
      url: item.url,
      source: "x",
      content: item.content,
      publishedAt: item.publishedAt ? new Date(item.publishedAt) : new Date(),
    }));
  } catch (error) {
    console.error("Error searching X via Gemini:", error);
    return [];
  }
}
