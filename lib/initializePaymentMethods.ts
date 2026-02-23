/**
 * Standalone script to seed payment methods in the database (Neon/PostgreSQL).
 * The app uses Prisma; no MongoDB.
 *
 * Usage: npx ts-node --compiler-options '{"module":"CommonJS"}' lib/initializePaymentMethods.ts
 * Or: call GET /api/init/payment-methods from the app (e.g. from Deposit page "Initialize Payment Methods").
 */

import { PrismaClient } from "@prisma/client";
import { Decimal } from "@prisma/client/runtime/library";

const prisma = new PrismaClient();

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

export async function initializePaymentMethods() {
  try {
    console.log("📦 Initializing payment methods (Neon/Prisma)...");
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
        console.log(`✅ Created: ${method.name}`);
      } else {
        console.log(`⏭️  Exists: ${method.name}`);
      }
    }
    console.log("✨ Payment methods initialization complete.");
    return true;
  } catch (error) {
    console.error("❌ Error initializing payment methods:", error);
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  initializePaymentMethods().then((ok) => process.exit(ok ? 0 : 1));
}
