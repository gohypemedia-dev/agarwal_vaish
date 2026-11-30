import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { requireAdminApi } from "@/lib/server/auth";
import { generateInitiativeId } from "@/lib/initiatives-config";

export const dynamic = "force-dynamic";

// Public POST: Submit matrimonial profile
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      profileFor,
      fullName,
      gender,
      dob,
      age,
      height,
      gotra,
      motherGotra,
      maritalStatus,
      manglik,
      education,
      occupation,
      employedIn,
      annualIncome,
      fatherName,
      fatherOccupation,
      motherName,
      motherOccupation,
      familyType,
      familyValues,
      siblings,
      city,
      state,
      nativePlace,
      phone,
      alternatePhone,
      email,
      partnerExpectations,
      photoUrl,
      photos,
    } = body;

    if (!fullName || !gender || !city || !state || !phone) {
      return NextResponse.json(
        { error: "Full Name, Gender, City, State and Mobile Phone are required." },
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

    const profileId = generateInitiativeId("MAT");

    const record = await prisma.matrimonialProfile.create({
      data: {
        profileId,
        profileFor: profileFor || "SELF",
        fullName: fullName.trim(),
        gender: gender.toUpperCase(),
        dob: dob || null,
        age: age ? Number(age) : null,
        height: height || null,
        gotra: gotra || null,
        motherGotra: motherGotra || null,
        maritalStatus: maritalStatus || "NEVER_MARRIED",
        manglik: manglik || "NO",
        education: education || null,
        occupation: occupation || null,
        employedIn: employedIn || null,
        annualIncome: annualIncome || null,
        fatherName: fatherName || null,
        fatherOccupation: fatherOccupation || null,
        motherName: motherName || null,
        motherOccupation: motherOccupation || null,
        familyType: familyType || null,
        familyValues: familyValues || null,
        siblings: siblings || null,
        city: city.trim(),
        state: state.trim(),
        nativePlace: nativePlace || null,
        phone: cleanPhone,
        alternatePhone: alternatePhone ? alternatePhone.replace(/\D/g, "") : null,
        email: email ? email.trim().toLowerCase() : null,
        partnerExpectations: partnerExpectations || null,
        photoUrl: Array.isArray(photos) && photos.length > 0 ? photos[0] : photoUrl || null,
        photos: Array.isArray(photos) ? photos.slice(0, 3) : photoUrl ? [photoUrl] : [],
        status: "PENDING",
      },
    });

    return NextResponse.json({
      success: true,
      profileId: record.profileId,
      message: "Matrimonial profile submitted successfully.",
    });
  } catch (error: any) {
    console.error("Error creating matrimonial profile:", error);
    return NextResponse.json(
      { error: "Failed to submit matrimonial profile. Please try again." },
      { status: 500 }
    );
  }
}

// Admin GET: List all matrimonial profiles
export async function GET(req: Request) {
  try {
    const auth = await requireAdminApi(req);
    if (auth instanceof Response) return auth;

    const url = new URL(req.url);
    const q = url.searchParams.get("q")?.trim() || "";
    const status = url.searchParams.get("status") || "ALL";
    const gender = url.searchParams.get("gender") || "ALL";
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") || "25", 10)));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (status !== "ALL") where.status = status;
    if (gender !== "ALL") where.gender = gender;

    if (q) {
      where.OR = [
        { profileId: { contains: q, mode: "insensitive" } },
        { fullName: { contains: q, mode: "insensitive" } },
        { phone: { contains: q } },
        { city: { contains: q, mode: "insensitive" } },
        { gotra: { contains: q, mode: "insensitive" } },
        { education: { contains: q, mode: "insensitive" } },
        { occupation: { contains: q, mode: "insensitive" } },
      ];
    }

    const [items, total, stats] = await Promise.all([
      prisma.matrimonialProfile.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.matrimonialProfile.count({ where }),
      prisma.matrimonialProfile.groupBy({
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
    console.error("Error fetching matrimonial profiles:", error);
    return NextResponse.json(
      { error: "Failed to fetch matrimonial profiles" },
      { status: 500 }
    );
  }
}
