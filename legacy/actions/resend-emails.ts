// actions/send-email.ts
import { db } from "@/lib/db";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendBetaTesterUpdateEmail() {
  try {
    const users = await db.user.findMany({
      select: {
        email: true,
        name: true,
      },
    });

    for (const user of users) {
      await resend.emails.send({
        from: "PennyPlan Team<support@pennyplan.com.ng>",
        to: user.email,
        subject: "Introducing AI Powered Automation: New Features & A Fresh Start for Beta Testing! 🚀",
        html: `
          <p>Dear ${user.name || "Beta Tester"},</p>
          <p>I hope this email finds you well! First and foremost, I want to thank you for being a part of the PennyPlan beta testing community. Your support and feedback have been invaluable in helping us shape the platform, and we’re thrilled to share some exciting updates with you.</p>

          <h2>What’s New in PennyPlan</h2>
          <p>We’ve been hard at work adding new features and improvements to make PennyPlan even better. Here’s what’s new in this update:</p>
          <ul>
            <li><strong>Enhanced Trends Page:</strong> Dive into your spending habits with updated visualizations, including:
              <ul>
                <li>A line chart showing the progression of budget creation over time.</li>
                <li>A pie chart displaying the distribution of your top budget categories.</li>
                <li>A bar chart comparing total spending across your budgets.</li>
              </ul>
            </li>
            <li><strong>Improved New User Onboarding:</strong> We’ve revamped the onboarding experience for new users, including a guided budget creation process and a prompt to add their first expense right after setting up a budget.</li>
            <li><strong>Better Error Handling:</strong> We’ve added more robust error messages and loading states to ensure a smoother experience across the platform.</li>
            <li><strong>Performance Optimizations:</strong> Faster data fetching and improved reliability for key metrics and charts.</li>
          </ul>
          <p>These updates are now live, and we’re excited for you to explore them!</p>

          <h2>A Fresh Start: Account Reset for Testing</h2>
          <p>To ensure that all the new features—especially the revamped onboarding flow—work seamlessly, we need to test the platform as if you’re a new user. To do this, we’ll be resetting all beta tester accounts, which means your current account data (budgets, expenses, etc.) will be deleted. Don’t worry—this is a standard part of the beta testing process, and it will allow us to validate the new user experience from scratch.</p>

          <p><strong>What This Means for You:</strong></p>
          <ul>
            <li><strong>Account Reset Date:</strong> We’ll be resetting all accounts on <strong>April 1, 2025</strong>. You’ll receive a confirmation email once the reset is complete.</li>
            <li><strong>Re-Onboarding:</strong> After the reset, we’d love for you to sign up again as a new user and go through the onboarding process. This will help us ensure everything works as expected.</li>
            <li><strong>Testing the Platform:</strong> Once you’ve re-onboarded, please explore the new features, create budgets, add expenses, and check out the trends page. We’d love to hear your thoughts on the experience!</li>
          </ul>

          <h2>Share Your Feedback</h2>
          <p>Your feedback is crucial as we prepare to launch the PennyPlan MVP. After testing the platform, please share your observations, opinions, and any issues you encounter. You can send your feedback to us</p>
          
          <p>We’d appreciate it if you could submit your feedback by <strong>April 10, 2025</strong>. This will give us enough time to address any issues before the official MVP launch.</p>

          <h2>What’s Next</h2>
          <p>With your help, we’re aiming to finalize the MVP and launch PennyPlan to a wider audience soon. Your participation in this beta testing phase is helping us build a better product, and we’re incredibly grateful for your support.</p>

          <p>If you have any questions or concerns about the account reset or the new features, please don’t hesitate to reach out by replying to this email. We’re here to help!</p>

          <p>Thank you again for being a part of the PennyPlan journey. We can’t wait to hear your thoughts on the updates and work together to make PennyPlan the best it can be! 🚀</p>

          <p>Warm regards,<br />
          Ignatius Emeka (fusco)<br />
          Founder, PennyPlan<br />
          emekaignatius5@gmail.com<br />
          <a href="www.pennyplan.com.ng">Visit PennyPlan Website</a></p>
        `,
      });
    }
    console.log("Emails sent successfully to all beta testers.", users);
  } catch (error) {
    console.error("Error sending emails:", error);
    throw new Error("Failed to send emails to beta testers.");
  }
}