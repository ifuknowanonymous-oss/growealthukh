import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyAdmin } from "@/lib/authAdmin";
import { Decimal } from "@prisma/client/runtime/library";

export async function GET(req: Request) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) {
      return NextResponse.json({ message: "Unauthorized: Admin access required" }, { status: 403 });
    }

    const referrals = await prisma.referral.findMany({
      include: {
        referrer: { select: { name: true, email: true, referralCode: true, balance: true } },
        referredUser: { select: { name: true, email: true, referralCode: true, balance: true, referredBy: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const enrichedReferrals = referrals.map((r) => {
      const depositBonus = Number(r.depositBonusAmount ?? 0);
      const profitShare = Number(r.profitShareEarnings ?? 0);
      const totalEarnings = depositBonus + profitShare;
      return {
        id: r.id,
        referrer_name: r.referrer?.name ?? "Unknown",
        referrer_email: r.referrer?.email ?? "Unknown",
        referrer_code: r.referrer?.referralCode ?? "Unknown",
        referrer_balance: Number(r.referrer?.balance ?? 0),
        referred_user_name: r.referredUser?.name ?? "Unknown",
        referred_user_email: r.referredUser?.email ?? "Unknown",
        referred_user_code: r.referredUser?.referralCode ?? "Unknown",
        referred_user_balance: Number(r.referredUser?.balance ?? 0),
        referred_by_code: r.referredUser?.referredBy ?? "None",
        deposit_bonus_awarded: r.depositBonusAwarded,
        deposit_bonus_amount: depositBonus,
        referred_deposit_amount: Number(r.referredDepositAmount ?? 0),
        profit_share_earnings: profitShare,
        total_earnings: totalEarnings,
        created_at: r.createdAt,
      };
    });

    return NextResponse.json({
      success: true,
      total_referral_relationships: referrals.length,
      referrals: enrichedReferrals,
    });
  } catch (error: any) {
    console.error("Error fetching referrals:", error);
    return NextResponse.json(
      { message: "Failed to fetch referrals", error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) {
      return NextResponse.json({ message: "Unauthorized: Admin access required" }, { status: 403 });
    }

    const { referralId, action, bonusAmount } = await req.json();

    if (!referralId || !["approve", "reject", "award-bonus"].includes(action)) {
      return NextResponse.json({ message: "Invalid referralId or action" }, { status: 400 });
    }

    const referral = await prisma.referral.findUnique({
      where: { id: referralId },
      include: { referrer: true, referredUser: true },
    });

    if (!referral) {
      return NextResponse.json({ message: "Referral not found" }, { status: 404 });
    }

    let message = "";
    const oldBonus = Number(referral.depositBonusAmount ?? 0);
    const oldShare = Number(referral.profitShareEarnings ?? 0);

    if (action === "approve") {
      const referredDeposit = Number(referral.referredDepositAmount ?? 0);
      const newBonus = referredDeposit * 0.1;
      await prisma.referral.update({
        where: { id: referralId },
        data: {
          depositBonusAwarded: true,
          depositBonusAmount: new Decimal(newBonus),
          totalEarnings: new Decimal(newBonus + oldShare),
        },
      });
      await prisma.user.update({
        where: { id: referral.referrerId },
        data: { balance: { increment: newBonus - oldBonus } },
      });
      message = "Referral approved";
    } else if (action === "reject") {
      await prisma.referral.update({
        where: { id: referralId },
        data: {
          depositBonusAwarded: false,
          depositBonusAmount: new Decimal(0),
          totalEarnings: new Decimal(oldShare),
        },
      });
      message = "Referral rejected";
    } else if (action === "award-bonus") {
      if (typeof bonusAmount !== "number" || bonusAmount < 0) {
        return NextResponse.json({ message: "Invalid bonus amount" }, { status: 400 });
      }
      await prisma.referral.update({
        where: { id: referralId },
        data: {
          depositBonusAmount: new Decimal(bonusAmount),
          depositBonusAwarded: true,
          totalEarnings: new Decimal(bonusAmount + oldShare),
        },
      });
      if (bonusAmount > oldBonus) {
        await prisma.user.update({
          where: { id: referral.referrerId },
          data: { balance: { increment: bonusAmount - oldBonus } },
        });
      }
      message = `Bonus awarded: $${bonusAmount}`;
    }

    const updated = await prisma.referral.findUnique({
      where: { id: referralId },
      include: { referrer: { select: { name: true } }, referredUser: { select: { name: true } } },
    });

    return NextResponse.json({
      success: true,
      message,
      referral: {
        referrer_name: updated?.referrer?.name,
        referred_user_name: updated?.referredUser?.name,
        deposit_bonus_awarded: updated?.depositBonusAwarded,
        deposit_bonus_amount: Number(updated?.depositBonusAmount ?? 0),
        total_earnings: Number(updated?.totalEarnings ?? 0),
      },
    });
  } catch (error: any) {
    console.error("Error managing referral:", error);
    return NextResponse.json(
      { message: "Failed to manage referral", error: error.message },
      { status: 500 }
    );
  }
}
