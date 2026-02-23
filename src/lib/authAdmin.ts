import jwt from "jsonwebtoken";
import { prisma } from "@/lib/db";
import type { User } from "@prisma/client";

export async function verifyAdmin(req: Request): Promise<User | null> {
  const authHeader = req.headers.get("authorization") ?? req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  try {
    const token = authHeader.slice(7).trim() || authHeader.replace("Bearer ", "").trim();
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId?: string; isAdmin?: boolean };
    const userId = decoded?.userId;
    if (!userId) return null;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    return user?.isAdmin ? user : null;
  } catch {
    return null;
  }
}
