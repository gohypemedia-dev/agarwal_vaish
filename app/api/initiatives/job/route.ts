import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { requireAdminApi } from "@/lib/server/auth";
import { generateInitiativeId } from "@/lib/initiatives-config";

export const dynamic = "force-dynamic";

// Public POST: Submit job seeker application
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      fullName,
      gender,
      dob,
      phone,
      alternatePhone,
      email,
      city,
      state,
      nativePlace,
      gotra,
      education,
      specialization,
      skills,
      experienceYears,
      currentCompany,
      currentDesignation,
      currentCtc,
      expectedCtc,
      preferredJobType,
      preferredRoles,
      preferredCities,
      resumeUrl,
      resumeFileName,
      bio,
    } = body;

    if (!fullName || !phone || !email || !education || !skills || !city || !state) {
      return NextResponse.json(
        { error: "Full Name, Phone, Email, Education, Skills, City and State are required." },
        { status: 400 }
      );
    }

    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    const applicationId = generateInitiativeId("JOB");

    const record = await prisma.jobApplication.create({
      data: {
        applicationId,
        fullName: fullName.trim(),
        gender: gender || null,
        dob: dob || null,
        phone: cleanPhone,
        alternatePhone: alternatePhone ? alternatePhone.replace(/\D/g, "") : null,
        email: email.trim().toLowerCase(),
        city: city.trim(),
        state: state.trim(),
        nativePlace: nativePlace || null,
        gotra: gotra || null,
        education: education.trim(),
        specialization: specialization || null,
        skills: skills.trim(),
        experienceYears: experienceYears || "0",
        currentCompany: currentCompany || null,
        currentDesignation: currentDesignation || null,
        currentCtc: currentCtc || null,
        expectedCtc: expectedCtc || null,
        preferredJobType: preferredJobType || "FULL_TIME",
        preferredRoles: preferredRoles || null,
        preferredCities: preferredCities || null,
        resumeUrl: resumeUrl || null,
        resumeFileName: resumeFileName || null,
        bio: bio || null,
        status: "PENDING",
      },
    });

    return NextResponse.json({
      success: true,
      applicationId: record.applicationId,
      message: "Job seeker application submitted successfully.",
    });
  } catch (error: any) {
    console.error("Error creating job application:", error);
    return NextResponse.json(
      { error: "Failed to submit job application. Please try again." },
      { status: 500 }
    );
  }
}

// Admin GET: List all job applications
export async function GET(req: Request) {
  try {
    const auth = await requireAdminApi(req);
    if (auth instanceof Response) return auth;

    const url = new URL(req.url);
    const q = url.searchParams.get("q")?.trim() || "";
    const status = url.searchParams.get("status") || "ALL";
    const experience = url.searchParams.get("experience") || "ALL";
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") || "25", 10)));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (status !== "ALL") where.status = status;
    if (experience !== "ALL") where.experienceYears = experience;

    if (q) {
      where.OR = [
        { applicationId: { contains: q, mode: "insensitive" } },
        { fullName: { contains: q, mode: "insensitive" } },
        { phone: { contains: q } },
        { email: { contains: q, mode: "insensitive" } },
        { city: { contains: q, mode: "insensitive" } },
        { education: { contains: q, mode: "insensitive" } },
        { skills: { contains: q, mode: "insensitive" } },
        { preferredRoles: { contains: q, mode: "insensitive" } },
      ];
    }

    const [items, total, stats] = await Promise.all([
      prisma.jobApplication.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.jobApplication.count({ where }),
      prisma.jobApplication.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
    ]);

    return NextResponse.json({
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      stats: stats.reduce((acc: any, s) => {
        acc[s.status] = s._count._all;
        return acc;
      }, {}),
    });
  } catch (error: any) {
    console.error("Error fetching job applications:", error);
    return NextResponse.json(
      { error: "Failed to fetch job applications" },
      { status: 500 }
    );
  }
}
