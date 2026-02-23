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
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.split(" ")[1];
    const decoded: { userId: string } = jwt.verify(token, process.env.JWT_SECRET) as any;

    const deposits = await prisma.deposit.findMany({
      where: { userId: decoded.userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      deposits.map((d) => ({ ...d, amount: Number(d.amount) }))
    );
  } catch (error: unknown) {
    console.error("Error fetching deposits:", error);
    const msg = error instanceof Error ? error.message : String(error);
    const isConfig = /JWT_SECRET|DATABASE|ECONNREFUSED|ETIMEDOUT/i.test(msg);
    return NextResponse.json(
      { message: isConfig ? "Service temporarily unavailable." : "Error fetching deposits. Please try again." },
      { status: isConfig ? 503 : 500 }
    );
  }
}
