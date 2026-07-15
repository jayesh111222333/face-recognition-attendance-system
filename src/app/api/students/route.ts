import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { verifyToken, extractToken } from "@/lib/auth";
import { eq, ilike, or, count } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    const token = extractToken(authHeader);

    if (!token) {
      return NextResponse.json({ error: "No token provided" }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload || payload.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");

    let whereClause = eq(users.role, "student");

    if (search) {
      whereClause = eq(users.role, "student");
    }

    const students = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        department: users.department,
        year: users.year,
        rollNumber: users.rollNumber,
        faceRegistered: users.faceRegistered,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(
        search
          ? or(
              ilike(users.name, `%${search}%`),
              ilike(users.email, `%${search}%`),
              ilike(users.rollNumber, `%${search}%`)
            )
          : eq(users.role, "student")
      )
      .limit(limit)
      .offset((page - 1) * limit);

    const [totalResult] = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.role, "student"));

    return NextResponse.json({
      students,
      total: totalResult.count,
      page,
      limit,
    });
  } catch (error: unknown) {
    console.error("Students fetch error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
