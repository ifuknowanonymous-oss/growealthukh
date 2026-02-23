import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  if (!process.env.JWT_SECRET) {
    return NextResponse.json(
      { message: "Server configuration error. Please try again later." },
      { status: 503 }
    );
  }

  try {
    let body: any = {};
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ message: "Invalid request body" }, { status: 400 });
    }
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ message: "Email and password are required" }, { status: 400 });
    }

    const normEmail = String(email).trim().toLowerCase();

    const user = await prisma.user.findUnique({ where: { email: normEmail } });
    if (!user) {
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 401 }
      );
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json(
        { message: "Invalid email or password" },
        { status: 401 }
      );
    }

    const token = jwt.sign(
      { userId: user.id },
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

    return response;
  } catch (error: any) {
    const msg = error?.message ?? "";
    const isConnectionError =
      msg.includes("ECONNREFUSED") ||
      msg.includes("ETIMEDOUT") ||
      msg.includes("Environment variable not found") ||
      msg.includes("DATABASE_URL") ||
      error?.code === "ECONNREFUSED" ||
      error?.code === "ETIMEDOUT";
    return NextResponse.json(
      {
        message: isConnectionError
          ? "Service temporarily unavailable. Please try again in a moment."
          : "Login failed. Please try again.",
      },
      { status: isConnectionError ? 503 : 500 }
    );
  }
}
