import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/server/prisma";
import {
  BUDGET_ROLES,
  BUDGET_WALLET_TOTAL,
  PRIORITY_SECTORS,
} from "@/lib/budget-expectations-data";

export const dynamic = "force-dynamic";

const submitSchema = z.object({
  name: z.string().trim().min(2, "Full name is required").max(120),
  phone: z
    .string()
    .trim()
    .min(10, "Valid phone number is required")
    .max(20),
  email: z
    .string()
    .trim()
    .email("Invalid email address")
    .optional()
    .or(z.literal("")),
  state: z.string().trim().min(1, "State is required").max(100),
  city: z.string().trim().min(1, "District / City is required").max(100),
  role: z.enum(BUDGET_ROLES),
  prioritySector: z.enum(PRIORITY_SECTORS),
  balanceAllocations: z
    .array(
      z.object({
        sector: z.enum(PRIORITY_SECTORS),
        amount: z.number().int().min(1).max(BUDGET_WALLET_TOTAL),
      })
    )
    .min(1, "Please allocate points to at least one sector."),
  rolePriority: z.object({
    topics: z
      .array(z.string().trim().min(1))
      .length(3, "Please select exactly three priorities."),
    suggestion: z.string().trim().max(2000).optional().or(z.literal("")),
  }),
});

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length >= 10) {
    return digits.slice(-10);
  }
  return raw.trim();
}

export async function POST(req: Request) {
  try {
    if (!process.env.DATABASE_URL) {
      return NextResponse.json(
        { message: "Database is not configured in this environment." },
        { status: 503 }
      );
    }

    const json = await req.json();
    const parsed = submitSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message: parsed.error.issues[0]?.message || "Invalid submission data",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const totalAllocatedPoints = data.balanceAllocations.reduce(
      (sum, item) => sum + item.amount,
      0
    );

    if (totalAllocatedPoints <= 0) {
      return NextResponse.json(
        { message: "Please allocate your wallet balance to at least one sector." },
        { status: 400 }
      );
    }

    if (totalAllocatedPoints > BUDGET_WALLET_TOTAL) {
      return NextResponse.json(
        { message: "Total allocation cannot exceed 100 points." },
        { status: 400 }
      );
    }

    const phone = normalizePhone(data.phone);
    const cleanEmail = data.email?.trim() || null;
    const cleanSuggestion = data.rolePriority.suggestion?.trim() || undefined;

    const record = await prisma.budgetExpectation.upsert({
      where: { phone },
      update: {
        name: data.name,
        email: cleanEmail,
        state: data.state,
        city: data.city,
        role: data.role,
        prioritySector: data.prioritySector,
        balanceAllocations: data.balanceAllocations,
        totalAllocatedPoints,
        rolePriority: {
          topics: data.rolePriority.topics,
          ...(cleanSuggestion ? { suggestion: cleanSuggestion } : {}),
        },
      },
      create: {
        name: data.name,
        phone,
        email: cleanEmail,
        state: data.state,
        city: data.city,
        role: data.role,
        prioritySector: data.prioritySector,
        balanceAllocations: data.balanceAllocations,
        totalAllocatedPoints,
        rolePriority: {
          topics: data.rolePriority.topics,
          ...(cleanSuggestion ? { suggestion: cleanSuggestion } : {}),
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Your budget expectations have been submitted successfully.",
      item: {
        ...record,
        createdAt: record.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("Budget expectation submit error:", error);
    return NextResponse.json(
      { message: "Unable to submit your expectations. Please try again." },
      { status: 500 }
    );
  }
}
