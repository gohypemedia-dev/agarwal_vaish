import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { requireAdminApi } from "@/lib/server/auth";
import type {
  BalanceAllocationItem,
  RolePrioritySubmission,
} from "@/lib/budget-expectations-data";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const auth = await requireAdminApi(req);
    if (auth instanceof Response) return auth;

    if (!process.env.DATABASE_URL) {
      return NextResponse.json({
        items: [],
        paginationDetails: { totalItems: 0, totalPages: 0, page: 1, limit: 10 },
        analysis: {
          overview: {
            totalSubmissions: 0,
            participantsWithAllocations: 0,
            totalAllocatedPoints: 0,
            averageAllocatedPoints: 0,
          },
          prioritySectors: [],
          walletSectors: [],
          roles: [],
          states: [],
          rolePriorities: [],
        },
      });
    }

    const url = new URL(req.url);
    const page = Math.max(1, Number(url.searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") || "10")));
    const search = (url.searchParams.get("search") || "").trim();
    const role = (url.searchParams.get("role") || "").trim();
    const prioritySector = (url.searchParams.get("prioritySector") || "").trim();
    const sort = url.searchParams.get("sort") === "oldest_first" ? "asc" : "desc";
    const includeAnalysis = url.searchParams.get("includeAnalysis") === "1";

    const where: Record<string, unknown> = {};
    if (role) where.role = role;
    if (prioritySector) where.prioritySector = prioritySector;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { city: { contains: search, mode: "insensitive" } },
        { state: { contains: search, mode: "insensitive" } },
      ];
    }

    const [totalItems, items] = await Promise.all([
      prisma.budgetExpectation.count({ where }),
      prisma.budgetExpectation.findMany({
        where,
        orderBy: { createdAt: sort },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    let analysis: unknown = undefined;
    if (includeAnalysis) {
      const allRows = await prisma.budgetExpectation.findMany({
        select: {
          role: true,
          state: true,
          prioritySector: true,
          balanceAllocations: true,
          totalAllocatedPoints: true,
          rolePriority: true,
        },
      });

      const totalSubmissions = allRows.length;
      let participantsWithAllocations = 0;
      let totalAllocatedPoints = 0;

      const priorityMap = new Map<string, number>();
      const walletMap = new Map<string, { totalPoints: number; participants: number }>();
      const roleMap = new Map<string, number>();
      const stateMap = new Map<string, number>();
      const roleTopicsMap = new Map<
        string,
        { suggestionsReceived: number; topics: Map<string, number> }
      >();

      for (const row of allRows) {
        priorityMap.set(
          row.prioritySector,
          (priorityMap.get(row.prioritySector) || 0) + 1
        );
        roleMap.set(row.role, (roleMap.get(row.role) || 0) + 1);
        stateMap.set(row.state, (stateMap.get(row.state) || 0) + 1);

        const allocs = Array.isArray(row.balanceAllocations)
          ? (row.balanceAllocations as unknown as BalanceAllocationItem[])
          : [];
        if (allocs.some((a) => Number(a.amount) > 0)) {
          participantsWithAllocations += 1;
        }
        totalAllocatedPoints += Number(row.totalAllocatedPoints || 0);

        for (const a of allocs) {
          const amt = Number(a.amount || 0);
          if (amt > 0 && a.sector) {
            const cur = walletMap.get(a.sector) || { totalPoints: 0, participants: 0 };
            cur.totalPoints += amt;
            cur.participants += 1;
            walletMap.set(a.sector, cur);
          }
        }

        const rp = (row.rolePriority || {}) as unknown as RolePrioritySubmission;
        const rpEntry = roleTopicsMap.get(row.role) || {
          suggestionsReceived: 0,
          topics: new Map<string, number>(),
        };
        if (rp.suggestion && rp.suggestion.trim()) {
          rpEntry.suggestionsReceived += 1;
        }
        for (const topic of rp.topics || []) {
          rpEntry.topics.set(topic, (rpEntry.topics.get(topic) || 0) + 1);
        }
        roleTopicsMap.set(row.role, rpEntry);
      }

      analysis = {
        overview: {
          totalSubmissions,
          participantsWithAllocations,
          totalAllocatedPoints,
          averageAllocatedPoints:
            totalSubmissions > 0
              ? Math.round((totalAllocatedPoints / totalSubmissions) * 10) / 10
              : 0,
        },
        prioritySectors: [...priorityMap.entries()]
          .map(([sector, participants]) => ({
            sector,
            participants,
            percentage: totalSubmissions > 0 ? (participants / totalSubmissions) * 100 : 0,
          }))
          .sort((a, b) => b.participants - a.participants),
        walletSectors: [...walletMap.entries()]
          .map(([sector, stats]) => ({
            sector,
            totalPoints: stats.totalPoints,
            participants: stats.participants,
            pointsPercentage:
              totalAllocatedPoints > 0
                ? (stats.totalPoints / totalAllocatedPoints) * 100
                : 0,
            participantPercentage:
              totalSubmissions > 0 ? (stats.participants / totalSubmissions) * 100 : 0,
          }))
          .sort((a, b) => b.totalPoints - a.totalPoints),
        roles: [...roleMap.entries()]
          .map(([r, participants]) => ({
            role: r,
            participants,
            percentage: totalSubmissions > 0 ? (participants / totalSubmissions) * 100 : 0,
          }))
          .sort((a, b) => b.participants - a.participants),
        states: [...stateMap.entries()]
          .map(([state, participants]) => ({
            state,
            participants,
            percentage: totalSubmissions > 0 ? (participants / totalSubmissions) * 100 : 0,
          }))
          .sort((a, b) => b.participants - a.participants),
        rolePriorities: [...roleTopicsMap.entries()].map(([r, entry]) => ({
          role: r,
          suggestionsReceived: entry.suggestionsReceived,
          topics: [...entry.topics.entries()]
            .map(([topic, participants]) => ({ topic, participants }))
            .sort((a, b) => b.participants - a.participants),
        })),
      };
    }

    return NextResponse.json({
      items: items.map((item) => ({
        ...item,
        createdAt: item.createdAt.toISOString(),
        updatedAt: item.updatedAt.toISOString(),
      })),
      paginationDetails: {
        totalItems,
        totalPages: Math.ceil(totalItems / limit),
        page,
        limit,
      },
      ...(analysis ? { analysis } : {}),
    });
  } catch (error) {
    console.error("Admin budget expectations GET error:", error);
    return NextResponse.json(
      { message: "Unable to load budget expectations" },
      { status: 500 }
    );
  }
}
