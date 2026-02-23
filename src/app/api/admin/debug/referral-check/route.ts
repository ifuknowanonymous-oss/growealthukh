import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyAdmin } from "@/lib/authAdmin";

export async function GET(req: Request) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) {
      return NextResponse.json({ message: "Unauthorized: Admin access required" }, { status: 403 });
    }

    const userId = new URL(req.url).searchParams.get("userId");
    if (!userId) {
      return NextResponse.json({ message: "userId query parameter required" }, { status: 400 });
    }

    const targetUser = await prisma.user.findUnique({ where: { id: userId } });
    if (!targetUser) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const [deposits, asReferrer, asReferred] = await Promise.all([
      prisma.deposit.findMany({
        where: { userId: targetUser.id },
        orderBy: { createdAt: "desc" },
      }),
      prisma.referral.findMany({
        where: { referrerId: targetUser.id },
        include: { referredUser: { select: { name: true, email: true, balance: true } } },
      }),
      prisma.referral.findMany({
        where: { referredUserId: targetUser.id },
        include: { referrer: { select: { name: true, email: true, balance: true } } },
      }),
    ]);

    let referrer_info: any = null;
    if (targetUser.referredBy) {
      const referrer = await prisma.user.findFirst({
        where: { referralCode: { equals: targetUser.referredBy!, mode: "insensitive" } },
      });
      referrer_info = referrer
        ? { id: referrer.id, email: referrer.email, referralCode: referrer.referralCode, balance: Number(referrer.balance) }
        : { error: `No user found with referralCode=${targetUser.referredBy}` };
    }

    const debug = {
      user: {
        id: targetUser.id,
        email: targetUser.email,
        name: targetUser.name,
        referralCode: targetUser.referralCode,
        referredBy: targetUser.referredBy,
        balance: Number(targetUser.balance),
        createdAt: targetUser.createdAt,
      },
      deposits: deposits.map((d) => ({
        id: d.id,
        amount: Number(d.amount),
        status: d.status,
        createdAt: d.createdAt,
      })),
      referrer_info,
      referred_users: asReferrer.map((r) => ({
        referred_user: {
          name: r.referredUser?.name,
          email: r.referredUser?.email,
          balance: Number(r.referredUser?.balance ?? 0),
        },
        deposit_bonus_awarded: r.depositBonusAwarded,
        deposit_bonus_amount: Number(r.depositBonusAmount ?? 0),
        profit_share_earnings: Number(r.profitShareEarnings ?? 0),
        total_earnings: Number(r.totalEarnings ?? 0),
      })),
      referral_records: asReferred.map((r) => ({
        referrer: {
          name: r.referrer?.name,
          email: r.referrer?.email,
          balance: Number(r.referrer?.balance ?? 0),
        },
        deposit_bonus_awarded: r.depositBonusAwarded,
        deposit_bonus_amount: Number(r.depositBonusAmount ?? 0),
        profit_share_earnings: Number(r.profitShareEarnings ?? 0),
        total_earnings: Number(r.totalEarnings ?? 0),
      })),
    };

    const totalEarnedAsReferrer = asReferrer.reduce((s, r) => s + Number(r.totalEarnings ?? 0), 0);

    return NextResponse.json({
      success: true,
      debug,
      recommendations: [
        !targetUser.referredBy ? "❌ User has no referrer" : "✅ User has referrer code",
        !referrer_info?.error ? "✅ Referrer code matches a user" : "❌ Referrer code doesn't match any user",
        deposits.length > 0 ? "✅ User has deposits" : "⚠️ No deposits yet",
        asReferrer.length > 0
          ? `✅ User referred ${asReferrer.length} people and earned $${totalEarnedAsReferrer}`
          : "⚠️ User hasn't referred anyone with deposits yet",
      ],
    });
  } catch (error: any) {
    console.error("Debug endpoint error:", error);
    return NextResponse.json(
      { message: "Error during debug", error: error.message },
      { status: 500 }
    );
  }
}
