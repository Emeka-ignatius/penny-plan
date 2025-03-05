import { PrismaClient } from "@prisma/client";


const prisma = new PrismaClient();

export async function getRecentActivities() {
    const activities = await prisma.activity.findMany({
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