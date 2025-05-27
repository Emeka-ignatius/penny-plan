// app/api/send-test-email/route.ts
import { sendBetaTesterUpdateEmail } from "@/actions/resend-emails";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await sendBetaTesterUpdateEmail();
    return NextResponse.json({ message: "Test email sent successfully." });
  } catch (error) {
    return NextResponse.json({ error: "Failed to send test email." }, { status: 500 });
  }
}