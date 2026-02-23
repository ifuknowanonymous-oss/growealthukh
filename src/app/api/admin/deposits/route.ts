import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyAdmin } from "@/lib/authAdmin";

export async function GET(req: Request) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const deposits = await prisma.deposit.findMany({
      include: { user: { select: { name: true, email: true, country: true, mobileNumber: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      deposits.map((d) => ({
        ...d,
        userId: d.userId,
        user: d.user,
        amount: Number(d.amount),
      }))
    );
  } catch (error) {
    console.error("Error fetching deposits:", error);
    return NextResponse.json({ message: "Error fetching deposits" }, { status: 500 });
  }
}
