import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { verifyAdmin } from "@/lib/authAdmin";

export async function POST(req: Request) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { name, email, password } = await req.json();
    if (!name || !email || !password) {
      return NextResponse.json(
        { message: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    const normEmail = String(email).trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email: normEmail } });
    if (existing) {
      return NextResponse.json({ message: "User already exists" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newAdmin = await prisma.user.create({
      data: {
        name,
        email: normEmail,
        password: hashedPassword,
        isAdmin: true,
        country: "Admin",
        mobileNumber: "000-0000-0000",
        referralCode: Math.random().toString(36).substring(2, 8),
      },
    });

    return NextResponse.json({
      message: "Admin user created successfully",
      user: { id: newAdmin.id, name: newAdmin.name, email: newAdmin.email },
    });
  } catch (error: any) {
    console.error("Error creating admin:", error);
    return NextResponse.json({ message: "Error creating admin user" }, { status: 500 });
  }
}
