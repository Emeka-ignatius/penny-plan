'use server';
import { db } from "@/lib/db";

export async function submitFeedback({ userId, feedback, category, rating }: { userId: string; feedback: string, category?: string, rating?: number }): Promise<{ success: boolean; warning?: string }> {
  try {
    await db.feedback.create({
      data: {
        userId,
        description: feedback,
        category,
        rating,
      },
    });
    return { success: true };
  } catch (error) {
    console.error("Error submitting feedback:", error);
    throw new Error("Failed to submit feedback.");
  } finally {
    await db.$disconnect();
  }
}