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

    const userId = decoded.userId;
    let user = await prisma.user.findUnique({
      where: { id: userId },
      select: { referralCode: true },
    });

    // Ensure every user has a referral code (e.g. legacy users created before referralCode was set)
    if (user && !user.referralCode) {
      const newCode = Math.random().toString(36).substring(2, 8);
      await prisma.user.update({
        where: { id: userId },
        data: { referralCode: newCode },
      });
      user = { referralCode: newCode };
    }

    const referrals = await prisma.referral.findMany({
      where: { referrerId: userId },
      include: { referredUser: { select: { email: true, name: true } } },
      orderBy: { createdAt: "desc" },
    });

    console.log(`[REFERRALS API] User ${userId} has ${referrals.length} referral records`);

    const totalReferrals = referrals.length;
    const depositBonusTotal = referrals.reduce(
      (sum, r) => sum + Number(r.depositBonusAmount ?? 0),
      0
    );
    const profitShareTotal = referrals.reduce(
      (sum, r) => sum + Number(r.profitShareEarnings ?? 0),
      0
    );
    const totalEarnings = depositBonusTotal + profitShareTotal;
    const activeReferrals = referrals.filter((r) => r.depositBonusAwarded).length;

    return NextResponse.json({
      referralCode: user?.referralCode ?? null,
      totalReferrals,
      activeReferrals,
      totalEarnings: parseFloat(totalEarnings.toFixed(2)),
      depositBonusEarnings: parseFloat(depositBonusTotal.toFixed(2)),
      profitShareEarnings: parseFloat(profitShareTotal.toFixed(2)),
      referrals: referrals.map((r) => {
        const referred = r.referredUser;
        const depositBonus = Number(r.depositBonusAmount ?? 0);
        const profitShare = Number(r.profitShareEarnings ?? 0);
        const total = depositBonus + profitShare;
        return {
          referredUserName: referred?.name ?? "Unknown",
          referredUserEmail: referred?.email ?? "Unknown",
          depositBonusAmount: depositBonus,
          referredDepositAmount: Number(r.referredDepositAmount ?? 0),
          profitShareEarnings: profitShare,
          totalEarnings: total,
          status: r.depositBonusAwarded ? "Active" : "Pending",
        };
      }),
    });
  } catch (error) {
    console.error("Error fetching referrals:", error);
    return NextResponse.json(
      { message: "Error fetching referrals" },
      { status: 500 }
    );
  }
}
