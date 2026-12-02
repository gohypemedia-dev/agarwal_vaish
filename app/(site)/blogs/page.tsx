import type { Metadata } from "next";
import Image from "next/image";
import HeadingDivider from "@/components/HeadingDivider";
import { BookOpen, Calendar } from "lucide-react";
import { prisma } from "@/lib/server/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ब्लॉग एवं विचार | Blogs - Aggarwal Vaish Vikas Sangathan",
  description: "अग्रवाल वैश्य विकास संगठन हरियाणा के सामाजिक, सांस्कृतिक एवं प्रेरणादायक लेख व विचार।",
};

export default async function BlogsPage() {
  let dbBlogs: Array<{
    id: string;
    title: string;
    titleHi: string | null;
    event: string | null;
    src: string;
    thumbnail: string;
    alt: string;
    date: string | null;
  }> = [];

  try {
    dbBlogs = await prisma.galleryItem.findMany({
      where: { section: "blogs", isActive: true },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        title: true,
        titleHi: true,
        event: true,
        src: true,
        thumbnail: true,
        alt: true,
        date: true,
      },
    });
  } catch (err) {
    console.error("Failed to fetch blogs:", err);
  }

  return (
    <div className="w-full bg-[#FFF9F2] min-h-screen py-12 sm:py-16">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="space-y-2 max-w-2xl mx-auto text-center">
          <h1 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
            <span className="text-[#1E1612]">ब्लॉग एवं </span>
            <span className="text-[#7F160C]">विचार</span>
          </h1>
          <HeadingDivider className="!py-1" />
          <p className="text-sm sm:text-base text-[#5C4D43] leading-relaxed font-sans">
            समाज, संस्कृति, इतिहास एवं भावी पीढ़ी के मार्गदर्शन से संबंधित विशेष वैचारिक लेख।
          </p>
        </div>

        {dbBlogs.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E7D8C8] p-12 sm:p-16 text-center space-y-4 shadow-sm max-w-xl mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-[#FAF6F0] border border-[#E7D8C8] text-[#7F160C] flex items-center justify-center mx-auto shadow-xs">
              <BookOpen className="w-8 h-8" />
            </div>
            <h3 className="font-editorial text-2xl font-bold text-[#1E1612]">
              शीघ्र ही प्रकाशित होंगे
            </h3>
            <p className="text-xs sm:text-sm text-[#5C4D43] leading-relaxed">
              हमारे विद्वानों और विचारकों द्वारा समाज हित में लिखे गए प्रेरक ब्लॉग और आलेख शीघ्र ही इस पृष्ठ पर साझा किए जाएंगे।
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {dbBlogs.map((blog) => (
              <article
                key={blog.id}
                className="bg-white rounded-2xl border border-[#E7D8C8] overflow-hidden shadow-xs hover:shadow-md hover:border-[#B8893E] transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="relative aspect-[16/10] w-full bg-[#FAF6F0] overflow-hidden">
                    <Image
                      src={blog.thumbnail || blog.src}
                      alt={blog.alt || blog.title}
                      fill
                      unoptimized={(blog.thumbnail || blog.src).startsWith("http")}
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#7F160C] uppercase tracking-wider">
                      <span>{blog.event || "Blog"}</span>
                      {blog.date && (
                        <span className="inline-flex items-center gap-1 text-gray-500 font-medium normal-case">
                          <Calendar className="w-3 h-3" />
                          {blog.date}
                        </span>
                      )}
                    </div>
                    <h2 className="font-editorial text-xl font-bold text-[#1E1612] leading-snug">
                      {blog.title}
                    </h2>
                    {blog.titleHi && (
                      <p className="text-sm text-[#5C4D43] leading-relaxed">
                        {blog.titleHi}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
