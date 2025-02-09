"use server"
import { PrismaClient } from "@prisma/client";
import { revalidatePath } from "next/cache"

const prisma = new PrismaClient()

export async function savePushSubscription (userId: string, subcription: {endpoint: string; keys: {auth: string; p256dh: string}}){
    try {
        const existingSubscription = await prisma.pushSubscription.findUnique({
            where: {userId},
        });

        if(existingSubscription) {
            await prisma.pushSubscription.update({
                where: {userId},
                data: {
                    endpoint: subcription.endpoint,
                    authKey: subcription.keys.auth,
                    p256dhKey: subcription.keys.p256dh,
                },
            });
        } else {
            await prisma.pushSubscription.create({
                data: {
                    userId,
                    endpoint: subcription.endpoint,
                    authKey: subcription.keys.auth,
                    p256dhKey: subcription.keys.p256dh,
                },
            });
        }

        revalidatePath("/")
        return { success: true, message: "Subscription saved successfully" };
    } catch (error) {
        console.error("Error saving subscription:", error);
        return { success: false, message: "Failed to save subscription" };
      }
}


// export async function removePushSubscription(endpoint: string) {
//   try {
//     await prisma.pushSubscription.deleteMany({
//       where: { endpoint },
//     });

//     return { success: true, message: "Subscription removed successfully" };
//   } catch (error) {
//     console.error("Error removing subscription:", error);
//     return { success: false, message: "Failed to remove subscription" };
//   }
// }


export async function removePushSubscription(
    endpoint: string
) {
 try {
    const subscription = await prisma.pushSubscription.findUnique({
        where: {endpoint},
        select: {isUnsubscribed: true, id: true}
    })

    if(!subscription) {
        return {success: false, error: "Subscription not found"};
    }

    await prisma.pushSubscription.update({
        where: {endpoint},
        data: {isUnsubscribed: true}
    });

    return {success: true, message: 'Subscription removed successfully'};
 } catch (error) {
    console.error("Error updating subcription:", error);
    return { success: false, error: "Failed to update subscription" };
}
}