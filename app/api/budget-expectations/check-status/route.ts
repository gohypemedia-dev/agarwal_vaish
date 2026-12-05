import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";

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
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ submitted: false });
    }

    const body = await req.json();
    const rawPhone = typeof body?.phone === "string" ? body.phone : "";
    if (!rawPhone.trim()) {
      return NextResponse.json(
        { submitted: false, message: "Phone number is required" },
        { status: 400 }
      );
    }

    const phone = normalizePhone(rawPhone);
    const item = await prisma.budgetExpectation.findUnique({
      where: { phone },
    });

    if (!item) {
      return NextResponse.json({ submitted: false });
    }

    return NextResponse.json({
      submitted: true,
      item: {
        ...item,
        createdAt: item.createdAt.toISOString(),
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
