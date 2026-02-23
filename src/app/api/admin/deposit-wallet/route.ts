import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyAdmin } from "@/lib/authAdmin";

export async function GET() {
  try {
    const cfg = await prisma.depositConfig.findFirst({});
    return NextResponse.json(cfg ?? {});
  } catch (error: any) {
    console.error("Error fetching deposit wallet:", error);
    return NextResponse.json({ message: "Error fetching deposit wallet" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { trc20Address } = await req.json();
    if (!trc20Address) return NextResponse.json({ message: "Address is required" }, { status: 400 });

    const existing = await prisma.depositConfig.findFirst({});
    const cfg = existing
      ? await prisma.depositConfig.update({
          where: { id: existing.id },
          data: { trc20Address },
        })
      : await prisma.depositConfig.create({
          data: { trc20Address },
        });

    return NextResponse.json(cfg);
  } catch (error: any) {
    console.error("Error updating deposit wallet:", error);
    return NextResponse.json({ message: "Error updating deposit wallet" }, { status: 500 });
  }
}
