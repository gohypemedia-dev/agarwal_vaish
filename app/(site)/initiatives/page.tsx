"use client";

import React from "react";
import Link from "next/link";
import { HeartHandshake, Briefcase, Users, Heart, ArrowRight } from "lucide-react";
import { useApp } from "@/context/AppContext";
import HeadingDivider from "@/components/HeadingDivider";

export default function InitiativesPage() {
  const { lang } = useApp();

  const initiativeCards = [
    {
      titleEn: "Matrimonial Network",
      titleHi: "वैवाहिक प्रकोष्ठ",
      descHi: "समाज के सुयोग्य युवक-युवतियों हेतु विश्वसनीय एवं निःशुल्क वैवाहिक मंच।",
      descEn: "A trusted community matrimonial network and matrimonial registration portal.",
      icon: Users,
      href: "/initiatives/matrimonial",
      ctaHi: "बायोडाटा / प्रोफाइल दर्ज करें",
      ctaEn: "Register Profile",
      status: "ACTIVE",
    },
    {
      titleEn: "Job Placement & Career",
      titleHi: "रोजगार प्रकोष्ठ",
      descHi: "युवाओं को कॉर्पोरेट प्रतिष्ठानों, व्यापारिक फर्मों व उद्योगों में रोजगार सहायता।",
      descEn: "Career guidance, skill mapping, and youth corporate job placements.",
      icon: Briefcase,
      href: "/initiatives/job",
      ctaHi: "रोजगार हेतु आवेदन करें",
      ctaEn: "Submit Job Profile",
      status: "ACTIVE",
    },
    {
      titleEn: "Business Exchange",
      titleHi: "व्यापार विनिमय",
      descHi: "वैश्य व्यापारियों व उद्यमियों हेतु B2B नेटवर्किंग, डीलरशिप व साझेदारी मंच।",
      descEn: "B2B trade exchange, entrepreneur networking and mutual business expansion.",
      icon: HeartHandshake,
      href: "/initiatives/business-exchange",
      ctaHi: "व्यापार विवरण पंजीकृत करें",
      ctaEn: "Register Business",
      status: "ACTIVE",
    },
    {
      titleEn: "Blood Donation Network",
      titleHi: "रक्तदान प्रकोष्ठ",
      descHi: "राज्यव्यापी रक्तदान शिविर एवं आपातकालीन रक्त सहायता हेल्पलाइन नेटवर्क से रक्तदाता के रूप में जुड़ें।",
      descEn: "Statewide blood donation drives and emergency blood donor registration network.",
      icon: Heart,
      href: "/initiatives/blood-donation",
      ctaHi: "रक्तदाता के रूप में जुड़ें",
      ctaEn: "Register as Blood Donor",
      status: "ACTIVE",
    },
  ];

  return (
    <div className="w-full bg-[#FFFDF9] text-[#1F1712] font-sans selection:bg-[#7F160C] selection:text-white min-h-[80vh]">
      {/* 1. PAGE HEADER */}
      <section className="py-10 sm:py-14 bg-[#FFF9F2] border-b border-[#E8DFD3]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E8DFD3] text-xs font-bold text-[#7F160C] mb-3">
            <span>Aggarwal Vaish Vikas Sangathan</span>
          </div>
          <h1 className="font-serif font-bold text-3xl sm:text-4xl lg:text-[46px] text-[#7F160C] tracking-tight">
            {lang === "hi" ? "प्रमुख सेवा प्रकल्प एवं पहल" : "Key Sangathan Initiatives"}
          </h1>
          <HeadingDivider className="mt-3" />
          <p className="text-xs sm:text-sm font-semibold text-gray-600 uppercase tracking-widest mt-2">
            Matrimonial • Job Placement • Business Exchange • Blood Donation
          </p>
        </div>
      </section>

      {/* 2. INITIATIVES GRID */}
      <section className="py-12 sm:py-16 px-4">
        <div className="max-w-5xl mx-auto space-y-10">
          
          {/* Top Info Banner */}
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#E8DFD3] p-6 sm:p-8 text-center space-y-3 shadow-xs">
            <h2 className="font-serif font-bold text-xl sm:text-2xl text-gray-900">
              {lang === "hi" ? "समाज सेवा एवं उत्थान के 4 प्रमुख स्तंभ" : "Four Core Pillars of Community Service"}
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 max-w-2xl mx-auto leading-relaxed">
              {lang === "hi"
                ? "अग्रवाल वैश्य विकास संगठन द्वारा वैवाहिक समन्वय, युवाओं के रोजगार संवर्धन तथा व्यापारियों के व्यापारिक विकास हेतु ऑनलाइन पंजीकरण प्रारंभ किया गया है। सभी विवरण संगठन के प्राधिकृत प्रकोष्ठों द्वारा प्रबंधित किए जाते हैं।"
                : "Aggarwal Vaish Vikas Sangathan facilitates direct online registrations for matrimonial profiles, career placements, and trade networking. All applications are securely reviewed by designated sangathan coordinators."}
            </p>
          </div>

          {/* 4 Interactive Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {initiativeCards.map((card, i) => {
              const Icon = card.icon;
              return (
                <div
                  key={i}
                  className="bg-white rounded-2xl p-6 sm:p-7 border border-[#E8DFD3] shadow-sm hover:shadow-md hover:border-[#7F160C]/40 transition-all flex flex-col justify-between gap-5 group"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="w-14 h-14 rounded-2xl bg-[#FFF9F2] border border-[#7F160C]/20 text-[#7F160C] flex items-center justify-center shrink-0 group-hover:bg-[#7F160C] group-hover:text-white transition-colors">
                        <Icon className="w-7 h-7" />
                      </div>
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full uppercase tracking-wider">
                        {lang === "hi" ? "ऑनलाइन पंजीकरण खुला है" : "Online Open"}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <h3 className="font-serif font-bold text-lg sm:text-xl text-gray-900 group-hover:text-[#7F160C] transition-colors">
                          {card.titleEn}
                        </h3>
                      </div>
                      <p className="text-xs font-bold text-[#7F160C]">
                        {card.titleHi}
                      </p>
                      <p className="text-xs sm:text-sm text-gray-600 leading-relaxed pt-1">
                        {lang === "hi" ? card.descHi : card.descEn}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={card.href}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#FAF3EA] hover:bg-[#7F160C] text-[#7F160C] hover:text-white font-bold text-xs uppercase tracking-wider transition-all shadow-2xs group-hover:shadow-sm"
                  >
                    <span>{lang === "hi" ? card.ctaHi : card.ctaEn}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Back Home */}
          <div className="text-center pt-4">
            <Link
              href="/"
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-white border border-[#E8DFD3] text-gray-700 font-bold text-xs uppercase tracking-wider hover:text-[#7F160C] hover:border-[#7F160C] transition-colors shadow-2xs"
            >
              ← {lang === "hi" ? "मुख्य पृष्ठ पर वापस जाएं" : "Return to Homepage"}
            </Link>
          </div>

        </div>
      </section>
    </div>
  );
}
