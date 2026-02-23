/**
 * Next.js Instrumentation
 * Runs once on server startup. Kept minimal to avoid 503 on Hostinger.
 * Schedulers are initialized on first use via GET /api/init instead of here.
 */

export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") {
    return;
  }
  // Do not load Prisma or schedulers here – they run when /api/init or cron is hit.
  // This keeps cold start fast and avoids 503 if DB is slow or env is missing.
}
