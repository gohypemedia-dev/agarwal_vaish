import React from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Coins,
  FileX2,
  Landmark,
  MapPin,
  User,
} from "lucide-react";
import { prisma } from "@/lib/server/prisma";
import { findBudgetExpectationLocalByPhone } from "@/lib/server/budget-expectations";
import {
  BUDGET_WALLET_TOTAL,
  BUDGET_YEAR_LABEL,
  type BalanceAllocationItem,
  type RolePrioritySubmission,
} from "@/lib/budget-expectations-data";

export const dynamic = "force-dynamic";

function normalizePhone(raw: string): string {
  const digits = decodeURIComponent(raw).replace(/\D/g, "");
  if (digits.length >= 10) return digits.slice(-10);
  return decodeURIComponent(raw).trim();
}

export default async function BudgetExpectationPublicPage({
  params,
}: {
  params: Promise<{ phone: string }>;
}) {
  const { phone: rawPhone } = await params;
  const phone = normalizePhone(rawPhone);

  let record: {
    name: string;
    role: string;
    city: string;
    state: string;
    prioritySector: string;
    balanceAllocations: unknown;
    totalAllocatedPoints: number;
    rolePriority: unknown;
  } | null = null;

  if (phone) {
    if (process.env.DATABASE_URL) {
      try {
        record = await prisma.budgetExpectation.findUnique({
          where: { phone },
          select: {
            name: true,
            role: true,
            city: true,
            state: true,
            prioritySector: true,
            balanceAllocations: true,
            totalAllocatedPoints: true,
            rolePriority: true,
          },
        });
      } catch {
        record = null;
      }
    } else {
      record = await findBudgetExpectationLocalByPhone(phone);
    }
  }

  if (!record) {
    return (
      <div className="min-h-[70vh] bg-[#FFF9F2] flex flex-col items-center justify-center px-4 text-center">
        <FileX2 className="w-12 h-12 text-gray-300" />
        <h1 className="mt-4 text-2xl font-bold text-[#1F1712]">
          Budget Expectation Not Found
        </h1>
        <p className="mt-2 max-w-md text-sm text-gray-500">
          We couldn&apos;t find a submitted budget expectation associated with this link.
        </p>
        <Link
          href="/budget-expectation"
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#7F160C] hover:bg-[#69120A] px-6 py-2.5 text-sm font-semibold text-white transition-colors"
        >
          Share Your Expectations
        </Link>
      </div>
    );
  }

  const allocations = Array.isArray(record.balanceAllocations)
    ? (record.balanceAllocations as BalanceAllocationItem[])
    : [];
  const totalAllocated = allocations.reduce((sum, a) => sum + Number(a.amount || 0), 0);
  const rolePriority = (record.rolePriority || {}) as RolePrioritySubmission;

  return (
    <div className="min-h-screen bg-[#FFF9F2] py-8 md:py-12 px-4">
      <div className="mx-auto max-w-4xl space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-l-4 border-[#7F160C] pl-3.5">
          <div>
            <p className="text-sm font-extrabold uppercase tracking-wide text-[#1F1712] md:text-base">
              UNION BUDGET <span className="text-[#7F160C]">{BUDGET_YEAR_LABEL}</span>
            </p>
            <p className="text-xs text-gray-600">People&apos;s Budget Expectations</p>
          </div>
          <Link
            href="/budget-expectation"
            className="inline-flex items-center justify-center rounded-xl bg-[#7F160C] hover:bg-[#69120A] px-4 py-2 text-xs font-bold text-white transition-colors self-start sm:self-auto"
          >
            Share Your Expectations
          </Link>
        </div>

        {/* Participant Card */}
        <section className="rounded-2xl border border-[#7F160C]/30 border-l-4 border-l-[#7F160C] bg-gradient-to-r from-[#FFF3E4] via-white to-[#FFFAF2] p-5 sm:p-6 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#7F160C]/10 text-[#7F160C]">
              <User className="w-7 h-7" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-gray-500">Budget expectations shared by</p>
              <h1 className="mt-0.5 text-xl sm:text-2xl font-bold text-[#1F1712]">
                {record.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                <span className="inline-flex items-center gap-1.5">
                  <Landmark className="w-3.5 h-3.5 text-[#7F160C]" />
                  {record.role}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#7F160C]" />
                  {record.city}, {record.state}
                </span>
              </div>
              <p className="mt-3 border-t border-orange-100 pt-2.5 text-xs text-gray-600">
                These are the views, priorities and suggestions shared for consideration in the Union Budget {BUDGET_YEAR_LABEL}.
              </p>
            </div>
          </div>
        </section>

        {/* Top Priority */}
        <section className="rounded-2xl border border-[#7F160C]/25 bg-white p-5 shadow-xs flex items-center gap-3.5">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#7F160C]/10 text-[#7F160C]">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Top Budget Priority
            </p>
            <h2 className="mt-0.5 text-base sm:text-lg font-bold text-[#1F1712]">
              {record.prioritySector}
            </h2>
          </div>
        </section>

        {/* 100-Point Wallet Allocation */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-xs">
          <div className="flex items-center gap-3 mb-5">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#7F160C]/10 text-[#7F160C]">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1F1712]">Budget Allocation</h2>
              <p className="text-xs text-gray-500">
                Distribution of {BUDGET_WALLET_TOTAL} virtual budget points
              </p>
            </div>
          </div>

          <div className="space-y-3.5">
            {allocations.map((a, idx) => (
              <div key={`${a.sector}-${idx}`}>
                <div className="mb-1 flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <span className="font-medium text-[#1F1712]">{a.sector}</span>
                  <span className="shrink-0 font-bold text-[#7F160C]">{a.amount} points</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-[#7F160C]"
                    style={{ width: `${Math.min(Math.max(Number(a.amount) || 0, 0), 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-3.5 text-xs sm:text-sm">
            <span className="text-gray-500 font-medium">Total Allocated</span>
            <span className="font-bold text-[#1F1712]">
              {totalAllocated} / {BUDGET_WALLET_TOTAL} points
            </span>
          </div>
        </section>

        {/* Role-Based Priorities */}
        <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#7F160C]/10 text-[#7F160C]">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1F1712]">Role-Based Priorities</h2>
              <p className="text-xs text-gray-500">
                Top three priorities shared as a {record.role}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {(rolePriority.topics || []).length > 0 ? (
              rolePriority.topics.map((topic, idx) => (
                <div
                  key={topic}
                  className="flex items-start gap-3 rounded-xl border border-[#E8DFD3] bg-[#FFF9F2] px-3.5 py-3"
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-[#7F160C]/15 text-xs font-bold text-[#7F160C]">
                    {idx + 1}
                  </span>
                  <p className="text-sm font-semibold text-[#1F1712] pt-0.5">{topic}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-500">No priorities submitted.</p>
            )}
          </div>

          {rolePriority.suggestion && (
            <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-3.5">
              <h3 className="text-xs font-bold text-[#1F1712]">Additional Suggestion</h3>
              <p className="mt-1.5 whitespace-pre-wrap text-xs sm:text-sm leading-relaxed text-gray-600">
                {rolePriority.suggestion}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
