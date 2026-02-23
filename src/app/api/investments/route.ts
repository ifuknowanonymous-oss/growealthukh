import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/db";
import { findPlanByName } from "@/lib/plans";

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
      orderBy: { createdAt: "desc" },
    });

    const planDocs = await prisma.plan.findMany({});
    const mapped = investments.map((inv) => {
      const planDoc = planDocs.find((p) => p.name === inv.planName);
      const plan = planDoc
        ? {
            name: planDoc.name,
            min: planDoc.minInvestment,
            daily: planDoc.profitPercentage,
            weekly: planDoc.profitPercentage ? Number(planDoc.profitPercentage) * 7 : undefined,
          }
        : findPlanByName(inv.planName ?? undefined);

      const dailyProfit: number = inv.dailyProfit != null ? Number(inv.dailyProfit) : Number(plan?.daily ?? 0);
      const weeklyProfit =
        inv.weeklyProfit != null ? Number(inv.weeklyProfit) : dailyProfit * 7;
      const frequency = inv.frequency || (inv.duration && inv.duration > 7 ? "weekly" : "daily");

      return {
        ...inv,
        id: inv.id,
        amount: Number(inv.amount),
        dailyProfit: inv.dailyProfit != null ? Number(inv.dailyProfit) : dailyProfit,
        weeklyProfit: inv.weeklyProfit != null ? Number(inv.weeklyProfit) : weeklyProfit,
        profitEarned: inv.profitEarned != null ? Number(inv.profitEarned) : 0,
        frequency,
        startDate: inv.startDate,
        lastProfitDate: inv.lastProfitDate,
        createdAt: inv.createdAt,
        updatedAt: inv.updatedAt,
      };
    });

    return NextResponse.json(mapped);
  } catch (error) {
    console.error("Error fetching investments:", error);
    return NextResponse.json(
      { message: "Error fetching investments" },
      { status: 500 }
    );
  }
}
