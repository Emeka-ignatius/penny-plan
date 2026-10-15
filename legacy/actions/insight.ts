"use server"

import { fetchBugdgetDetails } from "./budget";
import { fetchExpenseHistory } from "./expenses";

export async function getBudgetInsight(userId: string, budgetId: string) {
    const { success:historySuccess, expenses, error: historyError} = await fetchExpenseHistory(userId, budgetId);

    if (!historySuccess) {
      console.error(historyError);
      return { success: false, insight: "Unable to generate insight" };
    }
    const {success: budgetSuccess, budget} = await fetchBugdgetDetails(budgetId);
    const totalSpent = expenses ? expenses.reduce((sum, exp) => sum + exp.amount, 0) : 0;
    const budgetLimit = budgetSuccess && budget?.limit
    ? budget.limit
    : totalSpent + (budget?.remainingLimit || 0);
    
  
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("GEMINI_API_KEY is not configured");
      return { success: false, insight: "API key not configured" };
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
                    text: `You are a budget analyst. Analyze this expense history: ${JSON.stringify(
                      expenses
                    )} with a budget limit of ₦${budgetLimit.toFixed(2)}.  Provide one actionable insight in one sentence based on spending patterns, percentage of budget used, or savings opportunities. Return only the insight sentence.`,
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
        return { success: false, insight: `API request failed: ${errorText}` };
      }
  
      const data = await response.json();
      const insight = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "No insight available";
      return { success: true, insight };
    } catch (error) {
      console.error("Insight generation error:", error);
      return { success: false, insight: "Error generating insight" };
    }
  }