import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyAdmin } from "@/lib/authAdmin";

export async function POST(req: Request) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { withdrawalId, status } = await req.json();

    if (!withdrawalId || !status) {
      return NextResponse.json(
        { message: "Withdrawal ID and status are required" },
        { status: 400 }
      );
    }

    if (!["approved", "rejected"].includes(status)) {
      return NextResponse.json({ message: "Invalid status" }, { status: 400 });
    }

    const withdrawal = await prisma.withdraw.findUnique({ where: { id: withdrawalId } });
    if (!withdrawal) {
      return NextResponse.json({ message: "Withdrawal not found" }, { status: 404 });
    }

    if (status === "approved" && withdrawal.status === "pending") {
      const amt = Number(withdrawal.amount);
      await prisma.user.update({
        where: { id: withdrawal.userId },
        data: { balance: { decrement: amt } },
      });
    }

    const updated = await prisma.withdraw.update({
      where: { id: withdrawalId },
      data: { status },
    });

    return NextResponse.json({ ...updated, amount: Number(updated.amount) });
  } catch (error) {
    console.error("Error processing withdrawal:", error);
    return NextResponse.json(
      { message: "Error processing withdrawal" },
      { status: 500 }
    );
  }
}
