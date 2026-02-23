import { NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/authAdmin";
import { triggerProfitDistribution } from "@/lib/profitScheduler";

export async function POST(req: Request) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized - Admin required" }, { status: 401 });
    }

    const result = await triggerProfitDistribution();
    return NextResponse.json(result, { status: 200 });
  } catch (error: any) {
    console.error("Error triggering profit distribution:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    return NextResponse.json({
      status: "Profit scheduler is running",
      scheduledTime: "00:00 UTC daily",
      lastRun: new Date(),
      message: "Use POST to manually trigger profit distribution for testing",
    }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
