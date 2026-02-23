import mongoose from "mongoose";

const PaymentMethodSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      enum: ["USDT", "BTC", "Paypal", "UnionPay", "Pioneer", "AliPay", "WeChat Pay", "Yeepay"],
      required: true,
      unique: true,
    },
    gateway: {
      type: String,
      default: "",
      description: "Payment gateway name/provider",
    },
    accountNumber: {
      type: String,
      default: "",
      description: "Account number or wallet address",
    },
    status: {
      type: String,
      enum: ["active", "inactive", "maintenance"],
      default: "active",
    },
    remarks: {
      type: String,
      default: "",
      description: "Additional remarks/notes about the payment method",
    },
    isEnabled: {
      type: Boolean,
      default: true,
      description: "Whether this payment method is enabled for deposits",
    },
    minAmount: {
      type: Number,
      default: 0,
      description: "Minimum deposit amount for this method",
    },
    maxAmount: {
      type: Number,
      default: 999999,
      description: "Maximum deposit amount for this method",
    },
  },
  { timestamps: true }
);

export default mongoose.models.PaymentMethod ||
  mongoose.model("PaymentMethod", PaymentMethodSchema);
