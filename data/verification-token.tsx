import { PrismaClient } from '@prisma/client';


const prisma = new PrismaClient();
export const revalidate = 0;

export const getVerificationTokenByToken = async (token: string) => {
	try {
		const verificationToken = await prisma.verificationToken.findUnique({
			where: { token },
		});
		return verificationToken;
	} catch {
		return;
	}
};
export const getVerificationTokenByEmail = async (email: string) => {
	try {
		const verificationToken = await prisma.verificationToken.findFirst({
			where: { email },
		});
		return verificationToken;
	} catch {
		return;
	}
};
