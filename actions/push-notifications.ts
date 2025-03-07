"use server"
import { getTrendInsightsForBudget } from "@/data/trends-insight";
import { db } from "@/lib/db";
import { PrismaClient, Status } from "@prisma/client";
import { revalidatePath } from "next/cache"
import webpush from "web-push";


if(!process.env.LIVE_DATABASE_URL) {
    console.error("❌ DATABASE_URL is missing! Check your environment variables.");
    process.exit(1);  
}

const prisma = new PrismaClient()


// const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!;
// const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY!;

console.log("VAPID_PUBLIC_KEY:", process.env.VAPID_PUBLIC_KEY);
console.log("VAPID_PRIVATE_KEY:", process.env.VAPID_PRIVATE_KEY);

// console.log("VAPID_PUBLIC_KEY:", process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!);
// console.log("VAPID_PRIVATE_KEY:", process.env.VAPID_PRIVATE_KEY);

webpush.setVapidDetails(
  `mailto:info@websync.com.ng`,
  process.env.VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
);

// webpush.setVapidDetails(
//   `mailto:info@websync.com.ng`,
//   process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
//   process.env.VAPID_PRIVATE_KEY!
// );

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

        revalidatePath("/dashboard")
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


export async function sendPushNotifications() {
    try {
        const today = new Date().getDay();

        const users = await prisma.pushSubscription.findMany({
          where: {isUnsubscribed: false,
            OR: [
                {notificationFrequency: "daily"},
                {notificationFrequency: "weekly", AND: {
                    reminderDay: today
                }},
            ],
          },
          select: {userId: true, endpoint: true, authKey: true, p256dhKey: true},
        });
  
        if(users.length === 0) {
          console.log("No users to notify");
          return;
        }
  
        const payload = JSON.stringify({
          title: "💰 Budget Reminder",
          body: "Don't forget to log your expenses today!",
          icon: '/assets/penny-plan-favicon.png',
          data: {
            url: 'https://www.pennyplan.com.ng/expenses'
          }
        });
  
        for (const user of users) {
          try {
            await webpush.sendNotification(
              {
                endpoint: user.endpoint,
                keys: { auth: user.authKey, p256dh: user.p256dhKey },
              },
              payload
            );
            console.log(`✅ Notification sent to user ${user.userId}`);
          } catch (err: any) {
            if(err.statusCode === 410) {
                console.warn(`❌ Subscription expired for user ${user.userId}. Removing from DB.`)
                await deletedExpiredSubscription(user.userId);
            }  else {
                console.error(`❌ Failed to send notification to user ${user.userId}`, err);
            }
          }
        }
      } catch (error) {
        console.error("Error sending push notifications:", error);
    }
    }
export async function sendNewMonthNotifications() {
    try {
        const today = new Date().getDay();

        const users = await prisma.pushSubscription.findMany({
          where: {isUnsubscribed: false,
            OR: [
                {notificationFrequency: "daily"},
                {notificationFrequency: "weekly", AND: {
                    reminderDay: today
                }},
            ],
            
          },
          select: {userId: true, endpoint: true, authKey: true, p256dhKey: true,},
        });
  
        if(users.length === 0) {
          console.log("No users to notify");
          return;
        }
  
        const payload = JSON.stringify({
          title: "🌟 Welcome to a New Month! 🎉",
          body: "A fresh month brings new opportunities, new goals, and new achievements. Stay positive, stay focused, and make this month amazing! 💪✨",
          icon:`/assets/penny-plan-favicon.png`,
          data: {
            url: "https://www.pennyplan.com.ng/goals"
          },
          timestamp: new Date(new Date().setUTCHours(9, 0, 0, 0)).toISOString(),
        });
  
        for (const user of users) {
          try {
            await webpush.sendNotification(
              {
                endpoint: user.endpoint,
                keys: { auth: user.authKey, p256dh: user.p256dhKey },
              },
              payload
            );
            console.log(`✅ New month notification sent to user  ${user.userId}`);
          } catch (err: any) {
            if(err.statusCode === 410) {
                console.warn(`❌ Subscription expired for user ${user.userId}. Removing from DB.`)
                await deletedExpiredSubscription(user.userId);
            }  else {
                console.error(`❌ Failed to send notification to user ${user.userId}`, err);
            }
          }
        }
      } catch (error) {
        console.error("Error sending push notifications:", error);
    }
}
export async function sendEndOfTheMonthNotifications() {
    try {
        const today = new Date().getDay();

        const users = await prisma.pushSubscription.findMany({
          where: {isUnsubscribed: false,
            OR: [
                {notificationFrequency: "daily"},
                {notificationFrequency: "weekly", AND: {
                    reminderDay: today
                }},
            ],
            
          },
          select: {userId: true, endpoint: true, authKey: true, p256dhKey: true,},
        });
  
        if(users.length === 0) {
          console.log("No users to notify");
          return;
        }
  
        const payload = JSON.stringify({
          title: "🚨 Stay Financially Conscious with PennyPlan",
          body: "You’ve just received your monthly salary,log every expense on PennyPlan to stay on track and save more. Be smart with your finances today!",
          icon:`${process.env.NEXT_PUBLIC_URL}/assets/penny-plan-bg.png`,
          data: {
            url: "https://www.pennyplan.com.ng/expenses"
          },
          timestamp: new Date(new Date().setUTCHours(9, 0, 0, 0)).toISOString(),
        });
  
        for (const user of users) {
          try {
            await webpush.sendNotification(
              {
                endpoint: user.endpoint,
                keys: { auth: user.authKey, p256dh: user.p256dhKey },
              },
              payload
            );
            console.log(`✅ Notification sent to user ${user.userId}`);
          } catch (err: any) {
            if(err.statusCode === 410) {
                console.warn(`❌ Subscription expired for user ${user.userId}. Removing from DB.`)
                await deletedExpiredSubscription(user.userId);
            }  else {
                console.error(`❌ Failed to send notification to user ${user.userId}`, err);
            }
          }
        }
      } catch (error) {
        console.error("Error sending push notifications:", error);
    }
}

    // export async function sendValNotifications() {
    //     try {
    //         const today = new Date().getDay();
    
    //         const users = await prisma.pushSubscription.findMany({
    //           where: { isUnsubscribed: false,
    //             OR: [
    //                 { notificationFrequency: "daily" },
    //                 { notificationFrequency: "weekly", AND: { reminderDay: today } },
    //             ],
    //           },
    //           select: { userId: true, endpoint: true, authKey: true, p256dhKey: true },
    //         });
      
    //         if(users.length === 0) {
    //           console.log("No users to notify");
    //           return;
    //         }
      
    //         const payload = JSON.stringify({
    //           title: "❤️ Happy Valentine's Day! ❤️",
    //           body: "Love your finances the way you love your special one! Stay on top of your budget today. 💰💕",
    //           icon: '/assets/penny-plan-favicon.png'  
    //         });
      
    //         for (const user of users) {
    //           try {
    //             await webpush.sendNotification(
    //               {
    //                 endpoint: user.endpoint,
    //                 keys: { auth: user.authKey, p256dh: user.p256dhKey },
    //               },
    //               payload
    //             );
    //             console.log(`✅ Valentine notification sent to user ${user.userId}`);
    //           } catch (err: any) {
    //             if (err.statusCode === 410) {
    //                 console.warn(`❌ Subscription expired for user ${user.userId}. Removing from DB.`);
    //                 await deletedExpiredSubscription(user.userId);
    //             } else {
    //                 console.error(`❌ Failed to send notification to user ${user.userId}`, err);
    //             }
    //           }
    //         }
    //     } catch (error) {
    //         console.error("Error sending Valentine's Day notifications:", error);
    //     }
// }
    
    
export async function notifyInactiveBudgets() {
        try {
            const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
            const budgets = await prisma.budget.findMany({
                where: {
                   status: 'Pending',
                },

                include: {
                    user: {
                        include: { PushSubscription: true }, 
                    },
                },
            });
          
      
            for (const budget of budgets) {
                const subscription = budget.user.PushSubscription;
                if (!subscription || subscription.length === 0){
                    console.log(`No subscription for budget ${budget.id}`);
                    continue; 
                }

                console.log("Processing budget:", budget.title);
                const payload = JSON.stringify({
                    title: "Don't forget your budget!",
                    body: `You set a budget for ${budget.title}, but haven't created any expenses. Stay on track!`,
                    icon: '/assets/penny-plan-favicon.png'
                });
      
                await Promise.all(subscription.map(async (sub)  => {

                    try {
                        await webpush.sendNotification(
                            {
                                endpoint: sub.endpoint,
                                keys: { auth: sub.authKey, p256dh: sub.p256dhKey },
                            },
                            payload
                        );
                        console.log(`✅ Notification sent for inactive budget: ${budget.title}, ${budget.userId}`);
                    } catch (error) {
                        console.error(`❌ Failed to send notification for budget: ${budget.title}:`, error);
                    }
                }));
            }
        } catch (error) {
            console.error("❌ Error in notifyInactiveBudgets:", error);
        }
 }

export async function notifyFastSpending() {
    try {
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000); 
        const budgets = await prisma.budget.findMany({
            where: {status: 'Ongoing', 
               
            },
            include: {
                expenses: {where: {isDeleted: false}},
                user: { include: { PushSubscription: true } },
            },
            
        });

        const today = new Date();
        for (const budget of budgets) {
            const spent = budget.expenses.reduce((total, expense) => total + expense.amount, 0);
            const start = new Date(budget.startDate);
            const end = budget.endDate ? new Date (budget.endDate): today;
            const daysTotal = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
            const daysElapsed = Math.max(1, Math.ceil((Math.min(today.getTime(), end.getTime()) - start.getTime()) / (1000 * 60 * 60 * 24)));
            const dailyLimit = budget.limit / daysTotal;
            const expectedSpending = dailyLimit * daysElapsed;

            if (spent > expectedSpending * 0.8) {
                const subscription = budget.user.PushSubscription;
                if (!subscription || subscription.length === 0) continue; 

                const payload = JSON.stringify({
                    title: "Spending Alert!",
                    body: `You've spent ${Math.round((spent / budget.limit) * 100)}% of your "${budget.title}" in ${daysElapsed} days. Slow down!`,
                    icon: '/assets/penny-plan-favicon.png',
                    data: {
                        url: "/expenses"
                    }
                });

                for (const sub of subscription) {

                    try {
                        await webpush.sendNotification(
                            {
                                endpoint: sub.endpoint,
                                keys: { auth: sub.authKey, p256dh: sub.p256dhKey },
                            },
                            payload
                        );
                        console.log(`✅ Fast spending alert sent for budget: ${budget.title} (${Math.round((spent / budget.limit) * 100)}% spent)`);
                        
                       
                    } catch (error) {
                        console.error(`❌ Failed to send spending alert for budget: ${budget.title} (ID: ${budget.id}), ${budget.userId}`, error);
                    }
                }
            }
        }
    } catch (error) {
        console.error("❌ Error in notifyFastSpending:", error);
    }
}
    
export async function sendBudgetCompletionNotifications() {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0) 

        const completedBudgets = await prisma.budget.findMany({
            where: {
                status: Status.Completed,
                updatedAt: {
                    gte: today,
                    lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
                },
            },
            include: {
                user: {select: {id: true, name: true}},
                expenses: {where: {isDeleted: false}, select: {amount: true}},
            },
        });

        if (completedBudgets.length === 0) {
            console.log("No budget completed today.");
            return;
        }

        const userSubscriptions = await prisma.pushSubscription.findMany({
            where: {
                userId: {in: completedBudgets.map((budget) => budget.user.id)},
                isUnsubscribed: false,
            },

            select: {userId: true, endpoint: true, authKey: true, p256dhKey: true},
        });

        if (userSubscriptions.length === 0) {
            console.log("No users subscribed to notifications for completed budgets.");
            return; 
        }

        const subscriptionsByUser = userSubscriptions.reduce((acc, sub) => {
            if (!acc[sub.userId]) acc[sub.userId] = [];
            acc[sub.userId].push(sub);
            return acc;
        }, {} as {[key: string]: typeof userSubscriptions});

        for (const budget of completedBudgets) {
            const userId = budget.user.id;
            const userName = budget.user.name || "user";
            const budgetTitle = budget.title || "untitled Budget";

            const insights = getTrendInsightsForBudget(budget);
            const {financialStatus, progress, remainingBalance, insight} = insights
            
            let notificationTitle, notificationBody;
      switch (financialStatus) {
        case "Profitable":
          notificationTitle = `Congratulations ${userName}! You’re Soaring High on Profit!`;
          notificationBody = `Your budget "${budgetTitle}" has just completed its cycle, and you spent ${progress}% of your budget! Saving ${remainingBalance.fixed()}%. Great job!`;
          break;
        case "Average":
          notificationTitle = `Well Done ${userName}! Your Budget is on Track!`;
          notificationBody = `Your budget "${budgetTitle}" has completed, with ${progress}% spent. You’re managing well—keep an eye on expenses to maintain balance.`;
          break;
        case "Loss":
          notificationTitle = `Caution ${userName}! Your Budget is in Loss.`;
          notificationBody = `Your budget "${budgetTitle}" has completed, with ${progress}% spent. Consider adjusting your spending to avoid financial strain.`;
          break;
        case "Critical":
          notificationTitle = `Alert ${userName}! Your Budget is Critical!`;
          notificationBody = `Your budget "${budgetTitle}" has completed, with ${progress}% of your funds spent. Urgent action is needed to regain financial stability.`;
          break;
        default:
          notificationTitle = `Budget Update for you ${userName}`;
          notificationBody = `Your budget "${budgetTitle}" has completed its cycle. Check your insights for details.`;
      }

      const userSubs = subscriptionsByUser[userId] || [];

      const payload = JSON.stringify({
        title: notificationTitle,
        body: notificationBody,
        icon: `${process.env.NEXT_PUBLIC_URL}/assets/penny-plan-favicon.png`,
        data: {
          url: 'https://www.pennyplan.com.ng/trends',
          timestamp: new Date().toISOString(),
        }
      });
      
      for (const subscription of userSubs) {
          try {
            await webpush.sendNotification(
                {
                    endpoint: subscription.endpoint,
                    keys: {auth: subscription.authKey, p256dh: subscription.p256dhKey}
                },
                payload
            );
            console.log(`✅ Notification sent to user ${subscription.userId} for budget ${budgetTitle}`);
          } catch (err: any) {
            if (err.statusCode === 410) {
              console.warn(`❌ Subscription expired for user ${subscription.userId}. Removing from DB.`);
              await deletedExpiredSubscription(subscription.userId);
            } else {
              console.error(`❌ Failed to send notification to user ${subscription.userId}:`, err);
            }
          }
      }


        }
    } catch (error) {
        console.error("Error sending budget completion notifications:", error);
      } finally {
        await prisma.$disconnect();
      }
}
export async function deletedExpiredSubscription(userId: string) {
    try{
        await db.pushSubscription.deleteMany({
            where: {userId},
        });
        console.log(`🗑️ Deleted expired subscription for user ${userId}`);
    }  catch (error) {
        console.error(`⚠️ Error deleting expired subscription for user ${userId}:`, error);
      }
}
