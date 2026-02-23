import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

/**
 * GET /api/health/db - Check if the DB the live site uses has the PaymentMethod table.
 * Open https://growealth.uk/api/health/db after deploy:
 * - tableExists: true → run "Seed default payment methods" or add USDT in admin.
 * - tableExists: false → run npx prisma db push using the SAME DATABASE_URL as Hostinger.
 * - DATABASE_URL not set on server → add it in Hostinger env and redeploy.
 */
export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      {
        ok: false,
        tableExists: false,
        error: "DATABASE_URL is not set",
        message:
          "DATABASE_URL is not set on the server. In Hostinger go to your site → Environment variables → add DATABASE_URL (your Neon PostgreSQL URL), save, then redeploy.",
      },
      { status: 503 }
    );
  }

  try {
    const count = await prisma.paymentMethod.count();
    return NextResponse.json({
      ok: true,
      tableExists: true,
      paymentMethodsCount: count,
      message: "Database and PaymentMethod table are OK.",
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    const missingTable = /does not exist|relation|P2021|Unknown table/i.test(msg);
    const missingEnv = /Environment variable not found|DATABASE_URL/i.test(msg);
    const connectionRefused = /ECONNREFUSED|ETIMEDOUT|connect/i.test(msg);
    let message = "Database error.";
    if (missingEnv) {
      message =
        "DATABASE_URL is not set on the server. In Hostinger add it under Environment variables and redeploy.";
    } else if (connectionRefused) {
      message =
        "Cannot reach the database (connection refused/timeout). Check Neon is not paused and that the URL is correct; allow connections from anywhere in Neon if needed.";
    } else if (missingTable) {
      message =
        "PaymentMethod table is missing. In Hostinger copy the exact DATABASE_URL → put ONLY that in your .env → run: npx prisma db push (no redeploy).";
    }

    // Show which tables exist in the DB the live site uses (so user can confirm they pushed to the right DB)
    let tablesInDb: string[] = [];
    try {
      const rows = await prisma.$queryRaw<{ tablename: string }[]>`
        SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename
      `;
      tablesInDb = rows.map((r) => r.tablename);
    } catch {
      // ignore
    }

    return NextResponse.json(
      {
        ok: false,
        tableExists: false,
        error: msg,
        message,
        tablesInDb: tablesInDb.length > 0 ? tablesInDb : undefined,
        hint:
          tablesInDb.length > 0 && !tablesInDb.some((t) => t === "PaymentMethod" || t === "payment_method")
            ? "Your live DB has other tables but NOT PaymentMethod. So the app is using a different DB than the one you pushed to. Set .env DATABASE_URL to the EXACT value from Hostinger and run: npx prisma db push"
            : undefined,
      },
      { status: 503 }
    );
  }
}
