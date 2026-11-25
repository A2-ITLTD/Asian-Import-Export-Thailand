import { Suspense } from "react";
import CategoryPageClient from "./CategoryPageClient";
import { CatalogPageSkeleton } from "@/components/shared/RouteSkeletons";

export const metadata = {
  title: "Category | Asian Import Export",
  description: "Browse products by category.",
  robots: { index: true, follow: true },
};

export default function CategoryPage() {
  return (
    <Suspense fallback={<CatalogPageSkeleton />}>
      <CategoryPageClient />
    </Suspense>
  );
}