'use server'
import { db } from "@/lib/db";
import { Status } from "@prisma/client";


export async function createBudget(data :{
id: string;
title: string;
name: string;
limit: number;
totalAmount: number;
userId: string;
startDate  : string;
endDate   : string;
})
    {
        try {
        const {title, name, limit, startDate, endDate, totalAmount, id, userId } = data
        console.log("Sending Budget Response:", data, userId)
      const budget = await db.budget.create({
       data: {
        id,
          title,
          name,
          totalAmount,
          limit,
          startDate,
          endDate,
          remainingLimit: limit,
          status: Status.Pending,
          user: {connect: {id: userId}},
  
       }
      })
      return { success: true, budget, message: "Budget created successfully!" }
}
   catch (error) {
    console.error("Error creating budget:", error)
    return { success: false, message: "Failed to create budget.", error }
  }
}
export async function fetchRecentBudgets(userId: string) {
  try {
    const budgets = await db.budget.findMany({
      where: {userId},
      orderBy: {status: 'desc'},
      take: 6,
      include: {expenses : {
        where: {
          isDeleted: false
        }}},
    });

    return budgets.map((budget) => {
      const totalExpenses = budget.expenses.reduce((sum, expense) => sum + expense.amount, 0);

      let progress = 0
      if(budget.status !== 'Pending' && budget.totalAmount > 0) {
        progress = Math.min(
          100,
          Math.round(((budget.totalAmount - budget.remainingLimit) / budget.totalAmount) * 100)
        )
      }
      return {

        id: budget.id,
        title: budget.name,
        category: budget.title,
        targetAmount: budget.limit,
        currentAmount: budget.totalAmount,
        amountLeft: budget.remainingLimit,
        deadline: budget.endDate.toISOString().split("T")[0],
        progress,
        status: budget.status
      }

    });
  } catch (error ) {
  console.error("Error fetching recent budgets:", error);
  return [];
  }
}
export async function fetchGoalsTableData(userId: string, options = { take: 10, skip: 0 }) {
  try {
    const budgets = await db.budget.findMany({
      where: { userId },
      orderBy: { status: 'desc' },
      take: options.take,
      skip: options.skip,
      include: {expenses: {where: {isDeleted: false}}},
    });

    return budgets.map((budget) => {
      const totalExpenses = budget.expenses.reduce((sum, expense) => sum + expense.amount, 0);

      let progress = 0
      if(budget.status !== 'Pending' && budget.totalAmount > 0) {
        progress = Math.min(
          100,
          Math.round(((budget.totalAmount - budget.remainingLimit) / budget.totalAmount) * 100)
        )
      }
      return {
      id: budget.id,
      totalBudget: budget.totalAmount, 
      title: budget.name,
      category: budget.title,
      progress,
      startDate: budget.startDate.toISOString().split("T")[0],
      targetDate: budget.endDate.toISOString().split("T")[0],
      status: budget.status,
      };
    });
  } catch (error) {
    console.error("Error fetching table data:", error);
    return [];
  }
}
export async function updateBudget(budgetId: string, updates: { name?: string; limit?: number; totalAmount?: number }) {
  try {
    const updatedBudget = await db.budget.update({
      where: { id: budgetId },
      data: {
        ...(updates.name && { name: updates.name }),
        ...(updates.limit && { limit: updates.limit }),
        ...(updates.totalAmount && { totalAmount: updates.totalAmount }),
      },
    });

    return {
      success: true,
      message: "Budget updated successfully",
      updatedBudget,
    };
  } catch (error) {
    console.error("Error updating budget:", error);
    return {
      success: false,
      message: "Failed to update budget",
    };
  }
}
export async function fetchTopPerformingBudget(userId: string, limit = 5){
  try {
    const budgets = await db.budget.findMany({
      where: {userId},
      orderBy: {totalAmount:'desc'},
    })

    const topGoals = budgets.map((budget) => ({
      id: budget.id,
      name: budget.name,
      completionRate: ((budget.totalAmount - budget.remainingLimit) / budget.totalAmount) * 100,
    }))
    .sort((a, b) => b.completionRate - a.completionRate)
    .slice(0, limit);

    return {
      success: true,
      message: "Top-performing goals fetched successfully",
      data: topGoals,
    };
  } catch (error){
    console.error("Error fetching top-performing goals:", error);
      return {
        success: false,
        message: "Failed to fetch top-performing goals",
        data: [],
      };
  }

}
export async function updateBudgetLimit(budgetId: string, expenseAmount: number) {
  try {
    const budget = await db.budget.findUnique({
      where: {id: budgetId},
      include: {expenses: true},
    });

    if(!budget) {
        return {success: false, error: 'No budget found!'};
    }

    const {limit, remainingLimit, expenses, status, endDate } = budget;

    const validExpenses = expenses.filter((expense) => expense.amount !== expenseAmount);

      // Calculate total expenses excluding the new expense
      const existingExpenses = validExpenses.reduce((sum, expense) => sum + expense.amount, 0);
      console.log("Filtered Existing Expenses:", existingExpenses);

      // Calculate new total expenses including the new expense amount
      const totalExpenses = existingExpenses + expenseAmount;
      console.log("Expense Amount:", expenseAmount);
      console.log("Total Expenses (Including New):", totalExpenses);

      // Calculate new remaining limit
      const newRemainingLimit = Math.max(0, limit - totalExpenses);
      console.log("Budget Limit:", limit);
      console.log("New Remaining Limit:", newRemainingLimit);
    
    let updatedStatus = status;

    if (status === "Pending" && totalExpenses > 0) {
      updatedStatus = "Ongoing";
    }
    if (newRemainingLimit === 0 || new Date() >= new Date(endDate)) {
      updatedStatus = "Completed";
    }

    console.log("Updating budget:", {
      budgetId,
      previousRemainingLimit: remainingLimit,
      ExpenseAmount: expenseAmount,
      NewRemainingLimit: newRemainingLimit,
      updatedStatus,
    });

    
      const updateBudget = await db.budget.update({
        where: {id: budgetId},
        data: {
          remainingLimit: newRemainingLimit,
          status: updatedStatus,
        },
      });
      return {success: true, budget: updateBudget}
    }
   catch (error) {
    console.error("Error updating budget limit:", error);
    return { success: false, error: "Failed to update budget limit" };
  }
}

export async function getBudgetByUserId(userId: string) {
  const budget = await db.budget.findFirst({
    where: {userId}
  });
  return budget ? budget.id : null;
}   

export async function getBudgetDetails(budgetId: string) {
  try {
    const budget = await db.budget.findUnique({
      where: {id: budgetId},
      include: {
        expenses: true,
      },
    });
    
    if(!budget){
      return {name: "Unknown Budget", expenseCount: 0};
    }
    
    return {
      name: budget.title,
      expenseCount: budget.expenses.length
    };
  }catch (error) {
    console.error("Error fetching budget details:", error);
    return {name: "Unknown Budget", expenseCount: 0};
  } 
}