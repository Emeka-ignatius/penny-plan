'use server'
import { db } from "@/lib/db";
import { $Enums } from "@prisma/client";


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
      orderBy: {createdAt: 'desc'},
      take: 5,
    });

    return budgets.map((budget) => ({
      id: budget.id,
      title: budget.name,
      category: budget.title,
      targetAmount: budget.limit,
      currentAmount: budget.totalAmount,
      deadline: budget.endDate.toISOString().split("T")[0],

    }));
  } catch (error ) {
  console.error("Error fetching recent budgets:", error);
  return [];
  }
}
export async function fetchGoalsTableData(userId: string, options = { take: 10, skip: 0 }) {
  try {
    const budgets = await db.budget.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: options.take,
      skip: options.skip,
    });

    return budgets.map((budget) => {
      const progress = Math.min(100, Math.round((budget.totalAmount / budget.limit) * 100))
      return {
      id: budget.id,
      user: budget.name, 
      title: budget.name,
      category: budget.title,
      progress,
      startDate: budget.startDate.toISOString().split("T")[0],
      targetDate: budget.endDate.toISOString().split("T")[0],
      status: budget.totalAmount >= budget.limit ? $Enums.Status['Pending'] : "",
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
export async function fetchTopPerformingGoals(userId: string, limit = 5){
  try {
    const budgets = await db.budget.findMany({
      where: {userId},
      orderBy: {totalAmount:'desc'},
    })

    const topGoals = budgets.map((budget) => ({
      id: budget.id,
      name: budget.name,
      completionRate: Math.min(100, Math.round((budget.totalAmount / budget.limit) * 100)),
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
