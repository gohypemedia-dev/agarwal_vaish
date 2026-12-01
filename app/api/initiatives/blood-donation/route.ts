import { NextResponse } from "next/server";
import { prisma } from "@/lib/server/prisma";
import { requireAdminApi } from "@/lib/server/auth";
import { generateInitiativeId } from "@/lib/initiatives-config";

export const dynamic = "force-dynamic";

// Public POST: Register as a blood donor
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      fullName,
      gender,
      dob,
      age,
      bloodGroup,
      gotra,
      phone,
      alternatePhone,
      email,
      city,
      state,
      address,
      lastDonatedDate,
      availabilityStatus,
      medicalConditions,
      willingForEmergency,
    } = body;

    if (!fullName || !bloodGroup || !phone || !city || !state) {
      return NextResponse.json(
        { error: "Full Name, Blood Group, Mobile Phone, City, and State are required." },
        { status: 400 }
      );
    }

    const cleanPhone = String(phone).replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    const parsedAge = age ? parseInt(String(age), 10) : null;
    if (parsedAge !== null && (isNaN(parsedAge) || parsedAge < 18 || parsedAge > 65)) {
      return NextResponse.json(
        { error: "Blood donor age must be between 18 and 65 years." },
        { status: 400 }
      );
    }

    const donorId = generateInitiativeId("BLD");

    if (!(prisma as any).bloodDonor?.create) {
      return NextResponse.json(
        { error: "Database client needs reload. Please restart the dev server (npm run dev) and try again." },
        { status: 503 }
      );
    }

    const donor = await prisma.bloodDonor.create({
      data: {
        donorId,
        fullName: String(fullName).trim(),
        gender: gender ? String(gender).trim() : null,
        dob: dob ? String(dob).trim() : null,
        age: parsedAge,
        bloodGroup: String(bloodGroup).trim(),
        gotra: gotra ? String(gotra).trim() : null,
        phone: cleanPhone.slice(-10),
        alternatePhone: alternatePhone ? String(alternatePhone).replace(/\D/g, "").slice(-10) : null,
        email: email ? String(email).trim() : null,
        city: String(city).trim(),
        state: String(state).trim(),
        address: address ? String(address).trim() : null,
        lastDonatedDate: lastDonatedDate ? String(lastDonatedDate).trim() : null,
        availabilityStatus: availabilityStatus ? String(availabilityStatus).trim() : "AVAILABLE",
        medicalConditions: medicalConditions ? String(medicalConditions).trim() : null,
        willingForEmergency: willingForEmergency !== undefined ? Boolean(willingForEmergency) : true,
        status: "PENDING",
      },
    });

    return NextResponse.json(
      {
        success: true,
        donorId: donor.donorId,
        message: "Blood donor registration submitted successfully!",
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Blood donor registration error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to register blood donor. Please try again later." },
      { status: 500 }
    );
  }
}

// Admin GET: Fetch all blood donors
export async function GET(req: Request) {
  try {
    const auth = await requireAdminApi(req);
    if (auth instanceof Response) return auth;

    const donors = await prisma.bloodDonor.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ donors });
  } catch (error: any) {
    console.error("Error fetching blood donors:", error);
    return NextResponse.json(
      { error: "Failed to fetch blood donors" },
      { status: 500 }
    );
  }
}
