export function getTrendInsightsForBudget(budget: any) {
    const totalExpenses = budget.expenses.reduce((acc: number, exp: { amount: number }) => acc + exp.amount, 0);
  
    // Calculate remaining balance at the end of the budget period
    const remainingFromTotalAmount = (budget.totalAmount || 0) - (budget.limit || 0);
    const remainingBalance = remainingFromTotalAmount + (budget.remainingLimit || 0) - totalExpenses;
  
    // Calculate progress as a percentage of total expenses against the limit, capped at 100%
    const progressPercentage = Math.min(
      100,
      Math.round((totalExpenses / (budget.limit || 1)) * 100) // Use 1 as fallback to avoid division by zero
    );
  
    let financialStatus: string;
    let progress: string;
    let insight: string;
  
    if (remainingBalance >= 20000) {
      financialStatus = "Profitable";
      progress = "High";
      insight = `Great job! Your savings are strong, with only ${progressPercentage}% of your funds spent. Keep up the excellent financial management!`;
    } else if (remainingBalance >= 10001 && remainingBalance <= 20000) {
      financialStatus = "Average";
      progress = "Moderate";
      insight = `You're managing your finances well! You spent ${progressPercentage}% of your funds. Keep an eye on expenses to stay on track.`;
    } else if (remainingBalance >= 0 && remainingBalance <= 10000) {
      financialStatus = "Loss";
      progress = "Low";
      insight = `Caution! Your saving strength is low, with ${progressPercentage}% already spent. Consider adjusting your spending to avoid financial strain.`;
    } else {
      financialStatus = "Critical";
      progress = "Critical";
      insight = `Alert! You've overspent. ${progressPercentage}% of your funds are gone. Your urgent action is needed to regain financial stability.`;
    }
  
    return {
      financialStatus,
      progress,
      remainingBalance: remainingBalance.toFixed(2),
      insight,
    };
  }