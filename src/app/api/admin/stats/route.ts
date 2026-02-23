import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyAdmin } from "@/lib/authAdmin";

export async function GET(req: Request) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const [
      totalUsers,
      activeUsers,
      blockedUsers,
      totalDeposits,
      totalWithdrawals,
      pendingDeposits,
      pendingWithdrawals,
      balanceAgg,
      invAgg,
      depositAgg,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isBlocked: false } }),
      prisma.user.count({ where: { isBlocked: true } }),
      prisma.deposit.count(),
      prisma.withdraw.count(),
      prisma.deposit.count({ where: { status: "pending" } }),
      prisma.withdraw.count({ where: { status: "pending" } }),
      prisma.user.aggregate({ _sum: { balance: true } }),
      prisma.investment.aggregate({ _sum: { amount: true } }),
      prisma.deposit.groupBy({ by: ["status"], _sum: { amount: true } }),
    ]);

    const totalBalance = Number(balanceAgg._sum.balance ?? 0);
    const totalInvestments = Number(invAgg._sum.amount ?? 0);
    const approvedDeposits = depositAgg.find((d) => d.status === "approved")?._sum.amount ?? 0;
    const totalDepositAmount = depositAgg.reduce((s, d) => s + Number(d._sum.amount ?? 0), 0);

    return NextResponse.json({
      totalUsers,
      activeUsers,
      blockedUsers,
      totalDeposits,
      totalWithdrawals,
      pendingDeposits,
      pendingWithdrawals,
      totalBalance,
      totalInvestments,
      approvedDeposits: Number(approvedDeposits),
      totalDepositAmount,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json({ message: "Error fetching statistics" }, { status: 500 });
  }
}
