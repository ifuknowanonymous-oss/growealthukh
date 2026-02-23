import { NextResponse } from "next/server";

/**
 * GET /api/health - No DB, no other imports.
 * Use this to check if the app is running on Hostinger.
 * If this returns 200 JSON, the server is up. If 503, the app isn't starting.
 */
export async function GET() {
  return NextResponse.json({
    ok: true,
    status: "up",
    timestamp: new Date().toISOString(),
  });
}
