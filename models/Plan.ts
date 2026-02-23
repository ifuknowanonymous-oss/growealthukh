import mongoose from "mongoose";

const PlanSchema = new mongoose.Schema(
  {
    name: String,
    description: String,
    stock: String,
    minInvestment: Number,
    maxInvestment: Number,
    profitPercentage: Number,
    durationDays: Number,
    isActive: { type: Boolean, default: true },
    createdBy: mongoose.Schema.Types.ObjectId,
  },
  { timestamps: true }
);

export default mongoose.models.Plan || mongoose.model("Plan", PlanSchema);
