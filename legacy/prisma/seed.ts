/**
 * Prisma seed script — run with `pnpm prisma db seed`.
 *
 * Wired up in prisma.config.ts via `migrations.seed`. This replaces the old
 * `package.json#prisma.seed` entry, which Prisma 7 no longer reads.
 *
 * Uses a relative import for the generated client (not the "@/" alias) so the
 * script works when the Prisma CLI invokes it, outside Next.js path resolution.
 */

import "dotenv/config";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "./generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is not set");
}

const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  // No seed data is defined yet. Add idempotent writes here so this stays
  // safe to re-run, e.g.:
  //
  // await prisma.user.upsert({
  //   where: { email: "you@example.com" },
  //   update: {},
  //   create: { email: "you@example.com", name: "Your Name" },
  // });

  console.log("Seed complete — no seed data defined.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
