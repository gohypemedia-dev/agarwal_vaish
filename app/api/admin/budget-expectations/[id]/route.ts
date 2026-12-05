import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { requireAdminApi } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApi(req);
    if (auth instanceof Response) return auth;

    const { id } = await params;
    await prisma.budgetExpectation.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "Budget expectation deleted successfully.",
    });
  } catch (error) {
    console.error("Admin budget expectation delete error:", error);
    return NextResponse.json(
      { message: "Failed to delete budget expectation." },
      { status: 500 }
    );
  }
}
