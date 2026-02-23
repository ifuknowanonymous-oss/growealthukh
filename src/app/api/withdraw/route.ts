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

    const { amount, walletAddress, paymentMethod } = await req.json();
    const amt = Number(amount);

    if (!amount || amt <= 0 || !walletAddress?.trim()) {
      return NextResponse.json(
        { message: "Valid amount and wallet/account address are required" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { balance: true },
    });
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 401 });
    }

    const available = Number(user.balance ?? 0);
    if (amt > available) {
      return NextResponse.json(
        { message: `Insufficient balance. Your available balance is $${available.toFixed(2)}.` },
        { status: 400 }
      );
    }

    const withdrawal = await prisma.withdraw.create({
      data: {
        userId: decoded.userId,
        amount: amt,
        paymentMethod: paymentMethod?.trim() || null,
        walletAddress: walletAddress.trim(),
      },
    });

    return NextResponse.json({
      ...withdrawal,
      amount: Number(withdrawal.amount),
    });
  } catch (error: unknown) {
    console.error("Withdraw request failed:", error);
    const msg = error instanceof Error ? error.message : String(error);
    const isConfig = /JWT_SECRET|DATABASE|ECONNREFUSED|ETIMEDOUT/i.test(msg);
    return NextResponse.json(
      { message: isConfig ? "Service temporarily unavailable. Please try again." : "Withdraw request failed. Please try again." },
      { status: isConfig ? 503 : 500 }
    );
  }
}
