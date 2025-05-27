// actions/send-email.ts
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendBetaTesterUpdateEmail() {
  try {
    // Test with a single email
    const testUser = { email: "emekaignatius5@gmail.com", name: "Test User" };

    await resend.emails.send({
      from: "PennyPlan <support@pennyplan.com.ng>",
      to: testUser.email,
      subject: "Exciting PennyPlan Update: New Features & A Fresh Start for Beta Testing! 🚀",
      html: `
        <p>Dear ${testUser.name || "Beta Tester"},</p>
        <p>This is a test email to ensure the email-sending functionality works.</p>
        <p>If you receive this, the setup is working correctly!</p>
        <p>Best regards,<br />Ignatius Emeka</p>
      `,
    });

    console.log("Test email sent successfully to", testUser.email);
  } catch (error) {
    console.error("Error sending test email:", error);
    throw new Error("Failed to send test email.");
  }
}