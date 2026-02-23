import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyAdmin } from "@/lib/authAdmin";
import { Decimal } from "@prisma/client/runtime/library";

const DEFAULT_PAYMENT_METHODS = [
  { name: "USDT", gateway: "Tron Network (TRC20)", accountNumber: "YOUR_USDT_WALLET_ADDRESS_HERE", status: "active", remarks: "Deposit USDT via Tron network. Processing time: ~5-15 minutes", isEnabled: true, minAmount: 10, maxAmount: 100000 },
  { name: "BTC", gateway: "Bitcoin Mainnet", accountNumber: "YOUR_BTC_WALLET_ADDRESS_HERE", status: "active", remarks: "Deposit BTC directly. Processing time: ~30-60 minutes", isEnabled: true, minAmount: 0.0005, maxAmount: 100 },
  { name: "Paypal", gateway: "PayPal", accountNumber: "paypal@yourcompany.com", status: "active", remarks: "PayPal transfers. Verify your PayPal account before sending", isEnabled: true, minAmount: 10, maxAmount: 50000 },
  { name: "UnionPay", gateway: "UnionPay International", accountNumber: "YOUR_UNIONPAY_ACCOUNT_HERE", status: "inactive", remarks: "Will be activated soon", isEnabled: false, minAmount: 100, maxAmount: 50000 },
  { name: "Pioneer", gateway: "Pioneer Payment Solutions", accountNumber: "YOUR_PIONEER_ACCOUNT_HERE", status: "inactive", remarks: "Will be activated soon", isEnabled: false, minAmount: 10, maxAmount: 50000 },
  { name: "AliPay", gateway: "Alibaba AliPay", accountNumber: "alipay@yourcompany.com", status: "maintenance", remarks: "Currently under maintenance. Will be available shortly", isEnabled: false, minAmount: 100, maxAmount: 50000 },
  { name: "WeChat Pay", gateway: "Tencent WeChat Pay", accountNumber: "YOUR_WECHAT_PAY_ACCOUNT_HERE", status: "maintenance", remarks: "Currently under maintenance. Will be available shortly", isEnabled: false, minAmount: 50, maxAmount: 50000 },
  { name: "Yeepay", gateway: "Yeepay International", accountNumber: "YOUR_YEEPAY_ACCOUNT_HERE", status: "inactive", remarks: "Will be activated soon", isEnabled: false, minAmount: 10, maxAmount: 50000 },
];

export async function POST(req: Request) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) return NextResponse.json({ error: "Admin access required" }, { status: 403 });

    let created = 0;
    let skipped = 0;

    for (const method of DEFAULT_PAYMENT_METHODS) {
      const existing = await prisma.paymentMethod.findUnique({ where: { name: method.name } });
      if (!existing) {
        await prisma.paymentMethod.create({
          data: {
            name: method.name,
            gateway: method.gateway,
            accountNumber: method.accountNumber,
            status: method.status,
            remarks: method.remarks,
            isEnabled: method.isEnabled,
            minAmount: new Decimal(method.minAmount),
            maxAmount: new Decimal(method.maxAmount),
          },
        });
        created++;
      } else {
        skipped++;
      }
    }

    return NextResponse.json(
      { success: true, message: `Payment methods initialized. Created: ${created}, Skipped: ${skipped}`, created, skipped },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Failed to initialize payment methods:", error);
    return NextResponse.json({ success: false, message: "Failed to initialize payment methods" }, { status: 500 });
  }
}
