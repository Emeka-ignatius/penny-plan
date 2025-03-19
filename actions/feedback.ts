"use server";



export async function logFeedback(
  description: string,
  suggestedCategory: string,
  isCorrect: boolean,
  userId: string
) {
  // In a real app, save to a database (e.g., Prisma)
  console.log("Feedback:", {
    userId,
    description,
    suggestedCategory,
    isCorrect,
  });
  return { success: true };
}