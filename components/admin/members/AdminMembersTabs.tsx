"use client";

import React, { useState } from "react";
import { FileText, Users, Plus } from "lucide-react";
import MembershipApplicationsManager, {
  MembershipRegistrationItem,
} from "./MembershipApplicationsManager";
import MemberManager, { AdminMemberItem } from "./MemberManager";

interface Props {
  initialMembers: AdminMemberItem[];
  initialRegistrations: MembershipRegistrationItem[];
}

export default function AdminMembersTabs({
  initialMembers,
  initialRegistrations,
}: Props) {
  const [activeTab, setActiveTab] = useState<"applications" | "directory">(
    "directory"
  );
  const [openAddSignal, setOpenAddSignal] = useState(0);

  const handleAddNewMember = () => {
    setActiveTab("directory");
    setOpenAddSignal((prev) => prev + 1);
  };

  const pendingAppsCount = initialRegistrations.filter(
    (r) => r.status !== "VERIFIED"
  ).length;

  return (
    <div className="space-y-5">
      {/* Single Clean Top Header with + Add New Member */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E7D8C8] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[#2B201A]">
              Membership Management
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#7F160C]/10 text-[#7F160C]">
              {initialMembers.length} Members
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#4B5563] mt-0.5">
            Review membership applications, verify payments, and manage registered members.
          </p>
        </div>

        <button
          onClick={handleAddNewMember}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#7F160C] hover:bg-[#681109] text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-all cursor-pointer w-full sm:w-auto shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Member</span>
        </button>
      </div>

      {/* Tabs Switcher Below Header (Active Members & Applications) */}
      <div className="flex items-center gap-2 border-b border-[#E7D8C8] pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab("directory")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === "directory"
              ? "bg-[#7F160C] text-white shadow-xs"
              : "bg-white text-stone-600 hover:text-stone-900 hover:bg-[#FAF3EA] border border-[#E7D8C8]"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Members ({initialMembers.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("applications")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 whitespace-nowrap ${
            activeTab === "applications"
              ? "bg-[#7F160C] text-white shadow-xs"
              : "bg-white text-stone-600 hover:text-stone-900 hover:bg-[#FAF3EA] border border-[#E7D8C8]"
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Applications ({pendingAppsCount})</span>
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === "applications" ? (
        <MembershipApplicationsManager
          initialRegistrations={initialRegistrations}
          totalVerifiedMembersCount={initialMembers.length}
        />
      ) : (
        <MemberManager
          initialMembers={initialMembers}
          hideHeader={true}
          openAddSignal={openAddSignal}
        />
      )}
    </div>
  );
}
