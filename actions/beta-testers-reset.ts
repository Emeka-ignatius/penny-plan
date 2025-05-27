import { db } from '@/lib/db'
import emailData from '@/data/emails.json'


export default async function betaTestersReset(emails: string[] = emailData.emails) {
  try {

    if(!emails || !Array.isArray(emails) || emails.length === 0) {
        console.log("A non-empty array of email addresses is required.");
        return;
    }

    const users = await db.user.findMany({
        where: {
            email: {
                in: emails,
            },
        },
        select:{
            id: true,
        },
    });

    const userIds = users.map((user) => user.id);

    if(userIds.length === 0) {
        console.log("No users found for the provided email addresses.");
      return;
    }

    await db.$transaction([
        db.expense.deleteMany({
            where: {
                budget:{
                    userId: {
                        in: userIds,
                    },
                },
            },
        }),
        db.budget.deleteMany({
            where: {
                userId: {
                    in: userIds,
                },
            },
        }),
        db.activity.deleteMany({
            where:{
                userId: {
                    in: userIds,
                },
            },
        }),
    ]);
    console.log(`Beta tester accounts reset successfully for users: ${emails.join(", ")}`);
  } catch (error) {
    console.error("Error resetting beta accounts:", error);
    throw new Error("Failed to reset beta accounts.");
  } finally {
    await db.$disconnect();
  }
}
