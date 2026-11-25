// app/product/page.js
import { Suspense } from 'react';
import ProductDetailsContent from '@/components/DynamicProductCatalog/ProductDetails';
import { ProductDetailsPageSkeleton } from '@/components/shared/RouteSkeletons';

export default function ProductPage() {
  return (
    <Suspense fallback={<ProductDetailsPageSkeleton />}>
      <ProductDetailsContent />
    </Suspense>
  );
}