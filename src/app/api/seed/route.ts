import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, attendance, auditLogs } from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import { generateFaceEmbedding } from "@/lib/face-recognition";
import { eq, count } from "drizzle-orm";

export async function POST() {
  try {
    // Check if data already exists
    const [existingUsers] = await db.select({ count: count() }).from(users);
    if (existingUsers.count > 0) {
      return NextResponse.json({ message: "Database already seeded" });
    }

    const adminPassword = await hashPassword("admin123");
    const studentPassword = await hashPassword("student123");

    // Create admin
    const [admin] = await db
      .insert(users)
      .values({
        name: "Admin User",
        email: "admin@facerec.com",
        password: adminPassword,
        role: "admin",
        department: "Administration",
      })
      .returning();

    // Create sample students
    const studentData = [
      { name: "Alice Johnson", email: "alice@student.com", department: "Computer Science", year: "3rd", rollNumber: "CS2024001" },
      { name: "Bob Smith", email: "bob@student.com", department: "Computer Science", year: "3rd", rollNumber: "CS2024002" },
      { name: "Charlie Brown", email: "charlie@student.com", department: "Electronics", year: "2nd", rollNumber: "EC2024001" },
      { name: "Diana Prince", email: "diana@student.com", department: "Electronics", year: "2nd", rollNumber: "EC2024002" },
      { name: "Eve Williams", email: "eve@student.com", department: "Mechanical", year: "4th", rollNumber: "ME2024001" },
      { name: "Frank Miller", email: "frank@student.com", department: "Mechanical", year: "1st", rollNumber: "ME2024002" },
      { name: "Grace Lee", email: "grace@student.com", department: "Civil", year: "3rd", rollNumber: "CE2024001" },
      { name: "Henry Davis", email: "henry@student.com", department: "Civil", year: "2nd", rollNumber: "CE2024002" },
    ];

    const createdStudents = [];
    for (const student of studentData) {
      // Generate face embeddings for some students
      const shouldHaveFace = Math.random() > 0.3;
      const embeddings = shouldHaveFace
        ? Array.from({ length: 10 }, (_, i) =>
            generateFaceEmbedding(`seed-${student.rollNumber}`, i + 100)
          )
        : null;

      const [created] = await db
        .insert(users)
        .values({
          ...student,
          password: studentPassword,
          role: "student",
          faceEmbedding: embeddings,
          faceRegistered: shouldHaveFace,
        })
        .returning();

      createdStudents.push(created);
    }

    // Create attendance records for the past 30 days
    for (let dayOffset = 30; dayOffset >= 0; dayOffset--) {
      const d = new Date();
      d.setDate(d.getDate() - dayOffset);

      // Skip weekends
      if (d.getDay() === 0 || d.getDay() === 6) continue;

      const dateStr = d.toISOString().split("T")[0];

      for (const student of createdStudents) {
        // Random attendance (70-90% attendance rate)
        if (Math.random() > 0.2) {
          const hour = 8 + Math.floor(Math.random() * 2);
          const minute = Math.floor(Math.random() * 60);
          const timeStr = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00`;

          try {
            await db.insert(attendance).values({
              userId: student.id,
              date: dateStr,
              time: timeStr,
              status: "present",
              confidence: 0.85 + Math.random() * 0.15,
            });
          } catch {
            // Skip duplicates
          }
        }
      }
    }

    // Add audit logs
    await db.insert(auditLogs).values({
      userId: admin.id,
      action: "system_seed",
      details: "Database seeded with sample data",
    });

    return NextResponse.json({
      message: "Database seeded successfully",
      admin: { email: "admin@facerec.com", password: "admin123" },
      sampleStudent: { email: "alice@student.com", password: "student123" },
    });
  } catch (error: unknown) {
    console.error("Seed error:", error);
    return NextResponse.json(
      { error: "Seeding failed: " + (error instanceof Error ? error.message : "unknown") },
      { status: 500 }
    );
  }
}
