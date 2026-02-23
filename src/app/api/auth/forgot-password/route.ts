import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendResetPasswordEmail } from "@/lib/email";
import crypto from "crypto";

const RESET_EXPIRY_MINUTES = 60;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = body?.email ? String(body.email).trim().toLowerCase() : "";

    if (!email) {
      return NextResponse.json({ message: "Email is required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json(
        { message: "If an account exists with this email, you will receive a reset link." },
        { status: 200 }
      );
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + RESET_EXPIRY_MINUTES * 60 * 1000);

    await prisma.passwordResetToken.deleteMany({ where: { email } });
    await prisma.passwordResetToken.create({ data: { email, token, expiresAt } });

    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null) ||
      "http://localhost:3000";
    const resetLink = `${baseUrl}/reset-password?token=${token}`;

    const result = await sendResetPasswordEmail(email, resetLink);

    if (!result.success) {
      return NextResponse.json(
        { message: result.error || "Failed to send reset email. Check SMTP settings." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "If an account exists with this email, you will receive a reset link.",
    });
  } catch (error: any) {
    console.error("Forgot password error:", error);
    const isConnectionError =
      (error as any)?.message?.includes("ECONNREFUSED") ||
      (error as any)?.message?.includes("ETIMEOUT") ||
      (error as any)?.code === "ECONNREFUSED" ||
      (error as any)?.code === "ETIMEDOUT";
    return NextResponse.json(
      {
        message: isConnectionError
          ? "Service temporarily unavailable. Please try again in a moment."
          : "Something went wrong",
      },
      { status: isConnectionError ? 503 : 500 }
    );
  }
}
