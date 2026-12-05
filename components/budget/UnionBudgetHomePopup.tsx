"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { X, Phone, Mail, Globe } from "lucide-react";
import ParticipantDetailsModal from "./ParticipantDetailsModal";
import { LEGAL } from "@/lib/legal";
import {
  isBudgetSurveyOpen,
  type BudgetParticipantDetails,
} from "@/lib/budget-expectations-data";

const PARTICIPANT_STORAGE_KEY = "budget_expectation_participant";
const PARTICIPANT_TTL_MS = 24 * 60 * 60 * 1000;

export default function UnionBudgetHomePopup() {
  const router = useRouter();
  const [showPoster, setShowPoster] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [surveyUrl, setSurveyUrl] = useState("https://avvsharyana.com/budget-expectation");

  // Show popup on homepage load/refresh only while the survey window is open
  useEffect(() => {
    if (!isBudgetSurveyOpen()) return;
    const timer = setTimeout(() => {
      if (!isBudgetSurveyOpen()) return;
      setSurveyUrl(`${window.location.origin}/budget-expectation`);
      setShowPoster(true);
    }, 350);
    return () => clearTimeout(timer);
  }, []);

  const handlePosterClose = () => {
    setShowPoster(false);
  };

  const handlePosterClick = () => {
    setShowPoster(false);

    try {
      const raw = sessionStorage.getItem(PARTICIPANT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.data && Date.now() <= parsed.expiresAt) {
          router.push("/budget-expectation");
          return;
        }
      }
    } catch {
      // ignore storage errors
    }
    setShowDetailsModal(true);
  };

  const handleSaveDetails = (details: BudgetParticipantDetails) => {
    try {
      sessionStorage.setItem(
        PARTICIPANT_STORAGE_KEY,
        JSON.stringify({
          data: details,
          expiresAt: Date.now() + PARTICIPANT_TTL_MS,
        })
      );
    } catch {
      // ignore storage errors
    }
    setShowDetailsModal(false);
    router.push("/budget-expectation");
  };

  return (
    <>
      {showPoster && (
        <div
          data-lenis-prevent
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/60 backdrop-blur-xs p-2.5 sm:p-4 overflow-y-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div className="relative w-full max-w-[660px] rounded-[22px] border-[3px] border-[#D9822B]/60 bg-[#FFF7EE] px-3 sm:px-6 pt-4 pb-5 shadow-2xl my-auto">
            {/* Close X Button */}
            <button
              type="button"
              onClick={handlePosterClose}
              aria-label="Close popup"
              className="absolute right-3 top-3 z-30 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white text-gray-500 shadow-md ring-1 ring-gray-200 transition-all hover:bg-[#7F160C] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Top Header */}
            <p className="text-center font-serif text-sm sm:text-lg font-medium text-[#D97724] pr-7 mb-2.5">
              AVVS Haryana Union Budget Expectation Survey
            </p>

            {/* Clickable Poster Card */}
            <div
              role="button"
              tabIndex={0}
              onClick={handlePosterClick}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handlePosterClick();
                }
              }}
              className="relative mx-auto max-w-[540px] overflow-hidden rounded-xl border border-[#BFE2F5] bg-gradient-to-b from-[#E5F4FC] via-[#F7FCFF] to-[#E6F4FC] shadow-md cursor-pointer group select-none"
            >
              {/* Faint background Rupee watermarks */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-6 right-4 text-[120px] font-bold text-[#0284C7]/[0.05] select-none"
              >
                ₹
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-12 -left-4 text-[110px] font-bold text-[#0284C7]/[0.05] select-none"
              >
                ₹
              </span>

              <div className="relative z-10 px-4 sm:px-7 pt-4 sm:pt-5 pb-3.5 text-center">
                {/* Org Header with Logo */}
                <div className="flex items-center justify-center gap-2.5 sm:gap-3">
                  <div className="relative w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-full bg-white p-0.5 shadow-xs border border-sky-100">
                    <Image
                      src="/images/agarwal/logo.png"
                      alt="अग्रवाल वैश्य विकास संगठन"
                      fill
                      className="object-contain p-0.5"
                    />
                  </div>
                  <div className="text-left">
                    <h2 className="text-lg sm:text-[24px] font-extrabold text-[#0B4B78] leading-tight tracking-tight">
                      अग्रवाल वैश्य विकास संगठन
                    </h2>
                    <p className="text-center text-xs sm:text-sm font-bold text-[#0B4B78] -mt-0.5">
                      हरियाणा
                    </p>
                  </div>
                </div>

                {/* Main Title + Rupee Coin */}
                <div className="mt-3 sm:mt-4 flex items-center justify-center gap-3 sm:gap-5">
                  <div className="text-left">
                    <div className="text-[26px] sm:text-[36px] font-black leading-[1.08] tracking-tight text-[#074775]">
                      मेरी जरूरत
                    </div>
                    <div className="text-[26px] sm:text-[36px] font-black leading-[1.08] tracking-tight bg-gradient-to-r from-[#0284C7] to-[#0B4B78] bg-clip-text text-transparent">
                      मेरी आवाज
                    </div>
                    <p className="mt-1 text-right text-[11px] sm:text-xs font-bold text-[#1F2937]">
                      केंद्रीय बजट 2027
                    </p>
                  </div>

                  {/* Rupee Coin Badge */}
                  <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7DD3FC] via-[#BAE6FD] to-[#0284C7] p-1.5 shadow-md">
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-b from-white to-[#E0F2FE] border border-sky-200">
                      <span className="text-3xl sm:text-4xl font-black text-[#074775]">₹</span>
                    </div>
                  </div>
                </div>

                {/* Question Line */}
                <p className="mt-3 sm:mt-4 text-xs sm:text-sm font-bold text-[#111827]">
                  आगामी केंद्रीय बजट 2027 में आपकी क्या अपेक्षाएं हैं?
                </p>

                {/* 2x2 Blue Gradient Pills */}
                <div className="mt-2.5 grid grid-cols-2 gap-2 sm:gap-2.5 max-w-[430px] mx-auto">
                  {[
                    "कर राहत",
                    "सुरक्षित नौकरियां",
                    "सस्ती स्वास्थ्य सेवा",
                    "गुणवत्तापूर्ण शिक्षा",
                  ].map((pill) => (
                    <div
                      key={pill}
                      className="rounded-lg bg-gradient-to-r from-[#0094D4] to-[#044A7F] py-1.5 sm:py-2 px-2 text-xs sm:text-sm font-bold text-white shadow-xs"
                    >
                      {pill}
                    </div>
                  ))}
                </div>

                {/* Description */}
                <p className="mt-3 text-[10.5px] sm:text-xs font-medium text-[#1F2937] leading-relaxed max-w-[440px] mx-auto">
                  आपके सुझावों को एकत्रित कर व्यापारियों एवं उद्योगपतियों की प्रमुख बजट मांगों का प्रस्ताव तैयार किया जाएगा, ताकि इन अपेक्षाओं को सरकार एवं वित्त मंत्रालय तक पहुंचाया जा सके।
                </p>

                {/* Deadline Banner + QR Code */}
                <div className="mt-3.5 flex items-center justify-between gap-2.5 sm:gap-3 text-left">
                  <div className="flex-1 min-w-0">
                    <div className="rounded-md bg-gradient-to-r from-[#0094D4] to-[#0277BD] px-2.5 sm:px-3 py-1.5 text-[10px] sm:text-xs font-bold text-white shadow-xs">
                      अपने सुझाव भेजने की अंतिम तिथि : 26 दिसम्बर 2026
                    </div>
                    <p className="mt-1.5 text-center text-[10px] sm:text-[11.5px] font-bold text-[#111827] leading-snug">
                      अपनी बजट इच्छा-सूची बनाएं। अपनी मांगें साझा करने के लिए क्लिक करें या QR कोड स्कैन करें।
                    </p>
                  </div>

                  {/* QR Code */}
                  <div className="shrink-0 rounded-lg bg-white p-1.5 shadow-sm border border-sky-200">
                    <QRCodeSVG
                      value={surveyUrl}
                      size={68}
                      level="M"
                      fgColor="#0B1F33"
                      bgColor="#FFFFFF"
                    />
                  </div>
                </div>
              </div>

              {/* Bottom Contact Bar */}
              <div className="bg-gradient-to-r from-[#0284C7] via-[#0369A1] to-[#074775] px-3 py-2 text-white">
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[9.5px] sm:text-[10.5px] font-medium">
                  <span className="inline-flex items-center gap-1">
                    <svg viewBox="0 0 24 24" className="w-3 h-3 fill-current" aria-hidden="true">
                      <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.7v3h2.6v8h3.2z" />
                    </svg>
                    <span>{LEGAL.facebookHandle}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <svg viewBox="0 0 24 24" className="w-3 h-3 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
                      <rect x="2" y="2" width="20" height="20" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                    </svg>
                    <span>{LEGAL.instagramHandle}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    <span>{LEGAL.phoneRaw}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Mail className="w-3 h-3" />
                    <span className="truncate max-w-[160px] sm:max-w-none">{LEGAL.email}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Globe className="w-3 h-3" />
                    <span>avvsharyana.com</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <ParticipantDetailsModal
        open={showDetailsModal}
        onSave={handleSaveDetails}
        onCancel={() => setShowDetailsModal(false)}
      />
    </>
  );
}
