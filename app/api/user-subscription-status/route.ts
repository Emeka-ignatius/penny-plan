import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
  
    if (!userId) {
      return NextResponse.json({ error: "Invalid userId" }, { status: 400 });
    }
  
    try {
      const subscription = await db.pushSubscription.findFirst({
        where: { userId },
      });
  
      if (!subscription) {
        return NextResponse.json({ isSubscribed: false }, { status: 200 });
      }
  
      // Check if subscription is valid (e.g., not expired)
      const isValid = checkSubscriptionValidity(subscription);
      return NextResponse.json({ isSubscribed: isValid }, { status: 200 });
    } catch (error) {
      console.error("Error checking user subscription status:", error);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    } finally {
      await db.$disconnect();
    }
  }
  
  function checkSubscriptionValidity(subscription: any) {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
    if (subscription.lastActive && subscription.lastActive < thirtyDaysAgo) {
      return false; // Expired if inactive for over 30 days
    }
    return true; // Valid if active or recently used
  }