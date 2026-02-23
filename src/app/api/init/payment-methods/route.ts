import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { Decimal } from "@prisma/client/runtime/library";

const DEFAULT_PAYMENT_METHODS = [
  { name: "USDT", gateway: "Tron Network (TRC20)", accountNumber: "YOUR_USDT_WALLET_ADDRESS_HERE", status: "active", remarks: "Deposit USDT via Tron network. Processing time: ~5-15 minutes. Do not send from exchange directly.", isEnabled: true, minAmount: 10, maxAmount: 100000 },
  { name: "BTC", gateway: "Bitcoin Mainnet", accountNumber: "YOUR_BTC_WALLET_ADDRESS_HERE", status: "active", remarks: "Deposit BTC directly to this address. Processing time: ~30-60 minutes. Wait for at least 3 confirmations.", isEnabled: true, minAmount: 0.0005, maxAmount: 100 },
  { name: "Paypal", gateway: "PayPal", accountNumber: "YOUR_PAYPAL_EMAIL_HERE", status: "active", remarks: "Send funds via PayPal. Verify your account is in good standing before sending.", isEnabled: true, minAmount: 10, maxAmount: 50000 },
  { name: "UnionPay", gateway: "UnionPay International", accountNumber: "YOUR_UNIONPAY_ACCOUNT_HERE", status: "inactive", remarks: "Coming soon. Please try another payment method.", isEnabled: false, minAmount: 100, maxAmount: 50000 },
  { name: "Pioneer", gateway: "Pioneer Payment Solutions", accountNumber: "YOUR_PIONEER_ACCOUNT_HERE", status: "inactive", remarks: "Coming soon. Please try another payment method.", isEnabled: false, minAmount: 10, maxAmount: 50000 },
  { name: "AliPay", gateway: "Alibaba AliPay", accountNumber: "YOUR_ALIPAY_ACCOUNT_HERE", status: "maintenance", remarks: "Currently under maintenance. Please try again later or use another payment method.", isEnabled: false, minAmount: 100, maxAmount: 50000 },
  { name: "WeChat Pay", gateway: "Tencent WeChat Pay", accountNumber: "YOUR_WECHAT_PAY_ACCOUNT_HERE", status: "maintenance", remarks: "Currently under maintenance. Please try again later or use another payment method.", isEnabled: false, minAmount: 50, maxAmount: 50000 },
  { name: "Yeepay", gateway: "Yeepay International", accountNumber: "YOUR_YEEPAY_ACCOUNT_HERE", status: "inactive", remarks: "Coming soon. Please try another payment method.", isEnabled: false, minAmount: 10, maxAmount: 50000 },
];

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      {
        success: false,
        message:
          "DATABASE_URL is not set on the server. Add it in Hostinger. Then run locally: npx prisma db push (same URL in .env). No redeploy needed.",
        code: "MIGRATIONS_NEEDED",
      },
      { status: 503 }
    );
  }
  try {
    const existingCount = await prisma.paymentMethod.count();
    if (existingCount > 0) {
      return NextResponse.json(
        { success: true, message: `Payment methods already initialized (${existingCount} methods found)`, alreadyInitialized: true, count: existingCount },
        { status: 200 }
      );
    }

    let created = 0;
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
      }
    }

    return NextResponse.json(
      { success: true, message: `Payment methods initialized successfully! Created ${created} methods.`, created },
      { status: 201 }
    );
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("Failed to initialize payment methods:", error);
    const isMissingTable =
      /does not exist|relation.*does not exist|P2021|Unknown table|table.*not exist/i.test(msg);
    const isEnvOrConnection =
      /Environment variable not found|DATABASE_URL|ECONNREFUSED|ETIMEDOUT|connect/i.test(msg);
    if (isMissingTable || isEnvOrConnection) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Database table missing or unreachable. Copy DATABASE_URL from Hostinger into .env, run: npx prisma db push. No redeploy needed.",
          code: "MIGRATIONS_NEEDED",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { success: false, message: "Failed to initialize payment methods", error: msg },
      { status: 503 }
    );
  }
}
