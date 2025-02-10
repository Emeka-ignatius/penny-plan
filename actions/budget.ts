'use server'

import { db } from "@/lib/db";
import { Budget, Expense, Status } from "@/prisma/generated/client";

// import { Budget, PrismaClient, Status } from "@prisma/client";

// const prisma = new PrismaClient();
type BudgetWithExpenses = Budget & {
  expenses: Expense[];
};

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
    const budgets: BudgetWithExpenses[] = await db.budget.findMany({
      where: {userId},
      orderBy: {status: 'asc'},
      take: 6,
      include: {expenses : {
        where: {
          isDeleted: false
        }}},
    });

    return budgets.map((budget) => {
      const totalExpenses = budget.expenses.reduce((sum, expense) => sum + expense.amount, 0);

      let status = budget.status;
      if(totalExpenses === 0) {
        status = 'Pending';
      } else if (budget.remainingLimit === 0 || new Date() >= new Date(budget.endDate)){
        status = 'Completed';
      } else {
        status = 'Ongoing'
      }

      let progress = 0
      if(status !== 'Pending' && budget.totalAmount > 0) {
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
        status
      }

    });
  } catch (error ) {
  console.error("Error fetching recent budgets:", error);
  return [];
  }
}
export async function  fetchGoalsTableData(
  userId: string, 
  fields?: string[]
) {
  try {
    const budgets = await db.budget.findMany({
      where: { userId },
      orderBy: { status: 'asc' },
      include: {expenses: {where: {isDeleted: false}}},
    });

    return budgets.map((budget) => {
      const totalExpenses = budget.expenses.reduce((sum, expense) => sum + expense.amount, 0);

      let status = budget.status;
      if(status !== 'Completed') {

        if(totalExpenses === 0) {
          status = 'Pending';
        } else if (budget.remainingLimit === 0 || new Date() >= new Date(budget.endDate)){
          status = 'Completed';
        } else {
          status = 'Ongoing'
        }
      }

      let progress = 0
      if( totalExpenses > 0 && status !== 'Pending' && budget.totalAmount > 0) {
        progress = Math.min(
          100,
          Math.round(((budget.totalAmount - budget.remainingLimit) / budget.totalAmount) * 100)
        )
      }
      return {
      id: budget.id,
      totalBudget: budget.totalAmount, 
      limit: budget.limit,
      title: budget.name,
      category: budget.title,
      progress,
      startDate: budget.startDate.toISOString().split("T")[0],
      targetDate: budget.endDate.toISOString().split("T")[0],
      status
      };
    });
  } catch (error) {
    console.error("Error fetching table data:", error);
    return [];
  }
}
export async function  updateBudget(data: Partial<Budget>): Promise< {
  success: boolean;
  updateBudget?: Budget;
  error?: string;
  message?: string;
 }> {
  try {
    const {id, ...updateFields} = data;
    if(!id) throw new Error("Budget ID is required");

    const updateBudget = await db.budget.update({
      where: { id },
      data: updateFields
    });

    return {success: true, message: "Budget updated successfully", updateBudget};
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

export async function fetchTopPerformingBudget(userId: string, limit = 5){
  try {
    const budgets = await db.budget.findMany({
      where: {userId },
      orderBy: {totalAmount:'desc'},
      include: {expenses: {where: {isDeleted: false}}}
    })

    const topGoals = budgets.map((budget) => {
      const totalExpenses = budget.expenses.reduce((sum, expense) => sum + expense.amount, 0);
      const adjustedRemainingLimit = Math.max(0, budget.totalAmount - totalExpenses);
      const completionRate = ((budget.totalAmount - adjustedRemainingLimit) / budget.totalAmount) * 100;
      
      return{
      id: budget.id,
      name: budget.name,
      completionRate,
    }})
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
      include: {expenses: {where: {isDeleted: false}}},
    });

    if(!budget) {
        return {success: false, error: 'No budget found!'};
    }

    const {limit, remainingLimit, expenses, status, endDate } = budget;

    const validExpenses = expenses.filter((expense) => !expense.isDeleted && expense.amount !== expenseAmount);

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
    if (existingExpenses === 0) {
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
        expenses: {where: {isDeleted: false}},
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

export async function getTopBudgetCategories(userId?: string) {
  const categories = await db.budget.groupBy({
    by: ['title'],
    where: {userId},
    _sum: {
      totalAmount: true,
    },
    orderBy: {
      _sum: {
        totalAmount: 'desc',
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
    where: {userId}
  })
  return budget
}

export async function fetchRemainingBudget(categoryId: string) {
  try {
    const budget = await db.budget.findUnique({
      where: { id: categoryId,  },
      select: { remainingLimit: true,
        expenses: {
          where:{isDeleted: false},
          select: {amount: true}
        }
       },
    });

    if (!budget) {
      return { success: false, error: "Budget not found" };
    }

    
    return { success: true, remainingLimit: budget.remainingLimit };
  } catch (error) {
    console.error("Error fetching remaining budget:", error);
    return { success: false, error: "An error occurred while fetching budget data" };
  }
}
