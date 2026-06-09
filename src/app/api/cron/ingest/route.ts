import { NextRequest, NextResponse } from "next/server";
import { runFullIngestion } from "@/lib/ingestion";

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
    const result = await runFullIngestion();
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error("Ingestion route failed:", error);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}
