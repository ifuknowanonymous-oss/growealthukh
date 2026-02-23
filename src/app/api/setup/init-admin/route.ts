import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";

export async function POST() {
  try {
    const existingAdmin = await prisma.user.findFirst({
      where: { isAdmin: true },
    });
    if (existingAdmin) {
      return NextResponse.json({ message: "Admin user already exists" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash("Admin@123", 10);
    await prisma.user.create({
      data: {
        name: "Administrator",
        email: "admin@growealth.com",
        password: hashedPassword,
        isAdmin: true,
        country: "Admin",
        mobileNumber: "000-0000-0000",
        referralCode: "ADMIN",
      },
    });

    return NextResponse.json({
      message: "Default admin user created successfully",
      admin: { email: "admin@growealth.com", password: "Admin@123" },
    });
  } catch (error: any) {
    console.error("Error setting up admin:", error);
    return NextResponse.json({ message: "Error setting up admin user" }, { status: 500 });
  }
}
