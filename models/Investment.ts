import mongoose from "mongoose";

const InvestmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    planName: String,
    amount: Number,
    dailyProfit: Number,
    duration: Number,
    // Frequency determines how often profit is distributed for this plan.
    // - "daily": `duration` is interpreted in days and profit is distributed every 24 hours
    // - "weekly": `duration` is interpreted in weeks and profit is distributed every 168 hours
    frequency: {
      type: String,
      enum: ["daily", "weekly"],
      default: "daily",
    },
    // Optional weekly profit amount (if plan is weekly). If not provided, weekly profit
    // will be computed as `dailyProfit * 7`.
    weeklyProfit: Number,
    // Internal timers and tracking
    startDate: { type: Date, default: Date.now },
    lastProfitDate: Date,
    profitEarned: { type: Number, default: 0 },
    daysCompleted: { type: Number, default: 0 },
    weeksCompleted: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    endDate: Date,
    status: {
      type: String,
      default: "active",
    },
  },
  { timestamps: true }
);

export default mongoose.models.Investment ||
  mongoose.model("Investment", InvestmentSchema);

