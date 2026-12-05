"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Award,
  BarChart3,
  Calendar,
  Coins,
  Eye,
  Landmark,
  ListChecks,
  MapPin,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  BUDGET_ROLES,
  BUDGET_WALLET_TOTAL,
  BUDGET_YEAR_LABEL,
  PRIORITY_SECTORS,
  type BalanceAllocationItem,
  type BudgetExpectationRecord,
  type RolePrioritySubmission,
} from "@/lib/budget-expectations-data";

interface BudgetAnalysis {
  overview: {
    totalSubmissions: number;
    participantsWithAllocations: number;
    totalAllocatedPoints: number;
    averageAllocatedPoints: number;
  };
  prioritySectors: { sector: string; participants: number; percentage: number }[];
  walletSectors: {
    sector: string;
    totalPoints: number;
    participants: number;
    pointsPercentage: number;
    participantPercentage: number;
  }[];
  roles: { role: string; participants: number; percentage: number }[];
  states: { state: string; participants: number; percentage: number }[];
  rolePriorities: {
    role: string;
    suggestionsReceived: number;
    topics: { topic: string; participants: number }[];
  }[];
}

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function BudgetExpectationsManager() {
  const [activeTab, setActiveTab] = useState<"submissions" | "analysis">("submissions");
  const [items, setItems] = useState<BudgetExpectationRecord[]>([]);
  const [analysis, setAnalysis] = useState<BudgetAnalysis | null>(null);
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [sectorFilter, setSectorFilter] = useState("");
  const [sort, setSort] = useState<"recent_first" | "oldest_first">("recent_first");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [selectedItem, setSelectedItem] = useState<BudgetExpectationRecord | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        sort,
        includeAnalysis: "1",
      });
      if (search) params.set("search", search);
      if (roleFilter) params.set("role", roleFilter);
      if (sectorFilter) params.set("prioritySector", sectorFilter);

      const res = await fetch(`/api/admin/budget-expectations?${params.toString()}`);
      if (!res.ok) return;
      const data = await res.json();
      setItems(data.items || []);
      setTotalItems(data.paginationDetails?.totalItems || 0);
      setTotalPages(data.paginationDetails?.totalPages || 0);
      if (data.analysis) setAnalysis(data.analysis);
    } finally {
      setLoading(false);
    }
  }, [page, limit, sort, search, roleFilter, sectorFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      setDeleting(true);
      const res = await fetch(`/api/admin/budget-expectations/${deleteId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDeleteId(null);
        await fetchData();
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setSearch("");
    setRoleFilter("");
    setSectorFilter("");
    setSort("recent_first");
    setPage(1);
  };

  const selectedAllocations = Array.isArray(selectedItem?.balanceAllocations)
    ? (selectedItem.balanceAllocations as BalanceAllocationItem[])
    : [];
  const selectedTotal = selectedAllocations.reduce((s, a) => s + Number(a.amount || 0), 0);
  const selectedRolePriority = (selectedItem?.rolePriority || {}) as RolePrioritySubmission;

  return (
    <div className="space-y-6">
      {/* Header + Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#2B201A]">
            Union Budget {BUDGET_YEAR_LABEL} Expectations
          </h1>
          <p className="text-sm text-[#2B201A]/70 mt-1">
            View participant submissions, 100-point wallet distributions, and aggregated insights.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchData}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-[#7F160C]/25 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#7F160C] hover:bg-[#FFF9F2] transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>{loading ? "Syncing..." : "Sync Live View"}</span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E8DFD3] pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("submissions")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "submissions"
              ? "bg-[#7F160C] text-white"
              : "bg-white text-[#2B201A]/75 border border-[#E8DFD3] hover:bg-[#FFF9F2]"
          }`}
        >
          <ListChecks className="w-4 h-4" />
          <span>Submissions ({totalItems})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("analysis")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "analysis"
              ? "bg-[#7F160C] text-white"
              : "bg-white text-[#2B201A]/75 border border-[#E8DFD3] hover:bg-[#FFF9F2]"
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Analytics & Insights</span>
        </button>
      </div>

      {/* TAB 1: SUBMISSIONS */}
      {activeTab === "submissions" && (
        <div className="space-y-5">
          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-white p-4 rounded-xl border border-[#E8DFD3] shadow-xs">
            <div className="md:col-span-4 relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search name, phone, city..."
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-[#7F160C]"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full h-10 px-3 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:border-[#7F160C]"
              >
                <option value="">All Roles</option>
                {BUDGET_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={sectorFilter}
                onChange={(e) => {
                  setSectorFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full h-10 px-3 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:border-[#7F160C]"
              >
                <option value="">All Priority Sectors</option>
                {PRIORITY_SECTORS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 flex gap-2">
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as "recent_first" | "oldest_first");
                  setPage(1);
                }}
                className="w-full h-10 px-2.5 rounded-lg border border-gray-300 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#7F160C]"
              >
                <option value="recent_first">Recent First</option>
                <option value="oldest_first">Oldest First</option>
              </select>
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-3 h-10 rounded-lg border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer shrink-0"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-xl border border-[#E8DFD3] shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FFF9F2] border-b border-[#E8DFD3] text-xs font-bold uppercase text-[#2B201A]/75">
                    <th className="py-3 px-4">S.No</th>
                    <th className="py-3 px-4">Participant</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4">Top Priority Sector</th>
                    <th className="py-3 px-4">Points</th>
                    <th className="py-3 px-4">Submitted At</th>
                    <th className="py-3 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {loading && items.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-gray-500">
                        Loading budget expectations...
                      </td>
                    </tr>
                  ) : items.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-gray-500">
                        No budget expectation submissions found yet.
                      </td>
                    </tr>
                  ) : (
                    items.map((item, idx) => (
                      <tr key={item.id} className="hover:bg-[#FFFDF9]">
                        <td className="py-3 px-4 text-gray-500">
                          {(page - 1) * limit + idx + 1}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#1F1712]">{item.name}</p>
                          <p className="text-xs text-gray-500">{item.role}</p>
                        </td>
                        <td className="py-3 px-4 text-gray-700 font-mono text-xs sm:text-sm">
                          {item.phone}
                          {item.email && (
                            <p className="text-xs font-sans text-gray-400">{item.email}</p>
                          )}
                        </td>
                        <td className="py-3 px-4 text-gray-700">
                          {item.city}, {item.state}
                        </td>
                        <td className="py-3 px-4 max-w-[240px]">
                          <span className="line-clamp-2 text-xs font-semibold text-[#7F160C]">
                            {item.prioritySector}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-bold text-[#1F1712]">
                          {item.totalAllocatedPoints} / {BUDGET_WALLET_TOTAL}
                        </td>
                        <td className="py-3 px-4 text-xs text-gray-500 whitespace-nowrap">
                          {formatDate(item.createdAt)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedItem(item)}
                              title="View full submission"
                              className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteId(item.id)}
                              title="Delete submission"
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalItems > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-gray-100 bg-[#FFFDF9] text-xs sm:text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <span>Rows:</span>
                  <select
                    value={limit}
                    onChange={(e) => {
                      setLimit(Number(e.target.value));
                      setPage(1);
                    }}
                    className="h-8 px-2 rounded border border-gray-300 bg-white text-xs"
                  >
                    {[10, 25, 50].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                  <span>Total: {totalItems}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1 rounded border border-gray-300 bg-white disabled:opacity-40 cursor-pointer"
                  >
                    Prev
                  </button>
                  <span className="text-gray-600">
                    Page {page} of {Math.max(1, totalPages)}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="px-3 py-1 rounded border border-gray-300 bg-white disabled:opacity-40 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: ANALYTICS & INSIGHTS */}
      {activeTab === "analysis" && analysis && (
        <div className="space-y-6">
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="rounded-xl border border-[#E8DFD3] bg-white p-4 shadow-xs flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">Total Participants</p>
                <p className="mt-2 text-2xl font-bold text-[#1F1712]">
                  {analysis.overview.totalSubmissions}
                </p>
                <p className="mt-1 text-xs text-gray-500">Total submitted responses</p>
              </div>
              <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                <Users className="w-5 h-5" />
              </div>
            </div>

            <div className="rounded-xl border border-[#E8DFD3] bg-white p-4 shadow-xs flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">
                  Participants Allocating Points
                </p>
                <p className="mt-2 text-2xl font-bold text-[#1F1712]">
                  {analysis.overview.participantsWithAllocations}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {analysis.overview.totalSubmissions > 0
                    ? (
                        (analysis.overview.participantsWithAllocations /
                          analysis.overview.totalSubmissions) *
                        100
                      ).toFixed(1)
                    : 0}
                  % of total participants
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-green-50 text-green-600">
                <Award className="w-5 h-5" />
              </div>
            </div>

            <div className="rounded-xl border border-[#E8DFD3] bg-white p-4 shadow-xs flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">Total Points Allocated</p>
                <p className="mt-2 text-2xl font-bold text-[#1F1712]">
                  {analysis.overview.totalAllocatedPoints}
                </p>
                <p className="mt-1 text-xs text-gray-500">Virtual wallet points distributed</p>
              </div>
              <div className="p-2.5 rounded-xl bg-orange-50 text-[#7F160C]">
                <Coins className="w-5 h-5" />
              </div>
            </div>

            <div className="rounded-xl border border-[#E8DFD3] bg-white p-4 shadow-xs flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">Average Points Allocated</p>
                <p className="mt-2 text-2xl font-bold text-[#1F1712]">
                  {analysis.overview.averageAllocatedPoints}
                </p>
                <p className="mt-1 text-xs text-gray-500">Average points per participant</p>
              </div>
              <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600">
                <BarChart3 className="w-5 h-5" />
              </div>
            </div>
          </div>

          {analysis.overview.totalSubmissions === 0 ? (
            <div className="rounded-xl border border-[#E8DFD3] bg-white p-12 text-center">
              <Landmark className="w-10 h-10 text-gray-300 mx-auto" />
              <p className="mt-3 font-semibold text-[#1F1712]">No Budget Expectations Yet</p>
              <p className="mt-1 text-sm text-gray-500">
                Analytics will appear here once participants submit their responses.
              </p>
            </div>
          ) : (
            <>
              {/* Priority Sectors & Wallet Distribution */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                <div className="rounded-xl border border-[#E8DFD3] bg-white p-5 shadow-xs">
                  <h2 className="font-bold text-[#1F1712]">Top Budget Priorities</h2>
                  <p className="text-xs text-gray-500 mb-4">
                    Participants&apos; selected top priority sectors
                  </p>
                  <div className="space-y-4">
                    {analysis.prioritySectors.map((row) => (
                      <div key={row.sector}>
                        <div className="flex justify-between text-xs sm:text-sm mb-1">
                          <span className="font-medium text-[#1F1712]">{row.sector}</span>
                          <span className="font-bold text-[#7F160C] shrink-0">
                            {row.participants} ({row.percentage.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#7F160C]"
                            style={{ width: `${Math.min(row.percentage, 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-[#E8DFD3] bg-white p-5 shadow-xs">
                  <h2 className="font-bold text-[#1F1712]">Virtual Wallet Distribution</h2>
                  <p className="text-xs text-gray-500 mb-4">
                    How participants distributed their {BUDGET_WALLET_TOTAL} virtual points
                  </p>
                  <div className="space-y-4">
                    {analysis.walletSectors.map((row) => (
                      <div key={row.sector}>
                        <div className="flex justify-between text-xs sm:text-sm mb-1">
                          <span className="font-medium text-[#1F1712]">{row.sector}</span>
                          <span className="font-bold text-[#7F160C] shrink-0">
                            {row.totalPoints} pts ({row.pointsPercentage.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#7F160C]"
                            style={{ width: `${Math.min(row.pointsPercentage, 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Roles & States */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                <div className="rounded-xl border border-[#E8DFD3] bg-white p-5 shadow-xs">
                  <h2 className="font-bold text-[#1F1712] mb-4">Participation by Role</h2>
                  <div className="space-y-3">
                    {analysis.roles.map((row) => (
                      <div key={row.role}>
                        <div className="flex justify-between text-xs sm:text-sm mb-1">
                          <span className="font-medium text-[#1F1712]">{row.role}</span>
                          <span className="font-semibold text-gray-700">
                            {row.participants} ({row.percentage.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-sky-600"
                            style={{ width: `${Math.min(row.percentage, 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-[#E8DFD3] bg-white p-5 shadow-xs">
                  <h2 className="font-bold text-[#1F1712] mb-4">Participation by State</h2>
                  <div className="space-y-3">
                    {analysis.states.map((row) => (
                      <div key={row.state}>
                        <div className="flex justify-between text-xs sm:text-sm mb-1">
                          <span className="font-medium text-[#1F1712]">{row.state}</span>
                          <span className="font-semibold text-gray-700">
                            {row.participants} ({row.percentage.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-emerald-600"
                            style={{ width: `${Math.min(row.percentage, 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Role-Based Priorities Breakdown */}
              <div className="rounded-xl border border-[#E8DFD3] bg-white p-5 shadow-xs">
                <h2 className="font-bold text-[#1F1712]">Role-Based Priorities Analysis</h2>
                <p className="text-xs text-gray-500 mb-4">
                  Top selected topics and written suggestions across participant roles
                </p>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {analysis.rolePriorities.map((rp) => (
                    <div key={rp.role} className="rounded-xl border border-gray-200 p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-sm text-[#1F1712]">{rp.role}</h3>
                        <span className="text-xs font-semibold text-[#7F160C] bg-[#FFF9F2] px-2.5 py-0.5 rounded-full border border-[#7F160C]/20">
                          {rp.suggestionsReceived} suggestions
                        </span>
                      </div>
                      <div className="space-y-2">
                        {rp.topics.slice(0, 5).map((t) => (
                          <div
                            key={t.topic}
                            className="flex items-center justify-between gap-2 text-xs border-b border-gray-100 pb-1.5 last:border-0"
                          >
                            <span className="text-gray-700">{t.topic}</span>
                            <span className="font-bold text-[#1F1712] shrink-0">
                              {t.participants}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* VIEW DETAILS MODAL */}
      {selectedItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-[820px] rounded-2xl bg-white shadow-2xl border border-[#E8DFD3] my-6 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <p className="font-bold text-[#1F1712]">Union Budget {BUDGET_YEAR_LABEL}</p>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[75vh] overflow-y-auto p-6 space-y-5">
              {/* Hero Banner */}
              <div className="rounded-2xl bg-[#7F160C] p-5 text-white">
                <p className="text-xs text-white/80">Budget expectations shared by</p>
                <h2 className="mt-1 text-2xl font-bold">{selectedItem.name}</h2>
                <p className="mt-2 text-sm text-white/90 flex flex-wrap items-center gap-3">
                  <span>{selectedItem.role}</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {selectedItem.city}, {selectedItem.state}
                  </span>
                </p>
                <p className="mt-3 text-xs text-white/80 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  Submitted on {formatDate(selectedItem.createdAt)}
                </p>
              </div>

              {/* Top Priority */}
              <div className="rounded-xl border border-[#7F160C]/20 bg-[#FFF9F2] p-4 flex items-center gap-3">
                <Award className="w-5 h-5 text-[#7F160C] shrink-0" />
                <div>
                  <p className="text-[11px] font-bold uppercase text-gray-500">
                    Top Budget Priority
                  </p>
                  <p className="font-bold text-[#1F1712]">{selectedItem.prioritySector}</p>
                </div>
              </div>

              {/* Wallet Allocation */}
              <div className="rounded-xl border border-gray-200 p-4 space-y-3">
                <h3 className="font-bold text-[#1F1712]">Budget Allocation</h3>
                {selectedAllocations.map((a, idx) => (
                  <div key={`${a.sector}-${idx}`}>
                    <div className="flex justify-between text-xs sm:text-sm mb-1">
                      <span className="font-medium text-[#1F1712]">{a.sector}</span>
                      <span className="font-bold text-[#7F160C]">{a.amount} points</span>
                    </div>
                    <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#7F160C]"
                        style={{ width: `${Math.min(Math.max(Number(a.amount) || 0, 0), 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
                <div className="flex justify-between border-t border-gray-100 pt-2.5 text-sm font-bold">
                  <span className="text-gray-500">Total Allocated</span>
                  <span className="text-[#1F1712]">
                    {selectedTotal} / {BUDGET_WALLET_TOTAL} points
                  </span>
                </div>
              </div>

              {/* Role-Based Priorities */}
              <div className="rounded-xl border border-gray-200 p-4 space-y-3">
                <h3 className="font-bold text-[#1F1712]">Role-Based Priorities</h3>
                <div className="space-y-2">
                  {(selectedRolePriority.topics || []).map((t) => (
                    <div
                      key={t}
                      className="rounded-lg bg-[#FFF9F2] border border-[#7F160C]/20 p-3 text-sm font-semibold text-[#1F1712]"
                    >
                      {t}
                    </div>
                  ))}
                </div>
                {selectedRolePriority.suggestion && (
                  <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                    <p className="text-xs font-bold text-[#1F1712]">Additional Suggestion</p>
                    <p className="mt-1.5 whitespace-pre-wrap text-sm text-gray-600">
                      {selectedRolePriority.suggestion}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="px-6 py-3.5 border-t border-gray-100 bg-gray-50 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="px-5 py-2 rounded-lg border border-gray-300 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRM MODAL */}
      {deleteId && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-[#1F1712]">Confirm Delete</h3>
            <p className="text-sm text-gray-600">
              Are you sure you want to delete this budget expectation submission?
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold text-gray-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
