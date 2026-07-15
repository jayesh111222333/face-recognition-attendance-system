import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, auditLogs } from "@/db/schema";
import { verifyToken, extractToken } from "@/lib/auth";
import { generateFaceEmbedding } from "@/lib/face-recognition";
import { eq } from "drizzle-orm";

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
    const { images } = body; // Array of base64 image strings

    if (!images || !Array.isArray(images) || images.length < 5) {
      return NextResponse.json(
        { error: "At least 5 face images are required for registration" },
        { status: 400 }
      );
    }

    // Generate embeddings for each image
    // In production, InsightFace would extract real face embeddings
    const embeddings: number[][] = images.map((img: string) =>
      generateFaceEmbedding(img, payload.userId * 1000)
    );

    // Update user with face embeddings
    await db
      .update(users)
      .set({
        faceEmbedding: embeddings,
        faceRegistered: true,
        updatedAt: new Date(),
      })
      .where(eq(users.id, payload.userId));

    // Log the action
    await db.insert(auditLogs).values({
      userId: payload.userId,
      action: "face_registration",
      details: `Registered ${images.length} face images`,
    });

    return NextResponse.json({
      message: "Face registered successfully",
      imagesProcessed: images.length,
      embeddingsGenerated: embeddings.length,
    });
  } catch (error: unknown) {
    console.error("Face registration error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
