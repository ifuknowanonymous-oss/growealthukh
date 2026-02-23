import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";

export async function POST() {
  try {
    const existingAdmin = await prisma.user.findUnique({
      where: { email: "admin@growealth.com" },
    });

    if (existingAdmin) {
      return NextResponse.json({ message: "Admin already exists" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash("Admin@123", 10);
    await prisma.user.create({
      data: {
        name: "Admin",
        email: "admin@growealth.com",
        password: hashedPassword,
        country: "USA",
        mobileNumber: "1234567890",
        isAdmin: true,
      },
    });

    return NextResponse.json({
      message: "Admin created successfully",
      email: "admin@growealth.com",
      password: "Admin@123",
    });
  } catch (error: any) {
    console.error("Admin setup failed:", error);
    return NextResponse.json(
      { message: "Setup failed: " + error.message },
      { status: 500 }
    );
  }
}
