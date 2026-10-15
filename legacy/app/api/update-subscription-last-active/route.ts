import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    const { endpoint } = await req.json();
  
    if (!endpoint) {
      return NextResponse.json({ error: "Invalid endpoint" }, { status: 400 });
    }
  
    try {
      await db.pushSubscription.update({
        where: { endpoint },
        data: { lastActive: new Date() },
      });
  
      return NextResponse.json({ success: true }, { status: 200 });
    } catch (error) {
      console.error("Error updating subscription last active:", error);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    } finally {
      await db.$disconnect();
    }
  }