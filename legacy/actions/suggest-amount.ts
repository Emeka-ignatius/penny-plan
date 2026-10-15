"use server";

import { fetchPastTransactionsForCategory } from "./expenses";

export async function suggestAmounts(userId: string, category: string) {
  const { success, transactions, error } = await fetchPastTransactionsForCategory(userId, category);
  if (!success) {
    console.error(error);
    return { success: false, suggestions: [] };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY is not configured");
    return { success: false, suggestions: [] };
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `You are an expense prediction assistant. Analyze this list of past transaction amounts for the category "${category}": ${JSON.stringify(
                    transactions?.map((t) => t.amount) || []
                  )}. Suggest up to 6 likely amounts the user might enter next, based on patterns, common values, or averages. Return a JSON array of numbers, e.g., [1000, 1500, 2000].`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Google AI API Error Details:", errorText);
      return { success: false, suggestions: [] };
    }

    const data = await response.json();
    const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!resultText) {
      return { success: false, suggestions: [] };
    }

    const sanitizedResultText = resultText.replace(/```json|```/g, '').trim();
    const suggestions = JSON.parse(sanitizedResultText);
    return { success: true, suggestions };
  } catch (error) {
    console.error("Amount suggestion error:", error);
    return { success: false, suggestions: [] };
  }
}