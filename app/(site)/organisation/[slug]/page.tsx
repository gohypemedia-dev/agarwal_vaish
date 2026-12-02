import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Users, Shield, MapPin } from "lucide-react";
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

  const wing = {
    ...wingMeta,
    members: dbMembers,
  };

  const isPresidentCell = activeSlug === "president-cell";

  return (
    <div
      className={`w-full ${
        isPresidentCell ? "bg-[#FFF9F2]" : "bg-[#FFFDF9]"
      } text-[#1F1712] font-sans selection:bg-[#7F160C] selection:text-white`}
    >
      {/* 1. PAGE HEADER */}
      <section
        className={
          isPresidentCell
            ? "pt-8 sm:pt-10 pb-4 sm:pb-6 bg-[#FFF9F2]"
            : "py-10 sm:py-14 bg-[#FFF9F2] border-b border-[#E8DFD3]"
        }
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="font-sans font-bold text-3xl sm:text-4xl lg:text-[46px] text-[#7F160C] tracking-tight">
            {wing.title}
          </h1>
          <HeadingDivider className="mt-3" />
          {!isPresidentCell && (
            <p className="text-xs sm:text-sm font-semibold text-gray-600 uppercase tracking-widest mt-2">
              {wing.titleHi} • सांगठनिक इकाई
            </p>
          )}
        </div>
      </section>

      {/* 2. OVERVIEW & MANDATE */}
      <section
        className={
          isPresidentCell
            ? "pt-2 sm:pt-4 pb-12 sm:pb-16 bg-[#FFF9F2]"
            : "py-10 sm:py-16 bg-[#FFFDF9]"
        }
      >
        <div
          className={`${
            isPresidentCell
              ? "max-w-[1380px] px-4 sm:px-6 lg:px-10"
              : "max-w-[1300px] px-4 sm:px-6 lg:px-8"
          } mx-auto space-y-10`}
        >
          {!isPresidentCell && (
            <div className="bg-white rounded-2xl sm:rounded-3xl border-2 border-[#7F160C]/25 shadow-xl p-6 sm:p-10 space-y-5">
              <span className="inline-block px-3.5 py-1.5 rounded-full bg-[#7F160C]/10 text-[#7F160C] text-xs font-bold uppercase tracking-wider">
                इकाई परिचय एवं कार्यक्षेत्र
              </span>
              <h2 className="font-sans font-black text-2xl sm:text-3xl text-gray-900 leading-snug">
                {wing.titleHi}
              </h2>
              <p className="text-base sm:text-lg text-gray-700 leading-relaxed font-normal">
                {wing.desc}
              </p>
              <div className="p-4 bg-[#FFF9F2] rounded-xl border border-[#7F160C]/20 flex items-start gap-3">
                <Shield className="w-5 h-5 text-[#7F160C] shrink-0 mt-0.5" />
                <p className="text-sm text-gray-800">
                  <strong>मुख्य दायित्व:</strong> {wing.mandate}
                </p>
              </div>
            </div>
          )}

          {/* 3. KEY MEMBERS & OFFICE BEARERS */}
          <div className="space-y-6">
            {!isPresidentCell && (
              <div className="flex items-center justify-between border-b border-gray-200 pb-3 flex-wrap gap-2">
                <h3 className="font-sans font-bold text-xl sm:text-2xl text-gray-900">
                  प्रमुख पदाधिकारी एवं सदस्यगण
                </h3>
                <span className="text-xs font-bold text-[#7F160C] uppercase tracking-wider bg-[#FFF9F2] px-3 py-1 rounded-full border border-[#7F160C]/20">
                  {wing.members.length > 0 ? "सक्रिय कार्यकारिणी सूची" : "प्रतीक्षित सूची"}
                </span>
              </div>
            )}

            {wing.members.length === 0 ? (
              <div className="bg-white rounded-2xl sm:rounded-3xl border-2 border-dashed border-[#E8DFD3] p-10 sm:p-14 text-center space-y-4 shadow-sm">
                <div className="w-16 h-16 rounded-full bg-[#7F160C]/10 text-[#7F160C] flex items-center justify-center mx-auto border border-[#7F160C]/20">
                  <Users className="w-8 h-8" />
                </div>
                <div className="space-y-1.5">
                  <h4 className="font-sans font-bold text-lg sm:text-xl text-gray-900">
                    कार्यकारिणी सूची शीघ्र उपलब्ध होगी
                  </h4>
                  <p className="text-sm text-gray-500 max-w-md mx-auto leading-relaxed">
                    इस प्रकोष्ठ के पदाधिकारियों एवं कार्यकारिणी सदस्यों का विवरण संगठन द्वारा शीघ्र ही जारी किया जाएगा।
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#7F160C] bg-[#FFF9F2] px-4 py-2 rounded-full border border-[#7F160C]/20">
                  <span className="w-2 h-2 rounded-full bg-[#7F160C] animate-pulse"></span>
                  <span>विवरण प्रक्रियाधीन है</span>
                </div>
              </div>
            ) : isPresidentCell ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-5 gap-y-6 sm:gap-7 lg:gap-x-9 xl:gap-x-11 lg:gap-y-9">
                {wing.members.map((m, idx) => (
                  <div
                    key={idx}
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
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {wing.members.map((m, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl p-6 border border-[#E8DFD3] shadow-md hover:shadow-lg hover:border-[#7F160C] transition-all space-y-4"
                  >
                    <div className="flex items-center gap-4">
                      {m.image ? (
                        <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-[#7F160C] shrink-0 shadow-sm">
                          <Image
                            src={m.image}
                            alt={m.name}
                            fill
                            unoptimized={m.image.startsWith("http")}
                            className="object-cover object-top"
                          />
                        </div>
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-[#7F160C]/10 text-[#7F160C] font-bold flex items-center justify-center text-sm border border-[#7F160C]/20 shrink-0">
                          {m.name.charAt(0) || "वै"}
                        </div>
                      )}
                      <div>
                        <h4 className="font-sans font-bold text-lg text-gray-900 leading-tight">
                          {m.name}
                        </h4>
                        <p className="text-xs sm:text-sm font-semibold text-[#7F160C] mt-0.5">
                          {m.role}
                        </p>
                      </div>
                    </div>

                    {m.district && (
                      <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600">
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#7F160C]" />
                          <span>{m.district}</span>
                        </span>
                        <span className="text-[10px] font-bold uppercase text-green-700 bg-green-50 px-2.5 py-0.5 rounded-md border border-green-200">
                          अधिकृत
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 4. OTHER WINGS QUICK LINKS */}
          {!isPresidentCell && (
            <div className="p-6 sm:p-8 bg-[#FFF9F2] rounded-2xl border border-[#7F160C]/20 space-y-4">
              <h4 className="font-sans font-bold text-base text-[#7F160C] uppercase tracking-wider">
                अन्य सांगठनिक प्रकोष्ठ देखें:
              </h4>
              <div className="flex flex-wrap gap-2.5">
                {Object.entries(ORGANISATION_WINGS).map(([key, data]) => (
                  <Link
                    key={key}
                    href={`/organisation/${key}`}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                      key === activeSlug
                        ? "bg-[#7F160C] text-white shadow-xs"
                        : "bg-white text-gray-800 border border-gray-200 hover:border-[#7F160C] hover:text-[#7F160C]"
                    }`}
                  >
                    {data.title}
                  </Link>
                ))}
              </div>
            </div>
          )}

        </div>
      </section>
    </div>
  );
}
