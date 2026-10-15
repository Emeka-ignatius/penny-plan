'use server'

import { db } from "@/lib/db"

export async function suggestBudgetTitles() {
    try {
        const titles = await db.budget.findMany({
            select: {title: true},
            distinct: ['title'],
            take: 10,
        });

        const apiKey = process.env.GEMINI_API_KEY;
        if(!apiKey) {
            return {success: false, suggestions: []};
        }

        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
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
                        text: `You are a budget assistant. Here are some budget titles from other users: ${JSON.stringify(
                          titles.map((t) => t.title)
                        )}. Suggest up to 5 popular budget titles for a new user. Return a JSON array of strings, e.g., ["Groceries", "Transport", "Entertainment"].`,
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
          if(!response.ok) {
            return {success: false, suggestions: []};
          }
          const data = await response.json();
          const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "[]";
      
          const cleanedText = rawText
          .replace(/```json\n?/, "")
          .replace(/\n?```/, "")
          .trim();

          const suggestions = JSON.parse(cleanedText);
        return { success: true, suggestions };
    } catch (error) {
        console.error("Error suggesting budget titles:", error);
        return { success: false, suggestions: [] };
      }
}

export async function suggestBudgetNames(title: string) {
    try {
      const budgets = await db.budget.findMany({
        where: { title: { equals: title, mode: "insensitive" } },
        select: { name: true },
        distinct: ["name"],
        take: 10,
      });
  
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return { success: false, suggestions: [] };
      }
  
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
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
                    text: `You are a budget assistant. For the budget title "${title}", here are some names used by other users: ${JSON.stringify(
                      budgets.map((b) => b.name)
                    )}. Suggest up to 5 budget names for a new user. Return a JSON array of strings, e.g., ["Monthly Groceries", "Food Budget"].`,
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
        return { success: false, suggestions: [] };
      }
  
      const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "[]";
    const cleanedText = rawText
      .replace(/```json\n?/, "")
      .replace(/\n?```/, "")
      .trim();
    const suggestions = JSON.parse(cleanedText);
      return { success: true, suggestions };
    } catch (error) {
      console.error("Error suggesting budget names:", error);
      return { success: false, suggestions: [] };
    }
  }

  export async function suggestTotalAmount(title: string) {
    try {
      const budgets = await db.budget.findMany({
        where: { title: { equals: title, mode: "insensitive" } },
        select: { totalAmount: true },
        take: 50,
      });
  
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return { success: false, suggestions: [] };
      }
  
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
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
                    text: `You are a budget assistant. For the budget title "${title}", here are some total amounts set by other users: ${JSON.stringify(
                      budgets.map((b) => b.totalAmount)
                    )}. Suggest up to 5 likely total amounts for a new user. Return a JSON array of numbers, e.g., [5000, 10000, 15000].`,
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
        return { success: false, suggestions: [] };
      }
  
      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "[]";
      const cleanedText = rawText
        .replace(/```json\n?/, "")
        .replace(/\n?```/, "")
        .trim();
      const suggestions = JSON.parse(cleanedText);      return { success: true, suggestions };
    } catch (error) {
      console.error("Error suggesting total amounts:", error);
      return { success: false, suggestions: [] };
    }
  }

  export async function suggestLimitAmount(totalAmount: number, title: string) {
    try {
      const budgets = await db.budget.findMany({
        where: { title: { equals: title, mode: "insensitive" } },
        select: { remainingLimit: true, totalAmount: true },
        take: 50,
      });
  
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return { success: false, suggestions: [] };
      }
  
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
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
                    text: `You are a budget assistant. For the budget title "${title}" with a total amount of ${totalAmount}, here are some limit amounts set by other users: ${JSON.stringify(
                      budgets.map((b) => b.remainingLimit)
                    )}. Suggest up to 5 likely limit amounts that are less than or equal to ${totalAmount}. Return a JSON array of numbers, e.g., [3000, 4000, 5000].`,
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
        return { success: false, suggestions: [] };
      }
  
      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "[]";
      const cleanedText = rawText
        .replace(/```json\n?/, "")
        .replace(/\n?```/, "")
        .trim();
      const suggestions = JSON.parse(cleanedText);      return { success: true, suggestions };
    } catch (error) {
      console.error("Error suggesting limit amounts:", error);
      return { success: false, suggestions: [] };
    }
  }