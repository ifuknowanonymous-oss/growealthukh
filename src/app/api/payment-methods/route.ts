import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyAdmin } from "@/lib/authAdmin";
import { Decimal } from "@prisma/client/runtime/library";

function json503(message: string, code: string = "MIGRATIONS_NEEDED") {
  return NextResponse.json(
    { success: false, message, code, error: code },
    { status: 503 }
  );
}

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return json503(
      "DATABASE_URL is not set on the server. Add it in Hostinger → Environment variables, then run locally: npx prisma db push (with that same URL in .env). No redeploy needed."
    );
  }
  try {
    const paymentMethods = await prisma.paymentMethod.findMany({});
    return NextResponse.json({
      success: true,
      paymentMethods: paymentMethods.map((p) => ({
        id: p.id,
        name: p.name,
        gateway: p.gateway,
        accountNumber: p.accountNumber,
        status: p.status,
        remarks: p.remarks,
        isEnabled: p.isEnabled,
        minAmount: Number(p.minAmount),
        maxAmount: Number(p.maxAmount),
        createdAt: p.createdAt,
      })),
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("Failed to fetch payment methods:", error);
    const isMissingTable =
      /does not exist|relation.*does not exist|P2021|Unknown table|table.*not exist/i.test(msg);
    const isEnvOrConnection =
      /Environment variable not found|DATABASE_URL|ECONNREFUSED|ETIMEDOUT|connect/i.test(msg);
    if (isMissingTable || isEnvOrConnection) {
      return json503(
        "Database table missing or unreachable. Copy DATABASE_URL from Hostinger into your .env, then run: npx prisma db push. No redeploy needed."
      );
    }
    return NextResponse.json(
      { success: false, message: "Failed to fetch payment methods", error: msg },
      { status: 503 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) {
      return NextResponse.json({ success: false, error: "Admin access required" }, { status: 403 });
    }

    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON body" },
        { status: 400 }
      );
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) {
      return NextResponse.json(
        { success: false, error: "Payment method name is required" },
        { status: 400 }
      );
    }

    const existing = await prisma.paymentMethod.findUnique({ where: { name } });
    if (existing) {
      return NextResponse.json(
        { success: false, error: "Payment method already exists" },
        { status: 400 }
      );
    }

    const gateway = typeof body.gateway === "string" ? body.gateway : "";
    const accountNumber = typeof body.accountNumber === "string" ? body.accountNumber : "";
    const status = typeof body.status === "string" ? body.status : "active";
    const remarks = typeof body.remarks === "string" ? body.remarks : "";
    const isEnabled = body.isEnabled !== false;
    const minAmount = Number(body.minAmount) || 0;
    const maxAmount = Number(body.maxAmount) || 999999;

    const paymentMethod = await prisma.paymentMethod.create({
      data: {
        name,
        gateway,
        accountNumber,
        status,
        remarks,
        isEnabled,
        minAmount: new Decimal(minAmount),
        maxAmount: new Decimal(maxAmount),
      },
    });

    return NextResponse.json(
      {
        success: true,
        paymentMethod: {
          id: paymentMethod.id,
          name: paymentMethod.name,
          gateway: paymentMethod.gateway,
          accountNumber: paymentMethod.accountNumber,
          status: paymentMethod.status,
          remarks: paymentMethod.remarks,
          isEnabled: paymentMethod.isEnabled,
          minAmount: Number(paymentMethod.minAmount),
          maxAmount: Number(paymentMethod.maxAmount),
          createdAt: paymentMethod.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("Failed to create payment method:", error);
    const isMissingTable =
      /does not exist|relation.*does not exist|P2021|Unknown table|table.*not exist/i.test(msg);
    const isEnvOrConnection =
      /Environment variable not found|DATABASE_URL|ECONNREFUSED|ETIMEDOUT|connect/i.test(msg);
    if (isMissingTable || isEnvOrConnection) {
      return json503(
        "Database table missing or unreachable. Copy DATABASE_URL from Hostinger into your .env, then run: npx prisma db push. No redeploy needed."
      );
    }
    return NextResponse.json(
      { success: false, message: "Failed to create payment method", error: msg },
      { status: 503 }
    );
  }
}
