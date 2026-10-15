// activity-table.tsx is a client component and imports this module, so without
// "use server" Next bundles it - and Prisma - into the browser bundle.
'use server'
import { db } from "@/lib/db";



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

    // console.log("Fetched activities:", activities);
    return activities.map((activity: any) => ({
        id: activity.id,
        user: activity.user?.name || 'Unknown User' ,
        description: `${activity.action} ${activity.details}`,
        date: activity.timestamp.toISOString().split("T")[0],
    }));
}