import { sendResetConfirmationEmail } from "@/actions/send-account-reset-confirmation";
import emailData from "@/data/emails.json";
import { NextResponse } from "next/server";

export async function GET() {
    
  try {
    const emails  = emailData.emails;

    if (!Array.isArray(emails) || emails.length === 0) {
      return NextResponse.json({ error: "A non-empty array of email addresses is required." }, { status: 400 });
    }

    await sendResetConfirmationEmail(emails);
    return NextResponse.json({ message: "Reset confirmation emails sent successfully to specified users." });
  } catch (error) {
    console.error("Error in API route:", error);
    return NextResponse.json({ error: "Failed to send reset confirmation emails." }, { status: 500 });
  }
}