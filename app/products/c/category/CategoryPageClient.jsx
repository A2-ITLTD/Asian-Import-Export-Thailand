// app/products/c/category/CategoryPageClient.jsx
"use client";

import { useSearchParams } from "next/navigation";
import ProductCatalog from "@/components/DynamicProductCatalog/ProductCatalog";

export default function CategoryPageClient() {
  const searchParams = useSearchParams();
  const categorySlug = searchParams.get("category") || "";

  if (!categorySlug) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 flex items-center justify-center">
        <p className="text-gray-600">Select a category to browse products.</p>
      </div>
    );
  }

  return <ProductCatalog categorySlug={categorySlug} />;
}