import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendOtpEmail } from "@/lib/email";

const OTP_EXPIRY_MINUTES = 10;

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = body?.email ? String(body.email).trim().toLowerCase() : "";

    if (!email) {
      return NextResponse.json({ message: "Email is required" }, { status: 400 });
    }

    if (!email.endsWith("@gmail.com")) {
      return NextResponse.json(
        { message: "Please use a Gmail address for signup" },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json(
        { message: "An account with this email already exists. Please sign in." },
        { status: 400 }
      );
    }

    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await prisma.otpVerification.deleteMany({ where: { email } });
    await prisma.otpVerification.create({ data: { email, otp, expiresAt } });

    const result = await sendOtpEmail(email, otp);

    if (!result.success) {
      return NextResponse.json(
        { message: result.error || "Failed to send verification email. Check SMTP settings." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Verification code sent to your email",
      expiresIn: OTP_EXPIRY_MINUTES * 60,
    });
  } catch (error: any) {
    console.error("Send OTP error:", error?.message || error);
    const isConnectionError =
      error?.message?.includes("ECONNREFUSED") ||
      error?.message?.includes("ETIMEOUT") ||
      error?.code === "ECONNREFUSED" ||
      error?.code === "ETIMEDOUT";
    return NextResponse.json(
      {
        message: isConnectionError
          ? "Service temporarily unavailable. Please try again in a moment."
          : "Failed to send verification code. Please try again.",
      },
      { status: isConnectionError ? 503 : 500 }
    );
  }
}
