import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyAdmin } from "@/lib/authAdmin";

export async function GET(req: Request) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const withdrawals = await prisma.withdraw.findMany({
      include: { user: { select: { name: true, email: true, country: true, mobileNumber: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      withdrawals.map((w) => ({ ...w, amount: Number(w.amount) }))
    );
  } catch (error) {
    console.error("Error fetching withdrawals:", error);
    return NextResponse.json({ message: "Error fetching withdrawals" }, { status: 500 });
  }
}
