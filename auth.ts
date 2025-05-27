import NextAuth from "next-auth"
import { db } from "./lib/db"
import getUserByEmail, { getUserById } from "./data/user";
import { onBoardingMail } from "./lib/mail";
import authConfig from "./auth.config";
import {PrismaAdapter } from '@auth/prisma-adapter'
  
export const { 
    auth,
    signIn, 
    signOut, 
    handlers: {GET, POST}
} = NextAuth({
    pages: {
        signIn: '/login',
    },
    events: {
        async linkAccount({user}) {
            await db.user.update({
                where: {id: user.id},
                data: {emailVerified: new Date()},
            });
        },
    },
    callbacks: {
        async signIn({user, account}) {
            if (account?.provider !== 'credentials') {
                const existingUser = await getUserByEmail(user.email!);

                if(!existingUser) {
                    await onBoardingMail(user.email!, user.name || '');
                }
                return true;
            }

            const existingUser = await getUserById(user.id!);

            if(!existingUser?.emailVerified) return false;

            return true;
        },

        async session({session, token }) {
            if (token.sub && session.user) {
                session.user.id = token.sub;

                const user = await getUserById(token.sub);
                session.user = {
                    id: user?.id!,
                    name: user?.name,
                    email: user?.email!,
                    role: user?.role,
                    image: user?.image,
                    emailVerified: user?.emailVerified!
                };
                // console.log({session, user});
                return session;
            }
            return session;
        },

        async jwt({token, user, account}) {
            if (account && user) {
                token.email = user.email
            }
            // console.log({token});
            return token;
        },
    },
  adapter: PrismaAdapter(db),
  session: {
    maxAge: 1800,
    strategy: 'jwt',
    updateAge: 60,
  },
  ...authConfig
});