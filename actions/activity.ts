import { db } from "@/lib/db";
import { Activity } from "@prisma/client";

export async function getRecentActivities() {
    const activities = await db.activity.findMany({
        select: {
            id: true,
            action: true,
            details: true,
            userId: true,
            timestamp: true,
            user: {
              select: { name: true },
            },
          },
        orderBy: {
            timestamp: 'desc',
        },
        take: 5,
    });

    return activities.map((activity) => ({
        user: activity.user?.name || 'Unknown User' ,
        description: `${activity.action} ${activity.details}`,
        date: activity.timestamp.toISOString().split("T")[0],
    }))
}