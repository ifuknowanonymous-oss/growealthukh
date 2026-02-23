import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyAdmin } from "@/lib/authAdmin";

export async function GET(req: Request) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        country: true,
        mobileNumber: true,
        balance: true,
        referralCode: true,
        referredBy: true,
        isAdmin: true,
        isBlocked: true,
        totalInvestments: true,
        totalProfit: true,
        availableProfit: true,
        activePlans: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    const activeInvestments = await prisma.investment.groupBy({
      by: ["userId"],
      where: { isActive: true },
      _sum: { amount: true },
    });
    const invByUser = Object.fromEntries(
      activeInvestments.map((r) => [r.userId, Number(r._sum.amount ?? 0)])
    );

    const list = users.map((u) => ({
      ...u,
      balance: Number(u.balance),
      totalProfit: Number(u.totalProfit),
      availableProfit: Number(u.availableProfit),
      totalInvestments: invByUser[u.id] ?? u.totalInvestments ?? 0,
    }));

    return NextResponse.json(list);
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json({ message: "Error fetching users" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { userId, action } = await req.json();
    if (!userId || !action) {
      return NextResponse.json({ message: "Missing userId or action" }, { status: 400 });
    }

    const update: { isBlocked?: boolean; isAdmin?: boolean } = {};
    switch (action) {
      case "block": update.isBlocked = true; break;
      case "unblock": update.isBlocked = false; break;
      case "makeAdmin": update.isAdmin = true; break;
      case "removeAdmin": update.isAdmin = false; break;
      default:
        return NextResponse.json({ message: "Invalid action" }, { status: 400 });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: update,
    });

    return NextResponse.json({
      message: `User ${action} successful`,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        isBlocked: user.isBlocked,
      },
    });
  } catch (error: any) {
    console.error("Error updating user:", error);
    return NextResponse.json({ message: error.message ?? "Error" }, { status: 500 });
  }
}
