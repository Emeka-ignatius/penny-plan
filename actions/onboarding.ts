'use server'
import getUserByEmail from '@/data/user';
import { PrismaClient } from '@prisma/client';
import { sendVerificationMail } from '@/lib/mail';
import { generateverificationToken } from '@/lib/token';
import { SignInSchema } from '@/schemas';
import bcrypt from 'bcryptjs';
import { z } from 'zod';


const prisma = new PrismaClient();

export const  OnBoarding = async (values: z.infer<typeof SignInSchema>) => {
    const validatedFields = SignInSchema.safeParse(values);

    if(!validatedFields.success){
        return {error: 'Invalid fields!'};
    }

    const {email, name, password} = validatedFields.data;
    const hashedPassword = await bcrypt.hash(password, 10);

    const existingUser = await getUserByEmail(email);

    if(existingUser) {
        return {error: 'Email already in use!'};
    }

    const verificationToken = await generateverificationToken(email);

    await prisma.user.create({
        data: {
            email,
            name,
            password: hashedPassword,
            role: 'USER',
            verificationToken: verificationToken.token,
            isVerified: false,

        },
    });

    await sendVerificationMail(
        verificationToken.email,
        verificationToken.token
    );

    return {success: 'Confirmation email sent!'}
}
