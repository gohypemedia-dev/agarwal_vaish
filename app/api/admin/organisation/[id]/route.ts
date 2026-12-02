import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/server/prisma";
import { requireAdminApi } from "@/lib/server/auth";
import { deletePublicFileFromR2 } from "@/lib/server/r2";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req);
  if (auth instanceof Response) return auth;

  try {
    const { id } = await context.params;
    const body = await req.json();

    const existing = await prisma.organisationMember.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    const updateData: any = {};
    if (body.wing !== undefined) updateData.wing = String(body.wing);
    if (body.name !== undefined) updateData.name = String(body.name).trim();
    if (body.role !== undefined) updateData.role = String(body.role).trim();
    if (body.district !== undefined) {
      updateData.district = body.district ? String(body.district).trim() : null;
    }
    if (body.image !== undefined) {
      updateData.image = body.image ? String(body.image).trim() : null;
    }
    if (body.imageClassName !== undefined) {
      updateData.imageClassName = body.imageClassName ? String(body.imageClassName).trim() : null;
    }
    if (body.displayOrder !== undefined && Number.isFinite(Number(body.displayOrder))) {
      updateData.displayOrder = Number(body.displayOrder);
    }
    if (body.isActive !== undefined) {
      updateData.isActive = Boolean(body.isActive);
    }

    const member = await prisma.organisationMember.update({
      where: { id },
      data: updateData,
    });

    revalidatePath(`/organisation/${existing.wing}`);
    if (member.wing !== existing.wing) {
      revalidatePath(`/organisation/${member.wing}`);
    }

    return NextResponse.json({ success: true, member });
  } catch (error: any) {
    console.error("Error updating organisation member:", error);
    return NextResponse.json(
      { error: "Failed to update organisation member" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(req);
  if (auth instanceof Response) return auth;

  try {
    const { id } = await context.params;

    const existing = await prisma.organisationMember.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    await prisma.organisationMember.delete({ where: { id } });

    // Clean up R2 uploaded image if it was uploaded to R2
    if (existing.image && (existing.image.includes(".r2.dev/") || existing.image.includes("gallery/"))) {
      try {
        await deletePublicFileFromR2(existing.image);
      } catch (e) {
        console.warn("Could not delete R2 image for organisation member:", e);
      }
    }

    revalidatePath(`/organisation/${existing.wing}`);
    return NextResponse.json({ success: true, message: "Member deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting organisation member:", error);
    return NextResponse.json(
      { error: "Failed to delete organisation member" },
      { status: 500 }
    );
  }
}
