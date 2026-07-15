import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { attendance, users } from "@/db/schema";
import { verifyToken, extractToken } from "@/lib/auth";
import { eq, and, gte, lte, desc } from "drizzle-orm";
import * as XLSX from "xlsx";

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
    const format = searchParams.get("format") || "xlsx"; // xlsx or csv
    const dateFrom = searchParams.get("dateFrom");
    const dateTo = searchParams.get("dateTo");

    const conditions = [];
    if (dateFrom) conditions.push(gte(attendance.date, dateFrom));
    if (dateTo) conditions.push(lte(attendance.date, dateTo));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const records = await db
      .select({
        id: attendance.id,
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
      .orderBy(desc(attendance.date));

    const data = records.map((r) => ({
      "Student Name": r.userName,
      Email: r.userEmail,
      Department: r.department || "N/A",
      "Roll Number": r.rollNumber || "N/A",
      Date: r.date,
      Time: r.time,
      Status: r.status,
      "Confidence (%)": r.confidence
        ? (r.confidence * 100).toFixed(1)
        : "N/A",
    }));

    if (format === "csv") {
      const ws = XLSX.utils.json_to_sheet(data);
      const csv = XLSX.utils.sheet_to_csv(ws);

      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="attendance_report.csv"`,
        },
      });
    }

    // Excel format
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(data);
    XLSX.utils.book_append_sheet(wb, ws, "Attendance");

    const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

    return new NextResponse(buffer, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="attendance_report.xlsx"`,
      },
    });
  } catch (error: unknown) {
    console.error("Export error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
