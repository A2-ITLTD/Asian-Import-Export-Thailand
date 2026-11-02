import ProductEditorPage from "@/components/Dashboard/ProductEditorPage";
import { getBackendUrl } from "@/config/site";

// With output: export, unlisted params should 404 rather than force runtime
// rendering — this also lets the build succeed if the product list is empty.
export const dynamicParams = false;

export async function generateStaticParams() {
  try {
    const response = await fetch(
      `${getBackendUrl()}/api/categories/public/products?all=true`,
      {
        next: { revalidate: 300 },
      },
    );
    if (!response.ok) return [];

    const data = await response.json();
    const products = Array.isArray(data?.products) ? data.products : [];

    return products
      .map((product) => product?.id)
      .filter((id) => id !== undefined && id !== null && id !== "")
      .map((id) => ({ id: String(id) }));
  } catch (_error) {
    return [];
  }
}

export default async function EditProductPage({ params }) {
  const resolvedParams = await params;

  return <ProductEditorPage mode="edit" productId={resolvedParams?.id || ""} />;
}
