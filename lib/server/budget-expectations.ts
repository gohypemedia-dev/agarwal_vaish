import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/server/prisma";
import type {
  BalanceAllocationItem,
  BudgetExpectationRecord,
  RolePrioritySubmission,
} from "@/lib/budget-expectations-data";

let tableEnsuredPromise: Promise<void> | null = null;

const LOCAL_STORE_PATH = path.join(
  process.cwd(),
  "data",
  "budget-expectations.local.json"
);

/**
 * Ensures the BudgetExpectation table and indexes exist in Postgres even if
 * `prisma db push` has not been run manually yet.
 */
export async function ensureBudgetExpectationTable(): Promise<void> {
  if (!process.env.DATABASE_URL) return;
  if (tableEnsuredPromise) return tableEnsuredPromise;

  tableEnsuredPromise = (async () => {
    try {
      await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "BudgetExpectation" (
          "id" TEXT NOT NULL,
          "name" TEXT NOT NULL,
          "phone" TEXT NOT NULL,
          "email" TEXT,
          "state" TEXT NOT NULL,
          "city" TEXT NOT NULL,
          "role" TEXT NOT NULL,
          "prioritySector" TEXT NOT NULL,
          "balanceAllocations" JSONB NOT NULL,
          "totalAllocatedPoints" INTEGER NOT NULL DEFAULT 0,
          "rolePriority" JSONB NOT NULL,
          "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
          "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT "BudgetExpectation_pkey" PRIMARY KEY ("id")
        );
      `);
      await prisma.$executeRawUnsafe(
        `CREATE UNIQUE INDEX IF NOT EXISTS "BudgetExpectation_phone_key" ON "BudgetExpectation"("phone");`
      );
      await prisma.$executeRawUnsafe(
        `CREATE INDEX IF NOT EXISTS "BudgetExpectation_role_idx" ON "BudgetExpectation"("role");`
      );
      await prisma.$executeRawUnsafe(
        `CREATE INDEX IF NOT EXISTS "BudgetExpectation_state_idx" ON "BudgetExpectation"("state");`
      );
      await prisma.$executeRawUnsafe(
        `CREATE INDEX IF NOT EXISTS "BudgetExpectation_prioritySector_idx" ON "BudgetExpectation"("prioritySector");`
      );
      await prisma.$executeRawUnsafe(
        `CREATE INDEX IF NOT EXISTS "BudgetExpectation_createdAt_idx" ON "BudgetExpectation"("createdAt");`
      );
    } catch (err) {
      tableEnsuredPromise = null;
      throw err;
    }
  })();

  return tableEnsuredPromise;
}

export interface LocalBudgetRecord extends BudgetExpectationRecord {
  updatedAt: string;
}

async function readLocalRecords(): Promise<LocalBudgetRecord[]> {
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLocalRecords(records: LocalBudgetRecord[]): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
  await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(records, null, 2), "utf8");
}

export async function upsertBudgetExpectationLocal(input: {
  name: string;
  phone: string;
  email?: string;
  state: string;
  city: string;
  role: string;
  prioritySector: string;
  balanceAllocations: BalanceAllocationItem[];
  totalAllocatedPoints: number;
  rolePriority: RolePrioritySubmission;
}): Promise<LocalBudgetRecord> {
  const records = await readLocalRecords();
  const now = new Date().toISOString();
  const existingIdx = records.findIndex((r) => r.phone === input.phone);

  if (existingIdx >= 0) {
    const updated: LocalBudgetRecord = {
      ...records[existingIdx],
      ...input,
      updatedAt: now,
    };
    records[existingIdx] = updated;
    await writeLocalRecords(records);
    return updated;
  }

  const created: LocalBudgetRecord = {
    id: randomUUID(),
    ...input,
    createdAt: now,
    updatedAt: now,
  };
  records.unshift(created);
  await writeLocalRecords(records);
  return created;
}

export async function findBudgetExpectationLocalByPhone(
  phone: string
): Promise<LocalBudgetRecord | null> {
  const records = await readLocalRecords();
  return records.find((r) => r.phone === phone) || null;
}

export async function listBudgetExpectationsLocal(): Promise<LocalBudgetRecord[]> {
  return readLocalRecords();
}

export async function deleteBudgetExpectationLocal(id: string): Promise<boolean> {
  const records = await readLocalRecords();
  const next = records.filter((r) => r.id !== id);
  if (next.length === records.length) return false;
  await writeLocalRecords(next);
  return true;
}
