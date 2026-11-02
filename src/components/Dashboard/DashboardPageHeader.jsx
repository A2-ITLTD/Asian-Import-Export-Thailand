"use client";

import DashboardBackButton from "@/components/Dashboard/DashboardBackButton";

export default function DashboardPageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-4">
        <DashboardBackButton />
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
          {subtitle ? <p className="mt-2 text-sm text-slate-600">{subtitle}</p> : null}
        </div>
      </div>
      {action ? <div className="pt-2 sm:pt-0">{action}</div> : null}
    </div>
  );
}
