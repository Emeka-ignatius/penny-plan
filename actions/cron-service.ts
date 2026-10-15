'use server'
import { db } from '@/lib/db';
import cron from 'node-cron';



cron.schedule('0 0 * * *', async() => {
    console.log("Running scheduled task..");

    try {
        await db.budget.updateMany({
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
