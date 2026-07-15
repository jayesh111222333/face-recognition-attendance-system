import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { attendance, users } from "@/db/schema";
import { verifyToken, extractToken } from "@/lib/auth";
import { eq, and, gte, lte, count, sql } from "drizzle-orm";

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
    const month = searchParams.get("month"); // YYYY-MM format
    const reportType = searchParams.get("type") || "summary";

    const today = new Date().toISOString().split("T")[0];

    if (payload.role === "admin") {
      // Admin report
      const [totalStudents] = await db
        .select({ count: count() })
        .from(users)
        .where(eq(users.role, "student"));

      const [presentToday] = await db
        .select({ count: count() })
        .from(attendance)
        .where(eq(attendance.date, today));

      const absentToday = totalStudents.count - presentToday.count;
      const attendancePercentage =
        totalStudents.count > 0
          ? ((presentToday.count / totalStudents.count) * 100).toFixed(1)
          : "0";

      // Weekly data (last 7 days)
      const weeklyData = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split("T")[0];
        const dayName = d.toLocaleDateString("en-US", { weekday: "short" });

        const [dayCount] = await db
          .select({ count: count() })
          .from(attendance)
          .where(eq(attendance.date, dateStr));

        weeklyData.push({
          date: dateStr,
          day: dayName,
          count: dayCount.count,
          total: totalStudents.count,
        });
      }

      // Monthly data
      let monthlyData: { date: string; count: number }[] = [];
      if (month) {
        const [year, mon] = month.split("-");
        const daysInMonth = new Date(parseInt(year), parseInt(mon), 0).getDate();

        for (let d = 1; d <= daysInMonth; d++) {
          const dateStr = `${year}-${mon}-${String(d).padStart(2, "0")}`;
          const [dayCount] = await db
            .select({ count: count() })
            .from(attendance)
            .where(eq(attendance.date, dateStr));

          monthlyData.push({
            date: dateStr,
            count: dayCount.count,
          });
        }
      }

      // Department-wise breakdown
      const departmentStats = await db
        .select({
          department: users.department,
          total: count(),
        })
        .from(users)
        .where(eq(users.role, "student"))
        .groupBy(users.department);

      return NextResponse.json({
        summary: {
          totalStudents: totalStudents.count,
          presentToday: presentToday.count,
          absentToday,
          attendancePercentage: parseFloat(attendancePercentage),
        },
        weeklyData,
        monthlyData,
        departmentStats,
      });
    } else {
      // Student report
      const [totalAttendance] = await db
        .select({ count: count() })
        .from(attendance)
        .where(eq(attendance.userId, payload.userId));

      // Calculate attendance percentage (assume 30 working days per month)
      const createdDate = new Date();
      createdDate.setMonth(createdDate.getMonth() - 1);
      const daysSinceCreation = Math.max(
        1,
        Math.floor(
          (Date.now() - createdDate.getTime()) / (1000 * 60 * 60 * 24)
        )
      );
      const workingDays = Math.floor(daysSinceCreation * (5 / 7));
      const percentage =
        workingDays > 0
          ? ((totalAttendance.count / Math.max(workingDays, 1)) * 100).toFixed(1)
          : "0";

      // Monthly data for student
      const studentMonthlyData = [];
      const currentMonth = new Date();
      const daysInCurrentMonth = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth() + 1,
        0
      ).getDate();

      for (let d = 1; d <= daysInCurrentMonth; d++) {
        const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        const [dayRecord] = await db
          .select({ count: count() })
          .from(attendance)
          .where(
            and(
              eq(attendance.userId, payload.userId),
              eq(attendance.date, dateStr)
            )
          );

        studentMonthlyData.push({
          date: dateStr,
          present: dayRecord.count > 0,
        });
      }

      return NextResponse.json({
        summary: {
          totalDaysPresent: totalAttendance.count,
          attendancePercentage: parseFloat(percentage),
        },
        monthlyData: studentMonthlyData,
      });
    }
  } catch (error: unknown) {
    console.error("Report error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
