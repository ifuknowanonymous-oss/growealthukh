import { NextResponse } from "next/server";

// Flag to track initialization in this process
let initialized = false;

/**
 * GET /api/init - Uses dynamic import so a failing scheduler/DB module doesn't break the response.
 * Always returns JSON so the client never sees HTML error pages.
 */
export async function GET() {
  try {
    if (initialized) {
      return NextResponse.json({
        message: "Schedulers already initialized in this process",
        status: "ready",
        timestamp: new Date().toISOString(),
      });
    }

    console.log("🚀 [INIT] Initializing profit scheduler...");
    const { initializeProfitScheduler } = await import("@/lib/profitScheduler");
    initializeProfitScheduler();
    initialized = true;

    console.log("✅ [INIT] Profit scheduler initialized successfully");
    return NextResponse.json({
      message: "Schedulers initialized successfully",
      status: "initialized",
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("❌ [INIT] Failed to initialize schedulers:", error?.message || error);
    return NextResponse.json(
      {
        message: "Failed to initialize schedulers",
        error: error?.message || String(error),
        status: "error",
      },
      { status: 500 }
    );
  }
}
