import mongoose from "mongoose";

const DepositSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    amount: Number,
    cryptoType: String, // Kept for backward compatibility
    paymentMethod: String, // New field for payment method name
    walletAddress: String,
    status: {
      type: String,
      default: "pending",
      enum: ["pending", "approved", "rejected", "completed"],
    },
    transactionHash: String,
    adminNotes: String,
  },
  { timestamps: true }
);

export default mongoose.models.Deposit ||
  mongoose.model("Deposit", DepositSchema);
