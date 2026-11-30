import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { requireAdminApi } from "@/lib/server/auth";
import { generateInitiativeId } from "@/lib/initiatives-config";

export const dynamic = "force-dynamic";

// Public POST: Submit business exchange listing
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      businessName,
      ownerName,
      category,
      industry,
      phone,
      alternatePhone,
      email,
      city,
      state,
      address,
      pincode,
      description,
      offerings,
      requirements,
      yearEstablished,
      gstin,
      website,
      turnoverRange,
    } = body;

    if (!businessName || !ownerName || !category || !phone || !email || !city || !state || !description) {
      return NextResponse.json(
        { error: "Business Name, Owner Name, Category, Phone, Email, City, State and Description are required." },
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

    const listingId = generateInitiativeId("BIZ");

    const record = await prisma.businessListing.create({
      data: {
        listingId,
        businessName: businessName.trim(),
        ownerName: ownerName.trim(),
        category: category.trim(),
        industry: industry || null,
        phone: cleanPhone,
        alternatePhone: alternatePhone ? alternatePhone.replace(/\D/g, "") : null,
        email: email.trim().toLowerCase(),
        city: city.trim(),
        state: state.trim(),
        address: address || null,
        pincode: pincode || null,
        description: description.trim(),
        offerings: offerings || null,
        requirements: requirements || null,
        yearEstablished: yearEstablished || null,
        gstin: gstin ? gstin.trim().toUpperCase() : null,
        website: website || null,
        turnoverRange: turnoverRange || null,
        status: "PENDING",
      },
    });

    return NextResponse.json({
      success: true,
      listingId: record.listingId,
      message: "Business listing submitted successfully.",
    });
  } catch (error: any) {
    console.error("Error creating business listing:", error);
    return NextResponse.json(
      { error: "Failed to submit business listing. Please try again." },
      { status: 500 }
    );
  }
}

// Admin GET: List all business listings
export async function GET(req: Request) {
  try {
    const auth = await requireAdminApi(req);
    if (auth instanceof Response) return auth;

    const url = new URL(req.url);
    const q = url.searchParams.get("q")?.trim() || "";
    const status = url.searchParams.get("status") || "ALL";
    const category = url.searchParams.get("category") || "ALL";
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") || "25", 10)));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (status !== "ALL") where.status = status;
    if (category !== "ALL") where.category = category;

    if (q) {
      where.OR = [
        { listingId: { contains: q, mode: "insensitive" } },
        { businessName: { contains: q, mode: "insensitive" } },
        { ownerName: { contains: q, mode: "insensitive" } },
        { phone: { contains: q } },
        { email: { contains: q, mode: "insensitive" } },
        { city: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { gstin: { contains: q, mode: "insensitive" } },
      ];
    }

    const [items, total, stats] = await Promise.all([
      prisma.businessListing.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.businessListing.count({ where }),
      prisma.businessListing.groupBy({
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
    console.error("Error fetching business listings:", error);
    return NextResponse.json(
      { error: "Failed to fetch business listings" },
      { status: 500 }
    );
  }
}
