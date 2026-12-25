"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import {
  Building2,
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  Loader2,
  Upload,
  Eye,
  EyeOff,
  MapPin,
  Users,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import ImageCropModal from "./ImageCropModal";
import { ORGANISATION_WING_LIST } from "@/lib/organisation-config";

export interface OrganisationMemberItem {
  id: string;
  wing: string;
  name: string;
  role: string;
  district: string | null;
  image: string | null;
  imageClassName: string | null;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
}

interface OrganisationManagerProps {
  initialMembers: OrganisationMemberItem[];
}

export default function OrganisationManager({ initialMembers }: OrganisationManagerProps) {
  const [members, setMembers] = useState<OrganisationMemberItem[]>(initialMembers);
  const [activeWing, setActiveWing] = useState<string>("president-cell");
  const [searchQuery, setSearchQuery] = useState("");

  // Add / Edit modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<OrganisationMemberItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [pendingCropFile, setPendingCropFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [formData, setFormData] = useState({
    wing: "president-cell",
    name: "",
    role: "",
    district: "",
    image: "",
    displayOrder: "",
    isActive: true,
  });

  const countByWing = (slug: string) => members.filter((m) => m.wing === slug).length;

  const filteredMembers = members.filter((m) => {
    if (m.wing !== activeWing) return false;
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      m.role.toLowerCase().includes(q) ||
      (m.district && m.district.toLowerCase().includes(q))
    );
  });

  const getNextOrderForWing = (wingSlug: string) =>
    members
      .filter((m) => m.wing === wingSlug)
      .reduce((max, m) => Math.max(max, m.displayOrder), 0) + 1;

  const openAddModal = () => {
    setEditingMember(null);
    const nextOrder = getNextOrderForWing(activeWing);
    setFormData({
      wing: activeWing,
      name: "",
      role: "",
      district: "",
      image: "",
      displayOrder: String(nextOrder),
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (m: OrganisationMemberItem) => {
    setEditingMember(m);
    setFormData({
      wing: m.wing,
      name: m.name,
      role: m.role,
      district: m.district || "",
      image: m.image || "",
      displayOrder: String(m.displayOrder),
      isActive: m.isActive,
    });
    setIsModalOpen(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingCropFile(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const uploadCroppedPhoto = async (croppedFile: File) => {
    setPendingCropFile(null);
    try {
      setIsUploadingPhoto(true);
      const body = new FormData();
      body.append("file", croppedFile);
      if (formData.image && formData.image.includes(".r2.dev/")) {
        body.append("oldUrl", formData.image);
      }

      const res = await fetch("/api/admin/gallery/upload", {
        method: "POST",
        body,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to upload photo");
      }

      setFormData((prev) => ({ ...prev, image: data.url }));
      toast.success("Cropped photo uploaded successfully!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Photo upload failed");
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.role.trim()) {
      toast.error("Name and Role / Designation are required");
      return;
    }

    try {
      setIsSubmitting(true);
      if (editingMember) {
        const res = await fetch(`/api/admin/organisation/${editingMember.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            wing: formData.wing,
            name: formData.name,
            role: formData.role,
            district: formData.district || null,
            image: formData.image || null,
            displayOrder: Number(formData.displayOrder) || editingMember.displayOrder,
            isActive: formData.isActive,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to update member");

        setMembers((prev) =>
          prev
            .map((item) => (item.id === editingMember.id ? { ...item, ...data.member } : item))
            .sort((a, b) => a.displayOrder - b.displayOrder)
        );
        toast.success("Member updated!");
      } else {
        const res = await fetch("/api/admin/organisation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            wing: formData.wing,
            name: formData.name,
            role: formData.role,
            district: formData.district || null,
            image: formData.image || null,
            displayOrder: Number(formData.displayOrder) || undefined,
            isActive: formData.isActive,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to add member");

        setMembers((prev) =>
          [...prev, data.member].sort((a, b) => a.displayOrder - b.displayOrder)
        );
        setActiveWing(formData.wing);
        toast.success("New member added to Organisation!");
      }
      setIsModalOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Error saving member");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (m: OrganisationMemberItem) => {
    const nextState = !m.isActive;
    try {
      const res = await fetch(`/api/admin/organisation/${m.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextState }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update visibility");

      setMembers((prev) =>
        prev.map((item) => (item.id === m.id ? { ...item, isActive: nextState } : item))
      );
      toast.success(nextState ? "Member is now visible on website" : "Member hidden from website");
    } catch (err: any) {
      toast.error(err.message || "Update failed");
    }
  };

  const handleDelete = async (m: OrganisationMemberItem) => {
    if (!confirm(`Are you sure you want to delete "${m.name}" from ${m.wing}?`)) return;
    try {
      const res = await fetch(`/api/admin/organisation/${m.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete member");

      setMembers((prev) => prev.filter((item) => item.id !== m.id));
      toast.success("Member deleted!");
    } catch (err: any) {
      toast.error(err.message || "Delete failed");
    }
  };

  const currentWingMeta =
    ORGANISATION_WING_LIST.find((w) => w.slug === activeWing) || ORGANISATION_WING_LIST[0];

  return (
    <div className="space-y-6">
      {/* HEADER BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-[#E7D8C8] shadow-xs">
        <div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#2B201A]">
            Organisation & Wings Management
          </h1>
          <p className="text-xs sm:text-sm text-[#2B201A]/70 mt-0.5">
            Add, edit, upload photos, reorder, or remove office bearers across all 7 Organisation wings.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={`/organisation/${activeWing}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#FAF3EA] text-[#7F160C] hover:bg-[#F1E4D3] font-bold text-xs transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Preview Wing</span>
          </a>

          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7F160C] hover:bg-[#681109] text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Member</span>
          </button>
        </div>
      </div>

      {/* 7 WING TABS */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {ORGANISATION_WING_LIST.map((wing) => (
          <button
            key={wing.slug}
            onClick={() => {
              setActiveWing(wing.slug);
              setSearchQuery("");
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-bold text-xs whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              activeWing === wing.slug
                ? "bg-[#7F160C] text-white shadow-sm"
                : "bg-white text-gray-700 hover:bg-[#FAF3EA] border border-[#E7D8C8]"
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>
              {wing.title} ({countByWing(wing.slug)})
            </span>
          </button>
        ))}
      </div>

      {/* SEARCH BAR */}
      <div className="bg-white rounded-2xl p-3 sm:p-4 border border-[#E7D8C8] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search in ${currentWingMeta.title}...`}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-300 text-xs sm:text-sm focus:border-[#7F160C] focus:ring-1 focus:ring-[#7F160C] outline-none"
          />
        </div>
        <div className="text-xs font-semibold text-gray-500">
          Showing <span className="font-bold text-[#7F160C]">{filteredMembers.length}</span> members in{" "}
          <span className="font-bold text-gray-800">{currentWingMeta.title}</span>
        </div>
      </div>

      {/* MEMBERS GRID */}
      {filteredMembers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E7D8C8] p-12 text-center space-y-3">
          <Users className="w-10 h-10 text-gray-300 mx-auto" />
          <p className="text-sm font-bold text-gray-800">
            No members in {currentWingMeta.title} yet
          </p>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Click &ldquo;Add Member&rdquo; above to add office bearers and upload their photos.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredMembers.map((m) => (
            <div
              key={m.id}
              className={`bg-white rounded-2xl border p-4 flex flex-col justify-between gap-3 shadow-2xs transition-all ${
                m.isActive ? "border-[#E7D8C8]" : "border-gray-200 opacity-65"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="relative w-16 h-16 rounded-full overflow-hidden bg-[#FAF3EA] border-2 border-[#7F160C]/30 shrink-0">
                  {m.image ? (
                    <Image
                      src={m.image}
                      alt={m.name}
                      fill
                      unoptimized={m.image.startsWith("http")}
                      className="object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-bold text-[#7F160C] text-lg">
                      {m.name.charAt(0)}
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-mono font-bold text-gray-400">
                      #{m.displayOrder}
                    </span>
                    <button
                      onClick={() => handleToggleActive(m)}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                        m.isActive
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-gray-100 text-gray-600 border border-gray-200"
                      }`}
                      title="Toggle visibility on website"
                    >
                      {m.isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      <span>{m.isActive ? "Visible" : "Hidden"}</span>
                    </button>
                  </div>

                  <h3 className="font-bold text-gray-900 text-sm sm:text-base leading-snug mt-1 truncate">
                    {m.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#7F160C] truncate">{m.role}</p>
                  {m.district && (
                    <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5 truncate">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span>{m.district}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => openEditModal(m)}
                  className="flex-1 py-1.5 px-3 rounded-lg bg-[#FAF3EA] text-[#7F160C] hover:bg-[#7F160C] hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(m)}
                  className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors cursor-pointer"
                  title="Delete Member"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADD / EDIT MEMBER MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full max-h-[94vh] overflow-y-auto border border-[#E7D8C8] shadow-2xl">
            <div className="px-5 py-4 border-b border-[#E7D8C8] flex items-center justify-between bg-[#FAF6F0]">
              <h3 className="font-editorial text-lg font-bold text-[#2B201A]">
                {editingMember ? "Edit Organisation Member" : "Add Organisation Member"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              {/* Wing Selector */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Organisation Wing *
                </label>
                <select
                  value={formData.wing}
                  onChange={(e) => {
                    const nextWing = e.target.value;
                    setFormData((prev) => ({
                      ...prev,
                      wing: nextWing,
                      displayOrder: !editingMember
                        ? String(getNextOrderForWing(nextWing))
                        : prev.displayOrder,
                    }));
                  }}
                  className="w-full p-2.5 rounded-xl border border-gray-300 text-sm bg-white focus:border-[#7F160C] outline-none"
                >
                  {ORGANISATION_WING_LIST.map((w) => (
                    <option key={w.slug} value={w.slug}>
                      {w.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Photo Upload + Preview */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Member Photo
                </label>
                <div className="flex items-center gap-4">
                  <div className="relative w-16 h-16 rounded-full overflow-hidden bg-[#FAF3EA] border-2 border-[#7F160C]/30 shrink-0">
                    {formData.image ? (
                      <Image
                        src={formData.image}
                        alt="Preview"
                        fill
                        unoptimized={formData.image.startsWith("http")}
                        className="object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs font-bold text-gray-400">
                        No Photo
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploadingPhoto}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF3EA] hover:bg-[#7F160C] text-[#7F160C] hover:text-white border border-[#E7D8C8] font-bold text-xs transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {isUploadingPhoto ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                        <span>{isUploadingPhoto ? "Uploading..." : "Upload Photo"}</span>
                      </button>

                      {formData.image && (
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, image: "" })}
                          className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                        >
                          Remove Photo
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      placeholder="Or paste image URL..."
                      className="w-full p-2 rounded-lg border border-gray-300 text-xs focus:border-[#7F160C] outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. रामप्रताप गुप्ता / Ram Pratap Gupta"
                  className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] outline-none"
                />
              </div>

              {/* Role & District */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Role / Designation *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    placeholder="e.g. प्रदेश उपाध्यक्ष"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    District / Location (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    placeholder="e.g. Gurugram / Hisar"
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] outline-none"
                  />
                </div>
              </div>

              {/* Order & Active */}
              <div className="grid grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formData.displayOrder}
                    onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-gray-300 text-sm focus:border-[#7F160C] outline-none"
                  />
                </div>
                <label className="flex items-center gap-2 pt-5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="w-4 h-4 accent-[#7F160C] rounded cursor-pointer"
                  />
                  <span className="text-xs font-bold text-gray-700">Visible on Website</span>
                </label>
              </div>

              {/* Submit */}
              <div className="pt-3 border-t border-[#E7D8C8] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || isUploadingPhoto}
                  className="px-5 py-2.5 rounded-xl bg-[#7F160C] hover:bg-[#681109] text-white font-bold text-xs uppercase tracking-wider shadow-sm cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
                >
                  {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingMember ? "Save Changes" : "Add Member"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ImageCropModal
        file={pendingCropFile}
        onCancel={() => setPendingCropFile(null)}
        onCropComplete={uploadCroppedPhoto}
      />
    </div>
  );
}
