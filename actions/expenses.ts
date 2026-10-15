"use server";
import { updateBudgetLimit } from "./budget";
import { db } from "@/lib/db";
import { Expense } from "@/prisma/generated/prisma/client";

export async function addExpense(data: {
  id: string;
  title: string;
  category: string;
  description: string;
  amount: number;
  userId: string;
  budgetId?: string; // Optional
  tags?: string[]; // Optional
  transactionDate: string;
}) {
  const {
    title,
    description,
    category,
    amount,
    userId,
    budgetId,
    tags,
    id,
    transactionDate,
  } = data;
  console.log("Incoming data:", data);

  try {
    const result = await db.$transaction(
      async (tx) => {
        if (budgetId) {
          const budget = await tx.budget.findUnique({
            where: { id: budgetId },
            select: { startDate: true, endDate: true, remainingLimit: true },
          });

          if (!budget) {
            return { success: false, error: "Budget not found" };
          }

          const transactionDateObj = new Date(transactionDate);
          const startDateObj = new Date(budget.startDate);
          const endDateObj = new Date(budget.endDate);

          if (
            transactionDateObj < startDateObj ||
            transactionDateObj > endDateObj
          ) {
            return {
              success: false,
              error: "Transaction date must be within the budget period",
            };
          }

          if (amount > budget.remainingLimit) {
            throw new Error("Expense amount exceeds remaining budget limit");
          }
        }

        const expense = await tx.expense.create({
          data: {
            id,
            title,
            description,
            category,
            amount,
            transactionDate: new Date(transactionDate),
            user: { connect: { id: userId } },
            budget: budgetId ? { connect: { id: budgetId } } : undefined,
            tags:
              tags && tags.length > 0
                ? { connect: tags?.map((tag) => ({ id: tag })) }
                : undefined,
          },
        });

        await tx.activity.create({
          data: {
            action: "Created Expense",
            details: `called ${title} from ${category}`,
            userId,
            timestamp: new Date(),
          },
        });

        if (budgetId) {
          // The new expense is already created in tx, so pass 0 to avoid
          // counting it twice. Throwing rolls the whole transaction back.
          const budgetUpdate = await updateBudgetLimit(budgetId, 0, tx);
          if (!budgetUpdate.success) {
            throw new Error(budgetUpdate.error);
          }
        }

        return { success: true, expense };
      },
      { timeout: 15000, maxWait: 10000 },
    );
    return result;
  } catch (error) {
    console.error(
      "Error creating expense:",
      error instanceof Error ? error.message : error,
    );
    return { success: false, error: "Failed to create expense" };
  }
}
export async function fetchRecentExpenses(userId: string) {
  try {
    return await db.expense.findMany({
      where: { userId, isDeleted: false },
      orderBy: { date: "desc" },
      include: { budget: true },
    });
  } catch (error) {
    console.error("Error fetching recent expenses:", error);
    return [];
  }
}

export async function getTopExpenseCategories(userId: string) {
  const categories = await db.expense.groupBy({
    by: ["category"],
    where: { userId, isDeleted: false },
    _sum: {
      amount: true,
    },
    orderBy: {
      _sum: {
        amount: "desc",
      },
    },
    take: 5,
  });

  return categories.map((item) => ({
    name: item.category,
    value: item._sum.amount || 0,
  }));
}

export async function fetchBudgetProgressDataForAnExpense(budgetId: string) {
  try {
    const budget = await db.budget.findUnique({
      where: { id: budgetId, status: { not: "Completed" } },
      include: { expenses: { where: { isDeleted: false } } },
    });

    if (!budget) {
      return { success: false, message: "No active budget found!" };
    }

    const totalExpenses = budget.expenses.reduce(
      (sum, expense) => sum + expense.amount,
      0,
    );
    const progress = (totalExpenses / budget.limit) * 100;

    return {
      success: true,
      totalBudget: budget.limit,
      spentExpenses: totalExpenses,
      progressPercentage: Math.min(progress, 100),
      daysRemaining: Math.max(
        0,
        (new Date(budget.endDate).getTime() - Date.now()) /
          (1000 * 60 * 60 * 24),
      ),
      remainingAmount: Math.max(0, budget.limit - totalExpenses),
    };
  } catch (error) {
    console.error("Error fetching budget progress data:", error);
    return { success: false, message: "Failed to fetch budget progress data" };
  }
}
export async function getExpenseById(id: string) {
  const expense = await db.expense.findUnique({
    where: { id },
  });
  return expense;
}

export async function updateExpense(data: Partial<Expense>): Promise<{
  success: boolean;
  updateExpense?: Expense;
  error?: string;
}> {
  try {
    const { id, ...updateFields } = data;
    if (!id) throw new Error("Expense ID is required.");

    const updateExpense = await db.expense.update({
      where: { id },
      data,
    });
    return { success: true, updateExpense };
  } catch (error) {
    console.error("Error updating expense:", error);
    return { success: false, error: "Failed to update expense" };
  }
}
export async function deletedExpense(
  id: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const expense = await db.expense.findUnique({
      where: { id },
      select: { budgetId: true, amount: true },
    });

    if (!expense) {
      return { success: false, error: "Expense not found" };
    }

    await db.expense.update({
      where: { id },
      data: { isDeleted: true },
    });

    const budget = await db.budget.findUnique({
      where: { id: expense.budgetId! },
      include: { expenses: { where: { isDeleted: false } } },
    });

    if (!budget) {
      return { success: false, error: "Budget not found" };
    }

    const totalExpenses = budget.expenses.reduce(
      (sum, expense) => sum + expense.amount,
      0,
    );
    const remainingLimit = budget.limit - totalExpenses;

    await db.budget.update({
      where: { id: budget.id },
      data: { remainingLimit },
    });

    return { success: true };
  } catch (error) {
    console.error("Error deleting expense:", error);
    return { success: false, error: "Failed to delete expense" };
  }
}

export async function fetchExpenseByCategory(
  userId: string,
  category: string,
): Promise<{
  success: boolean;
  error?: string;
  expenses: {
    id: string;
    category: string;
    description: string;
    amount: number;
    date: Date;
  }[];
}> {
  try {
    const expenses = await db.expense.findMany({
      where: {
        userId,
        category: category === "all" ? undefined : category,
      },
      select: {
        id: true,
        category: true,
        description: true,
        amount: true,
        date: true,
      },
    });
    return { success: true, expenses };
  } catch (error) {
    console.error("Error fetching expenses by category:", error);
    return { success: false, expenses: [], error: "Error fetching expenses." };
  }
}
export async function fetchExpenseHistory(userId: string, budgetId: string) {
  try {
    const expenses = await db.expense.findMany({
      where: {
        userId,
        budgetId,
      },
      select: {
        id: true,
        title: true,
        amount: true,
        category: true,
        transactionDate: true,
        description: true,
      },
    });
    return { success: true, expenses };
  } catch (error) {
    console.error("Error fetching expense history:", error);
    return { success: false, error: "Failed to fetch expense history" };
  }
}
export async function fetchPastTransactionsForCategory(
  userId: string,
  category: string,
) {
  try {
    const transactions = await db.expense.findMany({
      where: {
        userId,
        category: {
          equals: category,
          mode: "insensitive",
        },
      },
      select: {
        amount: true,
        transactionDate: true,
      },
      orderBy: {
        transactionDate: "desc",
      },
      take: 50,
    });
    return { success: true, transactions };
  } catch (error) {
    console.error("Error fetching past transactions:", error);
    return { success: false, error: "Failed to fetch past transactions" };
  }
}
