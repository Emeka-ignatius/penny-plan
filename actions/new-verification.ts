'use server'
import getUserByEmail from "@/data/user";
import { getVerificationTokenByToken } from "@/data/verification-token";
import { PrismaClient } from "@prisma/client";
import { onBoardingMail } from "@/lib/mail";
import { toast } from "sonner";


const prisma = new PrismaClient();

export const newVerification = async ( token: string) => {
  try{
    const existingToken = await getVerificationTokenByToken(token);

    if(!existingToken) {
      return {error: "Token does not exist"};
    }

    const hasExpired = new Date(existingToken.expires) < new Date();

    if (hasExpired) {
      return {error : "Token has expired"} 
    }

    const existingUser = await getUserByEmail(existingToken.email);

    if (!existingUser) {
      return {error: "Email does not exist!"}
    }
    await prisma.user.update({
      where: {id: existingUser.id},
      data: {
        emailVerified: new Date(),
        email: existingToken.email,
        isVerified: true
      }
    });

    await prisma.verificationToken.delete({
      where: {id: existingToken.id}
    });

    if(existingUser.email && existingUser.name) {
      await onBoardingMail(existingUser.email, existingUser.name);
    } else {
      toast('User email or name not found, cannot send onboarding email')
    }
    
    return { success: "Email verified" };
  } catch (error) {
    console.error(error);
    return {error: 'Unexpected error during verification.'}
  }
    
};