"use server"

import { PrismaClient } from "@prisma/client";


const prisma = new PrismaClient();

export async function fetchTrendMetrics() {
    try {
        const totalExpenses = await prisma.expense.count();

        const bestCategory = await prisma.expense.groupBy({
            by: ["category"],
            _count: {id: true},
            orderBy: {_count: {id: 'desc'}},
            take: 1,
        });

        const currentMonthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        const currentMonthExpenses = await prisma.expense.aggregate({
            _sum: {amount: true},
            where: {
                createdAt: {
                    gte: currentMonthStart,
                },
                isDeleted: false,
            },
        });
        const previousMonthStart = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1);
        const previousMonthEnd = new Date(new Date().getFullYear(), new Date().getMonth(), 0); // Last day of previous month
        const previousMonthExpenses = await prisma.expense.aggregate({
            _sum: {amount: true},
            where: {
                isDeleted: false,
                createdAt: {
                    gte: previousMonthStart,
                    lt: previousMonthEnd,
                },
            },
        });

        const currentTotal = currentMonthExpenses._sum.amount || 0;
        const previousTotal = previousMonthExpenses._sum.amount || 0;

        console.log({
          currentMonthStart,
          currentMonthEnd: new Date(),
          previousMonthStart,
          previousMonthEnd,
          currentTotal,
          previousTotal,
        });

        let growthPercentage = 0;
        if(previousTotal > 0) {
            growthPercentage = ((currentTotal - previousTotal) / previousTotal) * 100;
        }else if (currentTotal > 0 && previousTotal === 0) {
          // Handle case where there were no expenses in the previous month
          growthPercentage = 100; // Infinite growth (100% increase from 0)
        }
    

        return {
            totalTrendsTracked : totalExpenses,
            bestPerformingCategory: bestCategory.length ? bestCategory[0].category : "N/A",
            recentGrowth: growthPercentage.toFixed(2),
    };
    } catch (error) {
        console.error("Error fetching trend metrics:", error);
        return { totalTrendsTracked: 0, bestPerformingCategory: "N/A", recentGrowth: "0.00" };
      } finally {
        await prisma.$disconnect();
      }
}

export async function getOverallTrendProgression() {
    try {
      const trends = await prisma.budget.groupBy({
        by: ['createdAt'],
        _count: { id: true },
        orderBy: { createdAt: 'asc' },
      });
  
      return trends.map(({ createdAt, _count }) => ({
        name: new Date(createdAt).toLocaleString('default', { month: 'short' }),
        value: _count.id,
      }));
    } catch (error) {
      console.error('Error fetching overall trend progression:', error);
      return [];
    }
}
  
  export async function getTrendsComparison() {
    try {
      const categories = await prisma.budget.findMany({
        include: {
          expenses: {
            select: { amount: true },
            where: {isDeleted: false}
          },
        },
      });
  
      return categories.map((category) => ({
        name: category.name,
        value: category.expenses.reduce((acc, expense) => acc + expense.amount, 0),
      }));
    } catch (error) {
      console.error('Error fetching trends comparison:', error);
      return [];
    }
}

export async function getTrendInsights() {
  try {
    const completedBudgets = await prisma.budget.findMany({
      where: {
        status: "Completed", 
      },
      include: {
        user: { select: { name: true } },
        expenses: {
          select: { amount: true },
          where: { isDeleted: false },
        },
      },
    });

    return completedBudgets.map((budget) => {
      const totalExpenses = budget.expenses.reduce((acc, exp) => acc + exp.amount, 0);

       // Calculate remaining balance at the end of the budget period
      // remainingBalance = (totalAmount - limit) + remainingLimit - totalExpenses
      const remainingFromTotalAmount = (budget.totalAmount || 0) - (budget.limit || 0); // e.g., 40,000 - 30,000 = 10,000
      const remainingBalance = remainingFromTotalAmount + (budget.remainingLimit || 0) - totalExpenses;// e.g., 10,000 + 10,000 - 20,000 = 20,000


       // Calculate progress as a percentage of total expenses against the totalAmount, capped at 100%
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
        insight = `Caution! Your saving strenght is low with ${progressPercentage}% already spent. Consider adjusting your spending to avoid financial strain.`;
      } else {
        financialStatus = "Loss";
        progress = "Critical";
        insight = `Alert! You've overspent. ${progressPercentage}% of your funds are gone.Your urgent action is needed to regain financial stability.`;
      }

      return {
        user: budget.user?.name || "Unknown User",
        progress: progress, // Updated to reflect financial status (e.g., "High", "Moderate", "Low")
        insight, // Detailed insight based on remaining balance
        financialStatus, // Optional, for UI or future analytics
        remainingBalance: remainingBalance.toFixed(2), // Optional, for detailed display
      };
    });
  } catch (error) {
    console.error("Error fetching trend insights:", error);
    return []; // Return empty array for failed fetch, or throw error for client handling
  }
}