import { Suspense } from "react";
import CatalogPageClient from "./CatalogPageClient";
import { SubcategoryPageSkeleton } from "@/components/shared/RouteSkeletons";

export const metadata = {
  title: "Subcategory | Asian Import Export",
  description: "Browse products by subcategory.",
  robots: { index: true, follow: true },
};

export default function CatalogPage() {
  return (
    <Suspense fallback={<SubcategoryPageSkeleton />}>
      <CatalogPageClient />
    </Suspense>
  );
}