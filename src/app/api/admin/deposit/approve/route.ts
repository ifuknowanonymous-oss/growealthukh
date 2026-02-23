import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyAdmin } from "@/lib/authAdmin";
import { Decimal } from "@prisma/client/runtime/library";

export async function PUT(req: Request) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    let body: { depositId?: string; status?: string };
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ message: "Invalid request body" }, { status: 400 });
    }
    const { depositId, status } = body;
    console.log(`\n🔍 [DEPOSIT APPROVAL] Starting approval for depositId=${depositId}, status=${status}`);

    const validStatus = status === "approved" || status === "rejected";
    if (!depositId || !validStatus) {
      return NextResponse.json(
        { message: "Invalid deposit ID or status" },
        { status: 400 }
      );
    }

    const deposit = await prisma.deposit.findUnique({ where: { id: depositId } });
    if (!deposit) {
      console.log(`❌ [DEPOSIT APPROVAL] Deposit not found with ID=${depositId}`);
      return NextResponse.json({ message: "Deposit not found" }, { status: 404 });
    }

    const amount = Number(deposit.amount);
    console.log(`📦 [DEPOSIT APPROVAL] Found deposit: amount=$${amount}, userId=${deposit.userId}, status=${deposit.status}`);

    if (deposit.status !== "pending") {
      console.log(`⚠️  [DEPOSIT APPROVAL] Deposit already processed with status=${deposit.status}`);
      return NextResponse.json({ message: "Deposit already processed" }, { status: 400 });
    }

    if (status === "approved") {
      const user = await prisma.user.findUnique({ where: { id: deposit.userId } });
      console.log(`👤 [DEPOSIT APPROVAL] Found user: ${user?.email}, referredBy=${user?.referredBy}`);

      if (user) {
        // 1. Add amount to user balance (must succeed for approval)
        await prisma.user.update({
          where: { id: user.id },
          data: { balance: { increment: amount } },
        });
        console.log(`💰 [DEPOSIT APPROVAL] Added $${amount} to ${user.email} balance.`);

        // 2. Referral bonus (optional: don't fail approval if this errors)
        const referredByCode = user.referredBy ? String(user.referredBy).trim() : null;
        if (referredByCode) {
          try {
            const referrer = await prisma.user.findFirst({
              where: { referralCode: { equals: referredByCode, mode: "insensitive" } },
            });
            if (referrer && referrer.id !== user.id) {
              const bonusAmount = amount * 0.1;
              let referral = await prisma.referral.findUnique({
                where: {
                  referrerId_referredUserId: { referrerId: referrer.id, referredUserId: user.id },
                },
              });
              if (!referral) {
                await prisma.referral.create({
                  data: {
                    referrerId: referrer.id,
                    referredUserId: user.id,
                    depositBonusAwarded: true,
                    depositBonusAmount: new Decimal(bonusAmount),
                    referredDepositAmount: new Decimal(amount),
                    totalEarnings: new Decimal(bonusAmount),
                  },
                });
              } else {
                const oldBonus = Number(referral.depositBonusAmount ?? 0);
                const oldShare = Number(referral.profitShareEarnings ?? 0);
                const newBonus = oldBonus + bonusAmount;
                const newReferredDeposit = Number(referral.referredDepositAmount ?? 0) + amount;
                await prisma.referral.update({
                  where: { id: referral.id },
                  data: {
                    depositBonusAwarded: true,
                    depositBonusAmount: new Decimal(newBonus),
                    referredDepositAmount: new Decimal(newReferredDeposit),
                    totalEarnings: new Decimal(newBonus + oldShare),
                  },
                });
              }
              await prisma.user.update({
                where: { id: referrer.id },
                data: { balance: { increment: bonusAmount } },
              });
              console.log(`✅ Referral Bonus: ${referrer.email} earned $${bonusAmount} (10% of $${amount} from ${user.email})`);
            }
          } catch (refErr) {
            console.error("[DEPOSIT APPROVAL] Referral bonus failed (deposit still approved):", refErr);
          }
        }
      }
    }

    const updated = await prisma.deposit.update({
      where: { id: depositId },
      data: { status },
    });

    const message = status === "approved"
      ? "Deposit approved and user balance updated"
      : "Deposit rejected";

    return NextResponse.json({
      deposit: { ...updated, amount: Number(updated.amount) },
      message,
    });
  } catch (error: unknown) {
    console.error("[DEPOSIT APPROVAL] Error:", error);
    return NextResponse.json(
      { message: "Error processing deposit. Please try again." },
      { status: 500 }
    );
  }
}
