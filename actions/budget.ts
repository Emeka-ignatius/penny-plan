"use server";
import { db } from "@/lib/db";
import { Budget, Prisma, Status } from "@/prisma/generated/prisma/client";
import { format } from "date-fns";

export async function createBudget(data: {
  id: string;
  title: string;
  name: string;
  limit: number;
  totalAmount: number;
  userId: string;
  startDate: string;
  endDate: string;
}) {
  try {
    const { title, name, limit, startDate, endDate, totalAmount, id, userId } =
      data;
    const trimmedTitle = title.trim();
    console.log("Sending Budget Response:", data, userId);
    const budget = await db.budget.create({
      data: {
        id,
        title: trimmedTitle,
        name,
        totalAmount,
        limit,
        startDate,
        endDate,
        remainingLimit: limit,
        status: Status.Pending,
        user: { connect: { id: userId } },
      },
    });

    await db.activity.create({
      data: {
        id: id,
        action: "Created Budget",
        details: `called ${data.name} (${data.title})`,
        userId,
        timestamp: new Date(),
      },
    });
    return { success: true, budget, message: "Budget created successfully!" };
  } catch (error) {
    console.error("Error creating budget:", error);
    return { success: false, message: "Failed to create budget.", error };
  }
}
function calculateBudgetStatusAndProgress(
  budget: Budget,
  totalExpenses: number,
): { status: string; progress: number } {
  let status = budget.status;

  if (totalExpenses === 0) {
    status = "Pending";
  } else if (
    budget.remainingLimit === 0 ||
    new Date() >= new Date(budget.endDate)
  ) {
    status = "Completed";
  } else {
    status = "Ongoing";
  }

  let progress = 0;
  if (status !== "Pending" && budget.limit > 0) {
    progress = Math.min(100, Math.round((totalExpenses / budget.limit) * 100));
  }
  return { status, progress };
}
export async function fetchRecentBudgets(userId: string) {
  try {
    const budgets = await db.budget.findMany({
      where: { userId },
      orderBy: { status: "asc" },
      take: 6,
      include: {
        expenses: {
          where: {
            isDeleted: false,
          },
        },
      },
    });

    return budgets.map(
      (
        budget: Budget & { expenses: { amount: number; isDeleted: boolean }[] },
      ) => {
        const totalExpenses = budget.expenses.reduce(
          (sum, expense) => sum + expense.amount,
          0,
        );
        const { status, progress } = calculateBudgetStatusAndProgress(
          budget as Budget,
          totalExpenses,
        );

        return {
          id: budget.id,
          title: budget.name,
          category: budget.title,
          targetAmount: budget.limit,
          currentAmount: budget.totalAmount,
          amountLeft: budget.remainingLimit,
          deadline: format(budget.endDate, "yyyy-MM-dd"),
          progress,
          status,
        };
      },
    );
  } catch (error) {
    console.error("Error fetching recent budgets:", error);
    throw new Error(
      "Failed to fetch recent budgets: " +
        (error instanceof Error ? error.message : String(error)),
    );
  }
}
export async function fetchGoalsTableData(userId: string, fields?: string[]) {
  try {
    const budgets = await db.budget.findMany({
      where: { userId },
      orderBy: { status: "asc" },
      include: { expenses: { where: { isDeleted: false } } },
    });

    return budgets.map(
      (
        budget: Budget & { expenses: { amount: number; isDeleted: boolean }[] },
      ) => {
        const totalExpenses = budget.expenses.reduce(
          (sum, expense) => sum + expense.amount,
          0,
        );
        const { status, progress } = calculateBudgetStatusAndProgress(
          budget as Budget,
          totalExpenses,
        );

        return {
          id: budget.id,
          totalBudget: budget.totalAmount,
          limit: budget.limit,
          title: budget.name,
          category: budget.title,
          progress,
          startDate: format(budget.startDate, "yyyy-MM-dd"),
          targetDate: format(budget.endDate, "yyyy-MM-dd"),
          status,
        };
      },
    );
  } catch (error) {
    console.error("Error fetching table data:", error);
    throw new Error(
      "Failed to fetch table data: " +
        (error instanceof Error ? error.message : String(error)),
    );
  }
}
export async function updateBudget(data: Partial<Budget>): Promise<{
  success: boolean;
  updateBudget?: Budget;
  error?: string;
  message?: string;
}> {
  try {
    const { id, userId, ...updateFields } = data;
    if (!id) throw new Error("Budget ID is required");
    if (!userId) throw new Error("User ID is required");

    const updateBudget = await db.budget.update({
      where: { id },
      data: updateFields,
    });

    await db.activity.create({
      data: {
        id: id,
        action: "Created Budget",
        details: `called ${data.name} (${data.title})`,
        userId: userId,
        timestamp: new Date(),
      },
    });

    return {
      success: true,
      message: "Budget updated successfully",
      updateBudget,
    };
  } catch (error) {
    console.error("Error updating budget:", error);
    return {
      success: false,
      message: "Failed to update budget",
    };
  }
}

// export async function deletedBudget(id: string): Promise<{success: boolean; error?: string}>{
//   try {
//     const budget = await db.budget.findUnique({
//       where: {id},
//       select: {id: true}
//     });

//     if(!budget) {
//       return {success: true, error: "Budget not found"};
//     }

//   }
// }

export async function fetchTopPerformingBudget(userId: string, limit = 5) {
  try {
    const budgets = await db.budget.findMany({
      where: { userId },
      orderBy: { totalAmount: "desc" },
      include: { expenses: { where: { isDeleted: false } } },
    });

    const topGoals = budgets
      .map((budget) => {
        const totalExpenses = budget.expenses.reduce(
          (sum, expense) => sum + expense.amount,
          0,
        );
        const adjustedRemainingLimit = Math.max(
          0,
          budget.totalAmount - totalExpenses,
        );
        const completionRate =
          ((budget.totalAmount - adjustedRemainingLimit) / budget.totalAmount) *
          100;

        return {
          id: budget.id,
          name: budget.name,
          completionRate,
        };
      })
      .sort((a, b) => b.completionRate - a.completionRate)
      .slice(0, limit);

    return {
      success: true,
      message: "Top-performing goals fetched successfully",
      data: topGoals,
    };
  } catch (error) {
    console.error("Error fetching top-performing goals:", error);
    return {
      success: false,
      message: "Failed to fetch top-performing goals",
      data: [],
    };
  }
}
export async function updateBudgetLimit(
  budgetId: string,
  expenseAmount: number,
  // Pass the active transaction client so no second connection is opened.
  // When the new expense is already created inside that transaction, pass 0
  // as expenseAmount, since it is counted in the read below.
  client: Prisma.TransactionClient = db,
) {
  try {
    const budget = await client.budget.findUnique({
      where: { id: budgetId },
      include: { expenses: { where: { isDeleted: false } } },
    });

    if (!budget) {
      return { success: false, error: "No budget found!" };
    }

    const { limit, remainingLimit, expenses, status, endDate } = budget;

    // const validExpenses = expenses.filter((expense) => !expense.isDeleted && expense.amount !== expenseAmount);

    // Calculate total expenses excluding the new expense
    // const existingExpenses = validExpenses.reduce((sum, expense) => sum + expense.amount, 0);
    // console.log("Filtered Existing Expenses:", existingExpenses);

    // Calculate new total expenses including the new expense amount
    const totalExpenses =
      expenses.reduce((sum, expense) => sum + expense.amount, 0) +
      expenseAmount;
    console.log("Total Expenses (Including New):", totalExpenses);

    // Calculate new remaining limit
    const newRemainingLimit = Math.max(0, limit - totalExpenses);
    console.log("Budget Limit:", limit);
    console.log("New Remaining Limit:", newRemainingLimit);

    let updatedStatus = status;
    if (totalExpenses === 0) {
      updatedStatus = "Pending";
    } else if (newRemainingLimit === 0 || new Date() >= new Date(endDate)) {
      updatedStatus = "Completed";
    } else {
      updatedStatus = "Ongoing";
    }

    console.log("Updating budget:", {
      budgetId,
      previousRemainingLimit: remainingLimit,
      ExpenseAmount: expenseAmount,
      NewRemainingLimit: newRemainingLimit,
      updatedStatus,
    });

    const updateBudget = await client.budget.update({
      where: { id: budgetId },
      data: {
        remainingLimit: newRemainingLimit,
        status: updatedStatus,
      },
    });
    return { success: true, budget: updateBudget };
  } catch (error) {
    console.error("Error updating budget limit:", error);
    return { success: false, error: "Failed to update budget limit" };
  }
}

export async function getBudgetByUserId(userId: string) {
  const budget = await db.budget.findFirst({
    where: { userId },
  });
  return budget ? budget.id : null;
}

export async function getBudgetDetails(budgetId: string) {
  try {
    const budget = await db.budget.findUnique({
      where: { id: budgetId },
      include: {
        expenses: { where: { isDeleted: false } },
      },
    });

    if (!budget) {
      return { name: "Unknown Budget", expenseCount: 0 };
    }

    return {
      name: budget.title,
      expenseCount: budget.expenses.length,
    };
  } catch (error) {
    console.error("Error fetching budget details:", error);
    return { name: "Unknown Budget", expenseCount: 0 };
  }
}

export async function getTopBudgetCategories(userId?: string) {
  const categories = await db.budget.groupBy({
    by: ["title"],
    where: { userId },
    _sum: {
      totalAmount: true,
    },
    orderBy: {
      _sum: {
        totalAmount: "desc",
      },
    },
    take: 5,
  });

  return categories.map((item) => ({
    name: item.title,
    value: item._sum.totalAmount || 0,
  }));
}

export async function getBudgetById(userId: string) {
  const budget = await db.budget.findMany({
    where: { userId },
  });
  return budget;
}

export async function fetchRemainingBudget(categoryId: string) {
  try {
    const budget = await db.budget.findUnique({
      where: { id: categoryId },
      select: {
        remainingLimit: true,
        expenses: {
          where: { isDeleted: false },
          select: { amount: true },
        },
      },
    });

    if (!budget) {
      return { success: false, error: "Budget not found" };
    }

    return { success: true, remainingLimit: budget.remainingLimit };
  } catch (error) {
    console.error("Error fetching remaining budget:", error);
    return {
      success: false,
      error: "An error occurred while fetching budget data",
    };
  }
}

// const transportBudget = await db.budget.findFirst({
//   where: { userId: "cm73kn3yi0001js03ogzvgdd5", title: "Transport" },
//   include: { expenses: { where: { isDeleted: false } } },
// });

// if (transportBudget) {
//   const totalExpenses = transportBudget.expenses.reduce((sum, expense) => sum + expense.amount, 0);
//   console.log({
//     totalAmount: transportBudget.totalAmount,
//     limit: transportBudget.limit,
//     remainingLimit: transportBudget.remainingLimit,
//     totalExpenses,
//     progress: Math.round((totalExpenses / transportBudget.limit) * 100) || 0,
//   });
// }

async function fixRemainingLimits() {
  const budgets = await db.budget.findMany({
    include: { expenses: { where: { isDeleted: false } } },
  });

  for (const budget of budgets) {
    const totalExpenses = budget.expenses.reduce(
      (sum, expense) => sum + expense.amount,
      0,
    );
    const newRemainingLimit = Math.max(0, budget.limit - totalExpenses);

    if (newRemainingLimit !== budget.remainingLimit) {
      await db.budget.update({
        where: { id: budget.id },
        data: { remainingLimit: newRemainingLimit },
      });
      console.log(
        `Updated ${budget.title} remainingLimit to ${newRemainingLimit}`,
      );
    }
  }
}

fixRemainingLimits().then(() => db.$disconnect());

export async function fetchBugdgetDetails(budgetId: string) {
  try {
    const budget = await db.budget.findUnique({
      where: { id: budgetId },
      select: { limit: true, remainingLimit: true },
    });
    return { success: true, budget };
  } catch (error) {
    console.error("Error fetching budget details:", error);
    return { success: false, error: "Failed to fetch budget details" };
  }
}
