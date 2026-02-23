import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    const emailNormalized = typeof email === "string" ? email.trim().toLowerCase() : email;

    if (!emailNormalized || !password) {
      return NextResponse.json(
        { message: "Email and password are required" },
        { status: 400 }
      );
    }

    let user = await prisma.user.findUnique({ where: { email: emailNormalized } });

    // Bootstrap default admin if none exists and default credentials used
    if (!user && emailNormalized === "admin@growealth.com" && password === "Admin@123") {
      const hashedPassword = await bcrypt.hash(password, 10);
      user = await prisma.user.create({
        data: {
          name: "Admin",
          email: "admin@growealth.com",
          password: hashedPassword,
          country: "USA",
          mobileNumber: "1234567890",
          isAdmin: true,
        },
      });
      console.log("✅ Default admin created successfully");
    }

    if (!user) {
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 401 }
      );
    }

    if (!user.isAdmin) {
      return NextResponse.json(
        { message: "You don't have admin access" },
        { status: 403 }
      );
    }

    console.log("Admin login attempt for:", { id: user.id, email: user.email, isAdmin: user.isAdmin });

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 401 }
      );
    }

    const token = jwt.sign(
      { userId: user.id, isAdmin: true },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" }
    );

    const response = NextResponse.json({
      token,
      user: { id: user.id, email: user.email, name: user.name },
    });

    response.cookies.set({
      name: "token",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Admin login failed:", error);
    const isConnectionError =
      error?.message?.includes("ECONNREFUSED") ||
      error?.message?.includes("ETIMEOUT") ||
      error?.code === "ECONNREFUSED" ||
      error?.code === "ETIMEDOUT";
    return NextResponse.json(
      {
        message: isConnectionError
          ? "Service temporarily unavailable. Please try again in a moment."
          : "Login failed",
      },
      { status: isConnectionError ? 503 : 500 }
    );
  }
}
