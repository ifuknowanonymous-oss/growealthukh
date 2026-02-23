import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  if (!process.env.JWT_SECRET) {
    return NextResponse.json(
      { message: "Server configuration error. Please try again later." },
      { status: 503 }
    );
  }
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.split(" ")[1];
    const decoded: { userId: string } = jwt.verify(token, process.env.JWT_SECRET) as any;
    console.log(`[DEPOSIT CREATE] 📝 User ${decoded.userId} creating deposit`);

    let body: { amount?: number; cryptoType?: string; paymentMethod?: string; walletAddress?: string };
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ message: "Invalid request body" }, { status: 400 });
    }
    const { amount, cryptoType, paymentMethod, walletAddress } = body;
    console.log(`[DEPOSIT CREATE] Amount: $${amount}, PaymentMethod: ${paymentMethod}, Wallet: ${walletAddress}`);

    if (!amount || (!cryptoType && !paymentMethod) || !walletAddress) {
      console.log("[DEPOSIT CREATE] ❌ Missing required fields");
      return NextResponse.json(
        { message: "Amount, payment method/crypto type, and wallet address are required" },
        { status: 400 }
      );
    }

    const deposit = await prisma.deposit.create({
      data: {
        userId: decoded.userId,
        amount: Number(amount),
        cryptoType: cryptoType || paymentMethod,
        paymentMethod: paymentMethod || cryptoType,
        walletAddress,
        status: "pending",
      },
    });

    console.log(`[DEPOSIT CREATE] ✅ Deposit created: ID=${deposit.id}, amount=$${amount}, status=pending`);
    return NextResponse.json({
      ...deposit,
      amount: Number(deposit.amount),
    });
  } catch (error: unknown) {
    console.error("[DEPOSIT CREATE] ❌ Deposit request failed:", error);
    const msg = error instanceof Error ? error.message : String(error);
    const isConfig = /JWT_SECRET|DATABASE|ECONNREFUSED|ETIMEDOUT/i.test(msg);
    return NextResponse.json(
      { message: isConfig ? "Service temporarily unavailable. Please try again." : "Deposit request failed. Please try again." },
      { status: isConfig ? 503 : 500 }
    );
  }
}
