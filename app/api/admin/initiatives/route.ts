import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { requireAdminApi } from "@/lib/server/auth";

export const dynamic = "force-dynamic";

export async function PATCH(req: Request) {
  try {
    const auth = await requireAdminApi(req);
    if (auth instanceof Response) return auth;

    const body = await req.json();
    const { type, id, status, adminNotes } = body;

    if (!type || !id) {
      return NextResponse.json(
        { error: "Type (matrimonial | job | business | blood) and ID are required" },
        { status: 400 }
      );
    }

    const updateData: any = {};
    if (status !== undefined) updateData.status = status;
    if (adminNotes !== undefined) updateData.adminNotes = adminNotes;

    let updatedRecord: any = null;

    if (type === "matrimonial") {
      updatedRecord = await prisma.matrimonialProfile.update({
        where: { id },
        data: updateData,
      });
    } else if (type === "job") {
      updatedRecord = await prisma.jobApplication.update({
        where: { id },
        data: updateData,
      });
    } else if (type === "business") {
      updatedRecord = await prisma.businessListing.update({
        where: { id },
        data: updateData,
      });
    } else if (type === "blood") {
      updatedRecord = await prisma.bloodDonor.update({
        where: { id },
        data: updateData,
      });
    } else {
      return NextResponse.json({ error: "Invalid initiative type" }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      data: updatedRecord,
    });
  } catch (error: any) {
    console.error("Error updating initiative status:", error);
    return NextResponse.json(
      { error: "Failed to update record" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const auth = await requireAdminApi(req);
    if (auth instanceof Response) return auth;

    const url = new URL(req.url);
    const type = url.searchParams.get("type");
    const id = url.searchParams.get("id");

    if (!type || !id) {
      return NextResponse.json(
        { error: "Type and ID are required" },
        { status: 400 }
      );
    }

    if (type === "matrimonial") {
      await prisma.matrimonialProfile.delete({ where: { id } });
    } else if (type === "job") {
      await prisma.jobApplication.delete({ where: { id } });
    } else if (type === "business") {
      await prisma.businessListing.delete({ where: { id } });
    } else if (type === "blood") {
      await prisma.bloodDonor.delete({ where: { id } });
    } else {
      return NextResponse.json({ error: "Invalid initiative type" }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: "Record deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting initiative record:", error);
    return NextResponse.json(
      { error: "Failed to delete record" },
      { status: 500 }
    );
  }
}
