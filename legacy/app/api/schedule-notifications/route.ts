import { sendPushNotifications } from "@/actions/push-notifications";
import { NextResponse } from "next/server";

let lastRequestTime = 0;
const REQUEST_INTERVAL = 60000;

export async function GET() {
  const now = Date.now();

  if(now - lastRequestTime < REQUEST_INTERVAL) {
    return NextResponse.json({
      success: false,
      message: "Too many requests, please try again later.",
    }, {status: 429});
  }
  lastRequestTime = now;
  
    try {
        await sendPushNotifications();

        return NextResponse.json({ success: true, message: "Notifications sent" });
    } catch (error) {
      console.error("Error sending notifications:", error);
      return NextResponse.json({ success: false, message: "Failed to send notifications" });
    }
}
