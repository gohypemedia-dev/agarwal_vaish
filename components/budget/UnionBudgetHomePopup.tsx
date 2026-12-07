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
          <div className="relative w-full max-w-[640px] rounded-[22px] border-[3px] border-[#B8893E] bg-[#FFF8EE] px-3 sm:px-6 pt-4 pb-5 shadow-2xl my-auto">
            {/* Close X Button */}
            <button
              type="button"
              onClick={handlePosterClose}
              aria-label="Close popup"
              className="absolute right-3 top-3 z-30 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white text-[#7F160C] shadow-md ring-1 ring-[#E5D3B3] transition-all hover:bg-[#7F160C] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Top Header */}
            <p className="text-center font-serif text-sm sm:text-lg font-semibold text-[#8C5A1B] pr-7 mb-2.5">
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
              className="relative mx-auto max-w-[540px] overflow-hidden rounded-xl border border-[#D8B982] bg-[#FFFDF9] shadow-lg cursor-pointer group select-none"
            >
              {/* Royal Maroon Header Banner */}
              <div className="relative bg-gradient-to-br from-[#8D1B10] via-[#7F160C] to-[#560C06] px-4 sm:px-6 pt-4 sm:pt-5 pb-5 text-white overflow-hidden">
                {/* Faint background Rupee watermark */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-5 right-3 text-[110px] font-bold text-[#FDE68A]/10 select-none"
                >
                  ₹
                </span>

                {/* Org Header with Logo */}
                <div className="relative z-10 flex items-center justify-center gap-2.5 sm:gap-3">
                  <div className="relative w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-full bg-[#FFF8EE] p-0.5 shadow-md border-2 border-[#E5B85C]">
                    <Image
                      src="/images/agarwal/logo.png"
                      alt="अग्रवाल वैश्य विकास संगठन"
                      fill
                      className="object-contain p-0.5"
                    />
                  </div>
                  <div className="text-left">
                    <h2 className="text-lg sm:text-[23px] font-extrabold text-[#FFFDF7] leading-tight tracking-tight">
                      अग्रवाल वैश्य विकास संगठन
                    </h2>
                    <p className="text-xs sm:text-sm font-bold text-[#F6D37A] tracking-wide">
                      हरियाणा
                    </p>
                  </div>
                </div>

                {/* Main Title + Gold Rupee Coin */}
                <div className="relative z-10 mt-3.5 sm:mt-4 flex items-center justify-center gap-4 sm:gap-5">
                  <div className="text-left">
                    <div className="text-[26px] sm:text-[34px] font-black leading-[1.08] tracking-tight text-white">
                      मेरी जरूरत
                    </div>
                    <div className="text-[26px] sm:text-[34px] font-black leading-[1.08] tracking-tight text-[#F8D476]">
                      मेरी आवाज
                    </div>
                    <div className="mt-1.5 inline-block rounded-full bg-white/15 border border-[#F6D37A]/40 px-3 py-0.5 text-[11px] sm:text-xs font-bold text-[#FDE68A]">
                      केंद्रीय बजट 2027
                    </div>
                  </div>

                  {/* Gold Rupee Coin Badge */}
                  <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FDE68A] via-[#D99B38] to-[#9A6518] p-1 shadow-lg transition-transform duration-300 group-hover:scale-105">
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-b from-[#FFFBEB] to-[#FDE68A] border border-[#B8893E]">
                      <span className="text-3xl sm:text-4xl font-black text-[#7F160C]">₹</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="relative px-4 sm:px-6 pt-4 pb-4 text-center bg-gradient-to-b from-[#FFFDF9] to-[#FFF6EA]">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-10 -left-3 text-[100px] font-bold text-[#B8893E]/[0.07] select-none"
                >
                  ₹
                </span>

                {/* Question Line */}
                <p className="relative z-10 text-xs sm:text-sm font-bold text-[#1F1712]">
                  आगामी केंद्रीय बजट 2027 में आपकी क्या अपेक्षाएं हैं?
                </p>

                {/* 2x2 Maroon-Gold Pills */}
                <div className="relative z-10 mt-2.5 grid grid-cols-2 gap-2 sm:gap-2.5 max-w-[430px] mx-auto">
                  {[
                    "कर राहत",
                    "सुरक्षित नौकरियां",
                    "सस्ती स्वास्थ्य सेवा",
                    "गुणवत्तापूर्ण शिक्षा",
                  ].map((pill) => (
                    <div
                      key={pill}
                      className="rounded-lg bg-gradient-to-r from-[#7F160C] to-[#A32216] border border-[#D4A24C]/50 py-1.5 sm:py-2 px-2 text-xs sm:text-sm font-bold text-[#FFF9F2] shadow-xs"
                    >
                      {pill}
                    </div>
                  ))}
                </div>

                {/* Description */}
                <p className="relative z-10 mt-3 text-[11px] sm:text-xs font-medium text-[#4A3B31] leading-relaxed max-w-[440px] mx-auto">
                  आपके सुझावों को एकत्रित कर व्यापारियों एवं उद्योगपतियों की प्रमुख बजट मांगों का प्रस्ताव तैयार किया जाएगा, ताकि इन अपेक्षाओं को सरकार एवं वित्त मंत्रालय तक पहुंचाया जा सके।
                </p>

                {/* Deadline Banner + QR Code */}
                <div className="relative z-10 mt-3.5 flex items-center justify-between gap-2.5 sm:gap-3 text-left rounded-xl bg-[#FDF2E3] border border-[#E6CBA0] p-2.5 sm:p-3">
                  <div className="flex-1 min-w-0">
                    <div className="rounded-md bg-gradient-to-r from-[#B87D24] to-[#D9822B] px-2.5 sm:px-3 py-1.5 text-[10.5px] sm:text-xs font-bold text-white shadow-xs">
                      अपने सुझाव भेजने की अंतिम तिथि : 26 दिसम्बर 2026
                    </div>
                    <p className="mt-1.5 text-[10.5px] sm:text-xs font-bold text-[#1F1712] leading-snug">
                      अपनी बजट इच्छा-सूची बनाएं। अपनी मांगें साझा करने के लिए क्लिक करें या QR कोड स्कैन करें।
                    </p>
                  </div>

                  {/* QR Code */}
                  <div className="shrink-0 rounded-lg bg-white p-1.5 shadow-sm border border-[#D8B982]">
                    <QRCodeSVG
                      value={surveyUrl}
                      size={68}
                      level="M"
                      fgColor="#1F1712"
                      bgColor="#FFFFFF"
                    />
                  </div>
                </div>
              </div>

              {/* Bottom Contact Bar */}
              <div className="bg-[#560C06] px-3 py-2.5 text-[#FFF4E0]">
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] sm:text-[11px] font-medium">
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
                    <span className="truncate max-w-[180px] sm:max-w-none">{LEGAL.email}</span>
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
