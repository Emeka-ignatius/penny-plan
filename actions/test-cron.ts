'use server'
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
export async function testCronJob() {
    console.log("Manually running scheduled task...");

    try {
        await prisma.budget.updateMany({
            where: {
                endDate: { lte: new Date() },
                status: { not: "Completed" },
            },
            data: { status: 'Completed' },
        });

        console.log(`Updated budget to completed.`);
        return "Test successful!";
    } catch (error) {
        console.error("Error updating budget:", error);
        return "Test failed!";
    }
}
