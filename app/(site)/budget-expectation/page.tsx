"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Coins,
  Edit3,
  ExternalLink,
  Landmark,
  RotateCcw,
  ThumbsUp,
  X,
} from "lucide-react";
import ParticipantDetailsModal from "@/components/budget/ParticipantDetailsModal";
import {
  BUDGET_CLOSE_MS,
  BUDGET_WALLET_TOTAL,
  BUDGET_YEAR_LABEL,
  isBudgetSurveyOpen,
  PRIORITY_SECTORS,
  PRIORITY_SECTOR_DESCRIPTIONS,
  ROLE_PRIORITIES,
  type BudgetExpectationRecord,
  type BudgetParticipantDetails,
} from "@/lib/budget-expectations-data";

const PARTICIPANT_STORAGE_KEY = "budget_expectation_participant";
const PARTICIPANT_TTL_MS = 24 * 60 * 60 * 1000;

function readSavedParticipant(): BudgetParticipantDetails | null {
  try {
    const raw = sessionStorage.getItem(PARTICIPANT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() > parsed.expiresAt) {
      sessionStorage.removeItem(PARTICIPANT_STORAGE_KEY);
      return null;
    }
    return parsed.data || null;
  } catch {
    return null;
  }
}

function saveParticipantToSession(details: BudgetParticipantDetails) {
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
}

// Budget consultation window: ends 26 Dec 2026, 11:59:59 PM IST
const TARGET_CLOSE_MS = BUDGET_CLOSE_MS;

function useCountdown() {
  const [remaining, setRemaining] = useState(() => Math.max(0, TARGET_CLOSE_MS - Date.now()));

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, TARGET_CLOSE_MS - Date.now());
      setRemaining(diff);
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  const totalSec = Math.floor(remaining / 1000);
  const days = Math.floor(totalSec / 86400);
  const hrs = Math.floor((totalSec % 86400) / 3600);
  const min = Math.floor((totalSec % 3600) / 60);
  const sec = totalSec % 60;

  return { remaining, days, hrs, min, sec };
}

export default function BudgetExpectationPage() {
  const router = useRouter();
  const topRef = useRef<HTMLDivElement>(null);
  const countdown = useCountdown();

  const [participant, setParticipant] = useState<BudgetParticipantDetails | null>(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [submittedItem, setSubmittedItem] = useState<BudgetExpectationRecord | null>(null);

  const [currentStep, setCurrentStep] = useState(0);
  const [prioritySector, setPrioritySector] = useState<string>("");
  const [allocations, setAllocations] = useState<Record<string, number>>({});
  const [allocationWarnings, setAllocationWarnings] = useState<Record<string, string>>({});
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [suggestion, setSuggestion] = useState("");
  const [stepError, setStepError] = useState("");

  const [reviewOpen, setReviewOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const totalAllocated = useMemo(
    () => Object.values(allocations).reduce((sum, val) => sum + (val || 0), 0),
    [allocations]
  );
  const remainingBalance = BUDGET_WALLET_TOTAL - totalAllocated;

  const checkSubmissionStatus = async (p: BudgetParticipantDetails) => {
    try {
      setCheckingStatus(true);
      const res = await fetch("/api/budget-expectations/check-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: p.phone }),
      });
      const data = await res.json();
      if (data?.submitted && data?.item) {
        setSubmittedItem(data.item);
      } else {
        setSubmittedItem(null);
      }
    } catch {
      setSubmittedItem(null);
    } finally {
      setCheckingStatus(false);
    }
  };

  useEffect(() => {
    let active = true;
    const saved = readSavedParticipant();
    Promise.resolve().then(async () => {
      if (!active) return;
      if (!isBudgetSurveyOpen()) {
        setCheckingStatus(false);
        return;
      }
      if (saved) {
        setParticipant(saved);
        await checkSubmissionStatus(saved);
      } else {
        setCheckingStatus(false);
        setDetailsModalOpen(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveParticipant = async (details: BudgetParticipantDetails) => {
    const roleChanged = participant?.role && participant.role !== details.role;
    saveParticipantToSession(details);
    setParticipant(details);
    setDetailsModalOpen(false);
    if (roleChanged) {
      setSelectedTopics([]);
    }
    await checkSubmissionStatus(details);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAllocationChange = (sector: string, rawValue: number) => {
    const currentVal = allocations[sector] || 0;
    const maxAllowed = remainingBalance + currentVal;
    const val = Math.max(0, Math.floor(Number(rawValue) || 0));

    if (val > maxAllowed) {
      setAllocationWarnings((prev) => ({
        ...prev,
        [sector]: `Only ${maxAllowed} points remaining, adjusted to ${maxAllowed} points.`,
      }));
      setAllocations((prev) => ({ ...prev, [sector]: maxAllowed }));
      return;
    }

    setAllocationWarnings((prev) => ({ ...prev, [sector]: "" }));
    setAllocations((prev) => ({ ...prev, [sector]: val }));
  };

  const handleResetAllocations = () => {
    setAllocations({});
    setAllocationWarnings({});
  };

  const toggleTopic = (title: string) => {
    setStepError("");
    setSelectedTopics((prev) => {
      if (prev.includes(title)) {
        return prev.filter((t) => t !== title);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, title];
    });
  };

  const handleNextStep = () => {
    setStepError("");
    if (currentStep === 0) {
      if (!prioritySector) {
        setStepError("Please select your top budget priority before continuing.");
        return;
      }
    }
    if (currentStep === 1) {
      const nonZeroCount = Object.values(allocations).filter((v) => v > 0).length;
      if (nonZeroCount === 0) {
        setStepError("Please allocate your virtual wallet points to at least one sector.");
        return;
      }
      if (totalAllocated > BUDGET_WALLET_TOTAL) {
        setStepError("Your total allocation cannot exceed 100 points.");
        return;
      }
    }
    setCurrentStep((prev) => prev + 1);
    setTimeout(() => {
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  };

  const handleOpenReview = () => {
    setStepError("");
    if (!participant) {
      setDetailsModalOpen(true);
      return;
    }
    if (!prioritySector) {
      setStepError("Please select your top budget priority.");
      setCurrentStep(0);
      return;
    }
    if (totalAllocated === 0 || totalAllocated > BUDGET_WALLET_TOTAL) {
      setStepError("Please allocate between 1 and 100 points in your budget wallet.");
      setCurrentStep(1);
      return;
    }
    if (selectedTopics.length !== 3) {
      setStepError("Please select exactly three role-based priorities.");
      return;
    }
    setSubmitError("");
    setReviewOpen(true);
  };

  const handleFinalSubmit = async () => {
    if (!participant) {
      setDetailsModalOpen(true);
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError("");

      const balanceAllocations = Object.entries(allocations)
        .filter(([, amount]) => amount > 0)
        .map(([sector, amount]) => ({ sector, amount }));

      const payload = {
        ...participant,
        prioritySector,
        balanceAllocations,
        rolePriority: {
          topics: selectedTopics,
          suggestion: suggestion.trim() || undefined,
        },
      };

      const res = await fetch("/api/budget-expectations/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data?.message || "Unable to submit your expectations. Please try again.");
        return;
      }

      setSubmittedItem(data.item);
      setReviewOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRestart = () => {
    try {
      sessionStorage.removeItem(PARTICIPANT_STORAGE_KEY);
    } catch {
      // ignore
    }
    setSubmittedItem(null);
    setParticipant(null);
    setPrioritySector("");
    setAllocations({});
    setAllocationWarnings({});
    setSelectedTopics([]);
    setSuggestion("");
    setCurrentStep(0);
    setDetailsModalOpen(true);
  };

  const roleConfig = participant?.role ? ROLE_PRIORITIES[participant.role] : null;
  const allocatedList = Object.entries(allocations).filter(([, amount]) => amount > 0);

  if (checkingStatus) {
    return (
      <div className="min-h-[65vh] bg-[#FFF9F2] flex items-center justify-center">
        <p className="text-sm font-medium text-gray-500">Checking your submission status...</p>
      </div>
    );
  }

  // After 26 Dec 2026 11:59 PM IST, stop showing the survey form
  if (countdown.remaining <= 0 && !submittedItem) {
    return (
      <div className="min-h-[70vh] bg-[#FFF9F2] flex flex-col items-center justify-center px-4 text-center">
        <div className="max-w-lg rounded-2xl border border-[#E8DFD3] bg-white p-8 shadow-sm space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#7F160C]/10 text-[#7F160C]">
            <Landmark className="h-7 w-7" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#1F1712]">
            Union Budget {BUDGET_YEAR_LABEL} Survey Closed
          </h1>
          <p className="text-sm text-gray-600 leading-relaxed">
            The submission window for Union Budget {BUDGET_YEAR_LABEL} expectations ended on{" "}
            <strong>26 December 2026 at 11:59 PM</strong>.
          </p>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="inline-flex items-center justify-center rounded-xl bg-[#7F160C] hover:bg-[#69120A] px-6 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  // Thank You Screen after successful submission
  if (submittedItem) {
    return (
      <div className="min-h-[80vh] bg-[#FFF9F2] py-10 px-4">
        <div className="mx-auto max-w-3xl">
          <div className="overflow-hidden rounded-2xl border border-[#7F160C]/35 bg-white shadow-xl">
            <div className="bg-gradient-to-r from-[#7F160C] to-[#5D1008] px-6 py-7 text-center text-white">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-white/15">
                <Landmark className="h-7 w-7 text-amber-200" />
              </div>
              <h1 className="text-lg sm:text-xl font-bold">
                Thank you, {submittedItem.name}! Your views on Union Budget {BUDGET_YEAR_LABEL} have been successfully submitted.
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-white/85">
                Your participation is valuable and contributes to the public consultation on Union Budget {BUDGET_YEAR_LABEL}.
              </p>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="rounded-xl border border-[#7F160C]/20 bg-[#FFF9F2] p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Your Top Budget Priority
                </p>
                <h2 className="mt-1.5 text-lg font-bold text-[#7F160C]">
                  {submittedItem.prioritySector}
                </h2>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Participant Details
                </h3>
                <p className="mt-1.5 font-bold text-[#1F1712]">{submittedItem.name}</p>
                <p className="mt-0.5 text-sm text-gray-600">
                  {submittedItem.role} · {submittedItem.city}, {submittedItem.state}
                </p>
              </div>

              <p className="border-t border-gray-100 pt-5 text-sm text-gray-500">
                You can view and share your complete submission using the button below.
              </p>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="px-5 py-2.5 rounded-xl border border-gray-300 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  Submit Another Response
                </button>
                <button
                  type="button"
                  onClick={() =>
                    router.push(`/budget-expectation/${encodeURIComponent(submittedItem.phone)}`)
                  }
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#7F160C] hover:bg-[#69120A] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>View Full Submission</span>
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <ParticipantDetailsModal
          open={detailsModalOpen}
          initialValues={participant}
          onSave={handleSaveParticipant}
          onCancel={() => setDetailsModalOpen(false)}
        />
      </div>
    );
  }

  const steps = [
    { title: "Priority", number: 1 },
    { title: "Wallet", number: 2 },
    { title: "Suggestion", number: 3 },
  ];

  return (
    <section className="min-h-screen bg-[#FFF9F2] py-8 md:py-12">
      <div ref={topRef} className="mx-auto w-full max-w-5xl px-4 md:px-6">
        {/* Top Heading + Countdown Timer */}
        <div className="mb-8 flex flex-col items-center gap-5 md:mb-10 md:flex-row md:justify-between">
          <div className="w-full md:flex-1 text-center">
            <div className="w-[75%] md:w-[45%] mx-auto mb-2 flex items-center justify-center gap-3">
              <div className="flex-1 h-px bg-[#7F160C]/50 rounded-full" />
              <Landmark className="w-7 h-7 text-[#7F160C] shrink-0" />
              <div className="flex-1 h-px bg-[#7F160C]/50 rounded-full" />
            </div>
            <h1 className="font-sans tracking-wide text-3xl font-extrabold text-[#1F1712] md:text-[40px]">
              Union Budget <span className="text-[#7F160C]">{BUDGET_YEAR_LABEL}</span>
            </h1>
            <div className="w-[75%] md:w-[55%] mx-auto flex items-center gap-3 mt-1">
              <div className="flex-1 h-0.5 bg-[#7F160C] rounded-full" />
              <p className="text-base font-semibold text-[#1F1712] md:text-[18px]">
                केंद्रीय बजट {BUDGET_YEAR_LABEL}
              </p>
              <div className="flex-1 h-0.5 bg-[#7F160C] rounded-full" />
            </div>
            <p className="mx-auto mt-3 max-w-2xl text-sm font-medium text-gray-600 md:text-base">
              Share your priorities, distribute your budget expectations and help shape the conversation around India&apos;s upcoming budget.
            </p>
          </div>

          {/* Countdown Widget */}
          <div className="w-full max-w-[205px] shrink-0 overflow-hidden rounded-xl border border-[#7F160C]/20 bg-white shadow-sm">
            <div className="p-2.5">
              <div className="flex items-center justify-between gap-1 mb-1.5">
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                    countdown.remaining > 0
                      ? "text-green-700 bg-green-50 border-green-200"
                      : "text-gray-600 bg-gray-100 border-gray-200"
                  }`}
                >
                  {countdown.remaining > 0 ? "Accepting Responses" : "Closed"}
                </span>
              </div>
              {countdown.remaining > 0 ? (
                <>
                  <p className="text-[11px] font-medium text-gray-500">Time remaining to submit</p>
                  <div className="mt-1.5 grid grid-cols-4 gap-1">
                    {[
                      { value: countdown.days, label: "Days" },
                      { value: String(countdown.hrs).padStart(2, "0"), label: "Hrs" },
                      { value: String(countdown.min).padStart(2, "0"), label: "Min" },
                      { value: String(countdown.sec).padStart(2, "0"), label: "Sec" },
                    ].map((box) => (
                      <div
                        key={box.label}
                        className="flex flex-col items-center rounded-md bg-green-50 px-1 py-1.5"
                      >
                        <span className="text-sm font-bold leading-none tabular-nums text-green-700">
                          {box.value}
                        </span>
                        <span className="mt-1 text-[8px] font-semibold uppercase text-gray-500">
                          {box.label}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 pt-1.5 border-t border-gray-100 text-[10px] font-medium text-gray-500 text-center">
                    Closes: 26 Dec 2026, 11:59 PM
                  </p>
                </>
              ) : (
                <p className="text-xs text-gray-600 leading-relaxed">
                  Submission period ended on 26 Dec 2026, 11:59 PM.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Participant Summary Bar */}
        {participant ? (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#7F160C]/20 bg-white p-4 shadow-xs">
            <div>
              <p className="font-bold text-[#1F1712]">{participant.name}</p>
              <p className="text-sm text-gray-500">
                {participant.city}, {participant.state} · {participant.role}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDetailsModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-gray-700 hover:border-[#7F160C] hover:text-[#7F160C] transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Change Details</span>
            </button>
          </div>
        ) : (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-medium text-amber-900">
              Please fill in your basic details to participate in the Union Budget survey.
            </p>
            <button
              type="button"
              onClick={() => setDetailsModalOpen(true)}
              className="rounded-lg bg-[#7F160C] px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              Fill Details
            </button>
          </div>
        )}

        {/* 3-Step Stepper */}
        <div className="mb-8 flex items-center justify-between max-w-2xl mx-auto">
          {steps.map((s, idx) => {
            const isActive = currentStep === idx;
            const isDone = currentStep > idx;
            return (
              <React.Fragment key={s.title}>
                <button
                  type="button"
                  onClick={() => {
                    if (idx < currentStep) setCurrentStep(idx);
                  }}
                  className={`flex items-center gap-2.5 ${
                    idx < currentStep ? "cursor-pointer" : "cursor-default"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition-colors ${
                      isActive || isDone
                        ? "bg-[#7F160C] text-white"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {isDone ? <Check className="w-4 h-4" /> : s.number}
                  </span>
                  <span
                    className={`text-sm font-bold ${
                      isActive || isDone ? "text-[#1F1712]" : "text-gray-500"
                    }`}
                  >
                    {s.title}
                  </span>
                </button>
                {idx < steps.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-3 rounded-full ${
                      currentStep > idx ? "bg-[#7F160C]" : "bg-gray-200"
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Step Error */}
        {stepError && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {stepError}
          </div>
        )}

        {/* STEP 1: TOP BUDGET PRIORITY */}
        {currentStep === 0 && (
          <div className="rounded-2xl border border-[#7F160C]/20 bg-white p-5 sm:p-7 shadow-sm">
            <div className="mb-6">
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#7F160C] text-sm font-bold text-white">
                  1
                </span>
                <h2 className="text-xl font-bold text-[#1F1712] md:text-2xl">
                  Your Top Budget Priority (आपकी बजट प्राथमिकता)
                </h2>
              </div>
              <p className="mt-2 text-sm text-gray-500 md:ml-12 md:text-base">
                बजट में आपके लिए सबसे महत्वपूर्ण विषय कौन-सा है?
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {PRIORITY_SECTORS.map((sector) => {
                const selected = prioritySector === sector;
                return (
                  <button
                    key={sector}
                    type="button"
                    onClick={() => {
                      setPrioritySector(sector);
                      setStepError("");
                    }}
                    className={`flex min-h-12 items-start gap-3 rounded-xl border p-4 text-left transition cursor-pointer ${
                      selected
                        ? "border-[#7F160C] bg-[#7F160C]/8 text-[#7F160C] ring-1 ring-[#7F160C]"
                        : "border-gray-200 bg-white text-[#1F1712] hover:border-[#7F160C]/50 hover:bg-[#FFF9F2]"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border ${
                        selected
                          ? "border-[#7F160C] bg-[#7F160C] text-white"
                          : "border-gray-300"
                      }`}
                    >
                      {selected && <Check className="size-3.5" />}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm font-bold leading-snug">{sector}</span>
                      <span className="mt-1 block text-xs font-normal leading-relaxed text-gray-600">
                        {PRIORITY_SECTOR_DESCRIPTIONS[sector]}
                      </span>
                      {selected && (
                        <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#7F160C]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#7F160C]">
                          <ThumbsUp className="w-3 h-3" />
                          Upvoted
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: 100 VIRTUAL POINTS WALLET */}
        {currentStep === 1 && (
          <div className="rounded-2xl border border-[#7F160C]/20 bg-white p-5 sm:p-7 shadow-sm">
            <div className="mb-6">
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#7F160C] text-sm font-bold text-white">
                  2
                </span>
                <h2 className="text-xl font-bold text-[#1F1712] md:text-2xl">
                  Distribute Your Budget Wallet (अपना बजट आवंटित करें)
                </h2>
              </div>
              <p className="mt-2 text-sm text-gray-500 md:ml-12 md:text-base">
                You have 100 virtual points. Distribute them among the sectors according to how much attention you think each deserves.
              </p>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#7F160C]/10 p-4">
                <p className="text-xs font-medium text-gray-600">Available Wallet</p>
                <p className="mt-1 text-2xl font-bold text-[#1F1712]">
                  {BUDGET_WALLET_TOTAL} <span className="text-sm font-semibold">Points</span>
                </p>
              </div>
              <div className="rounded-xl bg-gray-50 border border-gray-200 p-4">
                <p className="text-xs font-medium text-gray-600">Remaining Balance</p>
                <p
                  className={`mt-1 text-2xl font-bold ${
                    remainingBalance < 0 ? "text-red-600" : "text-[#1F1712]"
                  }`}
                >
                  {remainingBalance} <span className="text-sm font-semibold">Points</span>
                </p>
              </div>
            </div>

            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-gray-500">
                You do not need to use all 100 points. You can leave some points unallocated.
              </p>
              <button
                type="button"
                onClick={handleResetAllocations}
                disabled={totalAllocated === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Allocation</span>
              </button>
            </div>

            <div className="mb-6 h-2.5 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-[#7F160C] transition-all duration-300"
                style={{ width: `${Math.min((totalAllocated / BUDGET_WALLET_TOTAL) * 100, 100)}%` }}
              />
            </div>

            <div className="space-y-3">
              {PRIORITY_SECTORS.map((sector) => {
                const value = allocations[sector] || 0;
                const availableForRow = remainingBalance + value;
                const warning = allocationWarnings[sector];
                return (
                  <div
                    key={sector}
                    className="flex flex-col gap-3 rounded-xl border border-gray-200 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#1F1712]">{sector}</p>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {PRIORITY_SECTOR_DESCRIPTIONS[sector]}
                      </p>
                    </div>
                    <div className="sm:w-64 shrink-0">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleAllocationChange(sector, Math.max(0, value - 5))}
                          disabled={value <= 0}
                          className="h-10 w-10 rounded-lg border border-gray-300 bg-white text-sm font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-40 cursor-pointer shrink-0"
                        >
                          -5
                        </button>
                        <input
                          type="number"
                          min={0}
                          max={availableForRow}
                          step={1}
                          value={value || ""}
                          placeholder="0"
                          onChange={(e) => handleAllocationChange(sector, Number(e.target.value))}
                          className={`h-10 w-full rounded-lg border px-3 text-center text-sm font-bold text-gray-900 focus:outline-none ${
                            warning
                              ? "border-red-400 focus:border-red-500"
                              : "border-gray-300 focus:border-[#7F160C]"
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => handleAllocationChange(sector, value + 5)}
                          disabled={remainingBalance <= 0}
                          className="h-10 w-10 rounded-lg border border-gray-300 bg-white text-sm font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-40 cursor-pointer shrink-0"
                        >
                          +5
                        </button>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-gray-500">
                        <span className="font-semibold text-[#7F160C]">
                          {value}/100 points
                        </span>
                        <span>{availableForRow} available</span>
                      </div>
                      {warning && <p className="mt-1 text-xs text-red-600">{warning}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: ROLE-BASED PRIORITIES & SUGGESTION */}
        {currentStep === 2 && (
          <div className="rounded-2xl border border-[#7F160C]/20 bg-white p-5 sm:p-7 shadow-sm">
            <div className="mb-6">
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#7F160C] text-sm font-bold text-white">
                  3
                </span>
                <h2 className="text-xl font-bold text-[#1F1712] md:text-2xl">
                  Your Role-Based Priorities (आपके कार्यक्षेत्र की प्राथमिकताएं)
                </h2>
              </div>
              {roleConfig && (
                <p className="mt-2 text-sm text-gray-600 md:ml-12 md:text-base">
                  {roleConfig.question}
                </p>
              )}
            </div>

            {participant && roleConfig ? (
              <>
                <p className="mb-4 text-sm font-semibold text-[#7F160C]">
                  Please select your top three priorities as a {participant.role}.
                </p>

                <div className="flex flex-col gap-3">
                  {roleConfig.items.map((item) => {
                    const checked = selectedTopics.includes(item.title);
                    const disabled = selectedTopics.length >= 3 && !checked;
                    return (
                      <label
                        key={item.title}
                        className={`flex items-start gap-3 rounded-xl border p-4 transition ${
                          checked
                            ? "border-[#7F160C] bg-[#7F160C]/6 cursor-pointer"
                            : disabled
                            ? "border-gray-200 bg-gray-50/70 opacity-60 cursor-not-allowed"
                            : "border-gray-200 hover:border-[#7F160C]/50 hover:bg-[#FFF9F2] cursor-pointer"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={disabled}
                          onChange={() => toggleTopic(item.title)}
                          className="mt-1 h-4 w-4 accent-[#7F160C] shrink-0"
                        />
                        <div>
                          <p className="text-sm font-semibold text-[#1F1712]">{item.title}</p>
                          <p className="mt-1 text-xs md:text-sm text-gray-500 leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>

                <p className="mt-3 mb-6 text-xs font-semibold text-gray-600">
                  {selectedTopics.length} of 3 priorities selected
                </p>

                <div>
                  <label className="block text-sm font-semibold text-[#1F1712] mb-1.5">
                    Your Suggestion (आपका सुझाव){" "}
                    <span className="font-normal text-gray-400">— Optional</span>
                  </label>
                  <textarea
                    rows={4}
                    maxLength={2000}
                    value={suggestion}
                    onChange={(e) => setSuggestion(e.target.value)}
                    placeholder="Share any additional suggestion or expectation related to your role..."
                    className="w-full rounded-xl border border-gray-300 p-3.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#7F160C] focus:ring-2 focus:ring-[#7F160C]/15"
                  />
                  <p className="mt-1 text-right text-xs text-gray-400">
                    {suggestion.length} / 2000
                  </p>
                </div>
              </>
            ) : (
              <p className="text-sm text-gray-500">
                Please fill in your participant details first to view role-specific priorities.
              </p>
            )}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-6 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentStep === 0}
            onClick={() => {
              setStepError("");
              setCurrentStep((prev) => Math.max(0, prev - 1));
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          {currentStep < 2 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#7F160C] hover:bg-[#69120A] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer"
            >
              <span>Continue</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleOpenReview}
              className="inline-flex items-center gap-2 rounded-xl bg-[#7F160C] hover:bg-[#69120A] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors cursor-pointer"
            >
              <Coins className="w-4 h-4" />
              <span>Review Submission</span>
            </button>
          )}
        </div>
      </div>

      {/* Review / Live Preview Modal */}
      {reviewOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-[700px] rounded-2xl bg-white shadow-2xl border border-[#E8DFD3] my-6 overflow-hidden">
            <div className="flex items-start justify-between gap-4 px-5 sm:px-7 pt-5 pb-4 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-bold text-[#1F1712]">Review Your Submission</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Please review your details before final submission.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewOpen(false)}
                className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              data-lenis-prevent
              className="max-h-[65vh] overflow-y-auto px-5 sm:px-7 py-5 space-y-5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {submitError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                  {submitError}
                </div>
              )}

              {/* Participant Details */}
              <div className="rounded-xl bg-[#FFF9F2] border border-[#E8DFD3] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-bold text-[#1F1712]">Participant Details</h3>
                  <button
                    type="button"
                    onClick={() => {
                      setReviewOpen(false);
                      setDetailsModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#7F160C] hover:underline cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Change</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {[
                    ["Name", participant?.name],
                    ["Phone", participant?.phone],
                    ["Email", participant?.email || "-"],
                    ["State", participant?.state],
                    ["City", participant?.city],
                    ["Role", participant?.role],
                  ].map(([label, val]) => (
                    <div key={String(label)}>
                      <p className="text-xs text-gray-500">{label}</p>
                      <p className="font-semibold text-[#1F1712]">{val}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Priority */}
              <div>
                <h3 className="mb-2 font-bold text-[#1F1712]">Top Budget Priority</h3>
                <span className="inline-block rounded-lg bg-[#7F160C]/10 border border-[#7F160C]/20 px-3.5 py-1.5 text-sm font-semibold text-[#7F160C]">
                  {prioritySector}
                </span>
              </div>

              {/* Wallet Distribution */}
              <div>
                <h3 className="mb-2 font-bold text-[#1F1712]">Wallet Distribution</h3>
                <div className="space-y-2">
                  {allocatedList.map(([sector, amount]) => (
                    <div
                      key={sector}
                      className="flex justify-between gap-3 border-b border-gray-100 py-2 text-sm"
                    >
                      <span className="text-[#1F1712]">{sector}</span>
                      <span className="shrink-0 font-bold text-[#7F160C]">{amount} points</span>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-right text-sm font-bold text-[#1F1712]">
                  Total: {totalAllocated} / {BUDGET_WALLET_TOTAL} points
                </p>
              </div>

              {/* Role-Based Priorities */}
              <div>
                <h3 className="mb-2 font-bold text-[#1F1712]">Role-Based Priorities</h3>
                <div className="space-y-2.5">
                  {selectedTopics.map((topic) => (
                    <div
                      key={topic}
                      className="rounded-lg border border-gray-200 bg-white p-3 text-sm font-semibold text-[#7F160C]"
                    >
                      {topic}
                    </div>
                  ))}
                </div>
                {suggestion.trim() && (
                  <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
                    <p className="text-xs font-bold text-[#1F1712]">Your Suggestion</p>
                    <p className="mt-1.5 whitespace-pre-wrap text-sm text-gray-600">
                      {suggestion.trim()}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 px-5 sm:px-7 py-4 border-t border-gray-100 bg-gray-50">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setReviewOpen(false)}
                className="px-5 py-2.5 rounded-xl border border-gray-300 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
              >
                Continue Editing
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleFinalSubmit}
                className="px-6 py-2.5 rounded-xl bg-[#7F160C] hover:bg-[#69120A] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Submitting..." : "Final Submit"}
              </button>
            </div>
          </div>
        </div>
      )}

      <ParticipantDetailsModal
        open={detailsModalOpen}
        initialValues={participant}
        onSave={handleSaveParticipant}
        onCancel={() => setDetailsModalOpen(false)}
      />
    </section>
  );
}
