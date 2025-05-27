import { db } from "@/lib/db";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendResetConfirmationEmail(emails: string[]) {
  try {
    const users = await db.user.findMany({
      where: {
        email: {
          in: emails,
        },
      },
      select: {
        email: true,
        name: true,
      },
    });

    if (users.length === 0) {
      console.log("No users found for the provided email addresses.");
      return;
    }

    for (const user of users) {
      await resend.emails.send({
        from: "PennyPlan Team <support@pennyplan.com.ng>",
        to: user.email,
        subject: "PennyPlan Beta Testing: Account Reset Complete – Let’s Start Fresh! 🚀",
        html: `
          <p>Dear ${user.name || "Beta Tester"},</p>
          <p>We’ve completed the account reset for selected beta testers as part of our preparation for the PennyPlan MVP launch. Your account data has been cleared, and you’re now ready to start fresh!</p>

          <h2>Next Steps</h2>
          <p>We’d love for you to:</p>
          <ul>
            <li><strong>Re-Onboard:</strong> Visit <a href="www.pennyplan.com.ng">Our Website</a> and go through the new platform looks.</li>
            <li><strong>Test the Features:</strong> Explore the new features, create budgets, add expenses, and check out the trends page.</li>
            <li><strong>Share Your Feedback:</strong> Let us know your thoughts by replying to this email, filling out our feedback form at <a href="www.pennyplan.com.ng/feedback">Feedback Form</a>, or using the feedback section in the app (under Settings).</li>
          </ul>
          <p>Please submit your feedback by <strong>April 10, 2025</strong> to help us finalize the MVP.</p>

          <p>Thank you again for your continued support—we’re excited to work with you to make PennyPlan the best it can be!</p>

          <p>Warm regards,<br />
          Ignatius EMeka (FUSCO)<br />
          Founder, PennyPlan<br />
          emekaignatius5@gmail.com<br />
          <a href="www.pennyplan.com.ng">Get Onboard Now!</a></p>
        `,
      });
    }

    console.log(`Reset confirmation emails sent successfully to users: ${emails.join(", ")}`);
  } catch (error) {
    console.error("Error sending reset confirmation emails:", error);
    throw new Error("Failed to send reset confirmation emails.");
  }
}