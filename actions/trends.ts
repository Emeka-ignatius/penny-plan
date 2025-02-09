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


        const currentMonthExpenses = await prisma.expense.aggregate({
            _sum: {amount: true},
            where: {
                createdAt: {
                    gte: new Date(new Date().setDate(new Date().getDate() - 30)),
                },
            },
        });
        const previousMonthExpenses = await prisma.expense.aggregate({
            _sum: {amount: true},
            where: {
                isDeleted: false,
                createdAt: {
                    gte: new Date(new Date().setDate(new Date().getDate() - 60)),
                    lt: new Date(new Date().setDate(new Date().getDate() - 30)),
                },
            },
        });

        const currentTotal = currentMonthExpenses._sum.amount || 0;
        const previousTotal = previousMonthExpenses._sum.amount || 0;

        let growthPercentage = 0;

        if(previousTotal > 0) {
            growthPercentage = ((currentTotal - previousTotal) / previousTotal) * 100;
        }

        return {
            totalTrendsTracked : totalExpenses,
            bestPerformingCategory: bestCategory.length ? bestCategory[0].category : "N/A",
            recentGrowth: growthPercentage.toFixed(2),
    };
    } catch (error) {
        console.error("Error fetching trend metrics:", error);
        return { totalTrendsTracked: 0, bestPerformingCategory: "N/A", recentGrowth: "0.00" };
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
    const userTrends = await prisma.budget.findMany({
      include: {
        user: {select: {name: true}},
        expenses: {
          select: {amount: true},
          where: {isDeleted: false}
        },
      },
    });

    return userTrends.map((budget) => {
      const totalExpenses = budget.expenses.reduce((acc, exp) => acc + exp.amount, 0);
      const previousTotal = budget.limit || 0;

      const progress = previousTotal
      ? ((previousTotal - totalExpenses)/ previousTotal) * 100
      : 0;

      return {
        user: budget.user?.name || "Unknown User",
        category: budget.title,
        progress: `${Math.abs(progress).toFixed(2)}%`,
        insight: progress > 0
        ? `Improved by ${progress.toFixed(2)}% this month`
        : `Spent ${Math.abs(progress).toFixed(2)}% more than last month`,
      };
    });
  } catch (error) {

  }
}