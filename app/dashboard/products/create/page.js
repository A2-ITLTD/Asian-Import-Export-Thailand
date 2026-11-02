import ProductEditorPage from "@/components/Dashboard/ProductEditorPage";

export default function CreateProductPage({ searchParams }) {
  const returnUrl = searchParams?.returnUrl || "";

  return <ProductEditorPage mode="create" returnUrl={returnUrl} />;
}
