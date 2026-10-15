import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "./lib/db"
import getUserByEmail, { getUserById } from "./data/user";
import { onBoardingMail } from "./lib/mail";
import authConfig from "./auth.config";
import { LoginSchema } from "./schemas";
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
  ...authConfig,
  // Credentials lives here rather than in auth.config.ts because authorize()
  // reads the database, which can't be bundled for the Edge middleware.
  // This must come after the spread so authConfig.providers doesn't clobber it.
  providers: [
    ...authConfig.providers,
    Credentials({
      async authorize(credentials) {
        const validatedFields = LoginSchema.safeParse(credentials);

        if (validatedFields.success) {
          const { email, password } = validatedFields.data;

          const user = await getUserByEmail(email);
          if (!user || !user.password) return null;

          const passwordMatch = await bcrypt.compare(password, user.password);
          if (passwordMatch) return user;
        }
        return null;
      },
    }),
  ],
});