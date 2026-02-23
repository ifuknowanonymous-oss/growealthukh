import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyAdmin } from "@/lib/authAdmin";

export async function POST(req: Request) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { depositId, status, adminNotes, transactionHash } = await req.json();

    if (!depositId || !status) {
      return NextResponse.json(
        { message: "Deposit ID and status are required" },
        { status: 400 }
      );
    }

    if (!["approved", "rejected", "completed"].includes(status)) {
      return NextResponse.json({ message: "Invalid status" }, { status: 400 });
    }

    const deposit = await prisma.deposit.findUnique({ where: { id: depositId } });
    if (!deposit) {
      return NextResponse.json({ message: "Deposit not found" }, { status: 404 });
    }

    const amount = Number(deposit.amount);
    await prisma.deposit.update({
      where: { id: depositId },
      data: {
        status,
        adminNotes: adminNotes ?? undefined,
        transactionHash: status === "approved" ? (transactionHash ?? undefined) : undefined,
      },
    });

    if (status === "approved") {
      await prisma.user.update({
        where: { id: deposit.userId },
        data: { balance: { increment: amount } },
      });
    }

    const updated = await prisma.deposit.findUnique({ where: { id: depositId } });
    return NextResponse.json({ ...updated!, amount: Number(updated!.amount) });
  } catch (error) {
    console.error("Error processing deposit:", error);
    return NextResponse.json(
      { message: "Error processing deposit" },
      { status: 500 }
    );
  }
}
