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

    return activities.map((activity: {
        action: string;
        details: string;
        timestamp: Date;
        user?: { name: string | null };
    }) => ({
        user: activity.user?.name || 'Unknown User' ,
        description: `${activity.action} ${activity.details}`,
        date: activity.timestamp.toISOString().split("T")[0],
    }))
}