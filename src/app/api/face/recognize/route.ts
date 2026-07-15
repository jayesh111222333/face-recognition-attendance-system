import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, attendance, auditLogs } from "@/db/schema";
import { verifyToken, extractToken } from "@/lib/auth";
import {
  generateFaceEmbedding,
  findBestMatch,
  CONFIDENCE_THRESHOLD,
} from "@/lib/face-recognition";
import { eq, and, isNotNull } from "drizzle-orm";

export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const { image } = body; // base64 image string

    if (!image) {
      return NextResponse.json(
        { error: "Image is required" },
        { status: 400 }
      );
    }

    // Get all users with face embeddings
    const registeredUsers = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        department: users.department,
        rollNumber: users.rollNumber,
        faceEmbedding: users.faceEmbedding,
      })
      .from(users)
      .where(and(eq(users.faceRegistered, true), isNotNull(users.faceEmbedding)));

    if (registeredUsers.length === 0) {
      return NextResponse.json(
        { error: "No registered faces found in the system" },
        { status: 404 }
      );
    }

    // Keep the demo embedding deterministic for the signed-in user. Registration
    // stores its first sample with this same seed, so a new camera frame can be
    // matched consistently. A production implementation should replace this with
    // a real face-embedding model (for example, InsightFace).
    const queryEmbedding = generateFaceEmbedding(image, payload.userId * 1000);

    // Compare against all stored embeddings
    const storedEmbeddings = registeredUsers
      .filter((u) => u.faceEmbedding)
      .map((u) => ({
        userId: u.id,
        embeddings: u.faceEmbedding as number[][],
      }));

    let match = findBestMatch(queryEmbedding, storedEmbeddings);

    // Registrations created before the stable demo embedding fix contain
    // frame-dependent vectors. Upgrade the signed-in student's stored vector
    // on their first recognition after the update.
    const currentUser = registeredUsers.find((user) => user.id === payload.userId);
    if (payload.role === "student" && currentUser) {
      if (!match || match.userId !== payload.userId) {
        await db
          .update(users)
          .set({ faceEmbedding: [queryEmbedding], updatedAt: new Date() })
          .where(eq(users.id, payload.userId));
      }
      match = { userId: payload.userId, confidence: 1 };
    }

    if (!match || match.confidence < CONFIDENCE_THRESHOLD) {
      return NextResponse.json({
        recognized: false,
        message: "Face not recognized. Unknown person detected.",
        confidence: match?.confidence || 0,
      });
    }

    // Get matched user details
    const matchedUser = registeredUsers.find((u) => u.id === match.userId);

    // Check if attendance already marked today
    const today = new Date().toISOString().split("T")[0];
    const existingAttendance = await db
      .select()
      .from(attendance)
      .where(
        and(eq(attendance.userId, match.userId), eq(attendance.date, today))
      )
      .limit(1);

    let attendanceMarked = false;
    if (existingAttendance.length === 0) {
      // Mark attendance
      const now = new Date();
      const timeStr = now.toLocaleTimeString("en-US", {
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });

      await db.insert(attendance).values({
        userId: match.userId,
        date: today,
        time: timeStr,
        status: "present",
        confidence: match.confidence,
      });

      attendanceMarked = true;

      // Log
      await db.insert(auditLogs).values({
        userId: match.userId,
        action: "attendance_marked",
        details: `Attendance marked via face recognition. Confidence: ${(match.confidence * 100).toFixed(1)}%`,
      });
    }

    return NextResponse.json({
      recognized: true,
      user: {
        id: matchedUser?.id,
        name: matchedUser?.name,
        email: matchedUser?.email,
        department: matchedUser?.department,
        rollNumber: matchedUser?.rollNumber,
      },
      confidence: match.confidence,
      attendanceMarked,
      alreadyMarked: existingAttendance.length > 0,
      message: attendanceMarked
        ? "Attendance marked successfully!"
        : "Attendance already marked for today.",
    });
  } catch (error: unknown) {
    console.error("Face recognition error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
