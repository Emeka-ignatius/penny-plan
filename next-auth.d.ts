import NextAuth from "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    // Prisma models these as `String?` -> `string | null`, and NextAuth's own
    // defaults are nullable too, so these must allow null (not just undefined).
    name?: string | null;
    email?: string;
    role?: string;
    image?: string | null;
  }

  interface Session {
    user: User;
  }
}
