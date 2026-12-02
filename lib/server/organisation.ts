import { prisma } from "@/lib/server/prisma";
import { DEFAULT_PRESIDENT_CELL_MEMBERS } from "@/lib/organisation-config";

export async function ensureOrganisationSeeded() {
  const model = (prisma as any).organisationMember;
  if (!model) return;

  const count = await model.count();
  if (count === 0) {
    await model.createMany({
      data: DEFAULT_PRESIDENT_CELL_MEMBERS.map((m) => ({
        wing: m.wing,
        name: m.name,
        role: m.role,
        image: m.image,
        imageClassName: m.imageClassName,
        displayOrder: m.displayOrder,
        isActive: true,
      })),
    });
  }
}
