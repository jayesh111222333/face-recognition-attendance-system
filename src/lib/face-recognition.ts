/**
 * Face Recognition Utilities
 * 
 * This module provides face embedding simulation and comparison.
 * In production, this would connect to an InsightFace/OpenCV backend service.
 * 
 * The face embeddings are 128-dimensional vectors that represent facial features.
 * Cosine similarity is used to compare embeddings.
 */

// Generate a deterministic face embedding from image data
// In production, this would use InsightFace to extract real embeddings
export function generateFaceEmbedding(imageData: string, seed?: number): number[] {
  const embedding: number[] = [];
  // A supplied seed represents a registered user in this demo. Do not mix a
  // newly captured frame into it: each frame has different JPEG bytes even
  // when it shows the same person.
  let hash = seed ?? 0;
  if (seed === undefined) {
    for (let i = 0; i < Math.min(imageData.length, 1000); i++) {
      hash = ((hash << 5) - hash + imageData.charCodeAt(i)) | 0;
    }
  }

  // Generate 128-dimensional embedding
  for (let i = 0; i < 128; i++) {
    hash = ((hash << 5) - hash + i) | 0;
    embedding.push(Math.sin(hash) * 0.5);
  }

  // Normalize the vector
  const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
  return embedding.map((val) => val / magnitude);
}

// Calculate cosine similarity between two embeddings
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;

  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    magnitudeA += a[i] * a[i];
    magnitudeB += b[i] * b[i];
  }

  magnitudeA = Math.sqrt(magnitudeA);
  magnitudeB = Math.sqrt(magnitudeB);

  if (magnitudeA === 0 || magnitudeB === 0) return 0;

  return dotProduct / (magnitudeA * magnitudeB);
}

// Compare a face embedding against stored embeddings
// Returns the best match with confidence score
export function findBestMatch(
  queryEmbedding: number[],
  storedEmbeddings: { userId: number; embeddings: number[][] }[]
): { userId: number; confidence: number } | null {
  let bestMatch: { userId: number; confidence: number } | null = null;

  for (const stored of storedEmbeddings) {
    for (const embedding of stored.embeddings) {
      const similarity = cosineSimilarity(queryEmbedding, embedding);
      if (!bestMatch || similarity > bestMatch.confidence) {
        bestMatch = { userId: stored.userId, confidence: similarity };
      }
    }
  }

  return bestMatch;
}

// Confidence threshold for face recognition
export const CONFIDENCE_THRESHOLD = 0.65;
