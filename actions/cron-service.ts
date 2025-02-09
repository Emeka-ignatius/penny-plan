'use server'
import { PrismaClient } from '@prisma/client';
import cron from 'node-cron';


const prisma = new PrismaClient();

cron.schedule('0 0 * * *', async() => {
    console.log("Running scheduled task..");

    try {
        await prisma.budget.updateMany({
            where: {
                endDate: {lte: new Date()},
                status: {not: "Completed"},
            },
            data: {status: 'Completed'},
        });
        console.log("Updated budget to completed.");
    } catch (error) {
        console.error("Error updating budget:", error);
    }
});
