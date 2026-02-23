import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.split(" ")[1];
    const decoded: { userId: string } = jwt.verify(token, process.env.JWT_SECRET!) as any;

    const withdrawals = await prisma.withdraw.findMany({
      where: { userId: decoded.userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      withdrawals.map((w) => ({ ...w, amount: Number(w.amount) }))
    );
  } catch (error) {
    console.error("Error fetching withdrawals:", error);
    return NextResponse.json(
      { message: "Error fetching withdrawals" },
      { status: 500 }
    );
  }
}
