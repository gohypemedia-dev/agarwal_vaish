"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  HeartHandshake,
  Images,
  Calendar,
  Package,
  Users,
  Loader2,
  Briefcase,
  Building2,
  Landmark,
  type LucideIcon,
} from "lucide-react";
import { useAdminNavigation } from "./AdminNavigationContext";

export default function AdminNav() {
  const router = useRouter();
  const pathname = usePathname();
  const { pendingPath, navigate } = useAdminNavigation();

  // Active state tracks optimistic pending path immediately on click (0ms switch)
  const effectivePath = pendingPath ? pendingPath.split("?")[0] : pathname;

  const isMembers =
    effectivePath === "/admin" || effectivePath.startsWith("/admin/members");
  const isEvents = effectivePath.startsWith("/admin/events");
  const isGallery = effectivePath.startsWith("/admin/gallery");
  const isDonations = effectivePath.startsWith("/admin/donations");
  const isInitiatives = effectivePath.startsWith("/admin/initiatives");
  const isOrganisation = effectivePath.startsWith("/admin/organisation");
  const isBudget = effectivePath.startsWith("/admin/budget-expectations");

  const links = [
    {
      href: "/admin/members",
      label: "Members",
      active: isMembers,
      icon: Users,
    },
    {
      href: "/admin/organisation",
      label: "Organisation",
      active: isOrganisation,
      icon: Building2,
    },
    {
      href: "/admin/initiatives",
      label: "Initiatives",
      active: isInitiatives,
      icon: Briefcase,
    },
    {
      href: "/admin/budget-expectations",
      label: "Budget Survey",
      active: isBudget,
      icon: Landmark,
    },
    {
      href: "/admin/events",
      label: "Events",
      active: isEvents,
      icon: Calendar,
    },
    {
      href: "/admin/gallery",
      label: "Gallery",
      active: isGallery,
      icon: Images,
    },
    {
      href: "/admin/donations",
      label: "Donations",
      active: isDonations,
      icon: HeartHandshake,
    },
  ];

  return (
    <nav className="flex items-center gap-1 sm:gap-2">
      {links.map((link) => {
        const isThisPending = Boolean(
          pendingPath &&
            (pendingPath.split("?")[0] === link.href ||
              (link.href !== "/admin" && pendingPath.startsWith(link.href)))
        );

        const Icon = link.icon;

        return (
          <Link
            key={link.href}
            href={link.href}
            prefetch={true}
            onMouseEnter={() => {
              router.prefetch(link.href);
            }}
            onTouchStart={() => {
              router.prefetch(link.href);
            }}
            onClick={(e) => {
              // Trigger instant optimistic section transition and preloader
              e.preventDefault();
              navigate(link.href);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              link.active
                ? "bg-[#2B201A] text-white shadow-xs"
                : "text-[#2B201A]/70 hover:text-[#2B201A] hover:bg-[#FBF2E7]"
            }`}
          >
            {isThisPending ? (
              <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin text-[#7F160C]" />
            ) : (
              <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            )}
            <span>{link.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
