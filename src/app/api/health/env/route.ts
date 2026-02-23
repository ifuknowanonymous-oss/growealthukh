import { NextResponse } from "next/server";

/**
 * GET /api/health/env - Check if required env vars are set on the server.
 * Does NOT import Prisma, so it works even when DATABASE_URL is missing.
 * Use when you get 500 on login/init/plans: open https://growealth.uk/api/health/env
 * - If DATABASE_URL or JWT_SECRET is "not set", add them in Hostinger → Environment variables and redeploy.
 */
export async function GET() {
  const databaseUrl = process.env.DATABASE_URL ? "set" : "not set";
  const jwtSecret = process.env.JWT_SECRET ? "set" : "not set";
  const ok = databaseUrl === "set" && jwtSecret === "set";

  return NextResponse.json({
    ok,
    env: {
      DATABASE_URL: databaseUrl,
      JWT_SECRET: jwtSecret,
    },
    message: ok
      ? "Required env vars are set."
      : "Add missing variables in Hostinger → your site → Environment variables, then save and redeploy.",
    timestamp: new Date().toISOString(),
  });
}
