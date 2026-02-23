import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.split(" ")[1];
    const decoded: { userId: string } = jwt.verify(token, process.env.JWT_SECRET!) as any;

    const investments = await prisma.investment.findMany({
      where: { userId: decoded.userId },
      orderBy: { lastProfitDate: "desc" },
    });

    // Only show actually distributed profit (profitEarned > 0). First profit is paid only after the plan's first period (24h/7d).
    const profits = investments
      .filter((inv) => Number(inv.profitEarned ?? 0) > 0)
      .map((inv) => ({
        id: inv.id,
        date: inv.lastProfitDate ?? inv.createdAt,
        planName: inv.planName,
        amount: Number(inv.profitEarned ?? 0),
        status: inv.status || "active",
      }));

    return NextResponse.json(profits);
  } catch (error) {
    console.error("Error fetching profits:", error);
    return NextResponse.json(
      { message: "Error fetching profits" },
      { status: 500 }
    );
  }
}
