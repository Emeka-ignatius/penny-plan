"use server"
import { PrismaClient } from "@prisma/client";
import { revalidatePath } from "next/cache"

const prisma = new PrismaClient()

export async function savePushSubscription (userId: string, subscription: {endpoint: string; keys: {auth: string; p256dh: string}}){
    try {
        const existingSubscription = await prisma.pushSubscription.findUnique({
            where: {userId},
        });

        if(existingSubscription) {
            await prisma.pushSubscription.update({
                where: {userId},
                data: {
                    endpoint: subscription.endpoint,
                    authKey: subscription.keys.auth,
                    p256dhKey: subscription.keys.p256dh,
                    isUnsubscribed: false,
                },
            });
        } else {
            await prisma.pushSubscription.create({
                data: {
                    userId,
                    endpoint: subscription.endpoint,
                    authKey: subscription.keys.auth,
                    p256dhKey: subscription.keys.p256dh,
                    isUnsubscribed: false,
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
    console.error("Error updating subscription:", error);
    return { success: false, error: "Failed to update subscription" };
}
}