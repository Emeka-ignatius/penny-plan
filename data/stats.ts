import { db } from "@/lib/db";
import { $Enums } from "@prisma/client";

export async function getAllBudgetStats (userId: string) {
    try{
      const totalGoals = await db.budget.count({
        where: {userId},
      })
  
      const ongoingGoals = await db.budget.count({
        where: {userId, status: $Enums.Status.Ongoing},
      });
  
      const completedGoals = await db.budget.count({
        where: { userId, status: $Enums.Status.Completed },
      });
      return {
        success: true,
        data: {
          totalGoals,
          ongoingGoals,
          completedGoals,
        },
      };
    } catch (error) {
      console.error('Error fetching total goals',error)
      return { success: false, message: "Failed to fetch goal stats" };
    }
  }