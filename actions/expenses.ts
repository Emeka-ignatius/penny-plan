"use server";
import { db } from "@/lib/db";
import { updateBudgetLimit } from "./budget";

export async function addExpense(data: {
  id: string;
  title: string;
  category: string;
  description: string;
  amount: number;
  userId: string;
  budgetId?: string; // Optional
  tags?: string[]; // Optional
}) {
  const { title, description, category, amount, userId, budgetId, tags, id } = data;
  console.log("Incoming data:", data);

  try {
    const expense = await db.expense.create({
      data: {
        id,
        title,
        description,
        category,
        amount,
        user: {connect: {id: userId}},
        budget: budgetId ? { connect: { id: budgetId } } : undefined,
        tags: tags && tags.length > 0 
        ? { connect: tags?.map((tag) => ({ id: tag })),
        }: undefined
      },
    });

    if(budgetId) {
      const budgetUpdate = await updateBudgetLimit(budgetId, amount);
      if (!budgetUpdate.success) {
        console.error("Failed to update budget limit:", budgetUpdate.error);
        return { success: false, error: "Failed to update budget limit" };
      }
    }
    
    return { success: true, expense };
  } catch (error) {
    console.error("Error creating expense:", error instanceof Error ? error.message : error);
    return { success: false, error: "Failed to create expense" };
  }
}
export async function fetchRecentExpenses(userId: string) {
    try {
      return await db.expense.findMany({
        where: { userId },
        orderBy: { date: "desc" },
        take: 10,
      });
    } catch (error) {
      console.error("Error fetching recent expenses:", error);
      return [];
    }
  }

export async function getTopExpenseCategories(userId: string) {
  const categories = await db.expense.groupBy({
    by: ['category'],
    where: {userId},
    _sum: {
      amount: true,
    },
    orderBy: {
      _sum: {
        amount: 'desc',
      },
    },
    take: 5,
  });

  return categories.map((item) => ({
    name: item.category,
    value: item._sum.amount || 0,
  }));
}