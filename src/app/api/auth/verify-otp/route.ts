import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = body?.email ? String(body.email).trim().toLowerCase() : "";
    const otp = body?.otp ? String(body.otp).trim() : "";

    if (!email || !otp) {
      return NextResponse.json(
        { message: "Email and OTP are required" },
        { status: 400 }
      );
    }

    const record = await prisma.otpVerification.findFirst({
      where: {
        email,
        otp,
        expiresAt: { gt: new Date() },
      },
    });

    if (!record) {
      return NextResponse.json(
        { message: "Invalid or expired verification code. Please request a new one." },
        { status: 400 }
      );
    }

    await prisma.otpVerification.delete({ where: { id: record.id } });

    return NextResponse.json({
      verified: true,
      message: "Email verified successfully",
    });
  } catch (error: any) {
    console.error("Verify OTP error:", error);
    const isConnectionError =
      error?.message?.includes("ECONNREFUSED") ||
      error?.message?.includes("ETIMEOUT") ||
      error?.code === "ECONNREFUSED" ||
      error?.code === "ETIMEDOUT";
    return NextResponse.json(
      {
        message: isConnectionError
          ? "Service temporarily unavailable. Please try again in a moment."
          : "Verification failed",
      },
      { status: isConnectionError ? 503 : 500 }
    );
  }
}
