import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    console.log("\n✅ [REGISTER] Register API hit");

    const body = await req.json();
    console.log("[REGISTER] Body received:", { name: body.name, email: body.email, referralCode: body.referralCode, country: body.country });

    const { name, email, password, country, mobileNumber } = body || {};
    const referralCode = body.referralCode ? String(body.referralCode).trim().toLowerCase() : null;
    const otp = body.otp ? String(body.otp).trim() : "";

    const normEmail = String(email).trim().toLowerCase();

    if (!otp || String(otp).length !== 6) {
      return NextResponse.json(
        { message: "Please verify your email first. Click 'Get OTP', enter the 6-digit code from your email, then sign up." },
        { status: 400 }
      );
    }

    if (!name || !email || !password || !country || !mobileNumber) {
      return NextResponse.json(
        { message: "All fields are required (name, email, password, country, mobile)." },
        { status: 400 }
      );
    }

    const otpRecord = await prisma.otpVerification.findFirst({
      where: { email: normEmail, otp, expiresAt: { gt: new Date() } },
    });
    if (!otpRecord) {
      return NextResponse.json(
        { message: "Invalid or expired verification code. Please request a new code." },
        { status: 400 }
      );
    }
    await prisma.otpVerification.delete({ where: { id: otpRecord.id } });

    const existingUser = await prisma.user.findUnique({ where: { email: normEmail } });
    if (existingUser) {
      console.log(`[REGISTER] ❌ User already exists: ${normEmail}`);
      return NextResponse.json(
        { message: "User already exists" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const generatedRefCode = Math.random().toString(36).substring(2, 8);
    console.log(`[REGISTER] 📝 Generated referral code: ${generatedRefCode}`);
    console.log(`[REGISTER] 🔗 Attempting to set referredBy: ${referralCode || "none"}`);

    const newUser = await prisma.user.create({
      data: {
        name,
        email: normEmail,
        password: hashedPassword,
        country,
        mobileNumber,
        referralCode: generatedRefCode,
      },
    });

    console.log(`[REGISTER] ✅ User created: ${newUser.email}`);

    if (referralCode) {
      try {
        const referrer = await prisma.user.findFirst({
          where: { referralCode: { equals: referralCode, mode: "insensitive" } },
        });
        if (referrer && referrer.id !== newUser.id) {
          await prisma.user.update({
            where: { id: newUser.id },
            data: { referredBy: referrer.referralCode },
          });
          await prisma.referral.create({
            data: {
              referrerId: referrer.id,
              referredUserId: newUser.id,
            },
          });
          console.log(`[REGISTER] 🔗 Created Referral record: ${referrer.email} referred ${newUser.email}`);
        } else {
          console.log(`[REGISTER] ⚠️ Referral code not found or self-referral: ${referralCode}`);
        }
      } catch (err) {
        console.error(`[REGISTER] ⚠️ Error creating referral record:`, err);
      }
    }

    const token = jwt.sign(
      { userId: newUser.id },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" }
    );

    const response = NextResponse.json({ token });

    response.cookies.set({
      name: "token",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
    });

    console.log(`[REGISTER] ✅ Registration successful for ${newUser.email}`);
    return response;
  } catch (error: any) {
    console.error("[REGISTER] ❌ Registration failed:", error);
    const isConnectionError =
      error?.message?.includes("ECONNREFUSED") ||
      error?.message?.includes("ETIMEOUT") ||
      error?.code === "ECONNREFUSED" ||
      error?.code === "ETIMEDOUT";
    const errorMessage = isConnectionError
      ? "Service temporarily unavailable. Please try again in a moment."
      : "Registration failed. Please try again.";
    return NextResponse.json(
      { message: errorMessage },
      { status: isConnectionError ? 503 : 500 }
    );
  }
}
