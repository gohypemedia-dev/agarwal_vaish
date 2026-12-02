import { requireAdminPage } from "@/lib/server/auth";
import { prisma } from "@/lib/server/prisma";
import { ensureOrganisationSeeded } from "@/lib/server/organisation";
import OrganisationManager, {
  OrganisationMemberItem,
} from "@/components/admin/organisation/OrganisationManager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Organisation Management | AVVS Haryana Admin",
};

export default async function AdminOrganisationPage() {
  await requireAdminPage();
  await ensureOrganisationSeeded();

  const rawMembers = await prisma.organisationMember.findMany({
    orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
  });

  const initialMembers: OrganisationMemberItem[] = rawMembers.map((m) => ({
    id: m.id,
    wing: m.wing,
    name: m.name,
    role: m.role,
    district: m.district,
    image: m.image,
    imageClassName: m.imageClassName,
    displayOrder: m.displayOrder,
    isActive: m.isActive,
    createdAt: m.createdAt.toISOString(),
  }));

  return <OrganisationManager initialMembers={initialMembers} />;
}
