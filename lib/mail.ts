import { Resend } from "resend";
import OnBoardingTemplate from "./email-templates/onboarding";

// const resend = new Resend(process.env.RESEND_API_KEY);
const resend = new Resend('re_34zdpDeA_8BMAgoka6HyogMNNNrsvs2rs');
// const domain = process.env.NEXT_PUBLIC_URL;
const domain = process.env.DOMAIN_URL;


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