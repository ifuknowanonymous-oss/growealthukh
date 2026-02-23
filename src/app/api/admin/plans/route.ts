import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyAdmin } from "@/lib/authAdmin";
import { Decimal } from "@prisma/client/runtime/library";

export async function GET() {
  try {
    const plans = await prisma.plan.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json(
      plans.map((p) => ({
        ...p,
        minInvestment: p.minInvestment != null ? Number(p.minInvestment) : null,
        maxInvestment: p.maxInvestment != null ? Number(p.maxInvestment) : null,
        profitPercentage: p.profitPercentage != null ? Number(p.profitPercentage) : null,
      }))
    );
  } catch (error: unknown) {
    console.error("Error fetching plans:", error);
    const msg = error instanceof Error ? error.message : String(error);
    const isConfig = /DATABASE|ECONNREFUSED|ETIMEDOUT/i.test(msg);
    return NextResponse.json(
      { message: isConfig ? "Service temporarily unavailable." : "Error fetching plans. Please try again." },
      { status: isConfig ? 503 : 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { name, description, stock, minInvestment, profitPercentage, durationDays, maxInvestment } = body;

    const newPlan = await prisma.plan.create({
      data: {
        name,
        description,
        stock,
        minInvestment: minInvestment != null ? new Decimal(minInvestment) : null,
        maxInvestment: maxInvestment != null ? new Decimal(maxInvestment) : null,
        profitPercentage: profitPercentage != null ? new Decimal(profitPercentage) : null,
        durationDays: durationDays ?? null,
        createdById: admin.id,
      },
    });

    return NextResponse.json({
      ...newPlan,
      minInvestment: newPlan.minInvestment != null ? Number(newPlan.minInvestment) : null,
      maxInvestment: newPlan.maxInvestment != null ? Number(newPlan.maxInvestment) : null,
      profitPercentage: newPlan.profitPercentage != null ? Number(newPlan.profitPercentage) : null,
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: error.message ?? "Error" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { planId, ...rest } = body;
    if (!planId) return NextResponse.json({ message: "planId required" }, { status: 400 });

    const updates: Record<string, unknown> = {};
    if (rest.name !== undefined) updates.name = rest.name;
    if (rest.description !== undefined) updates.description = rest.description;
    if (rest.stock !== undefined) updates.stock = rest.stock;
    if (rest.minInvestment !== undefined) updates.minInvestment = new Decimal(rest.minInvestment);
    if (rest.maxInvestment !== undefined) updates.maxInvestment = new Decimal(rest.maxInvestment);
    if (rest.profitPercentage !== undefined) updates.profitPercentage = new Decimal(rest.profitPercentage);
    if (rest.durationDays !== undefined) updates.durationDays = rest.durationDays;
    if (rest.isActive !== undefined) updates.isActive = rest.isActive;

    const updated = await prisma.plan.update({
      where: { id: planId },
      data: updates,
    });

    return NextResponse.json({
      ...updated,
      minInvestment: updated.minInvestment != null ? Number(updated.minInvestment) : null,
      maxInvestment: updated.maxInvestment != null ? Number(updated.maxInvestment) : null,
      profitPercentage: updated.profitPercentage != null ? Number(updated.profitPercentage) : null,
    });
  } catch (error: any) {
    return NextResponse.json({ message: error.message ?? "Error" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const planId = body.planId ?? new URL(req.url).searchParams.get("planId");
    if (!planId) return NextResponse.json({ message: "planId required" }, { status: 400 });

    await prisma.plan.delete({ where: { id: planId } });
    return NextResponse.json({ message: "Plan deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ message: error.message ?? "Error" }, { status: 500 });
  }
}
