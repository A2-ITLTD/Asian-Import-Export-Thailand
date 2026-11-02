"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

export default function DashboardBackButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => router.back()}
      className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
    >
      <ChevronLeft className="h-4 w-4" /> Back
    </button>
  );
}
