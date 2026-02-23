import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const token = body?.token ? String(body.token).trim() : "";
    const newPassword = body?.newPassword ? String(body.newPassword) : "";

    if (!token || !newPassword) {
      return NextResponse.json(
        { message: "Token and new password are required" },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { message: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    const record = await prisma.passwordResetToken.findFirst({
      where: {
        token,
        expiresAt: { gt: new Date() },
      },
    });

    if (!record) {
      return NextResponse.json(
        { message: "Invalid or expired reset link. Please request a new one." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { email: record.email } });
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });
    await prisma.passwordResetToken.delete({ where: { id: record.id } });

    return NextResponse.json({ message: "Password updated. You can sign in now." });
  } catch (error: any) {
    console.error("Reset password error:", error);
    const isConnectionError =
      error?.message?.includes("ECONNREFUSED") ||
      error?.message?.includes("ETIMEOUT") ||
      error?.code === "ECONNREFUSED" ||
      error?.code === "ETIMEDOUT";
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
