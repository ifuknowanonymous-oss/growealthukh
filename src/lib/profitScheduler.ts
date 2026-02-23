import cron from "node-cron";
import { prisma } from "@/lib/db";
import { Decimal } from "@prisma/client/runtime/library";

let isScheduled = false;

/**
 * Calculate and distribute daily profits to all active investments.
 * Also distributes 2.5% of profits to referrers.
 */
async function distributeDailyProfits() {
  try {
    console.log("🔄 Starting daily profit distribution...");

    const activeInvestments = await prisma.investment.findMany({
      where: { status: "active", isActive: true },
      include: { user: { select: { id: true, email: true, balance: true, totalProfit: true, availableProfit: true, referredBy: true } } },
    });

    let totalUpdated = 0;
    let totalProfitDistributed = 0;

    for (const investment of activeInvestments) {
      const now = new Date();
      const lastProfitDate = investment.lastProfitDate ?? investment.startDate;
      const freq = investment.frequency ?? "daily";
      const requiredHours = freq === "weekly" ? 24 * 7 : 24;
      const hoursDiff = (now.getTime() - lastProfitDate.getTime()) / (1000 * 60 * 60);

      if (hoursDiff >= requiredHours) {
        const profitToAdd =
          freq === "weekly"
            ? Number(investment.weeklyProfit ?? 0) || Number(investment.dailyProfit ?? 0) * 7
            : Number(investment.dailyProfit ?? 0);

        const newDaysCompleted = freq === "weekly" ? investment.daysCompleted : investment.daysCompleted + 1;
        const newWeeksCompleted = freq === "weekly" ? investment.weeksCompleted + 1 : investment.weeksCompleted;
        const newProfitEarned = Number(investment.profitEarned ?? 0) + profitToAdd;
        const duration = investment.duration ?? (freq === "weekly" ? 8 : 30);
        const completed =
          (freq === "weekly" && newWeeksCompleted >= duration) ||
          (freq !== "weekly" && newDaysCompleted >= duration);

        await prisma.investment.update({
          where: { id: investment.id },
          data: {
            daysCompleted: newDaysCompleted,
            weeksCompleted: newWeeksCompleted,
            profitEarned: new Decimal(newProfitEarned),
            lastProfitDate: now,
            ...(completed ? { status: "completed", isActive: false, endDate: now } : {}),
          },
        });

        const user = investment.user;
        if (user) {
          await prisma.user.update({
            where: { id: user.id },
            data: {
              balance: { increment: profitToAdd },
              totalProfit: { increment: profitToAdd },
              availableProfit: { increment: profitToAdd },
              lastProfitUpdate: now,
            },
          });

          const activePlansCount = await prisma.investment.count({
            where: { userId: user.id, status: "active", isActive: true },
          });
          await prisma.user.update({
            where: { id: user.id },
            data: { activePlans: activePlansCount },
          });

          const referredByCode = user.referredBy ? String(user.referredBy).trim() : null;
          const profitShareAmount = profitToAdd * 0.025;

          if (referredByCode && profitShareAmount > 0) {
            const referrer = await prisma.user.findFirst({
              where: { referralCode: { equals: referredByCode, mode: "insensitive" } },
            });

            if (referrer) {
              let referral = await prisma.referral.findUnique({
                where: {
                  referrerId_referredUserId: { referrerId: referrer.id, referredUserId: user.id },
                },
              });

              if (!referral) {
                referral = await prisma.referral.create({
                  data: {
                    referrerId: referrer.id,
                    referredUserId: user.id,
                    profitShareEarnings: new Decimal(profitShareAmount),
                    totalEarnings: new Decimal(profitShareAmount),
                  },
                });
              } else {
                const oldShare = Number(referral.profitShareEarnings ?? 0);
                const oldBonus = Number(referral.depositBonusAmount ?? 0);
                await prisma.referral.update({
                  where: { id: referral.id },
                  data: {
                    profitShareEarnings: new Decimal(oldShare + profitShareAmount),
                    totalEarnings: new Decimal(oldShare + profitShareAmount + oldBonus),
                  },
                });
              }

              await prisma.user.update({
                where: { id: referrer.id },
                data: { balance: { increment: profitShareAmount } },
              });

              console.log(
                `✅ Profit Share: ${referrer.email} earned $${profitShareAmount.toFixed(2)} (2.5% of $${profitToAdd} profit from ${user.email})`
              );
            }
          }

          totalUpdated++;
          totalProfitDistributed += profitToAdd;
        }
      }
    }

    console.log(`✅ Daily profit distribution completed: ${totalUpdated} investments updated, $${totalProfitDistributed} distributed`);
    return {
      success: true,
      message: `Distributed $${totalProfitDistributed} to ${totalUpdated} investments`,
      investmentsUpdated: totalUpdated,
      totalProfit: totalProfitDistributed,
      timestamp: new Date(),
    };
  } catch (error) {
    console.error("❌ Error in daily profit distribution:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
      timestamp: new Date(),
    };
  }
}

export function initializeProfitScheduler() {
  if (isScheduled) {
    console.log("⚠️ Profit scheduler already initialized");
    return;
  }

  try {
    const task = cron.schedule("0 0 * * *", async () => {
      console.log("📅 Cron job triggered: Starting daily profit calculation");
      await distributeDailyProfits();
    });

    isScheduled = true;
    console.log("✅ Profit scheduler initialized - will run daily at 00:00 UTC");
    return task;
  } catch (error) {
    console.error("❌ Failed to initialize profit scheduler:", error);
  }
}

export function stopProfitScheduler() {
  isScheduled = false;
  console.log("⏹️ Profit scheduler stopped");
}

export async function triggerProfitDistribution() {
  return await distributeDailyProfits();
}

export { distributeDailyProfits };
