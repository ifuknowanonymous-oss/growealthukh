import mongoose from "mongoose";

const ReferralSchema = new mongoose.Schema(
  {
    referrerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    referredUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    // Legacy commission field
    commission: { type: Number, default: 0 },
    // Instant 10% bonus awarded when referred user deposits
    depositBonusAwarded: { type: Boolean, default: false },
    depositBonusAmount: { type: Number, default: 0 },
    referredDepositAmount: { type: Number, default: 0 },
    // 2.5% of referred user's profits
    profitShareEarnings: { type: Number, default: 0 },
    // Track total earnings (deposit bonus + profit share)
    totalEarnings: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.Referral ||
  mongoose.model("Referral", ReferralSchema);

