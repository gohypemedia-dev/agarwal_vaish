import React from "react";
import Image from "next/image";
import { Users } from "lucide-react";
import HeadingDivider from "@/components/HeadingDivider";
import { prisma } from "@/lib/server/prisma";
import { ensureOrganisationSeeded } from "@/lib/server/organisation";
import { ORGANISATION_WINGS } from "@/lib/organisation-config";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return Object.keys(ORGANISATION_WINGS).map((slug) => ({ slug }));
}

export default async function OrganisationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const wingMeta = ORGANISATION_WINGS[slug] || ORGANISATION_WINGS["president-cell"];
  const activeSlug = ORGANISATION_WINGS[slug] ? slug : "president-cell";

  await ensureOrganisationSeeded();
  const dbMembers = await prisma.organisationMember.findMany({
    where: { wing: activeSlug, isActive: true },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
  });

  return (
    <div className="w-full bg-[#FFF9F2] text-[#1F1712] font-sans selection:bg-[#7F160C] selection:text-white min-h-[75vh]">
      {/* 1. PAGE HEADER */}
      <section className="pt-8 sm:pt-10 pb-4 sm:pb-6 bg-[#FFF9F2]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-sans font-bold text-3xl sm:text-4xl lg:text-[46px] text-[#7F160C] tracking-tight">
            {wingMeta.title}
          </h1>
          <HeadingDivider className="mt-3" />
        </div>
      </section>

      {/* 2. MEMBERS PHOTO GRID (SAME STRUCTURE ACROSS ALL WINGS) */}
      <section className="pt-2 sm:pt-4 pb-12 sm:pb-16 bg-[#FFF9F2]">
        <div className="max-w-[1380px] px-4 sm:px-6 lg:px-10 mx-auto">
          {dbMembers.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-[#E8DFD3] py-16 px-6 text-center space-y-3 shadow-xs max-w-2xl mx-auto">
              <div className="w-14 h-14 rounded-full bg-[#FAF3EA] text-[#7F160C] flex items-center justify-center mx-auto border border-[#E8DFD3]">
                <Users className="w-6 h-6" />
              </div>
              <h2 className="font-sans font-bold text-lg text-gray-800">
                Leadership Directory Coming Soon
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto">
                Official office bearers and member profiles for {wingMeta.title} will be published here shortly.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-5 gap-y-6 sm:gap-7 lg:gap-x-9 xl:gap-x-11 lg:gap-y-9">
              {dbMembers.map((m) => (
                <div
                  key={m.id}
                  className="min-w-0 bg-white rounded-xl px-3 pt-5 pb-8 sm:px-5 sm:py-6 shadow-[0_2px_12px_rgba(0,0,0,0.05)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.08)] transition-shadow flex flex-col items-center text-center"
                >
                  {m.image ? (
                    <div className="relative w-[122px] h-[122px] sm:w-36 sm:h-36 lg:w-[144px] lg:h-[144px] xl:w-[156px] xl:h-[156px] rounded-full overflow-hidden bg-white mb-4 shrink-0">
                      <Image
                        src={m.image}
                        alt={m.name}
                        fill
                        unoptimized={m.image.startsWith("http")}
                        sizes="(max-width: 640px) 128px, 160px"
                        className={`object-cover object-top ${m.imageClassName ?? ""}`}
                      />
                    </div>
                  ) : (
                    <div className="w-[122px] h-[122px] sm:w-36 sm:h-36 lg:w-[144px] lg:h-[144px] xl:w-[156px] xl:h-[156px] rounded-full bg-[#7F160C]/10 text-[#7F160C] font-bold flex items-center justify-center text-xl mb-4 shrink-0">
                      {m.name.charAt(0) || "वै"}
                    </div>
                  )}
                  <h4 className="font-sans font-bold text-[15px] sm:text-base lg:text-[17px] text-[#111827] leading-snug">
                    {m.name}
                  </h4>
                  <p className="text-[12.5px] sm:text-[13.5px] font-normal text-[#4B5563] mt-1">
                    {m.role}
                  </p>
                  {m.district && (
                    <p className="text-[11px] text-[#7F160C] font-medium mt-0.5">
                      {m.district}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
