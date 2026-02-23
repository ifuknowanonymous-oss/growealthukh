import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
  if (!process.env.JWT_SECRET) {
    return NextResponse.json(
      { message: "Server configuration error. Please try again later." },
      { status: 503 }
    );
  }
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json({ message: "No token" }, { status: 401 });
    }

    const token = authHeader.split(" ")[1];
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        name: true,
        email: true,
        balance: true,
        referralCode: true,
        referredBy: true,
        country: true,
        mobileNumber: true,
        isAdmin: true,
        isBlocked: true,
        totalInvestments: true,
        totalProfit: true,
        availableProfit: true,
        activePlans: true,
        createdAt: true,
      },
    });

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      ...user,
      balance: Number(user.balance),
      totalProfit: Number(user.totalProfit),
      availableProfit: Number(user.availableProfit),
    });
  } catch (error) {
    return NextResponse.json(
      { message: "Unauthorized or session expired. Please sign in again." },
      { status: 401 }
    );
  }
}
