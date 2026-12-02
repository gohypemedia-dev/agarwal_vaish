import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/server/prisma";
import { requireAdminApi } from "@/lib/server/auth";
import { ensureOrganisationSeeded } from "@/lib/server/organisation";
import { ORGANISATION_WINGS } from "@/lib/organisation-config";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const auth = await requireAdminApi(req);
  if (auth instanceof Response) return auth;

  try {
    await ensureOrganisationSeeded();
    const url = new URL(req.url);
    const wing = url.searchParams.get("wing");

    const members = await prisma.organisationMember.findMany({
      where: wing ? { wing } : undefined,
      orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
    });

    return NextResponse.json({ members });
  } catch (error: any) {
    console.error("Error fetching organisation members:", error);
    return NextResponse.json(
      { error: "Failed to fetch organisation members" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const auth = await requireAdminApi(req);
  if (auth instanceof Response) return auth;

  try {
    const body = await req.json();
    const { wing, name, role, district, image, imageClassName, displayOrder, isActive } = body;

    if (!wing || !ORGANISATION_WINGS[wing]) {
      return NextResponse.json({ error: "Valid organisation wing is required" }, { status: 400 });
    }
    if (!name || !String(name).trim()) {
      return NextResponse.json({ error: "Member name is required" }, { status: 400 });
    }
    if (!role || !String(role).trim()) {
      return NextResponse.json({ error: "Role / designation is required" }, { status: 400 });
    }

    let orderNum = Number(displayOrder);
    if (!Number.isFinite(orderNum) || orderNum <= 0) {
      const last = await prisma.organisationMember.findFirst({
        where: { wing },
        orderBy: { displayOrder: "desc" },
        select: { displayOrder: true },
      });
      orderNum = (last?.displayOrder ?? 0) + 1;
    }

    const member = await prisma.organisationMember.create({
      data: {
        wing: String(wing),
        name: String(name).trim(),
        role: String(role).trim(),
        district: district ? String(district).trim() : null,
        image: image ? String(image).trim() : null,
        imageClassName: imageClassName ? String(imageClassName).trim() : null,
        displayOrder: orderNum,
        isActive: isActive !== undefined ? Boolean(isActive) : true,
      },
    });

    revalidatePath(`/organisation/${wing}`);
    return NextResponse.json({ success: true, member }, { status: 201 });
  } catch (error: any) {
    console.error("Error creating organisation member:", error);
    return NextResponse.json(
      { error: "Failed to create organisation member" },
      { status: 500 }
    );
  }
}
