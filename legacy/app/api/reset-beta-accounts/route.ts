import { NextResponse } from "next/server";
import betaTestersReset from "../../../actions/beta-testers-reset";
import emailData from "../../../data/emails.json";

export async function GET() {
  try {
    const emails  = emailData.emails;

    if (!Array.isArray(emails) || emails.length === 0) {
      return NextResponse.json({ error: "A non-empty array of email addresses is required." }, { status: 400 });
    }

    await betaTestersReset(emails);
    return NextResponse.json({ message: "Beta accounts reset successfully for specified users." });
  } catch (error) {
    console.error("Error in API route:", error);
    return NextResponse.json({ error: "Failed to reset beta accounts." }, { status: 500 });
  }
}