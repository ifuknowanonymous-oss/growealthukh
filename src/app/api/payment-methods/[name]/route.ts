import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyAdmin } from "@/lib/authAdmin";
import { Decimal } from "@prisma/client/runtime/library";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  try {
    const { name } = await params;
    const paymentMethod = await prisma.paymentMethod.findUnique({ where: { name } });

    if (!paymentMethod) {
      return NextResponse.json({ error: "Payment method not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      paymentMethod: {
        ...paymentMethod,
        minAmount: Number(paymentMethod.minAmount),
        maxAmount: Number(paymentMethod.maxAmount),
      },
    });
  } catch (error: any) {
    console.error("Failed to fetch payment method:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch payment method" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const { name } = await params;
    const body = await req.json();
    const { gateway, accountNumber, status, remarks, isEnabled, minAmount, maxAmount } = body;

    const updates: Record<string, unknown> = {};
    if (gateway !== undefined) updates.gateway = gateway;
    if (accountNumber !== undefined) updates.accountNumber = accountNumber;
    if (status !== undefined) updates.status = status;
    if (remarks !== undefined) updates.remarks = remarks;
    if (isEnabled !== undefined) updates.isEnabled = isEnabled;
    if (minAmount !== undefined) updates.minAmount = new Decimal(minAmount);
    if (maxAmount !== undefined) updates.maxAmount = new Decimal(maxAmount);

    const paymentMethod = await prisma.paymentMethod.update({
      where: { name },
      data: updates,
    });

    return NextResponse.json({
      success: true,
      paymentMethod: {
        ...paymentMethod,
        minAmount: Number(paymentMethod.minAmount),
        maxAmount: Number(paymentMethod.maxAmount),
      },
    });
  } catch (error: any) {
    console.error("Failed to update payment method:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update payment method" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const { name } = await params;
    await prisma.paymentMethod.delete({ where: { name } });
    return NextResponse.json({ success: true, message: "Payment method deleted" });
  } catch (error: any) {
    console.error("Failed to delete payment method:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete payment method" },
      { status: 500 }
    );
  }
}
