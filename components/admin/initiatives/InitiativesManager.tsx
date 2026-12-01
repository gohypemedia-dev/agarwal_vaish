"use client";

import React, { useState } from "react";
import {
  Users,
  Briefcase,
  HeartHandshake,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  X,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  MessageCircle,
  Trash2,
  Edit,
  Save,
  Loader2,
  AlertCircle,
  Eye,
  GraduationCap,
  Building,
  Globe,
  Printer,
  Download,
  Paperclip,
  Camera,
  Heart,
  ShieldCheck,
  Maximize2,
  Droplet,
  HeartPulse,
} from "lucide-react";

export interface MatrimonialItem {
  id: string;
  profileId: string;
  profileFor: string;
  fullName: string;
  gender: string;
  dob: string | null;
  age: number | null;
  height: string | null;
  gotra: string | null;
  motherGotra: string | null;
  maritalStatus: string;
  manglik: string;
  education: string | null;
  occupation: string | null;
  employedIn: string | null;
  annualIncome: string | null;
  fatherName: string | null;
  fatherOccupation: string | null;
  motherName: string | null;
  motherOccupation: string | null;
  familyType: string | null;
  siblings: string | null;
  city: string;
  state: string;
  nativePlace: string | null;
  phone: string;
  alternatePhone: string | null;
  email: string | null;
  partnerExpectations: string | null;
  photoUrl: string | null;
  photos: string[];
  status: string;
  adminNotes: string | null;
  createdAt: string;
}

export interface JobItem {
  id: string;
  applicationId: string;
  fullName: string;
  gender: string | null;
  dob: string | null;
  phone: string;
  alternatePhone: string | null;
  email: string;
  city: string;
  state: string;
  nativePlace: string | null;
  gotra: string | null;
  education: string;
  specialization: string | null;
  skills: string;
  experienceYears: string;
  currentCompany: string | null;
  currentDesignation: string | null;
  currentCtc: string | null;
  expectedCtc: string | null;
  preferredJobType: string;
  preferredRoles: string | null;
  preferredCities: string | null;
  resumeUrl: string | null;
  resumeFileName: string | null;
  bio: string | null;
  status: string;
  adminNotes: string | null;
  createdAt: string;
}

export interface BusinessItem {
  id: string;
  listingId: string;
  businessName: string;
  ownerName: string;
  category: string;
  industry: string | null;
  phone: string;
  alternatePhone: string | null;
  email: string;
  city: string;
  state: string;
  address: string | null;
  pincode: string | null;
  description: string;
  offerings: string | null;
  requirements: string | null;
  yearEstablished: string | null;
  gstin: string | null;
  website: string | null;
  turnoverRange: string | null;
  status: string;
  adminNotes: string | null;
  createdAt: string;
}

export interface BloodDonorItem {
  id: string;
  donorId: string;
  fullName: string;
  gender: string | null;
  dob: string | null;
  age: number | null;
  bloodGroup: string;
  gotra: string | null;
  phone: string;
  alternatePhone: string | null;
  email: string | null;
  city: string;
  state: string;
  address: string | null;
  lastDonatedDate: string | null;
  availabilityStatus: string;
  medicalConditions: string | null;
  willingForEmergency: boolean;
  status: string;
  adminNotes: string | null;
  createdAt: string;
}

interface InitiativesManagerProps {
  initialMatrimonial: MatrimonialItem[];
  initialJobs: JobItem[];
  initialBusiness: BusinessItem[];
  initialBloodDonors: BloodDonorItem[];
}

// Helper to clean any bilingual or Hindi parentheses from display values
function cleanDisplay(str: string | null | undefined): string {
  if (!str) return "—";
  const cleaned = str
    .replace(/\s*\([\u0900-\u097F\s\/\-_]+\)/g, "")
    .replace(/[\u0900-\u097F]+/g, "")
    .trim();
  return cleaned || str;
}

export default function InitiativesManager({
  initialMatrimonial,
  initialJobs,
  initialBusiness,
  initialBloodDonors,
}: InitiativesManagerProps) {
  const [activeTab, setActiveTab] = useState<"matrimonial" | "job" | "business" | "blood">("matrimonial");

  const [matrimonials, setMatrimonials] = useState<MatrimonialItem[]>(initialMatrimonial);
  const [jobs, setJobs] = useState<JobItem[]>(initialJobs);
  const [businesses, setBusinesses] = useState<BusinessItem[]>(initialBusiness);
  const [bloodDonors, setBloodDonors] = useState<BloodDonorItem[]>(initialBloodDonors);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Selected item modal
  const [selectedMatrimonial, setSelectedMatrimonial] = useState<MatrimonialItem | null>(null);
  const [selectedJob, setSelectedJob] = useState<JobItem | null>(null);
  const [selectedBusiness, setSelectedBusiness] = useState<BusinessItem | null>(null);
  const [selectedBloodDonor, setSelectedBloodDonor] = useState<BloodDonorItem | null>(null);

  // Lightbox for photos
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  // Status & Note Updating
  const [isUpdating, setIsUpdating] = useState(false);
  const [currentNote, setCurrentNote] = useState("");

  const updateStatus = async (
    type: "matrimonial" | "job" | "business" | "blood",
    id: string,
    newStatus: string,
    notes?: string
  ) => {
    try {
      setIsUpdating(true);
      const res = await fetch("/api/admin/initiatives", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, id, status: newStatus, adminNotes: notes }),
      });

      if (!res.ok) throw new Error("Failed to update status");

      if (type === "matrimonial") {
        setMatrimonials((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, status: newStatus, adminNotes: notes ?? item.adminNotes } : item
          )
        );
        if (selectedMatrimonial?.id === id) {
          setSelectedMatrimonial((prev) =>
            prev ? { ...prev, status: newStatus, adminNotes: notes ?? prev.adminNotes } : null
          );
        }
      } else if (type === "job") {
        setJobs((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, status: newStatus, adminNotes: notes ?? item.adminNotes } : item
          )
        );
        if (selectedJob?.id === id) {
          setSelectedJob((prev) =>
            prev ? { ...prev, status: newStatus, adminNotes: notes ?? prev.adminNotes } : null
          );
        }
      } else if (type === "business") {
        setBusinesses((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, status: newStatus, adminNotes: notes ?? item.adminNotes } : item
          )
        );
        if (selectedBusiness?.id === id) {
          setSelectedBusiness((prev) =>
            prev ? { ...prev, status: newStatus, adminNotes: notes ?? prev.adminNotes } : null
          );
        }
      } else if (type === "blood") {
        setBloodDonors((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, status: newStatus, adminNotes: notes ?? item.adminNotes } : item
          )
        );
        if (selectedBloodDonor?.id === id) {
          setSelectedBloodDonor((prev) =>
            prev ? { ...prev, status: newStatus, adminNotes: notes ?? prev.adminNotes } : null
          );
        }
      }
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const deleteItem = async (type: "matrimonial" | "job" | "business" | "blood", id: string) => {
    if (!confirm("Are you sure you want to delete this record permanently?")) return;

    try {
      setIsUpdating(true);
      const res = await fetch(`/api/admin/initiatives?type=${type}&id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete record");

      if (type === "matrimonial") {
        setMatrimonials((prev) => prev.filter((i) => i.id !== id));
        setSelectedMatrimonial(null);
      } else if (type === "job") {
        setJobs((prev) => prev.filter((i) => i.id !== id));
        setSelectedJob(null);
      } else if (type === "business") {
        setBusinesses((prev) => prev.filter((i) => i.id !== id));
        setSelectedBusiness(null);
      } else if (type === "blood") {
        setBloodDonors((prev) => prev.filter((i) => i.id !== id));
        setSelectedBloodDonor(null);
      }
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  // Filtered lists
  const filteredMatrimonials = matrimonials.filter((m) => {
    const matchesStatus = statusFilter === "ALL" || m.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      m.profileId.toLowerCase().includes(q) ||
      m.fullName.toLowerCase().includes(q) ||
      m.phone.includes(q) ||
      m.city.toLowerCase().includes(q) ||
      (m.gotra && m.gotra.toLowerCase().includes(q)) ||
      (m.occupation && m.occupation.toLowerCase().includes(q));
    return matchesStatus && matchesSearch;
  });

  const filteredJobs = jobs.filter((j) => {
    const matchesStatus = statusFilter === "ALL" || j.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      j.applicationId.toLowerCase().includes(q) ||
      j.fullName.toLowerCase().includes(q) ||
      j.phone.includes(q) ||
      j.email.toLowerCase().includes(q) ||
      j.city.toLowerCase().includes(q) ||
      j.skills.toLowerCase().includes(q) ||
      j.education.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const filteredBusinesses = businesses.filter((b) => {
    const matchesStatus = statusFilter === "ALL" || b.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      b.listingId.toLowerCase().includes(q) ||
      b.businessName.toLowerCase().includes(q) ||
      b.ownerName.toLowerCase().includes(q) ||
      b.phone.includes(q) ||
      b.city.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q) ||
      b.description.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const filteredBloodDonors = bloodDonors.filter((d) => {
    const matchesStatus = statusFilter === "ALL" || d.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      d.donorId.toLowerCase().includes(q) ||
      d.fullName.toLowerCase().includes(q) ||
      d.bloodGroup.toLowerCase().includes(q) ||
      d.phone.includes(q) ||
      d.city.toLowerCase().includes(q) ||
      (d.gotra && d.gotra.toLowerCase().includes(q));
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* HEADER & OVERVIEW STATS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#2B201A]">
            Initiatives Management
          </h1>
          <p className="text-xs sm:text-sm text-[#2B201A]/60">
            Review and manage registrations for Matrimonial, Job Placement, Business Exchange, and Blood Donation.
          </p>
        </div>

        {/* STATS PILLS */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <div className="px-3 py-2 rounded-xl bg-white border border-[#E7D8C8] shadow-2xs text-center shrink-0">
            <span className="text-[10px] uppercase font-bold text-gray-500 block">Matrimonial</span>
            <span className="font-bold text-base text-[#7F160C]">
              {matrimonials.length}{" "}
              <span className="text-[11px] font-normal text-amber-600">
                ({matrimonials.filter((m) => m.status === "PENDING").length} new)
              </span>
            </span>
          </div>
          <div className="px-3 py-2 rounded-xl bg-white border border-[#E7D8C8] shadow-2xs text-center shrink-0">
            <span className="text-[10px] uppercase font-bold text-gray-500 block">Job Seekers</span>
            <span className="font-bold text-base text-[#7F160C]">
              {jobs.length}{" "}
              <span className="text-[11px] font-normal text-amber-600">
                ({jobs.filter((j) => j.status === "PENDING").length} new)
              </span>
            </span>
          </div>
          <div className="px-3 py-2 rounded-xl bg-white border border-[#E7D8C8] shadow-2xs text-center shrink-0">
            <span className="text-[10px] uppercase font-bold text-gray-500 block">Business</span>
            <span className="font-bold text-base text-[#7F160C]">
              {businesses.length}{" "}
              <span className="text-[11px] font-normal text-amber-600">
                ({businesses.filter((b) => b.status === "PENDING").length} new)
              </span>
            </span>
          </div>
          <div className="px-3 py-2 rounded-xl bg-white border border-[#E7D8C8] shadow-2xs text-center shrink-0">
            <span className="text-[10px] uppercase font-bold text-gray-500 block">Blood Donors</span>
            <span className="font-bold text-base text-[#7F160C]">
              {bloodDonors.length}{" "}
              <span className="text-[11px] font-normal text-amber-600">
                ({bloodDonors.filter((d) => d.status === "PENDING").length} new)
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* TABS SELECTOR */}
      <div className="flex items-center gap-2 border-b border-[#E7D8C8] overflow-x-auto pb-2">
        <button
          onClick={() => {
            setActiveTab("matrimonial");
            setStatusFilter("ALL");
            setSearchQuery("");
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === "matrimonial"
              ? "bg-[#7F160C] text-white shadow-sm"
              : "bg-white text-gray-700 hover:bg-[#FAF3EA] border border-[#E7D8C8]"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Matrimonial ({matrimonials.length})</span>
        </button>

        <button
          onClick={() => {
            setActiveTab("job");
            setStatusFilter("ALL");
            setSearchQuery("");
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === "job"
              ? "bg-[#7F160C] text-white shadow-sm"
              : "bg-white text-gray-700 hover:bg-[#FAF3EA] border border-[#E7D8C8]"
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Job Applications ({jobs.length})</span>
        </button>

        <button
          onClick={() => {
            setActiveTab("business");
            setStatusFilter("ALL");
            setSearchQuery("");
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === "business"
              ? "bg-[#7F160C] text-white shadow-sm"
              : "bg-white text-gray-700 hover:bg-[#FAF3EA] border border-[#E7D8C8]"
          }`}
        >
          <HeartHandshake className="w-4 h-4" />
          <span>Business Exchange ({businesses.length})</span>
        </button>

        <button
          onClick={() => {
            setActiveTab("blood");
            setStatusFilter("ALL");
            setSearchQuery("");
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === "blood"
              ? "bg-[#7F160C] text-white shadow-sm"
              : "bg-white text-gray-700 hover:bg-[#FAF3EA] border border-[#E7D8C8]"
          }`}
        >
          <Droplet className="w-4 h-4" />
          <span>Blood Donation ({bloodDonors.length})</span>
        </button>
      </div>

      {/* SEARCH & FILTERS BAR */}
      <div className="bg-white rounded-2xl p-3 sm:p-4 border border-[#E7D8C8] shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              activeTab === "matrimonial"
                ? "Search by Name, ID, Phone, City, Gotra..."
                : activeTab === "job"
                ? "Search by Name, ID, Skills, Education, City..."
                : activeTab === "business"
                ? "Search by Business Name, Owner, City, Category..."
                : "Search by Name, Blood Group (e.g. O+), City, Phone..."
            }
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-300 text-xs sm:text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider shrink-0">Status:</span>
          {["ALL", "PENDING", "VERIFIED", "CONTACTED", "ARCHIVED"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider shrink-0 transition-colors cursor-pointer ${
                statusFilter === st
                  ? "bg-[#FAF3EA] text-[#7F160C] border border-[#7F160C]/30"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* 1. MATRIMONIAL TAB TABLE */}
      {activeTab === "matrimonial" && (
        <div className="bg-white rounded-2xl border border-[#E7D8C8] shadow-xs overflow-hidden">
          {filteredMatrimonials.length === 0 ? (
            <div className="p-12 text-center text-gray-500 space-y-2">
              <Users className="w-10 h-10 mx-auto text-gray-300" />
              <p className="font-bold text-sm">No matrimonial profiles found.</p>
              <p className="text-xs text-gray-400">Applications submitted from /initiatives/matrimonial will appear here.</p>
            </div>
          ) : (
            <>
              {/* Mobile Card View (md:hidden) */}
              <div className="md:hidden divide-y divide-gray-100">
                {filteredMatrimonials.map((m) => {
                  const mainPhoto = (m.photos && m.photos[0]) || m.photoUrl;
                  const photoCount = m.photos ? m.photos.length : m.photoUrl ? 1 : 0;

                  return (
                    <div key={m.id} className="p-3.5 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-[#FAF3EA] border border-[#E7D8C8] shrink-0 shadow-2xs">
                            {mainPhoto ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={mainPhoto}
                                alt={m.fullName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center font-bold text-[#7F160C] text-sm">
                                {m.fullName.charAt(0)}
                              </div>
                            )}
                            {photoCount > 1 && (
                              <span className="absolute bottom-0 right-0 bg-[#7F160C] text-white text-[9px] font-bold px-1 rounded-tl">
                                {photoCount}
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-gray-900 text-sm truncate">{m.fullName}</div>
                            <div className="text-[11px] text-gray-500">
                              <span className="font-mono font-bold text-[#7F160C]">{m.profileId}</span> • {m.gender === "MALE" ? "Male" : "Female"}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${
                            m.status === "VERIFIED"
                              ? "bg-emerald-100 text-emerald-800"
                              : m.status === "CONTACTED"
                              ? "bg-blue-100 text-blue-800"
                              : m.status === "PENDING"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {m.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#FFFDF9] p-2.5 rounded-xl border border-[#E8DFD3]">
                        <div>
                          <span className="text-gray-400 block font-medium">Gotra / Age:</span>
                          <span className="font-semibold text-gray-800">{cleanDisplay(m.gotra)} {m.age ? `• ${m.age} Yrs` : ""}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block font-medium">Location:</span>
                          <span className="font-semibold text-gray-800 truncate block">{cleanDisplay(m.city)}, {cleanDisplay(m.state)}</span>
                        </div>
                        <div className="col-span-2">
                          <span className="text-gray-400 block font-medium">Education & Career:</span>
                          <span className="font-semibold text-gray-800 truncate block">
                            {cleanDisplay(m.education)} {m.occupation ? `— ${cleanDisplay(m.occupation)}` : ""}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-0.5">
                        <a
                          href={`https://wa.me/91${m.phone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs hover:bg-emerald-700 transition-colors"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                        <a
                          href={`tel:${m.phone}`}
                          className="p-2 rounded-lg bg-gray-100 text-gray-700 flex items-center justify-center shrink-0 hover:bg-gray-200 transition-colors"
                        >
                          <Phone className="w-4 h-4" />
                        </a>
                        <button
                          onClick={() => {
                            setSelectedMatrimonial(m);
                            setCurrentNote(m.adminNotes || "");
                          }}
                          className="flex-1 py-2 px-3 rounded-lg bg-[#FAF3EA] text-[#7F160C] hover:bg-[#7F160C] hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 border border-[#E8DFD3] transition-colors shadow-2xs cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Biodata</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table View (hidden md:block) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#FAF3EA] text-[#7F160C] uppercase text-[11px] font-bold tracking-wider border-b border-[#E7D8C8]">
                    <tr>
                      <th className="py-3 px-4">Photo</th>
                      <th className="py-3 px-4">Profile ID</th>
                      <th className="py-3 px-4">Candidate</th>
                      <th className="py-3 px-4">Gotra / Age</th>
                      <th className="py-3 px-4">Education & Career</th>
                      <th className="py-3 px-4">Location</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Biodata</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredMatrimonials.map((m) => {
                      const mainPhoto = (m.photos && m.photos[0]) || m.photoUrl;
                      const photoCount = m.photos ? m.photos.length : m.photoUrl ? 1 : 0;

                      return (
                        <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                          <td className="py-3 px-4">
                            <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-[#FAF3EA] border border-[#E7D8C8] shrink-0 shadow-2xs">
                              {mainPhoto ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={mainPhoto}
                                  alt={m.fullName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center font-bold text-[#7F160C] text-sm">
                                  {m.fullName.charAt(0)}
                                </div>
                              )}
                              {photoCount > 1 && (
                                <span className="absolute bottom-0 right-0 bg-[#7F160C] text-white text-[9px] font-bold px-1 rounded-tl">
                                  {photoCount}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4 font-mono font-bold text-[#7F160C]">
                            {m.profileId}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-bold text-gray-900">{m.fullName}</div>
                            <div className="text-[11px] text-gray-500">
                              {m.gender} • {m.profileFor} • {m.maritalStatus.replace("_", " ")}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-gray-800">{cleanDisplay(m.gotra)}</div>
                            <div className="text-[11px] text-gray-500">
                              {m.age ? `${m.age} yrs` : "—"} {m.height ? `• ${m.height}` : ""}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-gray-800">{cleanDisplay(m.education)}</div>
                            <div className="text-[11px] text-gray-500">{cleanDisplay(m.occupation)}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-gray-800">{cleanDisplay(m.city)}</div>
                            <div className="text-[11px] text-gray-500">{cleanDisplay(m.state)}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-mono font-semibold text-gray-900">{m.phone}</div>
                            {m.email && <div className="text-[11px] text-gray-500">{m.email}</div>}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                m.status === "VERIFIED"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : m.status === "CONTACTED"
                                  ? "bg-blue-100 text-blue-800"
                                  : m.status === "PENDING"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {m.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              onClick={() => {
                                setSelectedMatrimonial(m);
                                setCurrentNote(m.adminNotes || "");
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#FAF3EA] text-[#7F160C] hover:bg-[#7F160C] hover:text-white font-bold text-xs transition-colors cursor-pointer inline-flex items-center gap-1.5 shadow-2xs"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View Biodata</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* 2. JOB APPLICATIONS TAB TABLE */}
      {activeTab === "job" && (
        <div className="bg-white rounded-2xl border border-[#E7D8C8] shadow-xs overflow-hidden">
          {filteredJobs.length === 0 ? (
            <div className="p-12 text-center text-gray-500 space-y-2">
              <Briefcase className="w-10 h-10 mx-auto text-gray-300" />
              <p className="font-bold text-sm">No job seeker applications found.</p>
              <p className="text-xs text-gray-400">Submissions from /initiatives/job will appear here.</p>
            </div>
          ) : (
            <>
              {/* Mobile Card View (md:hidden) */}
              <div className="md:hidden divide-y divide-gray-100">
                {filteredJobs.map((j) => (
                  <div key={j.id} className="p-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-gray-900 text-sm truncate">{j.fullName}</div>
                        <div className="text-[11px] text-gray-500 font-mono">
                          <span className="font-bold text-[#7F160C]">{j.applicationId}</span> • {cleanDisplay(j.city)}, {cleanDisplay(j.state)}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${
                          j.status === "SHORTLISTED"
                            ? "bg-emerald-100 text-emerald-800"
                            : j.status === "CONTACTED"
                            ? "bg-blue-100 text-blue-800"
                            : j.status === "PENDING"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {j.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#FFFDF9] p-2.5 rounded-xl border border-[#E8DFD3]">
                      <div>
                        <span className="text-gray-400 block font-medium">Education:</span>
                        <span className="font-semibold text-gray-800 truncate block">{cleanDisplay(j.education)}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block font-medium">Experience:</span>
                        <span className="font-semibold text-gray-800">
                          {j.experienceYears === "0" ? "Fresher" : `${j.experienceYears} Yrs`}
                        </span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-gray-400 block font-medium">Key Skills:</span>
                        <span className="font-semibold text-gray-800 truncate block">{cleanDisplay(j.skills)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-0.5">
                      {j.resumeUrl && (
                        <a
                          href={j.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          download={j.resumeFileName || undefined}
                          className="px-2.5 py-2 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1 text-[11px] font-bold shrink-0 hover:bg-emerald-100 transition-colors"
                        >
                          <Paperclip className="w-3.5 h-3.5" />
                          <span>Resume</span>
                        </a>
                      )}
                      <a
                        href={`https://wa.me/91${j.phone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs hover:bg-emerald-700 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                      <a
                        href={`tel:${j.phone}`}
                        className="p-2 rounded-lg bg-gray-100 text-gray-700 flex items-center justify-center shrink-0 hover:bg-gray-200 transition-colors"
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => {
                          setSelectedJob(j);
                          setCurrentNote(j.adminNotes || "");
                        }}
                        className="flex-1 py-2 px-3 rounded-lg bg-[#FAF3EA] text-[#7F160C] hover:bg-[#7F160C] hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 border border-[#E8DFD3] transition-colors shadow-2xs cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Details</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View (hidden md:block) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#FAF3EA] text-[#7F160C] uppercase text-[11px] font-bold tracking-wider border-b border-[#E7D8C8]">
                    <tr>
                      <th className="py-3 px-4">Application ID</th>
                      <th className="py-3 px-4">Candidate</th>
                      <th className="py-3 px-4">Education</th>
                      <th className="py-3 px-4">Key Skills</th>
                      <th className="py-3 px-4">Experience</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4">Resume</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredJobs.map((j) => (
                      <tr key={j.id} className="hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-[#7F160C]">
                          {j.applicationId}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-gray-900">{j.fullName}</div>
                          <div className="text-[11px] text-gray-500">
                            {cleanDisplay(j.city)}, {cleanDisplay(j.state)} {j.gotra ? `• ${cleanDisplay(j.gotra)}` : ""}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-gray-800">{cleanDisplay(j.education)}</div>
                          {j.specialization && (
                            <div className="text-[11px] text-gray-500">{cleanDisplay(j.specialization)}</div>
                          )}
                        </td>
                        <td className="py-3 px-4 max-w-[180px] truncate">
                          <span className="font-medium text-gray-800">{j.skills}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-gray-900">
                            {j.experienceYears === "0" ? "Fresher" : `${j.experienceYears} yrs`}
                          </span>
                          {j.currentCompany && (
                            <div className="text-[11px] text-gray-500 truncate">{j.currentCompany}</div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-mono font-semibold text-gray-900">{j.phone}</div>
                          <div className="text-[11px] text-gray-500">{j.email}</div>
                        </td>
                        <td className="py-3 px-4">
                          {j.resumeUrl ? (
                            <a
                              href={j.resumeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              download={j.resumeFileName || undefined}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 hover:bg-emerald-100 font-bold text-[11px] border border-emerald-200"
                            >
                              <Paperclip className="w-3 h-3" />
                              <span>{j.resumeFileName ? "File Attached" : "Link"}</span>
                            </a>
                          ) : (
                            <span className="text-gray-400 text-xs">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              j.status === "SHORTLISTED"
                                ? "bg-emerald-100 text-emerald-800"
                                : j.status === "CONTACTED"
                                ? "bg-blue-100 text-blue-800"
                                : j.status === "PENDING"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {j.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => {
                              setSelectedJob(j);
                              setCurrentNote(j.adminNotes || "");
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#FAF3EA] text-[#7F160C] hover:bg-[#7F160C] hover:text-white font-bold text-xs transition-colors cursor-pointer inline-flex items-center gap-1 shadow-2xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* 3. BUSINESS EXCHANGE TAB TABLE */}
      {activeTab === "business" && (
        <div className="bg-white rounded-2xl border border-[#E7D8C8] shadow-xs overflow-hidden">
          {filteredBusinesses.length === 0 ? (
            <div className="p-12 text-center text-gray-500 space-y-2">
              <HeartHandshake className="w-10 h-10 mx-auto text-gray-300" />
              <p className="font-bold text-sm">No business listings found.</p>
              <p className="text-xs text-gray-400">Registrations from /initiatives/business-exchange will appear here.</p>
            </div>
          ) : (
            <>
              {/* Mobile Card View (md:hidden) */}
              <div className="md:hidden divide-y divide-gray-100">
                {filteredBusinesses.map((b) => (
                  <div key={b.id} className="p-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-gray-900 text-sm truncate">{b.businessName}</div>
                        <div className="text-[11px] text-gray-500 font-mono">
                          <span className="font-bold text-[#7F160C]">{b.listingId}</span> • Prop: {b.ownerName}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${
                          b.status === "VERIFIED" || b.status === "ACTIVE"
                            ? "bg-emerald-100 text-emerald-800"
                            : b.status === "PENDING"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {b.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#FFFDF9] p-2.5 rounded-xl border border-[#E8DFD3]">
                      <div className="col-span-2">
                        <span className="text-gray-400 block font-medium">Category:</span>
                        <span className="font-semibold text-gray-800 truncate block">{cleanDisplay(b.category)}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block font-medium">Location:</span>
                        <span className="font-semibold text-gray-800 truncate block">{cleanDisplay(b.city)}, {cleanDisplay(b.state)}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block font-medium">Turnover:</span>
                        <span className="font-semibold text-emerald-800">{cleanDisplay(b.turnoverRange)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-0.5">
                      <a
                        href={`https://wa.me/91${b.phone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs hover:bg-emerald-700 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                      <a
                        href={`tel:${b.phone}`}
                        className="p-2 rounded-lg bg-gray-100 text-gray-700 flex items-center justify-center shrink-0 hover:bg-gray-200 transition-colors"
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => {
                          setSelectedBusiness(b);
                          setCurrentNote(b.adminNotes || "");
                        }}
                        className="flex-1 py-2 px-3 rounded-lg bg-[#FAF3EA] text-[#7F160C] hover:bg-[#7F160C] hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 border border-[#E8DFD3] transition-colors shadow-2xs cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Details</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View (hidden md:block) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#FAF3EA] text-[#7F160C] uppercase text-[11px] font-bold tracking-wider border-b border-[#E7D8C8]">
                    <tr>
                      <th className="py-3 px-4">Listing ID</th>
                      <th className="py-3 px-4">Business & Owner</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Location</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4">GSTIN</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredBusinesses.map((b) => (
                      <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4 font-mono font-bold text-[#7F160C]">
                          {b.listingId}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-gray-900">{b.businessName}</div>
                          <div className="text-[11px] text-gray-500">Prop: {b.ownerName}</div>
                        </td>
                        <td className="py-3 px-4 max-w-[180px] truncate">
                          <span className="font-semibold text-gray-800">{cleanDisplay(b.category)}</span>
                          {b.industry && <div className="text-[11px] text-gray-500 truncate">{cleanDisplay(b.industry)}</div>}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-gray-800">{cleanDisplay(b.city)}</div>
                          <div className="text-[11px] text-gray-500">{cleanDisplay(b.state)}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-mono font-semibold text-gray-900">{b.phone}</div>
                          <div className="text-[11px] text-gray-500">{b.email}</div>
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px]">
                          {b.gstin || "—"}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              b.status === "VERIFIED" || b.status === "ACTIVE"
                                ? "bg-emerald-100 text-emerald-800"
                                : b.status === "PENDING"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => {
                              setSelectedBusiness(b);
                              setCurrentNote(b.adminNotes || "");
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#FAF3EA] text-[#7F160C] hover:bg-[#7F160C] hover:text-white font-bold text-xs transition-colors cursor-pointer inline-flex items-center gap-1 shadow-2xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* 4. BLOOD DONATION TAB TABLE */}
      {activeTab === "blood" && (
        <div className="bg-white rounded-2xl border border-[#E7D8C8] shadow-xs overflow-hidden">
          {filteredBloodDonors.length === 0 ? (
            <div className="p-12 text-center text-gray-500 space-y-2">
              <Droplet className="w-10 h-10 mx-auto text-gray-300" />
              <p className="font-bold text-sm">No blood donors found.</p>
              <p className="text-xs text-gray-400">Registrations from /initiatives/blood-donation will appear here.</p>
            </div>
          ) : (
            <>
              {/* Mobile Card View (md:hidden) */}
              <div className="md:hidden divide-y divide-gray-100">
                {filteredBloodDonors.map((d) => (
                  <div key={d.id} className="p-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-rose-50 border border-rose-200 text-[#7F160C] flex items-center justify-center font-black text-sm shrink-0 shadow-2xs">
                          {d.bloodGroup}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-gray-900 text-sm truncate">{d.fullName}</div>
                          <div className="text-[11px] text-gray-500 font-mono">
                            <span className="font-bold text-[#7F160C]">{d.donorId}</span> • {cleanDisplay(d.city)}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shrink-0 ${
                          d.status === "VERIFIED" || d.status === "ACTIVE"
                            ? "bg-emerald-100 text-emerald-800"
                            : d.status === "PENDING"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {d.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#FFFDF9] p-2.5 rounded-xl border border-[#E8DFD3]">
                      <div>
                        <span className="text-gray-400 block font-medium">Availability:</span>
                        <span className="font-semibold text-gray-800">{d.availabilityStatus.replace(/_/g, " ")}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block font-medium">Location:</span>
                        <span className="font-semibold text-gray-800 truncate block">{cleanDisplay(d.city)}, {cleanDisplay(d.state)}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block font-medium">Age / Gotra:</span>
                        <span className="font-semibold text-gray-800">
                          {d.age ? `${d.age} Yrs` : "—"} {d.gotra ? `• ${cleanDisplay(d.gotra)}` : ""}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400 block font-medium">Emergency Ready:</span>
                        <span className="font-semibold text-emerald-800">{d.willingForEmergency ? "Yes" : "No"}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-0.5">
                      <a
                        href={`https://wa.me/91${d.phone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-2xs hover:bg-emerald-700 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                      <a
                        href={`tel:${d.phone}`}
                        className="p-2 rounded-lg bg-gray-100 text-gray-700 flex items-center justify-center shrink-0 hover:bg-gray-200 transition-colors"
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => {
                          setSelectedBloodDonor(d);
                          setCurrentNote(d.adminNotes || "");
                        }}
                        className="flex-1 py-2 px-3 rounded-lg bg-[#FAF3EA] text-[#7F160C] hover:bg-[#7F160C] hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 border border-[#E8DFD3] transition-colors shadow-2xs cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Details</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View (hidden md:block) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#FAF3EA] text-[#7F160C] uppercase text-[11px] font-bold tracking-wider border-b border-[#E7D8C8]">
                    <tr>
                      <th className="py-3 px-4">Blood Group</th>
                      <th className="py-3 px-4">Donor ID</th>
                      <th className="py-3 px-4">Donor Name</th>
                      <th className="py-3 px-4">Age / Gotra</th>
                      <th className="py-3 px-4">Location</th>
                      <th className="py-3 px-4">Availability</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredBloodDonors.map((d) => (
                      <tr key={d.id} className="hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 text-[#7F160C] font-black text-sm shadow-2xs">
                            {d.bloodGroup}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-[#7F160C]">
                          {d.donorId}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-gray-900">{d.fullName}</div>
                          <div className="text-[11px] text-gray-500">
                            {d.gender || "—"} {d.willingForEmergency ? "• Emergency Ready" : ""}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-gray-800">{d.age ? `${d.age} Yrs` : "—"}</div>
                          <div className="text-[11px] text-gray-500">{cleanDisplay(d.gotra)}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-gray-800">{cleanDisplay(d.city)}</div>
                          <div className="text-[11px] text-gray-500">{cleanDisplay(d.state)}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-gray-800 text-xs">
                            {d.availabilityStatus.replace(/_/g, " ")}
                          </span>
                          {d.lastDonatedDate && (
                            <div className="text-[11px] text-gray-500">Last: {d.lastDonatedDate}</div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-mono font-semibold text-gray-900">{d.phone}</div>
                          {d.email && <div className="text-[11px] text-gray-500">{d.email}</div>}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              d.status === "VERIFIED" || d.status === "ACTIVE"
                                ? "bg-emerald-100 text-emerald-800"
                                : d.status === "PENDING"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {d.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => {
                              setSelectedBloodDonor(d);
                              setCurrentNote(d.adminNotes || "");
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#FAF3EA] text-[#7F160C] hover:bg-[#7F160C] hover:text-white font-bold text-xs transition-colors cursor-pointer inline-flex items-center gap-1 shadow-2xs"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* ========================================================
          1. MATRIMONY BIODATA PROFILE MODAL (AUTHENTIC CARD)
          ======================================================== */}
      {selectedMatrimonial && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-3xl w-full max-h-[94vh] sm:max-h-[92vh] overflow-y-auto border border-[#E8DFD3] shadow-2xl p-3.5 sm:p-6 md:p-8 space-y-4 sm:space-y-6">
            
            {/* TOP HEADER: BIODATA BANNER */}
            <div className="flex items-start justify-between border-b border-[#E8DFD3] pb-3 sm:pb-4 gap-2">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                {/* Main Photo Avatar */}
                <div
                  onClick={() => {
                    const pic = (selectedMatrimonial.photos && selectedMatrimonial.photos[0]) || selectedMatrimonial.photoUrl;
                    if (pic) setLightboxImage(pic);
                  }}
                  className="w-14 h-14 sm:w-20 sm:h-20 rounded-xl sm:rounded-2xl overflow-hidden bg-[#FAF3EA] border-2 border-[#7F160C] shrink-0 shadow-md cursor-pointer relative group"
                >
                  {(selectedMatrimonial.photos && selectedMatrimonial.photos[0]) || selectedMatrimonial.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={(selectedMatrimonial.photos && selectedMatrimonial.photos[0]) || selectedMatrimonial.photoUrl || ""}
                      alt={selectedMatrimonial.fullName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-serif font-bold text-xl sm:text-2xl text-[#7F160C]">
                      {selectedMatrimonial.fullName.charAt(0)}
                    </div>
                  )}
                  {((selectedMatrimonial.photos && selectedMatrimonial.photos[0]) || selectedMatrimonial.photoUrl) && (
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
                      <Maximize2 className="w-4 h-4" />
                    </div>
                  )}
                </div>

                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    <span className="font-mono text-[11px] sm:text-xs font-bold text-[#7F160C] bg-[#FAF3EA] px-2 py-0.5 rounded border border-[#E8DFD3]">
                      {selectedMatrimonial.profileId}
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-bold text-gray-500 uppercase">
                      For {selectedMatrimonial.profileFor}
                    </span>
                    <span
                      className={`text-[9px] sm:text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        selectedMatrimonial.status === "VERIFIED"
                          ? "bg-emerald-100 text-emerald-800"
                          : selectedMatrimonial.status === "CONTACTED"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {selectedMatrimonial.status}
                    </span>
                  </div>

                  <h2 className="font-serif font-bold text-lg sm:text-2xl text-gray-900 truncate">
                    {selectedMatrimonial.fullName}{" "}
                    <span className="text-sm sm:text-base text-gray-500 font-normal">
                      ({selectedMatrimonial.gender === "MALE" ? "Male" : "Female"})
                    </span>
                  </h2>

                  <p className="text-[11px] sm:text-xs text-gray-600 font-medium truncate">
                    {selectedMatrimonial.gotra ? `Gotra: ${cleanDisplay(selectedMatrimonial.gotra)}` : ""} •{" "}
                    {selectedMatrimonial.age ? `${selectedMatrimonial.age} Yrs` : ""} •{" "}
                    {selectedMatrimonial.height ? `${selectedMatrimonial.height}` : ""} •{" "}
                    {cleanDisplay(selectedMatrimonial.city)}, {cleanDisplay(selectedMatrimonial.state)}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedMatrimonial(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* ACTION BUTTONS (WHATSAPP, CALL, EMAIL, PRINT) */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 bg-[#FFFDF9] p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border border-[#E8DFD3]">
              <a
                href={`https://wa.me/91${selectedMatrimonial.phone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span className="truncate">WhatsApp</span>
              </a>

              <a
                href={`tel:${selectedMatrimonial.phone}`}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs transition-colors"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span className="truncate">Call</span>
              </a>

              {selectedMatrimonial.email && (
                <a
                  href={`mailto:${selectedMatrimonial.email}`}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs transition-colors"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span className="truncate">Email</span>
                </a>
              )}

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 font-bold text-xs transition-colors sm:ml-auto cursor-pointer"
              >
                <Printer className="w-4 h-4 shrink-0" />
                <span>Print Biodata</span>
              </button>
            </div>

            {/* CANDIDATE PHOTOS GALLERY (2-3 PHOTOS) */}
            {selectedMatrimonial.photos && selectedMatrimonial.photos.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#7F160C] uppercase tracking-wider">
                  <Camera className="w-4 h-4" />
                  <span>Candidate Photos ({selectedMatrimonial.photos.length})</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {selectedMatrimonial.photos.map((pic, i) => (
                    <div
                      key={i}
                      onClick={() => setLightboxImage(pic)}
                      className="relative rounded-2xl overflow-hidden border-2 border-[#E7D8C8] bg-gray-100 aspect-3/4 shadow-xs group cursor-pointer"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={pic}
                        alt={`Photo ${i + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute top-2 left-2 bg-black/70 text-white text-[10px] font-bold px-2 py-0.5 rounded backdrop-blur-xs">
                        {i === 0 ? "Photo 1 (Main)" : `Photo ${i + 1}`}
                      </div>
                      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
                        <Maximize2 className="w-5 h-5" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SECTION 1: ASTRO & HOROSCOPE DETAILS */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#7F160C] uppercase tracking-wider border-b border-[#E8DFD3] pb-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>1. Astro & Horoscope Details</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-[#FFFDF9] p-4 rounded-2xl border border-[#E8DFD3]">
                <div>
                  <span className="text-gray-400 font-semibold block">Gotra</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedMatrimonial.gotra)}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Mother's Gotra</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedMatrimonial.motherGotra)}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Manglik Status</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedMatrimonial.manglik)}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Marital Status</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedMatrimonial.maritalStatus.replace("_", " "))}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Date of Birth</span>
                  <span className="font-bold text-gray-900">{selectedMatrimonial.dob || "—"}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Age</span>
                  <span className="font-bold text-gray-900">
                    {selectedMatrimonial.age ? `${selectedMatrimonial.age} Yrs` : "—"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Height</span>
                  <span className="font-bold text-gray-900">{selectedMatrimonial.height || "—"}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Native Place</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedMatrimonial.nativePlace)}</span>
                </div>
              </div>
            </div>

            {/* SECTION 2: EDUCATION & CAREER */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#7F160C] uppercase tracking-wider border-b border-[#E8DFD3] pb-1.5">
                <GraduationCap className="w-4 h-4" />
                <span>2. Education & Career</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-[#FFFDF9] p-4 rounded-2xl border border-[#E8DFD3]">
                <div className="sm:col-span-2">
                  <span className="text-gray-400 font-semibold block">Highest Degree</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedMatrimonial.education)}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Sector</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedMatrimonial.employedIn)}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Annual Income</span>
                  <span className="font-bold text-emerald-800">{cleanDisplay(selectedMatrimonial.annualIncome)}</span>
                </div>
                <div className="sm:col-span-4">
                  <span className="text-gray-400 font-semibold block">Role & Company Details</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedMatrimonial.occupation)}</span>
                </div>
              </div>
            </div>

            {/* SECTION 3: FAMILY BACKGROUND */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#7F160C] uppercase tracking-wider border-b border-[#E8DFD3] pb-1.5">
                <Users className="w-4 h-4" />
                <span>3. Family Background</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-[#FFFDF9] p-4 rounded-2xl border border-[#E8DFD3]">
                <div>
                  <span className="text-gray-400 font-semibold block">Father's Name</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedMatrimonial.fatherName)}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Father's Occupation</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedMatrimonial.fatherOccupation)}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Mother's Details</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedMatrimonial.motherName)}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Family Type</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedMatrimonial.familyType)}</span>
                </div>
                <div className="sm:col-span-4">
                  <span className="text-gray-400 font-semibold block">Siblings Details</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedMatrimonial.siblings)}</span>
                </div>
              </div>
            </div>

            {/* SECTION 4: RESIDENCE & CONTACT */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#7F160C] uppercase tracking-wider border-b border-[#E8DFD3] pb-1.5">
                <MapPin className="w-4 h-4" />
                <span>4. Residence & Contact</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-[#FFFDF9] p-4 rounded-2xl border border-[#E8DFD3]">
                <div>
                  <span className="text-gray-400 font-semibold block">Current City</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedMatrimonial.city)}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">State</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedMatrimonial.state)}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Primary Phone (WhatsApp)</span>
                  <span className="font-mono font-bold text-gray-900">{selectedMatrimonial.phone}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Alternate Phone / Email</span>
                  <span className="font-mono text-gray-800">
                    {selectedMatrimonial.alternatePhone || selectedMatrimonial.email || "—"}
                  </span>
                </div>
              </div>
            </div>

            {/* SECTION 5: PARTNER PREFERENCES */}
            {selectedMatrimonial.partnerExpectations && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#7F160C] uppercase tracking-wider">
                  <Heart className="w-4 h-4" />
                  <span>5. Partner Preferences & Expectations</span>
                </div>
                <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 text-xs text-amber-950 leading-relaxed font-medium">
                  {selectedMatrimonial.partnerExpectations}
                </div>
              </div>
            )}

            {/* ADMIN ACTIONS: STATUS & COORDINATOR NOTES */}
            <div className="space-y-3 pt-4 border-t border-[#E8DFD3] bg-[#FAF3EA]/40 p-4 rounded-2xl">
              <div className="flex items-center gap-3">
                <label className="text-xs font-bold text-gray-800">Status:</label>
                <select
                  value={selectedMatrimonial.status}
                  onChange={(e) =>
                    updateStatus("matrimonial", selectedMatrimonial.id, e.target.value, currentNote)
                  }
                  disabled={isUpdating}
                  className="p-1.5 rounded-lg border border-gray-300 text-xs font-bold bg-white text-gray-800 outline-none"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="VERIFIED">VERIFIED</option>
                  <option value="CONTACTED">CONTACTED</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Coordinator Internal Notes:</label>
                <textarea
                  value={currentNote}
                  onChange={(e) => setCurrentNote(e.target.value)}
                  placeholder="Record coordinator remarks or families matched..."
                  className="w-full p-2.5 rounded-xl border border-gray-300 text-xs outline-none resize-none bg-white"
                  rows={2}
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() =>
                    updateStatus("matrimonial", selectedMatrimonial.id, selectedMatrimonial.status, currentNote)
                  }
                  disabled={isUpdating}
                  className="px-4 py-2 rounded-xl bg-[#7F160C] text-white font-bold text-xs hover:bg-[#681109] transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
                >
                  {isUpdating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Save Notes</span>
                </button>

                <button
                  type="button"
                  onClick={() => deleteItem("matrimonial", selectedMatrimonial.id)}
                  disabled={isUpdating}
                  className="px-3 py-2 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Profile</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          2. JOB APPLICATION DETAILS MODAL (WITH RESUME VIEWER)
          ======================================================== */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-3xl w-full max-h-[94vh] sm:max-h-[92vh] overflow-y-auto border border-[#E8DFD3] shadow-2xl p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6">
            
            {/* Header */}
            <div className="flex items-start justify-between border-b border-[#E8DFD3] pb-3 sm:pb-4 gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="font-mono text-xs font-bold text-[#7F160C] bg-[#FAF3EA] px-2 py-0.5 rounded border border-[#E8DFD3]">
                    {selectedJob.applicationId}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      selectedJob.status === "SHORTLISTED"
                        ? "bg-emerald-100 text-emerald-800"
                        : selectedJob.status === "CONTACTED"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {selectedJob.status}
                  </span>
                </div>
                <h2 className="font-serif font-bold text-xl sm:text-2xl text-gray-900 truncate">
                  {selectedJob.fullName}
                </h2>
                <p className="text-xs text-gray-500 font-medium">
                  {selectedJob.education} • {selectedJob.experienceYears === "0" ? "Fresher" : `${selectedJob.experienceYears} Yrs Exp`} • {selectedJob.city}, {selectedJob.state}
                </p>
              </div>

              <button
                onClick={() => setSelectedJob(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Contact & Action Buttons */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 bg-[#FFFDF9] p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border border-[#E8DFD3]">
              <a
                href={`https://wa.me/91${selectedJob.phone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span className="truncate">WhatsApp</span>
              </a>

              <a
                href={`tel:${selectedJob.phone}`}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span className="truncate">Call</span>
              </a>

              {selectedJob.email && (
                <a
                  href={`mailto:${selectedJob.email}`}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs col-span-2 sm:col-span-1"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span className="truncate">Email</span>
                </a>
              )}
            </div>

            {/* PROMINENT RESUME / CV SECTION */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50/70 to-emerald-100/50 border-2 border-emerald-300 space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                    <Paperclip className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-emerald-950 block">Candidate Resume / CV</span>
                    <span className="text-[11px] text-emerald-800 truncate block max-w-sm">
                      {selectedJob.resumeFileName || (selectedJob.resumeUrl ? "Resume Attached" : "No resume uploaded")}
                    </span>
                  </div>
                </div>

                {selectedJob.resumeUrl ? (
                  <a
                    href={selectedJob.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={selectedJob.resumeFileName || undefined}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Open / Download Resume</span>
                  </a>
                ) : (
                  <span className="text-xs text-gray-400 italic">No resume attached</span>
                )}
              </div>
            </div>

            {/* SECTION 1: QUALIFICATIONS & EDUCATION */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#7F160C] uppercase tracking-wider border-b border-[#E8DFD3] pb-1.5">
                <GraduationCap className="w-4 h-4" />
                <span>1. Education & Qualifications</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-[#FFFDF9] p-4 rounded-2xl border border-[#E8DFD3]">
                <div>
                  <span className="text-gray-400 font-semibold block">Highest Degree</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedJob.education)}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Specialization / Stream</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedJob.specialization)}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Gotra</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedJob.gotra)}</span>
                </div>
              </div>
            </div>

            {/* SECTION 2: SKILLS & EXPERIENCE */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#7F160C] uppercase tracking-wider border-b border-[#E8DFD3] pb-1.5">
                <Briefcase className="w-4 h-4" />
                <span>2. Skills & Work Experience</span>
              </div>
              <div className="p-4 rounded-2xl bg-[#FFFDF9] border border-[#E8DFD3] space-y-3 text-xs">
                <div>
                  <span className="text-gray-400 font-semibold block mb-1">Key Skills:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedJob.skills.split(/[,،]+/).map((skill, sIdx) => (
                      <span
                        key={sIdx}
                        className="px-2.5 py-1 rounded-md bg-white border border-[#E7D8C8] text-gray-800 font-semibold shadow-2xs"
                      >
                        {cleanDisplay(skill.trim())}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-gray-100">
                  <div>
                    <span className="text-gray-400 font-semibold block">Experience</span>
                    <span className="font-bold text-gray-900">
                      {selectedJob.experienceYears === "0" ? "Fresher" : `${selectedJob.experienceYears} Years`}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 font-semibold block">Current Company</span>
                    <span className="font-bold text-gray-900">{cleanDisplay(selectedJob.currentCompany) || "None"}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 font-semibold block">Designation</span>
                    <span className="font-bold text-gray-900">{cleanDisplay(selectedJob.currentDesignation)}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 font-semibold block">Expected CTC</span>
                    <span className="font-bold text-emerald-800">{cleanDisplay(selectedJob.expectedCtc)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 3: PREFERENCES & LOCATION */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#7F160C] uppercase tracking-wider border-b border-[#E8DFD3] pb-1.5">
                <MapPin className="w-4 h-4" />
                <span>3. Preferences & Location</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-[#FFFDF9] p-4 rounded-2xl border border-[#E8DFD3]">
                <div>
                  <span className="text-gray-400 font-semibold block">Job Type</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedJob.preferredJobType)}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Preferred Cities</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedJob.preferredCities) || "Any"}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Current Location</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedJob.city)}, {cleanDisplay(selectedJob.state)}</span>
                </div>
              </div>
            </div>

            {/* Candidate Bio */}
            {selectedJob.bio && (
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#7F160C] uppercase tracking-wider block">Candidate Bio / Summary:</span>
                <p className="p-3 rounded-2xl bg-gray-50 border border-gray-200 text-xs text-gray-700 leading-relaxed">
                  {selectedJob.bio}
                </p>
              </div>
            )}

            {/* Admin Notes & Status */}
            <div className="space-y-3 pt-4 border-t border-[#E8DFD3] bg-[#FAF3EA]/40 p-4 rounded-2xl">
              <div className="flex items-center gap-3">
                <label className="text-xs font-bold text-gray-800">Status:</label>
                <select
                  value={selectedJob.status}
                  onChange={(e) =>
                    updateStatus("job", selectedJob.id, e.target.value, currentNote)
                  }
                  disabled={isUpdating}
                  className="p-1.5 rounded-lg border border-gray-300 text-xs font-bold bg-white text-gray-800 outline-none"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="SHORTLISTED">SHORTLISTED</option>
                  <option value="CONTACTED">CONTACTED</option>
                  <option value="PLACED">PLACED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Coordinator Notes:</label>
                <textarea
                  value={currentNote}
                  onChange={(e) => setCurrentNote(e.target.value)}
                  placeholder="Notes regarding job referral, interview schedule..."
                  className="w-full p-2.5 rounded-xl border border-gray-300 text-xs outline-none resize-none bg-white"
                  rows={2}
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() =>
                    updateStatus("job", selectedJob.id, selectedJob.status, currentNote)
                  }
                  disabled={isUpdating}
                  className="px-4 py-2 rounded-xl bg-[#7F160C] text-white font-bold text-xs hover:bg-[#681109] transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
                >
                  {isUpdating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Save Notes</span>
                </button>

                <button
                  type="button"
                  onClick={() => deleteItem("job", selectedJob.id)}
                  disabled={isUpdating}
                  className="px-3 py-2 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Application</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          3. BUSINESS EXCHANGE DETAILS MODAL
          ======================================================== */}
      {selectedBusiness && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-3xl w-full max-h-[94vh] sm:max-h-[92vh] overflow-y-auto border border-[#E8DFD3] shadow-2xl p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6">
            
            {/* Header */}
            <div className="flex items-start justify-between border-b border-[#E8DFD3] pb-3 sm:pb-4 gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="font-mono text-xs font-bold text-[#7F160C] bg-[#FAF3EA] px-2 py-0.5 rounded border border-[#E8DFD3]">
                    {selectedBusiness.listingId}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      selectedBusiness.status === "VERIFIED" || selectedBusiness.status === "ACTIVE"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {selectedBusiness.status}
                  </span>
                </div>
                <h2 className="font-serif font-bold text-xl sm:text-2xl text-gray-900 truncate">
                  {selectedBusiness.businessName}
                </h2>
                <p className="text-xs text-gray-500 font-medium">
                  Prop: {selectedBusiness.ownerName} • {selectedBusiness.category} • {selectedBusiness.city}, {selectedBusiness.state}
                </p>
              </div>

              <button
                onClick={() => setSelectedBusiness(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Actions Bar */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 bg-[#FFFDF9] p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border border-[#E8DFD3]">
              <a
                href={`https://wa.me/91${selectedBusiness.phone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span className="truncate">WhatsApp</span>
              </a>

              <a
                href={`tel:${selectedBusiness.phone}`}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span className="truncate">Call</span>
              </a>

              {selectedBusiness.email && (
                <a
                  href={`mailto:${selectedBusiness.email}`}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span className="truncate">Email</span>
                </a>
              )}

              {selectedBusiness.website && (
                <a
                  href={selectedBusiness.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs sm:ml-auto col-span-2 sm:col-span-1"
                >
                  <Globe className="w-4 h-4 shrink-0" />
                  <span className="truncate">Website</span>
                </a>
              )}
            </div>

            {/* Section 1: Firm & Industry */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#7F160C] uppercase tracking-wider border-b border-[#E8DFD3] pb-1.5">
                <Building className="w-4 h-4" />
                <span>1. Firm & Industry Details</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-[#FFFDF9] p-4 rounded-2xl border border-[#E8DFD3]">
                <div>
                  <span className="text-gray-400 font-semibold block">Category</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedBusiness.category)}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Industry / Sub-type</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedBusiness.industry)}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Year Established</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedBusiness.yearEstablished)}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Annual Turnover</span>
                  <span className="font-bold text-emerald-800">{cleanDisplay(selectedBusiness.turnoverRange)}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-gray-400 font-semibold block">GSTIN Number</span>
                  <span className="font-mono font-bold text-gray-900">{selectedBusiness.gstin || "—"}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-gray-400 font-semibold block">Office / Factory Address</span>
                  <span className="font-bold text-gray-900">{selectedBusiness.address || "—"}</span>
                </div>
              </div>
            </div>

            {/* Section 2: Products & Collaboration Needs */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#7F160C] uppercase tracking-wider border-b border-[#E8DFD3] pb-1.5">
                <HeartHandshake className="w-4 h-4" />
                <span>2. Products, Services & Trade Requirements</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200 text-xs space-y-1">
                <span className="font-bold text-gray-800 block">Business & Product Description:</span>
                <p className="text-gray-700 leading-relaxed">{selectedBusiness.description}</p>
              </div>

              {selectedBusiness.offerings && (
                <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs space-y-1">
                  <span className="font-bold text-emerald-900 block">Products & Services Offered:</span>
                  <p className="text-emerald-950 leading-relaxed">{selectedBusiness.offerings}</p>
                </div>
              )}

              {selectedBusiness.requirements && (
                <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs space-y-1">
                  <span className="font-bold text-amber-900 block">Trade Collaboration / Looking For:</span>
                  <p className="text-amber-950 leading-relaxed">{selectedBusiness.requirements}</p>
                </div>
              )}
            </div>

            {/* Admin Notes & Status */}
            <div className="space-y-3 pt-4 border-t border-[#E8DFD3] bg-[#FAF3EA]/40 p-4 rounded-2xl">
              <div className="flex items-center gap-3">
                <label className="text-xs font-bold text-gray-800">Status:</label>
                <select
                  value={selectedBusiness.status}
                  onChange={(e) =>
                    updateStatus("business", selectedBusiness.id, e.target.value, currentNote)
                  }
                  disabled={isUpdating}
                  className="p-1.5 rounded-lg border border-gray-300 text-xs font-bold bg-white text-gray-800 outline-none"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="VERIFIED">VERIFIED</option>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Coordinator Notes:</label>
                <textarea
                  value={currentNote}
                  onChange={(e) => setCurrentNote(e.target.value)}
                  placeholder="Internal notes on verification or trade matchmaking..."
                  className="w-full p-2.5 rounded-xl border border-gray-300 text-xs outline-none resize-none bg-white"
                  rows={2}
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() =>
                    updateStatus("business", selectedBusiness.id, selectedBusiness.status, currentNote)
                  }
                  disabled={isUpdating}
                  className="px-4 py-2 rounded-xl bg-[#7F160C] text-white font-bold text-xs hover:bg-[#681109] transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
                >
                  {isUpdating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Save Notes</span>
                </button>

                <button
                  type="button"
                  onClick={() => deleteItem("business", selectedBusiness.id)}
                  disabled={isUpdating}
                  className="px-3 py-2 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Listing</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          4. BLOOD DONOR DETAILS MODAL
          ======================================================== */}
      {selectedBloodDonor && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-3xl w-full max-h-[94vh] sm:max-h-[92vh] overflow-y-auto border border-[#E8DFD3] shadow-2xl p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6">
            
            {/* Header */}
            <div className="flex items-start justify-between border-b border-[#E8DFD3] pb-3 sm:pb-4 gap-2">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-rose-50 border-2 border-[#7F160C] text-[#7F160C] flex items-center justify-center font-black text-xl sm:text-2xl shrink-0 shadow-sm">
                  {selectedBloodDonor.bloodGroup}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-mono text-xs font-bold text-[#7F160C] bg-[#FAF3EA] px-2 py-0.5 rounded border border-[#E8DFD3]">
                      {selectedBloodDonor.donorId}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        selectedBloodDonor.status === "VERIFIED" || selectedBloodDonor.status === "ACTIVE"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {selectedBloodDonor.status}
                    </span>
                  </div>
                  <h2 className="font-serif font-bold text-xl sm:text-2xl text-gray-900 truncate">
                    {selectedBloodDonor.fullName}
                  </h2>
                  <p className="text-xs text-gray-500 font-medium">
                    Blood Group: {selectedBloodDonor.bloodGroup} • {selectedBloodDonor.age ? `${selectedBloodDonor.age} Yrs` : "Age N/A"} • {cleanDisplay(selectedBloodDonor.city)}, {cleanDisplay(selectedBloodDonor.state)}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedBloodDonor(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Contact Bar */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 bg-[#FFFDF9] p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border border-[#E8DFD3]">
              <a
                href={`https://wa.me/91${selectedBloodDonor.phone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span className="truncate">WhatsApp</span>
              </a>

              <a
                href={`tel:${selectedBloodDonor.phone}`}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span className="truncate">Call Donor</span>
              </a>

              {selectedBloodDonor.email && (
                <a
                  href={`mailto:${selectedBloodDonor.email}`}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs col-span-2 sm:col-span-1"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span className="truncate">Email</span>
                </a>
              )}
            </div>

            {/* Section 1: Donor & Blood Profile */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#7F160C] uppercase tracking-wider border-b border-[#E8DFD3] pb-1.5">
                <Droplet className="w-4 h-4" />
                <span>1. Donor & Blood Profile</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-[#FFFDF9] p-4 rounded-2xl border border-[#E8DFD3]">
                <div>
                  <span className="text-gray-400 font-semibold block">Blood Group</span>
                  <span className="font-black text-[#7F160C]">{selectedBloodDonor.bloodGroup}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Gender</span>
                  <span className="font-bold text-gray-900">{selectedBloodDonor.gender || "—"}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Age / DOB</span>
                  <span className="font-bold text-gray-900">
                    {selectedBloodDonor.age ? `${selectedBloodDonor.age} Yrs` : "—"}{" "}
                    {selectedBloodDonor.dob ? `(${selectedBloodDonor.dob})` : ""}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Gotra</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedBloodDonor.gotra)}</span>
                </div>
              </div>
            </div>

            {/* Section 2: Location & Contact */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#7F160C] uppercase tracking-wider border-b border-[#E8DFD3] pb-1.5">
                <MapPin className="w-4 h-4" />
                <span>2. Location & Contact Details</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-[#FFFDF9] p-4 rounded-2xl border border-[#E8DFD3]">
                <div>
                  <span className="text-gray-400 font-semibold block">City / District</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedBloodDonor.city)}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">State</span>
                  <span className="font-bold text-gray-900">{cleanDisplay(selectedBloodDonor.state)}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Primary Phone (WhatsApp)</span>
                  <span className="font-mono font-bold text-gray-900">{selectedBloodDonor.phone}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Alternate Phone / Email</span>
                  <span className="font-mono text-gray-800">
                    {selectedBloodDonor.alternatePhone || selectedBloodDonor.email || "—"}
                  </span>
                </div>
                {selectedBloodDonor.address && (
                  <div className="col-span-2 sm:col-span-4">
                    <span className="text-gray-400 font-semibold block">Area / Address</span>
                    <span className="font-bold text-gray-900">{selectedBloodDonor.address}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Section 3: Availability & Medical Details */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#7F160C] uppercase tracking-wider border-b border-[#E8DFD3] pb-1.5">
                <HeartPulse className="w-4 h-4" />
                <span>3. Availability & Health Details</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-[#FFFDF9] p-4 rounded-2xl border border-[#E8DFD3]">
                <div>
                  <span className="text-gray-400 font-semibold block">Availability Status</span>
                  <span className="font-bold text-emerald-800">
                    {selectedBloodDonor.availabilityStatus.replace(/_/g, " ")}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Last Donated Date</span>
                  <span className="font-bold text-gray-900">{selectedBloodDonor.lastDonatedDate || "Not specified"}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-semibold block">Emergency Consent</span>
                  <span className="font-bold text-gray-900">
                    {selectedBloodDonor.willingForEmergency ? "Yes, Ready for Emergency" : "No"}
                  </span>
                </div>
                {selectedBloodDonor.medicalConditions && (
                  <div className="sm:col-span-3 pt-2 border-t border-gray-100">
                    <span className="text-gray-400 font-semibold block">Medical Conditions / Notes</span>
                    <span className="font-medium text-gray-800">{selectedBloodDonor.medicalConditions}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Admin Notes & Status */}
            <div className="space-y-3 pt-4 border-t border-[#E8DFD3] bg-[#FAF3EA]/40 p-4 rounded-2xl">
              <div className="flex items-center gap-3">
                <label className="text-xs font-bold text-gray-800">Status:</label>
                <select
                  value={selectedBloodDonor.status}
                  onChange={(e) =>
                    updateStatus("blood", selectedBloodDonor.id, e.target.value, currentNote)
                  }
                  disabled={isUpdating}
                  className="p-1.5 rounded-lg border border-gray-300 text-xs font-bold bg-white text-gray-800 outline-none"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="VERIFIED">VERIFIED</option>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">Coordinator Notes:</label>
                <textarea
                  value={currentNote}
                  onChange={(e) => setCurrentNote(e.target.value)}
                  placeholder="Internal notes on donor verification or donation drives..."
                  className="w-full p-2.5 rounded-xl border border-gray-300 text-xs outline-none resize-none bg-white"
                  rows={2}
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() =>
                    updateStatus("blood", selectedBloodDonor.id, selectedBloodDonor.status, currentNote)
                  }
                  disabled={isUpdating}
                  className="px-4 py-2 rounded-xl bg-[#7F160C] text-white font-bold text-xs hover:bg-[#681109] transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
                >
                  {isUpdating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Save Notes</span>
                </button>

                <button
                  type="button"
                  onClick={() => deleteItem("blood", selectedBloodDonor.id)}
                  disabled={isUpdating}
                  className="px-3 py-2 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 font-bold text-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Donor</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          PHOTO LIGHTBOX MODAL
          ======================================================== */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-zoom-out animate-in fade-in duration-150"
        >
          <div className="relative max-w-4xl max-h-[90vh] flex flex-col items-center">
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute -top-10 right-0 p-1.5 rounded-full bg-white/20 text-white hover:bg-white/40 cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxImage}
              alt="Candidate High-Res Preview"
              className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl border border-white/20"
            />
          </div>
        </div>
      )}
    </div>
  );
}
