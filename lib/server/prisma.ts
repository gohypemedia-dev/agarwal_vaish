import "server-only";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("CRITICAL: DATABASE_URL is not set in environment variables!");
  }
  const adapter = new PrismaPg({
    connectionString,
    max: 5,
    // Prisma stores DateTime as UTC; make the session agree so DB defaults and raw SQL do too.
    options: "-c TimeZone=UTC",
  });
  return new PrismaClient({ adapter });
}

// Bump schema version to force re-instantiation on dev server hot-reloads
const SCHEMA_VERSION = "2026-12-05-budget-v1";
const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  _schemaVersion?: string;
};

if (
  globalForPrisma._schemaVersion !== SCHEMA_VERSION ||
  !globalForPrisma.prisma ||
  !("matrimonialProfile" in (globalForPrisma.prisma as any)) ||
  !("bloodDonor" in (globalForPrisma.prisma as any)) ||
  !("organisationMember" in (globalForPrisma.prisma as any)) ||
  !("budgetExpectation" in (globalForPrisma.prisma as any))
) {
  globalForPrisma.prisma = undefined;
  globalForPrisma._schemaVersion = SCHEMA_VERSION;
}

export const prisma =
  globalForPrisma.prisma instanceof PrismaClient
    ? globalForPrisma.prisma
    : (globalForPrisma.prisma = createClient());

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

