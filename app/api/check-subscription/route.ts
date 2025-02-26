import { db } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export default async function handler(req: NextRequest) {
    const { searchParams } = new URL(req.url!);
    const endpoint = searchParams.get("endpoint");
  
    if (!endpoint) {
      return NextResponse.json({ error: "Invalid endpoint" }, { status: 400 });
    }
  
    try {
      const subscription = await db.pushSubscription.findFirst({
        where: { endpoint },
      });
  
      if (!subscription) {
        return NextResponse.json({ valid: false, error: "Subscription not found" }, { status: 404 });
      }
  
      // Check if subscription is valid (e.g., not expired)
      const isValid = checkSubscriptionValidity(subscription);
      return NextResponse.json({ valid: isValid }, { status: 200 });
    } catch (error) {
      console.error("Error checking subscription:", error);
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
