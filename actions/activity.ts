import { db } from "@/lib/db";

export async function getRecentActivities() {
    const activities = await db.activity.findMany({
        select: {
            action: true,
            details: true,
            user: {
              select: { name: true },
            },
            timestamp: true,
          },
        orderBy: {
            timestamp: 'desc',
        },
        take: 5,
    });

    return activities.map((activity) => ({
        user: activity.user.name || 'Unknown User' ,
        description: `${activity.action} ${activity.details}`,
        date: activity.timestamp.toISOString().split("T")[0],
    }))
}