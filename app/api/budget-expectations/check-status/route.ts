import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import {
  ensureBudgetExpectationTable,
  findBudgetExpectationLocalByPhone,
} from "@/lib/server/budget-expectations";

export const dynamic = "force-dynamic";

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length >= 10) {
    return digits.slice(-10);
  }
  return raw.trim();
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const rawPhone = typeof body?.phone === "string" ? body.phone : "";
    if (!rawPhone.trim()) {
      return NextResponse.json(
        { submitted: false, message: "Phone number is required" },
        { status: 400 }
      );
    }

    const phone = normalizePhone(rawPhone);

    if (!process.env.DATABASE_URL) {
      const localItem = await findBudgetExpectationLocalByPhone(phone);
      return localItem
        ? NextResponse.json({ submitted: true, item: localItem })
        : NextResponse.json({ submitted: false });
    }

    await ensureBudgetExpectationTable();
    const model = (prisma as unknown as { budgetExpectation?: typeof prisma.budgetExpectation })
      .budgetExpectation;
    const item = model
      ? await model.findUnique({ where: { phone } })
      : (
          await prisma.$queryRawUnsafe<Array<Record<string, unknown>>>(
            `SELECT * FROM "BudgetExpectation" WHERE "phone" = $1 LIMIT 1;`,
            phone
          )
        )[0] || null;

    if (!item) {
      return NextResponse.json({ submitted: false });
    }

    return NextResponse.json({
      submitted: true,
      item: {
        ...item,
        createdAt:
          item.createdAt instanceof Date
            ? item.createdAt.toISOString()
            : String(item.createdAt),
      },
    });
  } catch (error) {
    console.warn(
      "Budget status check unavailable:",
      error instanceof Error ? error.message : String(error)
    );
    return NextResponse.json({ submitted: false });
  }
}
