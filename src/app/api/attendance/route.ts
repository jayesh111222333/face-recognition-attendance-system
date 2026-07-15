import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { attendance, users } from "@/db/schema";
import { verifyToken, extractToken } from "@/lib/auth";
import { eq, and, desc, gte, lte, sql, count } from "drizzle-orm";

// GET - fetch attendance records
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    const token = extractToken(authHeader);

    if (!token) {
      return NextResponse.json({ error: "No token provided" }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const dateFrom = searchParams.get("dateFrom");
    const dateTo = searchParams.get("dateTo");
    const userId = searchParams.get("userId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");

    // Build conditions
    const conditions = [];

    if (payload.role === "student") {
      conditions.push(eq(attendance.userId, payload.userId));
    } else if (userId) {
      conditions.push(eq(attendance.userId, parseInt(userId)));
    }

    if (dateFrom) {
      conditions.push(gte(attendance.date, dateFrom));
    }

    if (dateTo) {
      conditions.push(lte(attendance.date, dateTo));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const records = await db
      .select({
        id: attendance.id,
        userId: attendance.userId,
        userName: users.name,
        userEmail: users.email,
        department: users.department,
        rollNumber: users.rollNumber,
        date: attendance.date,
        time: attendance.time,
        status: attendance.status,
        confidence: attendance.confidence,
      })
      .from(attendance)
      .innerJoin(users, eq(attendance.userId, users.id))
      .where(whereClause)
      .orderBy(desc(attendance.date), desc(attendance.time))
      .limit(limit)
      .offset((page - 1) * limit);

    // Get total count
    const [totalResult] = await db
      .select({ count: count() })
      .from(attendance)
      .where(whereClause);

    return NextResponse.json({
      records,
      total: totalResult.count,
      page,
      limit,
      totalPages: Math.ceil(totalResult.count / limit),
    });
  } catch (error: unknown) {
    console.error("Attendance fetch error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// POST - manually mark attendance (admin only)
export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const { userId, date: dateStr, status } = body;

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    const attendanceDate = dateStr || new Date().toISOString().split("T")[0];
    const now = new Date();
    const timeStr = now.toLocaleTimeString("en-US", {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    // Check for duplicate
    const existing = await db
      .select()
      .from(attendance)
      .where(
        and(
          eq(attendance.userId, userId),
          eq(attendance.date, attendanceDate)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "Attendance already marked for this user today" },
        { status: 409 }
      );
    }

    const [record] = await db
      .insert(attendance)
      .values({
        userId,
        date: attendanceDate,
        time: timeStr,
        status: status || "present",
        confidence: 1.0,
      })
      .returning();

    return NextResponse.json({
      message: "Attendance marked successfully",
      record,
    });
  } catch (error: unknown) {
    console.error("Manual attendance error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
