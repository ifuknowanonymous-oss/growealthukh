import mongoose from "mongoose";

const DepositConfigSchema = new mongoose.Schema(
  {
    trc20Address: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.DepositConfig || mongoose.model("DepositConfig", DepositConfigSchema);
