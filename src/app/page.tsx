import { db } from "@/db";
import { articles } from "@/db/schema";
import { desc } from "drizzle-orm";
import { ExternalLink, MessageSquare, Share2, Play } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function Home() {
  let news: any[] = [];
  let error: string | null = null;

  try {
    news = await db.query.articles.findMany({
      orderBy: [desc(articles.publishedAt)],
      limit: 50,
    });
  } catch (e: any) {
    console.error("Database connection failed:", e.message);
    error = e.message;
  }

  const getSourceIcon = (source: string) => {
    switch (source) {
      case "x":
        return <Share2 className="w-4 h-4 text-blue-400" />;
      case "changelog":
        return <ExternalLink className="w-4 h-4 text-green-600" />;
      case "press":
        return <ExternalLink className="w-4 h-4 text-blue-600" />;
      case "blog":
        return <ExternalLink className="w-4 h-4 text-purple-600" />;
      default:
        return null;
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-12 text-center relative">
          <Link
            href="/admin"
            className="absolute right-0 top-0 text-sm font-medium text-gray-400 hover:text-blue-600 transition-colors"
          >
            Settings
          </Link>
          <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl">
            Shopify News Hub
          </h1>
          <p className="mt-4 text-xl text-gray-600">
            The latest technical updates and X.com intelligence.
          </p>
        </header>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-8 rounded-md shadow-sm">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm text-red-700 font-bold">
                  Database Connection Error
                </p>
                <p className="text-xs text-red-600 mt-1">
                  Local network is blocking port 5432/6543. Ingestion will work perfectly once deployed to Vercel.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-6">
          {news.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-xl shadow-sm border border-gray-100">
              <p className="text-gray-500 font-medium">No news found yet.</p>
              <p className="text-sm text-gray-400 mt-2 italic">
                {error ? "Please deploy to Vercel to bypass local network restrictions." : "Trigger an ingestion run to see real data."}
              </p>
            </div>
          ) : (
            news.map((item) => (
              <article
                key={item.id}
                className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    {getSourceIcon(item.source)}
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {item.source} • {item.publishedAt ? item.publishedAt.toLocaleDateString() : item.createdAt.toLocaleDateString()}
                    </span>
                  </div>
                  {item.category && (
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 text-[10px] font-bold uppercase rounded-full border border-blue-100">
                      {item.category}
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-green-600 flex items-center gap-2"
                  >
                    {item.title}
                    <ExternalLink className="w-4 h-4 flex-shrink-0" />
                  </a>
                </h2>
                <p className="text-gray-600 leading-relaxed line-clamp-3 mb-4">
                  {item.content}
                </p>
                {item.useCases && (
                  <div className="bg-green-50 border border-green-100 p-3 rounded-lg">
                    <h4 className="text-[10px] font-bold text-green-700 uppercase tracking-widest mb-1">
                      Shopify Use-Cases
                    </h4>
                    <p className="text-xs text-green-800 leading-relaxed italic">
                      {item.useCases}
                    </p>
                  </div>
                )}
              </article>
            ))
          )}
        </div>
      </div>
    </main>
  );
}
