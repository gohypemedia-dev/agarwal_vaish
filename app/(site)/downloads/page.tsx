import type { Metadata } from "next";
import { Suspense } from "react";
import { prisma } from "@/lib/server/prisma";
import DownloadsPageClient, { type ResourceItem } from "./DownloadsPageClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "डाउनलोड संसाधन एवं प्रपत्र | Download Resources - Aggarwal Vaish Vikas Sangathan",
  description:
    "अग्रवाल वैश्य विकास संगठन के आधिकारिक लोगो, सदस्यता प्रपत्र, महाराजा अग्रसेन जी के पावन स्वरूप एवं डिजिटल संसाधन डाउनलोड करें।",
  openGraph: {
    title: "Download Resources - Aggarwal Vaish Vikas Sangathan",
    description: "Download AVS official logo, membership forms, portraits, and media resources.",
    images: ["/images/downloads/maharaja-agrasen.png"],
  },
};

export default async function DownloadsPage() {
  let dbResources: ResourceItem[] = [];

  try {
    const dbItems = await prisma.galleryItem.findMany({
      where: { section: "downloads", isActive: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    });

    dbResources = dbItems.map((item) => {
      const targetUrl = item.src || item.thumbnail;
      const isPdf = targetUrl.toLowerCase().endsWith(".pdf");
      const safeSlug = item.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      return {
        id: item.id,
        titleEn: item.title,
        titleHi: item.titleHi || item.title,
        type: isPdf ? "pdf" : "image",
        categoryEn: item.event || "Official Resource",
        categoryHi: item.eventHi || item.event || "आधिकारिक संसाधन",
        format: isPdf ? "PDF Document" : "HD Image",
        previewSrc: item.thumbnail || item.src,
        downloadUrl: targetUrl,
        downloadFileName: `${safeSlug || "avvs-resource"}.${isPdf ? "pdf" : "jpg"}`,
        contain: false,
      };
    });
  } catch (err) {
    console.error("Failed to fetch downloads:", err);
  }

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFF9F2]" />}>
      <DownloadsPageClient extraResources={dbResources} />
    </Suspense>
  );
}
