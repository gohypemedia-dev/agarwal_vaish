import { requireAdminPage } from "@/lib/server/auth";
import { prisma } from "@/lib/server/prisma";
import InitiativesManager, {
  MatrimonialItem,
  JobItem,
  BusinessItem,
  BloodDonorItem,
} from "@/components/admin/initiatives/InitiativesManager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Initiatives Management | AVVS Haryana Admin",
};

export default async function AdminInitiativesPage() {
  await requireAdminPage();

  const matrimonialPromise = (prisma as any).matrimonialProfile?.findMany
    ? (prisma as any).matrimonialProfile.findMany({
        orderBy: { createdAt: "desc" },
      })
    : Promise.resolve([]);

  const jobPromise = (prisma as any).jobApplication?.findMany
    ? (prisma as any).jobApplication.findMany({
        orderBy: { createdAt: "desc" },
      })
    : Promise.resolve([]);

  const businessPromise = (prisma as any).businessListing?.findMany
    ? (prisma as any).businessListing.findMany({
        orderBy: { createdAt: "desc" },
      })
    : Promise.resolve([]);

  const bloodPromise = (prisma as any).bloodDonor?.findMany
    ? (prisma as any).bloodDonor.findMany({
        orderBy: { createdAt: "desc" },
      })
    : Promise.resolve([]);

  const [rawMatrimonials, rawJobs, rawBusinesses, rawBloodDonors] = await Promise.all([
    matrimonialPromise,
    jobPromise,
    businessPromise,
    bloodPromise,
  ]);

  const initialMatrimonial: MatrimonialItem[] = rawMatrimonials.map((m: any) => ({
    id: m.id,
    profileId: m.profileId,
    profileFor: m.profileFor,
    fullName: m.fullName,
    gender: m.gender,
    dob: m.dob,
    age: m.age,
    height: m.height,
    gotra: m.gotra,
    motherGotra: m.motherGotra,
    maritalStatus: m.maritalStatus,
    manglik: m.manglik,
    education: m.education,
    occupation: m.occupation,
    employedIn: m.employedIn,
    annualIncome: m.annualIncome,
    fatherName: m.fatherName,
    fatherOccupation: m.fatherOccupation,
    motherName: m.motherName,
    motherOccupation: m.motherOccupation,
    familyType: m.familyType,
    siblings: m.siblings,
    city: m.city,
    state: m.state,
    nativePlace: m.nativePlace,
    phone: m.phone,
    alternatePhone: m.alternatePhone,
    email: m.email,
    partnerExpectations: m.partnerExpectations,
    photoUrl: m.photoUrl,
    photos: m.photos && m.photos.length > 0 ? m.photos : m.photoUrl ? [m.photoUrl] : [],
    status: m.status,
    adminNotes: m.adminNotes,
    createdAt: m.createdAt.toISOString(),
  }));

  const initialJobs: JobItem[] = rawJobs.map((j: any) => ({
    id: j.id,
    applicationId: j.applicationId,
    fullName: j.fullName,
    gender: j.gender,
    dob: j.dob,
    phone: j.phone,
    alternatePhone: j.alternatePhone,
    email: j.email,
    city: j.city,
    state: j.state,
    nativePlace: j.nativePlace,
    gotra: j.gotra,
    education: j.education,
    specialization: j.specialization,
    skills: j.skills,
    experienceYears: j.experienceYears,
    currentCompany: j.currentCompany,
    currentDesignation: j.currentDesignation,
    currentCtc: j.currentCtc,
    expectedCtc: j.expectedCtc,
    preferredJobType: j.preferredJobType,
    preferredRoles: j.preferredRoles,
    preferredCities: j.preferredCities,
    resumeUrl: j.resumeUrl,
    resumeFileName: j.resumeFileName,
    bio: j.bio,
    status: j.status,
    adminNotes: j.adminNotes,
    createdAt: j.createdAt.toISOString(),
  }));

  const initialBusiness: BusinessItem[] = rawBusinesses.map((b: any) => ({
    id: b.id,
    listingId: b.listingId,
    businessName: b.businessName,
    ownerName: b.ownerName,
    category: b.category,
    industry: b.industry,
    phone: b.phone,
    alternatePhone: b.alternatePhone,
    email: b.email,
    city: b.city,
    state: b.state,
    address: b.address,
    pincode: b.pincode,
    description: b.description,
    offerings: b.offerings,
    requirements: b.requirements,
    yearEstablished: b.yearEstablished,
    gstin: b.gstin,
    website: b.website,
    turnoverRange: b.turnoverRange,
    status: b.status,
    adminNotes: b.adminNotes,
    createdAt: b.createdAt.toISOString(),
  }));

  const initialBloodDonors: BloodDonorItem[] = rawBloodDonors.map((d: any) => ({
    id: d.id,
    donorId: d.donorId,
    fullName: d.fullName,
    gender: d.gender,
    dob: d.dob,
    age: d.age,
    bloodGroup: d.bloodGroup,
    gotra: d.gotra,
    phone: d.phone,
    alternatePhone: d.alternatePhone,
    email: d.email,
    city: d.city,
    state: d.state,
    address: d.address,
    lastDonatedDate: d.lastDonatedDate,
    availabilityStatus: d.availabilityStatus,
    medicalConditions: d.medicalConditions,
    willingForEmergency: d.willingForEmergency,
    status: d.status,
    adminNotes: d.adminNotes,
    createdAt: d.createdAt.toISOString(),
  }));

  return (
    <InitiativesManager
      initialMatrimonial={initialMatrimonial}
      initialJobs={initialJobs}
      initialBusiness={initialBusiness}
      initialBloodDonors={initialBloodDonors}
    />
  );
}
