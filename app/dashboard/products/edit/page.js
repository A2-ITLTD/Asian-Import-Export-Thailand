"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import ProductEditorPage from "@/components/Dashboard/ProductEditorPage";

export default function EditProductStaticPage() {
  const searchParams = useSearchParams();
  const productId = searchParams.get("productId") || "";
  const returnUrl = searchParams.get("returnUrl") || "";

  return (
    <Suspense fallback={<div className="p-6 text-center text-gray-500">Loading editor…</div>}>
      <ProductEditorPage mode="edit" productId={productId} returnUrl={returnUrl} />
    </Suspense>
  );
}
