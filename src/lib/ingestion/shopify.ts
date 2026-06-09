import Parser from "rss-parser";

const parser = new Parser();

export async function fetchShopifyOfficialNews() {
  const feeds = [
    { url: "https://shopify.dev/changelog/feed.xml", source: "changelog" },
    { url: "https://news.shopify.com/feed.atom", source: "press" },
    { url: "https://www.shopify.com/blog.atom", source: "blog" },
  ];

  const newsItems = [];

  for (const feed of feeds) {
    try {
      const response = await fetch(feed.url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        },
      });

      if (!response.ok) {
        console.error(`Error fetching from Shopify ${feed.source}: status ${response.status}`);
        continue;
      }

      let xml = await response.text();
      
      // More aggressive XML sanitization
      // 1. Fix unescaped ampersands
      xml = xml.replace(/&(?!(?:[a-zA-Z]+|#[0-9]+|#x[0-9a-fA-F]+);)/g, "&amp;");
      
      // 2. Remove any other potential XML-breaking control characters (null bytes, etc)
      xml = xml.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");

      const data = await parser.parseString(xml);
      
      for (const item of data.items) {
        newsItems.push({
          title: item.title || "No Title",
          url: item.link || "",
          source: feed.source,
          content: item.contentSnippet || item.content || "",
          publishedAt: item.pubDate ? new Date(item.pubDate) : new Date(),
        });
      }
    } catch (error) {
      console.error(`Error fetching from Shopify ${feed.source}:`, error);
    }
  }

  return newsItems;
}
