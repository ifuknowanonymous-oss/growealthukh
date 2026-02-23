import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/db";
import { findPlanByName } from "@/lib/plans";
import { Decimal } from "@prisma/client/runtime/library";

export async function POST(req: Request) {
  if (!process.env.JWT_SECRET) {
    return NextResponse.json(
      { message: "Server configuration error. Please try again later." },
      { status: 503 }
    );
  }
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.split(" ")[1];
    const decoded: { userId: string } = jwt.verify(token, process.env.JWT_SECRET) as any;

    const body = await req.json();
    const { planName, amount, frequency, duration } = body;

    const planDoc = await prisma.plan.findFirst({ where: { name: planName } });
    const plan = planDoc
      ? {
          name: planDoc.name!,
          min: Number(planDoc.minInvestment ?? 0),
          max: planDoc.maxInvestment != null ? Number(planDoc.maxInvestment) : undefined,
          daily: Number(planDoc.profitPercentage ?? 0),
          weekly: planDoc.profitPercentage ? Number(planDoc.profitPercentage) * 7 : undefined,
        }
      : findPlanByName(planName);

    if (!plan) {
      return NextResponse.json({ message: "Invalid plan" }, { status: 400 });
    }

    const amt = typeof amount === "number" ? amount : Number(amount);
    if (isNaN(amt) || amt < plan.min || (plan.max != null && amt > plan.max)) {
      return NextResponse.json(
        { message: `Amount must be between $${plan.min} and ${plan.max ?? "∞"}` },
        { status: 400 }
      );
    }

    const dailyProfit = plan.daily ?? 0;
    const weeklyProfit = plan.weekly ?? dailyProfit * 7;
    const freq = frequency === "weekly" ? "weekly" : "daily";
    const dur = typeof duration === "number" ? duration : freq === "weekly" ? 8 : 30;

    const now = new Date();
    // First profit is distributed only after the first full period (24h daily / 7d weekly) by the scheduler — never instantly.
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: decoded.userId },
        select: { id: true, balance: true },
      });
      if (!user) return null;
      const bal = Number(user.balance);
      if (bal < amt) return null;

      const [updatedUser, inv] = await Promise.all([
        tx.user.update({
          where: { id: decoded.userId },
          data: {
            balance: { decrement: amt },
            totalInvestments: { increment: amt },
          },
        }),
        tx.investment.create({
          data: {
            userId: decoded.userId,
            planName: plan.name,
            amount: new Decimal(amt),
            dailyProfit: new Decimal(dailyProfit),
            weeklyProfit: new Decimal(weeklyProfit),
            frequency: freq,
            duration: dur,
            startDate: now,
            lastProfitDate: now, // scheduler pays first profit only when (now - lastProfitDate) >= 24h or 7d
          },
        }),
      ]);
      return { user: updatedUser, inv };
    });

    if (!result) {
      return NextResponse.json(
        { message: "Insufficient balance for this investment" },
        { status: 400 }
      );
    }

    const invObj = {
      id: result.inv.id,
      userId: result.inv.userId,
      planName: result.inv.planName,
      amount: Number(result.inv.amount),
      dailyProfit: Number(result.inv.dailyProfit),
      weeklyProfit: result.inv.weeklyProfit != null ? Number(result.inv.weeklyProfit) : undefined,
      frequency: result.inv.frequency,
      duration: result.inv.duration,
      startDate: result.inv.startDate,
      lastProfitDate: result.inv.lastProfitDate,
      profitEarned: Number(result.inv.profitEarned),
      daysCompleted: result.inv.daysCompleted,
      weeksCompleted: result.inv.weeksCompleted,
      isActive: result.inv.isActive,
      status: result.inv.status,
      createdAt: result.inv.createdAt,
      updatedAt: result.inv.updatedAt,
      userBalance: Number(result.user.balance),
    };

    return NextResponse.json(invObj);
  } catch (error: unknown) {
    console.error("Investment failed:", error);
    const msg = error instanceof Error ? error.message : String(error);
    const isConfig = /JWT_SECRET|DATABASE|ECONNREFUSED|ETIMEDOUT/i.test(msg);
    return NextResponse.json(
      { message: isConfig ? "Service temporarily unavailable. Please try again." : "Investment failed. Please try again." },
      { status: isConfig ? 503 : 500 }
    );
  }
}
