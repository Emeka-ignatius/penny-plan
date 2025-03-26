'use server'
import { PrismaClient,Status } from "@prisma/client";
import { endOfMonth, format, startOfMonth } from "date-fns";

const prisma = new PrismaClient();

export async function getAllBudgetStats (userId: string) {
    try{
      const totalGoals = await prisma.budget.count({
        where: {userId},
      })
  
      const ongoingGoals = await prisma.budget.count({
        where: {userId, status: Status.Ongoing},
      });

      const pendingGoals = await prisma.budget.count({
        where: {userId, status: Status.Pending},
      });
  
      const completedGoals = await prisma.budget.count({
        where: { userId, status: Status.Completed },
      });
      return {
        success: true,
        data: {
          totalGoals,
          ongoingGoals,
          completedGoals,
          pendingGoals
        },
      };
    } catch (error) {
      console.error('Error fetching total goals',error)
      return { success: false, message: "Failed to fetch goal stats" };
    }
  }

  export async function fetchUserCategories(userId: string) {
    try {
      const budgets = await prisma.budget.findMany({
        where: {userId, status: {not: Status.Completed}},
        select: { id: true, title: true, status: true, endDate: true },
       
      });

      const trimmedBudgets = budgets.map((budget) => ({
        id: budget.id,
        title: budget.title.trim(),
        status: budget.status,
        endDate: budget.endDate
      }))
      
      return {success: true, titles: trimmedBudgets};
    } catch (error) {
      console.error("Error fetching categories:", error instanceof Error ? error.message : error);
      return { success: false, error: "Failed to fetch categories." };
    }
  }

export async function getMonthlyExpenses(userId: string) {
  try {
    const year = new Date().getFullYear();
    const monthlyExpenses = await Promise.all(
      Array.from({length: 12}, async (_, index) => {
        const monthStart = startOfMonth(new Date(year, index));
        const monthEnd = endOfMonth(new Date(year, index));

        const total = await prisma.expense.aggregate({
          where:{
            userId: userId,
            createdAt: {
              gte: monthStart,
              lte: monthEnd,
            },
          },
          _sum: {
            amount: true,
          },
        });

        return {
          name: format(monthStart, "MMM"),
          total: total._sum.amount || 0,
        };
      })
    );

    return {success: true, data: monthlyExpenses};
  } catch (error) {
    console.error("Error fetching monthly expenses:", error);
    return { success: false, error: "Failed to fetch expenses." };
  }
}