/**
 * Edge-safe auth config.
 *
 * middleware.ts calls NextAuth(authConfig), so this module is bundled for the
 * Edge runtime and must NOT import Prisma, or anything that reaches it. The
 * Credentials provider needs a database lookup, so it lives in auth.ts, which
 * runs on Node. See https://authjs.dev/guides/edge-compatibility
 */
import type { NextAuthConfig } from 'next-auth';
import Google from 'next-auth/providers/google';
import Twitter from "next-auth/providers/twitter";


export default {
    
    providers: [
        Google({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        }),
        Twitter({
            clientId: process.env.TWITTER_CLIENT_ID,
            clientSecret: process.env.TWITTER_CLIENT_SECRET,
        }),
    ],
} satisfies NextAuthConfig