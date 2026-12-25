"use client";

import { toast as sonnerToast } from "sonner";

import React, { useState, useMemo, useRef } from "react";
import Image from "next/image";
import {
  Plus,
  Search,
  Upload,
  Film,
  Image as ImageIcon,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  Check,
  AlertCircle,
  X,
  Loader2,
  Eye,
  SlidersHorizontal,
  Link as LinkIcon,
  CloudUpload,
  RefreshCw,
  Newspaper,
  FileText,
  BookOpen,
  Download,
} from "lucide-react";

export interface AdminGalleryItem {
  id: string;
  type: "PHOTO" | "VIDEO";
  section?: "photos" | "videos" | "press-release" | "news-circulars" | "blogs" | "downloads" | string;
  title: string;
  titleHi?: string | null;
  event?: string | null;
  eventHi?: string | null;
  src: string;
  thumbnail: string;
  alt: string;
  videoProvider?: string | null;
  focalPoint?: string | null;
  aspectRatio?: string | null;
  displayOrder: number;
  date?: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface GalleryManagerProps {
  initialItems: AdminGalleryItem[];
  r2Configured: boolean;
  r2PublicUrl: string;
}

const CATEGORIES = [
  { en: "State Convention", hi: "प्रांतीय सम्मेलन" },
  { en: "Education Seva", hi: "शिक्षा सहयोग" },
  { en: "Talent Felicitation", hi: "प्रतिभा सम्मान" },
  { en: "Press Release", hi: "प्रेस विज्ञप्ति" },
  { en: "News & Circulars", hi: "समाचार एवं परिपत्र" },
  { en: "Youth Wing", hi: "युवा प्रकोष्ठ" },
  { en: "Mahila Wing", hi: "महिला प्रकोष्ठ" },
  { en: "Agroha Dham", hi: "अग्रोहा धाम" },
  { en: "Community Seva", hi: "समाज सेवा" },
  { en: "Farmer Welfare", hi: "कृषि कल्याण" },
  { en: "Gurukul Initiative", hi: "गुरुकुल पहल" },
];

export default function GalleryManager({
  initialItems,
  r2Configured,
  r2PublicUrl,
}: GalleryManagerProps) {
  const [items, setItems] = useState<AdminGalleryItem[]>(initialItems);
  const [activeTab, setActiveTab] = useState<"photos" | "videos" | "press-release" | "news-circulars" | "blogs" | "downloads">("photos");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminGalleryItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDeletingUpload, setIsDeletingUpload] = useState(false);
  const [showMoreFields, setShowMoreFields] = useState(false);
  const [toast, setToast] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Source selection: "link" (fetch directly from external url) vs "upload" (save to Cloudflare R2)
  const [sourceMode, setSourceMode] = useState<"link" | "upload">("upload");

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoFileInputRef = useRef<HTMLInputElement | null>(null);
  const [bulkUploads, setBulkUploads] = useState<
    { url: string; thumbnail: string; name: string; isVideo: boolean }[]
  >([]);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    type: "PHOTO" as "PHOTO" | "VIDEO",
    section: "photos" as "photos" | "videos" | "press-release" | "news-circulars" | "blogs" | "downloads",
    title: "",
    titleHi: "",
    event: "State Convention",
    eventHi: "प्रांतीय सम्मेलन",
    src: "",
    thumbnail: "",
    alt: "",
    videoProvider: "youtube" as "youtube" | "vimeo" | "mp4",
    focalPoint: "center",
    displayOrder: 1,
    date: "",
  });

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Tab counts
  const counts = useMemo(() => {
    return {
      photos: items.filter((i) => i.section === "photos" || (!i.section && i.type === "PHOTO")).length,
      videos: items.filter((i) => i.section === "videos" || (!i.section && i.type === "VIDEO")).length,
      press: items.filter((i) => i.section === "press-release" || i.event?.toLowerCase().includes("press")).length,
      news: items.filter((i) => i.section === "news-circulars" || i.event?.toLowerCase().includes("circular") || i.event?.toLowerCase().includes("news")).length,
      blogs: items.filter((i) => i.section === "blogs").length,
      downloads: items.filter((i) => i.section === "downloads").length,
    };
  }, [items]);

  // Filtered Items
  const filteredItems = useMemo(() => {
    return items
      .filter((item) => {
        const itemSec = item.section || (item.type === "VIDEO" ? "videos" : "photos");
        if (activeTab === "photos") {
          if (itemSec !== "photos" && (item.type !== "PHOTO" || item.section)) return false;
        } else if (activeTab === "videos") {
          if (itemSec !== "videos" && (item.type !== "VIDEO" || item.section)) return false;
        } else if (activeTab === "press-release") {
          if (item.section !== "press-release" && !item.event?.toLowerCase().includes("press")) return false;
        } else if (activeTab === "news-circulars") {
          if (item.section !== "news-circulars" && !item.event?.toLowerCase().includes("circular") && !item.event?.toLowerCase().includes("news")) return false;
        } else if (activeTab === "blogs") {
          if (item.section !== "blogs") return false;
        } else if (activeTab === "downloads") {
          if (item.section !== "downloads") return false;
        }

        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          (item.titleHi && item.titleHi.toLowerCase().includes(q)) ||
          (item.event && item.event.toLowerCase().includes(q)) ||
          (item.section && item.section.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }, [items, activeTab, searchQuery]);

  // Open Modal to Add
  const handleOpenAdd = () => {
    const initialSec = activeTab;
    const isVid = initialSec === "videos";
    const sectionItems = items.filter(
      (i) => (i.section || (i.type === "VIDEO" ? "videos" : "photos")) === initialSec
    );
    const nextOrder = sectionItems.length > 0 ? Math.max(...sectionItems.map((i) => i.displayOrder)) + 1 : 1;

    setEditingItem(null);
    setShowMoreFields(false);
    setSourceMode("upload");
    setFormData({
      type: isVid ? "VIDEO" : "PHOTO",
      section: initialSec,
      title: "",
      titleHi: "",
      event:
        initialSec === "press-release"
          ? "Press Release"
          : initialSec === "news-circulars"
            ? "News & Circulars"
            : initialSec === "blogs"
              ? "Blog"
              : initialSec === "downloads"
                ? "Downloads"
                : "State Convention",
      eventHi:
        initialSec === "press-release"
          ? "प्रेस विज्ञप्ति"
          : initialSec === "news-circulars"
            ? "समाचार एवं परिपत्र"
            : initialSec === "blogs"
              ? "ब्लॉग एवं विचार"
              : initialSec === "downloads"
                ? "डाउनलोड संसाधन"
                : "प्रांतीय सम्मेलन",
      src: "",
      thumbnail: "",
      alt: "",
      videoProvider: "youtube",
      focalPoint: "center",
      displayOrder: nextOrder,
      date: new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
    });
    setUploadError(null);
    setIsModalOpen(true);
  };

  // Open Modal to Edit
  const handleOpenEdit = (item: AdminGalleryItem) => {
    setUploadError(null);
    setEditingItem(item);
    setShowMoreFields(Boolean(item.titleHi || item.date || item.focalPoint !== "center"));

    // Check if the current src is an uploaded R2 asset or a link
    const isR2Asset = item.src.includes(".r2.dev/") || item.thumbnail.includes(".r2.dev/");
    const isLinkMode = item.type === "VIDEO" ? item.videoProvider !== "mp4" && !isR2Asset : !isR2Asset && item.src.startsWith("http");

    setSourceMode(isLinkMode ? "link" : "upload");

    const itemSec = (item.section || (item.type === "VIDEO" ? "videos" : "photos")) as "photos" | "videos" | "press-release" | "news-circulars";

    setFormData({
      type: item.type,
      section: itemSec,
      title: item.title,
      titleHi: item.titleHi || "",
      event: item.event || "State Convention",
      eventHi: item.eventHi || "",
      src: item.src,
      thumbnail: item.thumbnail,
      alt: item.alt,
      videoProvider: (item.videoProvider as "youtube" | "vimeo" | "mp4") || "youtube",
      focalPoint: item.focalPoint || "center",
      displayOrder: item.displayOrder,
      date: item.date || "",
    });
    setIsModalOpen(true);
  };

  // Upload single or multiple files (Photos / News Cuttings / Videos) directly to Cloudflare R2
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isVideoFile = false) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadError(null);
    setIsUploading(true);

    const uploadedResults: { url: string; thumbnail: string; name: string; isVideo: boolean }[] = [];

    try {
      for (let idx = 0; idx < files.length; idx++) {
        const file = files[idx];
        if (files.length > 1) {
          setUploadProgress(`Uploading ${idx + 1} of ${files.length}...`);
        }

        const body = new FormData();
        body.append("file", file);

        if (files.length === 1) {
          const oldAssetUrl = isVideoFile ? formData.src : formData.thumbnail;
          if (oldAssetUrl && (oldAssetUrl.includes(".r2.dev/") || oldAssetUrl.includes("gallery/"))) {
            body.append("oldUrl", oldAssetUrl);
          }
        }

        const res = await fetch("/api/admin/gallery/upload", {
          method: "POST",
          body,
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `Upload failed for ${file.name}`);

        const isVid = Boolean(isVideoFile || data.isVideo);
        uploadedResults.push({
          url: data.url,
          thumbnail: isVid ? formData.thumbnail || `${r2PublicUrl}/gallery/initiative-health.jpg` : data.url,
          name: file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " "),
          isVideo: isVid,
        });
      }

      if (uploadedResults.length === 1 && bulkUploads.length === 0) {
        const first = uploadedResults[0];
        if (first.isVideo) {
          setFormData((prev) => ({
            ...prev,
            type: "VIDEO",
            src: first.url,
            videoProvider: "mp4",
            thumbnail: prev.thumbnail || first.thumbnail,
            alt: prev.alt || first.name,
          }));
          showToast("Video uploaded to Cloudflare R2!");
        } else {
          setFormData((prev) => ({
            ...prev,
            src: prev.type === "PHOTO" ? first.url : prev.src,
            thumbnail: first.url,
            alt: prev.alt || first.name,
          }));
          showToast("Photo uploaded to Cloudflare R2!");
        }
      } else {
        setBulkUploads((prev) => [...prev, ...uploadedResults]);
        const first = uploadedResults[0];
        setFormData((prev) => ({
          ...prev,
          src: prev.src || first.url,
          thumbnail: prev.thumbnail || first.thumbnail,
          alt: prev.alt || first.name,
        }));
        showToast(`${uploadedResults.length} files uploaded! Enter a shared title and click Save.`);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload error";
      setUploadError(msg);
      showToast(msg, "error");
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      if (videoFileInputRef.current) videoFileInputRef.current.value = "";
    }
  };

  // Delete current upload from Cloudflare R2
  const handleDeleteCurrentUpload = async () => {
    const urlToDelete = formData.type === "VIDEO" && formData.videoProvider === "mp4" ? formData.src : formData.thumbnail;
    if (!urlToDelete) return;

    if (!confirm("Are you sure you want to delete this uploaded file?")) return;

    setIsDeletingUpload(true);
    try {
      if (urlToDelete.includes(".r2.dev/") || urlToDelete.includes("gallery/")) {
        await fetch("/api/admin/gallery/upload", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: urlToDelete }),
        });
      }

      setFormData((prev) => ({
        ...prev,
        src: prev.type === "PHOTO" ? "" : (prev.videoProvider === "mp4" ? "" : prev.src),
        thumbnail: "",
      }));

      showToast("Uploaded file removed. You can now add a new upload.");
    } catch {
      showToast("Failed to remove uploaded file", "error");
    } finally {
      setIsDeletingUpload(false);
    }
  };

  // Handle external video or image URL change (No R2 upload)
  const handleLinkChange = (url: string) => {
    let provider: "youtube" | "vimeo" | "mp4" = "youtube";
    let thumb = formData.thumbnail;

    if (formData.type === "VIDEO") {
      if (url.includes("vimeo.com")) {
        provider = "vimeo";
      } else if (url.endsWith(".mp4") || url.includes(".mp4?")) {
        provider = "mp4";
      } else if (url.includes("youtube.com") || url.includes("youtu.be")) {
        provider = "youtube";
        const ytMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
        if (ytMatch && ytMatch[1] && (!thumb || thumb.includes("youtube.com"))) {
          thumb = `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`;
        }
      }

      setFormData((prev) => ({
        ...prev,
        src: url,
        videoProvider: provider,
        thumbnail: thumb || prev.thumbnail || "https://images.unsplash.com/photo-1544717305-2782549b5136?w=800",
      }));
    } else {
      // Photo link
      setFormData((prev) => ({
        ...prev,
        src: url,
        thumbnail: url,
      }));
    }
  };

  // Save Item
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showToast("Please enter a title for the media.", "error");
      return;
    }
    if (bulkUploads.length === 0 && !formData.thumbnail.trim() && !formData.src.trim()) {
      showToast(formData.type === "PHOTO" ? "Please upload a photo or provide a link." : "Please upload a video or provide a link.", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      if (!editingItem && bulkUploads.length > 0) {
        const baseOrder = Number(formData.displayOrder) || 1;
        const createdItems: (typeof items)[number][] = [];
        for (let idx = 0; idx < bulkUploads.length; idx++) {
          const b = bulkUploads[idx];
          const payload = {
            type: b.isVideo ? "VIDEO" : formData.type,
            section: formData.section,
            title: formData.title,
            titleHi: formData.titleHi || null,
            event: formData.event || null,
            eventHi: formData.eventHi || null,
            src: b.url,
            thumbnail: b.thumbnail,
            alt: b.name || formData.title,
            videoProvider: b.isVideo ? "mp4" : null,
            focalPoint: formData.focalPoint || "center",
            aspectRatio: b.isVideo ? "16/9" : null,
            displayOrder: baseOrder + idx,
            date: formData.date || null,
          };
          const res = await fetch("/api/admin/gallery", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data.error || `Create failed (${res.status})`);
          createdItems.push(data.item);
        }
        setItems((prev) =>
          [...prev, ...createdItems].sort((a, b) => a.displayOrder - b.displayOrder)
        );
        setBulkUploads([]);
        setIsModalOpen(false);
        showToast(`${createdItems.length} items added successfully!`);
        return;
      }

      const payload = {
        type: formData.type,
        section: formData.section,
        title: formData.title,
        titleHi: formData.titleHi || null,
        event: formData.event || null,
        eventHi: formData.eventHi || null,
        src: formData.src || formData.thumbnail,
        thumbnail: formData.thumbnail || formData.src,
        alt: formData.alt || formData.title,
        videoProvider: formData.type === "VIDEO" ? formData.videoProvider : null,
        focalPoint: formData.focalPoint || "center",
        aspectRatio: formData.type === "VIDEO" ? "16/9" : null,
        displayOrder: Number(formData.displayOrder) || 1,
        date: formData.date || null,
      };

      if (editingItem) {
        const res = await fetch(`/api/admin/gallery/${editingItem.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `Update failed (${res.status})`);

        setItems((prev) =>
          prev
            .map((i) => (i.id === editingItem.id ? data.item : i))
            .sort((a, b) => a.displayOrder - b.displayOrder)
        );
        showToast("Changes saved!");
      } else {
        const res = await fetch("/api/admin/gallery", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `Creation failed (${res.status})`);

        setItems((prev) =>
          [...prev, data.item].sort((a, b) => a.displayOrder - b.displayOrder)
        );
        showToast("Added to Gallery!");
      }

      setIsModalOpen(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save";
      showToast(msg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Item
  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      const res = await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");

      setItems((prev) => prev.filter((i) => i.id !== id));
      showToast("Item deleted.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Delete error";
      showToast(msg, "error");
    }
  };

  // Move Order Up or Down with clean consecutive ranks and backend sync (per section)
  const handleMoveOrder = async (item: AdminGalleryItem, direction: "up" | "down") => {
    // Reorder strictly within the current section's items so other sections don't conflict
    const currentSectionList = [...filteredItems];
    const index = currentSectionList.findIndex((i) => i.id === item.id);
    const targetIndex = direction === "up" ? index - 1 : index + 1;

    if (targetIndex < 0 || targetIndex >= currentSectionList.length) return;

    // Move element to new target index within this section
    const reorderedSection = [...currentSectionList];
    const [moved] = reorderedSection.splice(index, 1);
    reorderedSection.splice(targetIndex, 0, moved);

    // Reassign clean 1-based displayOrders for this section
    const updatedSectionItems = reorderedSection.map((it, idx) => ({
      ...it,
      displayOrder: idx + 1,
    }));

    // Update state merging updatedSectionItems into items
    const updatedMap = new Map(updatedSectionItems.map((it) => [it.id, it]));
    const updatedItems = items.map((it) => updatedMap.get(it.id) || it);

    // Optimistic UI update
    setItems(updatedItems);

    try {
      const payload = updatedSectionItems.map((it) => ({
        id: it.id,
        displayOrder: it.displayOrder,
      }));

      const res = await fetch("/api/admin/gallery/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: payload }),
      });

      if (!res.ok) {
        throw new Error("Failed to save reorder");
      }
      showToast("Rank updated successfully!", "success");
    } catch {
      showToast("Failed to reorder ranks", "error");
      setItems(items);
    }
  };

  const hasExistingUpload = Boolean(
    (formData.type === "PHOTO" && formData.thumbnail) ||
    (formData.type === "VIDEO" && (formData.videoProvider === "mp4" || formData.src.includes(".r2.dev/")))
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* TOAST MESSAGE */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-[99999] flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg border text-sm font-semibold transition-all animate-in fade-in slide-in-from-top-2 ${toast.type === "success"
              ? "bg-[#2B201A] text-white border-[#7F160C]"
              : "bg-red-600 text-white border-red-700"
            }`}
        >
          {toast.type === "success" ? (
            <Check className="w-4 h-4 text-[#7F160C]" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* CLEAN TOP BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E7D8C8] shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#2B201A]">
              Gallery Management
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Cloudflare R2 Active
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#2B201A]/65">
            {items.length} media items on the Aggarwal Vaish Vikas Sangathan website.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href="/gallery"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#E7D8C8] hover:bg-[#FAF6F0] text-xs font-bold text-[#2B201A] transition-colors"
          >
            <Eye className="w-3.5 h-3.5 text-[#B8893E]" />
            <span>View Website</span>
          </a>

          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#7F160C] hover:bg-[#69120A] text-white rounded-xl text-xs sm:text-sm font-bold shadow-warm-sm hover:shadow-warm-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Media</span>
          </button>
        </div>
      </div>

      {/* FILTER BUTTONS & SEARCH */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex p-1 bg-white rounded-xl border border-[#E7D8C8] overflow-x-auto max-w-full">
          <button
            onClick={() => setActiveTab("photos")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${activeTab === "photos"
                ? "bg-[#2B201A] text-white shadow-xs"
                : "text-[#2B201A]/70 hover:text-[#2B201A]"
              }`}
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#B8893E]" />
            <span>Photos ({counts.photos})</span>
          </button>
          <button
            onClick={() => setActiveTab("videos")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${activeTab === "videos"
                ? "bg-[#2B201A] text-white shadow-xs"
                : "text-[#2B201A]/70 hover:text-[#2B201A]"
              }`}
          >
            <Film className="w-3.5 h-3.5 text-[#7F160C]" />
            <span>Videos ({counts.videos})</span>
          </button>
          <button
            onClick={() => setActiveTab("press-release")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${activeTab === "press-release"
                ? "bg-[#7F160C] text-white shadow-xs"
                : "text-[#2B201A]/70 hover:text-[#7F160C]"
              }`}
          >
            <Newspaper className="w-3.5 h-3.5" />
            <span>Press Releases ({counts.press})</span>
          </button>
          <button
            onClick={() => setActiveTab("news-circulars")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${activeTab === "news-circulars"
                ? "bg-[#2B201A] text-white shadow-xs"
                : "text-[#2B201A]/70 hover:text-emerald-700"
              }`}
          >
            <FileText className="w-3.5 h-3.5 text-emerald-600" />
            <span>News & Circulars ({counts.news})</span>
          </button>
          <button
            onClick={() => setActiveTab("blogs")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${activeTab === "blogs"
                ? "bg-[#7F160C] text-white shadow-xs"
                : "text-[#2B201A]/70 hover:text-[#7F160C]"
              }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-[#B8893E]" />
            <span>Blogs ({counts.blogs})</span>
          </button>
          <button
            onClick={() => setActiveTab("downloads")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${activeTab === "downloads"
                ? "bg-[#2B201A] text-white shadow-xs"
                : "text-[#2B201A]/70 hover:text-[#2B201A]"
              }`}
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            <span>Downloads ({counts.downloads})</span>
          </button>
        </div>

        <div className="relative w-full lg:w-64">
          <Search className="w-4 h-4 text-[#2B201A]/40 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title or category..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-white rounded-xl border border-[#E7D8C8] focus:border-[#7F160C] focus:outline-none"
          />
        </div>
      </div>

      {/* GALLERY GRID */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E7D8C8] p-12 text-center space-y-3">
          <ImageIcon className="w-10 h-10 text-[#B8893E]/40 mx-auto" />
          <p className="text-sm font-bold text-[#2B201A]">No media found</p>
          <p className="text-xs text-[#2B201A]/60">Click &ldquo;Add New Media&rdquo; above to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item, idx) => {
            const isVideo = item.type === "VIDEO";
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#E7D8C8] overflow-hidden flex flex-col justify-between hover:shadow-warm-sm transition-all group"
              >
                <div>
                  {/* Image/Video Preview with Order & Reorder Controls */}
                  <div className="relative aspect-[16/10] w-full bg-[#EFE4D6] overflow-hidden">
                    <Image
                      src={item.thumbnail}
                      alt={item.title}
                      fill
                      unoptimized={item.thumbnail.startsWith("http")}
                      className="object-cover group-hover:scale-103 transition-transform duration-300"
                      style={{ objectPosition: item.focalPoint || "center" }}
                    />

                    {/* Order Badge */}
                    <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/75 text-white text-[11px] font-bold font-mono">
                      #{item.displayOrder}
                    </div>

                    {/* Type Badge */}
                    <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-white/95 text-[#2B201A] text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-xs">
                      {isVideo ? (
                        <>
                          <Film className="w-3 h-3 text-[#7F160C]" />
                          <span>Video</span>
                        </>
                      ) : (
                        <>
                          <ImageIcon className="w-3 h-3 text-[#B8893E]" />
                          <span>Photo</span>
                        </>
                      )}
                    </div>

                    {/* Reorder Buttons directly on preview */}
                    <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1">
                      <button
                        onClick={() => handleMoveOrder(item, "up")}
                        disabled={idx === 0}
                        title="Move higher on website"
                        className="w-7 h-7 rounded-lg bg-black/75 hover:bg-black text-white flex items-center justify-center disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleMoveOrder(item, "down")}
                        disabled={idx === filteredItems.length - 1}
                        title="Move lower on website"
                        className="w-7 h-7 rounded-lg bg-black/75 hover:bg-black text-white flex items-center justify-center disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-4 space-y-1.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${item.section === "press-release"
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : item.section === "news-circulars"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : item.section === "videos" || isVideo
                              ? "bg-red-50 text-[#7F160C] border-red-200"
                              : "bg-amber-50 text-[#B8893E] border-amber-200"
                        }`}>
                        {item.section === "press-release" ? "Press Release" : item.section === "news-circulars" ? "News & Circular" : isVideo ? "Video" : "Photo"}
                      </span>
                      {item.event && (
                        <span className="text-[10px] font-semibold text-[#2B201A]/60 truncate max-w-[170px]">
                          {item.event}
                        </span>
                      )}
                    </div>

                    <h3 className="font-editorial text-base font-bold text-[#2B201A] line-clamp-1">
                      {item.title}
                    </h3>

                    {item.titleHi && (
                      <p className="text-xs text-[#2B201A]/70 line-clamp-1">
                        {item.titleHi}
                      </p>
                    )}
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="px-4 py-3 bg-[#FAF6F0] border-t border-[#E7D8C8] flex items-center justify-between">
                  <span className="text-[11px] text-[#2B201A]/50">
                    {item.src.includes(".r2.dev/") ? "Cloudflare R2" : "Web Link"}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEdit(item)}
                      className="px-2.5 py-1 rounded-lg border border-[#E7D8C8] text-xs font-semibold text-[#2B201A]/80 hover:text-[#7F160C] hover:bg-white transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDelete(item.id, item.title)}
                      className="px-2.5 py-1 rounded-lg border border-[#E7D8C8] text-xs font-semibold text-red-600 hover:bg-red-50 hover:border-red-200 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ADD / EDIT POP-UP MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-[#E7D8C8] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-6">

            {/* Modal Header */}
            <div className="px-5 py-4 bg-[#FAF6F0] border-b border-[#E7D8C8] flex items-center justify-between">
              <div>
                <h2 className="font-editorial text-xl font-bold text-[#2B201A]">
                  {editingItem ? "Edit Media" : "Add to Gallery"}
                </h2>
                <p className="text-xs text-[#2B201A]/60">Choose upload to Cloudflare R2 or use an external link.</p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-[#2B201A]/60 hover:text-[#2B201A] hover:bg-black/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSave} className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">

              {/* 1. SECTION DESTINATION SELECTOR */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#2B201A]/70 mb-1.5">
                  1. Publish To / कहाँ जोड़ना है (Destination Section) *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFormData((p) => ({
                        ...p,
                        section: "photos",
                        type: "PHOTO",
                        event: p.event === "Press Release" || p.event === "News & Circulars" ? "State Convention" : p.event,
                        eventHi: p.eventHi === "प्रेस विज्ञप्ति" || p.eventHi === "समाचार एवं परिपत्र" ? "प्रांतीय सम्मेलन" : p.eventHi,
                      }));
                    }}
                    className={`p-2.5 rounded-xl border text-left flex flex-col gap-0.5 transition-all cursor-pointer ${formData.section === "photos"
                        ? "bg-[#2B201A] text-white border-[#2B201A] shadow-xs"
                        : "bg-white text-[#2B201A] border-[#E7D8C8] hover:bg-[#FAF6F0]"
                      }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <ImageIcon className={`w-3.5 h-3.5 ${formData.section === "photos" ? "text-[#E7D8C8]" : "text-[#B8893E]"}`} />
                      <span className="text-xs font-bold">Photo Gallery</span>
                    </div>
                    <span className={`text-[10px] ${formData.section === "photos" ? "text-white/70" : "text-[#2B201A]/60"}`}>
                      फोटो गैलरी
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFormData((p) => ({
                        ...p,
                        section: "videos",
                        type: "VIDEO",
                        event: p.event === "Press Release" || p.event === "News & Circulars" ? "State Convention" : p.event,
                        eventHi: p.eventHi === "प्रेस विज्ञप्ति" || p.eventHi === "समाचार एवं परिपत्र" ? "प्रांतीय सम्मेलन" : p.eventHi,
                      }));
                    }}
                    className={`p-2.5 rounded-xl border text-left flex flex-col gap-0.5 transition-all cursor-pointer ${formData.section === "videos"
                        ? "bg-[#2B201A] text-white border-[#2B201A] shadow-xs"
                        : "bg-white text-[#2B201A] border-[#E7D8C8] hover:bg-[#FAF6F0]"
                      }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Film className={`w-3.5 h-3.5 ${formData.section === "videos" ? "text-[#E7D8C8]" : "text-[#7F160C]"}`} />
                      <span className="text-xs font-bold">Video Gallery</span>
                    </div>
                    <span className={`text-[10px] ${formData.section === "videos" ? "text-white/70" : "text-[#2B201A]/60"}`}>
                      वीडियो गैलरी
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFormData((p) => ({
                        ...p,
                        section: "press-release",
                        type: "PHOTO",
                        event: "Press Release",
                        eventHi: "प्रेस विज्ञप्ति",
                      }));
                    }}
                    className={`p-2.5 rounded-xl border text-left flex flex-col gap-0.5 transition-all cursor-pointer ${formData.section === "press-release"
                        ? "bg-[#7F160C] text-white border-[#7F160C] shadow-xs"
                        : "bg-white text-[#2B201A] border-[#E7D8C8] hover:bg-[#FAF6F0]"
                      }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Newspaper className={`w-3.5 h-3.5 ${formData.section === "press-release" ? "text-white" : "text-[#7F160C]"}`} />
                      <span className="text-xs font-bold">Press Releases</span>
                    </div>
                    <span className={`text-[10px] ${formData.section === "press-release" ? "text-white/80" : "text-[#2B201A]/60"}`}>
                      प्रेस विज्ञप्ति
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFormData((p) => ({
                        ...p,
                        section: "news-circulars",
                        type: "PHOTO",
                        event: "News & Circulars",
                        eventHi: "समाचार एवं परिपत्र",
                      }));
                    }}
                    className={`p-2.5 rounded-xl border text-left flex flex-col gap-0.5 transition-all cursor-pointer ${formData.section === "news-circulars"
                        ? "bg-[#2B201A] text-white border-[#2B201A] shadow-xs"
                        : "bg-white text-[#2B201A] border-[#E7D8C8] hover:bg-[#FAF6F0]"
                      }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <FileText className={`w-3.5 h-3.5 ${formData.section === "news-circulars" ? "text-[#E7D8C8]" : "text-emerald-700"}`} />
                      <span className="text-xs font-bold">News & Circulars</span>
                    </div>
                    <span className={`text-[10px] ${formData.section === "news-circulars" ? "text-white/70" : "text-[#2B201A]/60"}`}>
                      समाचार एवं परिपत्र
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFormData((p) => ({
                        ...p,
                        section: "blogs",
                        type: "PHOTO",
                        event: "Blog",
                        eventHi: "ब्लॉग एवं विचार",
                      }));
                    }}
                    className={`p-2.5 rounded-xl border text-left flex flex-col gap-0.5 transition-all cursor-pointer ${formData.section === "blogs"
                        ? "bg-[#7F160C] text-white border-[#7F160C] shadow-xs"
                        : "bg-white text-[#2B201A] border-[#E7D8C8] hover:bg-[#FAF6F0]"
                      }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <BookOpen className={`w-3.5 h-3.5 ${formData.section === "blogs" ? "text-white" : "text-[#B8893E]"}`} />
                      <span className="text-xs font-bold">Blogs</span>
                    </div>
                    <span className={`text-[10px] ${formData.section === "blogs" ? "text-white/80" : "text-[#2B201A]/60"}`}>
                      ब्लॉग एवं विचार
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFormData((p) => ({
                        ...p,
                        section: "downloads",
                        type: "PHOTO",
                        event: "Downloads",
                        eventHi: "डाउनलोड संसाधन",
                      }));
                    }}
                    className={`p-2.5 rounded-xl border text-left flex flex-col gap-0.5 transition-all cursor-pointer ${formData.section === "downloads"
                        ? "bg-[#2B201A] text-white border-[#2B201A] shadow-xs"
                        : "bg-white text-[#2B201A] border-[#E7D8C8] hover:bg-[#FAF6F0]"
                      }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Download className={`w-3.5 h-3.5 ${formData.section === "downloads" ? "text-[#E7D8C8]" : "text-blue-600"}`} />
                      <span className="text-xs font-bold">Downloads</span>
                    </div>
                    <span className={`text-[10px] ${formData.section === "downloads" ? "text-white/70" : "text-[#2B201A]/60"}`}>
                      डाउनलोड संसाधन
                    </span>
                  </button>
                </div>
              </div>

              {/* Source Mode: Upload to R2 vs Use External Link */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#2B201A]/70 mb-1.5">
                  2. Choose Source Option
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSourceMode("upload")}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${sourceMode === "upload"
                        ? "bg-[#2B201A] text-white border-[#2B201A] shadow-xs"
                        : "bg-white text-[#2B201A]/70 border-[#E7D8C8] hover:bg-[#FAF6F0]"
                      }`}
                  >
                    <CloudUpload className="w-3.5 h-3.5 text-[#7F160C]" />
                    <span>Upload to Cloudflare R2</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSourceMode("link")}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${sourceMode === "link"
                        ? "bg-[#2B201A] text-white border-[#2B201A] shadow-xs"
                        : "bg-white text-[#2B201A]/70 border-[#E7D8C8] hover:bg-[#FAF6F0]"
                      }`}
                  >
                    <LinkIcon className="w-3.5 h-3.5 text-[#B8893E]" />
                    <span>Use Web Link (No R2)</span>
                  </button>
                </div>
              </div>

              {/* OPTION A: UPLOAD TO CLOUDFLARE R2 */}
              {sourceMode === "upload" && (
                <div className="space-y-2 bg-[#FFF9F2] p-3.5 rounded-xl border border-[#E7D8C8]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#2B201A]">
                      {formData.type === "PHOTO" ? "Photo Upload (R2)" : "Video Upload (MP4 to R2)"}
                    </span>
                    {hasExistingUpload && (
                      <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        File active on Cloudflare
                      </span>
                    )}
                  </div>

                  {!r2Configured && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                      <p className="font-bold flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                        Cloudflare R2 Not Configured on Server
                      </p>
                      <p className="text-[11px] text-amber-700 mt-1">
                        Please add Cloudflare R2 environment variables (<code className="font-mono">R2_ACCOUNT_ID</code>, etc.) in your Vercel Dashboard to enable direct uploads.
                      </p>
                    </div>
                  )}

                  {/* IN-MODAL ALERT FOR ERRORS */}
                  {uploadError && (
                    <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2.5 animate-in fade-in">
                      <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
                      <div className="flex-1">
                        <p className="font-bold">
                          {uploadError.toLowerCase().includes("video") ? "Video Upload Limit (Max 10MB)" : "Upload Notice"}
                        </p>
                        <p className="text-[11px] text-red-600 mt-0.5">{uploadError}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setUploadError(null)}
                        className="text-red-400 hover:text-red-700 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Hidden file inputs */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple={!editingItem}
                    onChange={(e) => handleFileUpload(e, false)}
                    className="hidden"
                    id="modal-upload-photo"
                  />
                  <input
                    ref={videoFileInputRef}
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime,video/*"
                    multiple={!editingItem}
                    onChange={(e) => handleFileUpload(e, true)}
                    className="hidden"
                    id="modal-upload-video"
                  />

                  {/* Bulk Uploads Preview Grid */}
                  {bulkUploads.length > 0 ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#7F160C]">
                          {bulkUploads.length} files ready to save with shared title
                        </span>
                        <label
                          htmlFor={formData.type === "PHOTO" ? "modal-upload-photo" : "modal-upload-video"}
                          className="px-3 py-1 rounded-lg bg-[#7F160C] text-white text-xs font-bold cursor-pointer"
                        >
                          + Add More
                        </label>
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-44 overflow-y-auto p-1">
                        {bulkUploads.map((b, idx) => (
                          <div key={`${b.url}-${idx}`} className="relative aspect-square rounded-lg overflow-hidden border border-[#E7D8C8] bg-white">
                            {b.isVideo ? (
                              <video src={b.url} className="w-full h-full object-cover" />
                            ) : (
                              <Image src={b.thumbnail} alt={b.name} fill unoptimized className="object-cover" />
                            )}
                            <button
                              type="button"
                              onClick={() => setBulkUploads((prev) => prev.filter((_, i) => i !== idx))}
                              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 text-white flex items-center justify-center text-[10px] cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : formData.thumbnail ? (
                    <div className="space-y-3">
                      <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden border border-[#E7D8C8] bg-black">
                        {formData.type === "VIDEO" && formData.videoProvider === "mp4" ? (
                          <video src={formData.src} controls className="w-full h-full object-contain" />
                        ) : (
                          <Image
                            src={formData.thumbnail}
                            alt="Current upload preview"
                            fill
                            unoptimized={formData.thumbnail.startsWith("http")}
                            className="object-cover"
                          />
                        )}
                      </div>

                      {/* ACTION BUTTONS: Delete old upload & Add new upload */}
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleDeleteCurrentUpload}
                          disabled={isDeletingUpload}
                          className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          {isDeletingUpload ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                          <span>Delete Old Upload</span>
                        </button>

                        <label
                          htmlFor={formData.type === "PHOTO" ? "modal-upload-photo" : "modal-upload-video"}
                          className="px-3.5 py-1.5 rounded-lg bg-[#7F160C] hover:bg-[#69120A] text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Replace / Add New Upload</span>
                        </label>
                      </div>
                    </div>
                  ) : (
                    /* EMPTY DROPZONE: Add new upload */
                    <label
                      htmlFor={formData.type === "PHOTO" ? "modal-upload-photo" : "modal-upload-video"}
                      className="border-2 border-dashed border-[#E7D8C8] hover:border-[#7F160C] rounded-xl p-6 bg-white flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="w-7 h-7 text-[#7F160C] animate-spin" />
                          <span className="text-xs font-bold text-[#2B201A]">
                            {uploadProgress || "Uploading to Cloudflare R2..."}
                          </span>
                        </>
                      ) : (
                        <>
                          <div className="w-10 h-10 rounded-full bg-[#FAF6F0] border border-[#E7D8C8] flex items-center justify-center text-[#7F160C]">
                            <Upload className="w-5 h-5" />
                          </div>
                          <div className="text-center">
                            <span className="text-xs font-bold text-[#7F160C]">
                              {formData.type === "PHOTO"
                                ? "Click to choose Photo(s) — Select 1 or 5–10+ at once"
                                : "Click to choose Video(s) (MP4, WebM, MOV)"}
                            </span>
                            <p className="text-[11px] text-[#2B201A]/50 mt-0.5">
                              {formData.type === "PHOTO"
                                ? "JPG, PNG, or WebP. Saves to Cloudflare R2."
                                : "MP4, WebM, or MOV (No size limit). Saves to Cloudflare R2."}
                            </p>
                          </div>
                        </>
                      )}
                    </label>
                  )}
                </div>
              )}

              {/* OPTION B: USE WEB LINK (No Cloudflare upload needed) */}
              {sourceMode === "link" && (
                <div className="space-y-2 bg-[#FAF6F0] p-3.5 rounded-xl border border-[#E7D8C8]">
                  <label className="block text-xs font-bold text-[#2B201A]">
                    {formData.type === "PHOTO" ? "Image URL Link" : "Video URL (YouTube or Vimeo Link)"}
                  </label>
                  <input
                    type="url"
                    value={formData.src}
                    onChange={(e) => handleLinkChange(e.target.value)}
                    placeholder={
                      formData.type === "PHOTO"
                        ? "https://example.com/photo.jpg"
                        : "https://www.youtube.com/watch?v=... or https://vimeo.com/..."
                    }
                    className="w-full px-3.5 py-2.5 text-xs bg-white rounded-xl border border-[#E7D8C8] focus:border-[#7F160C] focus:outline-none"
                  />
                  <p className="text-[11px] text-[#2B201A]/60">
                    Fetched directly from this link. No storage used on Cloudflare.
                  </p>

                  {formData.thumbnail && (
                    <div className="relative aspect-[16/9] w-36 rounded-lg overflow-hidden border border-[#E7D8C8] mt-2">
                      <Image
                        src={formData.thumbnail}
                        alt="Preview"
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* TITLE */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#2B201A]">
                  Title (शीर्षक) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Divine Satsang & Katha"
                  className="w-full px-3.5 py-2.5 text-xs bg-white rounded-xl border border-[#E7D8C8] focus:border-[#7F160C] focus:outline-none"
                />
              </div>

              {/* CATEGORY DROPDOWN */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-[#2B201A]">
                  Category / Event
                </label>
                <select
                  value={formData.event || ""}
                  onChange={(e) => {
                    const selected = CATEGORIES.find((c) => c.en === e.target.value);
                    setFormData((p) => ({
                      ...p,
                      event: e.target.value,
                      eventHi: selected ? selected.hi : p.eventHi,
                    }));
                  }}
                  className="w-full px-3.5 py-2.5 text-xs bg-white rounded-xl border border-[#E7D8C8] focus:border-[#7F160C] focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.en} value={cat.en}>
                      {cat.en} ({cat.hi})
                    </option>
                  ))}
                </select>
              </div>

              {/* OPTIONAL EXPANDABLE SETTINGS (Hindi title, date, order) */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowMoreFields(!showMoreFields)}
                  className="text-xs font-semibold text-[#7F160C] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>{showMoreFields ? "Hide extra details" : "Add Hindi title or change date / order"}</span>
                </button>

                {showMoreFields && (
                  <div className="mt-3 p-3.5 bg-[#FAF6F0] rounded-xl border border-[#E7D8C8] space-y-3 animate-in fade-in duration-150">
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-[#2B201A]/70">
                        Hindi Title (हिंदी शीर्षक)
                      </label>
                      <input
                        type="text"
                        value={formData.titleHi}
                        onChange={(e) => setFormData((p) => ({ ...p, titleHi: e.target.value }))}
                        placeholder="उदा. श्रीमद्भागवत कथा ज्ञान यज्ञ"
                        className="w-full px-3 py-2 text-xs bg-white rounded-lg border border-[#E7D8C8] focus:border-[#7F160C] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-[11px] font-bold text-[#2B201A]/70">
                          Date / Month
                        </label>
                        <input
                          type="text"
                          value={formData.date}
                          onChange={(e) => setFormData((p) => ({ ...p, date: e.target.value }))}
                          placeholder="e.g. October 2026"
                          className="w-full px-3 py-2 text-xs bg-white rounded-lg border border-[#E7D8C8] focus:border-[#7F160C] focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[11px] font-bold text-[#2B201A]/70">
                          Order Number
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={formData.displayOrder}
                          onChange={(e) => setFormData((p) => ({ ...p, displayOrder: Number(e.target.value) }))}
                          className="w-full px-3 py-2 text-xs bg-white rounded-lg border border-[#E7D8C8] focus:border-[#7F160C] focus:outline-none font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ACTION BUTTONS */}
              <div className="pt-3 border-t border-[#E7D8C8] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#E7D8C8] text-xs font-bold text-[#2B201A]/70 hover:bg-[#FAF6F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || isUploading || isDeletingUpload}
                  className="px-6 py-2 rounded-xl bg-[#7F160C] hover:bg-[#69120A] text-white text-xs font-bold shadow-warm-sm disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                >
                  {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{editingItem ? "Save Changes" : "Add to Gallery"}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
