import { Loader2 } from "lucide-react";

export default function AdminInitiativesLoading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3 text-[#2B201A]">
      <Loader2 className="w-8 h-8 animate-spin text-[#7F160C]" />
      <span className="text-sm font-semibold">Loading initiatives data...</span>
    </div>
  );
}
