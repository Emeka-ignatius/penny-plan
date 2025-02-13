import { sendPushNotifications } from "@/actions/push-notifications";
import { NextResponse } from "next/server";



export async function GET() {
    try {
        await sendPushNotifications();

        return NextResponse.json({ success: true, message: "Notifications sent" });
    } catch (error) {
      console.error("Error sending notifications:", error);
      return NextResponse.json({ success: false, message: "Failed to send notifications" });
    }
}
