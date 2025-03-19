
"use server";

import { fetchUserCategories } from "./stats";

export async function categorizeExpense(description: string, userId: string) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("GEMINI_API_KEY is not configured");
    return "GEMINI_API_KEY is not configured";
  }

  const result = await fetchUserCategories(userId);
  if (!result.success || !result.titles) {
    console.error("Failed to fetch user categories:", result.error);
    return "No budget with category name. Create One!";
  }

  const categories = result.titles.map((budget) => budget.title).join(", ");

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
                  text: `You are an expense categorization assistant. Categorize the following text into one of these user-defined budget categories: ${categories}, or return 'No budget with category name. Create One!' if none match. Here are some examples:
                  - "Uber ride to airport" → Transport
                  - "Dinner at McDonald's" → Food
                  - "Movie tickets" → Entertainment
                  Return only the category name: "${description}"`,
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
      return `API request failed: ${response.status} - ${errorText}`;
    }

    const data = await response.json();
    const category =
      data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "No budget with category name. Create One!";
    console.log("Categorization Result:", category);
    return category;
  } catch (error) {
    console.error("Categorization error:", error);
    return "No budget with category name. Create One!";
  }
}
