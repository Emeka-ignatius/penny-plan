import { Resend } from "resend";
import OnBoardingTemplate from "./email-templates/onboarding";
import { db } from "./db";

// const resend = new Resend(process.env.RESEND_API_KEY);
const resend = new Resend(process.env.RESEND_API_KEY);
const domain = process.env.NEXT_PUBLIC_URL;


export const onBoardingMail = async (email: string, name: string ) => {
    try {
        await resend.emails.send({
            from: process.env.FROM_EMAIL_ADDRESS!,
            to: email,
            subject: "Welcome To Penny Plan!",
            react: OnBoardingTemplate({name})
        });
        return {success: 'Yeepee! Signed-Up Successfully!'}
    } catch (error) {
        console.error('Error creating account!', error);
        return {error :"Account Creation failed! Try again" };
    }
};
export const sendVerificationMail = async (
    email: string,
    token: string,
) => {
    const confirmLink = `${domain}/new-verification?token=${token}`;

    await resend.emails.send({
        from: process.env.FROM_EMAIL_ADDRESS!,
        to: email,
        subject: 'Confirm your email',
        react: `Click the link to verify your email ${confirmLink}`
    })
}

export async function submitFeedback({
    userId,
    feedback,
    category,
    rating,
  }: {
    userId: string;
    feedback: string;
    category?: string;
    rating?: number;
  }) {
    try {
        await db.feedback.create({
            data: {
            userId,
            description: feedback,
            category,
            rating,
            },
        });

        const {data, error} = await resend.emails.send({
            from: process.env.FROM_EMAIL_ADDRESS!,
            to: "emekaignatius5@gmail.com",
            subject: "New Feedback Submitted",
            html: `
        <p>A new feedback has been submitted:</p>
        <p><strong>User ID:</strong> ${userId}</p>
        <p><strong>Feedback:</strong> ${feedback}</p>
        <p><strong>Category:</strong> ${category || "N/A"}</p>
        <p><strong>Rating:</strong> ${rating || "N/A"}</p>
      `,
        })

        if (error) {
            console.error("Error sending feedback notification email:", error);
            return { success: true, warning: "Feedback saved, but failed to send notification email." };
          }

          return { success: true };

    }  catch (error) {
        console.error("Error submitting feedback:", error);
        throw new Error("Failed to submit feedback.");
      } finally {
        await db.$disconnect();
      }
  }